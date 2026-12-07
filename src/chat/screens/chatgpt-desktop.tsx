// ChatGPT's desktop app, copied pixel for pixel from the approved landing reel (its thin rail and model picker, the user's dark
// bubbles on the right, the round tool chips, the plain answers, the round box to ask in and the line under it). The app is
// drawn at its own pixels in the window's body; words that are not messages come from the script's `ui` (defaults below).
import React, { type ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import { pulse } from "../../core/anim";
import { cardThemeOf, srcOf, VideoStill } from "../parts";
import { isMessage, type ShownItem } from "../script";
import type { ScreenProps, Skin } from "../skin";

/** ChatGPT's own colours and type. */
export const GPT = { ink: "#0d0d0d", muted: "#5d5d5d", line: "#e5e5e5", rail: "#f9f9f9", hint: "#8e8e8e", font: 'ui-sans-serif, system-ui, "Segoe UI", sans-serif' } as const;

/** The app's words when the script gives none. */
export const CHATGPT_UI = { model: "ChatGPT", share: "Chia sẻ", ask: "Hỏi bất kỳ điều gì", note: "ChatGPT có thể mắc lỗi. Hãy kiểm tra các thông tin quan trọng." } as const;

/** A line icon as ChatGPT draws it (stroke 1.75 on a 24 grid). */
const Icon = (props: { readonly d: string; readonly size?: number }) => (
  <svg width={props.size ?? 20} height={props.size ?? 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={props.d} />
  </svg>
);

const P = {
  panel: "M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM9 4.5v15",
  plus: "M12 5v14M5 12h14",
  down: "m6 9 6 6 6-6",
  tool: "M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6Z",
  mic: "M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3ZM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3",
  send: "M12 19V5M5 12l7-7 7 7",
  share: "M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5",
} as const;

/** An item's entrance: the landing's rise (10 px), driven by the item's own fraction. */
const look = (shown: ShownItem) => ({ opacity: shown.enter, transform: `translateY(${(1 - shown.enter) * 10}px)` });

/** One item of the talk. */
const Line = (props: { readonly skin: Skin; readonly p: ScreenProps; readonly shown: ShownItem; readonly frame: number }) => {
  const { ctx } = props.p;
  const item = props.shown.item;
  const mine = "from" in item && item.from === ctx.script.me;
  const style = look(props.shown);
  if (item.kind === "tool")
    return (
      <div style={{ ...style, padding: "4px 0" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 32, padding: "0 12px", border: `1px solid ${GPT.line}`, borderRadius: 999, fontSize: 14, color: GPT.muted }}>
          <Icon d={P.tool} size={16} />
          {item.name}
        </span>
      </div>
    );
  if (item.kind === "divider" || item.kind === "system")
    return <div style={{ ...style, padding: "8px 0", textAlign: "center", fontSize: 13, color: GPT.muted }}>{item.text}</div>;
  if (item.kind === "typing")
    return (
      <div style={{ ...style, padding: "14px 0" }}>
        <i style={{ display: "block", width: 14, height: 14, borderRadius: 7, background: GPT.ink, opacity: pulse(props.frame) }} />
      </div>
    );
  if (!isMessage(item)) return null;
  let body: ReactNode;
  if (item.kind === "text") body = item.text;
  else if (item.kind === "image") body = <img src={srcOf(item.file)} style={{ display: "block", width: 320, borderRadius: 16 }} />;
  else if (item.kind === "video") body = <VideoStill src={item.file} frame={item.stillFrame ?? 60} width={180} radius={16} duration={item.duration} />;
  else body = <div style={{ width: item.width ?? 520, border: `1px solid ${GPT.line}`, borderRadius: 16, overflow: "hidden" }}>{typeof item.card === "function" ? item.card(cardThemeOf(props.skin, ctx)) : item.card}</div>;
  if (mine)
    return (
      <div style={{ ...style, display: "flex", justifyContent: "flex-end", padding: "8px 0" }}>
        {item.kind === "text" ? <div style={{ maxWidth: "70%", borderRadius: 22, background: GPT.ink, padding: "10px 16px", lineHeight: "24px", color: "#FFFFFF" }}>{body}</div> : body}
      </div>
    );
  return <div style={{ ...style, padding: "8px 0", lineHeight: "28px" }}>{body}</div>;
};

/** ChatGPT on the desktop: the rail, the model picker and share, the talk in its 768 column, the box and the note. */
export const ChatGptDesktop = (props: ScreenProps & { readonly skin: Skin }) => {
  const frame = useCurrentFrame();
  const ui = { ...CHATGPT_UI, ...props.ctx.script.ui };
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", fontFamily: GPT.font, fontSize: 16, color: GPT.ink, textAlign: "left", background: "#FFFFFF" }}>
      <div style={{ width: 48, flex: "none", background: GPT.rail, borderRight: `1px solid ${GPT.line}`, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, paddingTop: 12, color: GPT.muted }}>
        <span style={{ width: 32, height: 32, display: "grid", placeItems: "center" }}>
          <Icon d={P.panel} />
        </span>
        <span style={{ width: 32, height: 32, display: "grid", placeItems: "center", borderRadius: 8 }}>
          <Icon d={P.plus} />
        </span>
      </div>
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", padding: "0 16px" }}>
        <div style={{ height: 52, flex: "none", display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, height: 36, padding: "0 10px", borderRadius: 8, fontSize: 18 }}>
            {ui.model}
            <span style={{ color: GPT.muted, display: "flex" }}>
              <Icon d={P.down} size={16} />
            </span>
          </span>
          <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6, height: 36, padding: "0 12px", borderRadius: 999, border: `1px solid ${GPT.line}`, fontSize: 14 }}>
            <Icon d={P.share} size={16} />
            {ui.share}
          </span>
        </div>
        <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "flex-end", overflow: "hidden" }}>
          <div style={{ width: 768, margin: "0 auto" }}>
            {props.items.map((shown) => (
              <Line key={shown.index} skin={props.skin} p={props} shown={shown} frame={frame} />
            ))}
          </div>
        </div>
        <div style={{ width: 768, margin: "0 auto", padding: "8px 0 10px", display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", borderRadius: 28, border: `1px solid ${GPT.line}`, background: "#FFFFFF", padding: 8, boxShadow: "0 4px 12px rgba(0,0,0,.04)" }}>
            <span style={{ width: 36, height: 36, borderRadius: 18, display: "grid", placeItems: "center", color: GPT.muted }}>
              <Icon d={P.plus} />
            </span>
            <span style={{ flex: 1, padding: "6px 8px 6px 4px", color: GPT.hint }}>{ui.ask}</span>
            <span style={{ width: 36, height: 36, borderRadius: 18, display: "grid", placeItems: "center", color: GPT.muted }}>
              <Icon d={P.mic} />
            </span>
            <span style={{ width: 36, height: 36, borderRadius: 18, background: GPT.ink, color: "#FFFFFF", display: "grid", placeItems: "center" }}>
              <Icon d={P.send} size={18} />
            </span>
          </div>
          <p style={{ margin: 0, textAlign: "center", fontSize: 12, color: GPT.muted }}>{ui.note}</p>
        </div>
      </div>
    </div>
  );
};
