"use client";

import { useId } from "react";

const FLAME_PATH = "M12 22c4.4 0 7-3 7-6.5 0-2.8-1.6-5.2-4-7-.2 2.1-1.2 3.2-2 3.5.2-4-2-7.5-4-9-.1 3-1 5.2-2.5 7C5 11.8 5 13.5 5 15.5 5 19 7.6 22 12 22Z";

export default function Icon({ name, size = 20 }) {
  const gradientId = useId();
  const paths = {
    spark: <><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z" /><path d="M19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15Z" /></>,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
    arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>,
    delete: <><path d="M9 5H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9L2 12l7-7Z" /><path d="m12 9 5 6m0-6-5 6" /></>,
    standard: <g stroke="none"><rect x="2" y="2" width="9" height="9" rx="1" fill="#789a7d" /><rect x="13" y="2" width="9" height="9" rx="1" fill="#d8ae6d" /><rect x="2" y="13" width="9" height="9" rx="1" fill="#aeb8ac" /><rect x="13" y="13" width="9" height="9" rx="1" fill="#789a7d" /></g>,
    "standard-flame": <path fill="#789a7d" stroke="#536e59" d={FLAME_PATH} />,
    "one-shot": <text x="12" y="19" textAnchor="middle" fill="currentColor" stroke="none" fontSize="22" fontWeight="bold" className="font-[Georgia,serif]">1</text>,
    hard: <><defs><linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="#dc2626" /><stop offset="55%" stopColor="#f97316" /><stop offset="100%" stopColor="#facc15" /></linearGradient></defs><path fill={`url(#${gradientId})`} stroke="#c2410c" d={FLAME_PATH} /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
