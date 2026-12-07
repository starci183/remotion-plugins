// The money screens of the bank and wallet walks, drawn with the approved landing's payment screens (providers/wallet.tsx:
// the amount typed on the iOS pad, the ticket confirmed, the receipt) in the walk's own colours. One frame-pure walk shared by
// BankTransferFlow and WalletFlow: a step and the frames since it began pick the screen and its moment.
import React, { type ReactNode } from "react";
import { progress } from "../core/anim";
import { PhoneStatusBar } from "../core/devices";
import { GENERIC_WALLET_LOOK, WALLET_BEATS, WalletAmountScreen, WalletConfirmScreen, WalletDoneScreen, type WalletLook, type WalletWords } from "../providers/wallet";
import { PHONE_STATUS_H } from "../chat/devices";

/** The moments of the walk. */
export type PayMoment = "empty" | "typing" | "typed" | "send" | "confirm" | "press" | "done";

/** The landing screens are 390 x 848 with the status bar drawn over their top 54 px. */
const LANDING_H = 848;

/** The walk at a moment, `t` frames into it (a large `t` is settled). */
export const PayWalk = (props: { readonly moment: PayMoment; readonly t: number; readonly words: WalletWords; readonly look: WalletLook }) => {
  const { moment, words, look } = props;
  const t = Math.max(0, props.t);
  const B = WALLET_BEATS;
  const amountAt = (local: number) => <WalletAmountScreen frame={local} at={0} words={words} look={look} />;
  const slide = (under: ReactNode, over: ReactNode) => {
    const k = progress(t, 0, 10);
    return (
      <>
        {k < 1 ? under : null}
        <div style={{ position: "absolute", inset: 0, transform: `translateX(${(1 - k) * 100}%)`, boxShadow: k < 1 ? "-12px 0 30px rgba(0,0,0,.12)" : undefined }}>{over}</div>
      </>
    );
  };
  if (moment === "empty") return amountAt(0);
  if (moment === "typing") return amountAt(Math.min(B.amount[0] + t, B.amount[1] + 2));
  if (moment === "typed") return amountAt(B.amount[1] + 3);
  if (moment === "send") return amountAt(B.send + Math.min(t, 12));
  if (moment === "confirm") return slide(amountAt(B.send + 12), <WalletConfirmScreen frame={B.confirm + Math.min(t, B.press - B.confirm - 12)} at={0} words={words} look={look} />);
  if (moment === "press") return <WalletConfirmScreen frame={B.press + Math.min(t, 14)} at={0} words={words} look={look} />;
  return slide(<WalletConfirmScreen frame={B.press + 14} at={0} words={words} look={look} />, <WalletDoneScreen frame={B.done + t} at={0} words={words} look={look} />);
};

/**
 * Places a landing screen: bare, it fills a 390 x 844 screen and draws its own status bar; embedded in the chat PhoneFrame
 * (which already draws the status bar and home strip), it is laid over that frame's whole screen, shifted up by the bar.
 */
export const PayScreenBox = (props: { readonly embedded: boolean; readonly clock: string; readonly children: ReactNode }) =>
  props.embedded ? (
    <div style={{ position: "relative", flex: 1, minHeight: 0 }}>
      <div style={{ position: "absolute", left: 0, top: -PHONE_STATUS_H, width: 390, height: LANDING_H, overflow: "hidden", zIndex: 2 }}>
        {props.children}
        <PhoneStatusBar time={props.clock} dark />
      </div>
    </div>
  ) : (
    <div style={{ position: "relative", width: 390, height: 844, overflow: "hidden" }}>
      {props.children}
      <PhoneStatusBar time={props.clock} dark />
    </div>
  );

/** A wallet look in a walk's own colours: the primary for buttons and the underline, a light tint for the page's top. */
export const lookOf = (colors: { readonly primary: string; readonly accent: string; readonly tint: string }): WalletLook => ({
  ...GENERIC_WALLET_LOOK,
  provider: null,
  primary: colors.primary,
  underline: colors.accent,
  tintTop: colors.tint,
  tintMid: colors.tint,
  wave: colors.tint,
  guilloche: colors.tint,
});

/** The words of a transfer to a shop, in a bank or wallet's plain Vietnamese. */
export const payWordsOf = (story: { readonly shop: string; readonly amount: string; readonly note: string; readonly time: string; readonly source: string; readonly sourceValue: string; readonly button: string; readonly recipientSub: string }): WalletWords => ({
  amountTitle: "Chuyển tiền",
  recipient: story.shop.toLocaleUpperCase("vi"),
  recipientSub: story.recipientSub,
  verified: "Người nhận đã xác thực",
  amount: story.amount,
  note: story.note,
  chips: ["Thanh toán", "Đặt cọc"],
  button: story.button,
  confirmTitle: "Xác nhận giao dịch",
  kind: "Chuyển tiền",
  amountLabel: "Số tiền",
  toLabel: "Người nhận",
  contentLabel: "Nội dung",
  content: story.note,
  feeLabel: "Phí giao dịch",
  fee: "Miễn phí",
  offer: "Ưu đãi",
  offerPick: "Chọn",
  payWith: "Nguồn tiền",
  sources: [
    { name: story.source, value: story.sourceValue },
    { name: "Thẻ liên kết", value: "**** 0123" },
  ],
  totalLabel: "Tổng thanh toán",
  confirm: "Xác nhận",
  doneTitle: "Chi tiết giao dịch",
  doneLine: `Chuyển tiền đến ${story.shop}`,
  statusLabel: "Trạng thái",
  success: "Thành công",
  timeLabel: "Thời gian",
  time: story.time,
  process: "Tiến trình giao dịch",
  care: "Liên hệ hỗ trợ",
  again: "Chuyển thêm",
});
