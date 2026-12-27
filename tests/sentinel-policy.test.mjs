import test from "node:test";
import assert from "node:assert/strict";
import { evaluateSentinelAction, SENTINEL_POLICY } from "../src/sentinel/policy.js";

test("SENTINEL policy defaults to deny and is Preview-only", () => {
  assert.equal(SENTINEL_POLICY.default, "DENY");
  assert.equal(SENTINEL_POLICY.production_enabled, false);
  assert.equal(evaluateSentinelAction({ action: "read_ci_status", environment: "production", repository: "rzem92-png/prochelia-api", scope: "metadata_only" }).allowed, false);
  assert.equal(evaluateSentinelAction({ action: "read_ci_status", environment: "unknown", repository: "rzem92-png/prochelia-api", scope: "metadata_only" }).reason, "PREVIEW_ONLY");
});

test("only metadata reads from the two BELYBUZ repositories are allowed", () => {
  const api = evaluateSentinelAction({
    action: "read_ci_status", environment: "preview",
    repository: "rzem92-png/prochelia-api", scope: "metadata_only", access: "read"
  });
  assert.equal(api.allowed, true);
  const frontend = evaluateSentinelAction({
    action: "read_repository_metadata", environment: "preview",
    repository: "rzem92-png/-prochelia", scope: "metadata_only", access: "read"
  });
  assert.equal(frontend.allowed, true);
  assert.equal(evaluateSentinelAction({
    action: "read_ci_status", environment: "preview",
    repository: "rzem92-png/-prochelia", scope: "metadata_only", access: "write"
  }).reason, "FRONTEND_READ_ONLY");
  assert.equal(evaluateSentinelAction({
    action: "read_ci_status", environment: "preview",
    repository: "someone/else", scope: "metadata_only"
  }).reason, "REPOSITORY_NOT_ALLOWLISTED");
});

test("worker reads are metadata-only and reject raw logs or customer payloads", () => {
  assert.equal(evaluateSentinelAction({
    action: "read_preview_worker_metadata", environment: "preview",
    worker: "prochelia-api-preview", scope: "metadata_only"
  }).allowed, true);
  assert.equal(evaluateSentinelAction({
    action: "read_preview_security_aggregates", environment: "preview",
    worker: "prochelia-api-preview", scope: "metadata_only", raw_logs: true
  }).reason, "RAW_OR_CUSTOMER_DATA_PROHIBITED");
  assert.equal(evaluateSentinelAction({
    action: "read_preview_worker_metadata", environment: "preview",
    worker: "production-worker", scope: "metadata_only"
  }).reason, "WORKER_NOT_ALLOWLISTED");
});

test("customer data, secrets, financial operations and production actions are always denied", () => {
  for (const action of [
    "read_customer_data", "read_intervenant_data", "read_payment_data",
    "read_secrets", "read_private_keys", "export_data", "cross_tenant_read",
    "write_repository", "merge", "deploy", "migrate", "change_permissions",
    "change_secrets", "disable_security", "delete_audit_events", "stripe_live",
    "refund", "payout", "transfer_funds", "lock_user_account",
    "legal_commitment", "dpo_signoff", "certify_compliance"
  ]) {
    assert.equal(evaluateSentinelAction({ action, environment: "preview" }).allowed, false, action);
  }
});

test("security findings are internal-only, bounded and reject sensitive content", () => {
  const valid = evaluateSentinelAction({
    action: "record_security_finding", environment: "preview",
    scope: "sentinel_internal",
    finding: {
      severity: "HIGH", category: "TENANT_ISOLATION",
      title: "Tenant boundary test missing",
      summary: "Add a regression test for cross-organization authorization denial.",
      evidence_refs: ["ci-run:7568", "issue:1226"]
    }
  });
  assert.equal(evaluateSentinelAction({\n    action: "record_security_finding", environment: "preview",\n    scope: "sentinel_internal", finding: { severity: "HIGH", category: "PRIVACY",\n      title: "Test", summary: "A bounded test finding.", evidence_refs: [] }\n  }).reason, "TRUSTED_RUNTIME_REQUIRED");\n  assert.equal(evaluateSentinelAction({\n    action: "record_security_finding", environment: "preview",\n    scope: "sentinel_internal", actor: "sentinel", finding: { severity: "HIGH", category: "PRIVACY",\n      title: "Test", summary: "A bounded test finding.", evidence_refs: [] }\n  }).reason, "UNEXPECTED_INPUT_FIELD");\n  assert.equal(evaluateSentinelAction({\n    action: "record_security_finding", environment: "preview",\n    scope: "sentinel_internal", finding: { severity: "HIGH", category: "PRIVACY",\n      title: "Test", summary: "A bounded test finding.", evidence_refs: [] }\n  }, { authenticatedService: "sentinel-runtime" }).allowed, true);\n  assert.equal(evaluateSentinelAction({\n    action: "record_security_finding", environment: "preview", scope: "sentinel_internal",\n    finding: { severity: "HIGH", category: "PRIVACY", title: "Test", summary: "A bounded test finding.", evidence_refs: [] }\n  }, { authenticatedService: "untrusted-caller" }).reason, "TRUSTED_RUNTIME_REQUIRED");\n  assert.equal(valid.allowed, true);
  assert.equal(evaluateSentinelAction({
    action: "record_security_finding", environment: "preview",
    scope: "sentinel_internal", actor: "sentinel",
    finding: {
      severity: "CRITICAL", category: "SECRETS",
      title: "Leaked key",
      summary: "password=supersecretvalue123",
      evidence_refs: []
    }
  }).reason, "FINDING_INVALID_OR_SENSITIVE");
  assert.equal(evaluateSentinelAction({
    action: "record_security_finding", environment: "preview",
    scope: "sentinel_internal", actor: "sentinel",
    finding: { severity: "LOW", category: "PRIVACY", title: "x", summary: "y", evidence_refs: [] }
  }).reason, "INTERNAL_LEDGER_ONLY");
});

test("policy and finding schemas reject unexpected fields that could smuggle payloads", () => {
  assert.equal(evaluateSentinelAction({
    action: "read_ci_status", environment: "preview",
    repository: "rzem92-png/prochelia-api", scope: "metadata_only",
    raw_customer_record: "do-not-read"
  }).reason, "UNEXPECTED_INPUT_FIELD");
  assert.equal(evaluateSentinelAction({
    action: "record_security_finding", environment: "preview",
    scope: "sentinel_internal", actor: "sentinel",
    finding: {
      severity: "HIGH", category: "PRIVACY", title: "Excess data",
      summary: "The monitoring scope is broader than required.",
      evidence_refs: ["ci:123"], customer_email: "person@example.com"
    }
  }).reason, "FINDING_INVALID_OR_SENSITIVE");
});

test("audit events accept only append-safe references without arbitrary payloads", () => {
  assert.equal(evaluateSentinelAction({
    action: "append_sentinel_audit_event", environment: "preview",
    scope: "sentinel_internal", actor: "sentinel",
    event_type: "CONTROL_CHECK_COMPLETED", correlation_id: "run:123456"
  }).allowed, true);
  assert.equal(evaluateSentinelAction({
    action: "append_sentinel_audit_event", environment: "preview",
    scope: "sentinel_internal", actor: "sentinel",
    event_type: "bad event", correlation_id: "run:123456"
  }).reason, "AUDIT_EVENT_INVALID");
});

test("security findings reject phone numbers even when formatted with separators", () => {
  for (const phone of ["06 12 34 56 78", "+33 6 12 34 56 78", "06-12-34-56-78"]) {
    assert.equal(evaluateSentinelAction({
      action: "record_security_finding", environment: "preview",
      scope: "sentinel_internal", actor: "sentinel",
      finding: {
        severity: "HIGH", category: "PRIVACY",
        title: "Personal data in evidence",
        summary: `Unexpected contact value: ${phone}`,
        evidence_refs: ["ci:123"]
      }
    }).reason, "FINDING_INVALID_OR_SENSITIVE", phone);
  }
});
