const shapes = {
  download: <path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4" />,
  book: <path d="M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14" />,
  notes: <path d="M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v18M11 8h5M11 12h5" />,
  video: (
    <>
      <rect x="2.5" y="4" width="19" height="16" rx="3" />
      <path d="m10 8 6 4-6 4z" />
    </>
  ),
  papers: <path d="M8 3h9l3 3v13H8zM17 3v4h3M4 7v14h12M11 11h6M11 15h5" />,
  calc: (
    <>
      <rect x="5" y="2.5" width="14" height="19" rx="2" />
      <path d="M8.5 7h7m-7 5h1m5 0h1m-7 4.5h1m5 0h1" />
    </>
  ),
  bag: <path d="M4 8h16l1 13H3zM8 9V7a4 4 0 0 1 8 0v2" />,
  chart: <path d="M3 20h18M6 17v-5m6 5V6m6 11V9" />,
  bars: <path d="M3.5 19.5h17M5 17l5-6 3 2 6-8M15 5h4v4" />,
  cap: <path d="m2 9 10-5 10 5-10 5zM6 12v4q6 5 12 0v-4M21 10v6" />,
  layers: <path d="m2 8 10-5 10 5-10 5zM3 12l9 4 9-4M3 16l9 5 9-5" />,
  search: (
    <>
      <circle cx="10" cy="10" r="6" />
      <path d="m15 15 5 5" />
    </>
  ),
}

export type GlyphName = keyof typeof shapes

/** Small pictograms sharing one stroke weight and view box. */
export function Glyph({ name }: { name: GlyphName }) {
  return (
    <svg
      className="glyph"
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {shapes[name] ?? shapes.book}
    </svg>
  )
}
