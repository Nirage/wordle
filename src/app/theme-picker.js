"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "little-word-club-theme";
const THEMES = ["white", "dark", "rainbow", "block", "strategy", "shure"];

function MonsterIcon() {
  return <svg viewBox="0 0 24 24" className="size-6" shapeRendering="crispEdges" aria-hidden="true">
    <path fill="#31552d" d="M5 2h3v3h8V2h3v4h2v3h1v7h-2v3h-3v2H7v-2H4v-3H2V9h1V6h2z" />
    <path fill="#79b44d" d="M6 5h12v2h2v9h-2v2H6v-2H4V7h2z" />
    <path fill="#f3f5d6" d="M9 7h6v6H9z" />
    <path fill="#253b29" d="M11 9h3v3h-3zm-4 6h2v2H7zm2 2h6v2H9zm6-2h2v2h-2z" />
  </svg>;
}

function FigureIcon() {
  return <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="#49382a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="5" r="2.5" fill="#49382a" />
    <path d="M12 9v6m-5-3 5-2 5 2m-5 3-4 5m4-5 4 5" />
  </svg>;
}

export default function ThemePicker() {
  const [theme, setTheme] = useState("white");
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const savedTheme = localStorage.getItem(STORAGE_KEY);
        if (THEMES.includes(savedTheme)) {
          setTheme(savedTheme);
          document.documentElement.dataset.theme = savedTheme;
        }
      } catch {
        setStorageError(true);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  function changeTheme(event) {
    const nextTheme = event.target.value;
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem(STORAGE_KEY, nextTheme);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  }

  return (
    <div className="flex flex-wrap items-start justify-center gap-1 text-[14px] font-bold tracking-normal text-[#536e59] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=strategy]_&]:text-[#49382a] [[data-theme=shure]_&]:text-[#e7eedf]">
      <span className="pt-3">Theme</span>
      <div className="flex max-w-full flex-wrap justify-center gap-x-1" role="radiogroup" aria-label="Style">
      <div className="relative grid grid-cols-[repeat(5,40px)] before:pointer-events-none before:absolute before:top-1 before:right-[3px] before:left-[3px] before:h-[34px] before:rounded-full before:border before:border-[#dce5d9] before:bg-[#e9eee7] before:content-[''] [[data-theme=dark]_&]:before:border-[#69716d] [[data-theme=dark]_&]:before:bg-[#414449] [[data-theme=rainbow]_&]:before:border-[#d6c3e4] [[data-theme=rainbow]_&]:before:bg-[#f1e8f4] [[data-theme=block]_&]:before:border-[#6b5639] [[data-theme=block]_&]:before:bg-[#ded2ad] [[data-theme=strategy]_&]:before:border-[#74624e] [[data-theme=strategy]_&]:before:bg-[#d9c8ac] [[data-theme=shure]_&]:before:border-[#5d6758] [[data-theme=shure]_&]:before:bg-[#252c25]">
        <span className={`pointer-events-none absolute top-1 left-[3px] z-[3] grid size-[34px] place-items-center rounded-full border-2 shadow-[0_2px_6px_#344d3233] motion-safe:transition-[translate,background-color,border-color,opacity] motion-safe:duration-300 motion-safe:ease-[ease] after:absolute after:inset-0 after:rounded-full after:bg-[linear-gradient(135deg,#f8a9b5,#ffe49a,#a4dfc8,#b8b2f3)] after:content-[''] motion-safe:after:transition-opacity motion-safe:after:duration-300 motion-safe:after:ease-[ease] ${theme === "dark" ? "translate-x-[40px] border-[#727a76] bg-[#303236] after:opacity-0" : theme === "rainbow" ? "translate-x-[80px] border-[#b6a4c4] bg-white after:opacity-100" : theme === "block" ? "translate-x-[120px] border-[#536e36] bg-[#d8e6bf] after:opacity-0" : theme === "strategy" ? "translate-x-[160px] border-[#74593b] bg-[#ead5aa] after:opacity-0" : theme === "shure" ? "border-[#aebcaf] bg-white opacity-0 after:opacity-0" : "border-[#aebcaf] bg-white after:opacity-0"}`} aria-hidden="true">{theme === "block" ? <MonsterIcon /> : theme === "strategy" ? <FigureIcon /> : null}</span>
        {[
          ["white", "White", "border-[#aebcaf] bg-white"],
          ["dark", "Dark gray", "border-[#727a76] bg-[#303236]"],
          ["rainbow", "Rainbow", "border-[#b6a4c4] bg-[linear-gradient(135deg,#f8a9b5,#ffe49a,#a4dfc8,#b8b2f3)]"],
          ["block", "Minecraft-inspired block world", "border-[#758b58] bg-[#d8e6bf]"],
          ["strategy", "Stick War Saga-inspired strategy", "border-[#8b7150] bg-[#ead5aa]"],
        ].map(([value, label, swatch]) => (
          <label className="relative grid cursor-pointer grid-rows-[42px_auto] justify-items-center text-[12px] whitespace-nowrap" key={value} title={label}>
            <input className="peer absolute size-px opacity-0" type="radio" name="theme" value={value} aria-label={label} checked={theme === value} onChange={changeTheme} />
            <span className={`pointer-events-none z-[2] grid size-[34px] place-items-center self-center rounded-full border-2 ${swatch} peer-checked:opacity-0 peer-focus-visible:z-[4] peer-focus-visible:opacity-100 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#d2925f]`} aria-hidden="true">{value === "block" ? <MonsterIcon /> : value === "strategy" ? <FigureIcon /> : null}</span>
          </label>
        ))}
      </div>
      <label className="relative grid cursor-pointer grid-rows-[42px_auto] justify-items-center" title="Shure">
        <input className="peer absolute size-px opacity-0" type="radio" name="theme" value="shure" aria-label="Shure" checked={theme === "shure"} onChange={changeTheme} />
        <span className="grid h-[34px] w-[66px] place-items-center self-center rounded-full border-2 border-[#64705f] bg-[#141a15] peer-checked:border-[#adff43] peer-checked:shadow-[0_0_0_2px_#adff4340] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#adff43]" aria-hidden="true">
          <span className="h-[18px] w-[54px] bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url("${process.env.NEXT_PUBLIC_BASE_PATH}/shure-logo.png")` }} />
        </span>
      </label>
      </div>
      {storageError && <p className="basis-full text-left text-[#9b5535] [[data-theme=dark]_&]:text-[#ffc0a6] [[data-theme=shure]_&]:text-[#ffc0a6]" role="status">Your style may not be saved on this device.</p>}
    </div>
  );
}
