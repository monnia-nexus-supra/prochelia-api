import test from "node:test";
import assert from "node:assert/strict";
import { updateLanguagePreference } from "../src/index.js";

function makeRequest(body) {
  return new Request("https://api.example.test/api/auth/language", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
}

function makeEnv(initial = "fr") {
  let stored = initial;
  const env = {
    DB: {
      prepare(sql) {
        return {
          bind(...values) {
            return {
              async run() {
                if (sql.startsWith("UPDATE users SET preferred_language")) stored = values[0];
                return { meta: { changes: 1 } };
              },
              async first() {
                return { preferred_language: stored };
              }
            };
          }
        };
      }
    }
  };
  return { env, getStored: () => stored };
}

const authenticated = async () => ({ user: { id: "synthetic-user-1" } });

test("language preference requires an authenticated account", async () => {
  const { env } = makeEnv();
  const response = await updateLanguagePreference(makeRequest({ language: "fr" }), env, async () => null);
  assert.equal(response.status, 401);
  assert.equal((await response.json()).error, "UNAUTHENTICATED");
});

test("language preference rejects unknown codes and extra fields", async () => {
  const { env } = makeEnv();
  const unknown = await updateLanguagePreference(makeRequest({ language: "zz" }), env, authenticated);
  assert.equal(unknown.status, 400);
  assert.equal((await unknown.json()).error, "UNSUPPORTED_LANGUAGE");
  const extra = await updateLanguagePreference(makeRequest({ language: "fr", organization_id: "other-org" }), env, authenticated);
  assert.equal(extra.status, 400);
});

test("language preference persists supported African and regional language codes for the account", async () => {
  const { env, getStored } = makeEnv();
  for (const language of ["kab", "ary", "zgh", "tzm", "rif", "shi", "wo", "sw", "pt-br", "zh-hant"]) {
    const response = await updateLanguagePreference(makeRequest({ language }), env, authenticated);
    assert.equal(response.status, 200, language);
    assert.deepEqual(await response.json(), { ok: true, version: "V14.3.0-PREPRODUCTION-2026-10-19", preferred_language: language });
    assert.equal(getStored(), language);
  }
});

test("language preference fails closed when migration 0033 is not yet available", async () => {
  const env = { DB: { prepare() { throw new Error("no such column: preferred_language"); } } };
  const response = await updateLanguagePreference(makeRequest({ language: "fr" }), env, authenticated);
  assert.equal(response.status, 503);
  assert.equal((await response.json()).error, "LANGUAGE_PREFERENCE_NOT_READY");
});
