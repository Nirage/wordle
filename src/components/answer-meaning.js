"use client";

import { useEffect, useState } from "react";
import { fetchDefinition } from "../app/dictionary.mjs";

export default function AnswerMeaning({ word }) {
  const [lookup, setLookup] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchDefinition(word, controller.signal).then((definition) => {
      if (!controller.signal.aborted) setLookup(definition ? { status: "ready", definition } : { status: "missing" });
    }).catch(() => {
      if (!controller.signal.aborted) setLookup({ status: "error" });
    });
    return () => controller.abort();
  }, [word, attempt]);

  return (
    <section aria-label={`Meaning of ${word}`} className="mb-4 rounded-lg bg-[#f1f5ee] [[data-theme=dark]_&]:bg-[#394441] [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:bg-[#e1ebc3] [[data-theme=strategy]_&]:bg-[#e8d9bf] [[data-theme=shure]_&]:bg-[#e4efd8] px-4 py-3 text-[#536e59] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=shure]_&]:text-[#354736]">
      <div aria-live="polite">
        <h3 className="font-[Georgia,serif] text-[16px] text-[#3d6249] [[data-theme=dark]_&]:text-[#b7ddc1]">{word.toLowerCase()}</h3>
        {lookup.status === "loading" && <p className="mt-1 text-[16px]">Looking up the meaning...</p>}
        {lookup.status === "missing" && <p className="mt-1 text-[16px]">No definition was found for this word.</p>}
        {lookup.status === "error" && <p className="mt-1 text-[16px]">Couldn&apos;t load the meaning. <button type="button" className="cursor-pointer font-bold underline underline-offset-2" onClick={() => { setLookup({ status: "loading" }); setAttempt((value) => value + 1); }}>Try again</button></p>}
        {lookup.status === "ready" && <>
          <div className="mt-1 max-h-[120px] space-y-1 overflow-auto text-[16px] leading-[1.5]" tabIndex={0}>
            {lookup.definition.meanings.map((meaning, index) => <p key={`${meaning.partOfSpeech}-${index}`}><strong className="italic">{meaning.partOfSpeech}.</strong> {meaning.definition}</p>)}
          </div>
          <p className="mt-2 text-[14px]">Definitions from the <a className="underline" href={lookup.definition.source} target="_blank" rel="noreferrer">source</a> via <a className="underline" href="https://dictionaryapi.dev/" target="_blank" rel="noreferrer">Dictionary API</a> · <a className="underline" href={lookup.definition.licenseUrl} target="_blank" rel="noreferrer">{lookup.definition.licenseName}</a></p>
        </>}
      </div>
    </section>
  );
}
