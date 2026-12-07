// Stroke glyphs (24 grid, lucide-like) sized in composition pixels. The colour is the current text colour.
import React from "react";

export const GLYPHS = {
  office: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  overview: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  flows: "M4 8h15l-3.5-3.5M20 16H5l3.5 3.5",
  contacts: "M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c1.8.8 3 2.9 3 5.7",
  resp: "M5 21V4h12l-2.5 4L17 12H5",
  inbox: "M3 13h5l1.5 3h5l1.5-3h5M5.5 5h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z",
  brain:
    "M12 5.5A3 3 0 0 0 6.6 4.8 3 3 0 0 0 4.5 9.5a3.2 3.2 0 0 0 .6 5.5A3 3 0 0 0 9 19.6a3 3 0 0 0 3 .9zM12 5.5a3 3 0 0 1 5.4-.7 3 3 0 0 1 2.1 4.7 3.2 3.2 0 0 1-.6 5.5 3 3 0 0 1-3.9 4.6 3 3 0 0 1-3 .9",
  history: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7.5V12l3 2",
  auto: "M13 3 4.5 14H11l-1 7 8.5-11H12z",
  agent: "M7 7h10v10H7zM10 10h4v4h-4zM9 3v4M15 3v4M9 17v4M15 17v4M3 9h4M3 15h4M17 9h4M17 15h4",
  search: "M11 17.5a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4-4",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  back: "m15 18-6-6 6-6",
  check: "m5 12.5 4.5 4.5L19 7.5",
  arrow: "M5 12h14M12 5l7 7-7 7",
  chat: "M4 5h16v11H9l-5 4z",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9s1-6.3 3.5-9",
  shop: "M4 9h16l-1-5H5zM5 9v11h14V9M9 20v-6h6v6",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6",
  box: "M3 7.5 12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9",
  truck: "M2 6h12v10H2zM14 10h4l4 4v2h-8M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  heart: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  bank: "M3 9 12 4l9 5M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18",
  lock: "M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  left: "M19 12H5M11 6l-6 6 6 6",
  home: "M4 11 12 4l8 7M6 9.5V20h12V9.5",
  share: "M14 5l6 6-6 6M20 11h-9a6 6 0 0 0-6 6v1",
  video: "M3 7h12v10H3zM15 10.5l6-3.5v10l-6-3.5",
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  smile: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01",
  mic: "M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21",
  image: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01",
  gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-3-5.5-3-5.5-1S9 7 12 7c3 0 5.5 0 5.5-1S14 4 12 7",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2zM6.5 6.5h1v1h-1zM16.5 6.5h1v1h-1zM6.5 16.5h1v1h-1z",
  wallet: "M4 7h15a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM4 7l11-3v3M15.5 13.5h.01",
  copy: "M8 8h12v12H8zM4 16V4h12",
  scan: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16",
  card: "M3 6h18v12H3zM3 10h18M7 15h3",
} as const;

export type GlyphName = keyof typeof GLYPHS;

export type GlyphProps = {
  readonly name: GlyphName;
  /** The square size in composition pixels. */
  readonly size?: number;
  /** The stroke width. */
  readonly weight?: number;
  readonly color?: string;
};

export const Glyph = ({ name, size = 18, weight = 1.7, color }: GlyphProps) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color ?? "currentColor"}
    strokeWidth={weight}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={{ flex: "none", display: "block" }}
  >
    <path d={GLYPHS[name]} />
  </svg>
);
