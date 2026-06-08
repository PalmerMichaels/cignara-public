import { accounts, knowledgeArticles, policyRules, tickets } from "./data.js";
import { runSupportWorkflow } from "./workflow.js";
import type { SupportRunResult } from "./types.js";

const args = process.argv.slice(2);
const ticketId = getArgValue(args, "--ticket");
const jsonOutput = args.includes("--json");

const results = runSupportWorkflow({ accounts, tickets, knowledgeArticles, policyRules }, ticketId);

if (ticketId && results.length === 0) {
  console.error(`No synthetic ticket found for ${ticketId}. Available tickets: ${tickets.map((ticket) => ticket.id).join(", ")}`);
  process.exitCode = 1;
} else if (jsonOutput) {
  console.log(JSON.stringify(results, null, 2));
} else {
  console.log("Cignara clean-room support-agent demo");
  console.log("Synthetic data only. No real customer messages are sent.\n");
  console.log(results.map(formatResult).join("\n\n"));
}

function getArgValue(argsToSearch: string[], name: string): string | undefined {
  const index = argsToSearch.indexOf(name);
  return index >= 0 ? argsToSearch[index + 1] : undefined;
}

function formatResult(result: SupportRunResult): string {
  const policySummary = result.classification.triggeredPolicies.length > 0
    ? result.classification.triggeredPolicies.map((policy) => `${policy.id} ${policy.label}`).join("; ")
    : "none";
  const riskSummary = result.classification.riskSignals.length > 0
    ? result.classification.riskSignals.join(", ")
    : "none";

  return [
    `=== ${result.ticket.id}: ${result.ticket.subject} ===`,
    `Account: ${result.account.name} (${result.account.tier}, ${result.account.supportPlan})`,
    `Classification: ${result.classification.intent} intent, ${result.classification.severity} severity, score ${result.classification.score}`,
    `Risk signals: ${riskSummary}`,
    `Policies: ${policySummary}`,
    `Route: ${result.route}`,
    `Knowledge: ${result.retrievedArticles.map((article) => `${article.id} ${article.title}`).join("; ") || "generic intake"}`,
    "",
    "Draft response:",
    result.draftResponse,
    "",
    "Safety checks:",
    ...result.safetyChecks.map((check) => `- ${check.passed ? "PASS" : "FAIL"} ${check.id}: ${check.label}`),
    "",
    "Audit trail:",
    ...result.auditTrail.map((entry) => `- ${entry.step}: ${entry.detail}`)
  ].join("\n");
}
