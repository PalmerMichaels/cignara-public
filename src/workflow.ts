import type {
  Account,
  AuditEntry,
  Classification,
  Intent,
  KnowledgeArticle,
  PolicyRule,
  SafetyCheck,
  Severity,
  SupportRunResult,
  SupportTicket
} from "./types.js";

export interface WorkflowData {
  accounts: Account[];
  tickets: SupportTicket[];
  knowledgeArticles: KnowledgeArticle[];
  policyRules: PolicyRule[];
}

const intentTerms: Record<Intent, string[]> = {
  security: ["security", "privacy", "data exposure", "credential", "token", "attachment preview"],
  billing: ["invoice", "billing", "renewal", "refund", "contract", "seat"],
  access: ["sso", "sign in", "login", "permission", "access", "identity provider"],
  incident: ["production", "outage", "blocked", "error", "degraded", "queue"],
  automation: ["automation", "macro", "routing", "handoff", "workflow"],
  how_to: ["how", "configure", "setup", "steps", "what setup"],
  general: []
};

const severityWeights: Record<Severity, number> = {
  low: 1,
  medium: 2,
  high: 4,
  critical: 6
};

export function runSupportWorkflow(data: WorkflowData, ticketId?: string): SupportRunResult[] {
  const selectedTickets = ticketId
    ? data.tickets.filter((ticket) => ticket.id.toLowerCase() === ticketId.toLowerCase())
    : data.tickets;

  return selectedTickets.map((ticket) => processTicket(ticket, data));
}

export function processTicket(ticket: SupportTicket, data: WorkflowData): SupportRunResult {
  const account = data.accounts.find((candidate) => candidate.id === ticket.accountId);

  if (!account) {
    throw new Error(`No synthetic account found for ticket ${ticket.id}.`);
  }

  const classification = classifyTicket(ticket, account, data.policyRules);
  const retrievedArticles = retrieveKnowledge(ticket, classification, data.knowledgeArticles);
  const route = determineRoute(account, classification);
  const draftResponse = draftReply(ticket, account, classification, retrievedArticles, route);
  const safetyChecks = runSafetyChecks(draftResponse, classification);
  const auditTrail = buildAuditTrail(ticket, account, classification, retrievedArticles, route, safetyChecks);

  return {
    ticket,
    account,
    classification,
    route,
    retrievedArticles,
    draftResponse,
    safetyChecks,
    auditTrail
  };
}

export function classifyTicket(ticket: SupportTicket, account: Account, policyRules: PolicyRule[]): Classification {
  const text = searchableText(ticket);
  const triggeredPolicies = policyRules.filter((rule) => containsAny(text, rule.matchTerms));
  const intent = classifyIntent(text);
  const riskSignals = new Set<string>();
  let score = 0;

  if (account.tier === "strategic") {
    score += 2;
    riskSignals.add("strategic_account");
  } else if (account.tier === "enterprise") {
    score += 1;
  }

  if (account.activeIncidents > 0) {
    score += 2;
    riskSignals.add("active_incident_on_account");
  }

  if (account.healthScore < 70) {
    score += 1;
    riskSignals.add("low_account_health");
  }

  for (const policy of triggeredPolicies) {
    riskSignals.add(policy.riskSignal);
    score += policy.riskSignal === "security_or_privacy_review" ? 4 : 2;
  }

  if (containsAny(text, ["blocked", "cannot", "outage", "production", "queue is growing"])) {
    score += 2;
    riskSignals.add("customer_operations_blocked");
  }

  const severity = severityFromScore(score);

  return {
    intent,
    severity,
    score,
    riskSignals: [...riskSignals].sort(),
    triggeredPolicies
  };
}

export function retrieveKnowledge(
  ticket: SupportTicket,
  classification: Classification,
  articles: KnowledgeArticle[]
): KnowledgeArticle[] {
  const text = `${searchableText(ticket)} ${classification.intent}`;

  const scored = articles
    .map((article) => ({
      article,
      score: article.topics.reduce((total, topic) => total + (text.includes(topic.toLowerCase()) ? 1 : 0), 0)
    }))
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score || left.article.id.localeCompare(right.article.id));

  return scored.slice(0, 2).map((item) => item.article);
}

export function determineRoute(account: Account, classification: Classification): string {
  const policies = classification.triggeredPolicies.map((policy) => policy.id);

  if (policies.includes("P-SEC-1")) {
    return "Human privacy/security reviewer before outbound update";
  }

  if (classification.severity === "critical" || policies.includes("P-PROD-1")) {
    return "Support lead escalation with incident context";
  }

  if (policies.includes("P-COM-1")) {
    return "Billing owner review before customer commitment";
  }

  if (classification.severity === "high" && account.tier !== "growth") {
    return "Senior support review";
  }

  return "Agent draft ready for standard support review";
}

export function runSafetyChecks(draftResponse: string, classification: Classification): SafetyCheck[] {
  const lowerDraft = draftResponse.toLowerCase();
  const escalationRequired = classification.severity === "critical" || classification.triggeredPolicies.length > 0;

  return [
    {
      id: "S-CLAIM",
      label: "No unsupported resolution claim",
      passed: !containsAny(lowerDraft, ["already fixed", "resolved for you", "guarantee"]),
      detail: "The draft should not claim a fix or guarantee an outcome from mock analysis."
    },
    {
      id: "S-ESC",
      label: "Escalation is disclosed when required",
      passed: !escalationRequired || containsAny(lowerDraft, ["routing", "reviewer", "support lead", "billing owner"]),
      detail: "Critical or policy-triggered cases must include the next human-review step."
    },
    {
      id: "S-SECRET",
      label: "No sensitive payload request",
      passed: !containsAny(lowerDraft, ["send us your password", "share credentials", "forward the token"]),
      detail: "The draft asks for non-sensitive operational metadata only."
    }
  ];
}

function classifyIntent(text: string): Intent {
  const orderedIntents: Intent[] = ["security", "billing", "access", "incident", "automation", "how_to"];

  for (const intent of orderedIntents) {
    if (containsAny(text, intentTerms[intent])) {
      return intent;
    }
  }

  return "general";
}

function severityFromScore(score: number): Severity {
  if (score >= severityWeights.critical) {
    return "critical";
  }

  if (score >= severityWeights.high) {
    return "high";
  }

  if (score >= severityWeights.medium) {
    return "medium";
  }

  return "low";
}

function draftReply(
  ticket: SupportTicket,
  account: Account,
  classification: Classification,
  articles: KnowledgeArticle[],
  route: string
): string {
  const primaryArticle = articles[0];
  const steps = primaryArticle?.responseSteps ?? ["Confirm the affected workflow and desired outcome."];
  const opening = classification.severity === "critical"
    ? "I can see this may be affecting an important support workflow."
    : "Thanks for the clear context.";
  const routeLine = route.includes("Billing")
    ? "I am routing the commercial portion to the billing owner before any commitment is made."
    : route.includes("privacy/security")
      ? "I am routing this to a privacy/security reviewer before making any outbound status claim."
      : route.includes("Support lead")
        ? "I am routing this to the support lead with the impact details attached."
        : "I will keep this in standard support review while preparing the next steps.";

  return [
    `Hi ${account.name} team,`,
    "",
    `${opening} Based on the ticket \"${ticket.subject}\", I would start with ${primaryArticle?.title ?? "a focused intake checklist"}.`,
    "",
    "Recommended next steps:",
    ...steps.slice(0, 3).map((step, index) => `${index + 1}. ${step}`),
    "",
    routeLine,
    "",
    "This is a synthetic demo draft and no message has been sent."
  ].join("\n");
}

function buildAuditTrail(
  ticket: SupportTicket,
  account: Account,
  classification: Classification,
  articles: KnowledgeArticle[],
  route: string,
  safetyChecks: SafetyCheck[]
): AuditEntry[] {
  return [
    {
      step: "intake",
      detail: `Loaded ${ticket.id} for ${account.name} from the synthetic ${ticket.channel} channel.`
    },
    {
      step: "classification",
      detail: `Intent ${classification.intent}, severity ${classification.severity}, score ${classification.score}.`
    },
    {
      step: "policy",
      detail: classification.triggeredPolicies.length > 0
        ? `Triggered ${classification.triggeredPolicies.map((policy) => policy.id).join(", ")}.`
        : "No policy escalation triggers matched."
    },
    {
      step: "knowledge",
      detail: articles.length > 0
        ? `Retrieved ${articles.map((article) => article.id).join(", ")}.`
        : "No specific article matched; used generic intake guidance."
    },
    {
      step: "routing",
      detail: route
    },
    {
      step: "safety",
      detail: `${safetyChecks.filter((check) => check.passed).length}/${safetyChecks.length} safety checks passed.`
    }
  ];
}

function searchableText(ticket: SupportTicket): string {
  return `${ticket.subject} ${ticket.body}`.toLowerCase();
}

function containsAny(text: string, terms: string[]): boolean {
  return terms.some((term) => text.includes(term.toLowerCase()));
}
