// The phone that shows a shop's tools at work: each screen comes up at its frame; the same tool slides on in place, a new
// tool opens out of its icon on the home screen. Nobody taps the phone: it only shows what happened. Payment providers
// (MoMo, ZaloPay, SePay) and a configurable home.
import React, { type ReactNode } from "react";
import { progress } from "../core/anim";
import { AppIcon } from "./brand";
import { PROVIDERS, type Provider, type ProviderKey } from "./registry";
import { SePayScreen, type SePayWords } from "./sepay";
import { BankReceiptScreen, CrmRecordScreen, GmailScreen, MisaBooksScreen, ZaloChatScreen, type BankLook, type ToolWords } from "./tool-screens";
import { MOMO_LOOK, WalletPayFlow, ZALOPAY_LOOK, type WalletWords } from "./wallet";

/** One screen of the phone. */
export type PhoneScreen =
  | { readonly app: "zalo" | "gmail" | "misa" | "crm"; readonly at: number; readonly words: ToolWords }
  | { readonly app: "vietinbank"; readonly at: number; readonly words: ToolWords; readonly look?: BankLook }
  | { readonly app: "momo" | "zalopay"; readonly at: number; readonly words: WalletWords }
  | { readonly app: "sepay"; readonly at: number; readonly words: SePayWords };

export type PhoneApp = PhoneScreen["app"];

/** The default home screen: the apps in their places, four to a row. */
export const DEFAULT_HOME: ReadonlyArray<ProviderKey> = ["zalo", "gmail", "vietinbank", "misa", "momo", "zalopay", "sepay", "crm"];

const iconAt = (home: ReadonlyArray<ProviderKey>, app: ProviderKey): { x: number; y: number } => {
  const index = Math.max(0, home.indexOf(app));
  return { x: 59 + (index % 4) * 91, y: 150 + Math.floor(index / 4) * 104 };
};

/** The home screen between two tools: the apps with their icons and names; the next one is pressed and opens. */
export const HomeScreen = (props: { readonly frame: number; readonly at: number; readonly app: ProviderKey; readonly home?: ReadonlyArray<ProviderKey>; readonly wallpaper?: string }) => {
  const f = props.frame;
  const home = props.home ?? DEFAULT_HOME;
  const shown = progress(f, props.at - 20, props.at - 12) * (1 - progress(f, props.at + 8, props.at + 12));
  if (shown <= 0) return null;
  const press = Math.sin(progress(f, props.at - 6, props.at + 2) * Math.PI);
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 4, opacity: shown, background: props.wallpaper ?? "linear-gradient(165deg, #23407A 0%, #121A33 55%, #3A1F4F 100%)" }}>
      {home.map((key) => {
        const pos = iconAt(home, key);
        const isNext = key === props.app;
        return (
          <span
            key={key}
            style={{
              position: "absolute",
              left: pos.x - 40,
              top: pos.y - 31,
              width: 80,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              transform: `scale(${isNext ? 1 - press * 0.12 : 1 - (1 - shown) * 0.1})`,
              filter: isNext ? `brightness(${1 - press * 0.25})` : "none",
            }}
          >
            <AppIcon provider={key} size={62} />
            <span style={{ fontSize: 12, color: "#FFFFFF", textShadow: "0 1px 2px rgba(0,0,0,.4)", whiteSpace: "nowrap" }}>{(PROVIDERS[key] as Provider).name}</span>
          </span>
        );
      })}
    </div>
  );
};

const screenOf = (frame: number, screen: PhoneScreen, fresh: number, dark: boolean): ReactNode => {
  switch (screen.app) {
    case "zalo":
      return <ZaloChatScreen frame={frame} at={screen.at} words={screen.words} fresh={fresh} dark={dark} />;
    case "gmail":
      return <GmailScreen frame={frame} at={screen.at} words={screen.words} dark={dark} />;
    case "misa":
      return <MisaBooksScreen frame={frame} at={screen.at} words={screen.words} />;
    case "crm":
      return <CrmRecordScreen frame={frame} at={screen.at} words={screen.words} dark={dark} />;
    case "vietinbank":
      return <BankReceiptScreen frame={frame} at={screen.at} words={screen.words} look={screen.look} />;
    case "momo":
      return <WalletPayFlow frame={frame} at={screen.at} words={screen.words} look={MOMO_LOOK} />;
    case "zalopay":
      return <WalletPayFlow frame={frame} at={screen.at} words={screen.words} look={ZALOPAY_LOOK} />;
    case "sepay":
      return <SePayScreen frame={frame} at={screen.at} words={screen.words} />;
  }
};

/**
 * Whether the status bar should be drawn black at a frame: over a tool whose top is light. The chat's, the bank's and the
 * books' heads are coloured and the home screen is dark, so the bar stays white over them, and over every tool in dark.
 */
export const isStatusInkDark = (screens: ReadonlyArray<PhoneScreen>, frame: number, dark = false): boolean => {
  if (dark) return false;
  if (screens.some((screen, index) => index > 0 && screens[index - 1]?.app !== screen.app && frame >= screen.at - 14 && frame < screen.at + 6)) return false;
  let current: PhoneApp | undefined;
  for (const screen of screens) if (frame >= screen.at) current = screen.app;
  return current === "gmail" || current === "crm" || current === "momo" || current === "zalopay" || current === "sepay";
};

/** The phone's screens over time (draw it inside a PhoneFrame). */
export const ToolPhone = (props: { readonly frame: number; readonly screens: ReadonlyArray<PhoneScreen>; readonly dark?: boolean; readonly home?: ReadonlyArray<ProviderKey> }) => {
  const f = props.frame;
  const home = props.home ?? DEFAULT_HOME;
  let shown = -1;
  props.screens.forEach((screen, index) => {
    if (f >= screen.at) shown = index;
  });
  return (
    <div style={{ position: "absolute", inset: 0, background: "#E2E9F1" }}>
      {props.screens.map((screen, index) => {
        if (index < shown - 1 || index > shown) return null;
        const slide = index === 0 ? 1 : progress(f, screen.at, screen.at + 12);
        const isNewApp = index > 0 && props.screens[index - 1]?.app !== screen.app;
        const icon = iconAt(home, screen.app);
        const open = 1 - (1 - slide) ** 3;
        // chat lines a screen shares with the previous screen of the same chat stand still; the rest arrive
        let fresh = 0;
        if (screen.app === "zalo") {
          const before = props.screens
            .slice(0, index)
            .reverse()
            .find((other) => other.app === "zalo" && (other.words as ToolWords).title === screen.words.title) as { words: ToolWords } | undefined;
          if (before !== undefined) {
            const first = screen.words.lines.findIndex((line, at) => before.words.lines[at]?.text !== line.text);
            fresh = first === -1 ? screen.words.lines.length : first;
          }
        }
        return (
          <div
            key={`${screen.app}-${screen.at}`}
            style={{
              position: "absolute",
              inset: 0,
              zIndex: isNewApp && f < screen.at + 14 ? 5 : 1,
              ...(isNewApp
                ? { transformOrigin: `${icon.x}px ${icon.y}px`, transform: `scale(${0.16 + open * 0.84})`, borderRadius: (1 - open) * 60, overflow: "hidden", opacity: Math.min(1, open * 3) }
                : { transform: `translateX(${(1 - slide) * 390}px)` }),
            }}
          >
            {screenOf(f, screen, fresh, props.dark ?? false)}
          </div>
        );
      })}
      {props.screens.map((screen, index) =>
        index > 0 && props.screens[index - 1]?.app !== screen.app ? <HomeScreen key={`home-${screen.at}`} frame={f} at={screen.at} app={screen.app} home={home} /> : null,
      )}
    </div>
  );
};
