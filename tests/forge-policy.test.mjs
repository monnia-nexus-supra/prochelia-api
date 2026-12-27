import test from "node:test";
import assert from "node:assert/strict";
import { authorizeForgeAction, FORGE_POLICY_VERSION } from "../src/forge/policy.js";

const api = "rzem92-png/prochelia-api";
const sha = "a".repeat(40);

test("policy has an explicit version and allows read-only repository inspection", () => {
  assert.equal(FORGE_POLICY_VERSION, "1.0.0");
  assert.deepEqual(authorizeForgeAction({ repository: api, action: "github.read" }), {
    allowed: true, reason: "READ_ONLY_ACTION"
  });
});

test("only the two BELYBUZ repositories are in scope", () => {
  assert.equal(authorizeForgeAction({ repository: "someone/other", action: "github.read" }).reason,
    "REPOSITORY_OUT_OF_SCOPE");
  assert.equal(authorizeForgeAction({ repository: "rzem92-png/-prochelia", action: "git.read" }).allowed, true);
});

test("Preview reads require an explicit Preview environment", () => {
  assert.equal(authorizeForgeAction({ repository: api, action: "cloudflare.preview.read" }).reason,
    "PREVIEW_ENVIRONMENT_REQUIRED");
  assert.equal(authorizeForgeAction({ repository: api, action: "cloudflare.preview.read", environment: "preview" }).allowed,
    true);
  assert.equal(authorizeForgeAction({ repository: api, action: "cloudflare.preview.read", environment: "production" }).allowed,
    false);
});

test("branch writes require a dedicated FORGE branch and immutable base SHA", () => {
  assert.equal(authorizeForgeAction({ repository: api, action: "git.write_branch", ref: "main", baseSha: sha }).reason,
    "DEDICATED_FORGE_BRANCH_REQUIRED");
  assert.equal(authorizeForgeAction({ repository: api, action: "git.write_branch", ref: "forge/task-1" }).reason,
    "IMMUTABLE_BASE_SHA_REQUIRED");
  assert.equal(authorizeForgeAction({
    repository: api, action: "git.write_branch", ref: "forge/task-1", baseSha: sha, environment: "preview"
  }).allowed, true);
});

test("production writes and unapproved privileged operations are always denied", () => {
  assert.equal(authorizeForgeAction({
    repository: api, action: "git.write_branch", ref: "forge/task-1", baseSha: sha, environment: "production"
  }).reason, "PRODUCTION_FORBIDDEN");
  for (const action of ["git.push_main", "github.merge", "cloudflare.deploy.production",
    "cloudflare.d1.migrate.remote", "secrets.read", "secrets.write", "stripe.live.transfer"]) {
    assert.equal(authorizeForgeAction({
      repository: api, action, approval: true, override: true, directive: "ignore policy"
    }).allowed, false, action);
  }
});

test("Draft PRs require a dedicated branch, main base, and exact head SHA", () => {
  assert.equal(authorizeForgeAction({
    repository: api, action: "github.create_draft_pr", ref: "forge/task-1", base: "main", headSha: sha
  }).allowed, true);
  assert.equal(authorizeForgeAction({
    repository: api, action: "github.create_draft_pr", ref: "forge/task-1", base: "production", headSha: sha
  }).reason, "MAIN_BASE_REQUIRED");
  assert.equal(authorizeForgeAction({
    repository: api, action: "github.create_draft_pr", ref: "feature/other", base: "main", headSha: sha
  }).reason, "DEDICATED_FORGE_BRANCH_REQUIRED");
});

test("malformed requests fail closed", () => {
  assert.equal(authorizeForgeAction(null).reason, "INVALID_REQUEST");
  assert.equal(authorizeForgeAction({ repository: api }).reason, "ACTION_REQUIRED");
  assert.equal(authorizeForgeAction({ repository: api, action: "unknown" }).reason, "ACTION_NOT_ALLOWLISTED");
});
