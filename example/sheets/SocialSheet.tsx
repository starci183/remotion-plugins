// The proof sheet of the social screens (compositions `social-sheet` and `social-sheet-ads`): one sample post, a made-up
// fish-seed farm showing a new batch, drawn in every screen on the phone (top row) and the desktop window (bottom row,
// half size). Its comments, likes, the follow and the save land one by one; the last items open the comment sheets. Render
// a still before SOCIAL_SHEET_OPEN_AT for the screens at rest, the last frame for the sheets up. The ads variant adds a
// sponsored block to the same post. The media are drawn scenes (no footage), no real person, no app logo.
import { useCurrentFrame } from "remotion";
import { stepAt } from "../../src/chat/script";
import { SOCIAL_APPS, SOCIAL_DEVICES, SocialScreen } from "../../src/social/SocialScreen";
import type { SocialMedia, SocialScript } from "../../src/social/script";

/** A drawn pond: deep green water, light rings and a few fish shapes, so the screens have something under them. */
const Pond = (props: { readonly hue: number; readonly fish: number }) => (
  <div style={{ position: "absolute", inset: 0, background: `radial-gradient(120% 90% at 30% 20%, hsl(${props.hue} 45% 52%) 0%, hsl(${props.hue} 55% 30%) 55%, hsl(${props.hue + 10} 60% 16%) 100%)`, overflow: "hidden" }}>
    {[0.18, 0.42, 0.7].map((r, index) => (
      <div key={r} style={{ position: "absolute", left: `${20 + index * 22}%`, top: `${25 + index * 18}%`, width: `${r * 100}%`, aspectRatio: "1", borderRadius: "50%", border: "2px solid rgba(255,255,255,0.12)", transform: "translate(-50%, -50%)" }} />
    ))}
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      {Array.from({ length: props.fish }, (_, index) => {
        const x = 12 + ((index * 37) % 76);
        const y = 18 + ((index * 53) % 68);
        const turn = (index * 47) % 360;
        return (
          <g key={index} transform={`translate(${x} ${y}) rotate(${turn}) scale(${0.8 + (index % 3) * 0.25})`} opacity={0.85}>
            <ellipse cx={0} cy={0} rx={5} ry={2} fill="hsl(36 30% 78%)" />
            <path d="M4.5 0 8 -2.2 8 2.2z" fill="hsl(36 25% 70%)" />
            <circle cx={-3.2} cy={-0.5} r={0.45} fill="#1F2937" />
          </g>
        );
      })}
    </svg>
  </div>
);

const MEDIA: ReadonlyArray<SocialMedia> = [
  { kind: "node", node: <Pond hue={160} fish={14} /> },
  { kind: "node", node: <Pond hue={190} fish={9} /> },
  { kind: "node", node: <Pond hue={140} fish={20} /> },
];

/** The sample post: the farm shows a new batch; customers comment, the farm answers, anh Bảy (whose screen it is) acts. */
export const SAMPLE_POST: SocialScript = {
  people: {
    bay: { name: "Anh Bảy", handle: "anhbay.krongana" },
    trai: { name: "Trại cá giống Hồng Phát", handle: "cagiong.hongphat", verified: true },
    lan: { name: "Chị Lan Đắk Lắk", handle: "lan.thuysan" },
    tu: { name: "Chú Tư nuôi cá", handle: "chutu.ao2sao" },
    hoa: { name: "Hòa Ninh", handle: "hoaninh.farm" },
  },
  me: "bay",
  author: "trai",
  time: "2 giờ",
  clock: "21:40",
  text: "Lứa rô phi đơn tính mới về sáng nay, cá khỏe, đều con. Bà con cần giống nhắn trại để giữ chỗ nha.",
  hashtags: ["#cagiong", "#rophi"],
  audio: "Âm thanh gốc - cagiong.hongphat",
  location: "Krông Ana, Đắk Lắk",
  media: MEDIA,
  stats: { likes: 1248, comments: 36, shares: 12, saves: 85, views: 24300 },
  played: 0.38,
  items: [
    { kind: "comment", from: "lan", time: "1 giờ", text: "Giá lứa này bao nhiêu một ký vậy trại?", likes: 4 },
    { kind: "typing", from: "trai" },
    { kind: "comment", from: "trai", time: "45 phút", text: "Dạ 180.000đ một ký, chừng 1.000 con. Chị nhắn trại để em giữ hàng nha.", likes: 12, reply: true },
    { kind: "like", from: "bay" },
    { kind: "comment", from: "tu", time: "20 phút", text: "Đợt trước lấy về ao 2 sào, cá lên đều lắm." },
    { kind: "follow" },
    { kind: "save" },
    { kind: "share", count: 1 },
    { kind: "comment", from: "bay", text: "Trại giữ cho anh 5 ký nha, mai anh qua lấy." },
    { kind: "sheet", open: true },
  ],
};

/** The same post as a paid one. */
export const SAMPLE_AD: SocialScript = {
  ...SAMPLE_POST,
  sponsored: { cta: "Nhắn tin", domain: "cagionghongphat.vn", headline: "Rô phi đơn tính giống, giao tận ao", description: "Cá khỏe, đều con, đổi lại nếu hao quá 5%" },
};

/** Frame each item lands at; the sheet item is last. */
const BEATS = SAMPLE_POST.items.map((_, index) => 12 + index * 14);
/** The first frame the comment sheets move: a still before it shows the screens at rest. */
export const SOCIAL_SHEET_OPEN_AT = BEATS[BEATS.length - 1] ?? 0;
export const SOCIAL_SHEET_FRAMES = SOCIAL_SHEET_OPEN_AT + 30;

const GAP = 40;
const PHONE_W = 402;
const DESKTOP_SCALE = 0.55;
const PHONES = SOCIAL_APPS.length;
export const SOCIAL_SHEET_SIZE = { width: PHONES * PHONE_W + (PHONES + 1) * GAP, height: 1820 } as const;

/** A caption under a device: the screen and the props that give it. */
const Caption = (props: { readonly app: string; readonly device: string }) => (
  <div style={{ marginTop: 14, textAlign: "center" }}>
    <div style={{ fontSize: 22, fontWeight: 700, color: "#1C1B19" }}>{`${props.app} · ${props.device}`}</div>
    <div style={{ fontSize: 15, color: "#6B6A65", fontFamily: "Consolas, monospace", marginTop: 2 }}>{`app="${props.app}" device="${props.device}"`}</div>
  </div>
);

const Sheet = (props: { readonly script: SocialScript; readonly title: string }) => {
  const frame = useCurrentFrame();
  const step = stepAt(frame, BEATS);
  const desktops = SOCIAL_APPS.filter((app) => (SOCIAL_DEVICES[app] as ReadonlyArray<string>).includes("desktop"));
  return (
    <div style={{ width: "100%", height: "100%", background: "#F6F5F2", fontFamily: "'Be Vietnam Pro', system-ui, sans-serif", padding: `36px ${GAP}px`, boxSizing: "border-box" }}>
      <div style={{ fontSize: 40, fontWeight: 700, color: "#1C1B19", letterSpacing: -0.5 }}>{props.title}</div>
      <div style={{ fontSize: 20, color: "#6B6A65", marginTop: 6 }}>@starci/remotion-plugins/social · SocialScreen app=… device=… script=… step=…</div>
      <div style={{ display: "flex", gap: GAP, marginTop: 32 }}>
        {SOCIAL_APPS.map((app) => (
          <div key={app} style={{ width: PHONE_W, display: "flex", flexDirection: "column", alignItems: "center" }}>
            <SocialScreen app={app} device="phone" script={props.script} step={step} />
            <Caption app={app} device="phone" />
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: GAP, marginTop: 40, justifyContent: "center" }}>
        {desktops.map((app) => (
          <div key={app} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <SocialScreen app={app} device="desktop" script={props.script} step={step} scale={DESKTOP_SCALE} />
            <Caption app={app} device="desktop" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const SocialSheet = () => <Sheet script={SAMPLE_POST} title="Social screens: một bài đăng, năm màn hình, hai máy" />;
export const SocialAdsSheet = () => <Sheet script={SAMPLE_AD} title="Social screens: bài được tài trợ" />;
