import Account from "./account";

export default function Header({ leaderboard = false, onLeaderboardClick, onBackClick, backHref = `${process.env.NEXT_PUBLIC_BASE_PATH}/`, accountProfile }) {
  return <header className={leaderboard ? "flex flex-wrap items-center justify-between gap-3 p-2 text-xs font-extrabold tracking-[1px]" : "grid items-center gap-3 p-2 pb-0 text-[12px] font-extrabold tracking-[1.1px] max-[380px]:tracking-[.5px] min-[641px]:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"} id={leaderboard ? undefined : "play"}>
    {leaderboard ? <a href={backHref} onClick={onBackClick} className="rounded-md border-2 border-[#a8bbaa] px-4 py-2 text-sm font-bold motion-safe:transition-colors hover:bg-[#dfe8dc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d2925f] disabled:cursor-wait disabled:opacity-60 [[data-theme=dark]_&]:border-[#69716d] [[data-theme=dark]_&]:hover:bg-[#505450] [[data-theme=block]_&]:rounded-none bg-white text-[#263d32] [[data-theme=dark]_&]:bg-[#303236] [[data-theme=dark]_&]:text-[#d3dad4]">&larr; BACK TO GAME</a> : <h1 className="hidden text-center text-[12px] font-extrabold tracking-[1.5px] text-[#798c7b] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=rainbow]_&]:text-[#5d4166] [[data-theme=block]_&]:text-[#273c2c] [[data-theme=strategy]_&]:text-[#473b30] [[data-theme=shure]_&]:text-[#e7eedf] min-[641px]:col-start-2 min-[641px]:block">
      A LITTLE GAME FOR YOUR BIG BRAIN
    </h1>}
    <div className={leaderboard ? "flex min-w-0 max-w-full items-center" : "flex min-w-0 max-w-full flex-wrap items-center justify-end gap-2 justify-self-end min-[641px]:col-start-3"}>
      {!leaderboard && <a href={`${process.env.NEXT_PUBLIC_BASE_PATH}/leaderboard/`} onClick={onLeaderboardClick} className="flex h-[42px] items-center justify-center gap-2 rounded-full border-2 border-[#dce5d9] px-3 text-center text-[#64866d] motion-safe:transition-colors hover:bg-[#dfe8dc] [[data-theme=dark]_&]:border-[#69716d] [[data-theme=dark]_&]:bg-[#414449] [[data-theme=dark]_&]:text-[#d3dad4] [[data-theme=block]_&]:rounded-none [[data-theme=block]_&]:border-[#765c38] [[data-theme=block]_&]:bg-[#f4ebcf] [[data-theme=strategy]_&]:border-[#79634a] [[data-theme=strategy]_&]:bg-[#eee1cb] [[data-theme=shure]_&]:border-[#91bf6c] [[data-theme=shure]_&]:bg-[#eaf2e6] [[data-theme=shure]_&]:text-[#263329] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#d2925f]">
        <svg aria-hidden="true" className="size-[19px] shrink-0" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 4h10v4c0 3.3-2.2 5.5-5 5.5S7 11.3 7 8V4Z" stroke="#d78c59" />
          <path d="M7 6H4v1.5c0 2.2 1.4 3.5 3.5 3.5M17 6h3v1.5c0 2.2-1.4 3.5-3.5 3.5M12 13.5V19m-4 2h8m-7-2h6" stroke="#64866d" />
        </svg>
        LEADERBOARD
      </a>}
      <Account key="account" leaderboardProfile={accountProfile} />
    </div>
  </header>;
}
