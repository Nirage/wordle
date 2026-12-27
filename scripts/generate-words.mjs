import { mkdir, rename, writeFile } from "node:fs/promises";
import { fetchWordLists } from "../src/app/datamuse.mjs";
import { getOneShotSynonyms } from "../src/app/one-shot-synonyms.mjs";

const lists = await fetchWordLists();
lists.synonyms = getOneShotSynonyms(lists.answers);
await mkdir("public", { recursive: true });
await writeFile("public/words.json.tmp", JSON.stringify(lists));
await rename("public/words.json.tmp", "public/words.json");
console.log(`Generated ${lists.words.length} valid guesses, ${lists.answers.length} answers and ${Object.keys(lists.synonyms).length} curated synonym hints.`);
