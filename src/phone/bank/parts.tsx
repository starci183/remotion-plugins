// Small building blocks every bank screen shares: the phone screen box, status bar, header,
// cards, rows, buttons, hidden-balance dots and the entrance/typing helpers.
//
// Timing model: screens never read the absolute Remotion frame for layout. A caller passes
// `stepFrame` = frames since the current step began (defaults to SETTLED, i.e. "already done"),
// and helpers here turn it into small entrances and typing reveals. Stills therefore look final.
import React from "react";
import { interpolate, spring } from "remotion";
import { APP_FONT as FONT } from "../../core/theme";
import type { BankTheme } from "./theme";

/** Phone screen size every bank screen is drawn at (no bezel). */
export const BANK_W = 390;
export const BANK_H = 844;

/** A `stepFrame` far enough along that every entrance and typing reveal is finished. */
export const SETTLED = 999;

/** Frames per second the springs assume (films here run 25 or 30; 30 keeps springs short). */
const FPS = 30;

/**
 * Entrance progress 0..1 for something appearing `delay` frames into the step.
 * Uses a soft spring so cards settle instead of sliding linearly.
 */
export const enter = (stepFrame: number, delay = 0): number =>
  spring({ frame: stepFrame - delay, fps: FPS, config: { damping: 200, mass: 0.6 } });

/** Style for a card that rises 16px and fades in, given an `enter` progress. */
export const riseStyle = (p: number): React.CSSProperties => ({
  opacity: p,
  transform: `translateY(${interpolate(p, [0, 1], [16, 0])}px)`,
});

/**
 * Typing reveal: how much of `text` is visible `stepFrame` frames into the step.
 * Roughly 1.6 characters per frame after a short `delay`, so a 20-char note types in under a second.
 */
export const typed = (text: string, stepFrame: number, delay = 4): string => {
  const n = Math.max(0, Math.floor((stepFrame - delay) * 1.6));
  return text.slice(0, n);
};

/** Formats a number as Vietnamese money ("1.250.000 VND"); strings pass through untouched. */
export const vnd = (amount: number | string): string =>
  typeof amount === "string" ? amount : `${amount.toLocaleString("de-DE")} VND`;

/**
 * True when the screens are drawn inside a device frame that already paints the status bar and
 * home strip (the chat PhoneFrame). Then each screen drops its own status bar
 * and fills the frame's 390-wide app area instead of a fixed 390x844 box.
 */
export const BankEmbedContext = React.createContext(false);

/** Wrap bank screens in this when they sit inside PhoneFrame (see BankEmbedContext). */
export const BankEmbedded = ({ children }: { children: React.ReactNode }) => (
  <BankEmbedContext.Provider value={true}>{children}</BankEmbedContext.Provider>
);

/** True inside <BankEmbedded>. */
export const useBankEmbedded = (): boolean => React.useContext(BankEmbedContext);

/** The 390x844 screen box (or the frame's app area when embedded): theme background, film font. */
export const Screen = ({ theme, children }: { theme: BankTheme; children: React.ReactNode }) => {
  const embedded = useBankEmbedded();
  return (
  <div
    style={{
      width: BANK_W,
      height: embedded ? "100%" : BANK_H,
      flex: embedded ? 1 : undefined,
      minHeight: 0,
      background: theme.bg,
      fontFamily: FONT,
      color: theme.ink,
      position: "relative",
      overflow: "hidden",
      display: "flex",
      flexDirection: "column",
    }}
  >
    {children}
  </div>
  );
};

/** The status-bar clock; a film wraps the bank screens in <BankClock.Provider value="21:52"> to match its story time. */
export const BankClock = React.createContext("9:41");

/** iOS-like status bar: clock left, signal bars and a drawn battery right (no glyphs). Hidden when embedded. */
export const StatusBar = ({ color }: { color: string }) =>
  useBankEmbedded() ? null : (
  <div
    style={{
      height: 44,
      padding: "0 26px",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      color,
      fontSize: 15,
      fontWeight: 600,
      flexShrink: 0,
    }}
  >
    <span>{React.useContext(BankClock)}</span>
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      {/* Four signal bars of rising height. */}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 11 }}>
        {[4, 6, 8, 11].map((h) => (
          <div key={h} style={{ width: 3, height: h, borderRadius: 1, background: color }} />
        ))}
      </div>
      {/* Battery: outlined body with a fill and a small nub. */}
      <div style={{ display: "flex", alignItems: "center", gap: 1 }}>
        <div style={{ width: 24, height: 12, borderRadius: 3, border: `1.5px solid ${color}`, padding: 1.5, boxSizing: "border-box" }}>
          <div style={{ width: "75%", height: "100%", borderRadius: 1.5, background: color }} />
        </div>
        <div style={{ width: 2, height: 5, borderRadius: 1, background: color, opacity: 0.6 }} />
      </div>
    </div>
  </div>
);

/** Coloured top band with a title and optional left/right icon slots (used by every inner screen). */
export const Header = ({
  theme,
  title,
  left,
  right,
}: {
  theme: BankTheme;
  title: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
}) => (
  <div
    style={{
      background: `linear-gradient(180deg, ${theme.primary}, ${theme.primaryDeep})`,
      color: theme.onPrimary,
      flexShrink: 0,
    }}
  >
    <StatusBar color={theme.onPrimary} />
    <div style={{ height: 52, display: "flex", alignItems: "center", padding: "0 16px", gap: 8 }}>
      <div style={{ width: 32, display: "flex" }}>{left}</div>
      <div style={{ flex: 1, textAlign: "center", fontSize: 17, fontWeight: 600 }}>{title}</div>
      <div style={{ width: 32, display: "flex", justifyContent: "flex-end" }}>{right}</div>
    </div>
  </div>
);

/** White rounded card with a soft shadow. */
export const Card = ({
  theme,
  children,
  style,
}: {
  theme: BankTheme;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) => (
  <div
    style={{
      background: theme.card,
      borderRadius: theme.radius,
      boxShadow: "0 1px 2px rgba(16,36,26,0.06), 0 4px 14px rgba(16,36,26,0.06)",
      padding: 16,
      ...style,
    }}
  >
    {children}
  </div>
);

/** Label on the left, value on the right, hairline below (summary and receipt rows). */
export const KeyValue = ({
  theme,
  label,
  value,
  strong,
  last,
}: {
  theme: BankTheme;
  label: string;
  value: React.ReactNode;
  strong?: boolean;
  last?: boolean;
}) => (
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      gap: 16,
      padding: "12px 0",
      borderBottom: last ? "none" : `1px solid ${theme.line}`,
      fontSize: 14,
    }}
  >
    <span style={{ color: theme.mute, flexShrink: 0 }}>{label}</span>
    <span style={{ textAlign: "right", fontWeight: strong ? 700 : 500, color: theme.ink }}>{value}</span>
  </div>
);

/** Full-width button. `pressed` darkens and shrinks it a little, as a finger tap does. */
export const PrimaryButton = ({
  theme,
  label,
  pressed,
  disabled,
}: {
  theme: BankTheme;
  label: string;
  pressed?: boolean;
  disabled?: boolean;
}) => (
  <div
    style={{
      height: 52,
      borderRadius: 14,
      background: disabled ? theme.line : pressed ? theme.primaryDeep : theme.primary,
      color: disabled ? theme.mute : theme.onPrimary,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontSize: 16,
      fontWeight: 600,
      transform: pressed ? "scale(0.97)" : "none",
      boxShadow: pressed ? `0 0 0 6px ${theme.tint}` : "none",
    }}
  >
    {label}
  </div>
);

/** Outlined secondary button (receipt "Chia sẻ"). */
export const GhostButton = ({ theme, label, icon }: { theme: BankTheme; label: string; icon?: React.ReactNode }) => (
  <div
    style={{
      flex: 1,
      height: 50,
      borderRadius: 14,
      border: `1.5px solid ${theme.primary}`,
      color: theme.primary,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      fontSize: 15,
      fontWeight: 600,
      background: theme.card,
    }}
  >
    {icon}
    {label}
  </div>
);

/** Hidden balance: a row of CSS dots instead of digits (never real money on screen). */
export const HiddenDots = ({ color, count = 7, size = 9 }: { color: string; count?: number; size?: number }) => (
  <div style={{ display: "flex", gap: size * 0.6, alignItems: "center", height: size * 3 }}>
    {Array.from({ length: count }, (_, i) => (
      <div key={i} style={{ width: size, height: size, borderRadius: "50%", background: color }} />
    ))}
  </div>
);

/** Round tinted tile holding a heroicon (actions, avatars). */
export const IconTile = ({
  theme,
  children,
  size = 48,
  solid,
}: {
  theme: BankTheme;
  children: React.ReactNode;
  size?: number;
  solid?: boolean;
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      background: solid ? theme.primary : theme.tint,
      color: solid ? theme.onPrimary : theme.primary,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }}
  >
    {children}
  </div>
);

/** A text input look: label above, value inside, a blinking caret while `typing`. */
export const Field = ({
  theme,
  label,
  value,
  placeholder,
  typing,
  stepFrame,
  big,
}: {
  theme: BankTheme;
  label: string;
  value: string;
  placeholder: string;
  typing?: boolean;
  stepFrame: number;
  big?: boolean;
}) => {
  // Caret blinks every 15 frames while this field has focus.
  const caretOn = typing && Math.floor(stepFrame / 15) % 2 === 0;
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 13, color: theme.mute, marginBottom: 6 }}>{label}</div>
      <div
        style={{
          minHeight: big ? 56 : 48,
          borderRadius: 12,
          border: `1.5px solid ${typing ? theme.primary : theme.line}`,
          background: theme.card,
          display: "flex",
          alignItems: "center",
          padding: "0 14px",
          fontSize: big ? 22 : 15,
          fontWeight: big ? 700 : 500,
          color: value ? theme.ink : theme.mute,
        }}
      >
        {/* Empty + focused shows only the caret; empty + idle shows the grey placeholder. */}
        <span style={{ fontWeight: value ? undefined : 400 }}>{value || (typing ? "" : placeholder)}</span>
        {typing ? (
          <div style={{ width: 2, height: big ? 26 : 20, marginLeft: 2, background: caretOn ? theme.primary : "transparent" }} />
        ) : null}
      </div>
    </div>
  );
};
