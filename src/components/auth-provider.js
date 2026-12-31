"use client";

import { getAuth, onAuthStateChanged } from "firebase/auth";
import { createContext, useContext, useEffect, useState } from "react";
import { app } from "../lib/firebase";

const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  const [state, setState] = useState({ user: undefined, ready: false, error: "" });

  useEffect(() => onAuthStateChanged(getAuth(app), (user) => {
    setState({ user, ready: true, error: "" });
  }, (error) => {
    console.error("Could not check authentication:", error);
    setState({ user: undefined, ready: true, error: "Could not check your account. Please refresh the page." });
  }), []);

  return <AuthContext value={state}>{children}</AuthContext>;
}

export function useAuth() {
  const state = useContext(AuthContext);
  if (!state) throw new Error("useAuth must be used inside AuthProvider");
  return state;
}
