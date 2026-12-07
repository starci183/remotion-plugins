// Lock screen: wallpaper, status bar, a small lock, the date and a big clock, then a stack of notification cards.
// Cards arrive one per `step`: the newest slides in at the top and pushes the older ones down, like a real phone.
// `step` is fractional (drive it with `stepFromFrames(frame, fps, [..starts])`): step 1.5 means card 1 is in and
// card 2 is halfway in. Bottom: flashlight and camera buttons, and the home indicator.
import React from "react";
import { Easing, interpolate } from "remotion";
import { CameraIcon, LightBulbIcon, LockClosedIcon } from "@heroicons/react/24/solid";
import { StatusBar } from "./StatusBar";
import { CARD_H, clamp01, HomeIndicator, NotificationCard, PhoneNotification, SYS_FONT, Wallpaper } from "./parts";

export type LockScreenProps = {
  /** Clock text, e.g. "08:30" (shown big and in the status bar). */
  clock: string;
  /** Date line above the clock, e.g. "Thứ Hai, 8 tháng 12". */
  date: string;
  /** Any CSS background; default the neutral slate-to-wine gradient. */
  wallpaper?: string;
  /** Notifications in arrival order (index 0 arrives first, ends lowest in the stack). */
  notifications: PhoneNotification[];
  /** How many have arrived; fractional for the slide (see file comment). Default: all. */
  step?: number;
};

/** Vertical gap between stacked cards. */
const GAP = 10;
/** Top of the card stack (below the big clock). */
const STACK_TOP = 292;

const easeOut = Easing.bezier(0.2, 0.8, 0.2, 1);

/** The lock screen. Fills a 390x844 parent. */
export const LockScreen = ({ clock, date, wallpaper, notifications, step }: LockScreenProps) => {
  const s = step ?? notifications.length;
  // Progress of each card 0..1 (card i starts arriving when step passes i).
  const prog = notifications.map((_, i) => easeOut(clamp01(s - i)));
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", fontFamily: SYS_FONT, color: "#fff" }}>
      <Wallpaper background={wallpaper} />
      <StatusBar clock={clock} dark />

      {/* Lock, date, big clock */}
      <div style={{ position: "absolute", top: 62, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <LockClosedIcon style={{ width: 22, height: 22, opacity: 0.9 }} />
        <div style={{ marginTop: 14, fontSize: 19, fontWeight: 500, opacity: 0.92 }}>{date}</div>
        <div style={{ fontSize: 96, fontWeight: 300, lineHeight: "104px", letterSpacing: -2, textShadow: "0 2px 16px rgba(0,0,0,.18)" }}>{clock}</div>
      </div>

      {/* Card stack: card i sits below every card that arrived after it, by that card's progress. */}
      {notifications.map((n, i) => {
        const p = prog[i];
        if (p <= 0) return null;
        const pushedBy = prog.slice(i + 1).reduce((sum, q) => sum + q, 0);
        const y = STACK_TOP + pushedBy * (CARD_H + GAP);
        // Arriving card drops in from 40px above, fades and grows from 0.94.
        const dy = interpolate(p, [0, 1], [-40, 0]);
        const sc = interpolate(p, [0, 1], [0.94, 1]);
        return (
          <div
            key={i}
            style={{ position: "absolute", left: 12, right: 12, top: y, opacity: p, transform: `translateY(${dy}px) scale(${sc})` }}
          >
            <NotificationCard item={n} tone="frost" />
          </div>
        );
      })}

      {/* Flashlight and camera shortcuts */}
      {[{ Icon: LightBulbIcon, left: 46 }, { Icon: CameraIcon, left: 390 - 46 - 50 }].map(({ Icon, left }) => (
        <div
          key={left}
          style={{
            position: "absolute",
            bottom: 46,
            left,
            width: 50,
            height: 50,
            borderRadius: 25,
            background: "rgba(255,255,255,.18)",
            backdropFilter: "blur(12px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Icon style={{ width: 22, height: 22, color: "#fff" }} />
        </div>
      ))}
      <HomeIndicator />
    </div>
  );
};
