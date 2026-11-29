import { test } from "node:test";
import assert from "node:assert/strict";
import { getDailyWord } from "./daily-words.mjs";

test("the word stays the same throughout a UTC day and changes at midnight", () => {
  const morning = getDailyWord(new Date("2026-11-29T00:00:00Z"));
  const evening = getDailyWord(new Date("2026-11-29T23:59:59Z"));
  const tomorrow = getDailyWord(new Date("2026-11-30T00:00:00Z"));
  assert.deepEqual(morning, evening);
  assert.notEqual(morning.word, tomorrow.word);
  assert.ok(morning.meaning && morning.example);
});

test("completing a game advances the word and preserves the selection on reload", () => {
  const date = new Date("2026-11-29T12:00:00Z");
  assert.notEqual(getDailyWord(date, 1).word, getDailyWord(date, 0).word);
  assert.deepEqual(getDailyWord(date, 1), getDailyWord(new Date("2026-11-29T23:59:59Z"), 1));
  assert.notEqual(getDailyWord(date, 2).word, getDailyWord(date, 1).word);
});

test("the rotation has 1,000 distinct words with meanings and examples", () => {
  const date = new Date("2026-11-29T12:00:00Z");
  const words = Array.from({ length: 1_000 }, (_, games) => getDailyWord(date, games));
  assert.equal(new Set(words.map(({ word }) => word.toLowerCase())).size, 1_000);
  assert.ok(words.every(({ word, meaning, example }) => word && meaning && example));
  assert.deepEqual(getDailyWord(date, 1_000), words[0]);
});
