// An e-wallet paying a shop: the amount typed on the iOS pad, the payment ticket confirmed, the receipt. The palette is a
// WalletLook: MoMo (its pink), ZaloPay (its blue and green), or a generic look with no brand.
import React, { type ReactNode } from "react";
import { at, progress } from "../core/anim";
import { Tap } from "../core/fx";
import { Glyph, type GlyphName } from "../core/glyph";
import { PHONE_FONT } from "../core/theme";
import { AppIcon } from "./brand";
import type { ProviderKey } from "./registry";

export type WalletLook = {
  /** The provider whose icon the receipt shows; null draws a plain bank glyph (no brand). */
  readonly provider: ProviderKey | null;
  readonly primary: string;
  readonly underline: string;
  /** The tint at the top of each screen (two stops) and the waves over the ticket. */
  readonly tintTop: string;
  readonly tintMid: string;
  readonly wave: string;
  readonly guilloche: string;
  readonly page: string;
  readonly card: string;
  readonly ink: string;
  readonly muted: string;
  readonly label: string;
  readonly line: string;
  readonly blue: string;
  readonly green: string;
  readonly greenFrame: string;
  readonly greenBand: string;
  readonly greenCheck: string;
  readonly greenPill: string;
  readonly off: string;
  readonly offText: string;
};

const SHARED = { page: "#F2F1F6", card: "#FFFFFF", ink: "#222222", muted: "#727272", label: "#6E6E6E", line: "#E0E0E0", blue: "#2A86E2", green: "#3FA31B", greenFrame: "#99D0A8", greenBand: "#F7FDF9", greenCheck: "#3BAA4A", greenPill: "#DAF7BF", off: "#EBECF1", offText: "#B9BAC2" } as const;

/** MoMo: its pink. */
export const MOMO_LOOK: WalletLook = { ...SHARED, provider: "momo", primary: "#EC2F96", underline: "#EC43A0", tintTop: "#FDCEE0", tintMid: "#FBE3EE", wave: "#F9C3D8", guilloche: "#F1D3DC" };
/** ZaloPay: its blue, the same layout. */
export const ZALOPAY_LOOK: WalletLook = { ...SHARED, provider: "zalopay", primary: "#0068FF", underline: "#2F86FF", tintTop: "#CFE2FF", tintMid: "#E2EEFF", wave: "#BCD6FF", guilloche: "#D3E2F7" };
/** No brand: the pink look without a logo or a name. */
export const GENERIC_WALLET_LOOK: WalletLook = { ...MOMO_LOOK, provider: null };

/** The wallet's words. */
export type WalletWords = {
  readonly amountTitle: string;
  readonly recipient: string;
  readonly recipientSub: string;
  readonly verified: string;
  /** "490.000đ" */
  readonly amount: string;
  readonly note: string;
  readonly chips: ReadonlyArray<string>;
  readonly button: string;
  readonly confirmTitle: string;
  readonly kind: string;
  readonly amountLabel: string;
  readonly toLabel: string;
  readonly contentLabel: string;
  readonly content: string;
  readonly feeLabel: string;
  readonly fee: string;
  readonly offer: string;
  readonly offerPick: string;
  readonly payWith: string;
  readonly sources: ReadonlyArray<{ readonly name: string; readonly value: string }>;
  readonly totalLabel: string;
  readonly confirm: string;
  readonly doneTitle: string;
  readonly doneLine: string;
  readonly statusLabel: string;
  readonly success: string;
  readonly timeLabel: string;
  readonly time: string;
  readonly process: string;
  readonly care: string;
  readonly again: string;
};

/** The beats of a wallet payment, in frames from its start. */
export const WALLET_BEATS = { amount: [10, 40] as const, send: 48, confirm: 54, press: 88, done: 98, end: 150 } as const;

/** A name the way the wallet writes it: every word capitalised. */
const titled = (name: string): string =>
  name
    .toLocaleLowerCase("vi")
    .split(" ")
    .map((word) => word.charAt(0).toLocaleUpperCase("vi") + word.slice(1))
    .join(" ");

const Round = (props: { readonly left: number; readonly glyph: GlyphName; readonly W: WalletLook }) => (
  <span style={{ ...at(props.left, 62, 31, 31), borderRadius: 16, background: "rgba(255,255,255,.72)", border: "1px solid rgba(34,34,34,.08)", display: "grid", placeItems: "center", color: props.W.ink }}>
    <Glyph name={props.glyph} size={17} weight={2.1} />
  </span>
);

/** The header: back, the title, and the support and home pill (with share on the receipt). */
export const WalletHead = (props: { readonly title: string; readonly pill: boolean; readonly share?: boolean; readonly W: WalletLook }) => (
  <>
    <Round left={14} glyph="left" W={props.W} />
    <span style={{ position: "absolute", left: 55, top: 63, lineHeight: "29px", fontSize: 20, fontWeight: 700, color: props.W.ink, letterSpacing: 0.1 }}>{props.title}</span>
    {props.share === true ? <Round left={262} glyph="share" W={props.W} /> : null}
    {props.pill ? (
      <span style={{ ...at(props.share === true ? 303 : 311, 62, props.share === true ? 73 : 65, 31), borderRadius: 16, background: "rgba(255,255,255,.72)", border: "1px solid rgba(34,34,34,.08)", display: "flex", alignItems: "center", justifyContent: "space-evenly", color: props.W.ink }}>
        <Glyph name="chat" size={16} weight={2} />
        <i style={{ width: 1, height: 14, background: props.W.ink, opacity: 0.6 }} />
        <Glyph name="home" size={16} weight={2} />
      </span>
    ) : null}
  </>
);

/** The big button: primary when ready, grey before, outlined for the second choice. */
export const WalletButton = (props: { readonly left: number; readonly top: number; readonly width: number; readonly look: "ready" | "off" | "outline"; readonly lock?: boolean; readonly W: WalletLook; readonly children: ReactNode }) => {
  const W = props.W;
  const look = {
    ready: { background: W.primary, color: W.card, border: "none" },
    off: { background: W.off, color: W.offText, border: "none" },
    outline: { background: W.card, color: W.primary, border: `1.5px solid ${W.primary}` },
  }[props.look];
  return (
    <span style={{ ...at(props.left, props.top, props.width, 54), boxSizing: "border-box", borderRadius: 10, ...look, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontSize: 21, fontWeight: 700 }}>
      {props.lock === true ? <Glyph name="lock" size={21} weight={2.2} /> : null}
      {props.children}
    </span>
  );
};

const KEYS = [
  [["1", ""], ["2", "ABC"], ["3", "DEF"]],
  [["4", "GHI"], ["5", "JKL"], ["6", "MNO"]],
  [["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"]],
  [["", ""], ["0", ""], ["del", ""]],
] as const;

const PAD_TOP = 598;

/** The iOS number pad (light); the key just typed greys for a beat. */
export const NumberPad = (props: { readonly pressed: string }) => (
  <div style={{ ...at(0, PAD_TOP, 390, 250), background: "#D2D5DB" }}>
    {KEYS.map((row, rowIndex) =>
      row.map(([key, letters], column) => {
        const blank = key === "" || key === "del";
        return (
          <span
            key={`${rowIndex}-${column}`}
            style={{ ...at(6 + column * 128, 6 + rowIndex * 52, 122, 46), borderRadius: 5, background: blank ? "transparent" : key === props.pressed ? "#B9BCC3" : "#FFFFFF", boxShadow: blank ? "none" : "0 1px 0 #898A8D", color: "#000000", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1 }}
          >
            {key === "del" ? (
              <svg width="24" height="18" viewBox="0 0 24 18" fill="none" stroke="#000000" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
                <path d="M7.5 1.5h14v15h-14L1 9z" />
                <path d="M11.5 5.5l6 7M17.5 5.5l-6 7" strokeLinecap="round" />
              </svg>
            ) : (
              <>
                <span style={{ fontSize: 25, fontWeight: 400 }}>{key}</span>
                {letters === "" ? null : <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: 2, marginTop: 1 }}>{letters}</span>}
              </>
            )}
          </span>
        );
      }),
    )}
  </div>
);

const money = (digits: string): string => `${(digits === "" ? "0" : digits).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}đ`;

/** The amount screen: who receives it with its safety band, the amount typed on the pad, the message and chips, the button. */
export const WalletAmountScreen = (props: { readonly frame: number; readonly at: number; readonly words: WalletWords; readonly look?: WalletLook }) => {
  const W = props.look ?? MOMO_LOOK;
  const w = props.words;
  const f = props.frame - props.at;
  const all = w.amount.replace(/\D/g, "");
  const [from, to] = WALLET_BEATS.amount;
  const count = f < from ? 0 : Math.max(0, Math.min(all.length, Math.floor(((f - from) / (to - from)) * all.length) + 1));
  const digits = all.slice(0, count);
  const ready = digits.length === all.length;
  const pressed = f >= from && f < to + 2 ? digits.at(-1) ?? "" : "";
  return (
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${W.tintTop} 0px, ${W.tintMid} 100px, ${W.page} 300px)`, fontFamily: PHONE_FONT, color: W.ink }}>
      <WalletHead title={w.amountTitle} pill W={W} />
      <div style={{ ...at(14, 116, 362, 111), boxSizing: "border-box", border: `1.5px solid ${W.greenFrame}`, borderRadius: 13, background: W.greenBand, overflow: "hidden" }}>
        <div style={{ ...at(-1.5, -1.5, 362, 70), background: W.card, borderRadius: 13, boxShadow: "0 2px 6px rgba(0,0,0,.08)" }}>
          <span style={{ ...at(15, 10, 50, 50), borderRadius: 25, background: W.tintMid, color: W.primary, display: "grid", placeItems: "center" }}>
            <Glyph name="shop" size={24} weight={2} />
          </span>
          <b style={{ position: "absolute", left: 79, top: 11, fontSize: 18, lineHeight: "24px", fontWeight: 600, letterSpacing: 0.2 }}>{w.recipient}</b>
          <span style={{ position: "absolute", left: 79, top: 37, fontSize: 16, lineHeight: "22px", color: W.muted }}>{w.recipientSub}</span>
        </div>
        <span style={{ ...at(8, 77, 18, 18), boxSizing: "border-box", borderRadius: 9, border: `1.8px solid ${W.greenCheck}`, color: W.greenCheck, display: "grid", placeItems: "center" }}>
          <Glyph name="check" size={11} weight={3.2} />
        </span>
        <span style={{ position: "absolute", left: 32, top: 74, fontSize: 15.5, lineHeight: "24px" }}>{w.verified}</span>
        <span style={{ position: "absolute", right: 14, top: 70, fontSize: 18, letterSpacing: 1, fontWeight: 700 }}>···</span>
      </div>
      <div style={{ ...at(14, 242, 362, 182), background: W.card, borderRadius: 13 }}>
        <span style={{ position: "absolute", left: 0, right: 0, top: 13, display: "flex", justifyContent: "center" }}>
          <b style={{ padding: "0 8px", fontSize: 37, lineHeight: "46px", fontWeight: 700, color: digits === "" ? W.muted : W.ink, borderBottom: `2px solid ${W.underline}` }}>{money(digits)}</b>
        </span>
        <span style={{ position: "absolute", left: 0, right: 0, top: 95, textAlign: "center", fontSize: 17, lineHeight: "24px", color: W.muted }}>{w.note}</span>
        <i style={{ position: "absolute", left: 14, right: 15, top: 125, borderTop: "1.5px dashed #DEDEE3" }} />
        <span style={{ position: "absolute", left: 14, top: 141, display: "flex", gap: 10 }}>
          {w.chips.map((chip) => (
            <span key={chip} style={{ height: 26, boxSizing: "border-box", padding: "0 10px", borderRadius: 13, border: `1px solid ${W.line}`, fontSize: 15.5, display: "flex", alignItems: "center" }}>
              {chip}
            </span>
          ))}
        </span>
      </div>
      <div style={{ ...at(0, PAD_TOP - 73, 390, 73), background: W.card }}>
        <WalletButton left={14} top={9} width={362} look={ready ? "ready" : "off"} W={W}>
          {w.button}
        </WalletButton>
      </div>
      <NumberPad pressed={pressed} />
      <Tap frame={props.frame} at={props.at + WALLET_BEATS.send} x={220} y={PAD_TOP - 37} />
    </div>
  );
};

const Row = (props: { readonly y: number; readonly label: string; readonly children: ReactNode; readonly color?: string; readonly bold?: boolean; readonly W: WalletLook }) => (
  <div style={{ position: "absolute", left: 14, right: 14, top: props.y - 14, height: 28, display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 18.5 }}>
    <span style={{ color: props.bold === true ? props.W.ink : props.W.label, fontWeight: props.bold === true ? 700 : 400 }}>{props.label}</span>
    <span style={{ color: props.color ?? props.W.ink, fontWeight: 600 }}>{props.children}</span>
  </div>
);

const Dashed = (props: { readonly y: number }) => <i style={{ position: "absolute", left: 14, right: 15, top: props.y, height: 0, borderTop: "1.5px dashed #D9D9DE" }} />;

const Chevron = (props: { readonly color: string }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={props.color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9 5l7 7-7 7" />
  </svg>
);

const Waves = (props: { readonly color: string }) => (
  <svg width="160" height="215" viewBox="0 0 160 215" style={{ position: "absolute", right: 0, top: 11 }} aria-hidden="true">
    <defs>
      <linearGradient id="rp-wave-fade" x1="0" x2="1">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
        <stop offset="0.55" stopColor="#FFFFFF" stopOpacity="1" />
      </linearGradient>
      <mask id="rp-wave-mask">
        <rect width="160" height="215" fill="url(#rp-wave-fade)" />
      </mask>
    </defs>
    <g mask="url(#rp-wave-mask)" fill="none" stroke={props.color} strokeWidth="3.4">
      {Array.from({ length: 24 }, (_unused, index) => {
        const y = 6 + index * 8.6;
        return <path key={y} d={`M0 ${y} q10 -4 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0`} />;
      })}
    </g>
  </svg>
);

/** The receipt's security pattern: spirograph curves, drawn once from their formula. */
const GUILLOCHE = (() => {
  const paths: string[] = [];
  for (const [big, small, arm] of [
    [190, 47, 150],
    [170, 59, 128],
  ] as const) {
    const points: string[] = [];
    for (let step = 0; step <= 2400; step += 1) {
      const t = (step / 2400) * Math.PI * 2 * small;
      const x = (big - small) * Math.cos(t) + arm * Math.cos(((big - small) / small) * t);
      const y = (big - small) * Math.sin(t) - arm * Math.sin(((big - small) / small) * t);
      points.push(`${(x * 0.78).toFixed(1)} ${(y * 0.78).toFixed(1)}`);
    }
    paths.push(`M${points.join("L")}`);
  }
  return paths;
})();

const Guilloche = (props: { readonly color: string }) => (
  <svg width="362" height="404" viewBox="-181 -202 362 404" style={{ position: "absolute", inset: 0 }} aria-hidden="true">
    <g fill="none" stroke={props.color} strokeWidth="0.35" opacity="0.55" transform="translate(0 30)">
      {GUILLOCHE.map((path) => (
        <path key={path.slice(0, 24)} d={path} />
      ))}
    </g>
  </svg>
);

/** The payment ticket: the scalloped top, the offer line, how to pay (the first source chosen), the total and Xác nhận. */
export const WalletConfirmScreen = (props: { readonly frame: number; readonly at: number; readonly words: WalletWords; readonly look?: WalletLook }) => {
  const W = props.look ?? MOMO_LOOK;
  const w = props.words;
  const scallop = "radial-gradient(circle 7px at 11.5px 0, transparent 97%, #000 100%) 0 0 / 23px 100% repeat-x";
  return (
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${W.tintTop} 0px, ${W.tintMid} 120px, ${W.page} 220px)`, fontFamily: PHONE_FONT, color: W.ink }}>
      <Waves color={W.wave} />
      <WalletHead title={w.confirmTitle} pill={false} W={W} />
      <div style={{ ...at(14, 121, 362, 218), background: W.card, borderRadius: "0 0 13px 13px", boxShadow: "0 8px 18px -10px rgba(0,0,0,.18)", mask: scallop, WebkitMask: scallop }}>
        <span style={{ ...at(15, 20, 23, 23), borderRadius: 12, border: "2.2px solid #F24B4B", color: "#F24B4B", display: "grid", placeItems: "center", fontSize: 14, fontWeight: 800, boxSizing: "border-box" }}>$</span>
        <b style={{ position: "absolute", left: 51, top: 17, fontSize: 21, lineHeight: "29px", fontWeight: 700 }}>{w.kind}</b>
        <Dashed y={54} />
        <Row y={83.7} label={w.amountLabel} color={W.blue} W={W}>
          {w.amount}
        </Row>
        <Row y={120.8} label={w.toLabel} color={W.blue} W={W}>
          {titled(w.recipient)}
        </Row>
        <Row y={157.9} label={w.contentLabel} W={W}>
          {w.content}
        </Row>
        <Row y={195} label={w.feeLabel} W={W}>
          {w.fee}
        </Row>
      </div>
      <div style={{ ...at(14, 353, 362, 55), background: W.card, borderRadius: 13, display: "flex", alignItems: "center", padding: "0 14px 0 15px", boxSizing: "border-box", gap: 12 }}>
        <i style={{ width: 24, height: 15, borderRadius: 3, background: "#FFC51B" }} />
        <b style={{ fontSize: 19, fontWeight: 700 }}>{w.offer}</b>
        <span style={{ marginLeft: "auto", fontSize: 16.5, color: W.muted }}>{w.offerPick}</span>
        <Chevron color={W.ink} />
      </div>
      <div style={{ ...at(14, 422, 362, 181), background: W.card, borderRadius: 13 }}>
        <span style={{ position: "absolute", left: 14, top: 13, display: "flex", alignItems: "center", gap: 8, fontSize: 19.5, fontWeight: 700 }}>{w.payWith}</span>
        {w.sources.slice(0, 2).map((source, index) => (
          <div key={source.name} style={{ ...at(14, 50 + index * 63, 333, 54), boxSizing: "border-box", borderRadius: 12, border: index === 0 ? `1.6px solid ${W.primary}` : "1px solid #D6D6DB" }}>
            <i style={{ ...at(12, 16, 20, 20), borderRadius: 10, background: index === 0 ? W.primary : "linear-gradient(180deg, #1B4C9C 50%, #E5243B 50%)" }} />
            <span style={{ position: "absolute", left: 44, top: 6, fontSize: 16.5, color: W.label, lineHeight: "20px" }}>{source.name}</span>
            <b style={{ position: "absolute", left: 44, top: 26, fontSize: 17, fontWeight: 600, lineHeight: "21px" }}>{source.value}</b>
            <i style={{ ...at(300, 16, 22, 22), boxSizing: "border-box", borderRadius: 11, background: index === 0 ? W.primary : W.card, border: index === 0 ? "none" : `2px solid ${W.ink}` }} />
            {index === 0 ? <i style={{ ...at(307, 23, 8, 8), borderRadius: 4, background: W.card }} /> : null}
          </div>
        ))}
      </div>
      <div style={{ ...at(0, 679, 390, 169), background: W.card }}>
        <span style={{ position: "absolute", left: 14, top: 14, fontSize: 18, lineHeight: "24px" }}>{w.totalLabel}</span>
        <b style={{ position: "absolute", right: 14, top: 5, fontSize: 30, lineHeight: "40px", fontWeight: 800 }}>{w.amount}</b>
        <WalletButton left={14} top={51} width={362} look="ready" lock W={W}>
          {w.confirm}
        </WalletButton>
      </div>
      <Tap frame={props.frame} at={props.at + WALLET_BEATS.press} x={210} y={757} />
    </div>
  );
};

/** The receipt: the green-framed head with the amount, success, the time, the steps, the rows, then the two buttons. */
export const WalletDoneScreen = (props: { readonly frame: number; readonly at: number; readonly words: WalletWords; readonly look?: WalletLook }) => {
  const W = props.look ?? MOMO_LOOK;
  const w = props.words;
  const frameBorder = `linear-gradient(${W.card}, ${W.card}) padding-box, linear-gradient(90deg, #7BC943 0%, #CFEFB8 65%, rgba(255,255,255,0) 100%) border-box`;
  const pop = 0.9 + 0.1 * progress(props.frame, props.at + WALLET_BEATS.done, props.at + WALLET_BEATS.done + 8);
  return (
    <div style={{ position: "absolute", inset: 0, background: `linear-gradient(180deg, ${W.tintTop} 0px, ${W.tintMid} 106px, ${W.page} 106px)`, fontFamily: PHONE_FONT, color: W.ink }}>
      <WalletHead title={w.doneTitle} pill share W={W} />
      <div style={{ ...at(14, 107, 362, 365), background: W.card, borderRadius: 13, overflow: "hidden" }}>
        <Guilloche color={W.guilloche} />
        <div style={{ ...at(10, 9, 341, 101), boxSizing: "border-box", border: "1.5px solid transparent", borderRadius: 13, background: frameBorder }}>
          <span style={{ position: "absolute", left: 10, top: 18, color: "#1E88E5" }}>{W.provider === null ? <Glyph name="bank" size={48} weight={2.4} /> : <AppIcon provider={W.provider} size={50} />}</span>
          <span style={{ position: "absolute", left: 80, top: 9, right: 8, fontSize: 16.5, lineHeight: "23px", color: "#555555", textTransform: "uppercase" }}>{w.doneLine}</span>
          <b style={{ position: "absolute", left: 80, top: 52, fontSize: 28.5, lineHeight: "38px", fontWeight: 800, transform: `scale(${pop})`, transformOrigin: "0 50%" }}>{`-${w.amount}`}</b>
        </div>
        <Row y={133} label={w.statusLabel} W={W}>
          <span style={{ display: "inline-flex", alignItems: "center", height: 29, padding: "0 14px", borderRadius: 15, background: W.greenPill, color: W.green, fontSize: 17, fontWeight: 700 }}>{w.success}</span>
        </Row>
        <Row y={174} label={w.timeLabel} W={W}>
          {w.time}
        </Row>
        <Row y={212} label={w.process} bold W={W}>
          <Chevron color={W.ink} />
        </Row>
        <Dashed y={233} />
        <Row y={261} label={w.amountLabel} W={W}>
          {w.amount}
        </Row>
        <Row y={297} label={w.payWith} W={W}>
          {w.sources[0]?.name ?? ""}
        </Row>
        <Row y={334} label={w.feeLabel} W={W}>
          {w.fee}
        </Row>
      </div>
      <div style={{ ...at(14, 485, 362, 104), background: W.card, borderRadius: 13 }}>
        <Row y={33} label={w.toLabel} W={W}>
          {titled(w.recipient)}
        </Row>
        <Row y={71} label={w.contentLabel} W={W}>
          {w.content}
        </Row>
      </div>
      <div style={{ ...at(0, 721, 390, 127), background: W.card }}>
        <WalletButton left={14} top={9} width={175} look="outline" W={W}>
          {w.care}
        </WalletButton>
        <WalletButton left={199} top={9} width={177} look="ready" W={W}>
          {w.again}
        </WalletButton>
      </div>
    </div>
  );
};

/** The whole payment from `at`: the amount typed and sent, the ticket sliding in and confirmed, the receipt (WALLET_BEATS). */
export const WalletPayFlow = (props: { readonly frame: number; readonly at: number; readonly words: WalletWords; readonly look?: WalletLook }) => {
  const f = props.frame;
  const confirm = progress(f, props.at + WALLET_BEATS.confirm, props.at + WALLET_BEATS.confirm + 10);
  const done = progress(f, props.at + WALLET_BEATS.done, props.at + WALLET_BEATS.done + 10);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <WalletAmountScreen {...props} />
      {confirm > 0 ? (
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - confirm) * 100}%)`, boxShadow: "-12px 0 30px rgba(0,0,0,.12)" }}>
          <WalletConfirmScreen {...props} />
        </div>
      ) : null}
      {done > 0 ? (
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - done) * 100}%)` }}>
          <WalletDoneScreen {...props} />
        </div>
      ) : null}
    </div>
  );
};
