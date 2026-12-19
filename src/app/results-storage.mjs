export const GUEST_KEY = "little-word-club-results-v1";
export const IMPORT_KEY = "little-word-club-imported-v1";

export function mergeResults(...lists) {
  const results = new Map();
  for (const list of lists) for (const result of list) results.set(result.id, result);
  return [...results.values()].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
}

export function loadResults(storage, uid) {
  if (!uid) {
    const results = JSON.parse(storage.getItem(GUEST_KEY) || "[]");
    if (!Array.isArray(results)) throw new Error("Invalid saved history");
    return { results, pending: [] };
  }
  const key = `${GUEST_KEY}:${uid}`;
  let cached = JSON.parse(storage.getItem(key) || '{"results":[],"pending":[]}');
  if (!cached || !Array.isArray(cached.results) || !Array.isArray(cached.pending)) throw new Error("Invalid account history");
  if (!storage.getItem(IMPORT_KEY)) {
    const guest = loadResults(storage, null).results;
    cached = { results: mergeResults(cached.results, guest), pending: mergeResults(cached.pending, guest) };
    storage.setItem(key, JSON.stringify(cached));
    storage.setItem(IMPORT_KEY, uid);
  }
  return cached;
}
