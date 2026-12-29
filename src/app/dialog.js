"use client";

import { createPortal } from "react-dom";

const closeButtonStyles = "flex h-[42px] max-w-[260px] cursor-pointer items-center justify-center rounded-full border-2 border-[#dce5d9] px-2 text-center text-[#64866d] motion-safe:transition-colors hover:bg-[#dfe8dc] [[data-theme=dark]_&]:border-[#69716d] [[data-theme=dark]_&]:bg-[#414449] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=dark]_&]:hover:bg-[#505450] [[data-theme=rainbow]_&]:border-[#d6c3e4] [[data-theme=rainbow]_&]:bg-[#f1e8f4] [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:border-[#765c38] [[data-theme=block]_&]:bg-[#f4ebcf] [[data-theme=block]_&]:text-[#405535] [[data-theme=strategy]_&]:border-[#79634a] [[data-theme=strategy]_&]:bg-[#eee1cb] [[data-theme=strategy]_&]:text-[#5b4a3a] [[data-theme=shure]_&]:border-[#91bf6c] [[data-theme=shure]_&]:bg-[#eaf2e6] [[data-theme=shure]_&]:text-[#263329] [[data-theme=shure]_&]:hover:bg-[#d6e8cd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d2925f]";

export default function Dialog({ open, onClose, label, closeLabel = "Close", children }) {
  if (!open) return null;

  return createPortal(
    <div role="dialog" aria-label={label} className="fixed inset-16 z-50 mx-auto flex max-w-[500px] overflow-y-auto rounded-[12px] border border-[#e6eae1] [[data-theme=dark]_&]:border-[#555b58] [[data-theme=rainbow]_&]:border-[#cda7d9] bg-white [[data-theme=dark]_&]:bg-[#303236] [[data-theme=rainbow]_&]:bg-[#fff0fb] px-5 text-center text-[#263d32] [[data-theme=dark]_&]:text-[#d3dad4] shadow-[0_15px_40px_#344d3210,0_2px_6px_#344d3206] [[data-theme=rainbow]_&]:shadow-[0_15px_40px_#78638c30,0_2px_6px_#78638c15] [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:border-4 [[data-theme=block]_&]:border-[#765c38] [[data-theme=block]_&]:bg-[#f8f0d7] [[data-theme=block]_&]:shadow-[6px_6px_0_#58482e] [[data-theme=strategy]_&]:border-4 [[data-theme=strategy]_&]:border-[#79634a] [[data-theme=strategy]_&]:bg-[#f8f0e0] [[data-theme=strategy]_&]:shadow-[6px_6px_0_#52483c] min-[641px]:px-[34px]">
      <button type="button" className={`${closeButtonStyles} absolute top-5 right-5 gap-2 text-xs font-extrabold tracking-[1px] min-[641px]:top-[22px] min-[641px]:right-[34px]`} onClick={onClose}>{closeLabel} <span aria-hidden="true" className="text-2xl leading-none">&times;</span></button>
      <div className="m-auto w-full max-w-[330px] pt-20 pb-12">
        {children}
      </div>
    </div>,
    document.body,
  );
}
