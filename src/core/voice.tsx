// Keeping the picture in step with the read voice: each line plays at its beat, or later if the line before is still
// talking; the picture's beats move with it. VoiceTrack plays the lines.
import React from "react";
import { Audio, Sequence } from "remotion";

export type VoiceLine = {
  /** The MP3 (a staticFile() URL or any src Remotion can read). */
  readonly src: string;
  /** Its measured length in seconds (ElevenLabs, measured once when generated). */
  readonly seconds: number;
};

/**
 * The frame each voice line starts: at its beat, or once the line before has finished plus `gap` frames, whichever is
 * later. The picture's beats can then be shifted by `start - beat` so what is said and what is shown stay together.
 */
export const voiceStarts = (beats: ReadonlyArray<number>, seconds: ReadonlyArray<number>, fps: number, gap = 8): number[] => {
  const starts: number[] = [];
  let free = 0;
  for (const [index, beat] of beats.entries()) {
    const start = Math.max(beat, free);
    starts.push(start);
    free = start + Math.ceil((seconds[index] ?? 0) * fps) + gap;
  }
  return starts;
};

/** The frame the last line ends, plus a tail: the length a scene needs to hold its voice. */
export const voicedLength = (starts: ReadonlyArray<number>, seconds: ReadonlyArray<number>, fps: number, tail = 15): number =>
  starts.reduce((end, start, index) => Math.max(end, start + Math.ceil((seconds[index] ?? 0) * fps)), 0) + tail;

/**
 * Lays a beat out after the voice: a scene written for "at frame 120 the card comes" can be retimed so the card comes
 * when its line is said. `shift(beat)` returns the frame plus how late the voice line covering it started.
 */
export const voiceShift = (beats: ReadonlyArray<number>, starts: ReadonlyArray<number>) => (frame: number): number => {
  let late = 0;
  for (const [index, beat] of beats.entries()) if (frame >= beat) late = (starts[index] ?? beat) - beat;
  return frame + late;
};

/** The voice lines at their starts. */
export const VoiceTrack = (props: { readonly lines: ReadonlyArray<VoiceLine>; readonly starts: ReadonlyArray<number>; readonly fps: number; readonly volume?: number }) => (
  <>
    {props.lines.map((line, index) => (
      <Sequence key={`${line.src}-${index}`} from={props.starts[index] ?? 0} durationInFrames={Math.ceil(line.seconds * props.fps) + 2} layout="none">
        <Audio src={line.src} volume={props.volume ?? 1} />
      </Sequence>
    ))}
  </>
);
