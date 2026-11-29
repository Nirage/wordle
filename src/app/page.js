"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { evaluateGuess, getKeyStates } from "./words.mjs";
import { getDailyWord } from "./daily-words.mjs";

const STORAGE_KEY = "little-word-club-results-v1";
const KEYBOARD = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const MAX_GUESSES = 6;
const STATE_STYLES = {
  correct: "border-[#789a7d] bg-[#789a7d] text-white",
  present: "border-[#d8ae6d] bg-[#d8ae6d] text-white",
  absent: "border-[#aeb8ac] bg-[#aeb8ac] text-white",
};
const FOCUS_STYLES = "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#d2925f]";
const KEY_STYLES = `flex h-[39px] max-w-[37px] flex-1 cursor-pointer items-center justify-center rounded-[4px] text-[10px] font-bold motion-safe:transition-[background-color,color,filter,transform] motion-safe:duration-200 hover:brightness-95 active:scale-95 max-[380px]:h-[35px] ${FOCUS_STYLES}`;
const LABEL_STYLES = "text-[9px] font-extrabold tracking-[1.2px] text-[#899a8c]";
const SIDE_HEADING_STYLES = "flex items-center justify-between border-b border-[#dfe5da] pb-[17px] text-[#96a79a]";
const SIDE_TITLE_STYLES = "mt-[26px] mb-[15px] font-[Georgia,serif] text-[28px] leading-[1.1] tracking-[-1.2px] min-[641px]:text-[31px]";
const SIDE_COPY_STYLES = "max-w-[210px] text-[12px] leading-[1.8] text-[#89968b]";
const RULE_TILE_STYLES = "grid size-[37px] place-items-center rounded-[5px] font-[Georgia,serif] text-[18px]";
const TABLE_CELL_STYLES = "border-t border-[#eef1eb] px-[22px] py-4 text-[12px] text-[#798a7c]";

function Icon({ name, size = 20 }) {
  const paths = {
    spark: <><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z" /><path d="M19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15Z" /></>,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
    arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>,
    delete: <><path d="M9 5H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9L2 12l7-7Z" /><path d="m12 9 5 6m0-6-5 6" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function Home() {
  const [answer, setAnswer] = useState("");
  const [guesses, setGuesses] = useState([]);
  const [current, setCurrent] = useState("");
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("");
  const [storageError, setStorageError] = useState(false);
  const [wordStatus, setWordStatus] = useState("loading");
  const [gameNumber, setGameNumber] = useState(0);
  const [invalidGuess, setInvalidGuess] = useState(false);
  const [wordLists, setWordLists] = useState(null);
  const [dailyWord, setDailyWord] = useState(null);
  const guessInput = useRef(null);

  useEffect(() => {
    let timer;
    function updateDailyWord() {
      clearTimeout(timer);
      const now = new Date();
      setDailyWord(getDailyWord(now, results.length));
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
  }, [results.length]);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        if (!Array.isArray(saved)) throw new Error("Invalid saved results");
        setResults(saved);
      } catch {
        setStorageError(true);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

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
        const lists = { answers: data.answers, words: new Set(data.words) };
        if (!controller.signal.aborted) {
          setWordLists(lists);
          setAnswer(lists.answers[Math.floor(Math.random() * lists.answers.length)]);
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
  const finished = won || guesses.length === MAX_GUESSES;
  const keyStates = getKeyStates(guesses, answer);
  const wins = results.filter((result) => result.won).length;
  const winRate = results.length ? Math.round((wins / results.length) * 100) : 0;
  let streak = 0;
  for (const result of results) {
    if (!result.won) break;
    streak++;
  }

  const handleKey = useCallback((key) => {
    if (!answer || finished || !wordLists) return;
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
        };
        const updated = [result, ...results];
        setResults(updated);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        } catch {
          setStorageError(true);
        }
      }
      return;
    }
    if (/^[A-Z]$/.test(key)) {
      if (current.length === 5) return;
      setCurrent((value) => value.length < 5 ? value + key : value);
      setMessage("");
    }
  }, [answer, current, finished, guesses, invalidGuess, results, wordLists]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
      if (event.target === guessInput.current) return;
      const key = event.key.toUpperCase();
      if (key === "ENTER" && event.target instanceof Element && event.target.closest("a, button")) return;
      if (key === "ENTER" || key === "BACKSPACE" || /^[A-Z]$/.test(key)) {
        event.preventDefault();
        handleKey(key);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleKey]);

  function newGame() {
    setGuesses([]);
    setCurrent("");
    setMessage("");
    setInvalidGuess(false);
    if (wordLists) {
      setAnswer(wordLists.answers[Math.floor(Math.random() * wordLists.answers.length)]);
    } else {
      setAnswer("");
      setWordStatus("loading");
      setGameNumber((number) => number + 1);
    }
  }

  return (
    <div className="mx-auto max-w-[1800px]">
      <main>
        <section className="px-5 pt-12 pb-[34px] text-center min-[641px]:pt-[61px] min-[641px]:pb-11" id="play">
          <div className="flex items-center justify-center gap-2 text-[9px] font-extrabold tracking-[1.5px] text-[#798c7b]"><span className="inline-block size-[7px] rounded-full bg-[#d99a68]" /> A LITTLE GAME FOR YOUR BIG BRAIN</div>
          <h1 className="mt-[19px] mb-[15px] font-[Georgia,'Times_New_Roman',serif] text-[43px] leading-[1.07] tracking-[-2px] max-[380px]:text-[37px] min-[641px]:text-[clamp(42px,4.5vw,65px)] min-[641px]:tracking-[-2.7px]">A little word play<br /><em className="text-[#74917a]">goes a long way.</em></h1>
          <p className="text-[12px] leading-[1.8] text-[#829084] min-[641px]:text-[13px]">Five letters. Six tries. One satisfying little win.<br /> Take a moment for yourself and find your next word.</p>
        </section>

        <div className="mx-auto flex max-w-[790px] flex-col items-start gap-[35px] px-[18px] min-[641px]:grid min-[641px]:grid-cols-[minmax(150px,1fr)_minmax(350px,460px)] min-[641px]:px-[25px] min-[1001px]:max-w-[1250px] min-[1001px]:grid-cols-[minmax(180px,1fr)_minmax(390px,500px)_minmax(180px,1fr)] min-[1001px]:gap-[clamp(35px,5vw,75px)]">
          <aside className="order-1 w-full min-[641px]:order-none min-[641px]:pt-[37px]" id="how-to-play">
            <div className={SIDE_HEADING_STYLES}><span className={LABEL_STYLES}>01 / THE LOWDOWN</span><Icon name="spark" size={19} /></div>
            <h2 className={SIDE_TITLE_STYLES}>Small game.<br /><em className="text-[#74917a]">Big energy.</em></h2>
            <p className={SIDE_COPY_STYLES}>Guess the five-letter word in six tries. Each guess gets you a little closer.</p>
            <div className="mt-[27px] grid grid-cols-3 gap-[10px] min-[641px]:grid-cols-1 min-[641px]:gap-[17px]">
              <div className="flex flex-col items-start gap-3 min-[641px]:flex-row min-[641px]:items-center"><span className={`${RULE_TILE_STYLES} ${STATE_STYLES.correct}`}>A</span><div><strong className="block text-[11px]">Right on the money</strong><p className="mt-1 text-[10px] text-[#96a198]">Right letter, right spot.</p></div></div>
              <div className="flex flex-col items-start gap-3 min-[641px]:flex-row min-[641px]:items-center"><span className={`${RULE_TILE_STYLES} ${STATE_STYLES.present}`}>B</span><div><strong className="block text-[11px]">Almost there</strong><p className="mt-1 text-[10px] text-[#96a198]">Right letter, wrong spot.</p></div></div>
              <div className="flex flex-col items-start gap-3 min-[641px]:flex-row min-[641px]:items-center"><span className={`${RULE_TILE_STYLES} ${STATE_STYLES.absent}`}>C</span><div><strong className="block text-[11px]">Not this time</strong><p className="mt-1 text-[10px] text-[#96a198]">That letter isn&apos;t in the word.</p></div></div>
            </div>
            <p className="mt-[22px] font-[Georgia,serif] text-[12px] italic text-[#9ca99c] min-[641px]:mt-[30px]">Psst... letters can appear more than once.</p>
          </aside>

          <section className="order-0 w-full rounded-[12px] border border-[#e6eae1] bg-white px-5 pt-5 shadow-[0_15px_40px_#344d3210,0_2px_6px_#344d3206] min-[641px]:order-none min-[641px]:px-[34px] min-[641px]:pt-[22px]" aria-label="Word game">
            <div className="flex items-center justify-between border-b border-[#edf0ea] pb-[18px] text-[8px] font-extrabold tracking-[1.1px] text-[#a7b3a5] max-[380px]:text-[7px] max-[380px]:tracking-[.5px]"><span><span className="mr-[5px] inline-block size-[6px] rounded-full bg-[#8dad8e]" /> THE WORD IS WAITING</span><span>✳ &nbsp; LET&apos;S PLAY</span></div>
            <div className="flex items-end justify-between pt-6 pb-5"><div><span className="text-[8px] font-extrabold tracking-[1.2px] text-[#a9b5aa]">YOUR MOMENT OF ZEN</span><h2 className="mt-[5px] font-[Georgia,serif] text-[29px] tracking-[-1.2px]">Make your guess<span className="text-[#ddaa79]">.</span></h2></div><span className="font-[Georgia,serif] text-[21px] text-[#69836e]">{Math.min(guesses.length + 1, 6)} <span className="text-[14px] text-[#c4cdc2]">/ 6</span></span></div>
            <form className="relative mx-auto w-full max-w-[300px] rounded-[5px] focus-within:ring-2 focus-within:ring-[#a8bbaa] focus-within:ring-offset-4" onSubmit={(event) => { event.preventDefault(); handleKey("ENTER"); }}>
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
                disabled={!answer || finished}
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
              <div className="grid w-full gap-[6px]" role="grid" aria-label="Six guesses of five letters" onClick={() => guessInput.current?.focus()}>
              {Array.from({ length: MAX_GUESSES }, (_, row) => {
                const submitted = guesses[row];
                const letters = submitted || (row === guesses.length && !finished ? current : "");
                const states = submitted ? evaluateGuess(submitted, answer) : [];
                return <div className="grid grid-cols-5 gap-[6px]" role="row" key={row}>
                  {Array.from({ length: 5 }, (_, col) => <div role="gridcell" aria-label={`Guess ${row + 1}, letter ${col + 1}${letters[col] ? `: ${letters[col]}${states[col] ? `, ${states[col]}` : ""}` : ": empty"}`} className={`grid aspect-square place-items-center rounded-[5px] border font-[Georgia,serif] text-[25px] font-bold motion-safe:transition-colors motion-safe:duration-300 ${states[col] ? STATE_STYLES[states[col]] : letters[col] && invalidGuess && row === guesses.length ? "border-[#d7aaa5] bg-[#f8eeec] text-[#a66560]" : letters[col] ? "border-[#a8bbaa] bg-white text-[#263d32]" : "border-[#e7ece3] bg-[#f8faf6] text-[#263d32]"}`} key={col}>{letters[col] || ""}</div>)}
                </div>;
              })}
              </div>
            </form>
            <div className={`flex min-h-[51px] items-center justify-center gap-3 text-center text-[11px] ${finished ? "text-[#263d32]" : "text-[#a4afa4]"}`} aria-live="polite">
              {wordStatus === "loading" ? "Loading the word list..." : wordStatus === "error" ? <><strong>Couldn&apos;t load the word list.</strong><button className={`inline-flex cursor-pointer items-center gap-[5px] font-bold text-[#64866d] motion-safe:transition-colors hover:text-[#263d32] ${FOCUS_STYLES}`} onClick={newGame}>Try again <Icon name="arrow" size={15} /></button></> : finished ? <><strong>{won ? "Well played, wordsmith!" : `The word was ${answer}.`}</strong><button className={`inline-flex cursor-pointer items-center gap-[5px] font-bold text-[#64866d] motion-safe:transition-colors hover:text-[#263d32] ${FOCUS_STYLES}`} onClick={newGame}>Play again <Icon name="arrow" size={15} /></button></> : message || "Type a word and press enter"}
            </div>
            <div className="grid gap-[6px] pb-6" aria-label="On-screen keyboard">
              {KEYBOARD.map((row, index) => <div className="flex justify-center gap-[5px] max-[380px]:gap-[3px]" key={row}>
                {index === 2 && <button className={`${KEY_STYLES} max-w-[51px] bg-[#eef2eb] text-[8px] text-[#687d6d]`} onClick={() => handleKey("ENTER")}>ENTER</button>}
                {row.split("").map((letter) => <button className={`${KEY_STYLES} ${keyStates[letter] ? STATE_STYLES[keyStates[letter]] : "bg-[#eef2eb] text-[#687d6d]"}`} key={letter} onClick={() => handleKey(letter)} aria-label={`${letter}${keyStates[letter] ? `, ${keyStates[letter]}` : ""}`}>{letter}</button>)}
                {index === 2 && <button className={`${KEY_STYLES} max-w-[51px] bg-[#eef2eb] text-[8px] text-[#687d6d]`} onClick={() => handleKey("BACKSPACE")} aria-label="Delete letter"><Icon name="delete" size={18} /></button>}
              </div>)}
            </div>
            <div className="-mx-5 flex justify-between border-t border-[#edf0ea] px-5 py-[15px] text-[8px] font-extrabold tracking-[.9px] text-[#b0bcb0] max-[380px]:text-[7px] max-[380px]:tracking-[.5px] min-[641px]:-mx-[34px] min-[641px]:px-[34px]"><span>✳ &nbsp; A LITTLE CHALLENGE, JUST FOR YOU</span><span>NO. 001</span></div>
          </section>

          <aside className="order-2 grid w-full grid-cols-1 gap-x-[30px] min-[641px]:order-none min-[641px]:col-span-2 min-[641px]:grid-cols-2 min-[1001px]:col-span-1 min-[1001px]:block min-[1001px]:pt-[37px]">
            <div className={`${SIDE_HEADING_STYLES} min-[641px]:col-span-2 min-[1001px]:col-auto`}><span className={LABEL_STYLES}>02 / YOUR PROGRESS</span><Icon name="chart" size={19} /></div>
            <h2 className={SIDE_TITLE_STYLES}>Look at you<br /><em className="text-[#74917a]">go.</em></h2>
            <p className={SIDE_COPY_STYLES}>Every little game adds up. Here&apos;s how you&apos;re doing so far.</p>
            <div className="my-[27px] grid grid-cols-3 min-[1001px]:mt-[30px] min-[1001px]:mb-[25px] [&>div+div]:border-l [&>div+div]:border-[#e0e6dc] [&>div+div]:pl-[14px] max-[380px]:[&>div+div]:pl-2 [&_strong]:block [&_strong]:font-[Georgia,serif] [&_strong]:text-[30px] [&_strong]:font-normal [&_strong]:tracking-[-1px] [&_span]:mt-[7px] [&_span]:block [&_span]:text-[7px] [&_span]:font-extrabold [&_span]:tracking-[.6px] [&_span]:whitespace-nowrap [&_span]:text-[#a1aea2]"><div><strong>{results.length}</strong><span>GAMES PLAYED</span></div><div><strong>{winRate}<small className="text-[17px]">%</small></strong><span>WIN RATE</span></div><div><strong>{streak}</strong><span>WIN STREAK</span></div></div>
            <a className={`col-start-1 flex items-center justify-between border-t border-[#dfe5da] pt-[17px] text-[11px] font-bold text-[#57765e] motion-safe:transition-colors hover:text-[#263d32] ${FOCUS_STYLES}`} href="#your-stats">See your game history <Icon name="arrow" size={18} /></a>
            <section aria-label="Vocabulary word" className="mt-[25px] rounded-lg bg-[#e9eee2] px-[19px] py-5 min-[641px]:col-start-2 min-[641px]:row-start-2 min-[641px]:row-end-6 min-[1001px]:mt-[50px]">
              <div className="flex items-center justify-between gap-2 text-[#78947c]"><span className="text-[9px] font-extrabold tracking-[1px]">WORD TO EXPLORE</span><Icon name="spark" size={18} /></div>
              {dailyWord ? <div aria-live="polite">
                <h3 className="mt-3 font-[Georgia,serif] text-[23px] leading-tight text-[#3d6249] [overflow-wrap:anywhere]">{dailyWord.word}</h3>
                <p className="mt-2 text-[12px] leading-[1.5] text-[#536e59]">{dailyWord.meaning}</p>
                <p className="mt-3 font-[Georgia,serif] text-[12px] leading-[1.5] italic text-[#6d8b72]">&ldquo;{dailyWord.example}&rdquo;</p>
              </div> : <p className="mt-3 text-[12px] text-[#6d8b72]">Loading today&apos;s word...</p>}
            </section>
          </aside>
        </div>

        <section className="mx-auto mt-[65px] mb-[55px] max-w-[1200px] px-[18px] min-[641px]:mt-[85px] min-[641px]:mb-20 min-[641px]:px-[25px]" id="your-stats">
          <div className="mb-[25px] flex items-start justify-between gap-[15px] min-[641px]:items-end"><div><span className={LABEL_STYLES}>03 / THE SCORECARD</span><h2 className="mt-3 mb-2 font-[Georgia,serif] text-[30px] tracking-[-1.4px] min-[641px]:text-[37px]">Good things <em className="text-[#74917a]">add up.</em></h2><p className="text-[12px] text-[#95a196]">A little record of all your wordy wins (and almost-wins).</p></div><span className="flex items-center gap-[7px] rounded-[20px] border border-[#dee6da] p-[9px] text-[0px] font-extrabold tracking-[1.5px] text-[#849a86] min-[641px]:px-[13px] min-[641px]:py-[10px] min-[641px]:text-[8px]"><Icon name="spark" size={15} /> YOUR GAME HISTORY</span></div>
          {storageError && <p className="mb-[15px] text-[12px] text-[#9b5535]" role="alert">Your browser storage is unavailable or unreadable. Results may not be saved.</p>}
          <div className="overflow-x-auto rounded-[9px] border border-[#e6eae1] bg-white"><table className="w-full min-w-[520px] border-collapse text-left"><thead><tr className="bg-[#fcfdfb] text-[9px] tracking-[1px] text-[#a2afa3] [&>th]:px-[22px] [&>th]:py-[17px]"><th>GAME</th><th>DATE</th><th>THE WORD</th><th>RESULT</th><th>GUESSES</th></tr></thead><tbody>
            {results.length === 0 ? <tr><td className={`${TABLE_CELL_STYLES} px-5 py-[34px] text-center font-[Georgia,serif] italic text-[#a6b2a5]`} colSpan="5">Your story starts with a word. Play a game to see your results here. ✳</td></tr> : results.map((result, index) => <tr key={result.id}><td className={TABLE_CELL_STYLES}>#{String(results.length - index).padStart(3, "0")}</td><td className={TABLE_CELL_STYLES}>{new Date(result.date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</td><td className={`${TABLE_CELL_STYLES} font-bold tracking-[1px] text-[#263d32]`}>{result.word}</td><td className={TABLE_CELL_STYLES}><span className={`rounded-[20px] px-[10px] py-[5px] text-[10px] font-bold ${result.won ? "bg-[#edf4eb] text-[#65866b]" : "bg-[#f7eee7] text-[#a88368]"}`}>{result.won ? "Won" : "Not quite"}</span></td><td className={TABLE_CELL_STYLES}>{result.won ? `${result.attempts} / 6` : "—"}</td></tr>)}
          </tbody></table></div>
          <p className="mt-[15px] text-[8px] font-extrabold tracking-[.5px] text-[#a5b1a4]">✳ &nbsp; Your results are saved in this browser, just for you.</p>
        </section>
      </main>
      <footer className="flex items-center justify-between border-t border-[#e3e8de] px-5 py-[23px] min-[641px]:px-[6.1%] min-[641px]:py-[26px]"><span className="font-[Georgia,serif] text-[17px] font-bold tracking-[-.7px]">little word club<span className="text-[#d78c59]">.</span></span><p className="hidden text-[8px] font-extrabold tracking-[1px] text-[#a5b2a5] min-[641px]:block">MADE FOR THE LITTLE MOMENTS IN BETWEEN.</p><a className={`text-[8px] font-extrabold tracking-[1px] text-[#a5b2a5] motion-safe:transition-colors hover:text-[#263d32] ${FOCUS_STYLES}`} href="#play">BACK TO TOP ↑</a></footer>
    </div>
  );
}
