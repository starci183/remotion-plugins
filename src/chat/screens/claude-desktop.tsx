// Claude's desktop app, copied pixel for pixel from the approved landing reel: the 237 px sidebar on #FAFAFA (the window's icons,
// six places, the pinned talks with this one lit, the owner at the foot), the head with the talk's title, the user's grey bubble
// with its time and actions, the tool lines with a chevron, the plain answers, the box to answer in and the model under it.
// Words that are not messages come from the script's `ui` (defaults below); the recents are the desktop rail's rows.
import React, { type CSSProperties, type ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import { pulse } from "../../core/anim";
import { cardThemeOf, initialsOf, srcOf, VideoStill } from "../parts";
import { isMessage, personOf, type ShownItem } from "../script";
import type { ScreenProps, Skin } from "../skin";

/** Claude's own colours and type. */
export const CLAUDE = { ink: "#141414", muted: "#8A8A88", tool: "#5E5F5A", font: '"Segoe UI", system-ui, -apple-system, sans-serif' } as const;

/** The app's words when the script gives none. `nav` is six labels joined by "|", `recents` by "|". */
export const CLAUDE_UI = {
  nav: "Tạo mới|Tìm kiếm|Dự án|Artifacts|Plugin|Khác",
  beta: "Beta",
  pinned: "Đã ghim",
  recents: "Viết bài Facebook Tết|Tính giá hộp quà 20 cái|Mẫu thiệp cảm ơn khách",
  plan: "Pro",
  ask: "Trả lời Claude",
  model: "Opus 5.5",
  effort: "Trung bình",
} as const;

const Icon = (props: { readonly d: string; readonly size?: number; readonly width?: number; readonly color?: string }) => (
  <svg width={props.size ?? 19} height={props.size ?? 19} viewBox="0 0 24 24" fill="none" stroke={props.color ?? "currentColor"} strokeWidth={props.width ?? 1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={props.d} />
  </svg>
);

const P = {
  menu: "M4 7h16M4 12h16M4 17h16",
  panel: "M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM9 4.5v15",
  back: "m15 6-6 6 6 6",
  next: "m9 6 6 6-6 6",
  plus: "M12 5v14M5 12h14",
  search: "M11 4.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13ZM20 20l-4.2-4.2",
  projects: "M5 8h14v11H5zM8 5h8",
  artifacts: "M6 4h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM10 20h8a2 2 0 0 0 2-2V8",
  plugin: "M14 4 20 10l-4 4-6-6 4-4ZM10 14l-6 6",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  down: "m6 9 6 6 6-6",
  share: "M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5",
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  retry: "M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5",
  edit: "m15 5 4 4L9 19H5v-4L15 5Z",
  copy: "M10 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2",
  mic: "M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3ZM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3",
} as const;

/** A row of the sidebar (35 high, 16 type). */
const ROW: CSSProperties = { display: "flex", alignItems: "center", gap: 13, height: 35, padding: "0 10px", borderRadius: 10, fontSize: 16, color: CLAUDE.ink, whiteSpace: "nowrap", overflow: "hidden" };

const Sidebar = (props: { readonly ui: Record<string, string>; readonly title: string; readonly recents: ReadonlyArray<string>; readonly owner: string }) => {
  const icons = [P.plus, P.search, P.projects, P.artifacts, P.plugin, P.more];
  return (
    <div style={{ width: 237, flex: "none", background: "#FAFAFA", borderRight: "1px solid #EAEAEA", display: "flex", flexDirection: "column" }}>
      <div style={{ height: 45, flex: "none", display: "flex", alignItems: "center", gap: 16, padding: "0 14px", color: CLAUDE.ink }}>
        <Icon d={P.menu} />
        <Icon d={P.panel} />
        <Icon d={P.back} size={17} width={1.6} />
        <span style={{ color: "#B9B9B9", display: "flex" }}>
          <Icon d={P.next} size={17} width={1.6} />
        </span>
      </div>
      <div style={{ padding: "4px 8px", display: "flex", flexDirection: "column" }}>
        {(props.ui.nav ?? "").split("|").map((label, index) => (
          <div key={label} style={ROW}>
            <Icon d={icons[index] ?? P.more} />
            <span>{label}</span>
            {index === 2 ? <span style={{ fontSize: 12.5, color: "#6B6B68", background: "#EFEFEF", borderRadius: 7, padding: "1px 8px" }}>{props.ui.beta}</span> : null}
          </div>
        ))}
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13.5, color: "#62635E", padding: "22px 10px 8px" }}>
          {props.ui.pinned}
          <Icon d={P.down} size={13} width={1.8} />
        </div>
        <div style={{ ...ROW, background: "#E1E1E1" }}>
          {props.title}
          <span style={{ marginLeft: "auto", display: "flex" }}>
            <Icon d={P.more} size={18} width={2} />
          </span>
        </div>
        {props.recents.map((title) => (
          <div key={title} style={ROW}>
            {title}
          </div>
        ))}
      </div>
      <span style={{ flex: 1 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 10, height: 52, padding: "0 16px" }}>
        <span style={{ width: 22, height: 22, borderRadius: 11, background: "#CB457D", color: "#FFFFFF", fontSize: 12, fontWeight: 600, display: "grid", placeItems: "center" }}>{initialsOf(props.owner).slice(-1)}</span>
        <span style={{ fontSize: 16 }}>
          {props.owner}
          <span style={{ color: "#6B6B68" }}> · {props.ui.plan}</span>
        </span>
        <span style={{ marginLeft: "auto", display: "flex" }}>
          <Icon d={P.down} size={16} width={1.6} />
        </span>
      </div>
    </div>
  );
};

/** The user's message: the grey bubble on the right, its time and its actions under it. */
const Owner = (props: { readonly children: ReactNode; readonly time?: string; readonly plain: boolean }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, margin: "14px 0 8px" }}>
    {props.plain ? props.children : <div style={{ maxWidth: "78%", background: "#F3F3F3", borderRadius: 16, padding: "11px 16px", fontSize: 16, lineHeight: "22px", color: CLAUDE.ink }}>{props.children}</div>}
    <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 13.5, color: CLAUDE.muted }}>
      {props.time ?? ""}
      <span style={{ color: CLAUDE.tool, display: "inline-flex", gap: 12 }}>
        {[P.retry, P.edit, P.copy].map((d) => (
          <Icon key={d} d={d} size={15} width={1.6} />
        ))}
      </span>
    </div>
  </div>
);

const look = (shown: ShownItem) => ({ opacity: shown.enter, transform: `translateY(${(1 - shown.enter) * 10}px)` });

const Line = (props: { readonly skin: Skin; readonly p: ScreenProps; readonly shown: ShownItem; readonly frame: number }) => {
  const { ctx } = props.p;
  const item = props.shown.item;
  const mine = "from" in item && item.from === ctx.script.me;
  const style = look(props.shown);
  if (item.kind === "tool")
    return (
      <div style={{ ...style, display: "flex", alignItems: "center", gap: 6, margin: "10px 0", fontSize: 16, color: CLAUDE.tool }}>
        {item.name}
        <Icon d={P.next} size={14} width={1.8} />
      </div>
    );
  if (item.kind === "divider" || item.kind === "system")
    return <div style={{ ...style, margin: "10px 0", textAlign: "center", fontSize: 13.5, color: CLAUDE.muted }}>{item.text}</div>;
  if (item.kind === "typing")
    return (
      <div style={{ ...style, display: "flex", gap: 5, margin: "14px 0" }}>
        {[0, 1, 2].map((dot) => (
          <i key={dot} style={{ width: 7, height: 7, borderRadius: 4, background: CLAUDE.muted, opacity: pulse(props.frame + dot * 5) }} />
        ))}
      </div>
    );
  if (!isMessage(item)) return null;
  let body: ReactNode;
  if (item.kind === "text") body = item.text;
  else if (item.kind === "image") body = <img src={srcOf(item.file)} style={{ display: "block", width: 320, borderRadius: 12 }} />;
  else if (item.kind === "video") body = <VideoStill src={item.file} frame={item.stillFrame ?? 60} width={180} radius={12} duration={item.duration} />;
  else body = <div style={{ width: item.width ?? 520, border: "1px solid #E5E5E5", borderRadius: 12, overflow: "hidden" }}>{typeof item.card === "function" ? item.card(cardThemeOf(props.skin, ctx)) : item.card}</div>;
  if (mine)
    return (
      <div style={style}>
        <Owner time={item.time} plain={item.kind !== "text"}>
          {body}
        </Owner>
      </div>
    );
  return <div style={{ ...style, margin: "10px 0", fontSize: 16, lineHeight: "22px", color: CLAUDE.ink }}>{body}</div>;
};

/** Claude on the desktop: sidebar, head, the talk in its 720 column, the box and the model. */
export const ClaudeDesktop = (props: ScreenProps & { readonly skin: Skin }) => {
  const frame = useCurrentFrame();
  const { ctx } = props;
  const ui: Record<string, string> = { ...CLAUDE_UI, ...ctx.script.ui };
  const others = props.rows.filter((row) => !row.active).map((row) => row.name);
  const recents = others.length > 0 ? others : (ui.recents ?? "").split("|").filter((title) => title !== "");
  const owner = ui.owner ?? personOf(ctx.script, ctx.script.me).name;
  return (
    <div style={{ flex: 1, minHeight: 0, display: "flex", fontFamily: CLAUDE.font, color: CLAUDE.ink, textAlign: "left", background: "#FFFFFF" }}>
      <Sidebar ui={ui} title={ctx.title} recents={recents} owner={owner} />
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <div style={{ height: 45, flex: "none", display: "flex", alignItems: "center", gap: 16, padding: "0 18px", borderBottom: "1px solid #E5E5E5" }}>
          <span style={{ fontSize: 16, display: "inline-flex", alignItems: "center", gap: 10 }}>
            {ctx.title}
            <Icon d={P.down} size={15} width={1.7} />
          </span>
          <span style={{ marginLeft: "auto", display: "inline-flex", gap: 22 }}>
            <Icon d={P.share} />
            <Icon d={P.list} width={1.6} />
          </span>
        </div>
        <div style={{ flex: 1, minHeight: 0, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
          <div style={{ width: 720, margin: "0 auto" }}>
            {props.items.map((shown) => (
              <Line key={shown.index} skin={props.skin} p={props} shown={shown} frame={frame} />
            ))}
          </div>
        </div>
        <div style={{ padding: "12px 0 6px" }}>
          <div style={{ width: 736, margin: "0 auto" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, height: 47, padding: "0 16px 0 18px", border: "1px solid #DDDDDD", borderRadius: 16, background: "#FFFFFF", boxShadow: "0 2px 8px rgba(0,0,0,.04)" }}>
              <Icon d={P.plus} size={20} />
              <span style={{ fontSize: 16, color: CLAUDE.muted }}>{ui.ask}</span>
              <span style={{ marginLeft: "auto", display: "flex" }}>
                <Icon d={P.mic} size={20} />
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 20, height: 40, paddingRight: 20, fontSize: 16 }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                {ui.model}
                <span style={{ color: "#646560", marginLeft: 6 }}>{ui.effort}</span>
                <Icon d={P.down} size={14} width={1.7} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
