const DATAMUSE_URL = "https://api.datamuse.com/words?sp=%3F%3F%3F%3F%3F&max=1000&md=f";

async function fetchDatamuse(url, fetchWords) {
  const response = await fetchWords(url, {
    next: { revalidate: 86400 },
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok) throw new Error(`Datamuse returned HTTP ${response.status}`);
  const data = await response.json();
  if (!Array.isArray(data) || !data.every((entry) => typeof entry?.word === "string")) {
    throw new Error("Datamuse returned an invalid response");
  }
  return data;
}

export async function isWord(word, fetchWords = fetch) {
  if (!/^[a-z]{5}$/i.test(word)) throw new Error("Expected a five-letter word");
  const url = new URL("https://api.datamuse.com/words");
  url.searchParams.set("sp", word.toLowerCase());
  url.searchParams.set("max", "1000");
  const data = await fetchDatamuse(url.toString(), fetchWords);
  return data.some((entry) => entry.word.toLowerCase() === word.toLowerCase());
}

export async function fetchAnswer(fetchWords = fetch, random = Math.random) {
  const data = await fetchDatamuse(DATAMUSE_URL, fetchWords);
  const words = [...new Set(data.flatMap((entry) => {
    if (typeof entry?.word !== "string" || !/^[a-z]{5}$/i.test(entry.word) || !Array.isArray(entry.tags)) return [];
    const frequency = entry.tags.find((tag) => typeof tag === "string" && tag.startsWith("f:"));
    if (!frequency || !Number.isFinite(Number(frequency.slice(2))) || Number(frequency.slice(2)) < 5) return [];
    return [entry.word.toUpperCase()];
  }))];
  if (!words.length) throw new Error("Datamuse returned no suitable words");
  return words[Math.floor(random() * words.length)];
}
