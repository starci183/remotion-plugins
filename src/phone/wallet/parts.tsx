// Small building blocks shared by every wallet screen: the frame of a screen, the status bar, the hidden-balance dots,
// the drawn (fake) QR, the app bar, the label/value rows and the entrance easing. Plain React and inline styles, no Grammar:
// this is the customer's own phone app.
import type { CSSProperties, ReactNode } from "react";
import { Easing, interpolate } from "remotion";
import { Battery100Icon, ChevronLeftIcon, SignalIcon, WifiIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { W, WALLET_FONT, WALLET_SCREEN } from "./theme";

/**
 * How far an entrance has played, 0 to 1, for an element that starts `delay` frames after its screen appeared and
 * takes `length` frames. `t` is "frames since the screen appeared"; a large `t` (the default of every screen) means settled.
 */
export const enterOf = (t: number, delay = 0, length = 12): number =>
  interpolate(t - delay, [0, length], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

/** A rise-and-fade entrance style built from `enterOf`: slides up `distance` px while fading in. */
export const riseStyle = (t: number, delay = 0, distance = 14): CSSProperties => {
  const p = enterOf(t, delay);
  return { opacity: p, transform: `translateY(${(1 - p) * distance}px)` };
};

/** The frame of one screen: exactly 390x844, the wallet font, the page colour, clipped. */
export const Screen = ({ children, background = W.page }: { readonly children: ReactNode; readonly background?: string }) => (
  <div
    style={{
      position: "relative",
      width: WALLET_SCREEN.width,
      height: WALLET_SCREEN.height,
      overflow: "hidden",
      background,
      fontFamily: WALLET_FONT,
      color: W.ink,
      display: "flex",
      flexDirection: "column",
    }}
  >
    {children}
  </div>
);

/**
 * The phone's status bar: the clock on the left, signal, wifi and battery on the right (heroicons, no glyphs).
 * `tone` "light" draws white over a magenta or dark head, "dark" draws ink over a white head.
 */
export const StatusBar = ({ clock, tone }: { readonly clock: string; readonly tone: "light" | "dark" }) => {
  const color = tone === "light" ? "#FFFFFF" : W.ink;
  const icon: CSSProperties = { width: 17, height: 17, color };
  return (
    <div
      style={{
        height: 44,
        flex: "0 0 44px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 22px 0 28px",
        color,
        fontSize: 15,
        fontWeight: 600,
      }}
    >
      <span>{clock}</span>
      <span style={{ display: "flex", gap: 5, alignItems: "center" }}>
        <SignalIcon style={icon} />
        <WifiIcon style={icon} />
        <Battery100Icon style={{ ...icon, width: 22, height: 22 }} />
      </span>
    </div>
  );
};

/**
 * The hidden balance: `count` round dots drawn as CSS circles (no bullet characters), the way a wallet masks the number
 * until the eye is tapped.
 */
export const HiddenDots = ({ count = 6, size = 10, color = W.ink }: { readonly count?: number; readonly size?: number; readonly color?: string }) => (
  <span style={{ display: "inline-flex", gap: size * 0.55, alignItems: "center", height: size * 2 }}>
    {Array.from({ length: count }, (_, i) => (
      <span key={i} style={{ width: size, height: size, borderRadius: "50%", background: color, display: "inline-block" }} />
    ))}
  </span>
);

/** A tiny seeded random generator (mulberry32) so the drawn QR is the same on every frame and every render. */
const seeded = (seed: number) => {
  let a = seed >>> 0;
  return (): number => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/** Whether module (x, y) of an n-grid falls in one of the three corner finder squares (with their quiet border). */
const inFinder = (x: number, y: number, n: number): boolean => {
  const corner = (cx: number, cy: number) => x >= cx && x < cx + 8 && y >= cy && y < cy + 8;
  return corner(0, 0) || corner(n - 8, 0) || corner(0, n - 8);
};

/**
 * A generic drawn QR: random squares plus the three corner finder squares so it reads as "a QR" at a glance.
 * It is NOT a real code (no format, no data), so it cannot be scanned into anything. Drawn in SVG, `size` px wide.
 */
export const DrawnQr = ({ size, seed = 7, color = W.ink }: { readonly size: number; readonly seed?: number; readonly color?: string }) => {
  const n = 25;
  const rand = seeded(seed);
  const cells: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const r = rand();
      if (!inFinder(x, y, n) && r > 0.52) cells.push({ x, y });
    }
  }
  /** One finder square: a 7x7 ring with a 3x3 core. */
  const finder = (fx: number, fy: number) => (
    <g key={`${fx}-${fy}`}>
      <rect x={fx + 0.5} y={fy + 0.5} width={6} height={6} fill="none" stroke={color} strokeWidth={1} />
      <rect x={fx + 2} y={fy + 2} width={3} height={3} fill={color} />
    </g>
  );
  return (
    <svg width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges" style={{ display: "block" }}>
      {cells.map((c) => (
        <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width={1} height={1} fill={color} />
      ))}
      {finder(0, 0)}
      {finder(n - 7, 0)}
      {finder(0, n - 7)}
    </svg>
  );
};

/**
 * The app bar under the status bar: a back (or close) icon, the screen's purpose as the title, an optional right slot.
 * Never a brand name: the title says what the screen is for ("Xác nhận thanh toán", "Lịch sử giao dịch").
 */
export const AppBar = ({
  title,
  lead = "back",
  tone = "dark",
  right,
}: {
  readonly title: string;
  readonly lead?: "back" | "close" | "none";
  readonly tone?: "light" | "dark";
  readonly right?: ReactNode;
}) => {
  const color = tone === "light" ? "#FFFFFF" : W.ink;
  const icon: CSSProperties = { width: 24, height: 24, color, strokeWidth: 2 };
  return (
    <div style={{ height: 52, flex: "0 0 52px", display: "flex", alignItems: "center", padding: "0 12px", gap: 8, color }}>
      <span style={{ width: 36, display: "flex", justifyContent: "center" }}>
        {lead === "back" ? <ChevronLeftIcon style={icon} /> : lead === "close" ? <XMarkIcon style={icon} /> : null}
      </span>
      <span style={{ flex: 1, textAlign: "center", fontSize: 17, fontWeight: 600 }}>{title}</span>
      <span style={{ width: 36, display: "flex", justifyContent: "center" }}>{right}</span>
    </div>
  );
};

/** A white card with the wallet's soft corner and shadow. */
export const Card = ({ children, style }: { readonly children: ReactNode; readonly style?: CSSProperties }) => (
  <div style={{ background: W.card, borderRadius: 16, boxShadow: "0 1px 3px rgba(20, 10, 30, 0.06)", ...style }}>{children}</div>
);

/** One label/value row of a receipt or a confirm card; the value is right-aligned and may wrap. */
export const InfoRow = ({ label, value, last = false }: { readonly label: string; readonly value: ReactNode; readonly last?: boolean }) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: 16,
      padding: "13px 0",
      borderBottom: last ? "none" : `1px solid ${W.line}`,
      fontSize: 14.5,
    }}
  >
    <span style={{ color: W.muted, flex: "0 0 auto" }}>{label}</span>
    <span style={{ fontWeight: 500, textAlign: "right", color: W.ink }}>{value}</span>
  </div>
);

/** A round tinted tile holding one heroicon: quick actions, the shop avatar, history rows. */
export const IconCircle = ({
  children,
  size = 48,
  background = W.magentaSoft,
}: {
  readonly children: ReactNode;
  readonly size?: number;
  readonly background?: string;
}) => (
  <span
    style={{
      width: size,
      height: size,
      flex: `0 0 ${size}px`,
      borderRadius: "50%",
      background,
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
    }}
  >
    {children}
  </span>
);
