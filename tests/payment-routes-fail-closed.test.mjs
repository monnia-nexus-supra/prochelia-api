import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import worker from "../src/index.js";

test("all advertised payment routes fail closed before touching D1", async () => {
  const paths = [
    "/api/payments/onboard",
    "/api/payments/status",
    "/api/payments/mission/create",
    "/api/payments/mission/finalize",
    "/api/payments/payout",
    "/api/payments/webhook",
    "/api/payments/dispute",
    "/api/payments/dispute/resolve"
  ];
  let databaseCalls = 0;
  const env = {
    DB: {
      prepare() {
        databaseCalls++;
        throw new Error("D1 must not be touched by disabled payment routes");
      }
    }
  };

  for (const path of paths) {
    for (const method of ["GET", "POST"]) {
      const response = await worker.fetch(new Request("https://api.example.test" + path, { method }), env);
      assert.equal(response.status, 503, path + " " + method);
      assert.equal(response.headers.get("cache-control"), "no-store");
      const body = await response.json();
      assert.equal(body.ok, false);
      const tenantScopedError = method === "POST" && path === "/api/payments/mission/create"
        ? "TENANT_SCOPED_PAYMENT_CREATION_NOT_READY"
        : method === "POST" && path === "/api/payments/dispute"
          ? "TENANT_SCOPED_PAYMENT_DISPUTE_NOT_READY"
          : method === "POST" && path === "/api/payments/dispute/resolve"
            ? "TENANT_SCOPED_PAYMENT_DISPUTE_RESOLUTION_NOT_READY"
            : "PAYMENT_FLOW_NOT_ENABLED";
      assert.equal(body.error, tenantScopedError);
      assert.equal(body.write_enabled, false);
    }
  }
  assert.equal(databaseCalls, 0);
});

test("payment hard-stop route map contains no duplicate method/path keys", async () => {
  const source = await readFile(new URL("../src/index.js", import.meta.url), "utf8");
  const start = source.indexOf("const TENANT_SCOPE_BLOCKED_ROUTES = new Map([");
  const end = source.indexOf("\n]);", start);
  assert.notEqual(start, -1);
  assert.notEqual(end, -1);
  const entries = [...source.slice(start, end).matchAll(/\['(GET|POST|PUT|PATCH|DELETE) ([^']+)',\s*'[^']+'\]/g)]
    .map(match => `${match[1]} ${match[2]}`);
  assert.ok(entries.length > 0, "route map entries must be discoverable");
  assert.equal(new Set(entries).size, entries.length, "duplicate blocked route keys are not allowed");
});
