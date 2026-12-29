"use client";

import { useState } from "react";
import Icon from "./game-icon";
import { getModeRecord, matchesResultMode } from "./results-storage.mjs";

const FOCUS_STYLES = "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#d2925f]";
const SIDE_TITLE_STYLES = "mb-[15px] flex items-start gap-2 font-[Georgia,serif] text-[28px] leading-[1.1] tracking-[-1.2px] min-[641px]:text-[31px]";
const TABLE_CONTAINER_STYLES = "rounded-[9px] border-2 border-[#e6eae1] [[data-theme=dark]_&]:border-[#555b58] bg-white [[data-theme=dark]_&]:bg-[#303236] [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:border-[#8a7250] [[data-theme=block]_&]:bg-[#f8f0d7] [[data-theme=strategy]_&]:border-[#a58b68] [[data-theme=strategy]_&]:bg-[#f8f0e0]";
const TABLE_CELL_STYLES = "border-t border-[#eef1eb] [[data-theme=dark]_&]:border-[#555b58] p-3 align-top text-[14px] text-[#798a7c] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=block]_&]:border-[#d6c6a2] [[data-theme=block]_&]:text-[#4d5a40] [[data-theme=strategy]_&]:border-[#d8c8ae] [[data-theme=strategy]_&]:text-[#5b4a3a] [[data-theme=shure]_&]:text-[#425348]";

function formatDuration(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function ProgressPanel({ results, storageError, syncStatus, retrySync, signedIn }) {
  const [historyMode, setHistoryMode] = useState(null);
  const wins = results.filter((result) => result.won).length;
  const standardRecord = getModeRecord(results, "standard");
  const hardRecord = getModeRecord(results, "hard");
  const oneShotRecord = getModeRecord(results, "one-shot");
  const visibleResults = results.filter((result) => matchesResultMode(result, historyMode));
  const historyModeLabel = historyMode === "one-shot" ? "One Shot" : historyMode === "hard" ? "Hard" : "Standard";
  const winRate = results.length ? Math.round((wins / results.length) * 100) : 0;
  let streak = 0;
  for (const result of results) {
    if (!result.won) break;
    streak++;
  }

  return (
    <aside aria-label="Your progress" className="order-2 w-full min-w-0 [[data-theme=block]_&]:border-4 [[data-theme=block]_&]:border-[#765c38] [[data-theme=block]_&]:bg-[#f4ebcf] [[data-theme=block]_&]:p-4 [[data-theme=block]_&]:shadow-[4px_4px_0_#58482e] [[data-theme=strategy]_&]:border-4 [[data-theme=strategy]_&]:border-[#79634a] [[data-theme=strategy]_&]:bg-[#eee1cb] [[data-theme=strategy]_&]:p-4 [[data-theme=strategy]_&]:shadow-[4px_4px_0_#52483c] [[data-theme=shure]_&]:rounded-xl [[data-theme=shure]_&]:border [[data-theme=shure]_&]:border-[#697b62] [[data-theme=shure]_&]:bg-[#f0f4ed] [[data-theme=shure]_&]:p-4 min-[800px]:order-none min-[800px]:col-span-2 min-[1150px]:col-span-1">
      <h2 className={SIDE_TITLE_STYLES}><span className="shrink-0 text-[#96a79a] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:text-[#70428a] [[data-theme=shure]_&]:text-[#426f1c]"><Icon name="chart" size="1em" /></span><span className="text-[#74917a] [[data-theme=dark]_&]:text-[#b7ddc1] [[data-theme=rainbow]_&]:text-[#70428a] [[data-theme=shure]_&]:text-[#426f1c]">Look at you go<span className="text-[1.4em] leading-[0] align-baseline text-[#ddaa79]">.</span></span></h2>
      <div className={`my-[16px] text-center grid grid-cols-3 [&>div]:min-w-0 [&>div]:border-l [&>div]:border-transparent [&>div]:px-2 [&>div+div]:border-[#e0e6dc] [&_strong]:block [&_strong]:font-[Georgia,serif] [&_strong]:text-[30px] [&_strong]:font-normal [&_strong]:tracking-[-1px] [&_span]:my-[8px] [&_span]:block [&_span]:text-[12px] [&_span]:font-extrabold [&_span]:tracking-[.6px] [&_span]:text-[#a1aea2] [[data-theme=dark]_&_span]:text-[#c1cac2] [[data-theme=block]_&_span]:text-[#4d5b41] [[data-theme=strategy]_&_span]:text-[#5b4a3a] [[data-theme=shure]_&_span]:text-[#425348] ${TABLE_CONTAINER_STYLES}`}>
        <div><strong>{results.length}</strong><span>GAMES PLAYED</span></div>
        <div><strong>{winRate}<small className="text-[17px]">%</small></strong><span>WIN<br />RATE</span></div>
        <div><strong>{streak}</strong><span>WIN STREAK</span></div>
      </div>
      <section id="your-stats" aria-labelledby="history-heading">
        <h3 id="history-heading" className="mb-3 text-[16px] font-bold text-[#57765e] [[data-theme=dark]_&]:text-[#b7ddc1]">Your game history</h3>
        {storageError && <p className="mb-3 text-[16px] text-[#9b5535] [[data-theme=dark]_&]:text-[#ffc0a6]" role="alert">{syncStatus === "storage-error" ? "Your browser history could not be loaded. Restore browser storage and refresh to play." : "Your browser storage is unavailable. Results may not be saved on this device."}</p>}
        {syncStatus === "auth-error" && <p className="mb-3 text-[16px] text-[#9b5535] [[data-theme=dark]_&]:text-[#ffc0a6]" role="alert">Couldn&apos;t check your account. Refresh the page to try again.</p>}
        {syncStatus === "error" && <p className="mb-3 text-[16px] text-[#9b5535] [[data-theme=dark]_&]:text-[#ffc0a6]" role="alert">Couldn&apos;t sync your results. They remain on this device. <button type="button" className="cursor-pointer font-bold underline" onClick={retrySync}>Try again</button></p>}
        {historyMode && <p className="mb-2 flex items-center justify-between gap-2 text-[13px] text-[#536e59] [[data-theme=dark]_&]:text-[#d3dad4]"><span>Showing {historyModeLabel} games</span><button type="button" className={`cursor-pointer font-bold underline ${FOCUS_STYLES}`} onClick={() => setHistoryMode(null)}>Show all</button></p>}
        <p className="sr-only" aria-live="polite">{historyMode ? `${historyModeLabel} games` : "All games"}: {visibleResults.length} shown.</p>
        <div role="region" aria-label="Game mode records" tabIndex={0} className={`grid grid-cols-[repeat(3,minmax(78px,1fr))] overflow-x-auto rounded-t-[9px] border-2 border-[#e6eae1] bg-[#e6eae1] px-1.5 py-1 [[data-theme=dark]_&]:border-[#555b58] [[data-theme=dark]_&]:bg-[#303236] [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:border-[#8a7250] [[data-theme=block]_&]:bg-[#ded0ac] [[data-theme=strategy]_&]:border-[#a58b68] [[data-theme=strategy]_&]:bg-[#decdb0] ${FOCUS_STYLES}`}>
          {[["Standard", "standard", "standard-flame", standardRecord], ["Hard", "hard", "hard", hardRecord], ["One Shot", "one-shot", "one-shot", oneShotRecord]].map(([label, value, icon, record], index) => <button key={value} type="button" aria-pressed={historyMode === value} aria-controls="game-history" aria-label={`Filter ${label} games: ${record.wins} wins, ${record.losses} losses`} title={`Filter ${label} games`} onClick={() => setHistoryMode((selected) => selected === value ? null : value)} className={`flex min-w-0 cursor-pointer items-center justify-center gap-0.5 py-1 motion-safe:transition-colors hover:bg-white/60 [[data-theme=dark]_&]:hover:bg-[#414449] ${FOCUS_STYLES} ${historyMode === value ? "bg-white ring-2 ring-inset ring-[#789a7d] [[data-theme=dark]_&]:bg-[#414449]" : ""} ${index ? "border-l border-white [[data-theme=dark]_&]:border-[#555b58]" : ""}`}>
            <Icon name={icon} size={24} />
            <span className="flex items-center">
              <span title="Wins" className="relative z-10 grid h-7 min-w-7 place-items-center rounded-full bg-[#789a7d] px-1 text-[13px] font-bold text-white [[data-theme=dark]_&]:border-[#303236]">{record.wins}</span>
              <span title="Losses" className="-ml-1 grid h-7 min-w-7 place-items-center rounded-full bg-white px-1 text-[13px] font-bold text-[#263d32] [[data-theme=dark]_&]:border-[#303236]">{record.losses}</span>
            </span>
          </button>)}
        </div>
        <div className={`max-h-[495px] overflow-auto ${TABLE_CONTAINER_STYLES} rounded-t-none border-t-0 ${FOCUS_STYLES}`} tabIndex={0} role="region" aria-label="Scrollable game history">
          <table id="game-history" className="w-full border-collapse text-left">
            <thead><tr className="bg-[#fcfdfb] [[data-theme=dark]_&]:bg-[#303236] text-[12px] tracking-[.6px] text-[#a2afa3] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=shure]_&]:text-[#425348] [&>th]:p-3"><th scope="col">GAME / WORD</th><th scope="col">RESULT</th></tr></thead>
            <tbody>
              {visibleResults.length === 0 ? <tr><td className={`${TABLE_CELL_STYLES} text-center font-[Georgia,serif] italic text-[#a6b2a5] [[data-theme=dark]_&]:text-[#d3dad4]`} colSpan="2">{historyMode ? `No ${historyModeLabel} games yet.` : "Your story starts with a word. Play a game to see your results here. ✳"}</td></tr> : visibleResults.map((result) => <tr key={result.id}>
                <td className={TABLE_CELL_STYLES}><div className="flex items-center gap-2"><span className="shrink-0" role="img" aria-label={`${result.mode === "one-shot" ? "One Shot" : result.mode === "hard" ? "Hard" : "Standard"} mode`}><Icon name={result.mode === "one-shot" ? "one-shot" : result.mode === "hard" ? "hard" : "standard-flame"} size={32} /></span><div><strong className="block tracking-[.5px] text-[#263d32] [[data-theme=dark]_&]:text-[#d3dad4]">{result.word}</strong><span className="block">{new Date(result.date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span></div></div></td>
                <td className={TABLE_CELL_STYLES}><span className={`font-bold ${result.won ? "text-[#65866b] [[data-theme=dark]_&]:text-[#d3dad4]" : "text-[#a88368] [[data-theme=dark]_&]:text-[#d3dad4]"}`}>{result.won ? "Won" : "Not quite"}</span><span className="block">{result.mode === "one-shot" ? formatDuration(result.elapsedSeconds) : result.won ? `${result.attempts} / 6 guesses` : "—"}</span></td>
              </tr>)}
            </tbody>
          </table>
        </div>
        <p className="mt-[15px] text-[12px] font-extrabold tracking-[.5px] text-[#a5b1a4] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=shure]_&]:text-[#425348]" aria-live="polite">✳ &nbsp; {signedIn ? syncStatus === "syncing" ? "Syncing your results..." : syncStatus === "synced" ? "Your results are synced to your account." : "Your results are saved on this device until synced." : "Your results are saved in this browser."}</p>
      </section>
    </aside>
  );
}
