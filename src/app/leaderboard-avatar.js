import { AVATARS, DEFAULT_AVATAR } from "../../worker/avatars.mjs";

function Face({ ink, x = 32, y = 35 }) {
  return <g stroke={ink}>
    <circle cx={x - 6} cy={y} r="1.8" fill={ink} stroke="none" />
    <circle cx={x + 6} cy={y} r="1.8" fill={ink} stroke="none" />
    <path d={`M${x - 4} ${y + 6}q4 4 8 0`} fill="none" strokeWidth="2" />
  </g>;
}

function Portrait({ id, ink, accent }) {
  switch (id) {
    case "sprout":
      return <>
        <path d="M32 29V17m0 7c-12 0-15-6-15-11 10-1 15 3 15 11Zm0-4c0-9 5-13 13-13 0 9-5 13-13 13Z" fill={accent} />
        <rect x="17" y="27" width="30" height="27" rx="12" fill="#fffdf3" />
        <Face ink={ink} y={38} />
      </>;
    case "sunbeam":
      return <>
        <path d="M32 7v5m0 40v5M7 32h5m40 0h5M14 14l4 4m28 28 4 4M14 50l4-4m28-28 4-4" stroke={accent} strokeWidth="3" />
        <circle cx="32" cy="32" r="17" fill={accent} />
        <Face ink={ink} y={30} />
      </>;
    case "daisy":
      return <>
        {[0, 60, 120, 180, 240, 300].map((angle) => <ellipse key={angle} cx="32" cy="17" rx="8" ry="11" transform={`rotate(${angle} 32 32)`} fill="#fffdf3" />)}
        <circle cx="32" cy="32" r="13" fill={accent} />
        <Face ink={ink} y={30} />
      </>;
    case "moon":
      return <>
        <path d="M43 10a23 23 0 1 0 11 35C34 49 23 25 43 10Z" fill={accent} />
        <path d="m47 17 2 4 4 1-4 2-2 4-1-4-4-2 4-1Z" fill={ink} stroke="none" />
        <Face ink="#292e41" x={25} y={35} />
      </>;
    case "owl":
      return <>
        <path d="m14 14 12 7h12l12-7-3 15c12 29-42 33-31 0Z" fill={accent} />
        <circle cx="24" cy="33" r="10" fill={ink} />
        <circle cx="40" cy="33" r="10" fill={ink} />
        <circle cx="24" cy="33" r="3" fill="#303448" stroke="none" />
        <circle cx="40" cy="33" r="3" fill="#303448" stroke="none" />
        <path d="m29 40 3 5 3-5" fill="#efbb57" stroke="none" />
        <path d="m25 50 3 3m8-3 3 3" />
      </>;
    case "comet":
      return <>
        <path d="m30 29 18-17m-11 23 17-17M23 26l14-14" stroke={accent} strokeWidth="4" />
        <circle cx="27" cy="39" r="16" fill={accent} />
        <path d="m49 39 2 4 5 1-5 2-2 4-1-4-4-2 4-1Z" fill={ink} stroke="none" />
        <Face ink="#243744" x={27} y={37} />
      </>;
    case "rainbow":
      return <>
        <path d="M10 36a22 22 0 0 1 44 0" stroke="#ed9eae" strokeWidth="7" />
        <path d="M17 36a15 15 0 0 1 30 0" stroke="#efcf7e" strokeWidth="7" />
        <path d="M24 36a8 8 0 0 1 16 0" stroke="#9dcec2" strokeWidth="7" />
        <rect x="13" y="34" width="38" height="19" rx="9" fill="#fffcf6" />
        <Face ink={ink} y={41} />
      </>;
    case "cloud":
      return <>
        <path d="M17 48a12 12 0 1 1-1-24 15 15 0 0 1 29-1 12 12 0 1 1 2 25Z" fill="#fffcf6" />
        <path d="m21 53-2 4m14-4-2 5m14-5-2 4" stroke={accent} strokeWidth="3" />
        <Face ink={ink} y={34} />
      </>;
    case "butterfly":
      return <>
        <path d="M30 33C3-7-2 40 23 41 2 58 31 64 32 43c1 21 30 15 9-2C66 40 61-7 34 33" fill={accent} />
        <path d="M13 25q4-6 10 5m18 0q6-11 10-5M20 48l4-2m16 0 4 2" stroke="#f8c1ce" strokeWidth="4" />
        <path d="m29 24-4-7m10 7 4-7" />
        <rect x="25" y="27" width="14" height="25" rx="7" fill="#ffedf3" />
        <Face ink={ink} y={36} />
      </>;
    case "grass":
      return <g strokeLinejoin="miter">
        <path d="M12 19h40v34H12Z" fill="#b68e64" />
        <path d="M12 17h40v13H42v-5H22v8H12Z" fill={accent} />
        <path d="M18 42h5v5h-5m23-5h5v5h-5" fill="#cdac7e" stroke="none" />
        <Face ink={ink} y={37} />
      </g>;
    case "gem":
      return <g strokeLinejoin="miter">
        <path d="m20 12 24 0 11 16-23 27L9 28Z" fill={accent} />
        <path d="m20 12 6 16 6-16 7 16 5-16M9 28h46M26 28l6 27 7-27" stroke="#e1fff0" strokeWidth="1.5" />
        <Face ink={ink} y={32} />
      </g>;
    case "robot":
      return <g strokeLinejoin="miter">
        <path d="M32 19V9m-4 0h8M9 30h5m36 0h5" strokeWidth="3" />
        <rect x="14" y="19" width="36" height="33" rx="3" fill={accent} />
        <path d="M21 28h6v6h-6Zm16 0h6v6h-6Z" fill="#f3f5d6" />
        <path d="M23 44h18m-12-3v6m6-6v6" strokeWidth="2" />
      </g>;
    case "knight":
      return <>
        <path d="M32 8c14 0 20 9 20 22v20l-20 8-20-8V30C12 17 18 8 32 8Z" fill={accent} />
        <path d="M16 28h32v18H16Z" fill="#f7edd6" />
        <path d="M32 9v14m-13-5 5 3m21-3-5 3" strokeWidth="3" />
        <Face ink={ink} y={34} />
      </>;
    case "archer":
      return <>
        <path d="M10 52c0-22 8-35 22-44 14 9 22 22 22 44Z" fill={accent} />
        <path d="M19 48V32c0-17 26-17 26 0v16Z" fill="#f5e5c4" />
        <path d="m13 24 18-9 19 9-18 2Z" fill={accent} />
        <path d="m44 19 7-9m-4 5 7-2" stroke="#b37b57" strokeWidth="3" />
        <Face ink={ink} y={35} />
      </>;
    case "crown":
      return <>
        <circle cx="32" cy="38" r="18" fill="#fff4d8" />
        <path d="m12 16 11 7 9-13 9 13 11-7-5 17H17Z" fill={accent} />
        <path d="M19 29h26" stroke="#fff0b6" strokeWidth="2" />
        <Face ink={ink} y={38} />
      </>;
    case "microphone":
      return <>
        <rect x="22" y="9" width="20" height="33" rx="10" fill={accent} />
        <path d="M16 30v5a16 16 0 0 0 32 0v-5M32 51v6m-9 0h18" stroke={accent} strokeWidth="3" />
        <path d="M26 16h12m-12 5h12" stroke="#233d26" strokeWidth="2" />
        <Face ink="#233d26" y={29} />
      </>;
    case "headphones":
      return <>
        <circle cx="32" cy="36" r="17" fill={ink} />
        <path d="M12 36v-7a20 20 0 0 1 40 0v7" stroke={accent} strokeWidth="5" />
        <rect x="8" y="30" width="9" height="16" rx="4" fill={accent} />
        <rect x="47" y="30" width="9" height="16" rx="4" fill={accent} />
        <Face ink="#233d26" y={34} />
      </>;
    case "equalizer":
      return <>
        <rect x="12" y="12" width="40" height="43" rx="10" fill="#304e36" stroke={accent} />
        <path d="M21 32v-8m7 8V18m8 14V22m7 10v-5" stroke={accent} strokeWidth="4" />
        <Face ink={accent} y={41} />
      </>;
  }
}

export default function LeaderboardAvatar({ avatar = DEFAULT_AVATAR, className = "size-12" }) {
  const design = AVATARS.find(({ id }) => id === avatar) ?? AVATARS[0];
  return <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} fill="none" stroke={design.ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="32" cy="32" r="31" fill={design.background} stroke="none" />
    <Portrait {...design} />
  </svg>;
}

export function AvatarPicker({ value, onChange, disabled }) {
  const selected = AVATARS.find(({ id }) => id === value);
  return <fieldset disabled={disabled} className="mt-5 min-w-0">
    <legend className="text-sm font-bold">Choose your avatar</legend>
    <p className="mt-1 text-xs">A little character. A lot of you.</p>
    <div className="mt-3 grid grid-cols-3 gap-2">
      {AVATARS.map(({ id, name, theme }) => <label key={id} title={`${name} (${theme})`} className="relative min-w-0 cursor-pointer">
        <input type="radio" name="profile-avatar" value={id} checked={value === id} onChange={() => onChange(id)} aria-label={`${name} (${theme})`} className="peer sr-only" />
        <span className="flex min-h-14 items-center justify-center rounded-xl border-2 border-transparent bg-[#edf1e9] p-1 motion-safe:transition-[border-color,background-color,transform] hover:border-[#a8bbaa] peer-checked:border-[#3d6249] peer-checked:bg-[#e1ebda] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#d2925f] peer-disabled:cursor-wait peer-disabled:opacity-60 [[data-theme=dark]_&]:bg-[#414449] [[data-theme=dark]_&]:peer-checked:border-[#b7ddc1] [[data-theme=dark]_&]:peer-checked:bg-[#4b5c4d] [[data-theme=block]_&]:rounded-none [[data-theme=shure]_&]:peer-checked:border-[#4b742a]">
          <LeaderboardAvatar avatar={id} />
        </span>
        <span aria-hidden="true" className="absolute -top-1 -right-1 hidden size-4 items-center justify-center rounded-full bg-[#3d6249] text-white peer-checked:flex"><svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2"><path d="m3 8 3 3 7-7" /></svg></span>
      </label>)}
    </div>
    <p className="mt-2 text-xs">{selected ? <><strong>{selected.name}</strong> / {selected.theme}</> : "No avatar chosen yet."}</p>
  </fieldset>;
}
