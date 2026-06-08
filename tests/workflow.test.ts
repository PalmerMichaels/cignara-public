import assert from "node:assert/strict";
import test from "node:test";

import { accounts, knowledgeArticles, policyRules, tickets } from "../src/data.js";
import { processTicket, runSupportWorkflow } from "../src/workflow.js";

const workflowData = { accounts, tickets, knowledgeArticles, policyRules };

test("production-impact access issue escalates as critical", () => {
  const ticket = tickets.find((candidate) => candidate.id === "T-1001");
  assert.ok(ticket);

  const result = processTicket(ticket, workflowData);

  assert.equal(result.classification.intent, "access");
  assert.equal(result.classification.severity, "critical");
  assert.match(result.route, /Support lead escalation/);
  assert.ok(result.classification.riskSignals.includes("production_impact"));
  assert.ok(result.retrievedArticles.some((article) => article.id === "KA-101"));
  assert.ok(result.safetyChecks.every((check) => check.passed));
});

test("how-to automation ticket stays in standard review", () => {
  const ticket = tickets.find((candidate) => candidate.id === "T-1002");
  assert.ok(ticket);

  const result = processTicket(ticket, workflowData);

  assert.equal(result.classification.intent, "automation");
  assert.equal(result.classification.severity, "low");
  assert.match(result.route, /standard support review/);
  assert.ok(result.retrievedArticles.some((article) => article.id === "KA-501"));
});

test("billing ticket requires commercial review before commitment", () => {
  const ticket = tickets.find((candidate) => candidate.id === "T-1003");
  assert.ok(ticket);

  const result = processTicket(ticket, workflowData);

  assert.equal(result.classification.intent, "billing");
  assert.ok(result.classification.triggeredPolicies.some((policy) => policy.id === "P-COM-1"));
  assert.match(result.route, /Billing owner review/);
  assert.match(result.draftResponse, /billing owner/);
});

test("workflow output includes one auditable result per selected ticket", () => {
  const results = runSupportWorkflow(workflowData);

  assert.equal(results.length, tickets.length);
  for (const result of results) {
    assert.ok(result.auditTrail.length >= 5);
    assert.ok(result.auditTrail.some((entry) => entry.step === "safety"));
  }
});
