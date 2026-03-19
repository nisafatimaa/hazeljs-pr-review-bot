import 'reflect-metadata';
import { AgentRuntime } from '@hazeljs/agent';
import 'reflect-metadata';
import { CodeReviewAgent } from './agents/code-review.agent';
import { AnthropicProvider} from './provider/openai.provider';

async function test() {
  const runtime = new AgentRuntime({
llmProvider: new AnthropicProvider(),
    defaultMaxSteps: 5,
  });
console.log('API Key loaded:', process.env.ANTHROPIC_API_KEY ? 'YES' : 'NO - missing!');
  runtime.registerAgent(CodeReviewAgent);

  const result = await runtime.execute(
    'code-review-agent',
    `Review this code and suggest improvements (don't post anything):
     const query = db.query("SELECT * FROM users WHERE id = " + userId)`,
    { sessionId: 'test-local' }
  );

  console.log('Result:', result);
}

test().catch(console.error);