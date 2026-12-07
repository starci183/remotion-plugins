// ChatGPT's desktop window, copied pixel for pixel from the approved landing reel (the assistant-ui rebuild of ChatGPT): the thin
// rail and the model picker, the owner's dark bubbles on the right, the round tool chips, the plain answers, the round box to ask
// in and the line under it. Words and beats come in as props; the window stands on the stage at `stage`.
import React from "react"
import { rise } from "../core/anim"
import type { ChatTalkLine, WindowStage } from "./ClaudeWindow"

/** ChatGPT's own words: the model picker, share, the box's hint, the note under it, and the talk. */
export type ChatGptWords = { readonly model: string; readonly share: string; readonly ask: string; readonly note: string; readonly talk: ReadonlyArray<ChatTalkLine> }

/** ChatGPT's window at a frame: its words, when each line of the talk lands, and where it stands (the landing's place by default). */
export type ChatGptWindowProps = { readonly frame: number; readonly words: ChatGptWords; readonly at: readonly number[]; readonly stage?: WindowStage }

/** ChatGPT's app in its own pixels (as the assistant-ui rebuild of ChatGPT draws it), and where its window stands on the stage. */
const VIEW = { width: 1240, height: 855 } as const
export const CHATGPT_VIEW = VIEW
export const WINDOW_STAGE: WindowStage = { x: 100, y: 30, width: 1000, height: 690 }

/** ChatGPT's own colours: the ink, the muted line, the hairline, the rail. */
const INK = "#0d0d0d"
const MUTED = "#5d5d5d"
const LINE = "#e5e5e5"
const FONT = 'ui-sans-serif, system-ui, "Segoe UI", sans-serif'

/** A line icon as ChatGPT draws it (stroke 1.75 on a 24 grid). */
const Icon = (props: { readonly d: string; readonly size?: number }) => (
    <svg width={props.size ?? 20} height={props.size ?? 20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={props.d} />
    </svg>
)

/** The paths of the icons used. */
const P = {
    panel: "M5.5 4.5h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM9 4.5v15",
    plus: "M12 5v14M5 12h14",
    down: "m6 9 6 6 6-6",
    tool: "M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6Z",
    mic: "M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3ZM5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3",
    send: "M12 19V5M5 12l7-7 7 7",
    share: "M12 15V4M8 8l4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5",
} as const

/** ChatGPT's window: the rail, the model picker and share, the talk (the owner's dark bubbles, the tool chips, the answers), the box and the note. */
export const ChatGptWindow = (props: ChatGptWindowProps) => {
    const f = props.frame
    const copy = props.words
    const STAGE = props.stage ?? WINDOW_STAGE
    const scale = STAGE.width / VIEW.width
    return (
        <div style={{ display: "contents" }}>
            <div style={{ position: "absolute", left: STAGE.x, top: STAGE.y, width: STAGE.width, height: STAGE.height, borderRadius: 12, overflow: "hidden", background: "#FFFFFF", boxShadow: "0 40px 90px -30px rgba(17,24,39,.45), 0 0 0 1px rgba(17,24,39,.08)" }}>
                <div style={{ position: "absolute", left: 0, top: 0, width: VIEW.width, height: VIEW.height, transform: `scale(${String(scale)})`, transformOrigin: "0 0", display: "flex", fontFamily: FONT, fontSize: 16, color: INK, textAlign: "left" }}>
                    <div style={{ width: 48, flex: "none", background: "#f9f9f9", borderRight: `1px solid ${LINE}`, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, paddingTop: 12, color: MUTED }}>
                        <span style={{ width: 32, height: 32, display: "grid", placeItems: "center" }}>
                            <Icon d={P.panel} />
                        </span>
                        <span style={{ width: 32, height: 32, display: "grid", placeItems: "center", borderRadius: 8 }}>
                            <Icon d={P.plus} />
                        </span>
                    </div>
                    <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", padding: "0 16px" }}>
                        <div style={{ height: 52, flex: "none", display: "flex", alignItems: "center", gap: 6 }}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 4, height: 36, padding: "0 10px", borderRadius: 8, fontSize: 18 }}>
                                {copy.model}
                                <span style={{ color: MUTED, display: "flex" }}>
                                    <Icon d={P.down} size={16} />
                                </span>
                            </span>
                            <span style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 6, height: 36, padding: "0 12px", borderRadius: 999, border: `1px solid ${LINE}`, fontSize: 14 }}>
                                <Icon d={P.share} size={16} />
                                {copy.share}
                            </span>
                        </div>
                        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", overflow: "hidden" }}>
                            <div style={{ width: 768, margin: "0 auto" }}>
                                {copy.talk.map((line, index) => {
                                    const at = props.at[index] ?? 0
                                    if (f < at) return null
                                    const look = rise(f, at, 10, 10)
                                    if (line.from === "owner")
                                        return (
                                            <div key={line.text} style={{ ...look, display: "flex", justifyContent: "flex-end", padding: "8px 0" }}>
                                                <div style={{ maxWidth: "70%", borderRadius: 22, background: INK, padding: "10px 16px", lineHeight: "24px", color: "#FFFFFF" }}>{line.text}</div>
                                            </div>
                                        )
                                    if (line.from === "tool")
                                        return (
                                            <div key={line.text} style={{ ...look, padding: "4px 0" }}>
                                                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, height: 32, padding: "0 12px", border: `1px solid ${LINE}`, borderRadius: 999, fontSize: 14, color: MUTED }}>
                                                    <Icon d={P.tool} size={16} />
                                                    {line.text}
                                                </span>
                                            </div>
                                        )
                                    return (
                                        <div key={line.text} style={{ ...look, padding: "8px 0", lineHeight: "28px" }}>
                                            {line.text}
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                        <div style={{ width: 768, margin: "0 auto", padding: "8px 0 10px", display: "flex", flexDirection: "column", gap: 8 }}>
                            <div style={{ display: "flex", alignItems: "center", borderRadius: 28, border: `1px solid ${LINE}`, background: "#FFFFFF", padding: 8, boxShadow: "0 4px 12px rgba(0,0,0,.04)" }}>
                                <span style={{ width: 36, height: 36, borderRadius: 18, display: "grid", placeItems: "center", color: MUTED }}>
                                    <Icon d={P.plus} />
                                </span>
                                <span style={{ flex: 1, padding: "6px 8px 6px 4px", color: "#8e8e8e" }}>{copy.ask}</span>
                                <span style={{ width: 36, height: 36, borderRadius: 18, display: "grid", placeItems: "center", color: MUTED }}>
                                    <Icon d={P.mic} />
                                </span>
                                <span style={{ width: 36, height: 36, borderRadius: 18, background: INK, color: "#FFFFFF", display: "grid", placeItems: "center" }}>
                                    <Icon d={P.send} size={18} />
                                </span>
                            </div>
                            <p style={{ margin: 0, textAlign: "center", fontSize: 12, color: MUTED }}>{copy.note}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
