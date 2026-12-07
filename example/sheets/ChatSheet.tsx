// The proof sheet of the chat-skins library (composition `chat-skins-sheet`): one sample script, a fish-farm customer
// asking a price, drawn in every registered skin on a phone (top row) and a desktop window (bottom row). The items land
// one by one over the composition; the last frame shows the whole chat. Render the last frame as a still to inspect.
import { useCurrentFrame } from "remotion";
import { ChatScreen } from "../../src/chat/ChatScreen";
import { APP_IDS } from "../../src/chat/registry";
import { finalStepOf, stepAt, type CardTheme, type ChatScript, type ConversationRow } from "../../src/chat/script";

/** The quote card of the sample: three lines and the total, its label and total in the skin's accent. */
const QuoteCard = (theme: CardTheme) => (
  <div style={{ fontFamily: theme.font, color: theme.ink }}>
    <div style={{ padding: "11px 14px 9px", borderBottom: `1px solid ${theme.line}` }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: theme.accent, letterSpacing: 0.2 }}>BÁO GIÁ</div>
      <div style={{ fontSize: 15.5, fontWeight: 600, marginTop: 2 }}>Gói nuôi dễ cho ao 2 sào</div>
    </div>
    <div style={{ padding: "8px 14px 4px" }}>
      {[
        ["Rô phi đơn tính", "5 kg", "900.000đ"],
        ["Trắm cỏ", "4 kg", "560.000đ"],
        ["Phí giao Đắk Lắk", "", "150.000đ"],
      ].map((row) => (
        <div key={row[0]} style={{ display: "flex", alignItems: "baseline", gap: 8, fontSize: 14.5, lineHeight: 1.35, padding: "4px 0" }}>
          <span style={{ flex: 1 }}>
            {row[0]}
            {row[1] === "" ? null : <span style={{ color: theme.muted }}>{` · ${row[1]}`}</span>}
          </span>
          <span style={{ fontVariantNumeric: "tabular-nums" }}>{row[2]}</span>
        </div>
      ))}
    </div>
    <div style={{ margin: "4px 14px 0", padding: "8px 0 8px", borderTop: `1px solid ${theme.line}`, display: "flex", alignItems: "baseline" }}>
      <span style={{ flex: 1, fontSize: 15, fontWeight: 600 }}>Tổng</span>
      <span style={{ fontSize: 17, fontWeight: 700, color: theme.accent, fontVariantNumeric: "tabular-nums" }}>1.610.000đ</span>
    </div>
  </div>
);

/** The sample: anh Bảy (the customer, whose screen this is) asks the farm for a price. */
export const SAMPLE_CHAT: ChatScript = {
  people: {
    khach: { name: "Anh Bảy" },
    trai: { name: "Trại cá giống Hồng Phát" },
  },
  me: "khach",
  startClock: "21:40",
  items: [
    { kind: "divider", text: "Hôm nay 21:40" },
    { kind: "text", from: "khach", time: "21:40", text: "Chào em, cá rô phi đơn tính giống bên em bao nhiêu một ký vậy?" },
    { kind: "typing", from: "trai" },
    { kind: "text", from: "trai", time: "21:41", text: "Dạ chào anh. Rô phi đơn tính bên em 180.000đ một ký, chừng 1.000 con. Ao nhà anh rộng bao nhiêu để em tính cho vừa ạ?" },
    { kind: "text", from: "khach", time: "21:42", text: "Ao 2 sào, anh thả thêm ít trắm cỏ nữa." },
    { kind: "tool", from: "trai", name: "Tra bảng giá cá giống", onlyIn: ["claude", "chatgpt"] },
    { kind: "typing", from: "trai" },
    { kind: "card", from: "trai", time: "21:44", card: QuoteCard },
    { kind: "text", from: "khach", time: "21:46", text: "Đợt trước cá về khỏe lắm, lần này anh lấy y vậy nha em." },
  ],
};

/** Other chats on anh Bảy's desktop rail (made-up names, no real people). */
const SAMPLE_ROWS: ReadonlyArray<ConversationRow> = [
  { name: "Nhóm nuôi cá Krông Ana", preview: "Chú Tư: Mai trời mưa, thăm ao sớm nha", time: "21:12", unread: 3 },
  { name: "Cửa hàng thức ăn thủy sản", preview: "Dạ bao cám 25 kg còn hàng anh ạ", time: "18:30" },
  { name: "Chú Sáu", preview: "Bạn: Để mai anh qua lấy lưới", time: "Hôm qua" },
];

/** Frame each item lands at, and the composition's length (the last frame shows everything settled). */
const SHEET_BEATS = SAMPLE_CHAT.items.map((_, index) => 12 + index * 15);
export const CHAT_SKINS_SHEET_FRAMES = 12 + finalStepOf(SAMPLE_CHAT) * 15 + 20;

/** Sheet geometry: one column per skin, the phone at full size, the desktop at half. */
const COL_W = 660;
const GAP = 40;
const DESKTOP_SCALE = 0.5;
export const CHAT_SKINS_SHEET_SIZE = { width: APP_IDS.length * COL_W + (APP_IDS.length + 1) * GAP, height: 1720 } as const;

/** A caption under a device: "zalo · phone" and the props that give it. */
const Caption = (props: { readonly app: string; readonly device: string }) => (
  <div style={{ marginTop: 16, textAlign: "center" }}>
    <div style={{ fontSize: 22, fontWeight: 700, color: "#1C1B19" }}>{`${props.app} · ${props.device}`}</div>
    <div style={{ fontSize: 15, color: "#6B6A65", fontFamily: "Consolas, monospace", marginTop: 2 }}>{`app="${props.app}" device="${props.device}"`}</div>
  </div>
);

export const ChatSkinsSheet = () => {
  const frame = useCurrentFrame();
  const step = stepAt(frame, SHEET_BEATS);
  return (
    <div style={{ width: "100%", height: "100%", background: "#F6F5F2", fontFamily: "'Be Vietnam Pro', system-ui, sans-serif", padding: `36px ${GAP}px`, boxSizing: "border-box" }}>
      <div style={{ fontSize: 40, fontWeight: 700, color: "#1C1B19", letterSpacing: -0.5 }}>Chat skins: một kịch bản, năm skin, hai máy</div>
      <div style={{ fontSize: 20, color: "#6B6A65", marginTop: 6 }}>@starci/remotion-plugins/chat · ChatScreen app=… device=… script=… step=…</div>
      <div style={{ display: "flex", gap: GAP, marginTop: 36 }}>
        {APP_IDS.map((app) => (
          <div key={app} style={{ width: COL_W, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <ChatScreen app={app} device="phone" script={SAMPLE_CHAT} step={step} />
            <Caption app={app} device="phone" />
            <div style={{ height: 40 }} />
            <ChatScreen app={app} device="desktop" script={SAMPLE_CHAT} step={step} conversations={SAMPLE_ROWS} scale={DESKTOP_SCALE} />
            <Caption app={app} device="desktop" />
          </div>
        ))}
      </div>
    </div>
  );
};
