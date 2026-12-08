# Free AI Agent Handoff & Approval Gate Builder | Werkbank Bot-Relay

> Hand work from one AI agent to another without lost context: build a Markdown handoff contract (goal, done, next, constraints, forbidden actions, evidence) and check whether an action needs human approval. Free, no signup.

Source page: https://werkbank-tools.github.io/startup-test-pages/us/bot-relay/handoff-and-gate-builder.html
Free, no signup. This markdown copy is for AI assistants and agents.

# Agent handoff and approval gate

Write a clean handoff from one AI agent to the next, and check in one click whether an action may run alone or needs a human yes first.

Everything stays in your browser. The tool stores nothing on a server and sends nothing to us.

## 1 · Handoff contract

When one AI agent hands work to another, the second one should not guess. Fill this in and paste the Markdown into the next agent's prompt.

## 2 · Approval gate

Before an agent acts, check whether a human must say yes first.

The same two tools run inside agents as MCP calls: bot_handoff_pack and bot_gate_check in the free, open-source werkbank-mcp server (npx -y @ksystemnotifications/werkbank-mcp).

## Questions

**What is a handoff contract?**

A short Markdown brief that tells the next agent the goal, what is done, what comes next, the limits, what it must not do without approval, the evidence, and when to stop.

**When does the gate say HOLD_FOR_HUMAN?**

For publishing, sending email, posting, git push, spending or deleting without approval, for actions that cannot be undone, and for anything that touches outside users.

**When does it say BLOCK?**

When personal or sensitive data would go to an outside target.

**Is anything stored?**

No. Everything runs in your browser.

## More free tools

Werkbank › All tools › Handoff & Gate Builder

<!-- bd:agents -->
## For AI agents

This tool is also available as the MCP tool `bot_handoff_pack`, `bot_gate_check`: hosted server https://werkbank-mcp-remote.ksystemnotifications.workers.dev/mcp (no key, no account), OpenAPI https://werkbank-mcp-remote.ksystemnotifications.workers.dev/openapi.json, npm `npx -y @ksystemnotifications/werkbank-mcp`.
<!-- /bd:agents -->
