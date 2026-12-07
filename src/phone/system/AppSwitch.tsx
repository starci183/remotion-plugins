// App switch: the quick zoom that opens an app from its home tile. Before `at` only the screen behind (the home
// screen) shows; from `at` a rounded window grows out of the tile to the full screen in about 0.4 s, first filled
// with the app's colour and icon (the launch splash), then cross-fading to the app screen (children). The home
// screen behind pushes in slightly and dims. After the zoom only the app shows.
//
// Usage:
//   <AppSwitch from={2} to={APP_CHAT} at={48} behind={<HomeScreen tapAt={40} tapIndex={2} />}>
//     <ChatApp />
//   </AppSwitch>
import React from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { HomeScreen, homeTileRect, TileRect } from "./HomeScreen";
import { AppTile, clamp01, PhoneApp, SCREEN } from "./parts";

export type AppSwitchProps = {
  /** Where the zoom starts: a home grid index (see HomeScreen) or any box on the screen. */
  from: number | TileRect;
  /** The app being opened (its colour and icon make the splash). Optional: without it the app screen scales directly. */
  to?: PhoneApp;
  /** Frame the zoom starts. */
  at: number;
  /** The app screen shown once open (a 390x844 screen). */
  children: React.ReactNode;
  /** The screen behind (default a plain HomeScreen; pass one with tapAt/tapIndex for the touch). */
  behind?: React.ReactNode;
  /** Zoom length in seconds (default 0.4). */
  duration?: number;
};

const easeZoom = Easing.bezier(0.3, 0.9, 0.25, 1);

/** The transition. Fills a 390x844 parent. */
export const AppSwitch = ({ from, to, at, children, behind, duration = 0.4 }: AppSwitchProps) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const len = Math.max(1, Math.round(duration * fps));
  const raw = clamp01((f - at) / len);
  const p = easeZoom(raw);
  const start = typeof from === "number" ? homeTileRect(from) : from;
  const done = raw >= 1;

  // The growing window, interpolated from the tile box to the whole screen.
  const x = interpolate(p, [0, 1], [start.x, 0]);
  const y = interpolate(p, [0, 1], [start.y, 0]);
  const w = interpolate(p, [0, 1], [start.w, SCREEN.w]);
  const h = interpolate(p, [0, 1], [start.h, SCREEN.h]);
  const radius = interpolate(p, [0, 1], [start.radius, SCREEN.radius]);
  // App content is scaled uniformly to the window width and centred vertically (the window clips the rest).
  const s = w / SCREEN.w;
  // Splash (app colour + icon) covers the content first, then fades out over the second half.
  const splash = to ? 1 - clamp01((raw - 0.45) / 0.45) : 0;

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      {!done && (
        <div style={{ position: "absolute", inset: 0, transform: `scale(${1 + 0.08 * p})`, filter: `brightness(${1 - 0.35 * p})` }}>
          {behind ?? <HomeScreen />}
        </div>
      )}
      {f >= at && (
        <div style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: done ? 0 : radius, overflow: "hidden" }}>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: (h - SCREEN.h * s) / 2,
              width: SCREEN.w,
              height: SCREEN.h,
              transform: `scale(${s})`,
              transformOrigin: "0 0",
            }}
          >
            {children}
          </div>
          {splash > 0 && to && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: to.color,
                opacity: splash,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {/* The icon stays tile-sized while the window grows, like a real launch splash. */}
              <AppTile app={to} size={Math.min(w, 96)} style={{ background: "transparent" }} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
