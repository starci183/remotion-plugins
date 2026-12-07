// SePay on the phone: the money a customer transfers reaches the shop's bank account and SePay sees it: the push of the credit
// drops in, the transactions page with the account and its balance, the new credit sliding in lit at the top with its content
// code, and the chip that it was passed on (the shop's webhook). SePay's blue is the one of its logo (#3E6AC8).
import React from "react";
import { arrive, countTo, progress } from "../core/anim";
import { Glyph } from "../core/glyph";
import { PHONE_FONT } from "../core/theme";
import { ProviderLogo } from "./brand";
import { PushCard } from "./tool-screens";

export type SePayWords = {
  /** The page title ("Giao dịch"). */
  readonly title: string;
  /** The bank account SePay watches ("VietinBank · 1088 6688 99"). */
  readonly account: string;
  readonly balanceLabel: string;
  readonly balance: string;
  /** The new credit: amount ("+490.000đ"), content ("DH1024 Chi Lan"), time. */
  readonly credit: { readonly amount: string; readonly content: string; readonly time: string };
  /** The older rows under it. */
  readonly rows: ReadonlyArray<{ readonly amount: string; readonly content: string; readonly time: string }>;
  /** The chip once SePay has passed the credit on ("Đã báo đơn hàng"). */
  readonly sent: string;
  /** The push: its title and line. */
  readonly pushTitle: string;
  readonly pushText: string;
};

const S = { blue: "#3E6AC8", deep: "#2B4FA0", soft: "#EAF0FB", ink: "#16213A", muted: "#6A7590", line: "#E6EAF2", ground: "#F4F6FA", green: "#13A05F", greenSoft: "#E5F6EE" } as const;

const Row = (props: { readonly amount: string; readonly content: string; readonly time: string; readonly lit?: number; readonly sent?: string; readonly sentT?: number }) => (
  <div style={{ display: "flex", gap: 12, padding: "13px 14px", borderRadius: 14, background: "#FFFFFF", border: `1.5px solid ${(props.lit ?? 0) > 0 ? S.blue : S.line}`, boxShadow: (props.lit ?? 0) > 0 ? `0 10px 26px -16px ${S.blue}` : "none" }}>
    <span style={{ width: 38, height: 38, flex: "none", borderRadius: 19, background: S.greenSoft, color: S.green, display: "grid", placeItems: "center" }}>
      <Glyph name="bank" size={19} weight={2} />
    </span>
    <span style={{ flex: 1, minWidth: 0 }}>
      <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
        <b style={{ fontSize: 17, fontWeight: 700, color: S.green, fontVariantNumeric: "tabular-nums" }}>{props.amount}</b>
        <span style={{ fontSize: 12.5, color: S.muted }}>{props.time}</span>
      </span>
      <span style={{ display: "block", marginTop: 3, fontSize: 14, color: S.ink, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{props.content}</span>
      {props.sent === undefined ? null : (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5, marginTop: 7, padding: "3px 9px", borderRadius: 999, background: S.soft, color: S.deep, fontSize: 12, fontWeight: 600, opacity: props.sentT ?? 1, transform: `scale(${0.85 + 0.15 * (props.sentT ?? 1)})`, transformOrigin: "0 50%" }}>
          <Glyph name="check" size={12} weight={2.6} />
          {props.sent}
        </span>
      )}
    </span>
  </div>
);

/** SePay's transactions page as a credit lands, from `at`: push (0..50), the row slides in (20), its amount counts (24..48), sent (44). */
export const SePayScreen = (props: { readonly frame: number; readonly at: number; readonly words: SePayWords }) => {
  const f = props.frame;
  const w = props.words;
  const push = progress(f, props.at, props.at + 10) * (1 - progress(f, props.at + 40, props.at + 50));
  const slide = progress(f, props.at + 20, props.at + 32);
  const count = progress(f, props.at + 24, props.at + 48);
  const sent = progress(f, props.at + 44, props.at + 54);
  return (
    <div style={{ position: "absolute", inset: 0, background: S.ground, color: S.ink, fontFamily: PHONE_FONT }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 108, background: "#FFFFFF", borderBottom: `1px solid ${S.line}` }}>
        <div style={{ position: "absolute", left: 16, right: 16, top: 60, display: "flex", alignItems: "center", gap: 10 }}>
          <ProviderLogo provider="sepay" height={28} />
          <b style={{ fontSize: 19, fontWeight: 700, color: S.blue }}>SePay</b>
          <span style={{ flex: 1 }} />
          <Glyph name="bell" size={22} weight={1.9} color={S.ink} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 14, right: 14, top: 122, borderRadius: 18, padding: "16px 18px", background: `linear-gradient(135deg, ${S.blue} 0%, ${S.deep} 100%)`, color: "#FFFFFF" }}>
        <div style={{ fontSize: 13.5, opacity: 0.85 }}>{w.account}</div>
        <div style={{ marginTop: 10, fontSize: 13, opacity: 0.85 }}>{w.balanceLabel}</div>
        <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.4, fontVariantNumeric: "tabular-nums" }}>{w.balance}</div>
      </div>
      <div style={{ position: "absolute", left: 16, top: 262, fontSize: 18, fontWeight: 700 }}>{w.title}</div>
      <div style={{ position: "absolute", left: 14, right: 14, top: 298, display: "flex", flexDirection: "column", gap: 10 }}>
        <div style={{ opacity: slide, transform: `translateY(${(1 - slide) * -30}px)`, height: slide * 96, marginBottom: (slide - 1) * 10, overflow: "visible" }}>
          <Row amount={countTo(w.credit.amount, count)} content={w.credit.content} time={w.credit.time} lit={slide} sent={w.sent} sentT={sent} />
        </div>
        {w.rows.map((row, index) => (
          <div key={`${index}-${row.content}`} style={arrive(f, props.at - 20 + index * 3)}>
            <Row {...row} />
          </div>
        ))}
      </div>
      {push > 0 ? <PushCard opacity={push} provider="sepay" title={w.pushTitle} text={w.pushText} /> : null}
    </div>
  );
};
