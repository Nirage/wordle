import { test } from "node:test";
import assert from "node:assert/strict";
import { GUEST_KEY, IMPORT_KEY, loadResults, mergeResults } from "./results-storage.mjs";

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
