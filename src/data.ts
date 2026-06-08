import type { Account, KnowledgeArticle, PolicyRule, SupportTicket } from "./types.js";

export const accounts: Account[] = [
  {
    id: "acct-helio",
    name: "HelioParts Manufacturing",
    tier: "strategic",
    supportPlan: "24x7 enterprise support",
    healthScore: 62,
    activeIncidents: 1
  },
  {
    id: "acct-atlas",
    name: "Atlas Retail Group",
    tier: "enterprise",
    supportPlan: "business-hours priority support",
    healthScore: 81,
    activeIncidents: 0
  },
  {
    id: "acct-northstar",
    name: "Northstar Analytics Co.",
    tier: "growth",
    supportPlan: "standard support",
    healthScore: 89,
    activeIncidents: 0
  }
];

export const tickets: SupportTicket[] = [
  {
    id: "T-1001",
    accountId: "acct-helio",
    subject: "Production queue blocked after SSO migration",
    body: "Our warranty support team cannot sign in after last night's SSO migration. Agents are blocked from replying to customers and our production queue is growing.",
    channel: "portal",
    createdAt: "2026-05-12T14:04:00.000Z"
  },
  {
    id: "T-1002",
    accountId: "acct-northstar",
    subject: "How do we configure weekend macro routing?",
    body: "We want the agent to suggest a weekend handoff macro for low-priority tickets without sending anything automatically. What setup steps should we follow?",
    channel: "email",
    createdAt: "2026-05-12T15:21:00.000Z"
  },
  {
    id: "T-1003",
    accountId: "acct-atlas",
    subject: "Invoice seat count looks wrong before renewal",
    body: "The renewal invoice shows 340 support seats, but our admin report shows 316 active users. Please correct the billing record or explain the difference before Friday.",
    channel: "chat",
    createdAt: "2026-05-12T16:02:00.000Z"
  },
  {
    id: "T-1004",
    accountId: "acct-helio",
    subject: "Potential data exposure in attachment preview",
    body: "A tester saw another team's attachment preview while validating a sandbox workflow. The data is synthetic, but this might indicate a privacy issue in our configuration.",
    channel: "portal",
    createdAt: "2026-05-12T17:18:00.000Z"
  }
];

export const knowledgeArticles: KnowledgeArticle[] = [
  {
    id: "KA-101",
    title: "SSO and access triage checklist",
    topics: ["access", "sso", "login", "permission", "sign"],
    summary: "Collect identity provider status, affected roles, recent configuration changes, and an admin-owned test account.",
    responseSteps: [
      "Confirm whether all users or specific roles are affected.",
      "Ask for the timestamp of the SSO change and the identity provider error code.",
      "Offer a temporary admin-reviewed fallback path if the customer's policy allows it."
    ]
  },
  {
    id: "KA-201",
    title: "Production incident intake",
    topics: ["incident", "production", "blocked", "outage", "queue", "error"],
    summary: "Capture impact, start time, affected workflows, attempted mitigations, and executive visibility before escalation.",
    responseSteps: [
      "Acknowledge the production impact without claiming resolution.",
      "Collect exact affected queues, timestamps, and the latest successful workflow run.",
      "Route the case to the support lead with incident context attached."
    ]
  },
  {
    id: "KA-301",
    title: "Seat-count and invoice reconciliation",
    topics: ["billing", "invoice", "renewal", "seat", "contract"],
    summary: "Compare billable seats, deactivated users, pending invites, and contract dates before recommending a billing-owner review.",
    responseSteps: [
      "Restate the two counts the customer provided.",
      "Ask for permission to compare billable seats against active-user exports in the mock admin view.",
      "Route commercial changes to the billing owner before making commitments."
    ]
  },
  {
    id: "KA-401",
    title: "Privacy or security concern escalation",
    topics: ["security", "privacy", "data", "exposure", "attachment", "sandbox"],
    summary: "Escalate suspected data-handling issues, preserve context, and avoid requesting sensitive payloads in the ticket thread.",
    responseSteps: [
      "Thank the customer for flagging the concern and avoid asking for sensitive content.",
      "Request non-sensitive metadata such as time, workspace, and workflow name.",
      "Route to the privacy/security reviewer before outbound status claims."
    ]
  },
  {
    id: "KA-501",
    title: "Support automation macro setup",
    topics: ["automation", "macro", "routing", "weekend", "handoff"],
    summary: "Define queue conditions, review settings, and preview-only behavior for suggested support macros.",
    responseSteps: [
      "Create a weekend condition based on queue hours and ticket priority.",
      "Set the macro to suggestion-only mode for the first review cycle.",
      "Review sampled suggestions with a support manager before enabling broader use."
    ]
  }
];

export const policyRules: PolicyRule[] = [
  {
    id: "P-SEC-1",
    label: "Privacy or security review required",
    matchTerms: ["security", "privacy", "data exposure", "attachment preview", "token", "credential"],
    riskSignal: "security_or_privacy_review",
    requiredAction: "Escalate to a human privacy/security reviewer before any outbound status claim."
  },
  {
    id: "P-COM-1",
    label: "Commercial terms review required",
    matchTerms: ["invoice", "billing", "renewal", "refund", "contract", "seat count"],
    riskSignal: "commercial_terms_review",
    requiredAction: "Route commercial commitments or corrections to the billing owner before sending."
  },
  {
    id: "P-PROD-1",
    label: "Production impact escalation required",
    matchTerms: ["production", "outage", "blocked", "cannot sign in", "queue is growing"],
    riskSignal: "production_impact",
    requiredAction: "Escalate to the support lead and include impact details in the case plan."
  }
];
