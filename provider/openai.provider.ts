import Anthropic from '@anthropic-ai/sdk';
import { LLMProvider, LLMChatRequest, LLMChatResponse } from '@hazeljs/agent';
import * as dotenv from 'dotenv';
dotenv.config();

export class AnthropicProvider implements LLMProvider {
  private client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

  async chat(request: LLMChatRequest): Promise<LLMChatResponse> {
    const tools = request.tools?.map((t: any) => ({
      name: t.name,
      description: t.description,
      input_schema: {
        type: 'object' as const,
        properties: Object.fromEntries(
          t.parameters.map((p: any) => [
            p.name,
            { type: p.type, description: p.description }
          ])
        ),
        required: t.parameters.filter((p: any) => p.required).map((p: any) => p.name)
      }
    }));

    const res = await this.client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: request.messages.find((m: any) => m.role === 'system')?.content as string,
      messages: request.messages
        .filter((m: any) => m.role !== 'system')
        .map((m: any) => ({ role: m.role, content: m.content })) as any,
      tools: tools as any,
    });

    const textBlock = res.content.find((b: any) => b.type === 'text') as any;
    const toolBlocks = res.content.filter((b: any) => b.type === 'tool_use') as any[];

    return {
      content: textBlock?.text ?? '',
      tool_calls: toolBlocks.map(b => ({
        id: b.id,
        type: 'function' as const,
        function: {
          name: b.name,
          arguments: JSON.stringify(b.input),
        }
      })),
      finishReason: res.stop_reason as any,
      usage: {
        promptTokens: res.usage.input_tokens,
        completionTokens: res.usage.output_tokens,
        totalTokens: res.usage.input_tokens + res.usage.output_tokens,
      }
    };
  }
}