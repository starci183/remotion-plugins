// The two device frames every chat skin (and the phone apps) is drawn in.
// They own only the hardware: the phone's bezel, camera island, status bar and home indicator; the desktop's window bar and
// an optional left rail. What runs inside is the caller's children. Keep these exports stable: other folders import them.
//
// PhoneFrame: the screen is 390x844 CSS px inside a 14px dark bezel (418x872 overall).
// Coordinates inside `children` are the screen's own px below the status bar.
// DesktopWindow: 1280x960 overall, a 40px window bar on top, the
// optional rail on the left and the children filling the rest.
import type { CSSProperties, ReactNode } from "react";
import { Battery100Icon, SignalIcon, WifiIcon } from "@heroicons/react/24/outline";

/** The phone's screen in CSS px, and the bezel around it (same numbers as PhoneChat.tsx). */
export const PHONE_SCREEN = { width: 390, height: 844 } as const;
export const PHONE_BEZEL = 14;
/** The phone's status bar and home-indicator strip heights, so callers can lay out the space between them. */
export const PHONE_STATUS_H = 50;
export const PHONE_HOME_H = 34;

/** The desktop window's overall size (WebFrame's) and its bar height. */
export const DESKTOP_WINDOW = { width: 1280, height: 960 } as const;
export const DESKTOP_BAR_H = 40;

const DEVICE_FONT = "'Inter Variable', Inter, system-ui, sans-serif";

/** A square icon style: the size, the colour, never shrinking in a flex row. */
const iconStyle = (size: number, color: string): CSSProperties => ({ width: size, height: size, color, flexShrink: 0 });

export interface PhoneFrameProps {
  /** The app's screen below the status bar and above the home strip (a flex column fills 390 wide). */
  readonly children?: ReactNode;
  /** Uniform scale of the whole phone (1 = 418x872 overall). The outer box keeps the scaled size, so it lays out right. */
  readonly scale?: number;
  /** The clock on the status bar. */
  readonly clock?: string;
  /** Status bar background (any CSS background) and its foreground (clock and icons). */
  readonly statusBg?: string;
  readonly statusFg?: string;
  /** The home strip background (usually the app's composer or tab bar colour) and the indicator colour (on a bare thin screen too). */
  readonly homeBg?: string;
  readonly homeFg?: string;
  /** The screen's own background behind the children. */
  readonly screenBg?: string;
  /**
   * Bare: no status bar and no home strip; the children get the whole 390x844 screen (they draw their own status bar).
   * The bezel and the camera island stay, drawn on top of the children.
   */
  readonly bare?: boolean;
  /** The reel's thin iPhone: a 6 px bezel, a titanium edge and the Dynamic Island, as the landing's phone frame draws it. */
  readonly thin?: boolean;
  readonly style?: CSSProperties;
}

/** The camera island alone (drawn over a bare screen, where no status bar holds it). */
const CameraIsland = (props: { readonly thin?: boolean }) =>
  props.thin === true ? (
    <div style={{ position: "absolute", left: "50%", top: 11, width: 84, height: 36, marginLeft: -42, borderRadius: 18, background: "#000000", zIndex: 10 }} />
  ) : (
    <div style={{ position: "absolute", left: "50%", top: 11, width: 120, height: 34, marginLeft: -60, borderRadius: 20, background: "#0B0B0F", zIndex: 10 }} />
  );

/** The status bar: the clock on the left, signal, wifi and battery on the right, around the camera island. */
const StatusBar = (props: { readonly clock: string; readonly bg: string; readonly fg: string; readonly thin?: boolean }) => (
  <div style={{ height: PHONE_STATUS_H, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 30px 0 36px", position: "relative", background: props.bg }}>
    <span style={{ fontSize: 16, fontWeight: 600, color: props.fg, letterSpacing: -0.2 }}>{props.clock}</span>
    {props.thin === true ? (
      <div style={{ position: "absolute", left: "50%", top: 11, width: 84, height: 36, marginLeft: -42, borderRadius: 18, background: "#000000" }} />
    ) : (
      <div style={{ position: "absolute", left: "50%", top: 11, width: 120, height: 34, marginLeft: -60, borderRadius: 20, background: "#0B0B0F" }} />
    )}
    <span style={{ display: "flex", gap: 5, alignItems: "center" }}>
      <SignalIcon style={iconStyle(17, props.fg)} strokeWidth={2.2} />
      <WifiIcon style={iconStyle(17, props.fg)} strokeWidth={2.2} />
      <Battery100Icon style={iconStyle(24, props.fg)} strokeWidth={1.8} />
    </span>
  </div>
);

/** One phone: bezel, status bar, the children as the app, and the home indicator strip. */
export const PhoneFrame = (props: PhoneFrameProps) => {
  const scale = props.scale ?? 1;
  const thin = props.thin === true;
  const bezel = thin ? 6 : PHONE_BEZEL;
  const outerW = PHONE_SCREEN.width + bezel * 2;
  const outerH = PHONE_SCREEN.height + bezel * 2;
  const radius = thin ? Math.round(outerW * 0.159) : 62;
  return (
    // the outer box holds the scaled size so flex and grid parents place the phone by what is seen
    <div style={{ width: outerW * scale, height: outerH * scale, flexShrink: 0, ...props.style }}>
      <div
        style={{
          width: outerW,
          height: outerH,
          padding: bezel,
          borderRadius: radius,
          background: thin ? "#050506" : "#16181D",
          boxShadow: thin ? "0 0 0 2.5px #2E3238, 0 0 0 3.5px #8A9099, 0 0 0 5px #3A3F47, 0 50px 90px -30px rgba(17,24,39,.55)" : "0 0 0 2px #3A3F4A, 0 30px 70px rgba(17,24,39,0.35)",
          boxSizing: "border-box",
          fontFamily: DEVICE_FONT,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
        }}
      >
        <div
          data-phone-screen="true"
          style={{ width: PHONE_SCREEN.width, height: PHONE_SCREEN.height, borderRadius: thin ? radius - bezel : 48, overflow: "hidden", background: props.screenBg ?? "#FFFFFF", display: "flex", flexDirection: "column", position: "relative" }}
        >
          {props.bare === true ? null : <StatusBar thin={thin} clock={props.clock ?? "9:41"} bg={props.statusBg ?? "#FFFFFF"} fg={props.statusFg ?? "#111827"} />}
          <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", position: "relative" }}>{props.children}</div>
          {props.bare === true ? (
            <>
              <CameraIsland thin={thin} />
              {thin ? <div style={{ position: "absolute", left: 128, bottom: 8, width: 134, height: 5, borderRadius: 3, background: props.homeFg ?? "#000000", zIndex: 10 }} /> : null}
            </>
          ) : (
            <div style={{ height: PHONE_HOME_H, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: props.homeBg ?? "#FFFFFF" }}>
              <div style={{ width: 134, height: 5, borderRadius: 3, background: props.homeFg ?? "#111827" }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export interface DesktopWindowProps {
  /** The app's main pane, right of the rail (a flex column). */
  readonly children?: ReactNode;
  /** An optional left rail (conversation list, icon bar); it sets its own width. */
  readonly rail?: ReactNode;
  /** A neutral title in the window bar's middle (never an app's brand name). */
  readonly title?: string;
  /** Window bar background and its title colour. */
  readonly barBg?: string;
  readonly barFg?: string;
  /** The window's body background. */
  readonly bg?: string;
  /** Draw the neutral window bar on top (default true); off, the app starts at its own top bar. */
  readonly bar?: boolean;
  /** Uniform scale (1 = 1280x960). The outer box keeps the scaled size. */
  readonly scale?: number;
  readonly style?: CSSProperties;
}

/** One desktop app window: a neutral bar with three dots, then the rail and the main pane. */
export const DesktopWindow = (props: DesktopWindowProps) => {
  const scale = props.scale ?? 1;
  return (
    <div style={{ width: DESKTOP_WINDOW.width * scale, height: DESKTOP_WINDOW.height * scale, flexShrink: 0, ...props.style }}>
      <div
        style={{
          width: DESKTOP_WINDOW.width,
          height: DESKTOP_WINDOW.height,
          borderRadius: props.bar === false ? 12 : 14,
          overflow: "hidden",
          background: props.bg ?? "#FFFFFF",
          boxShadow: props.bar === false ? "0 40px 90px -30px rgba(17,24,39,.45), 0 0 0 1px rgba(17,24,39,.08)" : "0 0 0 1px rgba(17,24,39,0.14), 0 24px 64px rgba(17,24,39,0.18)",
          display: "flex",
          flexDirection: "column",
          fontFamily: DEVICE_FONT,
          transform: `scale(${scale})`,
          transformOrigin: "0 0",
        }}
      >
        {/* the window bar: three neutral dots and an optional title; no app mark */}
        {props.bar === false ? null : (
        <div style={{ height: DESKTOP_BAR_H, flexShrink: 0, display: "flex", alignItems: "center", gap: 8, padding: "0 16px", background: props.barBg ?? "#ECEAE4", borderBottom: "1px solid rgba(17,24,39,0.10)", position: "relative" }}>
          {[0, 1, 2].map((dot) => (
            <span key={dot} style={{ width: 12, height: 12, borderRadius: 6, background: "rgba(17,24,39,0.18)" }} />
          ))}
          {props.title === undefined ? null : (
            <span style={{ position: "absolute", left: 120, right: 120, textAlign: "center", fontSize: 13.5, fontWeight: 500, color: props.barFg ?? "#4B5563", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{props.title}</span>
          )}
        </div>
        )}
        <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
          {props.rail === undefined || props.rail === null ? null : <div style={{ flexShrink: 0, height: "100%", display: "flex" }}>{props.rail}</div>}
          <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", position: "relative" }}>{props.children}</div>
        </div>
      </div>
    </div>
  );
};
