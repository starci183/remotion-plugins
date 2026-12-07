// Phone system layer: the shared pieces every OS-level component uses.
// - the screen size (390x844, every component fills a parent of that size),
// - the app descriptor type and the preset apps (neutral names, colour + heroicon, never a real logo),
// - the notification item type and the one notification card the lock screen, banner and shade all draw,
// - the default wallpaper, and `stepFromFrames`, which turns frames into the fractional `step` the stacks read.
// The look is a neutral modern phone: no vendor branding, no copied system chrome.
import React from "react";
import { spring } from "remotion";
import {
  BuildingLibraryIcon,
  CalculatorIcon,
  CalendarDaysIcon,
  CameraIcon,
  ChatBubbleOvalLeftEllipsisIcon,
  ClockIcon,
  Cog6ToothIcon,
  EnvelopeIcon,
  GlobeAltIcon,
  MapIcon,
  MusicalNoteIcon,
  PencilSquareIcon,
  PhoneIcon,
  PhotoIcon,
  ShoppingBagIcon,
  SparklesIcon,
  SunIcon,
  WalletIcon,
} from "@heroicons/react/24/solid";
import { APP_FONT as FONT } from "../../core/theme";

/** The phone screen every system component is drawn for (CSS px). */
export const SCREEN = { w: 390, h: 844, radius: 44 } as const;

/** The font of every system label (the films' one font). */
export const SYS_FONT = FONT;

/** Any heroicon component (outline or solid, 20 or 24); typed off one icon so props and ref match exactly. */
export type HeroIcon = typeof WalletIcon;

/** One app as the phone shows it: a short Vietnamese name, a tile colour and a heroicon drawn white on it. */
export type PhoneApp = {
  /** Stable key (used for React keys and lookups). */
  id: string;
  /** Short label under the tile and on notifications, e.g. "Ngân hàng". */
  name: string;
  /** Tile background colour. */
  color: string;
  /** Heroicon drawn on the tile. */
  icon: HeroIcon;
  /** Icon colour on the tile (default white). */
  ink?: string;
  /** A real mark drawn instead of the heroicon (a film's own product mark). Gets the mark size. */
  mark?: (size: number) => React.ReactNode;
};

/** One notification: which app sent it, the bold title, the body (clamped to two lines) and a relative time. */
export type PhoneNotification = {
  app: PhoneApp;
  title: string;
  body: string;
  /** Right-aligned time label, e.g. "bây giờ", "2 phút trước". Default "bây giờ". */
  time?: string;
};

// ---------------------------------------------------------------------------------------------------------------
// Preset apps. The four a product film needs (wallet, bank, chat, an assistant) plus neutral fillers.
// Names are generic Vietnamese words; a film adds its own product as a PhoneApp (with `mark` for its logo).
// ---------------------------------------------------------------------------------------------------------------

/** E-wallet app (pink). */
export const APP_WALLET: PhoneApp = { id: "wallet", name: "Ví", color: "#A50064", icon: WalletIcon };
/** Bank app (green). */
export const APP_BANK: PhoneApp = { id: "bank", name: "Ngân hàng", color: "#006B3F", icon: BuildingLibraryIcon };
/** Chat / messenger app (blue). */
export const APP_CHAT: PhoneApp = { id: "chat", name: "Tin nhắn", color: "#0068FF", icon: ChatBubbleOvalLeftEllipsisIcon };
/** An assistant app (indigo); a film swaps in its own product. */
export const APP_ASSISTANT: PhoneApp = { id: "assistant", name: "Trợ lý", color: "#4F46E5", icon: SparklesIcon };

/** Neutral filler apps so a home screen looks lived in. Muted colours so the four film apps stand out. */
export const APP_PHONE: PhoneApp = { id: "phone", name: "Điện thoại", color: "#16A34A", icon: PhoneIcon };
export const APP_CAMERA: PhoneApp = { id: "camera", name: "Máy ảnh", color: "#4B5563", icon: CameraIcon };
export const APP_PHOTOS: PhoneApp = { id: "photos", name: "Ảnh", color: "#F59E0B", icon: PhotoIcon };
export const APP_CALENDAR: PhoneApp = { id: "calendar", name: "Lịch", color: "#EF4444", icon: CalendarDaysIcon };
export const APP_SETTINGS: PhoneApp = { id: "settings", name: "Cài đặt", color: "#6B7280", icon: Cog6ToothIcon };
export const APP_MAPS: PhoneApp = { id: "maps", name: "Bản đồ", color: "#0D9488", icon: MapIcon };
export const APP_CLOCK: PhoneApp = { id: "clock", name: "Đồng hồ", color: "#1F2937", icon: ClockIcon };
export const APP_NOTES: PhoneApp = { id: "notes", name: "Ghi chú", color: "#CA8A04", icon: PencilSquareIcon };
export const APP_CALC: PhoneApp = { id: "calc", name: "Máy tính", color: "#374151", icon: CalculatorIcon };
export const APP_WEATHER: PhoneApp = { id: "weather", name: "Thời tiết", color: "#0EA5E9", icon: SunIcon };
export const APP_MAIL: PhoneApp = { id: "mail", name: "Thư", color: "#2563EB", icon: EnvelopeIcon };
export const APP_MUSIC: PhoneApp = { id: "music", name: "Nhạc", color: "#DB2777", icon: MusicalNoteIcon };
export const APP_BROWSER: PhoneApp = { id: "browser", name: "Trình duyệt", color: "#0284C7", icon: GlobeAltIcon };
export const APP_SHOP: PhoneApp = { id: "shop", name: "Mua sắm", color: "#EA580C", icon: ShoppingBagIcon };

/** The four apps a product film talks about, in one object. */
export const FILM_APPS = { wallet: APP_WALLET, bank: APP_BANK, chat: APP_CHAT, assistant: APP_ASSISTANT } as const;

/** A ready home grid: the film apps on the first row, fillers after. */
export const DEFAULT_HOME_APPS: PhoneApp[] = [
  APP_WALLET, APP_BANK, APP_CHAT, APP_ASSISTANT,
  APP_CALENDAR, APP_PHOTOS, APP_MAPS, APP_WEATHER,
  APP_NOTES, APP_CLOCK, APP_CALC, APP_SHOP,
  APP_MAIL, APP_MUSIC, APP_SETTINGS, APP_CAMERA,
];

/** A ready dock row (bottom bar of the home screen). */
export const DEFAULT_DOCK_APPS: PhoneApp[] = [APP_PHONE, APP_BROWSER, APP_CAMERA, APP_SETTINGS];

// ---------------------------------------------------------------------------------------------------------------
// Drawing helpers
// ---------------------------------------------------------------------------------------------------------------

/** The app's rounded square with its heroicon centred; `size` is the tile edge, the radius follows it. */
export const AppTile = ({ app, size = 60, style }: { app: PhoneApp; size?: number; style?: React.CSSProperties }) => {
  const Icon = app.icon;
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.26,
        // A soft top light keeps flat colours from looking like plain boxes.
        background: `linear-gradient(160deg, rgba(255,255,255,.18), rgba(255,255,255,0) 55%), ${app.color}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        // A white tile (a product mark on white) needs a hairline to stay visible on white cards.
        boxShadow: app.color.toUpperCase() === "#FFFFFF" ? "inset 0 0 0 1px rgba(0,0,0,.08)" : undefined,
        ...style,
      }}
    >
      {app.mark ? app.mark(size * 0.72) : <Icon style={{ width: size * 0.54, height: size * 0.54, color: app.ink ?? "#FFFFFF" }} />}
    </div>
  );
};

/** Visual flavour of a notification card: frosted on the lock screen, solid white for a banner, dark in the shade. */
export type CardTone = "frost" | "solid" | "dark";

/** Fixed card height so stacks can be laid out without measuring text (the body is clamped to two lines). */
export const CARD_H = 96;

/**
 * The one notification card: app tile left; app name and time on the first line; bold title; body in two lines max.
 * Width follows the parent.
 */
export const NotificationCard = ({ item, tone = "frost", style }: { item: PhoneNotification; tone?: CardTone; style?: React.CSSProperties }) => {
  const dark = tone === "dark";
  const bg = tone === "solid" ? "rgba(255,255,255,.97)" : dark ? "rgba(38,40,48,.82)" : "rgba(245,245,247,.78)";
  const ink = dark ? "#FFFFFF" : "#111827";
  const mute = dark ? "rgba(255,255,255,.6)" : "rgba(17,24,39,.55)";
  return (
    <div
      style={{
        height: CARD_H,
        boxSizing: "border-box",
        padding: "12px 14px",
        borderRadius: 22,
        background: bg,
        backdropFilter: tone === "solid" ? undefined : "blur(18px)",
        boxShadow: tone === "solid" ? "0 10px 30px rgba(0,0,0,.22)" : "0 2px 10px rgba(0,0,0,.08)",
        display: "flex",
        gap: 12,
        fontFamily: SYS_FONT,
        color: ink,
        ...style,
      }}
    >
      <AppTile app={item.app} size={38} style={{ marginTop: 2 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: mute, lineHeight: "16px" }}>
          <span style={{ fontWeight: 600, letterSpacing: 0.2 }}>{item.app.name}</span>
          <span>{item.time ?? "bây giờ"}</span>
        </div>
        <div style={{ fontSize: 15, fontWeight: 700, lineHeight: "20px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
          {item.title}
        </div>
        <div
          style={{
            fontSize: 14,
            lineHeight: "19px",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {item.body}
        </div>
      </div>
    </div>
  );
};

/** Default wallpaper: a dark slate-to-wine gradient with two soft light blobs. Pass a CSS background to override. */
export const DEFAULT_WALLPAPER =
  "radial-gradient(60% 40% at 80% 18%, rgba(244,114,182,.35), rgba(244,114,182,0) 70%)," +
  "radial-gradient(70% 45% at 15% 85%, rgba(56,189,248,.28), rgba(56,189,248,0) 70%)," +
  "linear-gradient(165deg, #0F172A 0%, #312E52 48%, #6B1530 100%)";

/** Fills the screen with a wallpaper (any CSS background value). */
export const Wallpaper = ({ background = DEFAULT_WALLPAPER }: { background?: string }) => (
  <div style={{ position: "absolute", inset: 0, background }} />
);

/** The thin bar at the bottom of every screen that means "swipe up to go home". */
export const HomeIndicator = ({ dark = true }: { dark?: boolean }) => (
  <div
    style={{
      position: "absolute",
      bottom: 8,
      left: "50%",
      width: 134,
      height: 5,
      marginLeft: -67,
      borderRadius: 3,
      background: dark ? "rgba(255,255,255,.85)" : "rgba(17,24,39,.85)",
    }}
  />
);

/**
 * Turns frames into a fractional `step` for LockScreen / NotificationShade: each start frame in `ats` adds one
 * spring (0 to 1, about 0.5 s), so step 2.4 means two cards are in and the third is 40 % of the way.
 * Example: `step={stepFromFrames(frame, fps, [10, 40, 70])}`.
 */
export const stepFromFrames = (frame: number, fps: number, ats: number[]) =>
  ats.reduce((sum, at) => sum + (frame < at ? 0 : spring({ frame: frame - at, fps, config: { damping: 200, mass: 0.7 } })), 0);

/** Clamps x into [0, 1]. */
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
