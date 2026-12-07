// Home screen: wallpaper, status bar, a 4-column grid of rounded app tiles (colour + heroicon + short Vietnamese
// label, never a real logo), page dots and a frosted dock. With `tapAt` + `tapIndex` a finger touch lands on one
// grid tile: the tile dips and a white ripple spreads from it. Pair it with AppSwitch (same `tapIndex`, `at` a few
// frames after `tapAt`) to "open" the app. `homeTileRect(i)` gives the tile's box for that zoom.
import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { StatusBar } from "./StatusBar";
import { AppTile, DEFAULT_DOCK_APPS, DEFAULT_HOME_APPS, HomeIndicator, PhoneApp, SCREEN, SYS_FONT, Wallpaper } from "./parts";

export type HomeScreenProps = {
  /** Grid apps, row by row, 4 per row (default: the film apps then neutral fillers). */
  apps?: PhoneApp[];
  /** Dock apps (up to 4; default phone, browser, camera, settings). */
  dock?: PhoneApp[];
  /** Status bar clock (default "08:30"). */
  clock?: string;
  /** Any CSS background (default the shared wallpaper). */
  wallpaper?: string;
  /** Frame the finger lands on a tile. */
  tapAt?: number;
  /** Index into `apps` of the tapped tile. */
  tapIndex?: number;
};

/** Grid geometry (also used by AppSwitch through homeTileRect). */
export const HOME_GRID = { cols: 4, side: 24, top: 76, rowPitch: 104, tile: 62, labelGap: 7 } as const;

/** A box on the 390x844 screen. */
export type TileRect = { x: number; y: number; w: number; h: number; radius: number };

/** The screen box of grid tile `index` (tile only, not its label). */
export const homeTileRect = (index: number): TileRect => {
  const { cols, side, top, rowPitch, tile } = HOME_GRID;
  const colW = (SCREEN.w - side * 2) / cols;
  const c = index % cols;
  const r = Math.floor(index / cols);
  return { x: side + c * colW + (colW - tile) / 2, y: top + r * rowPitch, w: tile, h: tile, radius: tile * 0.26 };
};

/** One tile with its label under it, centred in a column. */
const Tile = ({ app, scale = 1 }: { app: PhoneApp; scale?: number }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: HOME_GRID.labelGap }}>
    <AppTile app={app} size={HOME_GRID.tile} style={{ transform: `scale(${scale})`, boxShadow: "0 4px 12px rgba(0,0,0,.18)" }} />
    <span style={{ fontSize: 12, fontWeight: 500, color: "#fff", textShadow: "0 1px 3px rgba(0,0,0,.45)", whiteSpace: "nowrap" }}>{app.name}</span>
  </div>
);

/** The home screen. Fills a 390x844 parent. */
export const HomeScreen = ({ apps = DEFAULT_HOME_APPS, dock = DEFAULT_DOCK_APPS, clock = "08:30", wallpaper, tapAt, tapIndex }: HomeScreenProps) => {
  const f = useCurrentFrame();
  const tapping = tapAt !== undefined && tapIndex !== undefined;
  // Press dip: down over 4 frames, back over 6.
  const press = tapping ? interpolate(f, [tapAt - 2, tapAt + 2, tapAt + 8], [0, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  // Ripple: grows and fades over 16 frames from the touch.
  const ripple = tapping ? interpolate(f, [tapAt, tapAt + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  // Finger dot: visible a few frames around the touch.
  const finger = tapping ? interpolate(f, [tapAt - 4, tapAt, tapAt + 6, tapAt + 10], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const tapRect = tapping ? homeTileRect(tapIndex) : null;
  const colW = (SCREEN.w - HOME_GRID.side * 2) / HOME_GRID.cols;

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", fontFamily: SYS_FONT }}>
      <Wallpaper background={wallpaper} />
      <StatusBar clock={clock} dark />

      {/* Grid */}
      {apps.map((app, i) => {
        const r = homeTileRect(i);
        return (
          <div key={app.id + i} style={{ position: "absolute", left: r.x - (colW - r.w) / 2, top: r.y, width: colW, display: "flex", justifyContent: "center" }}>
            <Tile app={app} scale={i === tapIndex ? 1 - 0.1 * press : 1} />
          </div>
        );
      })}

      {/* Ripple and finger on the tapped tile */}
      {tapRect && ripple > 0 && ripple < 1 && (
        <div
          style={{
            position: "absolute",
            left: tapRect.x + tapRect.w / 2 - 70 * ripple,
            top: tapRect.y + tapRect.h / 2 - 70 * ripple,
            width: 140 * ripple,
            height: 140 * ripple,
            borderRadius: "50%",
            background: "rgba(255,255,255,.45)",
            opacity: 1 - ripple,
          }}
        />
      )}
      {tapRect && finger > 0 && (
        <div
          style={{
            position: "absolute",
            left: tapRect.x + tapRect.w / 2 - 22,
            top: tapRect.y + tapRect.h / 2 - 22,
            width: 44,
            height: 44,
            borderRadius: "50%",
            background: "rgba(255,255,255,.55)",
            border: "2px solid rgba(255,255,255,.9)",
            opacity: finger,
            transform: `scale(${0.8 + 0.2 * finger})`,
          }}
        />
      )}

      {/* Page dots */}
      <div style={{ position: "absolute", bottom: 132, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 8 }}>
        {[0, 1, 2].map((d) => (
          <div key={d} style={{ width: 7, height: 7, borderRadius: 4, background: d === 0 ? "#fff" : "rgba(255,255,255,.4)" }} />
        ))}
      </div>

      {/* Dock */}
      <div
        style={{
          position: "absolute",
          left: 12,
          right: 12,
          bottom: 22,
          height: 92,
          borderRadius: 34,
          background: "rgba(255,255,255,.2)",
          backdropFilter: "blur(20px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
          padding: "0 10px",
        }}
      >
        {dock.slice(0, 4).map((app, i) => (
          <AppTile key={app.id + i} app={app} size={HOME_GRID.tile} />
        ))}
      </div>
      <HomeIndicator />
    </div>
  );
};
