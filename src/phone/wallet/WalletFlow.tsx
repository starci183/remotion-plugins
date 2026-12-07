// The customer's payment, walked by step: the film drives `step` and the wallet shows the matching screen.
//   step 0  Home (the "Quét mã" quick action lights up so the next tap reads)
//   step 1  Scan the shop's QR
//   step 2  Pay confirm, button at rest
//   step 3  Pay confirm, button pressed ("Đang xử lý")
//   step 4  Success receipt (WALLET_FINAL_STEP)
// The history screen is not part of the walk; films that need it use WalletHistory on its own.
// `enteredAt` is the absolute Remotion frame when the current step began; the screen's small entrance plays from there.
// Leave it out and the screen is shown settled.
import { useCurrentFrame } from "remotion";
import { WalletConfirm, WalletHome, WalletScan, WalletSuccess, type WalletStory } from "./screens";

/** The last step of the walk: the success receipt. */
export const WALLET_FINAL_STEP = 4;

/** Props of the walk: the story facts plus the step and, optionally, the frame the step began. */
export interface WalletFlowProps extends WalletStory {
  /** 0..WALLET_FINAL_STEP; values outside are clamped. */
  readonly step: number;
  /** Absolute frame when `step` began, for the entrance; omitted means settled. */
  readonly enteredAt?: number;
}

/**
 * The wallet walk. Steps 2 and 3 share one confirm screen: the confirm keeps its own entrance settled at step 3 and only
 * the press animates, so the screen does not re-enter when the button is tapped.
 */
export const WalletFlow = ({ shop, amount, note, time, code, step, enteredAt }: WalletFlowProps) => {
  const frame = useCurrentFrame();
  const story: WalletStory = { shop, amount, note, time, code };
  const s = Math.max(0, Math.min(WALLET_FINAL_STEP, Math.floor(step)));
  // Frames since this step began; a large number (settled) when the film gives no start frame.
  const t = enteredAt === undefined ? 999 : Math.max(0, frame - enteredAt);
  if (s === 0) return <WalletHome time={time} t={t} litAction="scan" />;
  if (s === 1) return <WalletScan time={time} t={t} />;
  if (s === 2) return <WalletConfirm story={story} t={t} />;
  if (s === 3) return <WalletConfirm story={story} pressed pressedT={t} />;
  return <WalletSuccess story={story} t={t} />;
};
