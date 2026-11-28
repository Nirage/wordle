const API_URL = "https://api.datamuse.com/words";
const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const MAX_RESULTS = 1000;

async function fetchDatamuse(params, fetchWords) {
  const url = new URL(API_URL);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const response = await fetchWords(url.toString(), { signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`Datamuse returned HTTP ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data) || !data.every((entry) => typeof entry?.word === "string")) {
    throw new Error("Datamuse returned an invalid response");
  }
  return data;
}

export async function fetchWordLists(fetchWords = fetch) {
  const answersResponse = await fetchDatamuse({ sp: "?????", max: String(MAX_RESULTS), md: "f" }, fetchWords);
  const answers = new Set(answersResponse.flatMap((entry) => {
    if (!/^[a-z]{5}$/i.test(entry.word) || !Array.isArray(entry.tags)) return [];
    const frequency = entry.tags.find((tag) => typeof tag === "string" && tag.startsWith("f:"));
    if (!frequency || !Number.isFinite(Number(frequency.slice(2))) || Number(frequency.slice(2)) < 5) return [];
    return [entry.word.toUpperCase()];
  }));
  if (!answers.size) throw new Error("Datamuse returned no suitable answers");

  const words = new Set(answers);
  const pending = [...LETTERS];
  async function worker() {
    while (pending.length) {
      const prefix = pending.pop();
      const entries = await fetchDatamuse({ sp: prefix + "?".repeat(5 - prefix.length), max: String(MAX_RESULTS) }, fetchWords);
      if (entries.length >= MAX_RESULTS) {
        if (prefix.length === 5) throw new Error(`Datamuse results were truncated for ${prefix}`);
        for (const letter of LETTERS) pending.push(prefix + letter);
      } else {
        for (const entry of entries) {
          if (/^[a-z]{5}$/i.test(entry.word) && entry.word.toLowerCase().startsWith(prefix)) words.add(entry.word.toUpperCase());
        }
      }
    }
  }
  await Promise.all(Array.from({ length: 6 }, () => worker()));
  return { answers: [...answers].sort(), words: [...words].sort() };
}
