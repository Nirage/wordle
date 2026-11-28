import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchWordLists } from "./datamuse.mjs";

test("expands truncated prefixes and retains only valid words and frequent answers", async () => {
  const queries = [];
  const fetchWords = async (url) => {
    const pattern = new URL(url).searchParams.get("sp");
    queries.push(pattern);
    let data = [];
    if (pattern === "?????") data = [
      { word: "apple", tags: ["f:12"] },
      { word: "sough", tags: ["f:0.03"] },
      { word: "a-b-c", tags: ["f:30"] },
    ];
    if (pattern === "a????") data = Array(1000).fill({ word: "apple" });
    if (pattern === "ap???") data = [{ word: "apple" }, { word: "apply" }, { word: "a-b-c" }];
    return { ok: true, json: async () => data };
  };
  const result = await fetchWordLists(fetchWords);
  assert.deepEqual(result, { answers: ["APPLE"], words: ["APPLE", "APPLY"] });
  assert.ok(queries.includes("ap???"));
});

test("reports failed and malformed Datamuse responses", async () => {
  await assert.rejects(fetchWordLists(async () => ({ ok: false, status: 503 })), /503/);
  await assert.rejects(fetchWordLists(async () => ({ ok: true, json: async () => [null] })), /invalid response/);
  await assert.rejects(fetchWordLists(async () => ({ ok: true, json: async () => [] })), /no suitable answers/);
});
