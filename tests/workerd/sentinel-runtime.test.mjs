import { describe, expect, it } from "vitest";
import { env } from "cloudflare:workers";

const TOKEN = env.SENTINEL_RUNTIME_TOKEN;
const EVENT_ID = () => crypto.randomUUID().replaceAll("-", "");
const CORRELATION = "sentinel-workerd-preview-test";

function runtimeFor(name) {
  const id = env.SENTINEL_RUNTIME.idFromName(name);
  return env.SENTINEL_RUNTIME.get(id);
}

function heartbeat(eventId, status = "HEALTHY") {
  return {
    event_id: eventId,
    event_type: "HEARTBEAT",
    correlation_id: CORRELATION,
    occurred_at: new Date().toISOString(),
    component: "API_PREVIEW",
    status
  };
}

async function call(stub, path, { method = "GET", token = TOKEN, body } = {}) {
  const headers = new Headers();
  if (token !== null) headers.set("authorization", "Bearer " + token);
  if (body !== undefined) headers.set("content-type", "application/json");
  const response = await stub.fetch(new Request("https://sentinel.internal" + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body)
  }));
  return { response, payload: await response.json() };
}

describe("SENTINEL Durable Object on Cloudflare workerd", () => {
  it("authenticates health and event endpoints and fails closed for missing/invalid tokens", async () => {
    const stub = runtimeFor("auth-" + crypto.randomUUID());
    expect((await call(stub, "/internal/health", { token: null })).response.status).toBe(401);
    expect((await call(stub, "/internal/health", { token: "short" })).response.status).toBe(401);
    expect((await call(stub, "/internal/health")).response.status).toBe(200);
    expect((await call(stub, "/internal/events", {
      method: "POST", token: null, body: heartbeat(EVENT_ID())
    })).response.status).toBe(401);
  });

  it("persists events, handles exact replay and rejects conflicting event IDs", async () => {
    const stub = runtimeFor("persistence-" + crypto.randomUUID());
    const item = heartbeat(EVENT_ID());
    const first = await call(stub, "/internal/events", { method: "POST", body: item });
    expect(first.response.status).toBe(201);
    expect(first.payload.duplicate).toBe(false);

    const replay = await call(runtimeFor("persistence-" + stub.id.toString()), "/internal/events", {
      method: "POST", body: item
    });
    // The second call below uses the same durable object identity via the same stub.
    const exactReplay = await call(stub, "/internal/events", { method: "POST", body: item });
    expect(exactReplay.response.status).toBe(200);
    expect(exactReplay.payload.duplicate).toBe(true);
    expect(replay.response.status).toBe(201);

    const conflict = await call(stub, "/internal/events", {
      method: "POST", body: { ...item, status: "DEGRADED" }
    });
    expect(conflict.response.status).toBe(409);
    expect(conflict.payload.error).toBe("EVENT_ID_CONFLICT");

    const health = await call(stub, "/internal/health");
    expect(health.payload.append_only).toBe(true);
    expect(health.payload.production_enabled).toBe(false);
    expect(health.payload.totals.reduce((sum, row) => sum + row.total, 0)).toBe(1);
  });

  it("serializes concurrent exact retries without duplicate ledger rows or unhandled errors", async () => {
    const stub = runtimeFor("concurrent-" + crypto.randomUUID());
    const item = heartbeat(EVENT_ID());
    const results = await Promise.all(Array.from({ length: 8 }, () =>
      call(stub, "/internal/events", { method: "POST", body: item })
    ));
    expect(results.every(result => [200, 201].includes(result.response.status))).toBe(true);
    const health = await call(stub, "/internal/health");
    expect(health.payload.totals.reduce((sum, row) => sum + row.total, 0)).toBe(1);
  });

  it("rejects unknown fields, wrong content types, malformed JSON and oversized bodies", async () => {
    const stub = runtimeFor("validation-" + crypto.randomUUID());
    const unknown = await call(stub, "/internal/events", {
      method: "POST", body: { ...heartbeat(EVENT_ID()), raw_logs: "forbidden" }
    });
    expect(unknown.response.status).toBe(400);

    const wrongType = await stub.fetch(new Request("https://sentinel.internal/internal/events", {
      method: "POST",
      headers: { authorization: "Bearer " + TOKEN, "content-type": "text/plain" },
      body: "{}"
    }));
    expect(wrongType.status).toBe(415);

    const malformed = await stub.fetch(new Request("https://sentinel.internal/internal/events", {
      method: "POST",
      headers: { authorization: "Bearer " + TOKEN, "content-type": "application/json" },
      body: "{"
    }));
    expect(malformed.status).toBe(400);

    const oversized = await stub.fetch(new Request("https://sentinel.internal/internal/events", {
      method: "POST",
      headers: { authorization: "Bearer " + TOKEN, "content-type": "application/json" },
      body: JSON.stringify({ ...heartbeat(EVENT_ID()), padding: "x".repeat(9000) })
    }));
    expect(oversized.status).toBe(413);
  });
});
