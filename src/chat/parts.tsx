// Parts every skin shares: the avatar, the typing dots, the bubble shell that lays out a text, picture, video or card
// message, the default divider / tool / system rows, and the desktop conversation list. A skin passes its colours in;
// nothing here knows which app it is drawing.
import type { CSSProperties, ReactNode } from "react";
import { Freeze, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { ChevronDownIcon, MagnifyingGlassIcon, PuzzlePieceIcon } from "@heroicons/react/24/outline";
import { PlayIcon } from "@heroicons/react/24/solid";
import type { CardTheme, ChatPerson, MessageItem } from "./script";
import type { RailProps, Skin, SkinCtx } from "./skin";

/** A media path: a URL (http, data, blob) as it is, else a file under the film's public/ (Remotion staticFile). */
export const srcOf = (path: string): string => (/^(https?:|data:|blob:)/.test(path) ? path : staticFile(path));

/** A video message at rest: the clip held on one frame (9:16), a play mark and the length. */
export const VideoStill = (props: { readonly src: string; readonly frame: number; readonly width: number; readonly radius?: number; readonly duration?: string }) => (
  <div style={{ position: "relative", width: props.width, height: Math.round((props.width * 16) / 9), borderRadius: props.radius ?? 12, overflow: "hidden", background: "#0F172A", flexShrink: 0 }}>
    <Freeze frame={props.frame}>
      <OffthreadVideo src={srcOf(props.src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </Freeze>
    <div style={{ position: "absolute", left: "50%", top: "50%", width: 52, height: 52, marginLeft: -26, marginTop: -26, borderRadius: 26, background: "rgba(17,24,39,0.55)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <PlayIcon width={26} height={26} color="#FFFFFF" style={{ marginLeft: 3 }} />
    </div>
    {props.duration === undefined ? null : (
      <div style={{ position: "absolute", right: 8, bottom: 8, padding: "2px 7px", borderRadius: 6, background: "rgba(17,24,39,0.6)", color: "#FFFFFF", fontSize: 12, fontWeight: 500 }}>{props.duration}</div>
    )}
  </div>
);

/** A square icon style: the size, the colour, never shrinking in a flex row. */
export const icon = (size: number, color: string): CSSProperties => ({ width: size, height: size, color, flexShrink: 0 });

/** Soft initials backgrounds, picked by the name so one person keeps one colour across skins. */
const INITIAL_TONES: ReadonlyArray<readonly [string, string]> = [
  ["#DBEAFE", "#1D4ED8"],
  ["#FCE7F3", "#BE185D"],
  ["#DCFCE7", "#15803D"],
  ["#FEF3C7", "#92400E"],
  ["#EDE9FE", "#5B21B6"],
  ["#CCFBF1", "#0F766E"],
];

/** The tone of a name: a stable pick from INITIAL_TONES. */
const toneOf = (name: string): readonly [string, string] => {
  const sum = Array.from(name).reduce((total, char) => total + (char.codePointAt(0) ?? 0), 0);
  return INITIAL_TONES[sum % INITIAL_TONES.length] ?? INITIAL_TONES[0]!;
};

/** Up to two initials of a Vietnamese name: the first and last words ("Cá giống Hồng Phát" gives "CP"). */
export const initialsOf = (name: string): string => {
  const words = name.trim().split(/\s+/).filter((word) => word.length > 0);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? words[words.length - 1]?.[0] ?? "" : "";
  return (first + last).toUpperCase();
};

/** A round avatar: the person's picture on white (a logo mark stays whole), else their initials on a soft tone. */
export const Avatar = (props: { readonly person: ChatPerson; readonly size: number; readonly ring?: string }) => {
  const [bg, fg] = toneOf(props.person.name);
  const box: CSSProperties = {
    width: props.size,
    height: props.size,
    borderRadius: props.size / 2,
    flexShrink: 0,
    overflow: "hidden",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: props.ring === undefined ? undefined : `1px solid ${props.ring}`,
    boxSizing: "border-box",
  };
  return props.person.avatar === undefined ? (
    <div style={{ ...box, background: props.person.color ?? bg, color: fg, fontSize: props.size * 0.38, fontWeight: 600 }}>{initialsOf(props.person.name)}</div>
  ) : (
    <div style={{ ...box, background: "#FFFFFF" }}>
      <Img src={srcOf(props.person.avatar)} style={{ width: "86%", height: "86%", objectFit: "contain" }} />
    </div>
  );
};

/** Three dots breathing in turn (driven by the frame). */
export const TypingDots = (props: { readonly color: string; readonly size?: number }) => {
  const frame = useCurrentFrame();
  const size = props.size ?? 8;
  return (
    <span style={{ display: "inline-flex", gap: size * 0.65, alignItems: "center" }}>
      {[0, 1, 2].map((dot) => (
        <span key={dot} style={{ width: size, height: size, borderRadius: size / 2, background: props.color, opacity: 0.35 + 0.65 * Math.max(0, Math.sin(((frame - dot * 5) / 30) * Math.PI * 2)) }} />
      ))}
    </span>
  );
};

/** The card theme a skin hands to a card item's render function. */
export const cardThemeOf = (skin: Skin, ctx: SkinCtx): CardTheme => ({ accent: ctx.accent, ink: skin.colors.ink, muted: skin.colors.muted, line: skin.colors.line, font: skin.font });

/** A message bubble's widest text width per device. */
export const bubbleMaxWidth = (ctx: SkinCtx): number => (ctx.device === "phone" ? 268 : 520);

/** How a skin paints one bubble; BubbleShell does the layout. */
export interface BubblePaint {
  readonly background: string;
  readonly color: string;
  readonly radius: string | number;
  readonly timeColor: string;
  readonly shadow?: string;
  readonly border?: string;
  readonly fontSize?: number;
  /** Something after the time on own messages (read ticks). */
  readonly after?: ReactNode;
  /** Draw the time inside the bubble (default) or leave it out. */
  readonly showTime?: boolean;
  readonly padding?: string;
}

/** The time line under a message (time plus optional ticks). */
const TimeLine = (props: { readonly time?: string; readonly color: string; readonly after?: ReactNode; readonly align: "flex-start" | "flex-end" }) =>
  props.time === undefined ? null : (
    <div style={{ fontSize: 11.5, color: props.color, marginTop: 4, display: "flex", alignItems: "center", justifyContent: props.align, gap: 3, lineHeight: 1.1 }}>
      {props.time}
      {props.after}
    </div>
  );

/**
 * One message laid out by kind: a text bubble, a picture or video (bare, rounded, time below), or a card (the bubble
 * colour as a frame, the card filling it, the time at its foot). `skin` and `ctx` give the card its theme.
 */
export const BubbleShell = (props: { readonly skin: Skin; readonly ctx: SkinCtx; readonly item: MessageItem; readonly mine: boolean; readonly paint: BubblePaint }) => {
  const { item, paint, ctx } = props;
  const showTime = paint.showTime !== false;
  const align = props.mine ? "flex-end" : "flex-start";
  switch (item.kind) {
    case "text":
      return (
        <div
          style={{
            background: paint.background,
            color: paint.color,
            borderRadius: paint.radius,
            boxShadow: paint.shadow,
            border: paint.border,
            maxWidth: bubbleMaxWidth(ctx),
            padding: paint.padding ?? "9px 13px 7px",
            fontSize: paint.fontSize ?? (ctx.device === "phone" ? 15.5 : 15),
            lineHeight: 1.4,
            boxSizing: "border-box",
          }}
        >
          <div>{item.text}</div>
          {showTime ? <TimeLine time={item.time} color={paint.timeColor} after={props.mine ? paint.after : undefined} align="flex-end" /> : null}
        </div>
      );
    case "image": {
      const width = ctx.device === "phone" ? 200 : 260;
      const ratio = item.ratio ?? "4:5";
      const [w, h] = ratio.split(":").map(Number) as [number, number];
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: align }}>
          <div style={{ width, height: Math.round((width * h) / w), borderRadius: 16, overflow: "hidden", background: "#0F172A" }}>
            <Img src={srcOf(item.file)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          {showTime ? <TimeLine time={item.time} color={props.skin.colors.muted} after={props.mine ? paint.after : undefined} align={align} /> : null}
        </div>
      );
    }
    case "video":
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: align }}>
          <VideoStill src={item.file} frame={item.stillFrame ?? 60} width={ctx.device === "phone" ? 112 : 160} radius={16} duration={item.duration} />
          {showTime ? <TimeLine time={item.time} color={props.skin.colors.muted} after={props.mine ? paint.after : undefined} align={align} /> : null}
        </div>
      );
    case "card": {
      const body = typeof item.card === "function" ? item.card(cardThemeOf(props.skin, ctx)) : item.card;
      return (
        <div
          style={{
            width: item.width ?? (ctx.device === "phone" ? 268 : 340),
            background: paint.background,
            color: paint.color,
            borderRadius: paint.radius,
            boxShadow: paint.shadow,
            border: paint.border,
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          {body}
          {showTime && item.time !== undefined ? (
            <div style={{ padding: "0 14px 8px" }}>
              <TimeLine time={item.time} color={paint.timeColor} after={props.mine ? paint.after : undefined} align="flex-end" />
            </div>
          ) : null}
        </div>
      );
    }
  }
};

/** The default typing bubble: the other side's bubble colour with the dots. */
export const DefaultTyping = (props: { readonly skin: Skin }) => (
  <div style={{ background: props.skin.colors.otherBubble, borderRadius: 18, padding: "13px 16px", display: "flex" }}>
    <TypingDots color={props.skin.colors.muted} />
  </div>
);

/** The default divider: a small centered pill with the date or time. */
export const DefaultDivider = (props: { readonly skin: Skin; readonly text: string; readonly bg?: string; readonly color?: string }) => (
  <div style={{ alignSelf: "center", fontSize: 12, color: props.color ?? props.skin.colors.muted, background: props.bg ?? "rgba(255,255,255,0.7)", borderRadius: 10, padding: "3px 10px" }}>{props.text}</div>
);

/** The default tool row: a collapsed grey "tool call" line with a puzzle icon and a caret at its end. */
export const DefaultTool = (props: { readonly skin: Skin; readonly name: string; readonly bg?: string }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 9, height: 32, padding: "0 12px", border: `1px solid ${props.skin.colors.line}`, borderRadius: 8, fontSize: 14, color: props.skin.colors.muted, background: props.bg ?? "#FFFFFF" }}>
    <PuzzlePieceIcon style={icon(16, props.skin.colors.muted)} />
    {props.name}
    <ChevronDownIcon style={{ ...icon(13, props.skin.colors.muted), marginLeft: 6 }} />
  </div>
);

/** The default system note: a centered muted line. */
export const DefaultSystem = (props: { readonly skin: Skin; readonly text: string }) => (
  <div style={{ alignSelf: "center", textAlign: "center", fontSize: 12.5, color: props.skin.colors.muted, maxWidth: "80%", lineHeight: 1.4 }}>{props.text}</div>
);

/** How a skin paints the desktop conversation list. */
export interface ListPaint {
  readonly width: number;
  readonly bg: string;
  readonly border: string;
  readonly activeBg: string;
  readonly activeFg?: string;
  readonly activeMuted?: string;
  readonly ink: string;
  readonly muted: string;
  readonly badge: string;
  readonly searchBg: string;
  /** A title above the search field ("Đoạn chat"); none by default. */
  readonly heading?: ReactNode;
  readonly rowHeight?: number;
  readonly radius?: number;
  readonly inset?: number;
}

/** The desktop conversation list: an optional heading, the search field, then one row per conversation. */
export const ConversationList = (props: RailProps & { readonly paint: ListPaint; readonly font: string }) => {
  const p = props.paint;
  const rowH = p.rowHeight ?? 72;
  return (
    <div style={{ width: p.width, height: "100%", background: p.bg, borderRight: `1px solid ${p.border}`, fontFamily: props.font, display: "flex", flexDirection: "column", boxSizing: "border-box" }}>
      {p.heading === undefined ? null : <div style={{ padding: "16px 16px 4px" }}>{p.heading}</div>}
      <div style={{ margin: "12px 14px", height: 38, borderRadius: 10, background: p.searchBg, display: "flex", alignItems: "center", gap: 8, padding: "0 12px", color: p.muted, fontSize: 14 }}>
        <MagnifyingGlassIcon style={icon(17, p.muted)} />
        Tìm kiếm
      </div>
      {props.rows.map((row) => {
        const fg = row.active ? p.activeFg ?? p.ink : p.ink;
        const sub = row.active ? p.activeMuted ?? p.muted : p.muted;
        const bold = (row.unread ?? 0) > 0;
        return (
          <div
            key={row.name}
            style={{ height: rowH, display: "flex", alignItems: "center", gap: 12, padding: "0 14px", margin: `0 ${p.inset ?? 0}px`, borderRadius: p.radius ?? 0, background: row.active ? p.activeBg : "transparent", flexShrink: 0 }}
          >
            <Avatar person={{ name: row.name, avatar: row.avatar }} size={48} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: 600, color: fg, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{row.name}</span>
                <span style={{ fontSize: 12, color: sub, flexShrink: 0 }}>{row.time}</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
                <span style={{ flex: 1, minWidth: 0, fontSize: 13.5, color: bold ? fg : sub, fontWeight: bold ? 600 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{row.preview}</span>
                {bold ? (
                  <span style={{ minWidth: 20, height: 20, padding: "0 6px", boxSizing: "border-box", borderRadius: 10, background: p.badge, color: "#FFFFFF", fontSize: 12, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>{row.unread}</span>
                ) : null}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/** A narrow vertical icon bar (Zalo's desktop left edge): icons, the second one active. */
export const IconBar = (props: { readonly icons: ReadonlyArray<(p: { style?: CSSProperties }) => ReactNode>; readonly bg: string; readonly fg: string; readonly activeBg: string; readonly activeFg: string; readonly active?: number; readonly top?: ReactNode; readonly width?: number; readonly border?: string }) => (
  <div style={{ width: props.width ?? 64, height: "100%", background: props.bg, borderRight: props.border === undefined ? undefined : `1px solid ${props.border}`, display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 14, gap: 10, boxSizing: "border-box" }}>
    {props.top}
    {props.icons.map((Icon, index) => {
      const on = index === (props.active ?? 0);
      return (
        <span key={index} style={{ width: 44, height: 44, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", background: on ? props.activeBg : "transparent" }}>
          <Icon style={icon(23, on ? props.activeFg : props.fg)} />
        </span>
      );
    })}
  </div>
);
