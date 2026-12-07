import { test } from "node:test";
import assert from "node:assert/strict";
import { fetchDefinition } from "./dictionary.mjs";

test("returns meanings with their parts of speech and attribution for the exact answer", async () => {
  const signal = new AbortController().signal;
  const result = await fetchDefinition("APPLE", signal, async (url, options) => {
    assert.equal(url, "https://api.dictionaryapi.dev/api/v2/entries/en/apple");
    assert.equal(options.signal, signal);
    return { ok: true, json: async () => [
      { word: "apples", meanings: [] },
      {
        word: "apple",
        sourceUrls: ["https://en.wiktionary.org/wiki/apple"],
        license: { name: "CC BY-SA 3.0", url: "https://creativecommons.org/licenses/by-sa/3.0" },
        meanings: [
          { partOfSpeech: "noun", definitions: [{ definition: " A fruit. " }] },
          { partOfSpeech: "verb", definitions: [{ definition: "To form apples." }] },
          { partOfSpeech: "adjective", definitions: [] },
        ],
      },
    ] };
  });
  assert.deepEqual(result, {
    meanings: [{ partOfSpeech: "noun", definition: "A fruit." }, { partOfSpeech: "verb", definition: "To form apples." }],
    source: "https://en.wiktionary.org/wiki/apple",
    licenseName: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
  });
});

test("handles missing definitions and rejects lookup failures", async () => {
  assert.equal(await fetchDefinition("APPLE", undefined, async () => ({ status: 404 })), null);
  assert.equal(await fetchDefinition("APPLE", undefined, async () => ({
    ok: true,
    json: async () => [{ word: "apple", meanings: [{ partOfSpeech: "noun", definitions: [{ definition: "A fruit." }] }], sourceUrls: ["javascript:alert(1)"], license: { name: "CC BY-SA", url: "https://creativecommons.org/licenses/by-sa/3.0" } }],
  })), null);
  await assert.rejects(fetchDefinition("APPLE", undefined, async () => ({ ok: false, status: 503 })), /503/);
  await assert.rejects(fetchDefinition("APPLE", undefined, async () => ({ ok: true, json: async () => ({}) })), /invalid response/);
});
