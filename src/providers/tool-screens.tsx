// A shop's tools on the phone, each a 390x848 screen that animates from its frame `at`: the Zalo chat, the Gmail mail, the
// VietinBank iPay transaction detail, the MISA books, a CRM record. Light and dark looks are palettes, picked by `dark`.
import React from "react";
import { arrive, countTo, progress } from "../core/anim";
import { Glyph } from "../core/glyph";
import { AppIcon, ProviderLogo } from "./brand";
import type { ProviderKey } from "./registry";

/** One line of a tool screen: `in` is what reached the shop, `out` what the shop's assistant did or sent. */
export type ToolLine = { readonly side: "in" | "out"; readonly text: string; readonly note?: string; readonly image?: string };

/**
 * The words of one tool screen. Each screen reads the fields it needs:
 * chat: title (contact), sub (last seen), time (stamp), field (composer hint), lines.
 * mail: title (subject), tag (Inbox chip), sub (sender), time, field (to), lines (body; `out` bold), reply, forward.
 * bank: time (head title), field (date), tag (status), title + lines[0] (push), lines (rows; `out` is the amount), reply, forward.
 * books: title (company), tag + time (card head), lines (money rows, note = figure), sub + field (newest entry), reply, forward (tabs).
 * crm: title (page), sub (owner), tag (source pill), time (stage label), lines[0] (record, note = value), rest (activity), stages, stage, field/reply/forward (tabs).
 */
export type ToolWords = {
  readonly title: string;
  readonly sub: string;
  readonly time: string;
  readonly field: string;
  readonly tag: string;
  readonly reply: string;
  readonly forward: string;
  readonly lines: ReadonlyArray<ToolLine>;
  readonly stages?: ReadonlyArray<string>;
  readonly stage?: number;
};

export type ToolScreenProps = { readonly frame: number; readonly at: number; readonly words: ToolWords; readonly dark?: boolean };

const ZALO = {
  light: { head: "linear-gradient(90deg, #277BFF 0%, #1A90FE 33%, #0DA5FB 66%, #00BBFA 100%)", thread: "#E2E9F1", edge: "#A9DCEE", bubble: "#FFFFFF", own: "#E5F1FF", ownEdge: "#BBD8F5", ink: "#222222", muted: "#6E6E6E", bar: "#FFFFFF", rule: "#CBCCD0", hint: "#A0A5AB", tool: "#4B5057", stamp: "#B4B9BD" },
  dark: { head: "#1E1F22", thread: "#0F1012", edge: "#2B2D31", bubble: "#232428", own: "#12305A", ownEdge: "#1B4178", ink: "#E8E9EB", muted: "#9A9EA5", bar: "#1A1B1E", rule: "#2B2D31", hint: "#7C8088", tool: "#B9BDC4", stamp: "#3A3C41" },
} as const;

/**
 * The Zalo chat: the head with the contact and when they were last on, the grey-blue thread, their white bubbles and the
 * shop's own blue ones (answers in the shop's name), each arriving at its beat, the composer. Lines before `fresh`
 * stand still (the screen before showed them); the rest arrive 26 frames apart from at+8.
 */
export const ZaloChatScreen = (props: ToolScreenProps & { readonly fresh?: number; readonly imageSrc?: (file: string) => string }) => {
  const f = props.frame;
  const Z = props.dark === true ? ZALO.dark : ZALO.light;
  const fresh = props.fresh ?? 0;
  return (
    <div style={{ position: "absolute", inset: 0, background: Z.thread }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 102, height: 657, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 8, padding: "0 14px 12px", boxSizing: "border-box", overflow: "hidden" }}>
        <span style={{ alignSelf: "center", height: 20, padding: "0 11px", borderRadius: 10, background: Z.stamp, color: "#FFFFFF", fontSize: 14, display: "flex", alignItems: "center" }}>{props.words.time}</span>
        {props.words.lines.map((line, index) => {
          const lineAt = index < fresh ? -1 : props.at + 8 + (index - fresh) * 26;
          if (f < lineAt) return null;
          const own = line.side === "out";
          return (
            <div key={`${index}-${line.text}`} style={{ alignSelf: own ? "flex-end" : "flex-start", display: "flex", flexDirection: "column", alignItems: own ? "flex-end" : "flex-start", gap: 6, maxWidth: 290, ...(lineAt < 0 ? {} : arrive(f, lineAt)) }}>
              {line.image === undefined ? null : (
                <img src={props.imageSrc ? props.imageSrc(line.image) : line.image} alt="" width={200} height={200} style={{ display: "block", width: 200, height: 200, borderRadius: 11, objectFit: "cover", border: `1px solid ${Z.edge}` }} />
              )}
              <div style={{ background: own ? Z.own : Z.bubble, border: `1px solid ${own ? Z.ownEdge : Z.edge}`, borderRadius: 11, padding: "9px 11px 10px", fontSize: 17, lineHeight: "21.5px", color: Z.ink }}>
                {line.text}
                {line.note === undefined ? null : <span style={{ display: "block", marginTop: 4, fontSize: 13, color: Z.muted }}>{line.note}</span>}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 0, top: 0, width: 390, height: 102, background: Z.head, color: "#FFFFFF" }}>
        <span style={{ position: "absolute", left: 22, top: 63 }}>
          <Glyph name="left" size={25} weight={1.9} />
        </span>
        <span style={{ position: "absolute", left: 64, top: 55, width: 200 }}>
          <span style={{ display: "block", fontSize: 21, lineHeight: "25px", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{props.words.title}</span>
          <span style={{ display: "block", fontSize: 15, lineHeight: "19px", opacity: 0.85 }}>{props.words.sub}</span>
        </span>
        <span style={{ position: "absolute", left: 290, top: 63 }}>
          <Glyph name="search" size={25} weight={1.9} />
        </span>
        <span style={{ position: "absolute", left: 345, top: 63 }}>
          <Glyph name="list" size={25} weight={1.9} />
        </span>
      </div>
      <div style={{ position: "absolute", left: 0, top: 759, width: 390, height: 89, background: Z.bar, borderTop: `1px solid ${Z.rule}`, boxSizing: "border-box", color: Z.tool }}>
        <span style={{ position: "absolute", left: 15, top: 13 }}>
          <Glyph name="smile" size={27} weight={1.7} />
        </span>
        <span style={{ position: "absolute", left: 53, top: 12, fontSize: 22, lineHeight: "30px", color: Z.hint }}>{props.words.field}</span>
        <span style={{ position: "absolute", left: 293, top: 14 }}>
          <Glyph name="mic" size={25} weight={1.7} />
        </span>
      </div>
    </div>
  );
};

const MAIL = {
  light: { ground: "#FFFFFF", ink: "#1F1F1F", chip: "#E1E3E1", chipInk: "#444746", card: "#F8FAFD", muted: "#5F6368", body: "#3C4043", strong: "#1F1F1F", button: "#D3E3FD", buttonInk: "#041E49" },
  dark: { ground: "#1F1F1F", ink: "#E3E3E3", chip: "#5C6E9E", chipInk: "#F2F2F2", card: "#141414", muted: "#A8A8A8", body: "#CFCFCF", strong: "#FFFFFF", button: "#C5CAE3", buttonInk: "#1F1F1F" },
} as const;

/** Gmail's message: the back and its tools, the subject with its Inbox chip, the sender, the body, Reply and Forward. */
export const GmailScreen = (props: ToolScreenProps & { readonly avatar?: string }) => {
  const f = props.frame;
  const M = props.dark === true ? MAIL.dark : MAIL.light;
  return (
    <div style={{ position: "absolute", inset: 0, background: M.ground, color: M.ink }}>
      <div style={{ position: "absolute", left: 18, right: 18, top: 62, display: "flex", alignItems: "center", gap: 26 }}>
        <Glyph name="left" size={24} weight={1.8} />
        <span style={{ flex: 1 }} />
        <Glyph name="box" size={22} weight={1.8} />
        <Glyph name="mail" size={22} weight={1.8} />
        <Glyph name="more" size={22} weight={1.8} />
      </div>
      <div style={{ position: "absolute", left: 18, right: 40, top: 112, fontSize: 24, lineHeight: "31px", ...arrive(f, props.at) }}>
        {props.words.title}
        <span style={{ marginLeft: 8, padding: "1px 6px", borderRadius: 4, background: M.chip, color: M.chipInk, fontSize: 13, verticalAlign: "middle" }}>{props.words.tag}</span>
      </div>
      <div style={{ position: "absolute", left: 10, right: 10, top: 196, bottom: 108, borderRadius: 18, background: M.card, padding: "18px 16px", boxSizing: "border-box", ...arrive(f, props.at + 6) }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ width: 44, height: 44, borderRadius: 22, background: props.avatar ?? "#E11D48", color: "#FFFFFF", display: "grid", placeItems: "center", fontSize: 18, fontWeight: 600 }}>{props.words.sub.charAt(0)}</span>
          <span style={{ flex: 1 }}>
            <span style={{ display: "block", fontSize: 16, fontWeight: 500 }}>
              {props.words.sub}
              <span style={{ marginLeft: 8, fontSize: 13, color: M.muted, fontWeight: 400 }}>{props.words.time}</span>
            </span>
            <span style={{ fontSize: 14, color: M.muted }}>{props.words.field}</span>
          </span>
        </div>
        <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 12, fontSize: 16, lineHeight: "23px" }}>
          {props.words.lines.map((line, index) => (
            <div key={`${index}-${line.text}`} style={{ ...(f >= props.at + 10 + index * 10 ? arrive(f, props.at + 10 + index * 10) : { opacity: 0 }), fontWeight: line.side === "out" ? 600 : 400, color: line.side === "out" ? M.strong : M.body }}>
              {line.text}
            </div>
          ))}
        </div>
      </div>
      <div style={{ position: "absolute", left: 16, right: 16, bottom: 34, display: "flex", gap: 10 }}>
        {[props.words.reply, props.words.forward].map((label) => (
          <span key={label} style={{ flex: 1, height: 48, borderRadius: 24, background: M.button, color: M.buttonInk, display: "grid", placeItems: "center", fontSize: 17 }}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
};

/** A bank app's look (VietinBank iPay's blues by default). */
export type BankLook = { readonly provider: ProviderKey; readonly head: string; readonly deep: string; readonly ink: string; readonly muted: string; readonly green: string; readonly soft: string; readonly line: string; readonly ground: string };

export const VIETINBANK_LOOK: BankLook = {
  provider: "vietinbank",
  head: "linear-gradient(160deg, #063D87 0%, #0A56B0 55%, #1170D2 100%)",
  deep: "#0A4C9C",
  ink: "#1B2430",
  muted: "#6B7684",
  green: "#16A05A",
  soft: "#E8F6EE",
  line: "#E6EBF1",
  ground: "#F2F5F9",
};

/**
 * A bank's transaction detail: the push of the credit drops in (title + lines[0]), then the blue head, the white card with
 * the bank's wordmark, the green tick, the status, the amount counting up, the label/value rows, share and send again.
 */
export const BankReceiptScreen = (props: ToolScreenProps & { readonly look?: BankLook }) => {
  const f = props.frame;
  const B = props.look ?? VIETINBANK_LOOK;
  const push = progress(f, props.at, props.at + 10) * (1 - progress(f, props.at + 40, props.at + 50));
  const card = progress(f, props.at + 30, props.at + 42);
  const tick = progress(f, props.at + 40, props.at + 50);
  const count = progress(f, props.at + 44, props.at + 70);
  const amount = props.words.lines.find((line) => line.side === "out");
  const rows = props.words.lines.slice(1).filter((line) => line !== amount);
  return (
    <div style={{ position: "absolute", inset: 0, background: B.ground, color: B.ink }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 210, background: B.head }} />
      <div style={{ position: "absolute", left: 16, right: 16, top: 60, height: 40, display: "flex", alignItems: "center", justifyContent: "space-between", color: "#FFFFFF" }}>
        <Glyph name="back" size={24} weight={2} />
        <span style={{ fontSize: 18, fontWeight: 600 }}>{props.words.time}</span>
        <Glyph name="home" size={22} weight={1.8} />
      </div>
      <div style={{ position: "absolute", left: 16, right: 16, top: 118, borderRadius: 18, background: "#FFFFFF", boxShadow: "0 18px 40px -24px rgba(6,61,135,.55)", padding: "18px 20px 8px", boxSizing: "border-box", opacity: card, transform: `translateY(${(1 - card) * 24}px)` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <ProviderLogo provider={B.provider} height={30} />
          <span style={{ fontSize: 12.5, color: B.muted }}>{props.words.field}</span>
        </div>
        <div style={{ marginTop: 18, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <span style={{ width: 56, height: 56, borderRadius: 999, background: B.soft, color: B.green, display: "grid", placeItems: "center", transform: `scale(${0.6 + tick * 0.4})`, opacity: tick }}>
            <Glyph name="check" size={30} weight={2.6} />
          </span>
          <span style={{ fontSize: 15, fontWeight: 600, color: B.green, opacity: tick }}>{props.words.tag}</span>
          <span style={{ fontSize: 30, fontWeight: 700, color: B.green, letterSpacing: -0.5, fontVariantNumeric: "tabular-nums" }}>{amount === undefined ? "" : countTo(amount.text, count)}</span>
        </div>
        <div style={{ margin: "16px 0 4px", borderTop: `1px dashed ${B.line}` }} />
        {rows.map((line, index) => (
          <div key={`${index}-${line.text}`} style={{ display: "flex", justifyContent: "space-between", gap: 14, padding: "11px 0", borderTop: index === 0 ? "none" : `1px solid ${B.line}`, fontSize: 14.5, lineHeight: "20px", ...arrive(f, props.at + 50 + index * 5) }}>
            <span style={{ color: B.muted, flex: "none" }}>{line.note ?? ""}</span>
            <span style={{ textAlign: "right", fontWeight: 500 }}>{line.text}</span>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 16, right: 16, bottom: 44, display: "flex", gap: 12, opacity: card }}>
        {[props.words.reply, props.words.forward].map((label, index) => (
          <span key={label} style={{ flex: 1, height: 50, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15.5, fontWeight: 600, background: index === 0 ? "#FFFFFF" : B.deep, color: index === 0 ? B.deep : "#FFFFFF", border: `1.5px solid ${B.deep}` }}>
            <Glyph name={index === 0 ? "share" : "arrow"} size={18} weight={2} />
            {label}
          </span>
        ))}
      </div>
      {push > 0 ? (
        <PushCard opacity={push} provider={B.provider} title={props.words.title} text={props.words.lines[0]?.text ?? ""} />
      ) : null}
    </div>
  );
};

/** A notification card dropped in from the top of a phone screen (inside an app). */
export const PushCard = (props: { readonly opacity: number; readonly provider: ProviderKey; readonly title: string; readonly text: string; readonly top?: number }) => (
  <div
    style={{
      position: "absolute",
      left: 10,
      right: 10,
      top: props.top ?? 52,
      borderRadius: 22,
      background: "rgba(245,247,250,.97)",
      boxShadow: "0 18px 40px -16px rgba(17,24,39,.45)",
      padding: "12px 14px",
      display: "flex",
      gap: 11,
      opacity: props.opacity,
      transform: `translateY(${(1 - props.opacity) * -60}px)`,
      zIndex: 2,
      color: "#1B2430",
    }}
  >
    <AppIcon provider={props.provider} size={38} />
    <span style={{ fontSize: 14, lineHeight: "19px", minWidth: 0 }}>
      <b style={{ display: "block", fontWeight: 600 }}>{props.title}</b>
      {props.text}
    </span>
  </div>
);

const BOOKS = { head: "linear-gradient(180deg, #37B27C 0%, #5CC69A 100%)", ink: "#1F2D27", muted: "#6B7A73", blue: "#2F7BEA", rule: "#ECF1EE", green: "#37B27C" } as const;

/** MISA's books on the phone: the green head with the company, the card of the money, the newest entry lit, the tabs. */
export const MisaBooksScreen = (props: ToolScreenProps) => {
  const f = props.frame;
  const lit = progress(f, props.at + 14, props.at + 26);
  return (
    <div style={{ position: "absolute", inset: 0, background: "#F3F6F4", color: BOOKS.ink }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 170, background: BOOKS.head }} />
      <div style={{ position: "absolute", left: 20, top: 62, color: "#FFFFFF", fontSize: 18, fontWeight: 600, display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ padding: "5px 7px", borderRadius: 8, background: "#FFFFFF" }}>
          <ProviderLogo provider="misa" height={18} />
        </span>
        {props.words.title}
      </div>
      <div style={{ position: "absolute", left: 14, right: 14, top: 110, borderRadius: 16, background: "#FFFFFF", boxShadow: "0 12px 30px -20px rgba(17,24,39,.4)", padding: "14px 16px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: BOOKS.muted }}>
          <span>{props.words.tag}</span>
          <span>{props.words.time}</span>
        </div>
        {props.words.lines.map((line, index) => {
          const moved = line.side === "out" && lit > 0.5;
          return (
            <div key={`${index}-${line.text}`} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderTop: index === 0 ? "none" : `1px solid ${BOOKS.rule}`, fontSize: index === 0 ? 16 : 15, fontWeight: index === 0 ? 600 : 400, paddingLeft: index === 0 ? 0 : 14 }}>
              <span>{line.text}</span>
              <span style={{ color: moved ? BOOKS.blue : BOOKS.ink, fontWeight: moved || index === 0 ? 600 : 400 }}>{line.note ?? ""}</span>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 14, right: 14, top: 520, borderRadius: 14, background: "#FFFFFF", padding: "12px 14px", border: `1.5px solid ${lit > 0 ? BOOKS.green : "transparent"}`, ...arrive(f, props.at + 14) }}>
        <div style={{ fontSize: 13, color: BOOKS.green, fontWeight: 600 }}>{props.words.sub}</div>
        <div style={{ marginTop: 4, fontSize: 16, fontWeight: 500 }}>{props.words.field}</div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 84, background: "#FFFFFF", borderTop: `1px solid ${BOOKS.rule}`, display: "flex", justifyContent: "space-around", alignItems: "center", color: BOOKS.muted, fontSize: 12 }}>
        {[props.words.reply, props.words.forward].map((label, index) => (
          <span key={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, color: index === 0 ? BOOKS.green : BOOKS.muted }}>
            <Glyph name={index === 0 ? "overview" : "chart"} size={22} weight={1.8} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
};

const CRM = {
  light: { ink: "#101828", muted: "#667085", faint: "#98A2B3", rule: "#EAECF0", ground: "#F7F8FA", surface: "#FFFFFF", soft: "#EEF2FF", softEdge: "#C7D2FE", softInk: "#3730A3", track: "#E4E7EC" },
  dark: { ink: "#E6E8EC", muted: "#98A2B3", faint: "#737B8A", rule: "#262A33", ground: "#0F1117", surface: "#171A21", soft: "#1E1B4B", softEdge: "#3730A3", softInk: "#C7D2FE", track: "#2A2F3A" },
} as const;

/**
 * The shop's CRM on a record page (a CRM of the reel's own, after the phone CRMs people know): the record's name, value and
 * owner, the stages as one bar of segments (the one the record moves into fills as the screen comes up), the tabs, the
 * activity newest first where the new entry lands.
 */
export const CrmRecordScreen = (props: ToolScreenProps & { readonly brand?: string }) => {
  const f = props.frame;
  const C = props.dark === true ? CRM.dark : CRM.light;
  const brand = props.brand ?? "#4F46E5";
  const { words } = props;
  const record = words.lines[0];
  const activity = words.lines.slice(1).reverse();
  const stages = words.stages ?? [];
  const stage = words.stage ?? 0;
  const move = progress(f, props.at + 18, props.at + 30);
  const current = move >= 1 ? stage : Math.max(0, stage - 1);
  const initial = ((record?.text ?? words.sub).trim().split(" ").pop()?.[0] ?? "").toLocaleUpperCase("vi");
  return (
    <div style={{ position: "absolute", inset: 0, background: C.ground, color: C.ink }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 104, background: C.surface, borderBottom: `1px solid ${C.rule}` }}>
        <div style={{ position: "absolute", left: 16, right: 16, top: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Glyph name="back" size={22} weight={2} />
          <span style={{ fontSize: 17, fontWeight: 600 }}>{words.title}</span>
          <Glyph name="more" size={22} weight={2} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 14, right: 14, top: 118, borderRadius: 16, background: C.surface, border: `1px solid ${C.rule}`, padding: 16 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ width: 46, height: 46, borderRadius: 999, background: C.soft, color: C.softInk, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19, fontWeight: 600 }}>{initial}</span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 650, letterSpacing: -0.2 }}>{record?.text ?? ""}</div>
            <div style={{ fontSize: 13.5, color: C.muted, marginTop: 2 }}>{words.sub}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14 }}>
          <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.4 }}>{record?.note ?? ""}</span>
          <span style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 999, background: C.ground, border: `1px solid ${C.rule}`, fontSize: 12.5, color: C.muted }}>
            <span style={{ width: 18, height: 18, borderRadius: 999, background: brand, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700 }}><Glyph name="check" size={11} weight={2.6} /></span>
            {words.tag}
          </span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontSize: 13 }}>
          <span style={{ color: C.muted }}>{words.time}</span>
          <span style={{ color: brand, fontWeight: 600 }}>{stages[current] ?? ""}</span>
        </div>
        <div style={{ display: "flex", gap: 4, marginTop: 8 }}>
          {stages.map((name, index) => {
            const fill = index < stage ? 1 : index === stage ? move : 0;
            return (
              <div key={name} style={{ flex: 1, minWidth: 0 }}>
                <div style={{ position: "relative", height: 8, borderRadius: 999, background: C.track, overflow: "hidden" }}>
                  <i style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, background: brand, borderRadius: 999 }} />
                </div>
                <div style={{ marginTop: 6, fontSize: 10.5, color: index === current ? C.softInk : C.faint, fontWeight: index === current ? 600 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ position: "absolute", left: 14, right: 14, top: 352, display: "flex", gap: 22, borderBottom: `1px solid ${C.rule}`, fontSize: 14 }}>
        {[words.field, words.reply, words.forward]
          .filter((tab) => tab !== "")
          .map((tab, index) => (
            <span key={tab} style={{ paddingBottom: 10, fontWeight: index === 0 ? 600 : 400, color: index === 0 ? C.ink : C.muted, borderBottom: index === 0 ? `2px solid ${C.ink}` : "2px solid transparent" }}>
              {tab}
            </span>
          ))}
      </div>
      <div style={{ position: "absolute", left: 14, right: 14, top: 396, display: "flex", flexDirection: "column", gap: 10 }}>
        {activity.map((line, index) => {
          const isOut = line.side === "out";
          return (
            <div key={`${index}-${line.text}`} style={{ display: "flex", gap: 10, padding: "11px 12px", borderRadius: 12, background: isOut ? C.soft : C.surface, border: `1px solid ${isOut ? C.softEdge : C.rule}`, ...(isOut ? arrive(f, props.at + 30) : {}) }}>
              <span style={{ width: 26, height: 26, flex: "none", borderRadius: 999, background: isOut ? brand : C.ground, color: isOut ? "#FFFFFF" : C.muted, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Glyph name={isOut ? "check" : "chat"} size={14} weight={2.2} />
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13.5, lineHeight: 1.35, color: isOut ? C.softInk : C.ink, fontWeight: isOut ? 600 : 400 }}>{line.text}</div>
                <div style={{ fontSize: 12, color: C.faint, marginTop: 3 }}>{line.note ?? ""}</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
