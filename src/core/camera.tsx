// A camera that follows the steps of a scene: keyframes say which point of the content sits in the centre of the view and
// how close, and the camera eases between them.
import React, { type ReactNode } from "react";
import { progress } from "./anim";

export type CameraShot = {
  /** The frame the camera has arrived at this shot. */
  readonly at: number;
  /** The content point to centre. */
  readonly x: number;
  readonly y: number;
  /** 1 shows the content at its own size. */
  readonly zoom: number;
  /** Frames the move into this shot takes (default 18). */
  readonly move?: number;
};

/** Where the camera is at a frame: the last shot reached, easing toward the next one over its move. */
export const cameraAt = (frame: number, shots: ReadonlyArray<CameraShot>): { x: number; y: number; zoom: number } => {
  const first = shots[0];
  if (first === undefined) return { x: 0, y: 0, zoom: 1 };
  let now = { x: first.x, y: first.y, zoom: first.zoom };
  for (const shot of shots.slice(1)) {
    const move = shot.move ?? 18;
    const t = progress(frame, shot.at - move, shot.at);
    if (t <= 0) break;
    now = { x: now.x + (shot.x - now.x) * t, y: now.y + (shot.y - now.y) * t, zoom: now.zoom + (shot.zoom - now.zoom) * t };
  }
  return now;
};

/** The shots that follow a list of focus points (one per step): each step's point is reached at its frame. */
export const followSteps = (steps: ReadonlyArray<{ readonly at: number; readonly x: number; readonly y: number }>, zoom: number, move = 18): CameraShot[] =>
  steps.map((step) => ({ at: step.at, x: step.x, y: step.y, zoom, move }));

/** A view of `width` x `height` looking at its children (drawn at their own pixels) through the camera. */
export const Camera = (props: { readonly frame: number; readonly shots: ReadonlyArray<CameraShot>; readonly width: number; readonly height: number; readonly children: ReactNode }) => {
  const cam = cameraAt(props.frame, props.shots);
  const tx = props.width / 2 - cam.x * cam.zoom;
  const ty = props.height / 2 - cam.y * cam.zoom;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: props.width, height: props.height, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${cam.zoom})` }}>{props.children}</div>
    </div>
  );
};
