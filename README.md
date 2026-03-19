# HazelJS PR Review Bot

An AI-powered GitHub code review bot built with HazelJS. Automatically reviews pull requests and posts inline comments with severity ratings.

## Features
- Detects security vulnerabilities, logic errors, and performance issues
- Posts inline comments directly on GitHub PRs
- Remembers patterns across reviews using built-in memory
- Streams review progress in real time via WebSocket

## Setup

1. Clone the repo
   git clone https://github.com/yourusername/hazeljs-pr-review-bot
   cd hazeljs-pr-review-bot

2. Install dependencies
   npm install

3. Add your keys
   cp .env.example .env
   # Fill in your actual keys in .env

4. Test locally
   npx ts-node test.ts

## Built With
- [HazelJS](https://hazeljs.ai/?ref=jhear) — TypeScript-first Node.js framework with built-in AI agent runtime
- Anthropic Claude — LLM provider
- Octokit — GitHub API client