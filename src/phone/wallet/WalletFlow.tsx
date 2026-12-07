// The customer's payment, walked by step, drawn with the approved landing's payment screens in the generic pink wallet look:
//   step 0  the transfer page, empty
//   step 1  the amount typed on the pad (the shop already filled in, as after a QR scan)
//   step 2  the ticket to confirm, button at rest
//   step 3  the confirm pressed
//   step 4  the receipt (WALLET_FINAL_STEP)
// The older drawings (WalletHome, WalletScan, WalletConfirm, WalletSuccess, WalletHistory) stay exported for custom cuts.
// `enteredAt` is the absolute Remotion frame when the current step began; the screen's small entrance plays from there.
// Leave it out and the screen is shown settled.
import { useCurrentFrame } from "remotion";
import { GENERIC_WALLET_LOOK, type WalletWords } from "../../providers/wallet";
import { PayScreenBox, PayWalk, payWordsOf, type PayMoment } from "../pay-screens";
import type { WalletStory } from "./screens";
import { clockOf } from "./theme";

/** The last step of the walk: the success receipt. */
export const WALLET_FINAL_STEP = 4;

/** Props of the walk: the story facts plus the step and, optionally, the frame the step began. */
export interface WalletFlowProps extends WalletStory {
  /** 0..WALLET_FINAL_STEP; values outside are clamped. */
  readonly step: number;
  /** Absolute frame when `step` began, for the entrance; omitted means settled. */
  readonly enteredAt?: number;
  /** The wallet's balance shown as the source on the ticket (whole dong; default 1250000). */
  readonly balance?: number;
  /** Any line of the screens to change. */
  readonly words?: Partial<WalletWords>;
}

/**
 * The wallet walk. Steps 2 and 3 share one confirm screen: the confirm keeps its own entrance settled at step 3 and only
 * the press animates, so the screen does not re-enter when the button is tapped.
 */
export const WalletFlow = ({ shop, amount, note, time, step, enteredAt, balance = 1250000, words }: WalletFlowProps) => {
  const frame = useCurrentFrame();
  const s = Math.max(0, Math.min(WALLET_FINAL_STEP, Math.floor(step)));
  // Frames since this step began; a large number (settled) when the film gives no start frame.
  const t = enteredAt === undefined ? 999 : Math.max(0, frame - enteredAt);
  const all = { ...payWordsOf({ shop, amount: `${amount.toLocaleString("de-DE")}đ`, note, time, source: "Số dư ví", sourceValue: `${balance.toLocaleString("de-DE")}đ`, button: "Chuyển tiền", recipientSub: "Ví đã xác thực" }), ...words };
  const moments: ReadonlyArray<PayMoment> = ["empty", "typing", "confirm", "press", "done"];
  return (
    <PayScreenBox embedded={false} clock={clockOf(time)}>
      <PayWalk moment={moments[s] ?? "done"} t={t} words={all} look={GENERIC_WALLET_LOOK} />
    </PayScreenBox>
  );
};
