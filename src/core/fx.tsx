// The effects of a product reel: Burst, Link, DeviceShine, Pointer, Tap, Confetti, Spotlight. Colours come from a ReelTheme;
// the spotlight takes its box as a prop.
import React from "react";
import { progress } from "./anim";
import { DEFAULT_THEME, type ReelTheme } from "./theme";

export type Point = { readonly x: number; readonly y: number };
export type Box = { readonly x: number; readonly y: number; readonly width: number; readonly height: number };

/** Sparks around a point: short rays flying out and fading (SVG, place it inside an <svg>). */
export const Burst = (props: { readonly t: number; readonly x: number; readonly y: number; readonly rays?: number; readonly reach?: number; readonly color?: string }) => {
  if (props.t <= 0 || props.t >= 1) return null;
  const rays = props.rays ?? 10;
  const reach = props.reach ?? 34;
  const ease = 1 - (1 - props.t) ** 3;
  return (
    <g opacity={1 - props.t}>
      {Array.from({ length: rays }, (_, index) => {
        const angle = (index / rays) * Math.PI * 2 + 0.3;
        const inner = 8 + reach * ease * 0.55;
        const outer = 10 + reach * ease;
        return (
          <line
            key={index}
            x1={props.x + Math.cos(angle) * inner}
            y1={props.y + Math.sin(angle) * inner}
            x2={props.x + Math.cos(angle) * outer}
            y2={props.y + Math.sin(angle) * outer}
            stroke={props.color ?? DEFAULT_THEME.accent}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        );
      })}
    </g>
  );
};

/** When a pointer goes for a press: it glides in over `glide`, presses at `press`, fades after `gone`. */
export type PointerBeat = { readonly glide: readonly [number, number]; readonly press: number; readonly gone: number; readonly isBurst?: boolean };

/** The arrow cursor's drawing (tip at 0,0 of its box). */
export const CursorArrow = (props: { readonly size?: number }) => (
  <svg width={props.size ?? 26} height={props.size ?? 26} viewBox="0 0 24 24" style={{ position: "relative", filter: "drop-shadow(0 2px 3px rgba(0,0,0,.35))" }} aria-hidden="true">
    <path d="M5 3l14 7.5-6.2 1.7L10 18.5z" fill="#111827" stroke="#FFFFFF" strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

/**
 * A pointer gliding to a target and pressing it: it comes from `from` (default 160,140 below-right of the target), shrinks
 * on the press, rings out, and with `isBurst` throws green sparks (the approval press).
 */
export const Pointer = (props: { readonly frame: number; readonly target: Point | null; readonly beat: PointerBeat; readonly from?: Point; readonly theme?: ReelTheme; readonly size?: number }) => {
  const f = props.frame;
  const b = props.beat;
  const theme = props.theme ?? DEFAULT_THEME;
  if (props.target === null) return null;
  const glide = progress(f, b.glide[0], b.glide[1]);
  const start = props.from ?? { x: props.target.x + 160, y: props.target.y + 140 };
  const pos = { x: start.x + (props.target.x - start.x) * glide, y: start.y + (props.target.y - start.y) * glide };
  const shown = progress(f, b.glide[0], b.glide[0] + 6) * (1 - progress(f, b.gone, b.gone + 8));
  const ring = f >= b.press ? progress(f, b.press, b.press + 12) : 0;
  if (shown <= 0) return null;
  return (
    <span
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        transform: `translate(${pos.x}px, ${pos.y}px) scale(${f >= b.press && f < b.press + 6 ? 0.82 : 1})`,
        opacity: shown,
        zIndex: 40,
        pointerEvents: "none",
      }}
    >
      {ring > 0 && ring < 1 ? (
        <i style={{ position: "absolute", left: -16, top: -16, width: 32, height: 32, borderRadius: 16, background: theme.accent, opacity: 0.3 * (1 - ring), transform: `scale(${0.6 + ring * 1.8})` }} />
      ) : null}
      {b.isBurst === true && ring > 0 && ring < 1 ? (
        <svg width="120" height="120" viewBox="-60 -60 120 120" style={{ position: "absolute", left: -60, top: -60, overflow: "visible" }} aria-hidden="true">
          <Burst t={ring} x={0} y={0} rays={12} reach={40} color={theme.success} />
        </svg>
      ) : null}
      <CursorArrow size={props.size} />
    </span>
  );
};

/** A finger tap on a phone screen: a soft disc that presses and a ring that spreads (frames -10..14 around `at`). */
export const Tap = (props: { readonly frame: number; readonly at: number; readonly x: number; readonly y: number }) => {
  const t = props.frame - props.at;
  if (t < -10 || t > 14) return null;
  const ring = progress(props.frame, props.at, props.at + 12);
  return (
    <span style={{ position: "absolute", left: props.x, top: props.y, pointerEvents: "none", zIndex: 4 }}>
      <i style={{ position: "absolute", left: -30, top: -30, width: 60, height: 60, borderRadius: 30, border: "3px solid rgba(255,255,255,.9)", opacity: t >= 0 ? 1 - ring : 0, transform: `scale(${0.5 + ring})` }} />
      <i
        style={{
          position: "absolute",
          left: -18,
          top: -18,
          width: 36,
          height: 36,
          borderRadius: 18,
          background: "rgba(34,34,34,.28)",
          opacity: t < 0 ? progress(props.frame, props.at - 10, props.at) : 1 - ring,
          transform: `scale(${t >= 0 && t < 5 ? 0.85 : 1})`,
        }}
      />
    </span>
  );
};

/** Confetti pieces laid out by index, never by chance, so a frame always draws the same. */
const confettiOf = (theme: ReelTheme) =>
  Array.from({ length: 28 }, (_, index) => {
    const turn = (index * 137.508) % 360;
    return {
      along: ((index * 61) % 100) / 100,
      speed: 7 + ((index * 29) % 7),
      lean: Math.cos((turn * Math.PI) / 180) * 4.2,
      spin: ((index * 47) % 30) - 15,
      tone: [theme.accent, theme.success, theme.warning, theme.danger, theme.info][index % 5] ?? theme.accent,
      round: index % 3 === 0,
    };
  });

/** How long the confetti flies, in frames. */
export const CONFETTI_FRAMES = 40;

/** Confetti thrown up from the top edge of a box and falling back under gravity; `frame` counts from the throw. */
export const Confetti = (props: { readonly frame: number; readonly box: { readonly x: number; readonly y: number; readonly width: number }; readonly theme?: ReelTheme }) => {
  if (props.frame < 0 || props.frame >= CONFETTI_FRAMES) return null;
  const t = props.frame;
  const fade = 1 - progress(t, CONFETTI_FRAMES - 12, CONFETTI_FRAMES);
  return (
    <>
      {confettiOf(props.theme ?? DEFAULT_THEME).map((piece, index) => {
        const x = props.box.x + piece.along * props.box.width + piece.lean * t;
        const y = props.box.y - piece.speed * t + 0.45 * t * t;
        return (
          <span
            key={index}
            aria-hidden="true"
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: piece.round ? 7 : 6,
              height: piece.round ? 7 : 11,
              borderRadius: piece.round ? 4 : 1.5,
              background: piece.tone,
              opacity: fade,
              transform: `rotate(${piece.spin * t}deg)`,
              zIndex: 38,
              pointerEvents: "none",
            }}
          />
        );
      })}
    </>
  );
};

/**
 * The stage dims and one box stays lit, ringed in the accent, with 16px of room around it; confetti flies 8 frames after it
 * lights unless `confetti` is false.
 */
export const Spotlight = (props: { readonly frame: number; readonly box: Box | null; readonly from: number; readonly to: number; readonly pad?: number; readonly confetti?: boolean; readonly theme?: ReelTheme }) => {
  const f = props.frame;
  const theme = props.theme ?? DEFAULT_THEME;
  if (props.box === null || f < props.from || f >= props.to) return null;
  const pad = props.pad ?? 16;
  const box = { x: props.box.x - pad, y: props.box.y - pad, width: props.box.width + pad * 2, height: props.box.height + pad * 2 };
  const dim = progress(f, props.from, props.from + 10) * (1 - progress(f, props.to - 10, props.to));
  const ring = progress(f, props.from + 4, props.from + 14);
  return (
    <>
      <span aria-hidden="true" style={{ position: "absolute", left: box.x, top: box.y, width: box.width, height: box.height, borderRadius: 14, boxShadow: `0 0 0 4000px rgba(0,0,0,${0.55 * dim})`, zIndex: 36, pointerEvents: "none" }} />
      {props.confetti === false ? null : <Confetti frame={f - props.from - 8} box={box} theme={theme} />}
      <span
        aria-hidden="true"
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.width,
          height: box.height,
          borderRadius: 14,
          border: `2px solid ${theme.accent}`,
          opacity: ring * dim,
          transform: `scale(${1.04 - 0.04 * ring})`,
          zIndex: 37,
          pointerEvents: "none",
        }}
      />
    </>
  );
};

/**
 * The line from a step at work to the phone: the step glows and rings, a dashed road draws itself to the phone, a comet
 * with a fading tail runs along it, and where it lands the screen ripples and sparks. `at` is when the phone's screen
 * comes up; the line lives from at-14 to at+46. Stage-size SVG: give the stage's width and height.
 */
export const Link = (props: { readonly frame: number; readonly at: number; readonly from: Point; readonly to: Point; readonly width: number; readonly height: number; readonly theme?: ReelTheme; readonly id?: string }) => {
  const f = props.frame;
  const accent = (props.theme ?? DEFAULT_THEME).accent;
  const draw = progress(f, props.at - 14, props.at - 2) * (1 - progress(f, props.at + 34, props.at + 46));
  if (draw <= 0) return null;
  const { from, to } = props;
  const bend = (from.x + to.x) / 2;
  const path = `M${from.x} ${from.y} C ${bend} ${from.y}, ${bend} ${to.y}, ${to.x} ${to.y}`;
  const run = progress(f, props.at - 12, props.at + 2);
  const land = progress(f, props.at + 2, props.at + 22);
  const pulseT = (f - props.at + 14) / 14;
  const glow = `rp-glow-${props.id ?? "link"}`;
  return (
    <svg style={{ position: "absolute", inset: 0, width: props.width, height: props.height, pointerEvents: "none", zIndex: 30, opacity: draw, overflow: "visible" }} viewBox={`0 0 ${props.width} ${props.height}`} aria-hidden="true">
      <defs>
        <filter id={glow} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      {[0, 0.5].map((shift) => {
        const t = (((pulseT + shift) % 1) + 1) % 1;
        return <circle key={shift} cx={from.x} cy={from.y} r={6 + t * 26} fill="none" stroke={accent} strokeWidth={2} opacity={(1 - t) * 0.55} />;
      })}
      <path d={path} fill="none" stroke={accent} strokeWidth={8} opacity={0.16} filter={`url(#${glow})`} />
      <path d={path} fill="none" stroke={accent} strokeWidth={2.5} strokeDasharray="7 7" strokeDashoffset={-f * 1.4} />
      {[0, 0.035, 0.07, 0.105, 0.14].map((lag, index) => {
        if (run <= 0 || run >= 1) return null;
        const t = Math.max(0, run - lag);
        return <circle key={lag} r={9 - index * 1.5} fill={accent} opacity={1 - index * 0.2} style={{ offsetPath: `path("${path}")`, offsetDistance: `${t * 100}%` }} />;
      })}
      {run > 0 && run < 1 ? <circle r={16} fill={accent} opacity={0.35} filter={`url(#${glow})`} style={{ offsetPath: `path("${path}")`, offsetDistance: `${run * 100}%` }} /> : null}
      <circle cx={from.x} cy={from.y} r={6} fill={accent} />
      <circle cx={from.x} cy={from.y} r={12} fill={accent} opacity={0.3} filter={`url(#${glow})`} />
      {land > 0 && land < 1 ? (
        <>
          <circle cx={to.x} cy={to.y} r={8 + land * 60} fill="none" stroke={accent} strokeWidth={3 * (1 - land)} opacity={1 - land} />
          <circle cx={to.x} cy={to.y} r={8 + land * 34} fill="none" stroke={accent} strokeWidth={2} opacity={(1 - land) * 0.6} />
        </>
      ) : null}
      <Burst t={land} x={to.x} y={to.y} color={accent} />
    </svg>
  );
};

/** A glow around a device and a band of light sweeping its glass, over 18 frames from `at`. */
export const DeviceShine = (props: { readonly frame: number; readonly at: number; readonly box: Box; readonly radius?: number; readonly theme?: ReelTheme }) => {
  const t = progress(props.frame, props.at, props.at + 18);
  if (t <= 0 || t >= 1) return null;
  const accent = (props.theme ?? DEFAULT_THEME).accent;
  const radius = props.radius ?? 46;
  return (
    <div
      style={{
        position: "absolute",
        left: props.box.x,
        top: props.box.y,
        width: props.box.width,
        height: props.box.height,
        borderRadius: radius,
        pointerEvents: "none",
        zIndex: 25,
        boxShadow: `0 0 ${18 + t * 30}px ${4 * (1 - t)}px color-mix(in srgb, ${accent} ${Math.round(55 * (1 - t))}%, transparent)`,
      }}
    >
      <div style={{ position: "absolute", inset: 10, borderRadius: radius - 8, overflow: "hidden" }}>
        <i style={{ position: "absolute", top: -40, bottom: -40, width: 90, left: `${-40 + t * 160}%`, transform: "skewX(-18deg)", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)" }} />
      </div>
    </div>
  );
};
