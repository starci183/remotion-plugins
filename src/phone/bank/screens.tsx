// The bank app screens a film needs to show the money flow:
//   customer pays the shop by transfer (BankTransferFlow, screens 1-4),
//   the owner reads the balance-change notice (BankBalanceChange),
//   and, in "before" scenes, scrolls the history to match payments by hand (BankHistory).
//
// Truth rules: no logo, no bank name, masked fake account numbers only, fake codes and amounts,
// and never an OTP / password / PIN field. Icons are heroicons, never emoji or arrow glyphs.
import { lookOf, PayScreenBox, PayWalk, payWordsOf, type PayMoment } from "../pay-screens";
import type { WalletWords } from "../../providers/wallet";
import React from "react";
import {
  BanknotesIcon,
  BellIcon,
  BuildingStorefrontIcon,
  ChevronLeftIcon,
  ClockIcon,
  CreditCardIcon,
  DocumentDuplicateIcon,
  EyeSlashIcon,
  FunnelIcon,
  HomeIcon,
  MagnifyingGlassIcon,
  QrCodeIcon,
  ShareIcon,
  Squares2X2Icon,
  UserCircleIcon,
  ArrowsRightLeftIcon,
  CheckIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import {
  BankClock,
  Card,
  enter,
  Field,
  GhostButton,
  Header,
  HiddenDots,
  IconTile,
  KeyValue,
  PrimaryButton,
  riseStyle,
  Screen,
  SETTLED,
  StatusBar,
  typed,
  useBankEmbedded,
  vnd,
} from "./parts";
import { GREEN_BANK, type BankTheme } from "./theme";

/** The owner's own (fake, masked) account shown on home and as the "from" account. */
const OWN_ACCOUNT = "**** 6789";
/** The shop's (fake, masked) receiving account. */
const SHOP_ACCOUNT = "**** 4321";
/** Fake transaction code printed on the receipt. */
const FAKE_TX_CODE = "GD2612 0618 3307";

// ---------------------------------------------------------------------------------------------
// Steps of BankTransferFlow. One number per visible state, so a scene just counts up.
// ---------------------------------------------------------------------------------------------

/** Step 0: home screen. */
const STEP_HOME = 0;
/** Step 1: transfer form, amount being typed. */
const STEP_TYPE_AMOUNT = 1;
/** Step 2: transfer form, note being typed. */
const STEP_TYPE_NOTE = 2;
/** Step 3: transfer form filled, "Tiếp tục" pressed. */
const STEP_CONTINUE = 3;
/** Step 4: confirm screen. */
const STEP_CONFIRM = 4;
/** Step 5: confirm screen, "Xác nhận" pressed. */
const STEP_CONFIRM_PRESS = 5;
/** Step 6: success receipt. */
const STEP_SUCCESS = 6;

/** Last step of BankTransferFlow (the success receipt). */
export const BANK_TRANSFER_FINAL_STEP = STEP_SUCCESS;

// ---------------------------------------------------------------------------------------------
// Screen 1: Home
// ---------------------------------------------------------------------------------------------

/** One quick action tile on the home screen. */
const Action = ({ theme, icon, label, pressed }: { theme: BankTheme; icon: React.ReactNode; label: string; pressed?: boolean }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, width: 78 }}>
    <div style={{ transform: pressed ? "scale(0.92)" : "none", borderRadius: "50%", boxShadow: pressed ? `0 0 0 6px ${theme.tint}` : "none" }}>
      <IconTile theme={theme} size={52} solid={pressed}>
        {icon}
      </IconTile>
    </div>
    <span style={{ fontSize: 13, fontWeight: 500, textAlign: "center", color: theme.ink }}>{label}</span>
  </div>
);

/** Bottom tab bar of the home screen (icons + words, the centre QR raised). */
const TabBar = ({ theme }: { theme: BankTheme }) => {
  // Standalone the bar also covers the home-indicator area; inside PhoneFrame the frame owns that strip.
  const embedded = useBankEmbedded();
  const tab = (icon: React.ReactNode, label: string, active?: boolean) => (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, color: active ? theme.primary : theme.mute }}>
      {icon}
      <span style={{ fontSize: 11, fontWeight: active ? 600 : 400 }}>{label}</span>
    </div>
  );
  return (
    <div
      style={{
        marginTop: "auto",
        height: embedded ? 60 : 84,
        flexShrink: 0,
        background: theme.card,
        borderTop: `1px solid ${theme.line}`,
        display: "flex",
        alignItems: "flex-start",
        paddingTop: 10,
      }}
    >
      {tab(<HomeIcon width={24} />, "Trang chủ", true)}
      {tab(<ClockIcon width={24} />, "Lịch sử")}
      <div style={{ flex: 1, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            width: 56,
            height: 56,
            marginTop: -26,
            borderRadius: "50%",
            background: theme.primary,
            color: theme.onPrimary,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: `0 6px 14px ${theme.primary}55`,
          }}
        >
          <QrCodeIcon width={28} />
        </div>
      </div>
      {tab(<BellIcon width={24} />, "Thông báo")}
      {tab(<UserCircleIcon width={24} />, "Cá nhân")}
    </div>
  );
};

/**
 * Screen 1, home: greeting band, account card with a masked number and dot-hidden balance,
 * quick actions (Chuyển tiền, Quét QR, Lịch sử, Tiện ích), and a tab bar.
 * `pressTransfer` lights the "Chuyển tiền" tile as if tapped.
 */
export const BankHome = ({
  theme = GREEN_BANK,
  stepFrame = SETTLED,
  pressTransfer,
}: {
  theme?: BankTheme;
  stepFrame?: number;
  pressTransfer?: boolean;
}) => (
  <Screen theme={theme}>
    {/* Green band with greeting; the account card overlaps its lower edge. */}
    <div style={{ background: `linear-gradient(180deg, ${theme.primary}, ${theme.primaryDeep})`, color: theme.onPrimary, paddingBottom: 70 }}>
      <StatusBar color={theme.onPrimary} />
      <div style={{ display: "flex", alignItems: "center", padding: "10px 20px", gap: 12 }}>
        <div style={{ width: 42, height: 42, borderRadius: "50%", background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <UserCircleIcon width={28} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13, opacity: 0.85 }}>Xin chào</div>
          <div style={{ fontSize: 17, fontWeight: 700 }}>{theme.appTitle}</div>
        </div>
        <MagnifyingGlassIcon width={24} />
        <BellIcon width={24} />
      </div>
    </div>

    {/* Account card. */}
    <div style={{ padding: "0 16px", marginTop: -58, ...riseStyle(enter(stepFrame, 2)) }}>
      <Card theme={theme} style={{ padding: 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <IconTile theme={theme} size={36}>
            <CreditCardIcon width={20} />
          </IconTile>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, color: theme.mute }}>Tài khoản thanh toán</div>
            <div style={{ fontSize: 16, fontWeight: 600, letterSpacing: 1 }}>{OWN_ACCOUNT}</div>
          </div>
          <DocumentDuplicateIcon width={20} color={theme.mute} />
        </div>
        <div style={{ height: 1, background: theme.line, margin: "14px 0" }} />
        <div style={{ fontSize: 13, color: theme.mute }}>Số dư khả dụng</div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <HiddenDots color={theme.ink} />
          <span style={{ fontSize: 16, fontWeight: 600, color: theme.ink }}>VND</span>
          <div style={{ marginLeft: "auto", color: theme.primary }}>
            <EyeSlashIcon width={22} />
          </div>
        </div>
      </Card>
    </div>

    {/* Quick actions. */}
    <div style={{ padding: "16px 16px 0", ...riseStyle(enter(stepFrame, 6)) }}>
      <Card theme={theme} style={{ display: "flex", justifyContent: "space-between", padding: "18px 10px" }}>
        <Action theme={theme} icon={<ArrowsRightLeftIcon width={26} />} label="Chuyển tiền" pressed={pressTransfer} />
        <Action theme={theme} icon={<QrCodeIcon width={26} />} label="Quét QR" />
        <Action theme={theme} icon={<ClockIcon width={26} />} label="Lịch sử" />
        <Action theme={theme} icon={<Squares2X2Icon width={26} />} label="Tiện ích" />
      </Card>
    </div>

    {/* A neutral info strip in place of an ad banner (no promos, no brand art). */}
    <div style={{ padding: "16px 16px 0", ...riseStyle(enter(stepFrame, 10)) }}>
      <Card theme={theme} style={{ display: "flex", alignItems: "center", gap: 12, background: theme.tint, boxShadow: "none" }}>
        <IconTile theme={theme} size={40} solid>
          <ShieldCheckIcon width={22} />
        </IconTile>
        <div style={{ fontSize: 13, lineHeight: 1.45, color: theme.ink }}>
          Không chia sẻ mã xác thực cho bất kỳ ai, kể cả nhân viên ngân hàng.
        </div>
      </Card>
    </div>

    {/* Recent activity: the two newest rows of the default history, same look as BankHistory. */}
    <div style={{ padding: "16px 16px 0", ...riseStyle(enter(stepFrame, 14)) }}>
      <Card theme={theme} style={{ padding: "12px 16px 4px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 700, marginBottom: 4 }}>
          Giao dịch gần đây
          <span style={{ fontSize: 13, fontWeight: 600, color: theme.primary }}>Xem tất cả</span>
        </div>
        {DEFAULT_HISTORY_ROWS.slice(1, 3).map((r, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0", borderTop: i ? `1px solid ${theme.line}` : "none" }}>
            <IconTile theme={theme} size={34}>
              <BanknotesIcon width={18} />
            </IconTile>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{r.name}</div>
              <div style={{ fontSize: 12, color: theme.mute }}>{r.note}</div>
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: theme.credit }}>+{r.amount.toLocaleString("de-DE")}</div>
          </div>
        ))}
      </Card>
    </div>

    <TabBar theme={theme} />
  </Screen>
);

// ---------------------------------------------------------------------------------------------
// Screen 2: Transfer form
// ---------------------------------------------------------------------------------------------

/** Receiver card: store icon, shop name, masked account. Shared by form and confirm. */
const ReceiverCard = ({ theme, shop }: { theme: BankTheme; shop: string }) => (
  <Card theme={theme} style={{ display: "flex", alignItems: "center", gap: 12 }}>
    <IconTile theme={theme} size={46}>
      <BuildingStorefrontIcon width={24} />
    </IconTile>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 12, color: theme.mute }}>Người nhận</div>
      <div style={{ fontSize: 16, fontWeight: 700, textTransform: "uppercase" }}>{shop}</div>
      <div style={{ fontSize: 13, color: theme.mute, letterSpacing: 0.5 }}>{SHOP_ACCOUNT}</div>
    </div>
  </Card>
);

/**
 * Screen 2, transfer form. `phase` says which field is being typed:
 * "amount" types the amount, "note" types the note (amount done), "done" shows both and presses Tiếp tục.
 */
export const BankTransferForm = ({
  theme = GREEN_BANK,
  shop,
  amount,
  note,
  phase,
  stepFrame = SETTLED,
}: {
  theme?: BankTheme;
  shop: string;
  amount: number | string;
  note: string;
  phase: "amount" | "note" | "done";
  stepFrame?: number;
}) => {
  const amountText = vnd(amount);
  // Only the field of the current phase types; earlier fields are complete, later ones empty.
  const shownAmount = phase === "amount" ? typed(amountText, stepFrame) : amountText;
  const shownNote = phase === "note" ? typed(note, stepFrame) : phase === "done" ? note : "";
  const filled = phase === "done" || (phase === "note" && shownNote.length > 0);
  return (
    <Screen theme={theme}>
      <Header theme={theme} title="Chuyển tiền" left={<ChevronLeftIcon width={24} />} />
      <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
        <div style={riseStyle(enter(phase === "amount" ? stepFrame : SETTLED))}>
          <ReceiverCard theme={theme} shop={shop} />
        </div>
        <Card theme={theme}>
          <Field
            theme={theme}
            label="Số tiền"
            value={shownAmount}
            placeholder="Nhập số tiền"
            typing={phase === "amount"}
            stepFrame={stepFrame}
            big
          />
          <Field
            theme={theme}
            label="Nội dung chuyển khoản"
            value={shownNote}
            placeholder="Nhập nội dung"
            typing={phase === "note"}
            stepFrame={stepFrame}
          />
          <div style={{ fontSize: 12, color: theme.mute }}>Phí giao dịch: Miễn phí</div>
        </Card>
        <div style={{ marginTop: "auto", paddingBottom: 18 }}>
          <PrimaryButton theme={theme} label="Tiếp tục" disabled={!filled} pressed={phase === "done"} />
        </div>
      </div>
    </Screen>
  );
};

// ---------------------------------------------------------------------------------------------
// Screen 3: Confirm (no OTP / password field, by rule)
// ---------------------------------------------------------------------------------------------

/** Screen 3, confirm: amount up top, summary rows, "Xác nhận" button (`pressed` by step). */
export const BankConfirm = ({
  theme = GREEN_BANK,
  shop,
  amount,
  note,
  pressed,
  stepFrame = SETTLED,
}: {
  theme?: BankTheme;
  shop: string;
  amount: number | string;
  note: string;
  pressed?: boolean;
  stepFrame?: number;
}) => (
  <Screen theme={theme}>
    <Header theme={theme} title="Xác nhận giao dịch" left={<ChevronLeftIcon width={24} />} />
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14, flex: 1 }}>
      <div style={riseStyle(enter(stepFrame, 0))}>
        <Card theme={theme} style={{ textAlign: "center", padding: "22px 16px" }}>
          <div style={{ fontSize: 13, color: theme.mute }}>Số tiền chuyển</div>
          <div style={{ fontSize: 30, fontWeight: 800, color: theme.primary, marginTop: 4 }}>{vnd(amount)}</div>
        </Card>
      </div>
      <div style={riseStyle(enter(stepFrame, 4))}>
        <Card theme={theme} style={{ padding: "4px 16px" }}>
          <KeyValue theme={theme} label="Từ tài khoản" value={OWN_ACCOUNT} />
          <KeyValue theme={theme} label="Người nhận" value={shop.toUpperCase()} strong />
          <KeyValue theme={theme} label="Tài khoản nhận" value={SHOP_ACCOUNT} />
          <KeyValue theme={theme} label="Nội dung" value={note} />
          <KeyValue theme={theme} label="Phí giao dịch" value="Miễn phí" last />
        </Card>
      </div>
      <div style={{ fontSize: 13, color: theme.mute, textAlign: "center", lineHeight: 1.5, padding: "0 12px" }}>
        Vui lòng kiểm tra kỹ thông tin trước khi xác nhận.
      </div>
      <div style={{ marginTop: "auto", paddingBottom: 18 }}>
        <PrimaryButton theme={theme} label="Xác nhận" pressed={pressed} />
      </div>
    </div>
  </Screen>
);

// ---------------------------------------------------------------------------------------------
// Screen 4: Success receipt
// ---------------------------------------------------------------------------------------------

/** Screen 4, receipt: check icon pops in, amount, receiver, time, fake code, Chia sẻ / Về trang chủ. */
export const BankSuccess = ({
  theme = GREEN_BANK,
  shop,
  amount,
  note,
  time,
  stepFrame = SETTLED,
}: {
  theme?: BankTheme;
  shop: string;
  amount: number | string;
  note: string;
  time: string;
  stepFrame?: number;
}) => {
  const pop = enter(stepFrame, 0);
  return (
    <Screen theme={theme}>
      {/* Tall coloured band; the check sits in it and the receipt card overlaps its edge. */}
      <div style={{ background: `linear-gradient(180deg, ${theme.primary}, ${theme.primaryDeep})`, color: theme.onPrimary, paddingBottom: 64, textAlign: "center" }}>
        <StatusBar color={theme.onPrimary} />
        <div style={{ display: "flex", justifyContent: "center", marginTop: 18 }}>
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: "50%",
              background: theme.onPrimary,
              color: theme.accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 0 0 10px rgba(255,255,255,0.18)`,
              transform: `scale(${0.4 + 0.6 * pop})`,
              opacity: pop,
            }}
          >
            <CheckIcon width={44} strokeWidth={2.6} />
          </div>
        </div>
        <div style={{ fontSize: 18, fontWeight: 700, marginTop: 18 }}>Chuyển tiền thành công</div>
        <div style={{ fontSize: 32, fontWeight: 800, marginTop: 6 }}>{vnd(amount)}</div>
      </div>
      <div style={{ padding: "0 16px", marginTop: -44, ...riseStyle(enter(stepFrame, 6)) }}>
        <Card theme={theme} style={{ padding: "4px 16px" }}>
          <KeyValue theme={theme} label="Người nhận" value={shop.toUpperCase()} strong />
          <KeyValue theme={theme} label="Tài khoản nhận" value={SHOP_ACCOUNT} />
          <KeyValue theme={theme} label="Nội dung" value={note} />
          <KeyValue theme={theme} label="Thời gian" value={time} />
          <KeyValue theme={theme} label="Mã giao dịch" value={FAKE_TX_CODE} last />
        </Card>
      </div>
      <div style={{ marginTop: "auto", padding: "0 16px 30px", display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", gap: 12 }}>
          <GhostButton theme={theme} label="Chia sẻ" icon={<ShareIcon width={20} />} />
        </div>
        <PrimaryButton theme={theme} label="Về trang chủ" />
      </div>
    </Screen>
  );
};

// ---------------------------------------------------------------------------------------------
// Screens 1-4 as one driven flow
// ---------------------------------------------------------------------------------------------

/** Props of the transfer flow: what the customer pays, to whom, and which step is on screen. */
export type BankTransferFlowProps = {
  /** Receiving shop name, shown upper-case like a bank account holder. */
  shop: string;
  /** Amount: a number (formatted "1.250.000 VND") or a ready string. */
  amount: number | string;
  /** Transfer content, usually the order code ("DH0123 thanh toán đơn hàng"). */
  note: string;
  /** Time printed on the receipt ("14:32 06/12/2026"). */
  time: string;
  /** 0..BANK_TRANSFER_FINAL_STEP, see the STEP_* constants above. */
  step: number;
  /** Frames since this step began; drives entrances and typing. Omit for a settled still. */
  stepFrame?: number;
  /** Skin; defaults to the green bank. */
  theme?: BankTheme;
  /** Any line of the screens to change (titles, labels, the source account). */
  words?: Partial<WalletWords>;
};

/**
 * Screens driven by `step`, drawn with the approved landing's payment screens in the bank's colours:
 * 0 the transfer page empty, 1 the amount typed on the pad, 2 typed, 3 Tiếp tục pressed, 4 the ticket to confirm,
 * 5 Xác nhận pressed, 6 the receipt. `words` overrides any line. The older drawings (BankHome, BankTransferForm,
 * BankConfirm, BankSuccess) stay exported for custom cuts.
 */
export const BankTransferFlow = ({ shop, amount, note, time, step, stepFrame = SETTLED, theme = GREEN_BANK, words }: BankTransferFlowProps) => {
  const embedded = useBankEmbedded();
  const clock = React.useContext(BankClock);
  const shown = typeof amount === "number" ? `${amount.toLocaleString("de-DE")}đ` : amount;
  const all = { ...payWordsOf({ shop, amount: shown, note, time, source: "Tài khoản thanh toán", sourceValue: "**** 6688", button: "Tiếp tục", recipientSub: "Tài khoản ngân hàng" }), ...words };
  const moments: ReadonlyArray<PayMoment> = ["empty", "typing", "typed", "send", "confirm", "press", "done"];
  const moment = moments[Math.max(0, Math.min(STEP_SUCCESS, Math.floor(step)))] ?? "done";
  return (
    <PayScreenBox embedded={embedded} clock={clock}>
      <PayWalk moment={moment} t={stepFrame} words={all} look={lookOf(theme)} />
    </PayScreenBox>
  );
};

// ---------------------------------------------------------------------------------------------
// Screen 5: Transaction history (the "before" scene: matching payments by hand)
// ---------------------------------------------------------------------------------------------

/** One history row. Amount > 0 is money in (green, "+"), < 0 money out. */
export type BankHistoryRow = {
  /** Sender or receiver as the bank prints it (fake names only). */
  name: string;
  /** Transfer content, typically with the order code. */
  note: string;
  /** Signed amount in VND. */
  amount: number;
  /** Time of day ("14:32"). */
  time: string;
};

/** Default rows: a busy morning of incoming customer payments with order codes (all fake). */
export const DEFAULT_HISTORY_ROWS: BankHistoryRow[] = [
  { name: "TRẦN THỊ MAI", note: "DH0123 thanh toán đơn hàng", amount: 1250000, time: "14:32" },
  { name: "LÊ VĂN HÙNG", note: "DH0122 chuyển tiền hàng", amount: 480000, time: "14:05" },
  { name: "NGUYỄN THU HÀ", note: "chuyển tiền DH 0121", amount: 920000, time: "13:47" },
  { name: "PHẠM QUỐC BẢO", note: "DH0119 DH0120 gộp 2 đơn", amount: 1760000, time: "13:12" },
  { name: "VÕ THỊ LAN", note: "thanh toán", amount: 350000, time: "12:58" },
  { name: "ĐẶNG MINH TUẤN", note: "DH0118", amount: 640000, time: "12:30" },
  { name: "HOÀNG NGỌC ANH", note: "chuyển khoản đơn hàng chị Anh", amount: 275000, time: "11:44" },
  { name: "BÙI VĂN NAM", note: "DH0116 cọc trước", amount: 500000, time: "11:20" },
  { name: "ĐỖ THỊ HƯƠNG", note: "DH0115 thanh toán", amount: 1120000, time: "10:52" },
  { name: "NGÔ THANH TÂM", note: "DH 0114", amount: 390000, time: "10:15" },
];

/**
 * Screen 5, history list. `scroll` (px) moves the list up as the owner scrolls by hand;
 * `highlight` marks the row index the owner's eye is on (tinted, outlined).
 */
export const BankHistory = ({
  theme = GREEN_BANK,
  rows = DEFAULT_HISTORY_ROWS,
  scroll = 0,
  highlight,
  dayLabel = "Hôm nay, 06/12/2026",
  stepFrame = SETTLED,
}: {
  theme?: BankTheme;
  rows?: BankHistoryRow[];
  scroll?: number;
  highlight?: number;
  dayLabel?: string;
  stepFrame?: number;
}) => {
  const chip = (label: string, active?: boolean) => (
    <div
      style={{
        padding: "7px 14px",
        borderRadius: 999,
        fontSize: 13,
        fontWeight: active ? 600 : 500,
        background: active ? theme.primary : theme.card,
        color: active ? theme.onPrimary : theme.ink,
        border: `1px solid ${active ? theme.primary : theme.line}`,
      }}
    >
      {label}
    </div>
  );
  return (
    <Screen theme={theme}>
      <Header theme={theme} title="Lịch sử giao dịch" left={<ChevronLeftIcon width={24} />} right={<FunnelIcon width={22} />} />
      {/* Fixed tools: account, search, filter chips. */}
      <div style={{ padding: "12px 16px 8px", background: theme.bg, flexShrink: 0, zIndex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: theme.mute, marginBottom: 10 }}>
          <CreditCardIcon width={18} />
          Tài khoản {OWN_ACCOUNT}
        </div>
        <div
          style={{
            height: 40,
            borderRadius: 12,
            background: theme.card,
            border: `1px solid ${theme.line}`,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "0 12px",
            color: theme.mute,
            fontSize: 14,
          }}
        >
          <MagnifyingGlassIcon width={18} />
          Tìm theo nội dung, số tiền
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          {chip("Tất cả")}
          {chip("Tiền vào", true)}
          {chip("Tiền ra")}
        </div>
      </div>
      {/* Scrolling list. */}
      <div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
        <div style={{ transform: `translateY(${-scroll}px)`, padding: "4px 16px 24px" }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: theme.mute, padding: "6px 2px 8px" }}>{dayLabel}</div>
          <div style={{ background: theme.card, borderRadius: theme.radius, overflow: "hidden" }}>
            {rows.map((r, i) => {
              const on = i === highlight;
              const incoming = r.amount >= 0;
              return (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    gap: 12,
                    padding: "13px 14px",
                    borderBottom: i === rows.length - 1 ? "none" : `1px solid ${theme.line}`,
                    background: on ? theme.tint : theme.card,
                    boxShadow: on ? `inset 0 0 0 2px ${theme.accent}` : "none",
                    ...riseStyle(enter(stepFrame, Math.min(i, 8) * 2)),
                  }}
                >
                  <IconTile theme={theme} size={38}>
                    <BanknotesIcon width={20} />
                  </IconTile>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{r.name}</div>
                    <div style={{ fontSize: 13, color: theme.mute, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{r.note}</div>
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: incoming ? theme.credit : theme.debit }}>
                      {incoming ? "+" : "-"}
                      {Math.abs(r.amount).toLocaleString("de-DE")}
                    </div>
                    <div style={{ fontSize: 12, color: theme.mute }}>{r.time}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </Screen>
  );
};

// ---------------------------------------------------------------------------------------------
// Screen 6: Balance-change detail ("Biến động số dư")
// ---------------------------------------------------------------------------------------------

/** Screen 6, balance change: big "+amount", account, time, content, hidden balance after. */
export const BankBalanceChange = ({
  theme = GREEN_BANK,
  amount,
  note,
  time,
  from = "TRẦN THỊ MAI",
  stepFrame = SETTLED,
}: {
  theme?: BankTheme;
  /** Amount received: number (formatted) or ready string without the "+". */
  amount: number | string;
  /** Transfer content, e.g. "DH0123 thanh toán đơn hàng". */
  note: string;
  /** Time of the change ("14:32 06/12/2026"). */
  time: string;
  /** Sender as printed by the bank (fake name). */
  from?: string;
  stepFrame?: number;
}) => (
  <Screen theme={theme}>
    <Header theme={theme} title="Biến động số dư" left={<ChevronLeftIcon width={24} />} />
    <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
      <div style={riseStyle(enter(stepFrame, 0))}>
        <Card theme={theme} style={{ textAlign: "center", padding: "24px 16px" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 10 }}>
            <IconTile theme={theme} size={52}>
              <BanknotesIcon width={28} />
            </IconTile>
          </div>
          <div style={{ fontSize: 13, color: theme.mute }}>Tiền vào tài khoản</div>
          <div style={{ fontSize: 32, fontWeight: 800, color: theme.credit, marginTop: 4 }}>+{vnd(amount)}</div>
          <div style={{ fontSize: 13, color: theme.mute, marginTop: 6 }}>{time}</div>
        </Card>
      </div>
      <div style={riseStyle(enter(stepFrame, 5))}>
        <Card theme={theme} style={{ padding: "4px 16px" }}>
          <KeyValue theme={theme} label="Tài khoản" value={OWN_ACCOUNT} />
          <KeyValue theme={theme} label="Người chuyển" value={from} strong />
          <KeyValue theme={theme} label="Nội dung" value={note} />
          <KeyValue theme={theme} label="Mã giao dịch" value={FAKE_TX_CODE} />
          <KeyValue
            theme={theme}
            label="Số dư cuối"
            value={
              <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                <HiddenDots color={theme.ink} count={6} size={7} />
                VND
              </span>
            }
            last
          />
        </Card>
      </div>
    </div>
  </Screen>
);
