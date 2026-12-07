const DICTIONARY_URL = "https://api.dictionaryapi.dev/api/v2/entries/en/";

function isHttpsUrl(value) {
  try {
    return typeof value === "string" && new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export async function fetchDefinition(word, signal, fetchWord = fetch) {
  const response = await fetchWord(`${DICTIONARY_URL}${encodeURIComponent(word.toLowerCase())}`, { signal });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Dictionary returned HTTP ${response.status}`);

  const entries = await response.json();
  if (!Array.isArray(entries)) throw new Error("Dictionary returned an invalid response");

  for (const entry of entries) {
    if (typeof entry?.word !== "string" || entry.word.toLowerCase() !== word.toLowerCase() ||
        !Array.isArray(entry.meanings) || !Array.isArray(entry.sourceUrls) ||
        !isHttpsUrl(entry.sourceUrls[0]) || typeof entry.license?.name !== "string" ||
        !entry.license.name.trim() || !isHttpsUrl(entry.license.url)) continue;

    const meanings = entry.meanings.flatMap((meaning) => {
      if (typeof meaning?.partOfSpeech !== "string" || !meaning.partOfSpeech.trim() || !Array.isArray(meaning.definitions)) return [];
      const definition = meaning.definitions.find((item) => typeof item?.definition === "string" && item.definition.trim());
      return definition ? [{ partOfSpeech: meaning.partOfSpeech, definition: definition.definition.trim() }] : [];
    });
    if (meanings.length) return {
      meanings,
      source: entry.sourceUrls[0],
      licenseName: entry.license.name,
      licenseUrl: entry.license.url,
    };
  }

  return null;
}
