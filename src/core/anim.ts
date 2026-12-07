// Frame functions every piece animates with. A piece is a pure function of its frame: the same frame always draws the same
// picture, so a film can seek, retime or pause anywhere.
import type { CSSProperties } from "react";
import { Easing, interpolate } from "remotion";

/** The easing of every move: ease-out, the cubic-bezier(.22,.61,.36,1) of a calm app. */
export const EASE = Easing.bezier(0.22, 0.61, 0.36, 1);

/** 0 before `from`, 1 after `to`, eased in between. */
export const progress = (frame: number, from: number, to: number): number =>
  interpolate(frame, [from, Math.max(to, from + 0.0001)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE });

/** A rise into place: the opacity and the lift of a piece that arrives at frame `at`. */
export const rise = (frame: number, at: number, span = 9, lift = 8): { opacity: number; transform: string } => {
  const done = progress(frame, at, at + span);
  return { opacity: done, transform: `translateY(${(1 - done) * lift}px)` };
};

/** A chat line arriving: it rises 14px and settles over 8 frames (the phone apps' own arrival). */
export const arrive = (frame: number, at: number): CSSProperties => {
  const t = progress(frame, at, at + 8);
  return { opacity: t, transform: `translateY(${(1 - t) * 14}px)` };
};

/** A breathing value between 0.4 and 1 (a live dot). */
export const pulse = (frame: number): number => 0.4 + 0.6 * Math.abs(Math.sin(frame / 9));

/** A scene settling in from a slight zoom and blur, and zooming on and blurring away over its last frames. */
export const sceneLook = (frame: number, length: number): { opacity: number; transform: string; filter: string } => {
  const enter = progress(frame, 0, 12);
  const leave = progress(frame, length - 10, length);
  return {
    opacity: enter * (1 - leave),
    transform: `scale(${1.06 - 0.06 * enter + 0.08 * leave})`,
    filter: `blur(${(1 - enter) * 10 + leave * 12}px)`,
  };
};

/** The words typed out between `from` and `to`, a character at a time. */
export const typed = (text: string, frame: number, from: number, to: number): string => {
  const chars = [...text];
  return chars.slice(0, Math.round(chars.length * progress(frame, from, to))).join("");
};

/** The digits of `text` spin between `from` and `to` and settle left to right; other characters stay. */
export const roll = (text: string, frame: number, from: number, to: number): string => {
  if (frame >= to) return text;
  const chars = [...text];
  const count = chars.filter((char) => /\d/u.test(char)).length;
  const settled = progress(frame, from, to) * count;
  let seen = 0;
  return chars
    .map((char, index) => {
      if (!/\d/u.test(char)) return char;
      seen += 1;
      return seen <= settled ? char : String((frame * 7 + index * 3) % 10);
    })
    .join("");
};

/** The amount counting up to its figure, keeping the separator the text uses ("2.000.000đ" or "2,000,000"). */
export const countTo = (text: string, t: number): string => {
  const digits = text.replace(/[^0-9]/g, "");
  if (digits === "" || t >= 1) return text;
  const value = Math.round(Number(digits) * (1 - (1 - t) ** 3));
  const sep = /\d\.\d{3}/.test(text) ? "." : ",";
  return text.replace(/[0-9][0-9,.]*/, String(value).replace(/\B(?=(\d{3})+(?!\d))/g, sep));
};

/** A burst at frame `at`: 0 before, then 0 to 1 over 18 frames. */
export const burst = (frame: number, at: number): number => (frame < at ? 0 : progress(frame, at, at + 18));

/** Whole dong the Vietnamese way: "1.250.000đ"; a sign only when asked. */
export const formatVnd = (amount: number, sign: "" | "-" | "+" = ""): string =>
  `${sign}${String(Math.round(Math.abs(amount))).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}đ`;

/** A box placed at measured pixels of a screen. */
export const at = (left: number, top: number, width: number, height: number): CSSProperties => ({ position: "absolute", left, top, width, height });
