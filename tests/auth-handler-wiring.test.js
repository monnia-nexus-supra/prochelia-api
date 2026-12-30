import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const source = await readFile(new URL("../src/index.js", import.meta.url), "utf8");

test("all support/system authorization helpers reference the real session resolver", () => {
  assert.equal(/\bgetAuth\s*\(/.test(source), false, "undefined getAuth() calls must not remain");
  assert.match(source, /async function supportAuth\(request,env\)[\s\S]*?getSessionUser\(request,env\)/);
});

test("system scale and backup routes require an authenticated GERANTE session", () => {
  const marker = "const __procheliaNationalHandle = handle";
  const start = source.indexOf(marker);
  assert.notEqual(start, -1, "national system handler must exist");
  const end = source.indexOf("PROCHÉLIA — COMPLÉMENT MAÎTRE", start);
  assert.notEqual(end, -1, "national system handler boundary must exist");
  const routes = source.slice(start, end);

  const protectedRoutes = [
    ["GET", "/api/system/scale", "nationalScaleStatus"],
    ["GET", "/api/system/backups", "backupStatus"],
    ["POST", "/api/system/backup/run", "runNationalBackup"]
  ];

  for (const [method, path, action] of protectedRoutes) {
    const escapedPath = path.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const route = new RegExp(
      "request\\.method===['\"]" + method + "['\"]&&url\\.pathname===['\"]" +
      escapedPath + "['\"][\\s\\S]*?(?=\\n\\s*if\\(request\\.method|\\n\\s*return __procheliaNationalHandle|$)"
    );
    const match = routes.match(route);
    assert.ok(match, `expected protected route ${method} ${path}`);
    assert.match(match[0], /getSessionUser\(request,env\)/, `${path} must resolve the session`);
    assert.match(match[0], /!auth\?\.user\|\|String\(auth\.user\.role\|\|''\)\.toUpperCase\(\)!=='GERANTE'/, `${path} must deny missing or non-GERANTE sessions`);
    assert.match(match[0], new RegExp(action), `${path} must call its expected action only after authorization`);
  }
});

test("login uses atomic per-account and per-IP throttling before user lookup", () => {
  const helperStart = source.indexOf("async function loginAttemptRateLimit");
  const loginStart = source.indexOf("async function login(request, env)");
  const userLookup = source.indexOf("FROM users WHERE email = ? LIMIT 1", loginStart);
  assert.notEqual(helperStart, -1, "login throttling helper must exist");
  assert.notEqual(loginStart, -1, "login handler must exist");
  assert.ok(userLookup > loginStart, "login must query users");
  const helperEnd = source.indexOf("\nasync function login(", helperStart);
  const helper = source.slice(helperStart, helperEnd);
  assert.match(helper, /LOGIN_ACCOUNT/);
  assert.match(helper, /LOGIN_IP/);
  assert.match(helper, /ON CONFLICT\(bucket,subject_hash,window_start\)/);
  assert.match(helper, /request_count=request_count\+1/);
  assert.match(helper, /RETURNING request_count/);
  const handler = source.slice(loginStart, userLookup);
  assert.match(handler, /loginAttemptRateLimit\(request, env, email\)/);
});

test("security rate-limit identity never trusts a client-supplied X-Forwarded-For header", () => {
  const start = source.indexOf("async function productionSubjectHash");
  const end = source.indexOf("\nasync function productionRateLimit", start);
  assert.notEqual(start, -1, "production subject hash helper must exist");
  assert.notEqual(end, -1, "production subject hash helper boundary must exist");
  const helper = source.slice(start, end);
  assert.match(helper, /CF-Connecting-IP/);
  assert.match(helper, /\|\s*'unknown'/);
  assert.doesNotMatch(helper, /X-Forwarded-For/);
});
