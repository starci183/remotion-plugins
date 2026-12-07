// Notification shade: the panel pulled down from the top edge over any screen. A dimmed, blurred backdrop; a header
// with the clock and date; a row of round quick toggles and a brightness bar; then the notification list.
// `step` runs 0..1: at 0 the shade is fully up (not drawn), at 1 fully down. The cards cascade in during the second
// half of the pull, so a single `stepFromFrames(frame, fps, [at])` gives the whole gesture.
import React from "react";
import { interpolate } from "remotion";
import { BellSlashIcon, MoonIcon, SignalIcon, SunIcon, WifiIcon } from "@heroicons/react/24/solid";
import { StatusBar } from "./StatusBar";
import { CARD_H, clamp01, NotificationCard, PhoneNotification, SYS_FONT } from "./parts";

export type NotificationShadeProps = {
  /** Notifications, newest first (top of the list). */
  items: PhoneNotification[];
  /** Pull progress 0..1 (see file comment). Default 1. */
  step?: number;
  /** Clock text in the header (default "08:30"). */
  clock?: string;
  /** Date text in the header (default "Thứ Hai, 8 tháng 12"). */
  date?: string;
};

/** Quick toggles: icon, label, on/off. Neutral settings only. */
const TOGGLES = [
  { Icon: WifiIcon, label: "Wi-Fi", on: true },
  { Icon: SignalIcon, label: "Dữ liệu", on: true },
  { Icon: BellSlashIcon, label: "Im lặng", on: false },
  { Icon: MoonIcon, label: "Ban đêm", on: false },
];

const GAP = 10;

/** The shade. Fills a 390x844 parent; draw it above the screen it covers. */
export const NotificationShade = ({ items, step = 1, clock = "08:30", date = "Thứ Hai, 8 tháng 12" }: NotificationShadeProps) => {
  const p = clamp01(step);
  if (p <= 0) return null;
  // The panel slides from -844 to 0; the backdrop fades with it.
  const y = interpolate(p, [0, 1], [-844, 0]);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", zIndex: 90, fontFamily: SYS_FONT, color: "#fff" }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(8,10,18,.55)", backdropFilter: `blur(${24 * p}px)`, opacity: p }} />
      <div style={{ position: "absolute", inset: 0, transform: `translateY(${y}px)` }}>
        <div style={{ position: "absolute", inset: 0, background: "rgba(14,16,24,.78)" }} />
        <StatusBar clock={clock} dark hideClock />

        {/* Header: clock and date */}
        <div style={{ position: "absolute", top: 50, left: 24, right: 24, display: "flex", alignItems: "baseline", gap: 12 }}>
          <span style={{ fontSize: 40, fontWeight: 300, letterSpacing: -1 }}>{clock}</span>
          <span style={{ fontSize: 15, opacity: 0.75 }}>{date}</span>
        </div>

        {/* Quick toggles */}
        <div style={{ position: "absolute", top: 118, left: 24, right: 24, display: "flex", justifyContent: "space-between" }}>
          {TOGGLES.map(({ Icon, label, on }) => (
            <div key={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, width: 72 }}>
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 28,
                  background: on ? "#3B82F6" : "rgba(255,255,255,.14)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon style={{ width: 24, height: 24, color: "#fff" }} />
              </div>
              <span style={{ fontSize: 12, opacity: 0.8 }}>{label}</span>
            </div>
          ))}
        </div>

        {/* Brightness bar */}
        <div style={{ position: "absolute", top: 214, left: 24, right: 24, height: 40, borderRadius: 20, background: "rgba(255,255,255,.14)", overflow: "hidden" }}>
          <div style={{ width: "62%", height: "100%", background: "rgba(255,255,255,.88)", borderRadius: 20 }} />
          <SunIcon style={{ position: "absolute", left: 12, top: 9, width: 22, height: 22, color: "#374151" }} />
        </div>

        {/* Section title */}
        <div style={{ position: "absolute", top: 276, left: 26, right: 26, display: "flex", justifyContent: "space-between", fontSize: 14 }}>
          <span style={{ fontWeight: 600 }}>Thông báo</span>
          <span style={{ opacity: 0.6 }}>Xóa tất cả</span>
        </div>

        {/* Cards cascade in over the second half of the pull. */}
        {items.map((n, i) => {
          const q = clamp01((p - 0.45 - i * 0.08) / 0.4);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 12,
                right: 12,
                top: 306 + i * (CARD_H + GAP),
                opacity: q,
                transform: `translateY(${(1 - q) * -16}px)`,
              }}
            >
              <NotificationCard item={n} tone="dark" />
            </div>
          );
        })}

        {/* The grab handle at the shade's lower edge */}
        <div style={{ position: "absolute", bottom: 14, left: "50%", width: 44, height: 5, marginLeft: -22, borderRadius: 3, background: "rgba(255,255,255,.5)" }} />
      </div>
    </div>
  );
};
