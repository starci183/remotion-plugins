// The example film: one made-up flower shop's order, end to end, to check every piece by a render.
// A customer asks on Zalo; the shop's order flow lights step by step with the camera following; an approval card waits and
// the owner's pointer presses Duyệt (green burst); the phone shows the tools at work: the Zalo reply, the customer paying by
// MoMo, SePay seeing the credit, the MISA entry, the Gmail invoice, the CRM record (lit, confetti); captions run along.
// Every name and figure is invented. The step cards, page shell and approval card are the example's own: bring your app's.
// Render: npm run example:render
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import "../src/fonts";
import { arrive, BROWSER_BAR, BrowserFrame, browserViewHeight, Camera, cameraAt, Caption, DeviceShine, followSteps, Glyph, Link, phoneHeightFor, PhoneFrame, Pointer, progress, Spotlight, type CaptionCue } from "../src";
import { isStatusInkDark, ToolPhone, type PhoneScreen } from "../src/providers";

type RunStep = { id: string; kind: string; kindLabel: string; title: string; subtitle: string; x: number; y: number; order?: number; triggers?: number };
type RunWire = { id: string; from: string; to: string; label?: string; untaken?: boolean };
const CARD_W = 196;
const CARD_H = 76;
const stepStart = (order: number, beats: { starts: readonly number[] }) => beats.starts[order] ?? 0;
const stepCentre = (step: RunStep) => ({ x: step.x + CARD_W / 2, y: step.y + CARD_H / 2 });

/** The example's step cards: a tile, the kind and the name, a status pill on the top edge; wires green once the step is done. */
const Steps = (props: { frame: number; steps: ReadonlyArray<RunStep>; wires: ReadonlyArray<RunWire>; starts: readonly number[]; width: number; height: number }) => {
  const f = props.frame;
  const state = (order?: number) => {
    if (order === undefined) return "none";
    const at = props.starts[order] ?? 0;
    if (f < at) return "none";
    return f < (props.starts[order + 1] ?? at + 40) - 4 ? "run" : "done";
  };
  const byId = new Map(props.steps.map((step) => [step.id, step]));
  return (
    <div style={{ position: "relative", width: props.width, height: props.height, fontFamily: `"Inter Variable", sans-serif` }}>
      <svg width={props.width} height={props.height} style={{ position: "absolute", inset: 0 }}>
        {props.wires.map((wire) => {
          const a = byId.get(wire.from);
          const b = byId.get(wire.to);
          if (a === undefined || b === undefined) return null;
          const done = state(a.order) === "done";
          const below = b.y > a.y + CARD_H;
          const d = below
            ? `M${a.x + CARD_W / 2} ${a.y + CARD_H} V${b.y + CARD_H / 2} H${b.x}`
            : `M${a.x + CARD_W} ${a.y + CARD_H / 2} H${b.x}`;
          const color = done ? (wire.untaken ? "#D1D5DB" : "#16A34A") : "#9CA3AF";
          return <path key={wire.id} d={d} fill="none" stroke={color} strokeWidth={2} strokeDasharray={done && wire.untaken ? "6 6" : undefined} />;
        })}
      </svg>
      {props.steps.map((step) => {
        const s = state(step.order);
        return (
          <div key={step.id} style={{ position: "absolute", left: step.x, top: step.y, width: CARD_W, height: CARD_H, boxSizing: "border-box", borderRadius: 14, background: "#FFFFFF", border: `1px solid ${s === "run" ? "#93C5FD" : "#E5E7EB"}`, boxShadow: "0 1px 2px rgba(0,0,0,.05)", display: "flex", gap: 10, padding: "14px 12px" }}>
            <span style={{ width: 36, height: 36, flex: "none", borderRadius: 10, background: s === "done" ? "#DCFCE7" : s === "run" ? "#DBEAFE" : "#F3F4F6", color: s === "done" ? "#16A34A" : s === "run" ? "#2563EB" : "#6B7280", display: "grid", placeItems: "center" }}>
              <Glyph name={s === "done" ? "check" : step.kind === "ai" ? "auto" : step.kind === "wait" ? "history" : step.kind === "approval" ? "contacts" : "arrow"} size={18} weight={2} />
            </span>
            <span style={{ minWidth: 0 }}>
              <span style={{ display: "block", fontSize: 11.5, color: "#6B7280" }}>{step.kindLabel}</span>
              <span style={{ display: "block", fontSize: 14, fontWeight: 600, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{step.title}</span>
              <span style={{ display: "block", fontSize: 12, color: "#6B7280", whiteSpace: "nowrap" }}>{step.subtitle}</span>
            </span>
            {s === "none" ? null : (
              <span style={{ position: "absolute", left: 10, top: -10, height: 20, padding: "0 8px", borderRadius: 10, background: "#FFFFFF", border: `1px solid ${s === "done" ? "#16A34A" : "#2563EB"}`, color: s === "done" ? "#16A34A" : "#2563EB", fontSize: 11.5, display: "flex", alignItems: "center" }}>{s === "done" ? "Xong" : "Đang chạy"}</span>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** The example's page: a plain top bar over the flow, drawn at 1200 px like a desktop app. */
const PAGE = { width: 1200, top: 56 } as const;

const Page = (props: { readonly title: string; readonly height: number; readonly children: React.ReactNode }) => (
  <div style={{ position: "relative", width: PAGE.width, height: props.height, background: "#F7F7F8", fontFamily: `"Inter Variable", sans-serif` }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: PAGE.top, background: "#FFFFFF", borderBottom: "1px solid #E5E7EB", display: "flex", alignItems: "center", gap: 12, padding: "0 20px" }}>
      <span style={{ width: 28, height: 28, borderRadius: 8, background: "#2563EB", color: "#FFFFFF", display: "grid", placeItems: "center", fontSize: 14, fontWeight: 700 }}>M</span>
      <span style={{ fontSize: 15, fontWeight: 600, color: "#111827" }}>{props.title}</span>
    </div>
    <div style={{ position: "absolute", left: 0, top: PAGE.top }}>{props.children}</div>
  </div>
);

/** The example's approval card: who asks, the draft, Sửa / Duyệt; "Đã duyệt" once pressed. */
const APPROVE_BUTTON = { x: 352, y: 196 } as const;
const ApprovalCard = (props: { readonly frame: number; readonly at: number; readonly approvedAt: number; readonly goneAt: number; readonly draft: string }) => {
  const f = props.frame;
  const approved = f >= props.approvedAt;
  const gone = progress(f, props.goneAt - 8, props.goneAt);
  return (
    <div style={{ width: 440, boxSizing: "border-box", padding: 18, borderRadius: 18, background: "#FFFFFF", boxShadow: "0 24px 60px -20px rgba(15,23,42,.35)", border: "1px solid #E5E7EB", fontFamily: `"Inter Variable", sans-serif`, ...arrive(f, props.at), opacity: 1 - gone }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ width: 34, height: 34, borderRadius: 999, background: "#DBEAFE", color: "#2563EB", display: "grid", placeItems: "center" }}><Glyph name="auto" size={18} weight={2} /></span>
        <span style={{ flex: 1, fontSize: 14.5, fontWeight: 600, color: "#111827" }}>Agent bán hàng</span>
        <span style={{ fontSize: 12, padding: "3px 9px", borderRadius: 999, background: approved ? "#DCFCE7" : "#FEF3C7", color: approved ? "#15803D" : "#92400E" }}>{approved ? "Đã duyệt" : "Chờ duyệt"}</span>
      </div>
      <div style={{ marginTop: 12, padding: 12, borderRadius: 12, background: "#F3F4F6", fontSize: 14, lineHeight: 1.45, color: "#111827", whiteSpace: "pre-line" }}>{props.draft}</div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 14, height: 40 }}>
        {approved ? (
          <span style={{ alignSelf: "center", fontSize: 13.5, color: "#15803D", fontWeight: 600 }}>Đã duyệt, đang gửi khách</span>
        ) : (
          <>
            <span style={{ padding: "0 18px", borderRadius: 10, border: "1px solid #D1D5DB", display: "flex", alignItems: "center", fontSize: 14 }}>Sửa</span>
            <span style={{ padding: "0 18px", borderRadius: 10, background: "#16A34A", color: "#FFFFFF", display: "flex", alignItems: "center", fontSize: 14, fontWeight: 600 }}>Duyệt</span>
          </>
        )}
      </div>
    </div>
  );
};

const CUES: ReadonlyArray<CaptionCue> = [
  { from: 14, text: "Khách hỏi giá trên Zalo." },
  { from: 110, text: "Báo giá soạn sẵn, chủ tiệm chỉ việc duyệt." },
  { from: 236, text: "Khách chuyển MoMo, SePay báo tiền về." },
  { from: 466, text: "Sổ sách, hoá đơn, hồ sơ khách tự cập nhật." },
  { from: 640, to: 752, text: "Cả đơn hàng, không ai phải gõ lại." },
];

export const DEMO = { width: 1920, height: 1080, fps: 30, frames: 760 } as const;

/** Where things stand on the 1920x1080 stage. */
const BROWSER = { x: 56, y: 96, width: 1200, height: 880 } as const;
const PHONE = { x: 1340, y: 70, width: 440 } as const;
const PHONE_H = phoneHeightFor(PHONE.width);
const VIEW_H = browserViewHeight(BROWSER.width, BROWSER.height);
const MAIN = { width: PAGE.width, height: VIEW_H - PAGE.top } as const;

/** The run: when each step starts (by order). */
const STARTS = [30, 70, 110, 178, 232, 392, 462, 522, 582] as const;
const BEATS = { start: 30, gap: 44, starts: STARTS } as const;
const APPROVED = 162;

const ROW = 220;
const col = (index: number) => 60 + index * 270;
const STEPS: ReadonlyArray<RunStep> = [
  { id: "ask", kind: "action", kindLabel: "Bắt đầu", title: "Khách nhắn Zalo", subtitle: "Zalo OA · Tiệm hoa Mộc", x: col(0), y: ROW, order: 0, triggers: 1 },
  { id: "draft", kind: "ai", kindLabel: "AI", title: "Soạn báo giá", subtitle: "Agent bán hàng · bảng giá", x: col(1), y: ROW, order: 1 },
  { id: "approve", kind: "approval", kindLabel: "Chờ duyệt", title: "Chủ tiệm duyệt", subtitle: "Trên điện thoại", x: col(2), y: ROW, order: 2 },
  { id: "send", kind: "action", kindLabel: "Hành động", title: "Gửi báo giá", subtitle: "Zalo OA", x: col(3), y: ROW, order: 3 },
  { id: "pay", kind: "wait", kindLabel: "Chờ sự kiện", title: "Khách chuyển tiền", subtitle: "MoMo", x: col(4), y: ROW, order: 4 },
  { id: "credit", kind: "action", kindLabel: "Hành động", title: "Đối soát tiền về", subtitle: "SePay · VietinBank", x: col(5), y: ROW, order: 5 },
  { id: "remind", kind: "action", kindLabel: "Hành động", title: "Nhắc khách chuyển", subtitle: "Zalo OA", x: col(5), y: ROW + 190 },
  { id: "book", kind: "action", kindLabel: "Hành động", title: "Ghi sổ thu tiền", subtitle: "MISA", x: col(6), y: ROW, order: 6 },
  { id: "bill", kind: "action", kindLabel: "Hành động", title: "Gửi hoá đơn", subtitle: "Gmail", x: col(7), y: ROW, order: 7 },
  { id: "crm", kind: "action", kindLabel: "Hành động", title: "Cập nhật khách", subtitle: "CRM · Đã mua", x: col(8), y: ROW, order: 8 },
];
const WIRES: ReadonlyArray<RunWire> = [
  { id: "1", from: "ask", to: "draft" },
  { id: "2", from: "draft", to: "approve" },
  { id: "3", from: "approve", to: "send", label: "Duyệt" },
  { id: "4", from: "send", to: "pay" },
  { id: "5", from: "pay", to: "credit", label: "Đã chuyển" },
  { id: "6", from: "pay", to: "remind", label: "Quá 1 giờ", untaken: true },
  { id: "7", from: "credit", to: "book" },
  { id: "8", from: "book", to: "bill" },
  { id: "9", from: "bill", to: "crm" },
];
const CANVAS = { width: col(8) + 260, height: 640 } as const;

/** The camera follows the step at work, a little closer while it waits for the owner. */
const SHOTS = followSteps(
  STEPS.filter((step) => step.order !== undefined).map((step) => ({ at: stepStart(step.order ?? 0, BEATS) + 6, ...stepCentre(step) })),
  1.15,
  20,
).map((shot, index) => (index === 2 ? { ...shot, zoom: 1.3 } : shot));

/** A canvas point (the run graph's pixels) on the stage, through the camera, the page and the browser's scale. */
const toStage = (frame: number, point: { x: number; y: number }) => {
  const cam = cameraAt(frame, SHOTS);
  const scale = BROWSER.width / PAGE.width;
  const inMain = { x: MAIN.width / 2 + (point.x - cam.x) * cam.zoom, y: MAIN.height / 2 + (point.y - cam.y) * cam.zoom };
  return { x: BROWSER.x + inMain.x * scale, y: BROWSER.y + BROWSER_BAR + (PAGE.top + inMain.y) * scale };
};

const ZALO_TITLE = "Chị Lan";
const ASK = { side: "in", text: "Shop ơi bó hồng 20 bông giao chiều nay giá bao nhiêu ạ?" } as const;
const SCREENS: ReadonlyArray<PhoneScreen> = [
  { app: "zalo", at: 8, words: { title: ZALO_TITLE, sub: "Vừa truy cập", time: "14:02", field: "Tin nhắn", tag: "", reply: "", forward: "", lines: [ASK] } },
  {
    app: "zalo",
    at: 186,
    words: {
      title: ZALO_TITLE,
      sub: "Vừa truy cập",
      time: "14:02",
      field: "Tin nhắn",
      tag: "",
      reply: "",
      forward: "",
      lines: [ASK, { side: "out", text: "Dạ bó hồng 20 bông là 490.000đ, giao trong chiều nay ạ. Chị chuyển MoMo theo mã DH1024 giúp em nhé." }],
    },
  },
  {
    app: "momo",
    at: 240,
    words: {
      amountTitle: "Chuyển tiền",
      recipient: "TIỆM HOA MỘC",
      recipientSub: "Ví đã xác thực",
      verified: "Người nhận đã xác thực",
      amount: "490.000đ",
      note: "DH1024 Chi Lan",
      chips: ["Mua hoa", "Đặt cọc"],
      button: "Chuyển tiền",
      confirmTitle: "Xác nhận giao dịch",
      kind: "Chuyển tiền",
      amountLabel: "Số tiền",
      toLabel: "Người nhận",
      contentLabel: "Nội dung",
      content: "DH1024 Chi Lan",
      feeLabel: "Phí giao dịch",
      fee: "Miễn phí",
      offer: "Ưu đãi",
      offerPick: "Chọn",
      payWith: "Nguồn tiền",
      sources: [
        { name: "Số dư ví", value: "1.250.000đ" },
        { name: "Ngân hàng liên kết", value: "VietinBank *6688" },
      ],
      totalLabel: "Tổng thanh toán",
      confirm: "Xác nhận",
      doneTitle: "Chi tiết giao dịch",
      doneLine: "Chuyển tiền đến Tiệm hoa Mộc",
      statusLabel: "Trạng thái",
      success: "Thành công",
      timeLabel: "Thời gian",
      time: "14:06 - 08/12/2026",
      process: "Tiến trình giao dịch",
      care: "Liên hệ hỗ trợ",
      again: "Chuyển thêm",
    },
  },
  {
    app: "sepay",
    at: 400,
    words: {
      title: "Giao dịch mới",
      account: "VietinBank · 1088 6688 99 · Tiệm hoa Mộc",
      balanceLabel: "Số dư",
      balance: "18.740.000đ",
      credit: { amount: "+490.000đ", content: "DH1024 Chi Lan chuyen tien", time: "14:06" },
      rows: [
        { amount: "+1.200.000đ", content: "DH1019 dat hoa cuoi", time: "11:40" },
        { amount: "+350.000đ", content: "DH1017 hoa sinh nhat", time: "09:12" },
      ],
      sent: "Đã báo đơn hàng",
      pushTitle: "SePay",
      pushText: "+490.000đ vào TK VietinBank *6688, ND: DH1024",
    },
  },
  {
    app: "misa",
    at: 470,
    words: {
      title: "Tiệm hoa Mộc",
      sub: "Vừa ghi tự động",
      time: "Tháng 12",
      field: "Thu tiền DH1024 · 490.000đ · TK 1121",
      tag: "Tiền hiện có",
      reply: "Tổng quan",
      forward: "Báo cáo",
      lines: [
        { side: "in", text: "Tổng tiền", note: "18.740.000" },
        { side: "out", text: "Tiền gửi ngân hàng", note: "16.910.000" },
        { side: "in", text: "Tiền mặt", note: "1.830.000" },
      ],
    },
  },
  {
    app: "gmail",
    at: 530,
    words: {
      title: "Hoá đơn DH1024",
      tag: "Hộp thư đến",
      sub: "Tiệm hoa Mộc",
      time: "14:07",
      field: "tới chị Lan",
      reply: "Trả lời",
      forward: "Chuyển tiếp",
      lines: [
        { side: "in", text: "Chào chị Lan," },
        { side: "in", text: "Tiệm đã nhận 490.000đ cho đơn DH1024 (bó hồng 20 bông)." },
        { side: "out", text: "Giao trong chiều nay, trước 17:00." },
        { side: "in", text: "Cảm ơn chị đã đặt hoa ở tiệm." },
      ],
    },
  },
  {
    app: "crm",
    at: 590,
    words: {
      title: "Khách hàng",
      sub: "Phụ trách: Agent bán hàng",
      time: "Giai đoạn",
      tag: "Zalo",
      field: "Hoạt động",
      reply: "Đơn hàng",
      forward: "Ghi chú",
      stages: ["Hỏi giá", "Báo giá", "Đã chuyển", "Đã mua"],
      stage: 3,
      lines: [
        { side: "in", text: "Chị Lan", note: "490.000đ" },
        { side: "in", text: "Hỏi giá bó hồng 20 bông", note: "14:02 · Zalo" },
        { side: "in", text: "Nhận báo giá đã duyệt", note: "14:03 · Zalo" },
        { side: "out", text: "Đã thu 490.000đ, ghi MISA, gửi hoá đơn", note: "14:07 · Tự động" },
      ],
    },
  },
];

/** Which screen each step sends its line to on the phone. */
const LINKS: ReadonlyArray<{ step: string; at: number }> = [
  { step: "send", at: 186 },
  { step: "credit", at: 400 },
  { step: "book", at: 470 },
  { step: "bill", at: 530 },
  { step: "crm", at: 590 },
];

const PHONE_SCALE = (PHONE.width - 12) / 390;
const CARD = { x: 470, y: 560 } as const;

export const PluginsDemo = () => {
  const f = useCurrentFrame();
  const target = { x: CARD.x + APPROVE_BUTTON.x, y: CARD.y + APPROVE_BUTTON.y };
  const phoneLeftMid = { x: PHONE.x + 8, y: PHONE.y + PHONE_H * 0.42 };
  const spotBox = { x: PHONE.x + 6 + 14 * PHONE_SCALE, y: PHONE.y + 6 + 118 * PHONE_SCALE, width: 362 * PHONE_SCALE, height: 220 * PHONE_SCALE };
  const fadeIn = progress(f, 0, 12);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(160deg, #F1F5FF 0%, #F3F4F8 60%, #ECEFF5 100%)", opacity: fadeIn }}>
      <BrowserFrame {...BROWSER} address="app.example.com/don-hang/DH1024">
        <Page title="Tiệm hoa Mộc · Đơn DH1024" height={VIEW_H}>
          <Camera frame={f} shots={SHOTS} width={MAIN.width} height={MAIN.height}>
            <Steps frame={f} steps={STEPS} wires={WIRES} starts={STARTS} width={CANVAS.width} height={CANVAS.height} />
          </Camera>
        </Page>
      </BrowserFrame>
      <div style={{ position: "absolute", left: CARD.x, top: CARD.y, zIndex: 20 }}>
        {f >= 116 && f < 200 ? (
          <ApprovalCard frame={f} at={118} approvedAt={APPROVED} goneAt={186} draft={"Dạ bó hồng 20 bông là 490.000đ, giao trong chiều nay ạ.\nChị chuyển MoMo theo mã DH1024 giúp em nhé."} />
        ) : null}
      </div>
      <Pointer frame={f} target={target} beat={{ glide: [130, 152], press: 158, gone: 174, isBurst: true }} />
      <PhoneFrame x={PHONE.x} y={PHONE.y} width={PHONE.width} time="14:06" darkStatus={isStatusInkDark(SCREENS, f)}>
        <ToolPhone frame={f} screens={SCREENS} />
      </PhoneFrame>
      {LINKS.map((link) => {
        const step = STEPS.find((item) => item.id === link.step);
        if (step === undefined) return null;
        const centre = stepCentre(step);
        return <Link key={link.step} id={link.step} frame={f} at={link.at} from={toStage(link.at - 14, { x: centre.x + 98, y: centre.y })} to={phoneLeftMid} width={DEMO.width} height={DEMO.height} />;
      })}
      {LINKS.map((link) => (
        <DeviceShine key={`shine-${link.step}`} frame={f} at={link.at} box={{ x: PHONE.x, y: PHONE.y, width: PHONE.width, height: PHONE_H }} radius={70} />
      ))}
      <Spotlight frame={f} box={spotBox} from={640} to={740} />
      <Caption frame={f} cues={CUES} bottom={28} size={34} />
    </AbsoluteFill>
  );
};
