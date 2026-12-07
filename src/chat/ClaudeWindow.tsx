import type { CSSProperties } from "react"
// Claude's desktop window, copied pixel for pixel from the approved landing reel: its own sidebar and head, the owner's grey
// bubble with its time and actions, the "used a tool" lines, the plain answers, the box to answer in and the model under it.
// Words and beats come in as props; the window stands on the stage at `stage`.
import React from "react"
import { rise } from "../core/anim"

/** One line of a talk: the owner's own (`"owner"`), a line that a tool was used (`"tool"`), anything else the assistant's. */
export type ChatTalkLine = { readonly from: string; readonly text: string; readonly time?: string }

/** Where a window stands on the stage and how big it is drawn (the app keeps its own pixels inside, scaled). */
export type WindowStage = { readonly x: number; readonly y: number; readonly width: number; readonly height: number }

/** Claude's own words: the sidebar (six places, the pinned talk's title, three recents, the owner, the plan), the box's hint, the model, and the talk. */
export type ClaudeWords = {
    readonly nav: ReadonlyArray<string>
    readonly beta: string
    readonly pinned: string
    readonly title: string
    readonly recents: ReadonlyArray<string>
    readonly owner: string
    readonly initial: string
    readonly plan: string
    readonly ask: string
    readonly model: string
    readonly effort: string
    readonly talk: ReadonlyArray<ChatTalkLine>
}

/** Claude's window at a frame: its words, when each line of the talk lands, and where it stands (the landing's place by default). */
export type ClaudeWindowProps = { readonly frame: number; readonly words: ClaudeWords; readonly at: readonly number[]; readonly stage?: WindowStage }

/** Claude's desktop app in its own pixels, and where its window stands on the stage. */
const VIEW = { width: 1240, height: 855 } as const
export const CLAUDE_VIEW = VIEW
const DEFAULT_STAGE: WindowStage = { x: 100, y: 30, width: 1000, height: 690 }

/** Claude's own colours: the ink, the muted line, the tool line, the sidebar, the user's bubble. */
const INK = "#141414"
const MUTED = "#8A8A88"
const TOOL = "#5E5F5A"
const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif'

/** A line icon as Claude draws it (stroke 1.5 on a 24 grid). */
const Icon = (props: { readonly d: string; readonly size?: number; readonly width?: number; readonly color?: string }) => (
    <svg width={props.size ?? 19} height={props.size ?? 19} viewBox="0 0 24 24" fill="none" stroke={props.color ?? "currentColor"} strokeWidth={props.width ?? 1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={props.d} />
    </svg>
)

/** The paths of the icons used. */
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
} as const

/** A row of the sidebar (35 high, 16 type). */
const ROW: CSSProperties = { display: "flex", alignItems: "center", gap: 13, height: 35, padding: "0 10px", borderRadius: 10, fontSize: 16, color: INK, whiteSpace: "nowrap", overflow: "hidden" }

/** The sidebar (237 wide on #FAFAFA): the window's icons, the six places, the pinned talks (this one lit), the owner at the foot. */
const Sidebar = (props: { readonly copy: ClaudeWords }) => {
    const icons = [P.plus, P.search, P.projects, P.artifacts, P.plugin, P.more]
    return (
        <div style={{ width: 237, flex: "none", background: "#FAFAFA", borderRight: "1px solid #EAEAEA", display: "flex", flexDirection: "column" }}>
            <div style={{ height: 45, flex: "none", display: "flex", alignItems: "center", gap: 16, padding: "0 14px", color: INK }}>
                <Icon d={P.menu} />
                <Icon d={P.panel} />
                <Icon d={P.back} size={17} width={1.6} />
                <span style={{ color: "#B9B9B9", display: "flex" }}>
                    <Icon d={P.next} size={17} width={1.6} />
                </span>
            </div>
            <div style={{ padding: "4px 8px", display: "flex", flexDirection: "column" }}>
                {props.copy.nav.map((label, index) => (
                    <div key={label} style={ROW}>
                        <Icon d={icons[index] ?? P.more} />
                        <span>{label}</span>
                        {index === 2 ? <span style={{ fontSize: 12.5, color: "#6B6B68", background: "#EFEFEF", borderRadius: 7, padding: "1px 8px" }}>{props.copy.beta}</span> : null}
                    </div>
                ))}
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13.5, color: "#62635E", padding: "22px 10px 8px" }}>
                    {props.copy.pinned}
                    <Icon d={P.down} size={13} width={1.8} />
                </div>
                <div style={{ ...ROW, background: "#E1E1E1" }}>
                    {props.copy.title}
                    <span style={{ marginLeft: "auto", display: "flex" }}>
                        <Icon d={P.more} size={18} width={2} />
                    </span>
                </div>
                {props.copy.recents.map((title) => (
                    <div key={title} style={ROW}>
                        {title}
                    </div>
                ))}
            </div>
            <span style={{ flex: 1 }} />
            <div style={{ display: "flex", alignItems: "center", gap: 10, height: 52, padding: "0 16px" }}>
                <span style={{ width: 22, height: 22, borderRadius: 11, background: "#CB457D", color: "#FFFFFF", fontSize: 12, fontWeight: 600, display: "grid", placeItems: "center" }}>{props.copy.initial}</span>
                <span style={{ fontSize: 16 }}>
                    {props.copy.owner}
                    <span style={{ color: "#6B6B68" }}> · {props.copy.plan}</span>
                </span>
                <span style={{ marginLeft: "auto", display: "flex" }}>
                    <Icon d={P.down} size={16} width={1.6} />
                </span>
            </div>
        </div>
    )
}

/** The owner's message: the grey bubble on the right, its time and its four actions under it. */
const Owner = (props: { readonly text: string; readonly time: string }) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 6, margin: "14px 0 8px" }}>
        <div style={{ maxWidth: "78%", background: "#F3F3F3", borderRadius: 16, padding: "11px 16px", fontSize: 16, lineHeight: "22px", color: INK }}>{props.text}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 13.5, color: MUTED }}>
            {props.time}
            <span style={{ color: TOOL, display: "inline-flex", gap: 12 }}>
                {[P.retry, P.edit, P.copy].map((d) => (
                    <Icon key={d} d={d} size={15} width={1.6} />
                ))}
            </span>
        </div>
    </div>
)

/** Claude's window: the sidebar, the head, the talk (the owner's bubbles, the tool lines, the answers), the box and the model. */
export const ClaudeWindow = (props: ClaudeWindowProps) => {
    const f = props.frame
    const copy = props.words
    const STAGE = props.stage ?? DEFAULT_STAGE
    const scale = STAGE.width / VIEW.width
    return (
        <div style={{ display: "contents" }}>
            <div style={{ position: "absolute", left: STAGE.x, top: STAGE.y, width: STAGE.width, height: STAGE.height, borderRadius: 12, overflow: "hidden", background: "#FFFFFF", boxShadow: "0 40px 90px -30px rgba(17,24,39,.45), 0 0 0 1px rgba(17,24,39,.08)" }}>
                <div style={{ position: "absolute", left: 0, top: 0, width: VIEW.width, height: VIEW.height, transform: `scale(${String(scale)})`, transformOrigin: "0 0", display: "flex", fontFamily: FONT, color: INK, textAlign: "left" }}>
                    <Sidebar copy={copy} />
                    <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
                        <div style={{ height: 45, flex: "none", display: "flex", alignItems: "center", gap: 16, padding: "0 18px", borderBottom: "1px solid #E5E5E5" }}>
                            <span style={{ fontSize: 16, display: "inline-flex", alignItems: "center", gap: 10 }}>
                                {copy.title}
                                <Icon d={P.down} size={15} width={1.7} />
                            </span>
                            <span style={{ marginLeft: "auto", display: "inline-flex", gap: 22 }}>
                                <Icon d={P.share} />
                                <Icon d={P.list} width={1.6} />
                            </span>
                        </div>
                        <div style={{ flex: 1, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                            <div style={{ width: 720, margin: "0 auto" }}>
                                {copy.talk.map((line, index) => {
                                    const at = props.at[index] ?? 0
                                    if (f < at) return null
                                    const look = rise(f, at, 10, 10)
                                    if (line.from === "owner")
                                        return (
                                            <div key={line.text} style={look}>
                                                <Owner text={line.text} time={line.time ?? ""} />
                                            </div>
                                        )
                                    if (line.from === "tool")
                                        return (
                                            <div key={line.text} style={{ ...look, display: "flex", alignItems: "center", gap: 6, margin: "10px 0", fontSize: 16, color: TOOL }}>
                                                {line.text}
                                                <Icon d={P.next} size={14} width={1.8} />
                                            </div>
                                        )
                                    return (
                                        <p key={line.text} style={{ ...look, margin: "10px 0", fontSize: 16, lineHeight: "22px", color: INK }}>
                                            {line.text}
                                        </p>
                                    )
                                })}
                            </div>
                        </div>
                        <div style={{ padding: "12px 0 6px" }}>
                            <div style={{ width: 736, margin: "0 auto" }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 16, height: 47, padding: "0 16px 0 18px", border: "1px solid #DDDDDD", borderRadius: 16, background: "#FFFFFF", boxShadow: "0 2px 8px rgba(0,0,0,.04)" }}>
                                    <Icon d={P.plus} size={20} />
                                    <span style={{ fontSize: 16, color: MUTED }}>{copy.ask}</span>
                                    <span style={{ marginLeft: "auto", display: "flex" }}>
                                        <Icon d={P.mic} size={20} />
                                    </span>
                                </div>
                                <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 20, height: 40, paddingRight: 20, fontSize: 16 }}>
                                    <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                                        {copy.model}
                                        <span style={{ color: "#646560", marginLeft: 6 }}>{copy.effort}</span>
                                        <Icon d={P.down} size={14} width={1.7} />
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
