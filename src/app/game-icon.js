"use client";

const MODE_TILES = {
  standard: ["#789a7d", "#d8ae6d", "#aeb8ac", "#789a7d"],
  hard: ["#c2835e", "#d8ae6d", "#aeb8ac", "#a95336"],
  "one-shot": ["#7d9bb8", "#d8ae6d", "#aeb8ac", "#426383"],
};

export default function Icon({ name, size = 20 }) {
  const tiles = MODE_TILES[name];
  const paths = {
    spark: <><path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z" /><path d="M19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15Z" /></>,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
    arrow: <><path d="M5 12h14M14 7l5 5-5 5" /></>,
    delete: <><path d="M9 5H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9L2 12l7-7Z" /><path d="m12 9 5 6m0-6-5 6" /></>,
    hard: <path d="M17.5 21c-1.9 0-3.1-1.2-3.1-2.8 0-1.3.8-2.4 1.8-3.2-.1 1 .3 1.7.9 2 .8-1 .9-2 .6-3 1.7 1.2 2.9 2.6 2.9 4.2 0 1.6-1.1 2.8-3.1 2.8Z" fill="#fffdf3" stroke="none" />,
    "one-shot": <path d="m16 16.5 2-1.5v5m-2 0h4" stroke="#fffdf3" strokeWidth="1.6" />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {tiles && <g stroke="none">
      <rect x="2" y="2" width="9" height="9" rx="1" fill={tiles[0]} />
      <rect x="13" y="2" width="9" height="9" rx="1" fill={tiles[1]} />
      <rect x="2" y="13" width="9" height="9" rx="1" fill={tiles[2]} />
      <rect x="13" y="13" width="9" height="9" rx="1" fill={tiles[3]} />
    </g>}
    {paths[name]}
  </svg>;
}
