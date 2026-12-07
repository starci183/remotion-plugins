// The five e-wallet screens of the customer's payment, each exactly 390x844 (the phone screen; the bezel is a wrapper's job):
//   WalletHome     the home: hidden balance, quick actions, services, tab bar
//   WalletScan     the camera viewfinder over a drawn (fake) QR
//   WalletConfirm  pay confirm: shop, note, amount, source "Ví", the big confirm button (pressed when `pressed`)
//   WalletSuccess  the receipt: check, amount, shop, time, fake transaction code, "Về trang chủ"
//   WalletHistory  the history list with the payment as its newest row
// Every screen takes `t` = frames since it appeared (for its small entrance) and defaults to a settled screen.
// No logo, no brand name: the app is "Ví". Amounts, codes and names are fake story props.
import type { CSSProperties, ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import {
  ArrowsRightLeftIcon,
  BanknotesIcon,
  BellIcon,
  BoltIcon,
  BuildingStorefrontIcon,
  ClockIcon,
  CreditCardIcon,
  DevicePhoneMobileIcon,
  EyeSlashIcon,
  FireIcon,
  FunnelIcon,
  GiftIcon,
  HomeIcon,
  MagnifyingGlassIcon,
  PhotoIcon,
  PlusCircleIcon,
  QrCodeIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  Squares2X2Icon,
  TicketIcon,
  UserIcon,
  WalletIcon,
  WifiIcon,
} from "@heroicons/react/24/outline";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import { AppBar, Card, DrawnQr, enterOf, HiddenDots, IconCircle, InfoRow, riseStyle, Screen, StatusBar } from "./parts";
import { clockOf, formatVnd, W } from "./theme";

/** The story facts every screen may show. All fake: the shop is the film's shop, the code is a placeholder number. */
export interface WalletStory {
  /** The shop being paid, as its name shows on the confirm and the receipt. */
  readonly shop: string;
  /** Whole dong, e.g. 1250000 (shown "1.250.000đ"). */
  readonly amount: number;
  /** The order note the shop's QR carries, e.g. "Thanh toán đơn hàng #0123". */
  readonly note: string;
  /** The payment time as the receipt prints it, e.g. "14:32 - 06/12/2026"; its "HH:MM" also drives the status bar. */
  readonly time: string;
  /** A fake transaction code; defaults to "0000000123". */
  readonly code?: string;
}

/** The default fake transaction code: a placeholder number, never a real one. */
export const WALLET_DEFAULT_CODE = "0000000123";

/** The large icon style of the wallet: magenta outline, 2px stroke. */
const icon = (size: number, color: string = W.magenta): CSSProperties => ({ width: size, height: size, color, strokeWidth: 1.8 });

/* ------------------------------------------------------------------ 1. Home ------------------------------------------------------------------ */

/** One quick action of the home card: a tinted circle with its heroicon and a two-line-safe label. */
const QuickAction = ({ label, children, lit = false }: { readonly label: string; readonly children: ReactNode; readonly lit?: boolean }) => (
  <div style={{ width: 78, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
    <IconCircle size={52} background={lit ? W.magenta : W.magentaSoft}>
      {children}
    </IconCircle>
    <span style={{ fontSize: 13, fontWeight: 500, textAlign: "center", lineHeight: 1.25 }}>{label}</span>
  </div>
);

/** One service tile of the home grid: a small icon over a short label. */
const ServiceTile = ({ label, children }: { readonly label: string; readonly children: ReactNode }) => (
  <div style={{ width: 78, display: "flex", flexDirection: "column", alignItems: "center", gap: 7 }}>
    <span style={{ width: 44, height: 44, borderRadius: 12, background: "#F7F2F5", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {children}
    </span>
    <span style={{ fontSize: 12.5, color: W.ink, textAlign: "center", lineHeight: 1.25 }}>{label}</span>
  </div>
);

/** One item of the bottom tab bar; the centre item is the raised magenta scan button. */
const TabItem = ({ label, children, active = false }: { readonly label: string; readonly children: ReactNode; readonly active?: boolean }) => (
  <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, color: active ? W.magenta : W.faint }}>
    {children}
    <span style={{ fontSize: 11.5, fontWeight: active ? 600 : 500 }}>{label}</span>
  </div>
);

/** The bottom tab bar of the home, with the raised scan button in the middle. */
const TabBar = () => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      height: 86,
      background: W.card,
      borderTop: `1px solid ${W.line}`,
      display: "flex",
      alignItems: "flex-start",
      paddingTop: 10,
    }}
  >
    <TabItem label="Trang chủ" active>
      <HomeIcon style={icon(24, W.magenta)} />
    </TabItem>
    <TabItem label="Ưu đãi">
      <GiftIcon style={icon(24, W.faint)} />
    </TabItem>
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <span
        style={{
          marginTop: -30,
          width: 58,
          height: 58,
          borderRadius: "50%",
          background: W.head,
          border: "4px solid #FFFFFF",
          boxShadow: "0 4px 12px rgba(165, 0, 100, 0.35)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <QrCodeIcon style={icon(26, "#FFFFFF")} />
      </span>
      <span style={{ fontSize: 11.5, fontWeight: 600, color: W.magenta }}>Quét mã</span>
    </div>
    <TabItem label="Lịch sử">
      <ClockIcon style={icon(24, W.faint)} />
    </TabItem>
    <TabItem label="Tôi">
      <UserIcon style={icon(24, W.faint)} />
    </TabItem>
  </div>
);

/**
 * Screen 1, the home: magenta head titled "Ví", a white card with the hidden balance (CSS dots) and the four quick actions,
 * a services grid, a plain offer card and the tab bar. `litAction` lights one quick action (e.g. "scan" just before the tap).
 */
export const WalletHome = ({ time, t = 999, litAction }: { readonly time: string; readonly t?: number; readonly litAction?: "scan" }) => (
  <Screen>
    <div style={{ background: W.head, height: 210, flex: "0 0 auto" }}>
      <StatusBar clock={clockOf(time)} tone="light" />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 20px 0", color: "#FFFFFF" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ width: 38, height: 38, borderRadius: "50%", background: "rgba(255,255,255,0.22)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <UserIcon style={icon(22, "#FFFFFF")} />
          </span>
          <div>
            <div style={{ fontSize: 13, opacity: 0.85 }}>Xin chào</div>
            <div style={{ fontSize: 19, fontWeight: 700 }}>Ví</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          <MagnifyingGlassIcon style={icon(24, "#FFFFFF")} />
          <BellIcon style={icon(24, "#FFFFFF")} />
        </div>
      </div>
    </div>

    {/* The balance + quick actions card overlaps the magenta head. */}
    <div style={{ margin: "-84px 16px 0", position: "relative", ...riseStyle(t, 0) }}>
      <Card style={{ padding: "18px 16px 18px", boxShadow: "0 6px 18px rgba(80, 0, 50, 0.12)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 4px" }}>
          <div>
            <div style={{ fontSize: 13.5, color: W.muted, marginBottom: 6 }}>Số dư ví</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <HiddenDots count={6} size={10} />
              <span style={{ fontSize: 17, fontWeight: 700 }}>đ</span>
            </div>
          </div>
          <span style={{ display: "flex", alignItems: "center", gap: 6, color: W.magenta, fontSize: 13, fontWeight: 600 }}>
            <EyeSlashIcon style={icon(22)} />
          </span>
        </div>
        <div style={{ height: 1, background: W.line, margin: "16px 0 16px" }} />
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <QuickAction label="Chuyển tiền">
            <ArrowsRightLeftIcon style={icon(25)} />
          </QuickAction>
          <QuickAction label="Quét mã" lit={litAction === "scan"}>
            <QrCodeIcon style={icon(25, litAction === "scan" ? "#FFFFFF" : W.magenta)} />
          </QuickAction>
          <QuickAction label="Thanh toán">
            <CreditCardIcon style={icon(25)} />
          </QuickAction>
          <QuickAction label="Nạp tiền">
            <PlusCircleIcon style={icon(25)} />
          </QuickAction>
        </div>
      </Card>
    </div>

    {/* Services grid: generic everyday payments, no partner names. */}
    <div style={{ margin: "14px 16px 0", ...riseStyle(t, 4) }}>
      <Card style={{ padding: "16px 8px 14px" }}>
        <div style={{ fontSize: 15, fontWeight: 600, padding: "0 10px 14px" }}>Dịch vụ</div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-around", rowGap: 16 }}>
          <ServiceTile label="Nạp tiền điện thoại">
            <DevicePhoneMobileIcon style={icon(23)} />
          </ServiceTile>
          <ServiceTile label="Tiền điện">
            <BoltIcon style={icon(23)} />
          </ServiceTile>
          <ServiceTile label="Internet">
            <WifiIcon style={icon(23)} />
          </ServiceTile>
          <ServiceTile label="Vé xem phim">
            <TicketIcon style={icon(23)} />
          </ServiceTile>
          <ServiceTile label="Mua sắm">
            <ShoppingBagIcon style={icon(23)} />
          </ServiceTile>
          <ServiceTile label="Ăn uống">
            <FireIcon style={icon(23)} />
          </ServiceTile>
          <ServiceTile label="Rút tiền">
            <BanknotesIcon style={icon(23)} />
          </ServiceTile>
          <ServiceTile label="Xem thêm">
            <Squares2X2Icon style={icon(23)} />
          </ServiceTile>
        </div>
      </Card>
    </div>

    {/* A plain offer card: a magenta-tinted block with words, no partner logo. */}
    <div style={{ margin: "14px 16px 0", ...riseStyle(t, 8) }}>
      <div
        style={{
          borderRadius: 16,
          padding: "16px 18px",
          background: "linear-gradient(120deg, #FDE7F3 0%, #FBD3E9 100%)",
          display: "flex",
          alignItems: "center",
          gap: 14,
        }}
      >
        <IconCircle size={44} background="#FFFFFF">
          <ShieldCheckIcon style={icon(24)} />
        </IconCircle>
        <div>
          <div style={{ fontSize: 14.5, fontWeight: 600, color: W.magentaDeep }}>Thanh toán an toàn</div>
          <div style={{ fontSize: 12.5, color: W.muted, marginTop: 2 }}>Quét mã cửa hàng, xác nhận là xong</div>
        </div>
      </div>
    </div>

    <TabBar />
  </Screen>
);

/* ------------------------------------------------------------------ 2. Scan ------------------------------------------------------------------ */

/** The four magenta corner brackets of the viewfinder, `size` px square. */
const Brackets = ({ size }: { readonly size: number }) => {
  const arm = 34;
  const w = 5;
  const base: CSSProperties = { position: "absolute", width: arm, height: arm, borderColor: W.magentaBright, borderStyle: "solid" };
  return (
    <div style={{ position: "absolute", inset: 0, width: size, height: size }}>
      <span style={{ ...base, left: 0, top: 0, borderWidth: `${w}px 0 0 ${w}px`, borderTopLeftRadius: 16 }} />
      <span style={{ ...base, right: 0, top: 0, borderWidth: `${w}px ${w}px 0 0`, borderTopRightRadius: 16 }} />
      <span style={{ ...base, left: 0, bottom: 0, borderWidth: `0 0 ${w}px ${w}px`, borderBottomLeftRadius: 16 }} />
      <span style={{ ...base, right: 0, bottom: 0, borderWidth: `0 ${w}px ${w}px 0`, borderBottomRightRadius: 16 }} />
    </div>
  );
};

/**
 * Screen 2, the scanner: a dark camera view (a soft counter-light gradient, no real footage), the viewfinder with magenta
 * brackets around the shop's printed QR (drawn, fake), a scan line sweeping with the Remotion frame, and the hint below.
 */
export const WalletScan = ({ time, t = 999 }: { readonly time: string; readonly t?: number }) => {
  const frame = useCurrentFrame();
  const box = 268;
  // The scan line sweeps down and back every 50 frames, on the absolute frame so it never stops.
  const phase = (frame % 50) / 50;
  const sweep = phase < 0.5 ? phase * 2 : 2 - phase * 2;
  const qrIn = enterOf(t, 2, 14);
  return (
    <Screen background="#0E0B10">
      {/* The "camera": a warm blurred counter light, then a dark veil outside the viewfinder. */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 70% 40% at 50% 42%, #5A4A44 0%, #2C2328 55%, #120E13 100%), linear-gradient(180deg, #1B1519, #0E0B10)",
        }}
      />
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", height: "100%" }}>
        <StatusBar clock={clockOf(time)} tone="light" />
        <AppBar title="Quét mã QR" lead="close" tone="light" right={<BoltIcon style={icon(24, "#FFFFFF")} />} />
        <div style={{ textAlign: "center", color: "rgba(255,255,255,0.85)", fontSize: 14.5, marginTop: 34, ...riseStyle(t, 0) }}>
          Đưa mã QR vào giữa khung để quét
        </div>
        <div style={{ position: "relative", width: box, height: box, margin: "28px auto 0" }}>
          {/* The shop's printed QR on a white stand, slightly settling in as the camera finds it. */}
          <div
            style={{
              position: "absolute",
              left: 34,
              top: 34,
              width: box - 68,
              height: box - 68,
              background: "#FFFFFF",
              borderRadius: 10,
              padding: 14,
              boxSizing: "border-box",
              opacity: 0.4 + 0.6 * qrIn,
              transform: `scale(${0.9 + 0.1 * qrIn})`,
            }}
          >
            <DrawnQr size={box - 68 - 28} seed={11} />
          </div>
          <Brackets size={box} />
          {/* The sweeping scan line with a soft magenta glow. */}
          <div
            style={{
              position: "absolute",
              left: 18,
              right: 18,
              top: 18 + sweep * (box - 36),
              height: 3,
              borderRadius: 2,
              background: W.magentaBright,
              boxShadow: "0 0 14px 4px rgba(216, 45, 139, 0.55)",
            }}
          />
        </div>
        <div style={{ textAlign: "center", color: "rgba(255,255,255,0.65)", fontSize: 13, marginTop: 26, padding: "0 40px", lineHeight: 1.5 }}>
          Quét mã của cửa hàng để thanh toán ngay từ ví
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", justifyContent: "center", gap: 48, paddingBottom: 46, color: "#FFFFFF" }}>
          {[
            { label: "Chọn ảnh có mã", node: <PhotoIcon style={icon(24, "#FFFFFF")} /> },
            { label: "Mã của tôi", node: <QrCodeIcon style={icon(24, "#FFFFFF")} /> },
          ].map((b) => (
            <div key={b.label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
              <IconCircle size={52} background="rgba(255,255,255,0.14)">
                {b.node}
              </IconCircle>
              <span style={{ fontSize: 12.5, opacity: 0.9 }}>{b.label}</span>
            </div>
          ))}
        </div>
      </div>
    </Screen>
  );
};

/* ------------------------------------------------------------------ 3. Confirm ------------------------------------------------------------------ */

/**
 * Screen 3, pay confirm: the shop (name from props, a storefront icon as its avatar), the amount large, the order note,
 * the money source "Ví", fee "Miễn phí", then the big magenta confirm button at the bottom.
 * `pressed` shows the tap: the button darkens and sinks, a soft ring spreads, and its label turns to "Đang xử lý".
 * `pressedT` = frames since the press, for the ring.
 */
export const WalletConfirm = ({
  story,
  t = 999,
  pressed = false,
  pressedT = 999,
}: {
  readonly story: WalletStory;
  readonly t?: number;
  readonly pressed?: boolean;
  readonly pressedT?: number;
}) => {
  const ring = pressed ? enterOf(pressedT, 0, 16) : 0;
  return (
    <Screen>
      <div style={{ background: W.card }}>
        <StatusBar clock={clockOf(story.time)} tone="dark" />
        <AppBar title="Xác nhận thanh toán" />
      </div>
      <div style={{ padding: "16px 16px 0", display: "flex", flexDirection: "column", gap: 14 }}>
        <Card style={{ padding: "22px 18px 20px", textAlign: "center", ...riseStyle(t, 0) }}>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <IconCircle size={60}>
              <BuildingStorefrontIcon style={icon(30)} />
            </IconCircle>
          </div>
          <div style={{ fontSize: 13, color: W.muted, marginTop: 12 }}>Thanh toán cho</div>
          <div style={{ fontSize: 18, fontWeight: 700, marginTop: 3 }}>{story.shop}</div>
          <div style={{ fontSize: 34, fontWeight: 700, color: W.ink, marginTop: 14, letterSpacing: -0.5 }}>{formatVnd(story.amount)}</div>
        </Card>
        <Card style={{ padding: "4px 18px", ...riseStyle(t, 4) }}>
          <InfoRow label="Nội dung" value={story.note} />
          <InfoRow
            label="Nguồn tiền"
            value={
              <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                <WalletIcon style={icon(18)} />
                Ví
              </span>
            }
          />
          <InfoRow label="Phí giao dịch" value={<span style={{ color: W.success }}>Miễn phí</span>} last />
        </Card>
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: W.muted, fontSize: 12.5, padding: "0 6px", ...riseStyle(t, 8) }}>
          <ShieldCheckIcon style={icon(18, W.muted)} />
          Kiểm tra đúng tên cửa hàng và số tiền trước khi xác nhận
        </div>
      </div>

      {/* The bottom confirm bar: total then the big button. */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          background: W.card,
          borderTop: `1px solid ${W.line}`,
          padding: "14px 16px 34px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 12, padding: "0 2px" }}>
          <span style={{ fontSize: 14.5, color: W.muted }}>Tổng thanh toán</span>
          <span style={{ fontSize: 19, fontWeight: 700, color: W.magenta }}>{formatVnd(story.amount)}</span>
        </div>
        <div style={{ position: "relative" }}>
          {/* The press ring: spreads out from the button and fades. */}
          {pressed ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 28,
                boxShadow: `0 0 0 ${4 + ring * 10}px rgba(165, 0, 100, ${0.28 * (1 - ring)})`,
              }}
            />
          ) : null}
          <div
            style={{
              height: 56,
              borderRadius: 28,
              background: pressed ? W.magentaDeep : W.head,
              color: "#FFFFFF",
              fontSize: 17,
              fontWeight: 700,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${pressed ? 0.97 : 1})`,
              boxShadow: pressed ? "inset 0 2px 6px rgba(0,0,0,0.25)" : "0 6px 16px rgba(165, 0, 100, 0.3)",
            }}
          >
            {pressed ? "Đang xử lý" : "Xác nhận thanh toán"}
          </div>
        </div>
      </div>
    </Screen>
  );
};

/* ------------------------------------------------------------------ 4. Success ------------------------------------------------------------------ */

/**
 * Screen 4, the receipt: a magenta head with the white check (heroicons) popping in, "Thanh toán thành công", the amount,
 * then a white card with shop, note, time, source, fee and the fake transaction code, and "Về trang chủ" at the bottom.
 */
export const WalletSuccess = ({ story, t = 999 }: { readonly story: WalletStory; readonly t?: number }) => {
  const pop = enterOf(t, 0, 10);
  // A small overshoot on the check: 0.4 to 1.12 to 1.
  const checkScale = interpolate(pop, [0, 0.7, 1], [0.4, 1.12, 1]);
  return (
    <Screen>
      <div style={{ background: W.head, paddingBottom: 92, color: "#FFFFFF", textAlign: "center" }}>
        <StatusBar clock={clockOf(story.time)} tone="light" />
        <AppBar title="Kết quả giao dịch" lead="close" tone="light" />
        <div style={{ display: "flex", justifyContent: "center", marginTop: 8 }}>
          <span
            style={{
              width: 76,
              height: 76,
              borderRadius: "50%",
              background: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: pop,
              transform: `scale(${checkScale})`,
            }}
          >
            <CheckCircleIcon style={{ width: 70, height: 70, color: W.success }} />
          </span>
        </div>
        <div style={{ fontSize: 19, fontWeight: 700, marginTop: 14, ...riseStyle(t, 4) }}>Thanh toán thành công</div>
        <div style={{ fontSize: 34, fontWeight: 700, marginTop: 6, letterSpacing: -0.5, ...riseStyle(t, 6) }}>{formatVnd(story.amount)}</div>
      </div>
      <div style={{ margin: "-72px 16px 0", position: "relative", ...riseStyle(t, 8) }}>
        <Card style={{ padding: "6px 18px", boxShadow: "0 6px 18px rgba(80, 0, 50, 0.1)" }}>
          <InfoRow label="Người nhận" value={story.shop} />
          <InfoRow label="Nội dung" value={story.note} />
          <InfoRow label="Thời gian" value={story.time} />
          <InfoRow
            label="Nguồn tiền"
            value={
              <span style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
                <WalletIcon style={icon(18)} />
                Ví
              </span>
            }
          />
          <InfoRow label="Phí giao dịch" value="Miễn phí" />
          <InfoRow label="Mã giao dịch" value={story.code ?? WALLET_DEFAULT_CODE} last />
        </Card>
      </div>
      <div style={{ flex: 1 }} />
      <div style={{ padding: "0 16px 38px", display: "flex", flexDirection: "column", gap: 10, ...riseStyle(t, 10) }}>
        <div
          style={{
            height: 54,
            borderRadius: 27,
            background: W.head,
            color: "#FFFFFF",
            fontSize: 16.5,
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          Về trang chủ
        </div>
        <div
          style={{
            height: 50,
            borderRadius: 25,
            border: `1.5px solid ${W.magenta}`,
            color: W.magenta,
            fontSize: 15.5,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          Lưu biên lai
        </div>
      </div>
    </Screen>
  );
};

/* ------------------------------------------------------------------ 5. History ------------------------------------------------------------------ */

/**
 * One history row: an icon, the title and the time under it, the signed amount and its status on the right.
 * `fresh` tints the row softly (the payment that just happened).
 */
export const WalletHistoryRow = ({
  title,
  when,
  amount,
  sign,
  iconNode,
  fresh = false,
  last = false,
}: {
  readonly title: string;
  readonly when: string;
  readonly amount: number;
  readonly sign: "-" | "+";
  readonly iconNode: ReactNode;
  readonly fresh?: boolean;
  readonly last?: boolean;
}) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: 12,
      padding: "14px 16px",
      background: fresh ? "#FFF5FA" : "transparent",
      borderBottom: last ? "none" : `1px solid ${W.line}`,
    }}
  >
    <IconCircle size={44}>{iconNode}</IconCircle>
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={{ fontSize: 14.5, fontWeight: 600, lineHeight: 1.3 }}>{title}</div>
      <div style={{ fontSize: 12.5, color: W.muted, marginTop: 3 }}>{when}</div>
    </div>
    <div style={{ textAlign: "right" }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: sign === "+" ? W.success : W.ink }}>{formatVnd(amount, sign)}</div>
      <div style={{ fontSize: 12, color: W.success, marginTop: 3 }}>Thành công</div>
    </div>
  </div>
);

/**
 * Screen 5, the history: filter chips, then this month's list with the payment as the newest (tinted) row, above two
 * older fake rows (a top-up and a bill) so the list looks lived-in. The older rows are generic, no partner names.
 */
export const WalletHistory = ({ story, t = 999 }: { readonly story: WalletStory; readonly t?: number }) => (
  <Screen>
    <div style={{ background: W.card }}>
      <StatusBar clock={clockOf(story.time)} tone="dark" />
      <AppBar title="Lịch sử giao dịch" right={<FunnelIcon style={icon(22, W.ink)} />} />
      <div style={{ display: "flex", gap: 8, padding: "4px 16px 14px" }}>
        {["Tất cả", "Tiền ra", "Tiền vào"].map((chip, i) => (
          <span
            key={chip}
            style={{
              padding: "7px 14px",
              borderRadius: 18,
              fontSize: 13,
              fontWeight: i === 0 ? 600 : 500,
              background: i === 0 ? W.magentaSoft : "#F4F4F7",
              color: i === 0 ? W.magenta : W.muted,
            }}
          >
            {chip}
          </span>
        ))}
      </div>
    </div>
    <div style={{ padding: "16px 16px 8px", fontSize: 13.5, fontWeight: 600, color: W.muted }}>Tháng này</div>
    <div style={{ margin: "0 16px" }}>
      <Card style={{ overflow: "hidden" }}>
        <div style={riseStyle(t, 0)}>
          <WalletHistoryRow
            title={`Thanh toán cho ${story.shop}`}
            when={story.time}
            amount={story.amount}
            sign="-"
            iconNode={<BuildingStorefrontIcon style={icon(22)} />}
            fresh
          />
        </div>
        <WalletHistoryRow title="Nạp tiền vào ví" when="09:15 - 01/12/2026" amount={2000000} sign="+" iconNode={<PlusCircleIcon style={icon(22)} />} />
        <WalletHistoryRow title="Thanh toán tiền điện" when="18:40 - 28/11/2026" amount={385000} sign="-" iconNode={<BoltIcon style={icon(22)} />} last />
      </Card>
    </div>
  </Screen>
);
