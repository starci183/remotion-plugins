// Subtitles (phụ đề) burnt into the film: each cue shows from its frame to the next cue's (or its own `to`), fading in and
// out over a few frames, on a soft dark plate at the bottom of the stage. Pure function of the frame, like every piece.
import React, { type CSSProperties } from "react";
import { progress } from "./anim";
import { APP_FONT } from "./theme";

export type CaptionCue = {
  /** The frame the line appears. */
  readonly from: number;
  /** The frame it leaves (default: the next cue's `from`, or 90 frames for the last). */
  readonly to?: number;
  readonly text: string;
};

/** The cue on screen at a frame, with its fade (0..1), or null between cues. */
export const cueAt = (frame: number, cues: ReadonlyArray<CaptionCue>, fade = 6): { readonly cue: CaptionCue; readonly shown: number } | null => {
  for (let index = cues.length - 1; index >= 0; index -= 1) {
    const cue = cues[index]!;
    if (frame < cue.from) continue;
    const to = cue.to ?? cues[index + 1]?.from ?? cue.from + 90;
    if (frame >= to) return null;
    const shown = Math.min(progress(frame, cue.from, cue.from + fade), 1 - progress(frame, to - fade, to));
    return { cue, shown };
  }
  return null;
};

export const Caption = (props: {
  readonly frame: number;
  readonly cues: ReadonlyArray<CaptionCue>;
  /** Distance of the plate's bottom from the stage's bottom (px). Default 72. */
  readonly bottom?: number;
  /** Text size (px). Default 40. */
  readonly size?: number;
  /** Widest the plate may grow (px). Default 1400. */
  readonly maxWidth?: number;
  readonly fade?: number;
  readonly font?: string;
  readonly style?: CSSProperties;
}) => {
  const now = cueAt(props.frame, props.cues, props.fade);
  if (now === null) return null;
  const size = props.size ?? 40;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: props.bottom ?? 72, display: "flex", justifyContent: "center", pointerEvents: "none", opacity: now.shown, transform: `translateY(${(1 - now.shown) * 8}px)` }}>
      <div
        style={{
          maxWidth: props.maxWidth ?? 1400,
          padding: `${size * 0.28}px ${size * 0.6}px`,
          borderRadius: size * 0.35,
          background: "rgba(12,14,20,0.72)",
          color: "#FFFFFF",
          fontFamily: props.font ?? APP_FONT,
          fontSize: size,
          fontWeight: 600,
          lineHeight: 1.3,
          textAlign: "center",
          textWrap: "balance",
          ...props.style,
        }}
      >
        {now.cue.text}
      </div>
    </div>
  );
};
