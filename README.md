# Cignara Public Clean-Room Demo

This repository contains an original TypeScript CLI demo for Cignara's public assignment: AI agents for enterprise-grade customer support.

The app runs a local support-agent workflow over synthetic enterprise tickets. It classifies each case, retrieves mock knowledge articles, drafts a recommended response, applies policy-based escalation checks, and prints an audit trail explaining the recommendation.

## Clean-Room Disclaimer

This is a clean-room public demo. It does not copy proprietary source, private data, trademarks, logos, branding, marketing copy, visual design, or assets from Cignara or any other company. The implementation uses only generic, high-level customer support workflow concepts and fully synthetic sample data.

This project is non-regulated and non-production. It does not send real communications, connect to help desks, access customer systems, provide legal/regulatory advice, certify compliance, or perform real customer support actions. All integrations and decisions are local mocks for demonstration only.

## What It Demonstrates

- Synthetic support ticket intake.
- Intent and severity classification.
- Mock knowledge retrieval.
- Policy-triggered escalation routing.
- Safe draft response generation.
- Auditable reasoning for each recommendation.

## Setup

Install dependencies:

```bash
npm install
```

Run the full synthetic demo:

```bash
npm run demo
```

Run one ticket:

```bash
npm run demo -- --ticket T-1004
```

Emit JSON for inspection:

```bash
npm run demo -- --json
```

## Validation

Type-check the project:

```bash
npm run check
```

Run tests:

```bash
npm test
```

Build compiled JavaScript:

```bash
npm run build
```

## Project Structure

- `PLAN.md` - clean-room scope and milestones.
- `src/data.ts` - synthetic accounts, tickets, knowledge articles, and policy rules.
- `src/workflow.ts` - classification, retrieval, drafting, safety checks, and audit trail logic.
- `src/index.ts` - CLI entry point.
- `tests/workflow.test.ts` - validation tests for the support-agent workflow.
