# Cignara Clean-Room Implementation Plan

## Assigned Company

Cignara - AI agents for enterprise-grade customer support.

The current directory is `/home/palmermichaels/workspace/cignara-public`, which maps to the public Cignara assignment.

## Clean-Room Scope

This project will implement a small, original TypeScript demo that illustrates a high-level enterprise customer support agent workflow. The demo will use only synthetic tickets, accounts, policy rules, and mock operational data. It will not copy proprietary source code, private data, trademarks, logos, branding, marketing copy, visual design, or assets from Cignara or any other company.

The workflow will demonstrate generic support automation concepts:

- Intake of synthetic enterprise support tickets.
- Basic classification by urgency, intent, customer tier, and risk signals.
- Mock knowledge retrieval from synthetic articles.
- Drafting of recommended replies and internal case plans.
- Safety and escalation checks before any response is considered ready.
- A local audit trail showing why the agent recommended each action.

## Non-Regulated Boundaries

The app will not send real communications, connect to production help desks, perform real customer support operations, make legal or regulatory determinations, or claim production readiness. All integrations are local mocks. All names, tickets, accounts, and metrics are synthetic demo data.

## Milestones

1. Create a TypeScript CLI app that runs an end-to-end support-agent workflow locally.
2. Add seed data for synthetic accounts, tickets, knowledge articles, and policy rules.
3. Add validation/tests for classification, escalation, response drafting, and audit trail behavior.
4. Add setup instructions, demo commands, and a clean-room/non-regulated disclaimer in `README.md`.
5. Run validation commands, commit the implementation on `main`, and push to `origin main`.
