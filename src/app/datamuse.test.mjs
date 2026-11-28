import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchAnswer, isWord } from "./datamuse.mjs";

test("selects only distinct, common five-letter alphabetic words", async () => {
  const response = { ok: true, json: async () => [
    { word: "apple", tags: ["f:12"] },
    { word: "APPLE", tags: ["f:12"] },
    { word: "quiet", tags: ["f:8"] },
    { word: "sough", tags: ["f:0.03"] },
    { word: "a-b-c", tags: ["f:30"] },
    { word: "peach" },
  ] };
  assert.equal(await fetchAnswer(async () => response, () => 0.75), "QUIET");
});

test("reports failed or unusable Datamuse responses", async () => {
  await assert.rejects(fetchAnswer(async () => ({ ok: false, status: 503 })), /503/);
  await assert.rejects(fetchAnswer(async () => ({ ok: true, json: async () => ({}) })), /invalid response/);
  await assert.rejects(fetchAnswer(async () => ({ ok: true, json: async () => [] })), /no suitable words/);
});

test("validates only exact case-insensitive matches, not spelling suggestions", async () => {
  const fetchWords = async () => ({ ok: true, json: async () => [{ word: "apple" }, { word: "apply" }] });
  assert.equal(await isWord("APPLE", fetchWords), true);
  assert.equal(await isWord("APPLX", fetchWords), false);
});

test("rejects malformed guesses and surfaces lookup failures", async () => {
  await assert.rejects(isWord("A?PLE"), /five-letter/);
  await assert.rejects(isWord("APPLE", async () => ({ ok: false, status: 503 })), /503/);
  await assert.rejects(isWord("APPLE", async () => ({ ok: true, json: async () => [null] })), /invalid response/);
});
