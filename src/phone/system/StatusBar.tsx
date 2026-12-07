// Phone status bar: the clock on the left; signal, Wi-Fi and battery on the right, all drawn with SVG (no icon font,
// no vendor glyphs). 54px tall, sits at the top of a 390px-wide screen. `dark` means a dark background behind it,
// so the content is drawn white; otherwise ink.
import React from "react";
import { SYS_FONT } from "./parts";

export type StatusBarProps = {
  /** Clock text, e.g. "08:30". */
  clock: string;
  /** True on dark backgrounds (lock screen, home, shade): draws white. Default false (ink on light app screens). */
  dark?: boolean;
  /** Battery level 0..1 (default 0.8). */
  battery?: number;
  /** Hide the clock (the lock screen shows its own big clock but phones still keep the small one; default shown). */
  hideClock?: boolean;
};

/** Four rising bars: cellular signal, all full. */
const Signal = ({ color }: { color: string }) => (
  <svg width={18} height={12} viewBox="0 0 18 12">
    {[0, 1, 2, 3].map((i) => {
      const h = 4 + i * 2.6;
      return <rect key={i} x={i * 4.7} y={12 - h} width={3.4} height={h} rx={1} fill={color} />;
    })}
  </svg>
);

/** Three nested arcs over a dot: Wi-Fi, full. Arcs are 90-degree slices centred on the dot. */
const Wifi = ({ color }: { color: string }) => {
  const cx = 8.5;
  const cy = 11.2;
  const k = Math.SQRT1_2;
  return (
    <svg width={17} height={12} viewBox="0 0 17 12">
      {[3.8, 7, 10.2].map((r) => (
        <path
          key={r}
          d={`M${cx - r * k} ${cy - r * k}A${r} ${r} 0 0 1 ${cx + r * k} ${cy - r * k}`}
          fill="none"
          stroke={color}
          strokeWidth={1.9}
          strokeLinecap="round"
        />
      ))}
      <circle cx={cx} cy={cy - 0.4} r={1.3} fill={color} />
    </svg>
  );
};

/** Rounded battery outline, a nub on the right, filled to `level`. */
const Battery = ({ color, level }: { color: string; level: number }) => (
  <svg width={27} height={13} viewBox="0 0 27 13">
    <rect x={0.5} y={0.5} width={23} height={12} rx={3.5} fill="none" stroke={color} strokeOpacity={0.45} />
    <rect x={2} y={2} width={Math.max(1, 20 * level)} height={9} rx={2} fill={color} />
    <path d="M25 4.3v4.4c.9-.3 1.5-1.2 1.5-2.2s-.6-1.9-1.5-2.2Z" fill={color} fillOpacity={0.45} />
  </svg>
);

/** The status bar. Absolutely positioned at the top of its parent screen. */
export const StatusBar = ({ clock, dark = false, battery = 0.8, hideClock = false }: StatusBarProps) => {
  const color = dark ? "#FFFFFF" : "#111827";
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 54,
        padding: "0 30px 0 36px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        fontFamily: SYS_FONT,
        color,
        zIndex: 50,
        pointerEvents: "none",
      }}
    >
      <span style={{ fontSize: 16, fontWeight: 600, letterSpacing: 0.3, visibility: hideClock ? "hidden" : "visible" }}>{clock}</span>
      <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <Signal color={color} />
        <Wifi color={color} />
        <Battery color={color} level={battery} />
      </span>
    </div>
  );
};
