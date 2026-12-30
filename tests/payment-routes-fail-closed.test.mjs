import test from "node:test";
import assert from "node:assert/strict";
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
