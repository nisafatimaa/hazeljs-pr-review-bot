import { Agent, Tool } from '@hazeljs/agent';
import { Octokit } from '@octokit/rest';

@Agent({
  name: 'code-review-agent',
  systemPrompt: `You are a principal engineer reviewing code.
    Cover: logic, security, architecture, performance.
    For each issue: file path, line, severity, description, suggested fix.`,
  enableMemory: true,
  maxSteps: 20,
  temperature: 0.2,
})
export class CodeReviewAgent {
  private octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

  @Tool({ description: 'Fetch PR diff', parameters: [
  { name: 'owner', type: 'string', required: true, description: 'Repository owner' },
  { name: 'repo', type: 'string', required: true, description: 'Repository name' },
  { name: 'pullNumber', type: 'number', required: true, description: 'Pull request number' },
]})
  async fetchPullRequestDiff({ owner, repo, pullNumber }: { owner: string; repo: string; pullNumber: number }) {
    const { data: files } = await this.octokit.pulls.listFiles({
      owner, repo, pull_number: pullNumber, per_page: 100
    });
    return {
      fileCount: files.length,
      diff: files.filter(f => f.patch)
            .map(f => `--- ${f.filename}\n${f.patch}`).join('\n\n'),
    };
  }

  @Tool({
    description: 'Post inline review comment',
    requiresApproval: false,
    retries: 2,
    parameters: [
  { name: 'owner', type: 'string', required: true, description: 'Repository owner' },
  { name: 'repo', type: 'string', required: true, description: 'Repository name' },
  { name: 'pullNumber', type: 'number', required: true, description: 'Pull request number' },
  { name: 'commitId', type: 'string', required: true, description: 'Commit SHA' },
  { name: 'path', type: 'string', required: true, description: 'File path' },
  { name: 'line', type: 'number', required: true, description: 'Line number in diff' },
  { name: 'body', type: 'string', required: true, description: 'Comment body in markdown' },
  { name: 'severity', type: 'string', required: true, description: 'CRITICAL|HIGH|MEDIUM|LOW|INFO' },
],
  })
  async postReviewComment({ owner, repo, pullNumber, commitId, path, line, body, severity }: any) {
    const emoji: Record<string, string> = { CRITICAL:'🚨', HIGH:'🔴', MEDIUM:'🟡', LOW:'🔵', INFO:'ℹ️' };
    await this.octokit.pulls.createReviewComment({
      owner, repo, pull_number: pullNumber, commit_id: commitId,
      path, line,
      body: `${emoji[severity]} **[${severity}]** ${body}`,
    });
    return { posted: true, path, line, severity };
  }

  @Tool({
    description: 'Submit overall review verdict',
    parameters: [
  { name: 'owner', type: 'string', required: true, description: 'Repository owner' },
  { name: 'repo', type: 'string', required: true, description: 'Repository name' },
  { name: 'pullNumber', type: 'number', required: true, description: 'Pull request number' },
  { name: 'summary', type: 'string', required: true, description: 'Overall review summary' },
  { name: 'event', type: 'string', required: true, description: 'APPROVE | REQUEST_CHANGES' },
],
  })
  async submitReview({ owner, repo, pullNumber, summary, event }: any) {
    await this.octokit.pulls.createReview({
      owner, repo, pull_number: pullNumber, body: summary, event
    });
    return { submitted: true, verdict: event };
  }
}