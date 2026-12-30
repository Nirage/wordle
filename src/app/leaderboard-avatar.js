import { AVATARS, DEFAULT_AVATAR } from "../../worker/avatars.js";

function Face({ ink, x = 32, y = 35, grin = false }) {
  return <g stroke={ink}>
    <path d={`m${x - 9} ${y - 5} 6 1m6 0 6-2`} strokeWidth="1.7" />
    <ellipse cx={x - 6} cy={y} rx="2.2" ry="2.8" fill={ink} stroke="none" />
    <ellipse cx={x + 6} cy={y} rx="2.2" ry="2.8" fill={ink} stroke="none" />
    <g fill="#fffdf3" stroke="none">
      <circle cx={x - 6.5} cy={y - 1} r=".8" />
      <circle cx={x + 5.5} cy={y - 1} r=".8" />
    </g>
    {grin ? <>
      <path d={`M${x - 5} ${y + 6}h10q-1 7-5 7t-5-7Z`} fill={ink} strokeWidth="1" />
      <path d={`M${x - 3} ${y + 7}h6`} stroke="#fffdf3" strokeWidth="2" />
    </> : <path d={`M${x - 4} ${y + 7}q5 3 9-2`} fill="none" strokeWidth="1.8" />}
  </g>;
}

function Portrait({ id, ink, accent }) {
  switch (id) {
    case "sprout":
      return <>
        <path d="m17 53 5-12h20l5 12-15 5Z" fill={accent} />
        <path d="m33 46 12 6-2 5-13-7" fill="#d78c59" />
        <path d="M32 25V12m0 11C18 23 14 15 15 10c12-1 18 5 17 13Zm0-4c0-9 7-13 16-11-1 9-7 14-16 11Z" fill={accent} />
        <path d="m20 14 10 7m5-5 8-5" stroke="#fffdf3" strokeOpacity=".65" strokeWidth="1.2" />
        <path d="M17 29q0-9 15-9t15 9v9q0 14-15 15T17 38Z" fill="#fff1d2" />
        <path d="M40 23q7 3 7 11v4q0 12-13 15l4-8Z" fill={accent} fillOpacity=".35" stroke="none" />
        <path d="M16 28q16-10 32 0l-2 5q-14-6-28 0Z" fill={accent} />
        <path d="m21 26 5-1m4-1h5" stroke="#fffdf3" strokeWidth="2" />
        <Face ink={ink} y={37} />
        <path d="m22 49 9 3 10-4" stroke="#d78c59" strokeWidth="4" />
      </>;
    case "sunbeam":
      return <>
        <path d="m32 6 4 10 9-7-1 12 12-1-7 10 9 5-11 5 4 10-12-2-7 10-5-10-12 3 3-12-12-5 11-6-7-10 12 1-1-11 9 7Z" fill={accent} strokeWidth="1.5" />
        <circle cx="32" cy="32" r="18" fill="#f8cb64" />
        <path d="M43 18a18 18 0 0 1-22 28 18 18 0 0 0 22-28Z" fill="#d78c42" stroke="none" />
        <path d="M21 21q4-4 9-4" stroke="#fff2b5" strokeWidth="3" />
        <path d="m15 27 6-2h10l2 3 2-3h10l4 2-3 10H36l-3-7-3 7H20Z" fill="#343a48" />
        <path d="m22 28 4 5m12-5 4 5" stroke="#fff2b5" strokeWidth="2" />
        <path d="M26 42q7 5 13-2" strokeWidth="2.2" />
        <path d="m29 54 3 4 3-4" fill="#fff2b5" stroke="none" />
      </>;
    case "daisy":
      return <>
        <path d="M32 56V42M30 54Q11 55 12 43q12-3 18 11Zm4-3q4-15 18-12-1 13-18 12Z" fill="#81ab7f" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => <g key={angle} transform={`rotate(${angle} 32 29)`}>
          <path d="M27 21Q19 6 30 7q12 0 7 14Z" fill="#fffdf3" strokeWidth="1.3" />
          <path d="m31 11 1 8" stroke="#c5d5c1" strokeWidth="1.2" />
        </g>)}
        <circle cx="32" cy="29" r="13" fill={accent} />
        <path d="M39 18a13 13 0 0 1-13 23 13 13 0 0 0 13-23Z" fill="#d5a348" stroke="none" />
        <path d="m23 21 3-1" stroke="#fff7cd" strokeWidth="2.5" />
        <Face ink={ink} y={27} />
        <path d="m26 45 7 4 8-5-1 9-8-2-6 3Z" fill="#c17d68" />
      </>;
    case "moon":
      return <>
        <path d="M41 9a23 23 0 1 0 13 36C33 50 22 26 41 9Z" fill={accent} />
        <path d="M23 13A23 23 0 0 0 45 52" stroke="#fff3d4" strokeWidth="2.5" />
        <g fill="#727cae" fillOpacity=".6" stroke="none">
          <circle cx="18" cy="26" r="3.5" />
          <circle cx="21" cy="44" r="4" />
          <circle cx="35" cy="49" r="2" />
        </g>
        <path d="m45 13 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#f5d477" stroke="none" />
        <path d="m51 33 1.5 3 3.5 1-3.5 1-1.5 3-1-3-3-1 3-1Z" fill={ink} stroke="none" />
        <Face ink="#292e41" x={25} y={33} />
        <path d="m13 38 3-1" stroke="#e1dfff" strokeWidth="2" />
      </>;
    case "owl":
      return <>
        <path d="m13 12 14 8h10l14-8-4 18 4 17-11 9H24l-11-9 4-17Z" fill={accent} />
        <path d="m14 32 10 10-4 10-7-5Zm36 0L40 42l4 10 7-5Z" fill="#706596" />
        <path d="m17 22 15 7 15-7-2 17-13 8-13-8Z" fill={ink} />
        <path d="m18 27 12 4-3 9-8-4Zm28 0-12 4 3 9 8-4Z" fill="#d8ac50" />
        <g fill="#303448" stroke="none">
          <ellipse cx="24" cy="33" rx="3" ry="4" />
          <ellipse cx="40" cy="33" rx="3" ry="4" />
        </g>
        <path d="m23 31 1 1m15-1 1 1" stroke="#fffdf3" strokeWidth="1.5" />
        <path d="m29 39 3 6 3-6Z" fill="#e2ad4b" />
        <path d="m25 47 3 3 4-3 4 3 3-3m-14 8v3m5-3v3m7-3v3m5-3v3" strokeWidth="1.5" />
      </>;
    case "comet":
      return <>
        <path d="M15 30 39 8l-3 14L54 11l-9 24 11-4-14 18Z" fill="#eaa766" strokeWidth="1.5" />
        <path d="m23 31 17-15-7 18 15-10-9 19" fill="#ffe2a0" stroke="none" />
        <circle cx="27" cy="39" r="16" fill={accent} />
        <path d="M37 27a16 16 0 0 1-20 24 16 16 0 0 0 20-24Z" fill="#468eaa" stroke="none" />
        <path d="m15 35 4-5 19 2 3 5-4 7-19-2Z" fill="#243744" />
        <path d="m20 35 4 4m4-4 5 1" stroke="#d1ffff" strokeWidth="2.5" />
        <path d="m25 47 6 1 3-2" stroke="#243744" strokeWidth="2" />
        <path d="m11 25 5-4m33 22 2 3 4 1-4 1-2 4-1-4-3-1 3-1Z" stroke={ink} />
        <path d="m17 47 2 2" stroke="#e3ffff" strokeWidth="2" />
      </>;
    case "rainbow":
      return <>
        <path d="M10 33a22 22 0 0 1 44 0" stroke="#d9789c" strokeWidth="5" />
        <path d="M15 33a17 17 0 0 1 34 0" stroke="#efbf63" strokeWidth="5" />
        <path d="M20 33a12 12 0 0 1 24 0" stroke="#72bdb3" strokeWidth="5" />
        <path d="M13 55v-8l9-8h20l9 8v8Z" fill={accent} />
        <path d="m15 48 10-4 7 10 7-10 10 4" fill="#9d86bd" />
        <rect x="17" y="24" width="30" height="27" rx="11" fill="#fffcf6" />
        <path d="M22 30h20l2 4-3 9H23l-3-9Z" fill="#65507e" />
        <path d="m25 33 5 5m3-5 5 5" stroke="#d5e8ff" strokeWidth="2.5" />
        <path d="M27 47h10m-5 4v5" strokeWidth="1.5" />
        <path d="m9 39 2 3 3 1-3 1-2 3-1-3-3-1 3-1Zm43-21 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="#efbf63" stroke="none" />
      </>;
    case "cloud":
      return <>
        <path d="m32 43-7 10h8l-2 8 13-13h-9l5-8" fill="#f0c75d" />
        <path d="M17 46a12 12 0 1 1-1-24 15 15 0 0 1 29-1 12 12 0 1 1 2 25Z" fill="#fffcf6" />
        <path d="M49 23q10 6 5 16-3 7-13 7H17q-7 0-10-6 12 2 17-3 14 7 25-14Z" fill={accent} stroke="none" />
        <path d="M20 24q1-8 9-9" stroke="#fff" strokeWidth="3" />
        <Face ink={ink} y={31} />
        <path d="m14 50-2 5m9-6-2 5m27-4-2 5" stroke="#8c9fd0" strokeWidth="2.5" />
        <path d="m48 12 2 5 5 1-5 2-2 5-1-5-5-2 5-1Z" fill="#f0c75d" stroke="none" />
      </>;
    case "butterfly":
      return <>
        <path d="M29 30 12 11 7 18l3 20 13 3-10 5 4 10 13-9h4l13 9 4-10-10-5 13-3 3-20-5-7-17 19Z" fill={accent} />
        <path d="m12 16 15 17-12 2Zm40 0L37 33l12 2ZM20 45l8-5-3 9Zm24 0-8-5 3 9Z" fill="#efafbd" />
        <path d="m12 16 3 19 12-2m25-17-3 19-12-2M17 50l8-1m22 1-8-1" stroke="#fff0d6" strokeWidth="1.3" />
        <g fill="#fff0d6" stroke="none">
          <circle cx="14" cy="24" r="2" /><circle cx="50" cy="24" r="2" />
          <circle cx="20" cy="49" r="1.5" /><circle cx="44" cy="49" r="1.5" />
        </g>
        <path d="m29 25-5-8m11 8 5-8" strokeWidth="2" />
        <path d="m26 31 6-8 6 8-3 17-3 6-3-6Z" fill={ink} />
        <path d="m28 31 3 2m5-2-3 2m-3 7h4m-3 5h2" stroke="#fff0d6" strokeWidth="2" />
      </>;
    case "grass":
      return <g strokeLinejoin="miter">
        <path d="m10 23 22-12 22 12v26L32 59 10 49Z" fill="#b68e64" />
        <path d="m32 34 22-11v26L32 59Z" fill="#856b4b" />
        <path d="m10 23 22-12 22 12-22 11Z" fill={accent} />
        <path d="m10 23 22 11 22-11v10l-6 3v-6l-7 4v8l-9 4v-6l-8-4v-6l-7-4v8l-7-4Z" fill="#628b41" />
        <path d="m18 23 14-7 7 4-14 7Z" fill="#b5d981" stroke="none" />
        <path d="m17 38 5 2v6l-5-2Zm8 4 5 2v6l-5-2Z" fill="#253e30" stroke="none" />
        <path d="m18 39 2 1m6 3 2 1" stroke="#ebffd5" strokeWidth="1.2" />
        <path d="m20 49 7 3m11-7 5-2v5l-5 2m8-13 4-2v4l-4 2" stroke="#dac097" strokeWidth="1.5" />
        <path d="M28 15V8h4v5m4 0V6h4v6" stroke="#628b41" strokeWidth="2" />
      </g>;
    case "gem":
      return <g strokeLinejoin="miter">
        <path d="m20 12 24 0 11 16-23 28L9 28Z" fill={accent} />
        <path d="m20 12 6 16-17 0Zm12 0 7 16H26Z" fill="#cefff0" />
        <path d="m44 12 11 16H39ZM39 28l-7 28 23-28Z" fill="#398f9e" />
        <path d="m9 28 23 28-6-28Z" fill="#5aada1" />
        <path d="m20 12 6 16 6-16 7 16 5-16M9 28h46M26 28l6 28 7-28" stroke="#e1fff0" strokeWidth="1.2" />
        <path d="m20 33 8 2m8 0 8-2" stroke={ink} strokeWidth="3" />
        <path d="M28 43q4 3 8-1" stroke={ink} strokeWidth="2" />
        <path d="m14 17 5 6m26 18 3-4" stroke="#fff" strokeWidth="2.5" />
        <path d="m12 44 1 4 4 1-4 1-1 4-1-4-4-1 4-1Zm37-36 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z" fill="#fffdf3" strokeWidth="1" />
      </g>;
    case "robot":
      return <g strokeLinejoin="miter">
        <path d="M32 18V11m-5 0h10" strokeWidth="2.5" />
        <rect x="29" y="6" width="6" height="5" fill="#e3ae63" />
        <path d="M17 46h30l5 11H12Z" fill={accent} />
        <path d="M11 27h5v14h-5Zm37 0h5v14h-5Z" fill="#818f63" />
        <path d="m16 19 6-4h22l5 5v25l-5 5H21l-5-5Z" fill={accent} />
        <path d="m44 15 5 5v25l-5 5h-8l8-7Z" fill="#7c9056" stroke="none" />
        <path d="M22 24h21v14H22Z" fill="#304637" />
        <path d="M25 28h4v5h-4Zm11 0h4v5h-4Z" fill="#ddf2a4" stroke="none" />
        <path d="m25 25 4 4m-5 13h8m5 0h3m-15 11h5m5 0h4" stroke="#f2f4d0" strokeWidth="2" />
        <path d="M19 21h2m21 24h2" stroke={ink} strokeWidth="2" />
        <rect x="29" y="49" width="6" height="7" fill="#e3ae63" />
      </g>;
    case "knight":
      return <>
        <path d="M27 17Q21 5 36 6q12 0 11 9-7-7-15 4Z" fill="#b96959" />
        <path d="m10 54 5-12 17-5 17 5 5 12-22 5Z" fill="#7d918c" />
        <path d="m13 49 10 3 3 6m25-9-10 3-3 6" stroke="#d9e3da" strokeWidth="2" />
        <path d="M16 28q0-16 16-16t16 16v19l-16 9-16-9Z" fill={accent} />
        <path d="M32 13v42l16-8V28q0-13-16-15Z" fill="#7f9692" stroke="none" />
        <path d="m18 29 14 4 14-4v10l-14 5-14-5Z" fill="#293d40" />
        <path d="m22 32 7 2m6 0 7-2" stroke="#f6d884" strokeWidth="2" />
        <path d="m18 41 14 5 14-5m-14-8v22m-9-8 3 1m12-1-3 1" stroke="#e8ece1" strokeWidth="1.5" />
        <path d="M22 23q1-4 5-5" stroke="#f5f6e8" strokeWidth="2" />
        <circle cx="18" cy="37" r="1.5" fill="#e1ba64" />
        <circle cx="46" cy="37" r="1.5" fill="#e1ba64" />
      </>;
    case "archer":
      return <>
        <path d="m14 50 5-23L32 8l14 19 5 23-19 9Z" fill={accent} />
        <path d="m32 10 14 17 5 23-19 9 9-20Z" fill="#5f7c4c" stroke="none" />
        <path d="M20 39V30q0-13 12-14 12 1 12 14v9L32 50Z" fill="#f3d9ac" />
        <path d="m20 28 12-13 12 13-12-5Z" fill="#6a6b42" />
        <path d="m16 27 16-17 16 17-16-7Z" fill={accent} />
        <Face ink={ink} y={32} />
        <path d="m13 48 13-6 6 7 6-7 13 6-19 11Z" fill="#6f8e53" />
        <path d="m21 47 20 8" stroke="#a6774d" strokeWidth="5" />
        <path d="m47 24 6-13m-4 8-1-8m3 4 6-3" stroke="#ba8958" strokeWidth="2" />
        <path d="m48 19 4-10 5 1-6 9Z" fill="#cfad77" />
        <path d="m29 47 3-3 3 3-3 4Z" fill="#eac967" />
      </>;
    case "crown":
      return <>
        <path d="m12 55 6-11h28l6 11-20 5Z" fill="#9b6974" />
        <path d="m18 46 14 8 14-8-4-3H22Z" fill="#fff1d3" />
        <path d="M17 27q1-13 15-13t15 13v12q-1 14-15 14T17 39Z" fill="#f5d7ab" />
        <path d="m18 27 7-5 11 3 8-3 3 6v-8H18Z" fill="#8a603e" />
        <path d="m12 15 11 7 9-14 9 14 11-7-5 17H17Z" fill={accent} />
        <path d="m32 9 4 16h12l-1 7H32Z" fill="#bf8739" stroke="none" />
        <path d="M18 28h28" stroke="#fff0b6" strokeWidth="2" />
        <path d="m32 17 4 5-4 5-4-5Z" fill="#6ba6a2" />
        <circle cx="21" cy="25" r="1.5" fill="#a96c79" stroke="none" />
        <circle cx="43" cy="25" r="1.5" fill="#a96c79" stroke="none" />
        <Face ink={ink} y={36} grin />
        <path d="m29 54 3-3 3 3-3 4Z" fill={accent} />
      </>;
    case "microphone":
      return <>
        <path d="M16 29v6a16 16 0 0 0 32 0v-6M32 51v6m-10 0h20" stroke={accent} strokeWidth="3" />
        <rect x="21" y="9" width="22" height="34" rx="11" fill="#b8cdb2" stroke="#233d26" />
        <path d="M34 10q9 1 9 10v12q0 9-11 11l4-8Z" fill="#6d8e6e" stroke="none" />
        <path d="M23 17h18m-19 5h20m-20 5h20m-19 5h18M28 11v20m8-20v20" stroke="#233d26" strokeWidth="1.3" />
        <path d="M21 31h22v4q0 10-11 10T21 35Z" fill={accent} stroke="#233d26" />
        <path d="m27 36 3 2m7-2-3 2" stroke="#233d26" strokeWidth="2" />
        <path d="m10 21-4-2m5 8H6m47-6 4-2m-4 8h5" stroke={accent} strokeWidth="2" />
        <circle cx="16" cy="33" r="2" fill="#e3efda" stroke="#233d26" />
        <circle cx="48" cy="33" r="2" fill="#e3efda" stroke="#233d26" />
        <path d="M29 53h6" stroke="#e3efda" strokeWidth="1.5" />
      </>;
    case "headphones":
      return <>
        <path d="M13 34v-6a19 19 0 0 1 38 0v6" stroke={accent} strokeWidth="5" />
        <path d="m16 29 2-15 12 10h5l11-10 2 15v14L32 55 16 43Z" fill="#425c49" />
        <path d="m19 21 2 10 6-5Zm26 0-2 10-6-5Z" fill={accent} stroke="none" />
        <path d="m18 33 14-5 14 5-3 12-11 7-11-7Z" fill="#172b22" stroke={accent} />
        <path d="m23 35 6 3m12-3-6 3" stroke={accent} strokeWidth="3" />
        <path d="m29 44 3 2 3-2m-3 2v3" stroke="#e3efda" strokeWidth="1.8" />
        <rect x="9" y="29" width="8" height="17" rx="3" fill={accent} stroke="#233d26" />
        <rect x="47" y="29" width="8" height="17" rx="3" fill={accent} stroke="#233d26" />
        <path d="M12 33v8m39-8v8" stroke="#e3efda" strokeWidth="1.5" />
        <path d="m49 46-5 7h-8" stroke={accent} strokeWidth="2" />
        <rect x="32" y="51" width="7" height="4" rx="2" fill={accent} stroke="none" />
      </>;
    case "equalizer":
      return <>
        <path d="m14 16 7-7h27l5 6v34l-7 7H18l-7-7V20Z" fill="#304e36" stroke={accent} />
        <path d="m46 10 7 5v34l-7 7V10Z" fill="#14291d" stroke="none" />
        <rect x="17" y="16" width="29" height="22" rx="3" fill="#12241b" stroke="#7ea966" strokeWidth="1" />
        <path d="M22 32v-8m6 8V21m7 11V19m6 13v-6" stroke={accent} strokeWidth="3" />
        <path d="M20 28h23" stroke="#12241b" strokeWidth="1.5" />
        <circle cx="24" cy="46" r="5" fill="#172b22" stroke={accent} />
        <circle cx="24" cy="46" r="2" fill={accent} stroke="none" />
        <path d="M35 43h8m-8 5h4" stroke={accent} strokeWidth="2" />
        <circle cx="43" cy="49" r="1.5" fill="#f2d578" stroke="none" />
        <path d="m6 27 1 4-1 5m51-13 2 8-2 10" stroke={accent} strokeWidth="1.5" />
        <path d="M20 12h8" stroke="#e3efda" strokeWidth="1.5" />
      </>;
  }
}

export default function LeaderboardAvatar({ avatar = DEFAULT_AVATAR, className = "size-12" }) {
  const design = AVATARS.find(({ id }) => id === avatar) ?? AVATARS[0];
  return <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} fill="none" stroke={design.ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="32" cy="32" r="31" fill={design.background} stroke="none" />
    <circle cx="32" cy="32" r="28" stroke={design.accent} strokeOpacity=".35" strokeWidth="1" />
    <path d="M13 17A24 24 0 0 1 29 8m7 48a24 24 0 0 0 15-9" stroke={design.ink} strokeOpacity=".2" strokeWidth="2" />
    <Portrait {...design} />
  </svg>;
}

export function AvatarPicker({ value, onChange, disabled }) {
  const selected = AVATARS.find(({ id }) => id === value);
  return <fieldset disabled={disabled} className="mt-5 min-w-0">
    <legend className="text-sm font-bold">Choose your avatar</legend>
    <p className="mt-1 text-xs">Pick your player badge. Make it yours.</p>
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
