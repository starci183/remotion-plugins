// Push banner: a notification that drops down over whatever screen is showing (put it last inside the screen so it
// paints on top). It springs in at frame `at`, holds about 2.5 s, then slides back up and is gone.
// Frames are those of the enclosing Sequence.
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { CARD_H, NotificationCard, PhoneApp } from "./parts";

export type PushBannerProps = {
  /** Sending app (name, colour, heroicon). */
  app: PhoneApp;
  /** Bold first line, e.g. "Biến động số dư". */
  title: string;
  /** Body, clamped to two lines. */
  body: string;
  /** Frame the banner starts dropping in. */
  at: number;
  /** Seconds it stays fully shown (default 2.5). */
  hold?: number;
  /** Time label (default "bây giờ"). */
  time?: string;
};

/** Where the banner rests (below the status bar's top edge, like a real drop-down). */
const REST_TOP = 10;

/** The banner. Absolutely positioned at the top of a 390-wide screen. */
export const PushBanner = ({ app, title, body, at, hold = 2.5, time }: PushBannerProps) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const leaveAt = at + Math.round(hold * fps);
  // In: a spring with a little bounce; out: a stiffer spring back up.
  const inP = spring({ frame: f - at, fps, config: { damping: 15, mass: 0.6 } });
  const outP = f < leaveAt ? 0 : spring({ frame: f - leaveAt, fps, config: { damping: 200, mass: 0.6 } });
  if (outP >= 0.999) return null;
  const hidden = -(CARD_H + REST_TOP + 20);
  const y = interpolate(inP - outP, [0, 1], [hidden, REST_TOP]);
  return (
    <div style={{ position: "absolute", left: 10, right: 10, top: 0, zIndex: 80, transform: `translateY(${y}px)` }}>
      <NotificationCard item={{ app, title, body, time }} tone="solid" />
    </div>
  );
};
