// The review sheet of the e-wallet (composition `wallet-sheet`): every screen side by side in a plain phone bezel, so the
// owner can check the look on one still. Render the last frame: every entrance has settled by then.
// The bezel is the shared PhoneFrame of src/chat/devices.tsx, so the wallet sits in the same phone as the chats.
import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { PHONE_STATUS_H, PhoneFrame } from "../../src/chat/devices";
import { WalletConfirm, WalletHistory, WalletHome, WalletScan, WalletSuccess, type WalletStory } from "../../src/phone/wallet/screens";
import { W, WALLET_FONT, WALLET_SCREEN } from "../../src/phone/wallet/theme";

/** The sheet runs this many frames; the entrances (at most ~20 frames) are settled on the last one. */
export const WALLET_SHEET_FRAMES = 30;

/** The demo story of the sheet: a fake shop, amount, note, time and code. */
const DEMO: WalletStory = {
  shop: "Cửa hàng Nông sản Xanh",
  amount: 1250000,
  note: "Thanh toán đơn hàng #0123",
  time: "14:32 - 06/12/2026",
  code: "0000000123",
};

/**
 * One screen in the shared PhoneFrame (src/chat/devices.tsx). PhoneFrame draws its own status bar and home strip
 * around a 390x760 child area, but the wallet screens are the whole 390x844 screen with their own status bar, so the
 * screen is laid over that area: shifted up by the frame's status-bar height and raised above its home strip.
 */
const Bezel = ({ children, scale }: { readonly children: ReactNode; readonly scale: number }) => (
  <PhoneFrame scale={scale}>
    <div style={{ position: "absolute", left: 0, top: -PHONE_STATUS_H, width: WALLET_SCREEN.width, height: WALLET_SCREEN.height, zIndex: 2 }}>
      {children}
    </div>
  </PhoneFrame>
);

/** The sheet: a title, then six phones (home, scan, confirm, confirm pressed, success, history) with captions. */
export const WalletSheet = () => {
  const scale = 0.66;
  const items: ReadonlyArray<{ label: string; node: ReactNode }> = [
    { label: "1. Trang chủ", node: <WalletHome time={DEMO.time} t={999} litAction="scan" /> },
    { label: "2. Quét mã", node: <WalletScan time={DEMO.time} t={999} /> },
    { label: "3. Xác nhận", node: <WalletConfirm story={DEMO} t={999} /> },
    { label: "3b. Đã bấm xác nhận", node: <WalletConfirm story={DEMO} pressed pressedT={4} /> },
    { label: "4. Thành công", node: <WalletSuccess story={DEMO} t={999} /> },
    { label: "5. Lịch sử", node: <WalletHistory story={DEMO} t={999} /> },
  ];
  return (
    <AbsoluteFill style={{ background: "#F6F1F4", fontFamily: WALLET_FONT, alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontSize: 34, fontWeight: 700, color: W.ink, marginBottom: 8 }}>Ví điện tử của khách: luồng thanh toán</div>
      <div style={{ fontSize: 18, color: W.muted, marginBottom: 36 }}>Không logo, không tên thương hiệu. Số tiền và mã giao dịch đều là dữ liệu giả.</div>
      <div style={{ display: "flex", gap: 26, alignItems: "flex-start" }}>
        {items.map((item) => (
          <div key={item.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <Bezel scale={scale}>{item.node}</Bezel>
            <div style={{ fontSize: 19, fontWeight: 600, color: W.magentaDeep }}>{item.label}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
