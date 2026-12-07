// Messenger look: an all-white app, own bubbles in the blue-to-violet gradient (#0866FF to #A033FF) with white text, the
// other side's #F0F0F0, round 18px bubbles that flatten where a run continues, blue icons in the head and composer, a grey
// "Aa" field. Desktop: the "Đoạn chat" list on the left, active row grey. No logo, no wordmark.
import { CameraIcon, ChevronLeftIcon, FaceSmileIcon, InformationCircleIcon, MicrophoneIcon, PaperAirplaneIcon, PhoneIcon, PhotoIcon, PlusCircleIcon, VideoCameraIcon } from "@heroicons/react/24/solid";
import { Avatar, BubbleShell, ConversationList, TypingDots, icon } from "../parts";
import type { Skin, SkinCtx } from "../skin";

const BLUE = "#0866FF";
const GRADIENT = "linear-gradient(135deg, #0866FF 0%, #A033FF 100%)";
const INK = "#050505";
const MUTED = "#65676B";
const FONT = "'Inter Variable', Inter, system-ui, sans-serif";

/** The head: back (phone), avatar with the online dot, name and "Đang hoạt động", call, video, info in blue. */
const Header = (props: { readonly ctx: SkinCtx }) => {
  const phone = props.ctx.device === "phone";
  return (
    <div style={{ height: phone ? 60 : 64, flexShrink: 0, display: "flex", alignItems: "center", gap: 10, padding: phone ? "0 14px 0 6px" : "0 18px", background: "#FFFFFF", boxShadow: "0 1px 0 rgba(0,0,0,0.08)", position: "relative", zIndex: 1 }}>
      {phone ? <ChevronLeftIcon style={icon(26, BLUE)} /> : null}
      <div style={{ position: "relative" }}>
        <Avatar person={props.ctx.peer} size={40} ring="#E4E6EB" />
        <div style={{ position: "absolute", right: -1, bottom: -1, width: 12, height: 12, borderRadius: 6, background: "#31A24C", border: "2px solid #FFFFFF" }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{props.ctx.title}</div>
        <div style={{ fontSize: 12.5, color: MUTED }}>Đang hoạt động</div>
      </div>
      <PhoneIcon style={icon(22, BLUE)} />
      <VideoCameraIcon style={{ ...icon(24, BLUE), marginLeft: 14 }} />
      {phone ? null : <InformationCircleIcon style={{ ...icon(24, BLUE), marginLeft: 14 }} />}
    </div>
  );
};

/** The composer: plus, camera, picture, voice, the grey "Aa" field with the face, and the blue send. */
const Composer = (props: { readonly ctx: SkinCtx }) => {
  const phone = props.ctx.device === "phone";
  return (
    <div style={{ background: "#FFFFFF", padding: phone ? "8px 10px" : "12px 16px", flexShrink: 0, display: "flex", alignItems: "center", gap: phone ? 10 : 14, height: phone ? 56 : 64, boxSizing: "border-box" }}>
      <PlusCircleIcon style={icon(26, BLUE)} />
      <CameraIcon style={icon(25, BLUE)} />
      <PhotoIcon style={icon(25, BLUE)} />
      <MicrophoneIcon style={icon(24, BLUE)} />
      <div style={{ flex: 1, minWidth: 0, height: 36, borderRadius: 18, background: "#F0F2F5", display: "flex", alignItems: "center", padding: "0 12px", fontSize: 15, color: MUTED, justifyContent: "space-between" }}>
        Aa
        <FaceSmileIcon style={icon(22, BLUE)} />
      </div>
      <PaperAirplaneIcon style={icon(24, BLUE)} />
    </div>
  );
};

/** Bubble corners: round 18, the joined side flattened to 4 where a run continues above or below. */
const corners = (mine: boolean, first: boolean, last: boolean): string => {
  const top = first ? 18 : 4;
  const bottom = last ? 18 : 4;
  return mine ? `18px ${top}px ${bottom}px 18px` : `${top}px 18px 18px ${bottom}px`;
};

export const messengerSkin: Skin = {
  id: "messenger",
  font: FONT,
  colors: { accent: BLUE, ink: INK, muted: MUTED, line: "#E4E6EB", ownBubble: GRADIENT, ownText: "#FFFFFF", otherBubble: "#F0F0F0", otherText: INK },
  background: { background: "#FFFFFF" },
  avatars: true,
  phone: { statusBg: "#FFFFFF", statusFg: INK, homeBg: "#FFFFFF" },
  desktop: {
    barBg: "#F0F2F5",
    Rail: (props) => (
      <ConversationList
        {...props}
        font={FONT}
        paint={{
          width: 360,
          bg: "#FFFFFF",
          border: "#E4E6EB",
          activeBg: "#EBF5FF",
          ink: INK,
          muted: MUTED,
          badge: BLUE,
          searchBg: "#F0F2F5",
          heading: <span style={{ fontSize: 24, fontWeight: 700, color: INK }}>Đoạn chat</span>,
          inset: 8,
          radius: 10,
        }}
      />
    ),
  },
  Header,
  Bubble: (props) => (
    <BubbleShell
      skin={messengerSkin}
      ctx={props.ctx}
      item={props.item}
      mine={props.mine}
      paint={
        props.mine
          ? {
              // a card keeps the other side's grey frame: white text on the gradient would fight the card's own ink
              background: props.item.kind === "card" ? "#F0F0F0" : GRADIENT,
              color: props.item.kind === "card" ? INK : "#FFFFFF",
              radius: corners(true, props.first, props.last),
              timeColor: props.item.kind === "card" ? MUTED : "rgba(255,255,255,.8)",
            }
          : { background: "#F0F0F0", color: INK, radius: corners(false, props.first, props.last), timeColor: MUTED }
      }
    />
  ),
  Composer,
  Divider: (props) => <div style={{ alignSelf: "center", fontSize: 12, fontWeight: 500, color: MUTED, padding: "4px 0" }}>{props.text}</div>,
  // the typing dots in Messenger's grey bubble
  Typing: () => (
    <div style={{ background: "#F0F0F0", borderRadius: 18, padding: "13px 16px", display: "flex" }}>
      <TypingDots color="#90949C" />
    </div>
  ),
};
