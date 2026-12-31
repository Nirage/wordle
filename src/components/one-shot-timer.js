"use client";

import { useEffect, useState } from "react";
import { oneShotRemaining, ONE_SHOT_LIMIT_SECONDS } from "../app/one-shot.mjs";

export default function OneShotTimer({ session, authReady, onExpire }) {
  const [remaining, setRemaining] = useState(ONE_SHOT_LIMIT_SECONDS);

  useEffect(() => {
    if (!session || session.result || !authReady) return;
    function updateTimer() {
      const now = Date.now();
      const next = oneShotRemaining(session.startedAt, now);
      setRemaining(next);
      if (next === 0) onExpire(null, now);
    }
    const initialTimer = setTimeout(updateTimer, 0);
    const timer = setInterval(updateTimer, 1000);
    document.addEventListener("visibilitychange", updateTimer);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", updateTimer);
    };
  }, [session, authReady, onExpire]);

  const seconds = session?.result ? Math.max(0, ONE_SHOT_LIMIT_SECONDS - session.result.elapsedSeconds) : remaining;
  return <span role="timer" aria-label="Time remaining" className="shrink-0 font-[Georgia,serif] text-[29px] text-[#69836e] [[data-theme=dark]_&]:text-[#d3dad4]">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span>;
}
