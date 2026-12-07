// Preview sheet of every bank screen (composition `bank-sheet`, 1920x1080).
// Top row: the transfer flow (home, typing, confirm pressed, receipt) in the green skin.
// Bottom row: history, balance change, then the purple skin to prove themes swap.
// Phones use the shared PhoneFrame from src/chat/devices.tsx; screens render embedded inside it.
// Entrances play over the first frames; the last frame is fully settled for stills.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { APP_FONT as FONT } from "../../src/core/theme";
import { PhoneFrame } from "../../src/chat/devices";
import { BankEmbedded } from "../../src/phone/bank/parts";
import { BankBalanceChange, BankHistory, BankTransferFlow } from "../../src/phone/bank/screens";
import { GREEN_BANK, PURPLE_BANK, type BankTheme } from "../../src/phone/bank/theme";

/** Length of the sheet; the last frame (BANK_SHEET_FRAMES - 1) is the settled still. */
export const BANK_SHEET_FRAMES = 60;

/** Scale of each phone on the sheet (two rows of four must fit 1080 tall). */
const SCALE = 0.54;

/**
 * One labelled phone on the sheet, drawn in the shared PhoneFrame (bezel, status bar, home strip).
 * The status bar takes the theme's primary colour so it runs into the screen's green header;
 * `homeBg` matches what sits at the bottom of that screen (white tab bar or the grey page).
 */
const Cell = ({ label, theme, homeBg, children }: { label: string; theme: BankTheme; homeBg?: string; children: React.ReactNode }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
    <PhoneFrame scale={SCALE} statusBg={theme.primary} statusFg={theme.onPrimary} homeBg={homeBg ?? theme.bg} screenBg={theme.bg}>
      <BankEmbedded>{children}</BankEmbedded>
    </PhoneFrame>
    <div style={{ fontSize: 17, fontWeight: 600, color: "#374151" }}>{label}</div>
  </div>
);

/** Demo props shared by every flow cell (fake shop, amount, order code, time). */
const DEMO = {
  shop: "Cửa hàng Hoa Sen",
  amount: 1250000,
  note: "DH0123 thanh toán đơn hàng",
  time: "14:32 06/12/2026",
};

/** The sheet composition. */
export const BankSheet = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#EEF1EF", fontFamily: FONT, padding: "22px 0", alignItems: "center", justifyContent: "center", gap: 20 }}>
      <div style={{ display: "flex", gap: 56 }}>
        <Cell label="1. Trang chủ" theme={GREEN_BANK} homeBg={GREEN_BANK.card}>
          <BankTransferFlow {...DEMO} step={0} stepFrame={f} />
        </Cell>
        <Cell label="2. Nhập nội dung" theme={GREEN_BANK}>
          <BankTransferFlow {...DEMO} step={2} stepFrame={Math.min(f, 14)} />
        </Cell>
        <Cell label="3. Xác nhận (bấm)" theme={GREEN_BANK}>
          <BankTransferFlow {...DEMO} step={5} stepFrame={f} />
        </Cell>
        <Cell label="4. Biên lai" theme={GREEN_BANK}>
          <BankTransferFlow {...DEMO} step={6} stepFrame={f} />
        </Cell>
      </div>
      <div style={{ display: "flex", gap: 56 }}>
        <Cell label="5. Lịch sử (dò tay)" theme={GREEN_BANK}>
          <BankHistory scroll={Math.min(f, 40) * 2} highlight={3} stepFrame={f} />
        </Cell>
        <Cell label="6. Biến động số dư" theme={GREEN_BANK}>
          <BankBalanceChange amount={DEMO.amount} note={DEMO.note} time={DEMO.time} stepFrame={f} />
        </Cell>
        <Cell label="Giao diện tím: trang chủ" theme={PURPLE_BANK} homeBg={PURPLE_BANK.card}>
          <BankTransferFlow {...DEMO} step={0} stepFrame={f} theme={PURPLE_BANK} />
        </Cell>
        <Cell label="Giao diện tím: biên lai" theme={PURPLE_BANK}>
          <BankTransferFlow {...DEMO} step={6} stepFrame={f} theme={PURPLE_BANK} />
        </Cell>
      </div>
    </AbsoluteFill>
  );
};

