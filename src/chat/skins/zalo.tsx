// Zalo look (the customer's everyday messenger). The phone is the approved landing screen (screens/zalo-phone.tsx); the
// desktop, which the landing does not draw, is: the blue head (#0068FF to
// #0190F3) under a blue status bar, a #E2E8F1 thread, own bubbles #E5EFFF, the other side's white with a soft shadow, the
// composer with emoji, field, picture, voice and the blue send. Desktop: the blue icon bar, the conversation list, the
// chat pane with a white head. No logo, no wordmark: the app is told only by its colours.
import {
  ChatBubbleOvalLeftEllipsisIcon,
  ChevronLeftIcon,
  Cog6ToothIcon,
  FaceSmileIcon,
  MagnifyingGlassIcon,
  MicrophoneIcon,
  PaperClipIcon,
  PhoneIcon,
  PhotoIcon,
  UserGroupIcon,
  VideoCameraIcon,
  ViewColumnsIcon,
} from "@heroicons/react/24/outline";
import { PaperAirplaneIcon } from "@heroicons/react/24/solid";
import { Avatar, BubbleShell, ConversationList, IconBar, icon } from "../parts";
import type { Skin, SkinCtx } from "../skin";
import { ZaloPhone } from "../screens/zalo-phone";

const ZBLUE = "#0068FF";
const ZHEAD = "linear-gradient(90deg, #0068FF, #0190F3)";
const INK = "#111827";
const MUTED = "#6B7280";
const FONT = "'Inter Variable', Inter, system-ui, sans-serif";

/** The online dot on the head's avatar. */
const Online = () => <div style={{ position: "absolute", right: 0, bottom: 0, width: 11, height: 11, borderRadius: 6, background: "#22C55E", border: "2px solid #FFFFFF" }} />;

/** The head: on the phone the blue band with back, avatar, name, "Vừa mới truy cập", call and video; on desktop white. */
const Header = (props: { readonly ctx: SkinCtx }) => {
  const phone = props.ctx.device === "phone";
  const fg = phone ? "#FFFFFF" : INK;
  const sub = phone ? "rgba(255,255,255,.85)" : MUTED;
  return (
    <div style={{ height: phone ? 60 : 68, flexShrink: 0, display: "flex", alignItems: "center", gap: 10, padding: phone ? "0 14px 0 8px" : "0 20px", background: phone ? ZHEAD : "#FFFFFF", borderBottom: phone ? undefined : "1px solid #E5E7EB" }}>
      {phone ? <ChevronLeftIcon style={icon(26, fg)} strokeWidth={2} /> : null}
      <div style={{ position: "relative" }}>
        <Avatar person={props.ctx.peer} size={phone ? 40 : 44} ring="#E5E7EB" />
        <Online />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: phone ? 16 : 17, fontWeight: 600, color: fg, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{props.ctx.title}</div>
        <div style={{ fontSize: 12.5, color: sub }}>Vừa mới truy cập</div>
      </div>
      {phone ? null : <MagnifyingGlassIcon style={icon(22, MUTED)} strokeWidth={1.8} />}
      <PhoneIcon style={{ ...icon(22, phone ? fg : MUTED), marginLeft: phone ? 0 : 10 }} strokeWidth={1.8} />
      <VideoCameraIcon style={{ ...icon(24, phone ? fg : MUTED), marginLeft: 12 }} strokeWidth={1.8} />
      {phone ? null : <ViewColumnsIcon style={{ ...icon(22, MUTED), marginLeft: 12 }} strokeWidth={1.8} />}
    </div>
  );
};

/** The composer: emoji, the field, picture, voice and the blue send (desktop: a tool row over a wider field). */
const Composer = (props: { readonly ctx: SkinCtx }) =>
  props.ctx.device === "phone" ? (
    <div style={{ background: "#FFFFFF", borderTop: "1px solid #E5E7EB", padding: "8px 12px", flexShrink: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, height: 44 }}>
        <FaceSmileIcon style={icon(26, MUTED)} strokeWidth={1.7} />
        <div style={{ flex: 1, height: 38, borderRadius: 19, background: "#F1F2F4", display: "flex", alignItems: "center", padding: "0 14px", fontSize: 15.5, color: "#9CA3AF" }}>Tin nhắn</div>
        <PhotoIcon style={icon(25, MUTED)} strokeWidth={1.7} />
        <MicrophoneIcon style={icon(24, MUTED)} strokeWidth={1.7} />
        <div style={{ width: 36, height: 36, borderRadius: 18, background: ZBLUE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <PaperAirplaneIcon style={icon(18, "#FFFFFF")} />
        </div>
      </div>
    </div>
  ) : (
    <div style={{ background: "#FFFFFF", borderTop: "1px solid #E5E7EB", flexShrink: 0 }}>
      <div style={{ height: 42, display: "flex", alignItems: "center", gap: 18, padding: "0 18px", borderBottom: "1px solid #EEF0F3" }}>
        <FaceSmileIcon style={icon(22, MUTED)} strokeWidth={1.7} />
        <PhotoIcon style={icon(22, MUTED)} strokeWidth={1.7} />
        <PaperClipIcon style={icon(21, MUTED)} strokeWidth={1.7} />
      </div>
      <div style={{ height: 58, display: "flex", alignItems: "center", gap: 12, padding: "0 18px" }}>
        <span style={{ flex: 1, fontSize: 15, color: "#9CA3AF" }}>{`Nhập tin nhắn tới ${props.ctx.title}`}</span>
        <div style={{ width: 38, height: 38, borderRadius: 19, background: ZBLUE, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <PaperAirplaneIcon style={icon(19, "#FFFFFF")} />
        </div>
      </div>
    </div>
  );

export const zaloSkin: Skin = {
  id: "zalo",
  font: FONT,
  colors: { accent: ZBLUE, ink: INK, muted: MUTED, line: "#EEF0F3", ownBubble: "#E5EFFF", ownText: INK, otherBubble: "#FFFFFF", otherText: INK },
  background: { background: "#E2E8F1" },
  avatars: true,
  phone: { statusBg: ZHEAD, statusFg: "#FFFFFF", homeBg: "#FFFFFF" },
  desktop: {
    barBg: "#E8EEF8",
    Rail: (props) => (
      <div style={{ display: "flex", height: "100%" }}>
        <IconBar icons={[ChatBubbleOvalLeftEllipsisIcon, UserGroupIcon, Cog6ToothIcon]} bg={ZBLUE} fg="rgba(255,255,255,.8)" activeBg="rgba(0,0,0,.18)" activeFg="#FFFFFF" />
        <ConversationList {...props} font={FONT} paint={{ width: 320, bg: "#FFFFFF", border: "#E5E7EB", activeBg: "#E5EFFF", ink: INK, muted: MUTED, badge: "#EF4444", searchBg: "#F1F2F4" }} />
      </div>
    ),
  },
  Header,
  Bubble: (props) => (
    <BubbleShell
      skin={zaloSkin}
      ctx={props.ctx}
      item={props.item}
      mine={props.mine}
      paint={
        props.mine
          ? { background: "#E5EFFF", color: INK, radius: "18px 18px 6px 18px", timeColor: MUTED }
          : { background: "#FFFFFF", color: INK, radius: "18px 18px 18px 6px", timeColor: MUTED, shadow: "0 1px 1px rgba(17,24,39,0.06)" }
      }
    />
  ),
  Composer,
  Screen: { phone: (props) => <ZaloPhone {...props} skin={zaloSkin} /> },
  Divider: (props) => <div style={{ alignSelf: "center", fontSize: 12, color: MUTED, background: "#E5E7EB", borderRadius: 10, padding: "3px 10px" }}>{props.text}</div>,
};
