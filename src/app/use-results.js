"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { app } from "../lib/firebase";
import { GUEST_KEY, loadResults, mergeResults } from "./results-storage.mjs";

const API_URL = "https://wordle-api.niraj-a05.workers.dev/results";

export default function useResults() {
  const [results, setResults] = useState([]);
  const [user, setUser] = useState(undefined);
  const [storageError, setStorageError] = useState(false);
  const [syncStatus, setSyncStatus] = useState("idle");
  const [syncVersion, setSyncVersion] = useState(0);
  const snapshot = useRef({ results: [], pending: [] });
  const activeUser = useRef(undefined);

  const saveSnapshot = useCallback((uid, next) => {
    snapshot.current = next;
    setResults(next.results);
    try {
      localStorage.setItem(uid ? `${GUEST_KEY}:${uid}` : GUEST_KEY, JSON.stringify(uid ? next : next.results));
    } catch (error) {
      console.error("Could not save game history:", error);
      setStorageError(true);
    }
  }, []);

  useEffect(() => onAuthStateChanged(getAuth(app), (nextUser) => {
    activeUser.current = nextUser?.uid || null;
    setUser(nextUser);
    setStorageError(false);
    setSyncStatus(nextUser ? "syncing" : "idle");
    try {
      const next = loadResults(localStorage, nextUser?.uid);
      snapshot.current = next;
      setResults(next.results);
    } catch (error) {
      console.error("Could not load game history:", error);
      snapshot.current = { results: [], pending: [] };
      setResults([]);
      setStorageError(true);
      activeUser.current = undefined;
      setUser(undefined);
      setSyncStatus("storage-error");
    }
  }, (error) => {
    console.error("Could not check authentication:", error);
    activeUser.current = undefined;
    setUser(undefined);
    setSyncStatus("auth-error");
  }), []);

  useEffect(() => {
    if (!user) return;
    const controller = new AbortController();
    const uid = user.uid;
    const stillActive = () => !controller.signal.aborted && activeUser.current === uid;
    async function request(method, body) {
      const token = await user.getIdToken();
      const response = await fetch(API_URL, {
        method,
        headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Results service returned HTTP ${response.status}`);
      return response.json();
    }
    async function sync() {
      try {
        const data = await request("GET");
        if (!Array.isArray(data.results)) throw new Error("Invalid cloud history");
        if (data.modeSupport !== true) throw new Error("Results service does not support game modes");
        if (data.oneShotSupport !== true) throw new Error("Results service does not support One Shot");
        if (!stillActive()) return;
        saveSnapshot(uid, { ...snapshot.current, results: mergeResults(data.results, snapshot.current.results) });
        while (snapshot.current.pending.length) {
          const batch = snapshot.current.pending.slice(0, 100);
          await request("POST", { results: batch });
          if (!stillActive()) return;
          const sent = new Set(batch.map((result) => result.id));
          saveSnapshot(uid, { ...snapshot.current, pending: snapshot.current.pending.filter((result) => !sent.has(result.id)) });
        }
        if (stillActive()) setSyncStatus("synced");
      } catch (error) {
        if (stillActive()) {
          console.error("Could not sync game history:", error);
          setSyncStatus("error");
        }
      }
    }
    sync();
    return () => controller.abort();
  }, [user, syncVersion, saveSnapshot]);

  const addResult = useCallback((result) => {
    const uid = activeUser.current;
    if (uid === undefined) return;
    const next = {
      results: mergeResults(snapshot.current.results, [result]),
      pending: uid ? mergeResults(snapshot.current.pending, [result]) : [],
    };
    saveSnapshot(uid, next);
    if (uid) {
      setSyncStatus("syncing");
      setSyncVersion((version) => version + 1);
    }
  }, [saveSnapshot]);

  const retrySync = useCallback(() => {
    setSyncStatus("syncing");
    setSyncVersion((version) => version + 1);
  }, []);

  return { results, addResult, storageError, syncStatus, retrySync, authReady: user !== undefined, signedIn: Boolean(user), user };
}
