// Zalo on the phone, copied pixel for pixel from the approved landing reel (measured on a reference screen 904 px wide, so one
// px of the 390 screen is 2.318 of theirs): the head's gradient with back, the name (21) and when they were last on (15), video,
// search and the menu; the grey-blue thread; the other side's white bubbles with a thin blue edge, the avatar and teal name on
// the first of a run and a grey time pill under it; the user's own pale-blue bubbles on the right; the composer with sticker,
// hint, more, mic and picture. A 390x844 screen that draws its own status bar. No logo and no app name.
import React, { type CSSProperties, type ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import { pulse } from "../../core/anim";
import { PhoneStatusBar } from "../../core/devices";
import { Glyph } from "../../core/glyph";
import { PHONE_FONT } from "../../core/theme";
import { cardThemeOf, initialsOf, srcOf, VideoStill } from "../parts";
import { isMessage, personOf, type ShownItem } from "../script";
import type { ScreenProps, Skin } from "../skin";

/** The look, sampled from the reference. */
export const ZALO = {
  head: "linear-gradient(90deg, #277BFF 0%, #1A90FE 33%, #0DA5FB 66%, #00BBFA 100%)",
  thread: "#E2E9F1",
  edge: "#A9DCEE",
  own: "#E5F1FF",
  ownEdge: "#BBD8F5",
  name: "#176F63",
  ink: "#222222",
  muted: "#6E6E6E",
  pill: "#B4B9BD",
  white: "#FFFFFF",
  rule: "#CBCCD0",
  hint: "#A0A5AB",
  avatar: "#E11D48",
  font: PHONE_FONT,
} as const;

/** The app's words when the script gives none (`initial`: the other side's avatar letter, default the name's first). */
export const ZALO_UI = { seen: "Vừa truy cập", field: "Tin nhắn" } as const;

/** The screen's rows: the head to 102, the thread to 755, the composer to 844. */
const HEAD = 102;
const COMPOSER = 755;

const look = (shown: ShownItem, origin: string): CSSProperties => ({
  opacity: shown.enter,
  transform: `translateY(${(1 - shown.enter) * 14}px) scale(${0.94 + 0.06 * shown.enter})`,
  transformOrigin: origin,
});

const Dots = (props: { readonly frame: number }) => (
  <span style={{ display: "flex", gap: 5, padding: "6px 2px" }}>
    {[0, 1, 2].map((dot) => (
      <i key={dot} style={{ width: 7, height: 7, borderRadius: 4, background: ZALO.muted, opacity: pulse(props.frame + dot * 5) }} />
    ))}
  </span>
);

const Pill = (props: { readonly centred: boolean; readonly style: CSSProperties; readonly children: ReactNode }) => (
  <span
    style={{
      alignSelf: props.centred ? "center" : "flex-start",
      marginLeft: props.centred ? 0 : 38,
      height: props.centred ? 20 : 16,
      padding: props.centred ? "0 11px" : "0 7px",
      borderRadius: 10,
      background: ZALO.pill,
      color: ZALO.white,
      fontSize: props.centred ? 14.5 : 12.5,
      display: "flex",
      alignItems: "center",
      margin: props.centred ? "6px 0" : undefined,
      ...props.style,
    }}
  >
    {props.children}
  </span>
);

const HeadIcon = (props: { readonly x: number; readonly name: "video" | "search" | "list" | "left" }) => (
  <span style={{ position: "absolute", left: props.x - 13, top: 63, width: 26, height: 26, display: "grid", placeItems: "center" }}>
    <Glyph name={props.name} size={25} weight={1.9} />
  </span>
);

const senderOf = (shown: ShownItem | undefined): string | undefined => (shown !== undefined && "from" in shown.item ? shown.item.from : undefined);

/** A file bubble as Zalo draws it (the landing's quote): the red document with a gift glyph, its name and its line under it. Use as a card item's body. */
export const ZaloFileCard = (props: { readonly name: string; readonly line: string }) => (
  <div style={{ display: "flex", gap: 15, alignItems: "center", width: 241, height: 55 }}>
    <span style={{ width: 35, height: 45, marginLeft: 9, borderRadius: 4, background: "linear-gradient(180deg, #F94A4A, #F47575)", color: ZALO.white, display: "grid", placeItems: "center", clipPath: "polygon(0 0, 72% 0, 100% 22%, 100% 100%, 0 100%)" }}>
      <Glyph name="gift" size={18} weight={2} />
    </span>
    <span>
      <span style={{ display: "block", fontSize: 17.5, fontWeight: 500, lineHeight: "22px" }}>{props.name}</span>
      <span style={{ fontSize: 15.5, color: ZALO.muted, lineHeight: "20px" }}>{props.line}</span>
    </span>
  </div>
);

/** Zalo's phone screen. */
export const ZaloPhone = (props: ScreenProps & { readonly skin: Skin }) => {
  const frame = useCurrentFrame();
  const { ctx, items } = props;
  const ui: Record<string, string> = { ...ZALO_UI, ...ctx.script.ui };
  const rows: ReactNode[] = [];
  // a time pill closes a run of the other side: the next bubble opens a new run (avatar and name again)
  let pillBefore = false;
  items.forEach((shown, index) => {
    const item = shown.item;
    const from = senderOf(shown);
    const mine = from !== undefined && from === ctx.script.me;
    const first = senderOf(items[index - 1]) !== from || pillBefore;
    pillBefore = false;
    const last = senderOf(items[index + 1]) !== from;
    const key = `i${shown.index}`;
    if (item.kind === "divider" || item.kind === "system") {
      rows.push(
        <Pill key={key} centred style={look(shown, "50% 50%")}>
          {item.text}
        </Pill>,
      );
      return;
    }
    let body: ReactNode = null;
    let time: string | undefined;
    if (item.kind === "typing") body = <Dots frame={frame} />;
    else if (item.kind === "tool") body = <span style={{ color: ZALO.muted, fontSize: 15.5 }}>{item.name}</span>;
    else if (isMessage(item)) {
      time = item.time;
      if (item.kind === "text") body = item.text;
      else if (item.kind === "image") body = <img src={srcOf(item.file)} style={{ display: "block", width: 220, borderRadius: 8 }} />;
      else if (item.kind === "video") body = <VideoStill src={item.file} frame={item.stillFrame ?? 60} width={150} radius={8} duration={item.duration} />;
      else body = <div style={{ width: item.width ?? 241 }}>{typeof item.card === "function" ? item.card(cardThemeOf(props.skin, ctx)) : item.card}</div>;
    }
    if (mine) {
      rows.push(
        <div key={key} style={{ alignSelf: "flex-end", maxWidth: 265, background: ZALO.own, border: `1px solid ${ZALO.ownEdge}`, borderRadius: 11, padding: "9px 11px 10px", fontSize: 17.5, lineHeight: "21.5px", color: ZALO.ink, ...look(shown, "100% 100%") }}>
          {body}
        </div>,
      );
      if (time !== undefined)
        rows.push(
          <span key={`${key}t`} style={{ alignSelf: "flex-end", fontSize: 12.5, color: ZALO.muted, opacity: shown.enter }}>
            {time}
          </span>,
        );
      return;
    }
    const person = personOf(ctx.script, from ?? "");
    rows.push(
      <div key={key} style={{ position: "relative", paddingLeft: 38, maxWidth: 303, ...look(shown, "0 100%") }}>
        {first ? (
          <span style={{ position: "absolute", left: 0, top: 0, width: 32, height: 32, borderRadius: 16, background: person.color ?? ZALO.avatar, color: ZALO.white, display: "grid", placeItems: "center", fontSize: 14, fontWeight: 700, overflow: "hidden" }}>
            {person.avatar === undefined ? (ui.initial ?? initialsOf(person.name).slice(0, 1)) : <img src={srcOf(person.avatar)} style={{ width: "100%", height: "100%", objectFit: "cover", background: ZALO.white }} />}
          </span>
        ) : null}
        <div style={{ display: "inline-block", background: ZALO.white, border: `1px solid ${ZALO.edge}`, borderRadius: 11, padding: "9px 11px 10px", fontSize: 17.5, lineHeight: "21.5px", color: ZALO.ink }}>
          {first ? <div style={{ fontSize: 14.5, lineHeight: "20px", color: ZALO.name, marginBottom: 3 }}>{person.name}</div> : null}
          {body}
        </div>
      </div>,
    );
    if (time !== undefined && item.kind !== "typing") {
      pillBefore = true;
      rows.push(
        <Pill key={`${key}t`} centred={false} style={{ opacity: shown.enter }}>
          {time}
        </Pill>,
      );
    }
  });
  return (
    <div style={{ position: "absolute", inset: 0, background: ZALO.thread, fontFamily: ZALO.font }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: HEAD, height: COMPOSER - HEAD, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 5.6, padding: "0 14px 10px", boxSizing: "border-box", overflow: "hidden" }}>{rows}</div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 390, height: HEAD, background: ZALO.head, color: ZALO.white }}>
        <HeadIcon x={36} name="left" />
        <span style={{ position: "absolute", left: 64, top: 55, width: 170 }}>
          <span style={{ display: "block", fontSize: 21, lineHeight: "25px", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ctx.title}</span>
          <span style={{ display: "block", fontSize: 15, lineHeight: "19px", opacity: 0.85, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ui.seen}</span>
        </span>
        <HeadIcon x={249} name="video" />
        <HeadIcon x={303} name="search" />
        <HeadIcon x={358} name="list" />
      </div>
      <PhoneStatusBar time={props.clock} dark={false} />
      <div style={{ position: "absolute", left: 0, top: COMPOSER, width: 390, height: 844 - COMPOSER, background: ZALO.white, borderTop: `1px solid ${ZALO.rule}`, boxSizing: "border-box", color: "#4B5057" }}>
        <span style={{ position: "absolute", left: 15, top: 13 }}>
          <Glyph name="smile" size={27} weight={1.7} />
        </span>
        <span style={{ position: "absolute", left: 53, top: 12, width: 172, fontSize: 22, lineHeight: "30px", color: ZALO.hint, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ui.field}</span>
        <span style={{ position: "absolute", left: 233, top: 21, display: "flex", gap: 3 }}>
          {[0, 1, 2].map((dot) => (
            <i key={dot} style={{ width: 8, height: 8, borderRadius: 4, border: "1.8px solid #4B5057" }} />
          ))}
        </span>
        <span style={{ position: "absolute", left: 293, top: 14 }}>
          <Glyph name="mic" size={25} weight={1.7} />
        </span>
        <span style={{ position: "absolute", left: 348, top: 13, width: 27, height: 27, borderRadius: 6, background: "linear-gradient(135deg, #FFC770, #E37750)", color: ZALO.white, display: "grid", placeItems: "center" }}>
          <Glyph name="image" size={19} weight={2} />
        </span>
      </div>
    </div>
  );
};
