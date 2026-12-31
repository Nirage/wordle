"use client";

import Icon from "./game-icon";
import { getModePath } from "../app/mode-routes.mjs";

const FOCUS_STYLES = "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#d2925f]";

export default function LeftNav({ activeMode = null, disabled = false, onModeChange }) {
  return (
    <nav aria-label="Game modes" className="sticky top-0 flex h-screen w-[52px] shrink-0 flex-col items-center gap-3 border-r border-[#dfe5da] bg-[#eef2eb] px-[3px] py-5 [[data-theme=dark]_&]:border-[#555b58] [[data-theme=dark]_&]:bg-[#303236] [[data-theme=rainbow]_&]:border-[#d6c3e4] [[data-theme=rainbow]_&]:bg-[#f1e8f4] [[data-theme=block]_&]:border-r-4 [[data-theme=block]_&]:border-[#634f34] [[data-theme=block]_&]:bg-[#e2d4ae] [[data-theme=strategy]_&]:border-r-4 [[data-theme=strategy]_&]:border-[#665748] [[data-theme=strategy]_&]:bg-[#d6c6ab] [[data-theme=shure]_&]:border-[#526344] [[data-theme=shure]_&]:bg-[#171d18]">
      <a href="https://nirage.co.uk" aria-label="Nirage" className={`mb-3 font-[Georgia,serif] text-[26px] font-bold tracking-[-.5px] text-[#3d6249] [[data-theme=dark]_&]:text-[#b7ddc1] [[data-theme=shure]_&]:text-[#adff43] ${FOCUS_STYLES}`}>n<span className="text-[#d78c59]">.</span></a>
      {[["standard", "Wordle"], ["hard", "Hard"], ["one-shot", "One Shot"]].map(([value, label]) => <a
        key={value}
        href={getModePath(value, process.env.NEXT_PUBLIC_BASE_PATH)}
        aria-disabled={activeMode === value || disabled}
        aria-current={activeMode === value ? "page" : undefined}
        aria-label={`${label} game${activeMode === value ? ", selected" : ""}`}
        title={`${label} game`}
        onClick={(event) => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          if (activeMode === value || disabled) {
            event.preventDefault();
            return;
          }
          if (onModeChange) {
            event.preventDefault();
            onModeChange(value);
          }
        }}
        className={`grid size-11 place-items-center rounded-md border motion-safe:transition-colors [[data-theme=block]_&]:rounded-none ${FOCUS_STYLES} ${activeMode === value ? value === "standard" ? "border-[#3d6249] bg-[#3d6249] text-white [[data-theme=shure]_&]:border-[#adff43] [[data-theme=shure]_&]:bg-[#426f1c]" : "border-[#789a7d] bg-[#789a7d] text-white [[data-theme=shure]_&]:border-[#adff43] [[data-theme=shure]_&]:bg-[#426f1c]" : "cursor-pointer border-transparent text-[#536e59] hover:border-[#a8bbaa] hover:bg-white [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=dark]_&]:hover:bg-[#414449] [[data-theme=shure]_&]:text-[#e7eedf] [[data-theme=shure]_&]:hover:bg-[#34402f]"}`}
      ><Icon name={value} size="36" /></a>)}
    </nav>
  );
}
