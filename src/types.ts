export type CustomerTier = "growth" | "enterprise" | "strategic";

export type TicketChannel = "email" | "portal" | "chat";

export type Intent =
  | "access"
  | "automation"
  | "billing"
  | "incident"
  | "how_to"
  | "security"
  | "general";

export type Severity = "low" | "medium" | "high" | "critical";

export interface Account {
  id: string;
  name: string;
  tier: CustomerTier;
  supportPlan: string;
  healthScore: number;
  activeIncidents: number;
}

export interface SupportTicket {
  id: string;
  accountId: string;
  subject: string;
  body: string;
  channel: TicketChannel;
  createdAt: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  topics: string[];
  summary: string;
  responseSteps: string[];
}

export interface PolicyRule {
  id: string;
  label: string;
  matchTerms: string[];
  riskSignal: string;
  requiredAction: string;
}

export interface Classification {
  intent: Intent;
  severity: Severity;
  score: number;
  riskSignals: string[];
  triggeredPolicies: PolicyRule[];
}

export interface SafetyCheck {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface AuditEntry {
  step: string;
  detail: string;
}

export interface SupportRunResult {
  ticket: SupportTicket;
  account: Account;
  classification: Classification;
  route: string;
  retrievedArticles: KnowledgeArticle[];
  draftResponse: string;
  safetyChecks: SafetyCheck[];
  auditTrail: AuditEntry[];
}
