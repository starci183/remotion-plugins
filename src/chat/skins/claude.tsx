// The desktop is the approved landing screen (screens/claude-desktop.tsx); the phone, which the landing does not
// draw, keeps the look below.
// Claude look: the warm #FAF9F5 page, one centered 720px column on desktop,
// the user's message as a right-aligned #F0EEE6 bubble, the reply as plain serif text led by the spark (the only mark
// drawn; it already stands in claude-chat.tsx), tool calls as collapsed grey rows, and the rounded white composer with the
// orange send. Desktop: the collapsed icon rail and a top bar with the conversation title. No wordmark, no model name,
// and the composer's hint never names the assistant.
import { useCurrentFrame } from "remotion";
import { ArrowUpIcon, Bars3Icon, ChatBubbleLeftRightIcon, ChevronDownIcon, FolderIcon, PencilSquareIcon, PlusIcon, PuzzlePieceIcon, Squares2X2Icon, ViewColumnsIcon } from "@heroicons/react/24/outline";
import { APP_FONT as FONT } from "../../core/theme";

/** The assistant's mark: a plain four-point spark in the warm accent (not the vendor's logo). */
const ClaudeMark = (props: { readonly size?: number }) => {
  const size = props.size ?? 24;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block" }}>
      <path d="M12 2.5c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5 4.6-.6 6.9-2.9 7.5-7.5z" fill="#D97757" transform="translate(0 2)" />
    </svg>
  );
};
import { BubbleShell, icon, initialsOf } from "../parts";
import type { Skin, SkinCtx } from "../skin";
import { ClaudeDesktop } from "../screens/claude-desktop";

const SERIF = "'Source Serif 4', Georgia, serif";
const PAGE = "#FAF9F5";
const INK = "#29261B";
const MUTE = "#73726C";
const LINE = "#E5E1D6";
const ORANGE = "#C96442";

/** The top bar: on the phone a menu, the title in the middle and a new-chat pen; on desktop the spark and the title. */
const Header = (props: { readonly ctx: SkinCtx }) =>
  props.ctx.device === "phone" ? (
    <div style={{ height: 52, flexShrink: 0, display: "flex", alignItems: "center", gap: 10, padding: "0 16px", background: PAGE }}>
      <Bars3Icon style={icon(24, INK)} strokeWidth={1.8} />
      <div style={{ flex: 1, minWidth: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, fontSize: 15, fontWeight: 500, color: INK }}>
        <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{props.ctx.title}</span>
        <ChevronDownIcon style={icon(13, MUTE)} />
      </div>
      <PencilSquareIcon style={icon(22, INK)} strokeWidth={1.8} />
    </div>
  ) : (
    <div style={{ height: 56, flexShrink: 0, display: "flex", alignItems: "center", gap: 10, padding: "0 22px", background: PAGE, fontSize: 15 }}>
      <ClaudeMark size={20} />
      <span style={{ fontWeight: 500, color: INK }}>{props.ctx.title}</span>
      <ChevronDownIcon style={icon(14, MUTE)} />
    </div>
  );

/** The composer: a rounded white box with the hint, a plus on the left and the orange send on the right. */
const Composer = (props: { readonly ctx: SkinCtx }) => {
  const phone = props.ctx.device === "phone";
  return (
    <div style={{ background: PAGE, padding: phone ? "6px 12px 8px" : "10px 0 22px", flexShrink: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          width: phone ? "100%" : 740,
          height: phone ? 96 : 112,
          boxSizing: "border-box",
          background: "#FFFFFF",
          border: `1px solid ${LINE}`,
          borderRadius: 20,
          boxShadow: "0 4px 18px rgba(41,38,27,.06)",
          padding: "14px 16px",
          position: "relative",
        }}
      >
        <div style={{ fontSize: 15.5, color: "#9A978C", fontFamily: FONT }}>Trả lời…</div>
        <div style={{ position: "absolute", left: 14, right: 14, bottom: 12, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ width: 32, height: 32, borderRadius: 8, border: `1px solid ${LINE}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <PlusIcon style={icon(18, MUTE)} />
          </span>
          <span style={{ width: 32, height: 32, borderRadius: 16, background: "#E8C9BC", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <ArrowUpIcon style={icon(16, "#FFFFFF")} strokeWidth={2.6} />
          </span>
        </div>
      </div>
    </div>
  );
};

/** The spark slot that leads a reply: the mark on the first of a run, an empty slot after. */
const SparkSlot = (props: { readonly show: boolean; readonly turn?: number }) => (
  <span style={{ width: 20, flexShrink: 0, marginTop: 3, display: "block", transform: props.turn === undefined ? undefined : `rotate(${props.turn}deg)` }}>{props.show ? <ClaudeMark size={20} /> : null}</span>
);

/** The thinking spark: the mark turning slowly while the reply is being written. */
const Thinking = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <SparkSlot show turn={(frame * 4) % 360} />
    </div>
  );
};

export const claudeSkin: Skin = {
  id: "claude",
  font: FONT,
  colors: { accent: ORANGE, ink: INK, muted: MUTE, line: LINE, ownBubble: "#F0EEE6", ownText: INK, otherBubble: "#FFFFFF", otherText: INK },
  background: { background: PAGE },
  avatars: false,
  phone: { statusBg: PAGE, statusFg: INK, homeBg: PAGE },
  threadPad: { phone: [16, 16], desktop: [24, 0] },
  desktop: {
    barBg: "#EFEDE6",
    column: 720,
    Rail: (props) => (
      <div style={{ width: 56, height: "100%", borderRight: "1px solid #ECE8DC", background: "#F5F4EE", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 16, gap: 18, position: "relative", boxSizing: "border-box" }}>
        <ViewColumnsIcon style={icon(20, MUTE)} />
        <span style={{ width: 30, height: 30, borderRadius: 15, background: ORANGE, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <PlusIcon style={icon(18, "#FFFFFF")} strokeWidth={2.4} />
        </span>
        <ChatBubbleLeftRightIcon style={icon(20, MUTE)} />
        <FolderIcon style={icon(20, MUTE)} />
        <Squares2X2Icon style={icon(20, MUTE)} />
        <span style={{ position: "absolute", bottom: 18, width: 30, height: 30, borderRadius: 15, background: "#E8E4D8", color: INK, fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT }}>
          {initialsOf(props.ctx.script.people[props.ctx.script.me]?.name ?? "").slice(0, 1)}
        </span>
      </div>
    ),
  },
  Header,
  Bubble: (props) => {
    // the user's side: the warm bubble, no time (the app shows none)
    if (props.mine) {
      return (
        <BubbleShell
          skin={claudeSkin}
          ctx={props.ctx}
          item={props.item}
          mine
          paint={{ background: "#F0EEE6", color: INK, radius: 16, timeColor: MUTE, showTime: false, padding: "12px 16px", fontSize: 15.5 }}
        />
      );
    }
    // the reply: plain serif text led by the spark; media and cards sit in the column beside the same slot
    const body =
      props.item.kind === "text" ? (
        <div style={{ fontFamily: SERIF, fontSize: props.ctx.device === "phone" ? 16 : 16.5, lineHeight: 1.5, color: INK }}>{props.item.text}</div>
      ) : (
        <BubbleShell skin={claudeSkin} ctx={props.ctx} item={props.item} mine={false} paint={{ background: "#FFFFFF", color: INK, radius: 14, timeColor: MUTE, showTime: false, border: `1px solid ${LINE}` }} />
      );
    return (
      <div style={{ flex: 1, minWidth: 0, display: "flex", gap: 12 }}>
        <SparkSlot show={props.first} />
        <div style={{ flex: 1, minWidth: 0 }}>{body}</div>
      </div>
    );
  },
  Composer,
  Screen: { desktop: (props) => <ClaudeDesktop {...props} skin={claudeSkin} /> },
  Typing: () => <Thinking />,
  Tool: (props) => (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 9, height: 32, padding: "0 12px", border: `1px solid ${LINE}`, borderRadius: 8, fontSize: 14, color: MUTE, background: "#FFFFFF", fontFamily: FONT, marginLeft: 32 }}>
      <PuzzlePieceIcon style={icon(16, MUTE)} />
      {props.item.name}
      <ChevronDownIcon style={{ ...icon(13, MUTE), marginLeft: 6 }} />
    </div>
  ),
  Divider: (props) => <div style={{ alignSelf: "center", fontSize: 12.5, color: MUTE, padding: "2px 0" }}>{props.text}</div>,
};
