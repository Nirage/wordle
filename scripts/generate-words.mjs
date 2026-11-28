import { mkdir, rename, writeFile } from "node:fs/promises";
import { fetchWordLists } from "../src/app/datamuse.mjs";

const lists = await fetchWordLists();
await mkdir("public", { recursive: true });
await writeFile("public/words.json.tmp", JSON.stringify(lists));
await rename("public/words.json.tmp", "public/words.json");
console.log(`Generated ${lists.words.length} valid guesses and ${lists.answers.length} answers from Datamuse.`);
