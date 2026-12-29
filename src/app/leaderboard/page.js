"use client";

import { getAuth, onAuthStateChanged } from "firebase/auth";
import { useEffect, useRef, useState } from "react";
import { app } from "../../lib/firebase";
import Account from "../account";
import Footer from "../footer";
import LeftNav from "../left-nav";
import LeaderboardAvatar, { AvatarPicker } from "../leaderboard-avatar";
import ProgressPanel from "../progress-panel";
import useResults from "../use-results";
import { DEFAULT_AVATAR } from "../../../worker/avatars.mjs";

const API_URL = "https://wordle-api.niraj-a05.workers.dev/leaderboard";
const MODES = [["overall", "Overall"], ["standard", "Wordle"], ["hard", "Hard"], ["one-shot", "One Shot"]];
const controlStyles = "rounded-md border-2 border-[#a8bbaa] px-4 py-2 text-sm font-bold motion-safe:transition-colors hover:bg-[#dfe8dc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d2925f] disabled:cursor-wait disabled:opacity-60 [[data-theme=dark]_&]:border-[#69716d] [[data-theme=dark]_&]:hover:bg-[#505450] [[data-theme=block]_&]:rounded-none";

export default function LeaderboardPage() {
  const { results, storageError, syncStatus, retrySync, signedIn } = useResults();
  const [user, setUser] = useState(undefined);
  const [authError, setAuthError] = useState("");
  const [data, setData] = useState(null);
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState(DEFAULT_AVATAR);
  const [mode, setMode] = useState("overall");
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [version, setVersion] = useState(0);
  const activeRequest = useRef(null);

  useEffect(() => onAuthStateChanged(getAuth(app), (nextUser) => {
    activeRequest.current?.abort();
    setUser(nextUser);
    setData(null);
    setNickname("");
    setAvatar(DEFAULT_AVATAR);
    setError("");
    setNotice("");
    setBusy(false);
    setAuthError("");
  }, (authFailure) => {
    console.error("Could not check authentication:", authFailure);
    activeRequest.current?.abort();
    setUser(null);
    setData(null);
    setAuthError("Could not check your account. Please refresh the page.");
  }), []);

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    activeRequest.current = controller;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const token = await user.getIdToken();
        const response = await fetch(API_URL, { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal });
        if (!response.ok) throw new Error(`Leaderboard service returned HTTP ${response.status}`);
        const next = await response.json();
        if (!next.boards || !MODES.every(([key]) => Array.isArray(next.boards[key]))) throw new Error("Invalid leaderboard response");
        if (!controller.signal.aborted) {
          setData(next);
          setNickname(next.profile?.nickname ?? "");
          setAvatar(next.profile ? next.profile.avatar ?? "" : DEFAULT_AVATAR);
        }
      } catch (loadError) {
        if (!controller.signal.aborted) {
          console.error("Could not load leaderboard:", loadError);
          setData(null);
          setError("Could not load the leaderboard. Please try again.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [user, version]);

  async function saveProfile(value, selectedAvatar = avatar) {
    setBusy(true);
    setError("");
    setNotice("");
    const controller = activeRequest.current;
    try {
      const token = await user.getIdToken();
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(value === null ? { nickname: null } : { nickname: value, avatar: selectedAvatar }),
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || `Leaderboard service returned HTTP ${response.status}`);
      if (value !== null && result.profile?.avatar !== selectedAvatar) {
        throw new Error("Your avatar could not be saved. The leaderboard service needs updating; please try again later.");
      }
      if (!controller.signal.aborted) {
        setData((current) => ({ ...current, profile: result.profile }));
        setNickname(result.profile?.nickname ?? "");
        setAvatar(result.profile?.avatar ?? DEFAULT_AVATAR);
        setNotice(value === null ? "You have left the leaderboard." : "Your leaderboard profile is saved.");
        setVersion((current) => current + 1);
      }
    } catch (saveError) {
      if (!controller.signal.aborted) {
        console.error("Could not update leaderboard profile:", saveError);
        setError(saveError.message || "Could not update your profile. Please try again.");
      }
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return <div className="flex min-h-screen">
    <LeftNav />
    <div className="mx-auto flex min-h-screen w-full min-w-0 max-w-[1800px] flex-col gap-8">
    <main className="flex flex-col gap-8">
    <header className="flex flex-wrap items-center justify-between gap-3 p-2 text-xs font-extrabold tracking-[1px]">
      <a href={`${process.env.NEXT_PUBLIC_BASE_PATH}/`} className={`${controlStyles} bg-white text-[#263d32] [[data-theme=dark]_&]:bg-[#303236] [[data-theme=dark]_&]:text-[#d3dad4]`}>← BACK TO GAME</a>
      <Account />
    </header>
    <div className="mx-auto flex w-full max-w-[790px] flex-col items-start gap-[35px] p-[4px] min-[800px]:grid min-[800px]:grid-cols-[minmax(150px,1fr)_minmax(350px,460px)] min-[800px]:px-[25px] min-[1150px]:max-w-[1380px] min-[1150px]:grid-cols-[minmax(180px,1fr)_minmax(390px,500px)_minmax(180px,1fr)] min-[1150px]:gap-[clamp(35px,5vw,75px)] min-[1150px]:py-[12px]">
    <aside aria-labelledby="leaderboard-heading" className="order-1 w-full min-w-0 rounded-xl border-2 border-[#e6eae1] bg-white p-4 text-[#263d32] [[data-theme=dark]_&]:border-[#555b58] [[data-theme=dark]_&]:bg-[#303236] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:border-[#cda7d9] [[data-theme=rainbow]_&]:bg-[#fff0fb] [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:border-4 [[data-theme=block]_&]:border-[#765c38] [[data-theme=block]_&]:bg-[#f8f0d7] [[data-theme=strategy]_&]:border-4 [[data-theme=strategy]_&]:border-[#79634a] [[data-theme=strategy]_&]:bg-[#f8f0e0] [[data-theme=shure]_&]:border-[#697b62] [[data-theme=shure]_&]:bg-[#f0f4ed] min-[800px]:order-none">
      <p className="text-xs font-extrabold tracking-[2px] text-[#64866d] [[data-theme=dark]_&]:text-[#b7ddc1]">THE LITTLE WORD CLUB</p>
      <h1 id="leaderboard-heading" className="mt-2 font-[Georgia,serif] text-[29px] tracking-[-1px] [overflow-wrap:anywhere]">Leaderboard<span className="text-[#ddaa79]">.</span></h1>
      <p className="mt-3 max-w-2xl text-sm leading-relaxed">All-time win rate across the club. Play at least five games to rank; ties are broken by wins. Overall combines all three modes.</p>
      <p className="mt-2 text-xs">Only synced, client-reported results are included. Scores are not verified.</p>
      {user && !authError && <>
        <section className="mt-8 border-t border-[#dce5d9] pt-5 [[data-theme=dark]_&]:border-[#69716d]">
          <h2 className="font-[Georgia,serif] text-xl">{data && !data.profile ? "Join the leaderboard" : "Your leaderboard profile"}</h2>
          {data?.profile && <div className="mt-4 flex min-w-0 items-center gap-3">
            <LeaderboardAvatar avatar={data.profile.avatar} className="size-14" />
            <p className="min-w-0 break-words text-sm font-bold">{data.profile.nickname}</p>
          </div>}
          {data?.profile && (!data.profile.avatar || data.profile.avatar === DEFAULT_AVATAR) && <p className="mt-3 text-sm">Your nickname is ready. Personalise your profile by choosing an avatar below.</p>}
          <AvatarPicker value={avatar} disabled={busy || loading || !data} onChange={(nextAvatar) => {
            if (data?.profile) saveProfile(data.profile.nickname, nextAvatar);
            else setAvatar(nextAvatar);
          }} />
          {data?.profile && <p className="mt-1 text-xs">Avatar changes save automatically.</p>}
          {data && (data.profile ? <button type="button" disabled={busy || loading} onClick={() => saveProfile(null)} className={`${controlStyles} mt-4 cursor-pointer w-full`}>Leave leaderboard</button> : <form className="mt-4 flex flex-wrap items-end gap-2" onSubmit={(event) => { event.preventDefault(); saveProfile(nickname); }}>
            <p className="mt-1 text-sm">Joining shares your nickname and aggregate scores with signed-in players. You can leave at any time. Choose a nickname that doesn&apos;t identify you.</p>
            <label className="grid w-full min-w-0 gap-1 text-xs font-bold">Nickname
              <input value={nickname} onChange={(event) => setNickname(event.target.value)} required minLength={3} maxLength={24} pattern="[A-Za-z0-9][A-Za-z0-9 _-]{1,22}[A-Za-z0-9]" title="3–24 letters, numbers, spaces, hyphens or underscores; start and end with a letter or number." className="w-full text-center rounded-md border border-[#a8bbaa] bg-white px-3 py-2 text-base font-normal text-[#263d32] focus:outline-2 focus:outline-[#64866d] [[data-theme=block]_&]:rounded-none" />
            </label>
            <button type="submit" disabled={busy || loading} className={`${controlStyles} cursor-pointer bg-[#3d6249] text-white hover:bg-[#31513b] w-full`}>Join leaderboard</button>
          </form>)}
        </section>
        {error && <div role="alert" className="mt-4 text-sm text-[#a1432b] [[data-theme=dark]_&]:text-[#ffc0a6]">{error} {!data && <button type="button" onClick={() => setVersion((current) => current + 1)} className="cursor-pointer font-bold underline">Try again</button>}</div>}
        {notice && <p role="status" className="mt-4 text-sm">{notice}</p>}
      </>}
    </aside>
    <section aria-labelledby="rankings-heading" className="order-0 w-full min-w-0 rounded-xl border-2 border-[#e6eae1] bg-white p-5 text-[#263d32] shadow-[0_15px_40px_#344d3210] [[data-theme=dark]_&]:border-[#555b58] [[data-theme=dark]_&]:bg-[#303236] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:border-[#cda7d9] [[data-theme=rainbow]_&]:bg-[#fff0fb] [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:border-4 [[data-theme=block]_&]:border-[#765c38] [[data-theme=block]_&]:bg-[#f8f0d7] [[data-theme=strategy]_&]:border-4 [[data-theme=strategy]_&]:border-[#79634a] [[data-theme=strategy]_&]:bg-[#f8f0e0] [[data-theme=shure]_&]:border-[#a5ec55] [[data-theme=shure]_&]:bg-[#f8faf6] min-[800px]:order-none">
      <h2 id="rankings-heading" className="mb-5 font-[Georgia,serif] text-[29px] tracking-[-1px]">The club rankings<span className="text-[#ddaa79]">.</span></h2>
      {authError ? <p role="alert" className="text-[#a1432b] [[data-theme=dark]_&]:text-[#ffc0a6]">{authError}</p> : user === undefined ? <p role="status">Checking your account...</p> : !user ? <p>Sign in using My Account to see the leaderboard and choose whether to join.</p> : <>
        {loading && <p role="status" className="mt-6">Loading leaderboard...</p>}
        {!data && !loading && error && <p className="text-sm">Rankings are unavailable. Use Try again in the profile panel to reload.</p>}
        {data && !loading && <div>
          <div className="flex flex-wrap gap-2" aria-label="Leaderboard category">
            {MODES.map(([value, label]) => <button key={value} type="button" aria-pressed={mode === value} onClick={() => setMode(value)} className={`${controlStyles} cursor-pointer ${mode === value ? "bg-[#3d6249] text-white hover:bg-[#31513b]" : ""}`}>{label}</button>)}
          </div>
          {data.boards[mode].length === 0 ? <p className="mt-6 text-sm">No eligible players yet. Join and complete five synced games {mode === "overall" ? "across any mode" : `in ${MODES.find(([key]) => key === mode)[1]}`} to appear here.</p> :
            <div className="mt-5 overflow-x-auto rounded-lg border border-[#dce5d9] [[data-theme=dark]_&]:border-[#69716d] [[data-theme=block]_&]:rounded-none">
              <table className="w-full min-w-[380px] text-left text-sm">
                <caption className="sr-only">{MODES.find(([key]) => key === mode)[1]} leaderboard</caption>
                <thead className="bg-[#eef2eb] text-xs uppercase tracking-wide [[data-theme=dark]_&]:bg-[#414449] [[data-theme=block]_&]:bg-[#e9ddbd] [[data-theme=strategy]_&]:bg-[#eadfc9]"><tr><th scope="col" className="p-3">Rank</th><th scope="col" className="p-3">Player</th><th scope="col" className="p-3 text-right">Win rate</th><th scope="col" className="p-3 text-right">Wins / Games</th></tr></thead>
                <tbody>{data.boards[mode].map((player) => <tr key={player.nickname} className={`border-t border-[#e6eae1] [[data-theme=dark]_&]:border-[#69716d] ${player.rank <= 3 ? "bg-[#fff8e4] [[data-theme=dark]_&]:bg-[#514a36]" : ""}`}>
                  <td className="p-3 font-bold">{player.rank <= 3 ? ["🥇", "🥈", "🥉"][player.rank - 1] : `#${player.rank}`}<span className="sr-only">{player.rank <= 3 ? ` Rank ${player.rank}` : ""}</span></td>
                  <th scope="row" className="max-w-[200px] break-words p-3 font-bold"><span className="flex items-center gap-2"><LeaderboardAvatar avatar={player.avatar} className="size-9" /><span className="min-w-0 break-words">{player.nickname}</span></span></th>
                  <td className="p-3 text-right font-bold">{Math.round(player.wins / player.games * 100)}%</td>
                  <td className="p-3 text-right tabular-nums">{player.wins} / {player.games}</td>
                </tr>)}</tbody>
              </table>
            </div>}
        </div>}
      </>}
    </section>
    <ProgressPanel results={results} storageError={storageError} syncStatus={syncStatus} retrySync={retrySync} signedIn={signedIn} />
    </div>
    </main>
    <Footer />
    </div>
  </div>;
}
