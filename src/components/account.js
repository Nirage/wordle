"use client";

import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  linkWithPopup,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { useEffect, useRef, useState } from "react";
import { app } from "../lib/firebase";
import { useAuth } from "./auth-provider";
import Dialog from "./dialog";
import LeaderboardAvatar from "./leaderboard-avatar";

const auth = getAuth(app);
const PROFILE_URL = "https://wordle-api.niraj-a05.workers.dev/leaderboard";
const inputStyles = "mt-1.5 w-full rounded-md border border-[#dce5d9] [[data-theme=dark]_&]:border-[#69716d] bg-white [[data-theme=dark]_&]:bg-[#414449] px-3 py-2.5 text-sm font-normal tracking-normal text-[#263d32] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:border-2 [[data-theme=block]_&]:border-[#987e54] [[data-theme=block]_&]:bg-[#fff8e4] [[data-theme=strategy]_&]:border-[#9c8260] [[data-theme=strategy]_&]:bg-[#fff8eb] focus:outline-2 focus:outline-[#a8bbaa]";
const buttonStyles = "cursor-pointer rounded-md bg-[#789a7d] px-3 py-2 text-sm font-bold tracking-normal text-white motion-safe:transition-colors hover:bg-[#64866d] disabled:cursor-wait disabled:opacity-60 [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:bg-[#487f35] [[data-theme=block]_&]:hover:bg-[#365f28] [[data-theme=strategy]_&]:bg-[#775332] [[data-theme=strategy]_&]:hover:bg-[#593d25] [[data-theme=shure]_&]:bg-[#adff43] [[data-theme=shure]_&]:text-[#182215] [[data-theme=shure]_&]:hover:bg-[#91df30] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d2925f]";
const linkStyles = "cursor-pointer text-center text-xs font-bold tracking-normal text-[#64866d] [[data-theme=dark]_&]:text-[#d3dad4] underline underline-offset-2 hover:text-[#263d32] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d2925f]";
const accountControlStyles = "flex h-[42px] max-w-[260px] cursor-pointer items-center justify-center rounded-full border-2 border-[#dce5d9] px-2 text-center text-[#64866d] motion-safe:transition-colors hover:bg-[#dfe8dc] [[data-theme=dark]_&]:border-[#69716d] [[data-theme=dark]_&]:bg-[#414449] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=dark]_&]:hover:bg-[#505450] [[data-theme=rainbow]_&]:border-[#d6c3e4] [[data-theme=rainbow]_&]:bg-[#f1e8f4] [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:border-[#765c38] [[data-theme=block]_&]:bg-[#f4ebcf] [[data-theme=block]_&]:text-[#405535] [[data-theme=strategy]_&]:border-[#79634a] [[data-theme=strategy]_&]:bg-[#eee1cb] [[data-theme=strategy]_&]:text-[#5b4a3a] [[data-theme=shure]_&]:border-[#91bf6c] [[data-theme=shure]_&]:bg-[#eaf2e6] [[data-theme=shure]_&]:text-[#263329] [[data-theme=shure]_&]:hover:bg-[#d6e8cd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d2925f]";

function errorMessage(error) {
  switch (error.code) {
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email or password not recognised. Please try again.";
    case "auth/email-already-in-use":
      return "That email is already in use. Try signing in instead.";
    case "auth/account-exists-with-different-credential":
      return "An account already uses that email. Sign in with your existing method, then link Google from your account.";
    case "auth/credential-already-in-use":
    case "auth/email-already-exists":
      return "That Google account is already linked to another account. Sign in with it to access its history.";
    case "auth/provider-already-linked":
      return "A Google account is already linked to this account.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in was cancelled. Please try again.";
    case "auth/popup-blocked":
      return "Your browser blocked the sign-in window. Allow pop-ups and try again.";
    case "auth/unauthorized-domain":
      return "Google sign-in is not available on this domain.";
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled. Please contact the site owner.";
    case "auth/weak-password":
      return "That password is too weak. Please choose a stronger one.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a while and try again.";
    case "auth/network-request-failed":
      return "Could not connect. Check your internet connection and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}

export default function Account({ leaderboardProfile }) {
  const accountRef = useRef(null);
  const [open, setOpen] = useState(false);
  const { user, ready, error: authError } = useAuth();
  const loading = !ready;
  const [linkedUid, setLinkedUid] = useState(null);
  const googleLinked = Boolean(user && (linkedUid === user.uid || user.providerData.some((provider) => provider.providerId === "google.com")));
  const [mode, setMode] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [profileState, setProfileState] = useState(null);
  const ownProfileState = profileState?.uid === user?.uid ? profileState : null;
  const profile = !user ? null : (
    leaderboardProfile === undefined ? ownProfileState?.profile : leaderboardProfile
  );
  const nickname = profile?.nickname;
  const profileError = user && leaderboardProfile === undefined ? ownProfileState?.error : "";

  useEffect(() => {
    if (!user || leaderboardProfile !== undefined) return;
    const controller = new AbortController();
    async function loadProfile() {
      try {
        const token = await user.getIdToken();
        const response = await fetch(PROFILE_URL, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Leaderboard service returned HTTP ${response.status}`);
        const data = await response.json();
        if (data.profile !== null && (typeof data.profile?.nickname !== "string" || !data.profile.nickname.trim())) {
          throw new Error("Invalid leaderboard profile");
        }
        if (!controller.signal.aborted) setProfileState({ uid: user.uid, profile: data.profile, error: "" });
      } catch (loadError) {
        if (!controller.signal.aborted) {
          console.error("Could not load account leaderboard profile:", loadError);
          setProfileState({ uid: user.uid, profile: null, error: "Could not load your leaderboard nickname and avatar. Refresh the page to try again." });
        }
      }
    }
    loadProfile();
    return () => controller.abort();
  }, [user, leaderboardProfile]);

  function changeMode(nextMode) {
    setMode(nextMode);
    setPassword("");
    setNotice("");
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (mode === "reset") {
        await sendPasswordResetEmail(auth, email.trim());
        setNotice("If an account exists for that email, a password reset email has been sent.");
      } else if (mode === "signup") {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
        setPassword("");
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        setPassword("");
      }
    } catch (authError) {
      if (mode === "reset" && authError.code === "auth/user-not-found") {
        setNotice("If an account exists for that email, a password reset email has been sent.");
      } else {
        setError(errorMessage(authError));
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (user) {
        await linkWithPopup(user, new GoogleAuthProvider());
        setLinkedUid(user.uid);
        setNotice("Google is linked to your account. Your game history stays the same.");
      } else {
        await signInWithPopup(auth, new GoogleAuthProvider());
        setEmail("");
        setPassword("");
      }
    } catch (authError) {
      setError(errorMessage(authError));
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await signOut(auth);
      setLinkedUid(null);
      setEmail("");
      setPassword("");
      setMode("signin");
    } catch (authError) {
      setError(errorMessage(authError));
    } finally {
      setBusy(false);
    }
  }

  return (
    <details ref={accountRef} className="min-w-0 max-w-full" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className={`${accountControlStyles} list-none gap-2`} aria-label={nickname ? `My account: ${nickname}` : undefined}>
        {nickname ? <LeaderboardAvatar avatar={profile.avatar} className="size-8" /> : <svg aria-hidden="true" className="size-[19px] shrink-0" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="7.5" r="3.5" stroke="#d78c59" />
          <path d="M4.5 20c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5" stroke="#64866d" />
        </svg>}
        <span className="flex min-w-0 flex-col items-center">
          <span className="max-w-full truncate leading-[14px]" title={nickname}>{loading ? "MY ACCOUNT" : user ? nickname || "MY ACCOUNT" : "SIGN IN"}</span>
        </span>
        {nickname && <svg aria-hidden="true" className="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>}
      </summary>
      <Dialog open={open} label="Account" closeLabel="CONTINUE WITH GAME" onClose={() => {
        accountRef.current.open = false;
        setOpen(false);
        accountRef.current.querySelector("summary").focus();
      }}>
        {loading ? <p className="text-sm font-normal tracking-normal">Checking your account...</p> : user ? <>
          <h3 className="font-[Georgia,serif] text-[29px] font-normal tracking-[-1px]">Your account<span className="text-[1.4em] leading-[0] align-baseline text-[#ddaa79]">.</span></h3>
          <p className="mt-3 break-all text-sm font-normal tracking-normal text-[#687d6d] [[data-theme=dark]_&]:text-[#d3dad4]">Signed in as {user.email}</p>
          <p className="mt-2 text-sm font-normal tracking-normal text-[#687d6d] [[data-theme=dark]_&]:text-[#d3dad4]">Your game history syncs when you&apos;re signed in.</p>
          {!googleLinked && <button type="button" className={`${linkStyles} mx-auto mt-5 block`} onClick={handleGoogle} disabled={busy}>Link a Google account</button>}
          <button type="button" className={`${buttonStyles} mt-5 px-6 py-2.5`} onClick={handleSignOut} disabled={busy}>Sign out</button>
        </> : <>
          <h3 className="font-[Georgia,serif] text-[29px] font-normal tracking-[-1px]">{mode === "signup" ? "Create an account" : mode === "reset" ? "Reset password" : "Welcome back"}<span className="text-[1.4em] leading-[0] align-baseline text-[#ddaa79]">.</span></h3>
          <p className="mt-2 text-sm font-normal tracking-normal text-[#687d6d] [[data-theme=dark]_&]:text-[#d3dad4]">Sign in to sync your game history.</p>
          {mode !== "reset" && <>
            <button type="button" className="mt-5 w-full cursor-pointer rounded-md border border-[#dce5d9] [[data-theme=dark]_&]:border-[#69716d] bg-white [[data-theme=dark]_&]:bg-[#414449] px-3 py-2.5 text-sm font-bold tracking-normal text-[#263d32] [[data-theme=dark]_&]:text-[#d3dad4] hover:bg-[#f8faf6] [[data-theme=dark]_&]:hover:bg-[#505450] disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d2925f]" onClick={handleGoogle} disabled={busy}>Continue with Google</button>
            <div className="mt-4 flex items-center gap-3 text-xs font-normal tracking-normal text-[#687d6d] [[data-theme=dark]_&]:text-[#d3dad4] before:h-px before:flex-1 before:bg-[#e6eae1] [[data-theme=dark]_&]:before:bg-[#555b58] after:h-px after:flex-1 after:bg-[#e6eae1] [[data-theme=dark]_&]:after:bg-[#555b58]">or continue with email</div>
          </>}
          <form className="mt-4 grid gap-3 text-left" onSubmit={submit}>
            <label className="text-xs font-bold tracking-normal">Email
              <input className={inputStyles} type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            {mode !== "reset" && <label className="text-xs font-bold tracking-normal">Password
              <input className={inputStyles} type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} required value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>}
            <button type="submit" className={`${buttonStyles} py-2.5`} disabled={busy}>{busy ? "Please wait..." : mode === "signup" ? "Sign up" : mode === "reset" ? "Send reset email" : "Sign in"}</button>
          </form>
          {mode !== "reset" && <p className="mt-4 text-xs font-normal leading-relaxed tracking-normal text-[#687d6d] [[data-theme=dark]_&]:text-[#d3dad4]">Already have an account? Sign in with your existing method first to link Google and keep your history.</p>}
          <div className="mt-4 grid justify-items-center gap-3">
            {mode !== "signin" && <button type="button" className={linkStyles} disabled={busy} onClick={() => changeMode("signin")}>Back to sign in</button>}
            {mode === "signin" && <><button type="button" className={linkStyles} disabled={busy} onClick={() => changeMode("signup")}>Create an account</button><button type="button" className={linkStyles} disabled={busy} onClick={() => changeMode("reset")}>Forgot password?</button></>}
          </div>
        </>}
        {error && <p className="mt-3 text-xs font-normal tracking-normal text-[#9b5535] [[data-theme=dark]_&]:text-[#ffc0a6]" role="alert">{error}</p>}
        {authError && <p className="mt-3 text-xs font-normal tracking-normal text-[#9b5535] [[data-theme=dark]_&]:text-[#ffc0a6]" role="alert">{authError}</p>}
        {profileError && <p className="mt-3 text-xs font-normal tracking-normal text-[#9b5535] [[data-theme=dark]_&]:text-[#ffc0a6]" role="alert">{profileError}</p>}
        {notice && <p className="mt-3 text-xs font-normal tracking-normal text-[#57765e] [[data-theme=dark]_&]:text-[#b7ddc1]" role="status">{notice}</p>}
      </Dialog>
    </details>
  );
}
