import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "./index.js";

function token(uid, overrides = {}) {
  const now = Math.floor(Date.now() / 1000);
  const claims = { sub: uid, aud: "wordle-3cf73", iss: "https://securetoken.google.com/wordle-3cf73", iat: now - 1, auth_time: now - 1, exp: now + 3600, ...overrides };
  return `header.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.signature`;
}

function database() {
  const rows = new Map();
  return {
    prepare(sql) {
      return { bind(...args) {
        return {
          args,
          sql,
          all: async () => ({ results: [...rows.values()].filter((row) => row.user_id === args[0]).map(({ user_id, ...row }) => row) }),
        };
      } };
    },
    async batch(statements) {
      for (const { args } of statements) {
        const [user_id, id, date, word, won, attempts, mode] = args;
        const key = `${user_id}:${id}`;
        if (!rows.has(key)) rows.set(key, { user_id, id, date, word, won, attempts, mode });
      }
    },
  };
}

test("syncs results only for the verified user and handles retries idempotently", async () => {
  const originalFetch = globalThis.fetch;
  const db = database();
  globalThis.fetch = async (url, options) => {
    assert.match(url, /^https:\/\/identitytoolkit\.googleapis\.com\//);
    const claims = JSON.parse(Buffer.from(JSON.parse(options.body).idToken.split(".")[1], "base64url"));
    return Response.json({ users: [{ localId: claims.sub }] });
  };
  const request = (uid, method, body) => new Request("https://worker.test/results", {
    method, headers: { Authorization: `Bearer ${token(uid)}`, Origin: "https://wordle.nirage.co.uk" },
    body: body && JSON.stringify(body),
  });
  try {
    const result = { id: "one", date: "2026-12-17T12:00:00.000Z", word: "APPLE", won: true, attempts: 3, mode: "hard" };
    const legacy = { ...result, id: "two" };
    delete legacy.mode;
    assert.equal((await worker.fetch(request("alice", "POST", { results: [result, legacy] }), { DB: db })).status, 200);
    await worker.fetch(request("alice", "POST", { results: [result] }), { DB: db });
    const alice = await worker.fetch(request("alice", "GET"), { DB: db });
    assert.equal(alice.headers.get("Access-Control-Allow-Origin"), "https://wordle.nirage.co.uk");
    const data = await alice.json();
    assert.equal(data.modeSupport, true);
    assert.deepEqual(data.results, [result, { ...legacy, mode: "standard" }]);
    assert.deepEqual((await (await worker.fetch(request("bob", "GET"), { DB: db })).json()).results, []);
    assert.equal((await worker.fetch(request("alice", "POST", { results: [{ ...result, won: false }] }), { DB: db })).status, 400);
    assert.equal((await worker.fetch(request("alice", "POST", { results: [{ ...result, mode: "unknown" }] }), { DB: db })).status, 400);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("rejects unauthenticated, expired, wrong-project, and untrusted-origin requests", async () => {
  const db = database();
  const fetchRequest = (authorization, origin = "https://wordle.nirage.co.uk") => worker.fetch(new Request("https://worker.test/results", {
    headers: { ...(authorization ? { Authorization: authorization } : {}), Origin: origin },
  }), { DB: db });
  assert.equal((await fetchRequest()).status, 401);
  assert.equal((await fetchRequest(`Bearer ${token("alice", { exp: 1 })}`)).status, 401);
  assert.equal((await fetchRequest(`Bearer ${token("alice", { aud: "other-project" })}`)).status, 401);
  assert.equal((await fetchRequest(`Bearer ${token("alice")}`, "https://example.com")).status, 403);
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () => Response.json({ error: "invalid token" }, { status: 400 });
    assert.equal((await fetchRequest(`Bearer ${token("alice")}`)).status, 401);
    globalThis.fetch = async () => Response.json({ users: [{ localId: "bob" }] });
    assert.equal((await fetchRequest(`Bearer ${token("alice")}`)).status, 401);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
