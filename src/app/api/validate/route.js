import { isWord } from "../../datamuse.mjs";

export async function GET(request) {
  const word = new URL(request.url).searchParams.get("word");
  if (!word || !/^[a-z]{5}$/i.test(word)) {
    return Response.json({ error: "Expected exactly five letters." }, { status: 400 });
  }
  try {
    return Response.json({ valid: await isWord(word) });
  } catch (error) {
    console.error("Could not check word with Datamuse:", error);
    return Response.json({ error: "Could not check word with Datamuse." }, { status: 502 });
  }
}
