// Device frames: an iPhone (18 Pro proportions) around a 390x848 screen, and a desktop browser window around a page drawn
// at its own pixels. The stage position is a prop.
import React, { type CSSProperties, type ReactNode } from "react";
import { Glyph } from "./glyph";
import { PHONE_FONT } from "./theme";

/** The phone's screen in its own pixels (a 6.3 inch iPhone: 390 wide, 848 tall), with its status bar and home strip. */
export const PHONE_SCREEN = { width: 390, height: 848, status: 54, home: 34 } as const;

/** The thin, even bezel. */
const BEZEL = 6;

/** The iOS status bar: the time in the left ear, signal, Wi-Fi and battery in the right one. */
export const PhoneStatusBar = (props: { readonly time: string; readonly dark: boolean }) => {
  const ink = props.dark ? "#000000" : "#FFFFFF";
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: PHONE_SCREEN.width, height: PHONE_SCREEN.status, color: ink, zIndex: 5 }}>
      <span style={{ position: "absolute", left: 0, width: 138, top: 18, textAlign: "center", fontSize: 17, fontWeight: 600, letterSpacing: -0.2, fontFamily: PHONE_FONT }}>
        {props.time}
      </span>
      <span style={{ position: "absolute", right: 30, top: 22, display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ display: "flex", alignItems: "flex-end", gap: 1.6 }}>
          {[4, 6.5, 9, 11.5].map((bar) => (
            <i key={bar} style={{ width: 3, height: bar, borderRadius: 1, background: ink }} />
          ))}
        </span>
        <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden="true">
          <path d="M8 11.2 5.6 8.8a3.4 3.4 0 0 1 4.8 0z M3.4 6.6a6.5 6.5 0 0 1 9.2 0l-1.1 1.1a5 5 0 0 0-7 0z M1.2 4.4a9.6 9.6 0 0 1 13.6 0l-1.1 1.1a8 8 0 0 0-11.4 0z" fill={ink} />
        </svg>
        <span style={{ position: "relative", width: 25, height: 12, boxSizing: "border-box", borderRadius: 4, border: `1px solid ${ink}`, opacity: 0.95, padding: 1.5 }}>
          <i style={{ display: "block", width: "78%", height: "100%", borderRadius: 2, background: ink }} />
          <i style={{ position: "absolute", right: -3.5, top: 3.5, width: 2, height: 4, borderRadius: "0 1px 1px 0", background: ink, opacity: 0.5 }} />
        </span>
      </span>
    </div>
  );
};

/** A button on the frame's edge. */
const Key = (props: { readonly side: "left" | "right"; readonly top: number; readonly height: number }) => (
  <i
    style={{
      position: "absolute",
      [props.side]: -2.5,
      top: props.top,
      width: 3,
      height: props.height,
      borderRadius: 2,
      background: "linear-gradient(90deg, #3B4048, #6B717B, #3B4048)",
    }}
  />
);

export type PhoneFrameProps = {
  /** Where the phone stands on the stage and how wide it is (the height keeps the phone's ratio unless given). */
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height?: number;
  /** The clock of the status bar. */
  readonly time?: string;
  /** Status bar ink: true draws it black (over a light app). */
  readonly darkStatus?: boolean;
  readonly style?: CSSProperties;
  readonly children: ReactNode;
};

/** The phone's outer height for a given outer width, keeping the screen's ratio. */
export const phoneHeightFor = (width: number): number => Math.round(((width - BEZEL * 2) * PHONE_SCREEN.height) / PHONE_SCREEN.width + BEZEL * 2);

/**
 * An iPhone on the stage: a titanium frame with its buttons, a thin even bezel, the screen's round corners, the Dynamic
 * Island, the iOS status bar, the app it shows (children drawn at 390x848) and the home indicator.
 */
export const PhoneFrame = (props: PhoneFrameProps) => {
  const height = props.height ?? phoneHeightFor(props.width);
  const scale = (props.width - BEZEL * 2) / PHONE_SCREEN.width;
  const radius = Math.round(props.width * 0.159);
  return (
    <div
      style={{
        position: "absolute",
        left: props.x,
        top: props.y,
        width: props.width,
        height,
        boxSizing: "border-box",
        borderRadius: radius,
        padding: BEZEL,
        background: "#050506",
        boxShadow: "0 0 0 2.5px #2E3238, 0 0 0 3.5px #8A9099, 0 0 0 5px #3A3F47, 0 50px 90px -30px rgba(17,24,39,.55)",
        ...props.style,
      }}
    >
      <Key side="left" top={height * 0.168} height={height * 0.036} />
      <Key side="left" top={height * 0.237} height={height * 0.068} />
      <Key side="left" top={height * 0.321} height={height * 0.068} />
      <Key side="right" top={height * 0.276} height={height * 0.104} />
      <Key side="right" top={height * 0.535} height={height * 0.055} />
      <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: radius - BEZEL, overflow: "hidden", background: "#E2E9F1" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: PHONE_SCREEN.width, height: PHONE_SCREEN.height, transform: `scale(${scale})`, transformOrigin: "0 0", fontFamily: PHONE_FONT }}>
          {props.children}
          <PhoneStatusBar time={props.time ?? "9:41"} dark={props.darkStatus ?? false} />
          <i style={{ position: "absolute", left: PHONE_SCREEN.width / 2 - 42, top: 11, width: 84, height: 36, borderRadius: 18, background: "#000000", zIndex: 6 }} />
          <i style={{ position: "absolute", left: PHONE_SCREEN.width / 2 - 67, bottom: 8, width: 134, height: 5, borderRadius: 3, background: "#000000", zIndex: 6 }} />
        </div>
      </div>
    </div>
  );
};

/** The browser bar's height on the stage. */
export const BROWSER_BAR = 38;

export type BrowserFrameProps = {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  /** The address the bar shows ("app.example.com/orders"). */
  readonly address: string;
  /** The page's own width in pixels; it is scaled into the window. */
  readonly viewWidth?: number;
  /** Colours of the window: light by default. */
  readonly look?: { readonly bar: string; readonly page: string; readonly border: string; readonly muted: string };
  readonly style?: CSSProperties;
  readonly children: ReactNode;
};

const LIGHT_WINDOW = { bar: "#F3F4F6", page: "#FFFFFF", border: "#E5E7EB", muted: "#6B7280" } as const;

/** The page's own height inside a browser window of a given stage size. */
export const browserViewHeight = (width: number, height: number, viewWidth = 1200): number => Math.round(((height - BROWSER_BAR) * viewWidth) / width);

/** A desktop browser window: the three dots, the address with its lock, and the page drawn at `viewWidth` and scaled in. */
export const BrowserFrame = (props: BrowserFrameProps) => {
  const look = props.look ?? LIGHT_WINDOW;
  const viewWidth = props.viewWidth ?? 1200;
  const scale = props.width / viewWidth;
  return (
    <div
      style={{
        position: "absolute",
        left: props.x,
        top: props.y,
        width: props.width,
        height: props.height,
        borderRadius: 14,
        overflow: "hidden",
        background: look.page,
        boxShadow: "0 40px 90px -30px rgba(17,24,39,.45), 0 0 0 1px rgba(17,24,39,.08)",
        ...props.style,
      }}
    >
      <div style={{ height: BROWSER_BAR, display: "flex", alignItems: "center", gap: 14, padding: "0 14px", background: look.bar, borderBottom: `1px solid ${look.border}`, boxSizing: "border-box" }}>
        <span style={{ display: "flex", gap: 7 }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((dot) => (
            <i key={dot} style={{ width: 11, height: 11, borderRadius: 6, background: dot }} />
          ))}
        </span>
        <span
          style={{
            flex: 1,
            maxWidth: 420,
            margin: "0 auto",
            height: 24,
            borderRadius: 12,
            background: look.page,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            fontSize: 12,
            color: look.muted,
            whiteSpace: "nowrap",
          }}
        >
          <Glyph name="lock" size={12} />
          {props.address}
        </span>
        <span style={{ width: 47 }} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: BROWSER_BAR,
          width: viewWidth,
          height: browserViewHeight(props.width, props.height, viewWidth),
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
          overflow: "hidden",
        }}
      >
        {props.children}
      </div>
    </div>
  );
};
