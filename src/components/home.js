"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getDailyWord } from "../app/daily-words.mjs";
import Footer from "./footer";
import GameBoard, { STATE_STYLES } from "./game-board";
import Icon from "./game-icon";
import Header from "./header";
import LeaderboardPanel from "./leaderboard-panel";
import LeftNav from "./left-nav";
import { getModePath, getPagePath, getPathPage } from "../app/mode-routes.mjs";
import ProgressPanel from "./progress-panel";
import useResults from "../app/use-results";

const SIDE_TITLE_STYLES = "mb-[15px] flex items-start gap-2 font-[Georgia,serif] text-[28px] leading-[1.1] tracking-[-1.2px] min-[641px]:text-[31px]";
const SIDE_COPY_STYLES = "min-[641px]:max-w-[220px] text-[16px] text-[#89968b] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:text-[#40514c] [[data-theme=block]_&]:text-[#465a35] [[data-theme=strategy]_&]:text-[#5b4a3a] [[data-theme=shure]_&]:text-[#425348]";
const RULE_TILE_STYLES = "grid size-[37px] place-items-center rounded-[5px] font-[Georgia,serif] text-[18px]";

function VocabularySkeleton() {
  const barStyles = "rounded bg-[#c9d6c2] [[data-theme=dark]_&]:bg-[#52665d] [[data-theme=rainbow]_&]:bg-[#9bd1b7] [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:bg-[#adc58c] [[data-theme=strategy]_&]:bg-[#c3ad88] [[data-theme=shure]_&]:bg-[#bdd0b2]";
  return <div className="mt-3 min-h-[176px]" role="status">
    <span className="sr-only">Loading today&apos;s word...</span>
    <div aria-hidden="true" className="motion-safe:animate-pulse">
      <div className={`h-7 w-3/5 ${barStyles}`} />
      <div className="mt-2 grid gap-2">
        <div className={`h-4 w-full ${barStyles}`} />
        <div className={`h-4 w-5/6 ${barStyles}`} />
        <div className={`h-4 w-2/3 ${barStyles}`} />
      </div>
      <div className="mt-3 grid gap-2 opacity-70">
        <div className={`h-4 w-full ${barStyles}`} />
        <div className={`h-4 w-11/12 ${barStyles}`} />
        <div className={`h-4 w-3/4 ${barStyles}`} />
      </div>
    </div>
  </div>;
}

export default function Home({ initialMode = "standard", initialView = "game" }) {
  const [mode, setMode] = useState(initialMode);
  const [view, setView] = useState(initialView);
  const [gameReady, setGameReady] = useState(false);
  const [leaderboardState, setLeaderboardState] = useState(null);
  const { results, addResult, storageError, syncStatus, retrySync, authReady, signedIn, user } = useResults();
  const accountProfile = user && leaderboardState?.uid === user.uid ? leaderboardState.profile : null;
  const [dailyWordState, setDailyWordState] = useState(null);
  const dailyWordError = syncStatus === "auth-error" || syncStatus === "storage-error";
  const dailyWord = authReady && syncStatus !== "syncing" && dailyWordState?.uid === (user?.uid ?? null) &&
    dailyWordState.completedGames === results.length ? dailyWordState.word : null;
  const gameRef = useRef(null);

  useEffect(() => {
    if (!authReady || syncStatus === "syncing") return;
    let timer;
    function updateDailyWord() {
      clearTimeout(timer);
      const now = new Date();
      setDailyWordState({ word: getDailyWord(now, results.length), completedGames: results.length, uid: user?.uid ?? null });
      const nextDay = (Math.floor(now.getTime() / 86_400_000) + 1) * 86_400_000;
      timer = setTimeout(updateDailyWord, nextDay - now.getTime());
    }
    const initialTimer = setTimeout(updateDailyWord, 0);
    document.addEventListener("visibilitychange", updateDailyWord);
    return () => {
      clearTimeout(initialTimer);
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", updateDailyWord);
    };
  }, [authReady, syncStatus, results.length, user?.uid]);

  const changeMode = useCallback((nextMode) => {
    if (!gameRef.current?.changeMode(nextMode)) return false;
    setMode(nextMode);
    return true;
  }, []);

  useEffect(() => {
    function onPopState() {
      const nextPage = getPathPage(window.location.pathname, process.env.NEXT_PUBLIC_BASE_PATH);
      if (nextPage === "leaderboard") {
        setView("leaderboard");
      } else if (nextPage) {
        if (changeMode(nextPage)) setView("game");
        else window.history.pushState(null, "", `${getPagePath(view === "leaderboard" ? view : mode, process.env.NEXT_PUBLIC_BASE_PATH)}${window.location.search}${window.location.hash}`);
      }
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [changeMode, mode, view]);

  return (
    <div className="flex min-h-screen">
      <LeftNav activeMode={view === "game" ? mode : null} disabled={!gameReady || !authReady} onModeChange={(value) => {
        if (changeMode(value)) {
          setView("game");
          window.history.pushState(null, "", getModePath(value, process.env.NEXT_PUBLIC_BASE_PATH));
        }
      }} />
      <div className="mx-auto flex min-h-screen w-full min-w-0 max-w-[1800px] flex-col">
        <main>
          <Header leaderboard={view === "leaderboard"} accountProfile={accountProfile} backHref={getModePath(mode, process.env.NEXT_PUBLIC_BASE_PATH)} onBackClick={(event) => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            setView("game");
            window.history.pushState(null, "", getModePath(mode, process.env.NEXT_PUBLIC_BASE_PATH));
          }} onLeaderboardClick={(event) => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            setView("leaderboard");
            window.history.pushState(null, "", getPagePath("leaderboard", process.env.NEXT_PUBLIC_BASE_PATH));
          }} />
          <div className="mx-auto flex max-w-[790px] flex-col items-start gap-[35px] p-[4px] min-[800px]:grid min-[800px]:grid-cols-[minmax(150px,1fr)_minmax(350px,460px)] min-[800px]:px-[25px] min-[1150px]:max-w-[1380px] min-[1150px]:grid-cols-[minmax(180px,1fr)_minmax(390px,500px)_minmax(180px,1fr)] min-[1150px]:gap-[clamp(35px,5vw,75px)] min-[1150px]:py-[12px]">
            <div className={view === "game" ? "contents" : "hidden"}>
              <aside className="order-1 w-full [[data-theme=block]_&]:border-4 [[data-theme=block]_&]:border-[#765c38] [[data-theme=block]_&]:bg-[#f4ebcf] [[data-theme=block]_&]:p-4 [[data-theme=block]_&]:shadow-[4px_4px_0_#58482e] [[data-theme=strategy]_&]:border-4 [[data-theme=strategy]_&]:border-[#79634a] [[data-theme=strategy]_&]:bg-[#eee1cb] [[data-theme=strategy]_&]:p-4 [[data-theme=strategy]_&]:shadow-[4px_4px_0_#52483c] [[data-theme=shure]_&]:rounded-xl [[data-theme=shure]_&]:border [[data-theme=shure]_&]:border-[#697b62] [[data-theme=shure]_&]:bg-[#f0f4ed] [[data-theme=shure]_&]:p-4 min-[800px]:order-none" id="how-to-play">
                <div className="rounded-lg bg-white [[data-theme=dark]_&]:bg-[#394441] [[data-theme=rainbow]_&]:bg-[#c9efda] [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:bg-[#e1ebc3] [[data-theme=strategy]_&]:bg-[#e3d2b4] px-[19px] py-5">
                  <h2 className={SIDE_TITLE_STYLES}><span className="shrink-0 text-[#96a79a] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:text-[#70428a]"><Icon name="spark" size="1em" /></span><span>Small game<span className="text-[1.4em] leading-[0] align-baseline text-[#ddaa79]">.</span><br /><em className="text-[#74917a] [[data-theme=dark]_&]:text-[#b7ddc1] [[data-theme=rainbow]_&]:text-[#70428a]">Big energy<span className="text-[1.4em] leading-[0] align-baseline text-[#ddaa79]">.</span></em></span></h2>
                  <p className={SIDE_COPY_STYLES}>Guess the five-letter word in six tries. Each guess gets you a little closer.</p>
                </div>
                <div className="mt-[27px] grid grid-cols-3 gap-[10px] [[data-theme=shure]_&_p]:text-[#425348] min-[641px]:grid-cols-1 min-[641px]:gap-[17px]">
                  <div className="flex flex-col items-start gap-3 min-[641px]:flex-row min-[641px]:items-center"><span className={`${RULE_TILE_STYLES} ${STATE_STYLES.correct} shrink-0`}>A</span><div><strong className="block text-[14px]">Right on the money</strong><p className="text-[14px] text-[#96a198] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:text-[#40514c] [[data-theme=block]_&]:text-[#4d5b41] [[data-theme=strategy]_&]:text-[#5b4a3a]">Right letter, right spot.</p></div></div>
                  <div className="flex flex-col items-start gap-3 min-[641px]:flex-row min-[641px]:items-center"><span className={`${RULE_TILE_STYLES} ${STATE_STYLES.present} shrink-0`}>B</span><div><strong className="block text-[14px]">Almost there</strong><p className="text-[14px] text-[#96a198] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:text-[#40514c] [[data-theme=block]_&]:text-[#4d5b41] [[data-theme=strategy]_&]:text-[#5b4a3a]">Right letter, wrong spot.</p></div></div>
                  <div className="flex flex-col items-start gap-3 min-[641px]:flex-row min-[641px]:items-center"><span className={`${RULE_TILE_STYLES} ${STATE_STYLES.absent} shrink-0`}>C</span><div><strong className="block text-[14px]">Not this time</strong><p className="text-[14px] text-[#96a198] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:text-[#40514c] [[data-theme=block]_&]:text-[#4d5b41] [[data-theme=strategy]_&]:text-[#5b4a3a]">That letter isn&apos;t in the word.</p></div></div>
                </div>
                <p className="relative mt-[22px] inline-block rounded-xl border border-[#dfe5da] bg-white px-4 py-3 font-[Georgia,serif] text-[16px] italic text-[#536e59] after:absolute after:-bottom-[7px] after:left-[22px] after:size-3 after:rotate-45 after:border-r after:border-b after:border-[#dfe5da] after:bg-white after:content-[''] [[data-theme=dark]_&]:border-[#555b58] [[data-theme=dark]_&]:bg-[#394441] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=dark]_&]:after:border-[#555b58] [[data-theme=dark]_&]:after:bg-[#394441] [[data-theme=rainbow]_&]:border-[#d6c3e4] [[data-theme=rainbow]_&]:bg-[#f1e8f4] [[data-theme=rainbow]_&]:text-[#40514c] [[data-theme=rainbow]_&]:after:border-[#d6c3e4] [[data-theme=rainbow]_&]:after:bg-[#f1e8f4] min-[641px]:mt-[30px]">Psst... letters can appear more than once.</p>
                <section aria-label="Vocabulary word" aria-busy={!dailyWord && !dailyWordError} className="mt-[25px] rounded-lg bg-[#e9eee2] [[data-theme=dark]_&]:bg-[#394441] [[data-theme=rainbow]_&]:bg-[#c9efda] [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:bg-[#dce9be] [[data-theme=strategy]_&]:bg-[#e3d2b4] px-[19px] py-5 min-[1001px]:mt-[50px]">
                  <div className="flex items-center justify-between gap-2 text-[#78947c] [[data-theme=dark]_&]:text-[#d3dad4]"><span className="text-[12px] font-extrabold tracking-[1px]">WORD TO EXPLORE</span><Icon name="spark" size={18} /></div>
                  {dailyWord ? <div className="min-h-[176px]" aria-live="polite">
                    <h3 className="mt-3 font-[Georgia,serif] text-[23px] leading-tight text-[#3d6249] [[data-theme=dark]_&]:text-[#b7ddc1] [overflow-wrap:anywhere]">{dailyWord.word}</h3>
                    <p className="mt-2 text-[16px] leading-[1.5] text-[#536e59] [[data-theme=dark]_&]:text-[#d3dad4]">{dailyWord.meaning}</p>
                    <p className="mt-3 font-[Georgia,serif] text-[16px] leading-[1.5] italic text-[#6d8b72] [[data-theme=dark]_&]:text-[#d3dad4]">&ldquo;{dailyWord.example}&rdquo;</p>
                  </div> : dailyWordError ? <p role="alert" className="mt-3 text-[16px] text-[#6d8b72] [[data-theme=dark]_&]:text-[#d3dad4]">Could not load today&apos;s word while your game history is unavailable.</p> : <VocabularySkeleton />}
                </section>
              </aside>
              <GameBoard ref={gameRef} mode={mode} active={view === "game"} authReady={authReady} onResult={addResult} onReadyChange={setGameReady} />
            </div>
            <div className={view === "leaderboard" ? "contents" : "hidden"}>
              <LeaderboardPanel key={user?.uid ?? "signed-out"} user={user} syncStatus={syncStatus} onProfileChange={setLeaderboardState} />
            </div>
            <ProgressPanel results={results} storageError={storageError} syncStatus={syncStatus} retrySync={retrySync} signedIn={signedIn} />
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}
