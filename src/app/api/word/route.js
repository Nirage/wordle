import { fetchAnswer } from "../../datamuse.mjs";

export async function GET() {
  try {
    const word = await fetchAnswer();
    return Response.json({ word }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load a word from Datamuse:", error);
    return Response.json({ error: "Could not load a word from Datamuse." }, { status: 502 });
  }
}
