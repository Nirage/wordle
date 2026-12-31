"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAuth } from "../components/auth-provider";
import { GUEST_KEY, loadResults, mergeResults } from "./results-storage.mjs";

const API_URL = "https://wordle-api.niraj-a05.workers.dev/results";

export default function useResults() {
  const { user: authUser, ready, error: authError } = useAuth();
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

  useEffect(() => {
    activeUser.current = undefined;
    if (!ready || authError) return;
    function loadHistory() {
      activeUser.current = authUser?.uid || null;
      setUser(authUser);
      setStorageError(false);
      setSyncStatus(authUser ? "syncing" : "idle");
      try {
        const next = loadResults(localStorage, authUser?.uid);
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
    }
    const timer = setTimeout(loadHistory, 0);
    return () => clearTimeout(timer);
  }, [authUser, ready, authError]);

  useEffect(() => {
    if (!user || user !== authUser || authError) return;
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
  }, [user, authUser, authError, syncVersion, saveSnapshot]);

  const addResult = useCallback((result) => {
    const uid = activeUser.current;
    if (uid === undefined || !ready || authError || uid !== (authUser?.uid ?? null)) return;
    const next = {
      results: mergeResults(snapshot.current.results, [result]),
      pending: uid ? mergeResults(snapshot.current.pending, [result]) : [],
    };
    saveSnapshot(uid, next);
    if (uid) {
      setSyncStatus("syncing");
      setSyncVersion((version) => version + 1);
    }
  }, [saveSnapshot, authUser, ready, authError]);

  const retrySync = useCallback(() => {
    setSyncStatus("syncing");
    setSyncVersion((version) => version + 1);
  }, []);

  const historyReady = ready && !authError && user !== undefined && user === authUser;
  return {
    results: historyReady ? results : [],
    addResult,
    storageError,
    syncStatus: authError ? "auth-error" : syncStatus === "storage-error" ? syncStatus : user !== authUser ? (authUser ? "syncing" : "idle") : syncStatus,
    retrySync,
    authReady: historyReady,
    signedIn: Boolean(authUser),
    user: historyReady ? authUser : undefined,
  };
}
