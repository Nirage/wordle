"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import AnswerMeaning from "./answer-meaning";
import { getDailyWord } from "./daily-words.mjs";
import Footer from "./footer";
import Icon from "./game-icon";
import Header from "./header";
import LeaderboardPanel from "./leaderboard-panel";
import LeftNav from "./left-nav";
import { getModePath, getPagePath, getPathPage } from "./mode-routes.mjs";
import { completeOneShot, createOneShotSession, oneShotRemaining as getOneShotRemaining, ONE_SHOT_LIMIT_SECONDS } from "./one-shot.mjs";
import ProgressPanel from "./progress-panel";
import useResults from "./use-results";
import { evaluateGuess, getHardModeError, getKeyStates } from "./words.mjs";

const KEYBOARD = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const MAX_GUESSES = 6;
const STATE_STYLES = {
  correct: "border-[#789a7d] [[data-theme=dark]_&]:border-[#555b58] bg-[#789a7d] text-white [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:border-[#315b28] [[data-theme=block]_&]:bg-[#487f35] [[data-theme=strategy]_&]:border-[#344e2f] [[data-theme=strategy]_&]:bg-[#4c7243] [[data-theme=shure]_&]:border-[#426f1c] [[data-theme=shure]_&]:bg-[#426f1c]",
  present: "border-[#d8ae6d] [[data-theme=dark]_&]:border-[#555b58] bg-[#d8ae6d] text-white [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:border-[#704a18] [[data-theme=block]_&]:bg-[#92601d] [[data-theme=strategy]_&]:border-[#664519] [[data-theme=strategy]_&]:bg-[#92601d] [[data-theme=shure]_&]:border-[#945b15] [[data-theme=shure]_&]:bg-[#945b15]",
  absent: "border-[#aeb8ac] [[data-theme=dark]_&]:border-[#555b58] bg-[#aeb8ac] text-white [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:border-[#464d4b] [[data-theme=block]_&]:bg-[#626b67] [[data-theme=strategy]_&]:border-[#454440] [[data-theme=strategy]_&]:bg-[#62615b] [[data-theme=shure]_&]:border-[#59615b] [[data-theme=shure]_&]:bg-[#59615b]",
};
const FOCUS_STYLES = "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#d2925f]";
const KEY_STYLES = `flex h-[43px] cursor-pointer items-center justify-center rounded-[4px] font-bold motion-safe:transition-[background-color,color,filter,transform] motion-safe:duration-200 hover:brightness-95 active:scale-95 [[data-theme=block]_&]:rounded-none max-[380px]:h-[39px] ${FOCUS_STYLES}`;
const KEY_IDLE_STYLES = "bg-[#eef2eb] text-[#687d6d] [[data-theme=dark]_&]:bg-[#414449] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:bg-[#dacaf4] [[data-theme=rainbow]_&]:text-[#35264f] [[data-theme=block]_&]:border-2 [[data-theme=block]_&]:border-[#8b7854] [[data-theme=block]_&]:bg-[#e2d4ae] [[data-theme=block]_&]:text-[#34422b] [[data-theme=strategy]_&]:border-2 [[data-theme=strategy]_&]:border-[#9c8260] [[data-theme=strategy]_&]:bg-[#e0d1b4] [[data-theme=strategy]_&]:text-[#49382a] [[data-theme=shure]_&]:bg-[#dfe8db] [[data-theme=shure]_&]:text-[#263329]";
const RAINBOW_TILE_STYLES = [
  "[[data-theme=rainbow]_&]:border-[#d89bac] [[data-theme=rainbow]_&]:bg-[#f9d1da]",
  "[[data-theme=rainbow]_&]:border-[#d3ae5a] [[data-theme=rainbow]_&]:bg-[#ffe8b0]",
  "[[data-theme=rainbow]_&]:border-[#80bea0] [[data-theme=rainbow]_&]:bg-[#c9efda]",
  "[[data-theme=rainbow]_&]:border-[#8bbfd8] [[data-theme=rainbow]_&]:bg-[#cce8f8]",
  "[[data-theme=rainbow]_&]:border-[#ae94d5] [[data-theme=rainbow]_&]:bg-[#e1d2f8]",
];
const SIDE_TITLE_STYLES = "mb-[15px] flex items-start gap-2 font-[Georgia,serif] text-[28px] leading-[1.1] tracking-[-1.2px] min-[641px]:text-[31px]";
const SIDE_COPY_STYLES = "min-[641px]:max-w-[220px] text-[16px] text-[#89968b] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:text-[#40514c] [[data-theme=block]_&]:text-[#465a35] [[data-theme=strategy]_&]:text-[#5b4a3a] [[data-theme=shure]_&]:text-[#425348]";
const RULE_TILE_STYLES = "grid size-[37px] place-items-center rounded-[5px] font-[Georgia,serif] text-[18px]";

function pickAnswer(answers) {
  return answers[Math.floor(Math.random() * answers.length)];
}

function formatDuration(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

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
  const [answer, setAnswer] = useState("");
  const [guesses, setGuesses] = useState([]);
  const [current, setCurrent] = useState("");
  const [mode, setMode] = useState(initialMode);
  const [view, setView] = useState(initialView);
  const [leaderboardState, setLeaderboardState] = useState(null);
  const { results, addResult, storageError, syncStatus, retrySync, authReady, signedIn, user } = useResults();
  const accountProfile = user && leaderboardState?.uid === user.uid ? leaderboardState.profile : null;
  const [message, setMessage] = useState("");
  const [wordStatus, setWordStatus] = useState("loading");
  const [gameNumber, setGameNumber] = useState(0);
  const [invalidGuess, setInvalidGuess] = useState(false);
  const [wordLists, setWordLists] = useState(null);
  const [dailyWordState, setDailyWordState] = useState(null);
  const dailyWordError = syncStatus === "auth-error" || syncStatus === "storage-error";
  const dailyWord = authReady && syncStatus !== "syncing" && dailyWordState?.uid === (user?.uid ?? null) &&
    dailyWordState.completedGames === results.length ? dailyWordState.word : null;
  const [oneShot, setOneShot] = useState(null);
  const [oneShotRemaining, setOneShotRemaining] = useState(ONE_SHOT_LIMIT_SECONDS);
  const [oneShotError, setOneShotError] = useState("");
  const guessInput = useRef(null);
  const oneShotSettled = useRef(false);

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

  useEffect(() => {
    const controller = new AbortController();
    async function loadWord() {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_PATH}/words.json`, { signal: controller.signal });
        if (!response.ok) throw new Error("Word list request failed");
        const data = await response.json();
        if (!Array.isArray(data.answers) || !data.answers.length || !data.answers.every((word) => typeof word === "string" && /^[A-Z]{5}$/.test(word)) ||
            !Array.isArray(data.words) || !data.words.length || !data.words.every((word) => typeof word === "string" && /^[A-Z]{5}$/.test(word))) {
          throw new Error("Invalid word list");
        }
        const words = new Set(data.words);
        if (!data.synonyms || typeof data.synonyms !== "object" || Array.isArray(data.synonyms) ||
            !Object.keys(data.synonyms).length || !Object.entries(data.synonyms).every(([word, synonym]) =>
              words.has(word) && typeof synonym === "string" && /^[a-z]+(?:[ -][a-z]+)*$/.test(synonym) &&
              synonym.length <= 40 && !synonym.includes(word.toLowerCase()) && !word.toLowerCase().includes(synonym))) {
          throw new Error("Invalid word list");
        }
        const lists = { answers: data.answers, words, clueWords: data.words, synonyms: data.synonyms };
        if (!controller.signal.aborted) {
          setWordLists(lists);
          setAnswer(pickAnswer(lists.answers));
          setWordStatus("ready");
        }
      } catch {
        if (!controller.signal.aborted) setWordStatus("error");
      }
    }
    loadWord();
    return () => controller.abort();
  }, [gameNumber]);

  const won = guesses.at(-1) === answer && answer !== "";
  const finished = mode === "one-shot" ? Boolean(oneShot?.result) : won || guesses.length === MAX_GUESSES;
  const lastAttempt = mode !== "one-shot" && guesses.length === MAX_GUESSES - 1 && !finished;
  const keyStates = getKeyStates(mode === "one-shot" && oneShot ? [oneShot.clue, ...guesses] : guesses, answer);

  const finishOneShot = useCallback((guess, now) => {
    if (!oneShot || oneShot.result || oneShotSettled.current || !authReady) return;
    oneShotSettled.current = true;
    const completed = completeOneShot(oneShot, guess, now);
    const { result } = completed;
    setOneShot(completed);
    setGuesses(completed.guess ? [completed.guess] : []);
    setCurrent("");
    setInvalidGuess(false);
    setMessage("");
    setOneShotRemaining(Math.max(0, ONE_SHOT_LIMIT_SECONDS - result.elapsedSeconds));
    addResult(result);
  }, [oneShot, authReady, addResult]);

  useEffect(() => {
    if (mode !== "one-shot" || !oneShot || oneShot.result || !authReady) return;
    function updateTimer() {
      const now = Date.now();
      const remaining = getOneShotRemaining(oneShot.startedAt, now);
      setOneShotRemaining(remaining);
      if (remaining === 0) finishOneShot(null, now);
    }
    const initialTimer = setTimeout(updateTimer, 0);
    const timer = setInterval(updateTimer, 1000);
    document.addEventListener("visibilitychange", updateTimer);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", updateTimer);
    };
  }, [mode, oneShot, authReady, finishOneShot]);

  const handleKey = useCallback((key) => {
    if (!answer || finished || !wordLists || !authReady) return;
    if (mode === "one-shot") {
      if (!oneShot) return;
      if (Date.now() >= oneShot.startedAt + ONE_SHOT_LIMIT_SECONDS * 1000) {
        finishOneShot(null, Date.now());
        return;
      }
    }
    if (key === "BACKSPACE") {
      setCurrent((value) => invalidGuess ? "" : value.slice(0, -1));
      setInvalidGuess(false);
      setMessage("");
      return;
    }
    if (key === "ENTER") {
      if (current.length !== 5) {
        setMessage("A little more to go — enter 5 letters.");
        return;
      }
      if (!wordLists.words.has(current)) {
        setInvalidGuess(true);
        setMessage("That word wasn't found. Try another.");
        return;
      }
      if (mode === "one-shot") {
        finishOneShot(current, Date.now());
        return;
      }
      const hardModeError = mode === "hard" && getHardModeError(current, guesses, answer);
      if (hardModeError) {
        setInvalidGuess(true);
        setMessage(hardModeError);
        return;
      }
      const nextGuesses = [...guesses, current];
      setGuesses(nextGuesses);
      setCurrent("");
      setInvalidGuess(false);
      setMessage("");
      if (current === answer || nextGuesses.length === MAX_GUESSES) {
        const result = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          date: new Date().toISOString(),
          word: answer,
          won: current === answer,
          attempts: nextGuesses.length,
          mode,
        };
        addResult(result);
      }
      return;
    }
    if (/^[A-Z]$/.test(key)) {
      if (current.length === 5) return;
      setCurrent((value) => value.length < 5 ? value + key : value);
      setMessage("");
    }
  }, [answer, current, finished, guesses, invalidGuess, wordLists, authReady, addResult, mode, oneShot, finishOneShot]);

  useEffect(() => {
    if (view !== "game") return;
    function onKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])")) return;
      const key = event.key.toUpperCase();
      if (key === "ENTER" && event.target instanceof Element && event.target.closest("a, button, summary")) return;
      if (key === "ENTER" || key === "BACKSPACE" || /^[A-Z]$/.test(key)) {
        event.preventDefault();
        handleKey(key);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleKey, view]);

  const startGame = useCallback((nextMode) => {
    if (!wordLists) {
      setAnswer("");
      setWordStatus("loading");
      setGameNumber((number) => number + 1);
      return false;
    }
    let session = null;
    if (nextMode === "one-shot") {
      try {
        session = createOneShotSession(Object.keys(wordLists.synonyms), wordLists.synonyms, Date.now(), Math.random, wordLists.clueWords);
      } catch (error) {
        console.error("Could not start One Shot:", error);
        setOneShotError("Could not create a One Shot clue. Please try again.");
        return false;
      }
    }
    oneShotSettled.current = false;
    setOneShot(session);
    setOneShotRemaining(ONE_SHOT_LIMIT_SECONDS);
    setOneShotError("");
    setGuesses([]);
    setCurrent("");
    setMessage("");
    setInvalidGuess(false);
    setAnswer(session ? session.answer : pickAnswer(wordLists.answers));
    return true;
  }, [wordLists]);

  useEffect(() => {
    if (mode !== "one-shot" || oneShot || !wordLists || !authReady) return;
    const timer = setTimeout(() => startGame("one-shot"), 0);
    return () => clearTimeout(timer);
  }, [mode, oneShot, wordLists, authReady, startGame]);

  function newGame() {
    startGame(mode);
  }

  const finishExpiredOneShot = useCallback(() => {
    if (mode !== "one-shot" || !oneShot || finished || getOneShotRemaining(oneShot.startedAt) > 0) return false;
    finishOneShot(null, oneShot.startedAt + ONE_SHOT_LIMIT_SECONDS * 1000);
    return true;
  }, [mode, oneShot, finished, finishOneShot]);

  const changeMode = useCallback((nextMode) => {
    if (nextMode === mode) return true;
    if (finishExpiredOneShot()) return false;
    if (!finished && (guesses.length > 0 || current || (mode === "one-shot" && oneShot)) && !window.confirm("Switching modes will start a new game and discard your current guesses. Continue?")) return false;
    if (finishExpiredOneShot()) return false;
    if (!wordLists) {
      setMode(nextMode);
      return true;
    }
    if (!authReady) {
      setOneShotError("Your account is still loading. Please try again.");
      return false;
    }
    if (!startGame(nextMode)) return false;
    setMode(nextMode);
    return true;
  }, [mode, finishExpiredOneShot, finished, guesses.length, current, oneShot, wordLists, authReady, startGame]);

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
      <LeftNav activeMode={view === "game" ? mode : null} disabled={!wordLists || !authReady} onModeChange={(value) => {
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

          <section className="relative order-0 w-full rounded-[12px] border-2 border-[#e6eae1] [[data-theme=dark]_&]:border-[#555b58] [[data-theme=rainbow]_&]:border-[#cda7d9] bg-white [[data-theme=dark]_&]:bg-[#303236] [[data-theme=rainbow]_&]:bg-[#fff0fb] px-5 pt-5 shadow-[0_15px_40px_#344d3210,0_2px_6px_#344d3206] [[data-theme=rainbow]_&]:shadow-[0_15px_40px_#78638c30,0_2px_6px_#78638c15] [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:border-4 [[data-theme=block]_&]:border-[#765c38] [[data-theme=block]_&]:bg-[#f8f0d7] [[data-theme=block]_&]:shadow-[6px_6px_0_#58482e] [[data-theme=strategy]_&]:border-4 [[data-theme=strategy]_&]:border-[#79634a] [[data-theme=strategy]_&]:bg-[#f8f0e0] [[data-theme=strategy]_&]:shadow-[6px_6px_0_#52483c] [[data-theme=shure]_&]:border-[#a5ec55] [[data-theme=shure]_&]:bg-[#f8faf6] [[data-theme=shure]_&]:shadow-[0_14px_45px_#0008] min-[800px]:order-none min-[641px]:px-[34px] min-[641px]:pt-[22px]" aria-label="Word game">
            <div className="flex items-end justify-between gap-2 pb-5">
              <h2 className="font-[Georgia,serif] text-[29px] tracking-[-1.2px]">Make your guess<span className="text-[1.4em] leading-[0] align-baseline text-[#ddaa79] [[data-theme=dark]_&]:text-[#d3dad4]">.</span></h2>
              {mode === "one-shot" ? <span role="timer" aria-label="Time remaining" className="shrink-0 font-[Georgia,serif] text-[29px] text-[#69836e] [[data-theme=dark]_&]:text-[#d3dad4]">{formatDuration(oneShotRemaining)}</span> : <span aria-live="polite" aria-label={`Guess ${Math.min(guesses.length + 1, MAX_GUESSES)} of ${MAX_GUESSES}${lastAttempt ? ", last attempt" : ""}`} className={`shrink-0 font-[Georgia,serif] text-[29px] ${lastAttempt ? "text-[#a55a32] [[data-theme=dark]_&]:text-[#ffc0a6] motion-safe:animate-[pulse_1.5s_ease-in-out_3]" : "text-[#69836e] [[data-theme=dark]_&]:text-[#d3dad4]"}`}>{Math.min(guesses.length + 1, MAX_GUESSES)} / {MAX_GUESSES}</span>}
            </div>
            {mode === "hard" && <p className="pb-4 text-center text-[13px] text-[#536e59] [[data-theme=dark]_&]:text-[#d3dad4]">Hard mode: reuse revealed letters and keep green letters in place.</p>}
            {mode === "one-shot" && <p className="pb-4 text-center text-[13px] text-[#536e59] [[data-theme=dark]_&]:text-[#d3dad4]">One clue. One guess. Two minutes.</p>}
            {mode === "one-shot" && oneShot && <p className="pb-4 text-center text-[16px] text-[#536e59] [[data-theme=dark]_&]:text-[#d3dad4]">Synonym: <strong>{oneShot.synonym}</strong></p>}
            {oneShotError && <p role="alert" className="pb-4 text-center text-[14px] text-[#9b5535] [[data-theme=dark]_&]:text-[#ffc0a6]">{oneShotError}{mode === "one-shot" && !oneShot && wordLists && authReady && <> <button type="button" className={`cursor-pointer font-bold underline ${FOCUS_STYLES}`} onClick={newGame}>Try again</button></>}</p>}
            <div className="-mx-2">
            <form className="relative mx-auto w-full max-w-[310px] rounded-[5px] focus-within:ring-2 focus-within:ring-[#a8bbaa] focus-within:ring-offset-4 min-[1001px]:max-w-[300px]" onSubmit={(event) => { event.preventDefault(); handleKey("ENTER"); }}>
              <input
                ref={guessInput}
                aria-label="Enter your five-letter guess"
                className="pointer-events-none absolute top-0 left-0 h-px w-px text-base opacity-0"
                type="text"
                inputMode="text"
                enterKeyHint="go"
                autoCapitalize="characters"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                disabled={!answer || finished || !authReady}
                value={current}
                onChange={(event) => {
                  const value = event.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 5);
                  if (value === current) return;
                  setCurrent(invalidGuess && value.length < current.length ? "" : value);
                  setInvalidGuess(false);
                  setMessage("");
                }}
              />
              <button type="submit" className="sr-only" tabIndex={-1}>Submit guess</button>
              <div className="grid w-full gap-[6px]" role="grid" aria-label={mode === "one-shot" ? "Clue and one guess of five letters" : "Six guesses of five letters"} onClick={() => guessInput.current?.focus()}>
              {Array.from({ length: mode === "one-shot" ? 2 : MAX_GUESSES }, (_, row) => {
                const clueRow = mode === "one-shot" && row === 0;
                const guessRow = mode === "one-shot" ? row - 1 : row;
                const submitted = clueRow ? oneShot?.clue : guesses[guessRow];
                const letters = submitted || (!clueRow && guessRow === guesses.length && !finished ? current : "");
                const states = submitted ? evaluateGuess(submitted, answer) : [];
                const winningRow = !clueRow && won && guessRow === guesses.length - 1;
                return <div className={`grid grid-cols-5 gap-[6px] ${winningRow ? "winning-row" : ""}`} role="row" key={row}>
                  {Array.from({ length: 5 }, (_, col) => <div role="gridcell" aria-label={`${clueRow ? "Clue" : `Guess ${guessRow + 1}`}, letter ${col + 1}${letters[col] ? `: ${letters[col]}${states[col] ? `, ${states[col]}` : ""}` : ": empty"}`} className={`grid aspect-square place-items-center rounded-[5px] border-2 font-[Georgia,serif] text-[25px] font-bold [[data-theme=block]_&]:rounded-none ${lastAttempt && guessRow === MAX_GUESSES - 1 ? "ring-1 ring-[#d99a68]" : ""} ${states[col] ? STATE_STYLES[states[col]] : letters[col] && invalidGuess && guessRow === guesses.length ? "border-[#d7aaa5] [[data-theme=dark]_&]:border-[#555b58] bg-[#f8eeec] [[data-theme=dark]_&]:bg-[#593c3c] text-[#a66560] [[data-theme=dark]_&]:text-[#ffc0a6]" : letters[col] ? "border-[#a8bbaa] [[data-theme=dark]_&]:border-[#555b58] bg-white [[data-theme=dark]_&]:bg-[#303236] text-[#263d32] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=block]_&]:border-[#987e54] [[data-theme=block]_&]:bg-[#fff8e4] [[data-theme=strategy]_&]:border-[#9c8260] [[data-theme=strategy]_&]:bg-[#fff8eb]" : `border-[#e7ece3] [[data-theme=dark]_&]:border-[#555b58] bg-[#f8faf6] [[data-theme=dark]_&]:bg-[#414449] text-[#263d32] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=block]_&]:border-[#b09a70] [[data-theme=block]_&]:bg-[#e9ddbd] [[data-theme=strategy]_&]:border-[#b49c79] [[data-theme=strategy]_&]:bg-[#eadfc9] ${RAINBOW_TILE_STYLES[col]}`}`} key={col}>{letters[col] || ""}</div>)}
                </div>;
              })}
              </div>
            </form>
            </div>
            <div className={`flex min-h-[51px] flex-wrap items-center justify-center gap-3 py-2 text-center text-[14px] ${finished ? "text-[#263d32] [[data-theme=dark]_&]:text-[#d3dad4]" : "text-[#a4afa4] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=shure]_&]:text-[#425348]"}`} aria-live="polite">
              {wordStatus === "loading" ? "Loading the word list..." : wordStatus === "error" ? <><strong>Couldn&apos;t load the word list.</strong><button className={`inline-flex cursor-pointer items-center gap-[5px] font-bold text-[#64866d] [[data-theme=dark]_&]:text-[#d3dad4] motion-safe:transition-colors hover:text-[#263d32] ${FOCUS_STYLES}`} onClick={newGame}>Try again <Icon name="arrow" size={15} /></button></> : finished ? <><strong>{won ? "Well played, wordsmith!" : `${oneShot?.result?.attempts === 0 && mode === "one-shot" ? "Time's up! " : ""}The word was ${answer}.`}</strong><button type="button" className={`inline-flex cursor-pointer items-center gap-[5px] rounded-md border border-[#a8bbaa] px-4 py-2 font-bold text-[#536e59] motion-safe:animate-[pulse_1.5s_ease-in-out_3] motion-safe:transition-colors hover:bg-[#dfe8dc] [[data-theme=dark]_&]:border-[#69716d] [[data-theme=dark]_&]:bg-[#414449] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=dark]_&]:hover:bg-[#505450] [[data-theme=rainbow]_&]:border-[#b6a4c4] [[data-theme=rainbow]_&]:bg-[#f1e8f4] ${FOCUS_STYLES}`} onClick={newGame}>Play again <span className="motion-safe:animate-[arrow-nudge_1s_ease-in-out_3]"><Icon name="arrow" size={15} /></span></button></> : message || "Type a word and press enter"}
            </div>
            {finished && <AnswerMeaning key={answer} word={answer} />}
            <div className="-mx-2 grid gap-[6px] pb-6 min-[641px]:-mx-[18px]" aria-label="On-screen keyboard">
              {KEYBOARD.map((row, index) => <div className="flex justify-center gap-[5px] max-[380px]:gap-[3px]" key={row}>
                {index === 2 && <button className={`${KEY_STYLES} ${KEY_IDLE_STYLES} min-w-[42px] max-w-[56px] flex-[1.4] text-[12px]`} onClick={() => handleKey("ENTER")}>ENTER</button>}
                {row.split("").map((letter) => <button className={`${KEY_STYLES} min-w-0 max-w-[42px] flex-1 text-[13px] ${keyStates[letter] ? STATE_STYLES[keyStates[letter]] : KEY_IDLE_STYLES}`} key={letter} onClick={() => handleKey(letter)} aria-label={`${letter}${keyStates[letter] ? `, ${keyStates[letter]}` : ""}`}>{letter}</button>)}
                {index === 2 && <button className={`${KEY_STYLES} ${KEY_IDLE_STYLES} min-w-[38px] max-w-[56px] flex-[1.4]`} onClick={() => handleKey("BACKSPACE")} aria-label="Delete letter"><Icon name="delete" size={20} /></button>}
              </div>)}
            </div>
          </section>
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
