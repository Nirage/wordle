import { test } from "node:test";
import assert from "node:assert/strict";
import { GUEST_KEY, IMPORT_KEY, getModeRecord, loadResults, matchesResultMode, mergeResults } from "./results-storage.mjs";

function storage(initial = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, value),
  };
}

test("imports local history once into the first account and keeps accounts separate", () => {
  const guest = { id: "guest", date: "2026-01-01T00:00:00.000Z" };
  const store = storage({ [GUEST_KEY]: JSON.stringify([guest]) });
  assert.deepEqual(loadResults(store, "alice"), { results: [guest], pending: [guest] });
  assert.equal(store.getItem(IMPORT_KEY), "alice");
  assert.deepEqual(loadResults(store, "bob"), { results: [], pending: [] });
  assert.deepEqual(loadResults(store, null).results, [guest]);
  assert.deepEqual(loadResults(store, "alice").pending, [guest]);
});

test("merges retries without duplicates and does not overwrite invalid history", () => {
  const first = { id: "one", date: "2026-01-01T00:00:00.000Z" };
  const second = { id: "two", date: "2026-02-01T00:00:00.000Z" };
  assert.deepEqual(mergeResults([first], [first, second]), [second, first]);
  const store = storage({ [GUEST_KEY]: "{}" });
  assert.throws(() => loadResults(store, "alice"), /Invalid saved history/);
  assert.equal(store.getItem(IMPORT_KEY), null);
  assert.equal(store.getItem(GUEST_KEY), "{}");
});

test("counts results separately by mode, including legacy games as standard", () => {
  const results = [
    { won: true },
    { won: false, mode: "standard" },
    { won: true, mode: "hard" },
    { won: false, mode: "hard" },
    { won: true, mode: "hard" },
  ];
  assert.deepEqual(getModeRecord(results, "standard"), { wins: 1, losses: 1 });
  assert.deepEqual(getModeRecord(results, "hard"), { wins: 2, losses: 1 });
  assert.deepEqual(getModeRecord([], "hard"), { wins: 0, losses: 0 });
});

test("filters history by mode, including legacy results as standard", () => {
  const results = [{ id: "legacy" }, { id: "standard", mode: "standard" }, { id: "hard", mode: "hard" }, { id: "one", mode: "one-shot" }];
  const ids = (mode) => results.filter((result) => matchesResultMode(result, mode)).map((result) => result.id);
  assert.deepEqual(ids(null), ["legacy", "standard", "hard", "one"]);
  assert.deepEqual(ids("standard"), ["legacy", "standard"]);
  assert.deepEqual(ids("hard"), ["hard"]);
  assert.deepEqual(ids("one-shot"), ["one"]);
});

test("retains a known mode when merging an older copy of a result", () => {
  const result = { id: "one", date: "2026-01-01T00:00:00.000Z", mode: "hard" };
  assert.deepEqual(mergeResults([result], [{ id: result.id, date: result.date }]), [result]);
});
