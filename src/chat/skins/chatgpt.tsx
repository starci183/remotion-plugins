// The desktop is the approved landing screen (screens/chatgpt-desktop.tsx); the phone, which the landing does not
// draw, keeps the look below.
// A ChatGPT-style assistant look: a white page, one centered column, the user's message in a grey
// #F4F4F4 bubble on the right, the reply as plain text with no bubble and no mark, a pulsing dot while it writes, and a
// rounded pill composer. Desktop: a light left sidebar of chats. The phone's top bar shows the conversation's own title,
// never the product or model name; no logo is drawn anywhere.
import { useCurrentFrame } from "remotion";
import { ArrowUpIcon, Bars3Icon, ChevronDownIcon, MagnifyingGlassIcon, MicrophoneIcon, PencilSquareIcon, PlusIcon, PuzzlePieceIcon } from "@heroicons/react/24/outline";
import { Avatar, BubbleShell, icon } from "../parts";
import type { RailProps, Skin, SkinCtx } from "../skin";
import { ChatGptDesktop } from "../screens/chatgpt-desktop";

const INK = "#0D0D0D";
const MUTED = "#5D5D5D";
const LINE = "#E5E5E5";
const USER_BUBBLE = "#F4F4F4";
const FONT = "'Inter Variable', Inter, system-ui, sans-serif";

/** The top bar: menu, the conversation's title with a caret, a new-chat pen (phone); title on the left (desktop). */
const Header = (props: { readonly ctx: SkinCtx }) =>
  props.ctx.device === "phone" ? (
    <div style={{ height: 52, flexShrink: 0, display: "flex", alignItems: "center", gap: 10, padding: "0 16px", background: "#FFFFFF" }}>
      <Bars3Icon style={icon(24, INK)} strokeWidth={1.8} />
      <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, fontSize: 16, fontWeight: 600, color: INK }}>
        <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{props.ctx.title}</span>
        <ChevronDownIcon style={icon(14, MUTED)} />
      </div>
      <PencilSquareIcon style={icon(22, INK)} strokeWidth={1.8} />
    </div>
  ) : (
    <div style={{ height: 56, flexShrink: 0, display: "flex", alignItems: "center", gap: 6, padding: "0 20px", background: "#FFFFFF", fontSize: 17, fontWeight: 600, color: INK }}>
      {props.ctx.title}
      <ChevronDownIcon style={icon(15, MUTED)} />
    </div>
  );

/** The pill composer: plus, the hint, voice and the round black send. */
const Composer = (props: { readonly ctx: SkinCtx }) => {
  const phone = props.ctx.device === "phone";
  return (
    <div style={{ background: "#FFFFFF", padding: phone ? "6px 12px 8px" : "8px 0 24px", flexShrink: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ width: phone ? "100%" : 760, height: phone ? 52 : 58, boxSizing: "border-box", borderRadius: 999, border: `1px solid ${LINE}`, boxShadow: "0 2px 12px rgba(0,0,0,.06)", display: "flex", alignItems: "center", gap: 10, padding: "0 8px 0 14px", background: "#FFFFFF" }}>
        <PlusIcon style={icon(22, INK)} strokeWidth={1.8} />
        <span style={{ flex: 1, fontSize: 15.5, color: "#8F8F8F" }}>Hỏi bất kỳ điều gì</span>
        <MicrophoneIcon style={icon(21, INK)} strokeWidth={1.8} />
        <span style={{ width: phone ? 36 : 40, height: phone ? 36 : 40, borderRadius: 20, background: INK, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <ArrowUpIcon style={icon(18, "#FFFFFF")} strokeWidth={2.4} />
        </span>
      </div>
    </div>
  );
};

/** The desktop sidebar: new chat, search, then the chats by title, the open one highlighted; the user at the foot. */
const Sidebar = (props: RailProps) => {
  const me = props.ctx.script.people[props.ctx.script.me];
  return (
    <div style={{ width: 260, height: "100%", background: "#F9F9F9", borderRight: `1px solid ${LINE}`, display: "flex", flexDirection: "column", padding: "12px 8px", boxSizing: "border-box", fontFamily: FONT, position: "relative" }}>
      {[
        { Icon: PencilSquareIcon, label: "Đoạn chat mới" },
        { Icon: MagnifyingGlassIcon, label: "Tìm đoạn chat" },
      ].map((entry) => (
        <div key={entry.label} style={{ height: 38, display: "flex", alignItems: "center", gap: 10, padding: "0 10px", fontSize: 14.5, color: INK }}>
          <entry.Icon style={icon(19, INK)} strokeWidth={1.8} />
          {entry.label}
        </div>
      ))}
      <div style={{ fontSize: 13, color: "#8F8F8F", padding: "18px 10px 6px" }}>Đoạn chat</div>
      {props.rows.map((row) => (
        <div key={row.name} style={{ height: 38, display: "flex", alignItems: "center", padding: "0 10px", borderRadius: 10, background: row.active ? "#ECECEC" : "transparent", fontSize: 14.5, color: INK, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", flexShrink: 0 }}>
          <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{row.name}</span>
        </div>
      ))}
      <div style={{ position: "absolute", left: 8, right: 8, bottom: 12, height: 48, display: "flex", alignItems: "center", gap: 10, padding: "0 10px", fontSize: 14.5, color: INK }}>
        <Avatar person={{ name: me?.name ?? "" }} size={30} />
        {me?.name}
      </div>
    </div>
  );
};

/** While the reply is written: one black dot breathing. */
const Writing = () => {
  const frame = useCurrentFrame();
  const scale = 0.8 + 0.2 * Math.sin((frame / 30) * Math.PI * 2);
  return <span style={{ width: 14, height: 14, borderRadius: 7, background: INK, transform: `scale(${scale})`, margin: "6px 0" }} />;
};

export const chatgptSkin: Skin = {
  id: "chatgpt",
  font: FONT,
  colors: { accent: INK, ink: INK, muted: MUTED, line: LINE, ownBubble: USER_BUBBLE, ownText: INK, otherBubble: "#FFFFFF", otherText: INK },
  background: { background: "#FFFFFF" },
  avatars: false,
  phone: { statusBg: "#FFFFFF", statusFg: INK, homeBg: "#FFFFFF" },
  threadPad: { phone: [16, 16], desktop: [24, 0] },
  desktop: { barBg: "#F3F3F3", column: 740, Rail: (props) => <Sidebar {...props} /> },
  Header,
  Bubble: (props) =>
    props.mine ? (
      <BubbleShell skin={chatgptSkin} ctx={props.ctx} item={props.item} mine paint={{ background: USER_BUBBLE, color: INK, radius: 22, timeColor: MUTED, showTime: false, padding: "10px 16px" }} />
    ) : props.item.kind === "text" ? (
      // the reply: plain text across the column, no bubble, no mark
      <div style={{ flex: 1, minWidth: 0, fontSize: props.ctx.device === "phone" ? 16 : 16.5, lineHeight: 1.55, color: INK }}>{props.item.text}</div>
    ) : (
      <BubbleShell skin={chatgptSkin} ctx={props.ctx} item={props.item} mine={false} paint={{ background: "#FFFFFF", color: INK, radius: 16, timeColor: MUTED, showTime: false, border: `1px solid ${LINE}` }} />
    ),
  Composer,
  Screen: { desktop: (props) => <ChatGptDesktop {...props} skin={chatgptSkin} /> },
  Typing: () => <Writing />,
  Tool: (props) => (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 30, fontSize: 14, color: MUTED }}>
      <PuzzlePieceIcon style={icon(16, MUTED)} />
      {props.item.name}
      <ChevronDownIcon style={icon(12, MUTED)} />
    </div>
  ),
  Divider: (props) => <div style={{ alignSelf: "center", fontSize: 12.5, color: MUTED, padding: "2px 0" }}>{props.text}</div>,
};
