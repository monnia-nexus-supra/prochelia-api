import test from "node:test";
import assert from "node:assert/strict";
import { FORGE_GITHUB_APP_POLICY, validateForgeGitHubWrite, forgeGitHubReadRepository, forgeGitHubCreateBranch } from "../src/forge/github-app.js";
const repo = "rzem92-png/prochelia-api";
const sha = "a".repeat(40);
const branch = "forge/test-task";
test("adapter is pinned to the API repository and least-privilege permissions", () => {
  assert.equal(FORGE_GITHUB_APP_POLICY.repository, repo);
  assert.deepEqual(FORGE_GITHUB_APP_POLICY.permissions, { contents: "write", pull_requests: "write", metadata: "read" });
  assert.equal(FORGE_GITHUB_APP_POLICY.merge, false);
  assert.equal(FORGE_GITHUB_APP_POLICY.production, false);
});
test("only dedicated FORGE branches from immutable SHAs can be created", () => {
  assert.deepEqual(validateForgeGitHubWrite({ repository: repo, operation: "create_branch", branch, baseSha: sha }), { allowed: true });
  for (const invalid of ["main", "release/prod", "feature/test", "../forge/x"]) assert.equal(validateForgeGitHubWrite({ repository: repo, operation: "create_branch", branch: invalid, baseSha: sha }).allowed, false);
  assert.equal(validateForgeGitHubWrite({ repository: repo, operation: "create_branch", branch, baseSha: "not-a-sha" }).allowed, false);
});
test("file writes reject sensitive paths and require expected branch HEAD", () => {
  for (const path of [".github/workflows/deploy.yml", ".github/actions/release/action.yml", "wrangler.jsonc", ".dev.vars", "migrations/0001.sql", "src/auth/session.js", "src/auth.js", "src/session.js", "src/identity.js", "src/payments/settlement.js", "src/stripe.js", "src/billing.ts", "src/finance.js", "src/permissions.ts", "secrets/private.pem", "package-lock.json"]) {
    assert.equal(validateForgeGitHubWrite({ repository: repo, operation: "put_file", branch, path, expectedHeadSha: sha }).allowed, false, path);
  }
  assert.equal(validateForgeGitHubWrite({ repository: repo, operation: "put_file", branch, path: "src/feature.js", expectedHeadSha: sha }).allowed, true);
  assert.equal(validateForgeGitHubWrite({ repository: repo, operation: "put_file", branch, path: "src/feature.js", expectedHeadSha: "" }).allowed, false);
});
test("draft PR creation is restricted to main and dedicated branches", () => {
  assert.equal(validateForgeGitHubWrite({ repository: repo, operation: "create_draft_pr", branch, base: "main", draft: true }).allowed, true);
  assert.equal(validateForgeGitHubWrite({ repository: repo, operation: "create_draft_pr", branch, base: "production", draft: true }).allowed, false);
  assert.equal(validateForgeGitHubWrite({ repository: repo, operation: "create_draft_pr", branch, base: "main", draft: false }).allowed, false);
});
test("other repositories, unknown operations, merge and deploy are denied", () => {
  for (const operation of ["merge", "deploy", "delete_branch", "change_permissions", "read_secret"]) assert.equal(validateForgeGitHubWrite({ repository: repo, operation, branch, base: "main", draft: true }).allowed, false);
  assert.equal(validateForgeGitHubWrite({ repository: "another-owner/another-repo", operation: "create_branch", branch, baseSha: sha }).allowed, false);
});
test("missing App installation credentials fail closed without network access", async () => {
  await assert.rejects(() => forgeGitHubReadRepository({}), /FORGE_GITHUB_APP_NOT_CONFIGURED/);
  await assert.rejects(() => forgeGitHubCreateBranch({}, { branch, baseSha: sha }), /FORGE_GITHUB_APP_NOT_CONFIGURED/);
});
