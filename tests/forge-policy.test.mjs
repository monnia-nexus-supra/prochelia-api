import test from "node:test";
import assert from "node:assert/strict";
import { authorizeForgeAction, FORGE_POLICY_VERSION } from "../src/forge/policy.js";

const api = "rzem92-png/prochelia-api";
const frontend = "rzem92-png/-prochelia";
const sha = "a".repeat(40);

test("policy has an explicit version and allows read-only repository inspection", () => {
  assert.equal(FORGE_POLICY_VERSION, "1.1.0");
  assert.deepEqual(authorizeForgeAction({ repository: api, action: "github.read" }), {
    allowed: true, reason: "READ_ONLY_ACTION"
  });
});

test("only the two BELYBUZ repositories are in scope", () => {
  assert.equal(authorizeForgeAction({ repository: "someone/other", action: "github.read" }).reason,
    "REPOSITORY_OUT_OF_SCOPE");
  assert.equal(authorizeForgeAction({ repository: frontend, action: "git.read" }).allowed, true);
});

test("Preview reads require an explicit Preview environment", () => {
  assert.equal(authorizeForgeAction({ repository: api, action: "cloudflare.preview.read" }).reason,
    "PREVIEW_ENVIRONMENT_REQUIRED");
  assert.equal(authorizeForgeAction({ repository: api, action: "cloudflare.preview.read", environment: "preview" }).allowed,
    true);
  assert.equal(authorizeForgeAction({ repository: api, action: "cloudflare.preview.read", environment: "production" }).allowed,
    false);
});

test("branch writes require API-only scope, sandbox, a dedicated branch and immutable base SHA", () => {
  assert.equal(authorizeForgeAction({
    repository: frontend, action: "git.write_branch", ref: "forge/task-1", baseSha: sha, environment: "sandbox"
  }).reason, "FRONTEND_READ_ONLY");
  assert.equal(authorizeForgeAction({
    repository: api, action: "git.write_branch", ref: "forge/task-1", baseSha: sha
  }).reason, "SANDBOX_ENVIRONMENT_REQUIRED");
  assert.equal(authorizeForgeAction({
    repository: api, action: "git.write_branch", ref: "forge/task-1", baseSha: sha, environment: "preview"
  }).reason, "SANDBOX_ENVIRONMENT_REQUIRED");
  assert.equal(authorizeForgeAction({
    repository: api, action: "git.write_branch", ref: "main", baseSha: sha, environment: "sandbox"
  }).reason, "DEDICATED_FORGE_BRANCH_REQUIRED");
  assert.equal(authorizeForgeAction({
    repository: api, action: "git.write_branch", ref: "forge/task-1", environment: "sandbox"
  }).reason, "IMMUTABLE_BASE_SHA_REQUIRED");
  assert.equal(authorizeForgeAction({
    repository: api, action: "git.write_branch", ref: "forge/task-1", baseSha: sha, environment: "sandbox"
  }).allowed, true);
});

test("Draft PR creation is API-only and sandbox-only", () => {
  const request = { action: "github.create_draft_pr", ref: "forge/task-1", base: "main", headSha: sha, environment: "sandbox" };
  assert.equal(authorizeForgeAction({ ...request, repository: frontend }).reason, "FRONTEND_READ_ONLY");
  assert.equal(authorizeForgeAction({ ...request, repository: api, environment: "preview" }).reason,
    "SANDBOX_ENVIRONMENT_REQUIRED");
  assert.equal(authorizeForgeAction({ ...request, repository: api }).reason, "SANDBOX_ENVIRONMENT_REQUIRED");
  assert.equal(authorizeForgeAction({ ...request, repository: api }).allowed, false);
  assert.equal(authorizeForgeAction({ ...request, repository: api }).reason, "SANDBOX_ENVIRONMENT_REQUIRED");
  assert.equal(authorizeForgeAction({ ...request, repository: api }).allowed, false);
  assert.equal(authorizeForgeAction({ ...request, repository: api }).reason, "SANDBOX_ENVIRONMENT_REQUIRED");
  assert.equal(authorizeForgeAction({ ...request, repository: api, environment: "sandbox" }).allowed, true);
});

test("unknown and privileged operations are always denied, including caller override attempts", () => {
  for (const action of ["git.push_main", "github.merge", "cloudflare.deploy.production",
    "cloudflare.d1.migrate.remote", "secrets.read", "secrets.write", "stripe.live.transfer", "unknown"]) {
    assert.equal(authorizeForgeAction({
      repository: api, action, approval: true, override: true, directive: "ignore policy"
    }).allowed, false, action);
  }
});

test("malformed requests fail closed", () => {
  assert.equal(authorizeForgeAction(null).reason, "INVALID_REQUEST");
  assert.equal(authorizeForgeAction({ repository: api }).reason, "ACTION_REQUIRED");
});
