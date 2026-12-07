// Telegram look: the #517DA2 head with white text, a green wallpaper with a faint doodle pattern, own bubbles #EFFDDE
// with green read ticks, the other side's white, the #2AABEE accent (send, links, the active row on desktop). Desktop: the
// list on the left (active row in the accent), the chat on the wallpaper. No logo, no wordmark.
import { Bars3Icon, ChevronLeftIcon, EllipsisVerticalIcon, FaceSmileIcon, MagnifyingGlassIcon, MicrophoneIcon, PaperClipIcon, PhoneIcon } from "@heroicons/react/24/outline";
import { CheckIcon, PaperAirplaneIcon } from "@heroicons/react/24/solid";
import { Avatar, BubbleShell, ConversationList, icon } from "../parts";
import type { Skin, SkinCtx } from "../skin";

const HEAD = "#517DA2";
const ACCENT = "#2AABEE";
const INK = "#000000";
const MUTED = "#707579";
const OWN_TIME = "#4FAE4E";
const FONT = "'Inter Variable', Inter, system-ui, sans-serif";

/** The doodle wallpaper: soft rings, dots and squiggles on a green gradient (an SVG tile, no picture file). */
const DOODLE = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120" fill="none" stroke="#5E8A4F" stroke-opacity=".16" stroke-width="2" stroke-linecap="round">` +
    `<circle cx="20" cy="22" r="8"/><path d="M58 14c6 0 6 8 12 8s6-8 12-8"/><rect x="92" y="34" width="14" height="14" rx="3"/>` +
    `<path d="M14 72l8-8 8 8-8 8z"/><circle cx="62" cy="62" r="3"/><path d="M80 86c4-8 14-8 18 0"/><path d="M30 104h16M38 96v16"/>` +
    `<circle cx="104" cy="104" r="5"/></svg>`,
);
const WALLPAPER = `url("data:image/svg+xml,${DOODLE}"), linear-gradient(160deg, #D5E5B4 0%, #B9D6A3 50%, #9FC7A3 100%)`;

/** Two green ticks: the message was read. */
const Ticks = () => (
  <span style={{ display: "inline-flex", color: OWN_TIME }}>
    <CheckIcon style={icon(13, OWN_TIME)} />
    <CheckIcon style={{ ...icon(13, OWN_TIME), marginLeft: -8 }} />
  </span>
);

/** The head: back (phone) or nothing, the avatar, name and "truy cập gần đây", call / search / more. */
const Header = (props: { readonly ctx: SkinCtx }) => {
  const phone = props.ctx.device === "phone";
  const fg = phone ? "#FFFFFF" : INK;
  const sub = phone ? "rgba(255,255,255,.75)" : MUTED;
  return (
    <div style={{ height: phone ? 58 : 62, flexShrink: 0, display: "flex", alignItems: "center", gap: 12, padding: phone ? "0 12px 0 6px" : "0 20px", background: phone ? HEAD : "#FFFFFF", borderBottom: phone ? undefined : "1px solid #E7E9EC" }}>
      {phone ? <ChevronLeftIcon style={icon(26, fg)} strokeWidth={2} /> : null}
      <Avatar person={props.ctx.peer} size={phone ? 40 : 42} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 16, fontWeight: 600, color: fg, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{props.ctx.title}</div>
        <div style={{ fontSize: 13, color: sub }}>truy cập gần đây</div>
      </div>
      {phone ? <PhoneIcon style={icon(22, fg)} strokeWidth={1.8} /> : <MagnifyingGlassIcon style={icon(22, MUTED)} strokeWidth={1.8} />}
      {phone ? null : <PhoneIcon style={{ ...icon(22, MUTED), marginLeft: 8 }} strokeWidth={1.8} />}
      <EllipsisVerticalIcon style={{ ...icon(24, phone ? fg : MUTED), marginLeft: 8 }} strokeWidth={1.8} />
    </div>
  );
};

/** The composer: emoji, the field, the clip, the voice key and the accent send. */
const Composer = (props: { readonly ctx: SkinCtx }) => {
  const phone = props.ctx.device === "phone";
  return (
    <div style={{ background: "#FFFFFF", borderTop: "1px solid #E7E9EC", padding: phone ? "8px 12px" : "10px 20px", flexShrink: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, height: phone ? 44 : 48 }}>
        <FaceSmileIcon style={icon(26, MUTED)} strokeWidth={1.7} />
        <span style={{ flex: 1, fontSize: 15.5, color: "#A2ACB4" }}>Tin nhắn</span>
        <PaperClipIcon style={icon(24, MUTED)} strokeWidth={1.7} />
        {phone ? <MicrophoneIcon style={icon(24, MUTED)} strokeWidth={1.7} /> : null}
        <div style={{ width: 38, height: 38, borderRadius: 19, background: ACCENT, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <PaperAirplaneIcon style={icon(19, "#FFFFFF")} />
        </div>
      </div>
    </div>
  );
};

export const telegramSkin: Skin = {
  id: "telegram",
  font: FONT,
  colors: { accent: ACCENT, ink: INK, muted: MUTED, line: "#E7E9EC", ownBubble: "#EFFDDE", ownText: INK, otherBubble: "#FFFFFF", otherText: INK },
  background: { background: WALLPAPER, backgroundSize: "120px 120px, cover" },
  avatars: true,
  phone: { statusBg: HEAD, statusFg: "#FFFFFF", homeBg: "#FFFFFF" },
  desktop: {
    barBg: "#EEF1F4",
    Rail: (props) => (
      <ConversationList
        {...props}
        font={FONT}
        paint={{
          width: 360,
          bg: "#FFFFFF",
          border: "#E7E9EC",
          activeBg: "#419FD9",
          activeFg: "#FFFFFF",
          activeMuted: "rgba(255,255,255,.85)",
          ink: INK,
          muted: MUTED,
          badge: "#C4C9CC",
          searchBg: "#F1F3F4",
          heading: <Bars3Icon style={icon(24, MUTED)} />,
          inset: 8,
          radius: 12,
        }}
      />
    ),
  },
  Header,
  Bubble: (props) => (
    <BubbleShell
      skin={telegramSkin}
      ctx={props.ctx}
      item={props.item}
      mine={props.mine}
      paint={
        props.mine
          ? { background: "#EFFDDE", color: INK, radius: props.last ? "16px 16px 4px 16px" : 16, timeColor: OWN_TIME, after: <Ticks />, shadow: "0 1px 1px rgba(0,0,0,0.10)" }
          : { background: "#FFFFFF", color: INK, radius: props.last ? "16px 16px 16px 4px" : 16, timeColor: "#A0ACB6", shadow: "0 1px 1px rgba(0,0,0,0.10)" }
      }
    />
  ),
  Composer,
  Divider: (props) => <div style={{ alignSelf: "center", fontSize: 13, fontWeight: 500, color: "#FFFFFF", background: "rgba(60,90,50,0.38)", borderRadius: 12, padding: "3px 11px" }}>{props.text}</div>,
};
