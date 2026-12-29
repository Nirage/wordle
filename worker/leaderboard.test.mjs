import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "./index.js";

function token(uid) {
  const now = Math.floor(Date.now() / 1000);
  const claims = { sub: uid, aud: "wordle-3cf73", iss: "https://securetoken.google.com/wordle-3cf73", iat: now - 1, auth_time: now - 1, exp: now + 3600 };
  return `header.${Buffer.from(JSON.stringify(claims)).toString("base64url")}.signature`;
}

function database() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(readFileSync(new URL("./schema.sql", import.meta.url), "utf8"));
  sqlite.exec(readFileSync(new URL("./add-leaderboard.sql", import.meta.url), "utf8"));
  return {
    sqlite,
    prepare(sql) {
      const statement = sqlite.prepare(sql);
      function bound(args) {
        return {
          all: async () => ({ results: statement.all(...args) }),
          first: async () => statement.get(...args) ?? null,
          run: async () => ({ meta: { changes: Number(statement.run(...args).changes) } }),
        };
      }
      return { ...bound([]), bind: (...args) => bound(args) };
    },
  };
}

test("leaderboard requires authentication, opt-in, unique nicknames and five games", async () => {
  const db = database();
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.match(url, /^https:\/\/identitytoolkit\.googleapis\.com\//);
    const claims = JSON.parse(Buffer.from(JSON.parse(options.body).idToken.split(".")[1], "base64url"));
    return Response.json({ users: [{ localId: claims.sub }] });
  };
  const request = (uid, method = "GET", body) => worker.fetch(new Request("https://worker.test/leaderboard", {
    method,
    headers: uid ? { Authorization: `Bearer ${token(uid)}` } : {},
    body: body === undefined ? undefined : JSON.stringify(body),
  }), { DB: db });
  function addGames(uid, mode, games, wins) {
    for (let i = 0; i < games; i++) {
      if (mode === "one-shot") {
        db.sqlite.prepare("INSERT INTO one_shot_results VALUES (?, ?, ?, ?, ?, ?, ?)").run(uid, `${mode}-${i}`, "2026-01-01", "APPLE", i < wins ? 1 : 0, 1, 20);
      } else {
        db.sqlite.prepare("INSERT INTO game_results VALUES (?, ?, ?, ?, ?, ?, ?)").run(uid, `${mode}-${i}`, "2026-01-01", "APPLE", i < wins ? 1 : 0, 3, mode);
      }
    }
  }
  try {
    assert.equal((await request(null)).status, 401);
    assert.equal((await request(null, "POST", { nickname: "Anon" })).status, 401);
    assert.equal((await request("alice", "POST", { nickname: "Alice" })).status, 200);
    assert.equal((await request("bob", "POST", { nickname: "alice" })).status, 409);
    assert.equal((await request("bob", "POST", { nickname: "bob@example.com" })).status, 400);
    for (const [uid, name] of [["bob", "Bob"], ["carol", "Carol"], ["eve", "Eve"]]) {
      assert.equal((await request(uid, "POST", { nickname: name })).status, 200);
    }
    addGames("alice", "standard", 5, 4);
    addGames("alice", "hard", 5, 2);
    addGames("alice", "one-shot", 5, 4);
    addGames("bob", "standard", 10, 8);
    addGames("carol", "standard", 5, 4);
    addGames("eve", "standard", 4, 4);
    addGames("private-user-id", "standard", 5, 5);

    const response = await request("alice");
    const text = await response.text();
    assert.doesNotMatch(text, /private-user-id|alice@example|user_id/);
    const data = JSON.parse(text);
    assert.deepEqual(data.profile, { nickname: "Alice" });
    assert.deepEqual(data.boards.standard, [
      { rank: 1, nickname: "Bob", games: 10, wins: 8 },
      { rank: 2, nickname: "Alice", games: 5, wins: 4 },
      { rank: 2, nickname: "Carol", games: 5, wins: 4 },
    ]);
    assert.deepEqual(data.boards["one-shot"], [{ rank: 1, nickname: "Alice", games: 5, wins: 4 }]);
    assert.deepEqual(data.boards.overall.find((entry) => entry.nickname === "Alice"), { rank: 3, nickname: "Alice", games: 15, wins: 10 });
    assert.equal((await request("alice", "POST", { nickname: null })).status, 200);
    const afterLeaving = await (await request("alice")).json();
    assert.equal(afterLeaving.profile, null);
    assert.equal(afterLeaving.boards.overall.some((entry) => entry.nickname === "Alice"), false);
    assert.equal((await request("bob", "POST", { nickname: "Alice" })).status, 200);
  } finally {
    globalThis.fetch = originalFetch;
    db.sqlite.close();
  }
});
