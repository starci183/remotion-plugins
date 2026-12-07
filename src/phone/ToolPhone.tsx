import type { CSSProperties, ReactNode } from "react"
// A shop's tools on a phone, copied pixel for pixel from the approved landing reel: each screen (the chat, the mail, the bank's
// transaction, the books, the CRM record) comes up at its frame and slides in over the one before; a tool the phone was not on
// opens out of its icon on the home screen. Nobody taps the phone: it only shows what was done. A 390 x 848 screen for the
// reel PhoneFrame. Colours are CSS variables (`--phone-*`) with the light look as fallback; `dark` sets the dark look. Logos and
// pictures come through the provider asset resolver (setProviderAssetResolver); without one, the logos are the tools' names.
import React from "react"
import { Glyph as SiteReelGlyph } from "../core/glyph"
import { progress } from "../core/anim"
import { PHONE_FONT } from "../core/theme"
import { assetUrl } from "../providers/registry"

/** A tool the phone shows. */
export type ToolApp = "zalo" | "gmail" | "bank" | "crm" | "misa"

/** One screen of the phone: the tool, when it comes up, and (optionally) the node of a run that drives it. */
export interface ToolScreen {
    readonly app: ToolApp
    readonly at: number
    readonly node?: string
}

/** One line of a tool's screen: a message in or out, a mail's paragraph, a row of a list or of the books (its value in `note`), a picture file. */
export type ToolPhoneLine = { readonly side: "in" | "out"; readonly text: string; readonly note?: string; readonly image?: string }

/** The words of one screen (read by the tool's look: a chat, a mail, the bank, the books, the CRM). */
export type ToolPhoneWords = {
    readonly title: string
    readonly sub: string
    readonly time: string
    readonly tag: string
    readonly field: string
    readonly reply: string
    readonly forward: string
    readonly lines: ReadonlyArray<ToolPhoneLine>
    /** The CRM's stages, and the one the record moves into (it comes from the one before it). */
    readonly stages: ReadonlyArray<string>
    readonly stage: number
}

/** The dark look of the phone's tools, as CSS variables (`dark` sets them on the phone). */
export const TOOL_PHONE_DARK: Readonly<Record<string, string>> = {
    "--phone-zalo-head": "#1E1F22",
    "--phone-zalo-thread": "#0F1012",
    "--phone-zalo-edge": "#2B2D31",
    "--phone-zalo-bubble": "#232428",
    "--phone-zalo-own": "#12305A",
    "--phone-zalo-own-edge": "#1B4178",
    "--phone-zalo-ink": "#E8E9EB",
    "--phone-zalo-muted": "#9A9EA5",
    "--phone-zalo-bar": "#1A1B1E",
    "--phone-zalo-rule": "#2B2D31",
    "--phone-zalo-hint": "#7C8088",
    "--phone-zalo-tool": "#B9BDC4",
    "--phone-zalo-stamp": "#3A3C41",
    "--phone-mail-ground": "#1F1F1F",
    "--phone-mail-ink": "#E3E3E3",
    "--phone-mail-chip": "#5C6E9E",
    "--phone-mail-chip-ink": "#F2F2F2",
    "--phone-mail-card": "#141414",
    "--phone-mail-muted": "#A8A8A8",
    "--phone-mail-body": "#CFCFCF",
    "--phone-mail-strong": "#FFFFFF",
    "--phone-mail-button": "#C5CAE3",
    "--phone-mail-button-ink": "#1F1F1F",
    "--phone-crm-ink": "#E6E8EC",
    "--phone-crm-muted": "#98A2B3",
    "--phone-crm-faint": "#737B8A",
    "--phone-crm-rule": "#262A33",
    "--phone-crm-ground": "#0F1117",
    "--phone-crm-surface": "#171A21",
    "--phone-crm-soft": "#1E1B4B",
    "--phone-crm-soft-edge": "#3730A3",
    "--phone-crm-soft-ink": "#C7D2FE",
    "--phone-crm-track": "#2A2F3A",
}

/** The phone at a frame: the screens (their timing), the words of each, in the same order, and the dark look. */
export type ToolPhoneProps = { readonly frame: number; readonly screens: ReadonlyArray<ToolScreen>; readonly words: ReadonlyArray<ToolPhoneWords>; readonly dark?: boolean }

type Words = ToolPhoneWords

/** The tools' logo files (the film or site registers where they live with setProviderAssetResolver); the CRM is the reel's own. */
const LOGO: Readonly<Partial<Record<ToolScreen["app"], { readonly src: string; readonly name: string }>>> = {
    zalo: { src: "zalo.svg", name: "Zalo" },
    gmail: { src: "gmail.svg", name: "Gmail" },
    bank: { src: "vietinbank.png", name: "VietinBank" },
    misa: { src: "misa.png", name: "MISA" },
}

/** A tool's logo at a height, kept to its own shape. */
const Logo = (props: { readonly app: ToolScreen["app"]; readonly height: number }) => {
    const logo = LOGO[props.app]
    if (logo === undefined) return null
    const src = assetUrl(logo.src, "logo")
    return src === null ? <b style={{ height: props.height, lineHeight: `${String(props.height)}px`, fontSize: props.height * 0.72, fontWeight: 800, display: "block" }}>{logo.name}</b> : <img src={src} alt={logo.name} style={{ height: props.height, width: "auto", display: "block" }} />
}

/** The phone's apps on its home screen, in their places (a row of four, then the next row), with the icon each draws. */
const HOME: ReadonlyArray<{ readonly app: ToolScreen["app"]; readonly label: string; readonly ground: string; readonly src: string | null; readonly inset: number }> = [
    { app: "zalo", label: "Zalo", ground: "#0068FF", src: "zalo.svg", inset: 0 },
    { app: "gmail", label: "Gmail", ground: "#FFFFFF", src: "gmail.svg", inset: 13 },
    { app: "bank", label: "VietinBank", ground: "#FFFFFF", src: "vietinbank-mark.png", inset: 0 },
    { app: "misa", label: "MISA", ground: "#FFFFFF", src: "misa.png", inset: 6 },
    { app: "crm", label: "CRM", ground: "#4F46E5", src: null, inset: 0 },
]

/** Where an app's icon stands on the home screen (its centre, in the phone's pixels). */
const iconAt = (app: ToolScreen["app"]): { readonly x: number; readonly y: number } => {
    const index = Math.max(0, HOME.findIndex((entry) => entry.app === app))
    return { x: 59 + (index % 4) * 91, y: 150 + Math.floor(index / 4) * 104 }
}

/** An app's icon as the home screen draws it: its own logo on its ground, rounded the phone's way. */
const AppIcon = (props: { readonly app: ToolScreen["app"]; readonly size: number }) => {
    const entry = HOME.find((item) => item.app === props.app)
    if (entry === undefined) return null
    const inset = (entry.inset * props.size) / 62
    const src = entry.src === null ? null : assetUrl(entry.src, "logo")
    return (
        <span style={{ width: props.size, height: props.size, borderRadius: props.size * 0.225, background: entry.ground, display: "grid", placeItems: "center", overflow: "hidden", boxShadow: "0 2px 6px rgba(0,0,0,.18)", color: "#FFFFFF", flex: "none" }}>
            {entry.src === null ? (
                <SiteReelGlyph name="contacts" size={props.size * 0.5} weight={2} />
            ) : src === null ? (
                <span style={{ fontSize: (props.size * 1.5) / Math.max(4, entry.label.length + 1), fontWeight: 800, color: entry.ground === "#FFFFFF" ? "#111827" : "#FFFFFF" }}>{entry.label}</span>
            ) : (
                <img src={src} alt="" style={{ width: props.size - inset * 2, height: props.size - inset * 2, objectFit: "contain", display: "block" }} />
            )}
        </span>
    )
}

/**
 * The phone's home screen between two tools : the apps with their real icons and names; the next tool's
 * icon is pressed, and its app opens out of that icon (the screen's zoom is drawn by the phone).
 */
const Home = (props: { readonly frame: number; readonly at: number; readonly app: ToolScreen["app"] }) => {
    const f = props.frame
    const shown = progress(f, props.at - 20, props.at - 12) * (1 - progress(f, props.at + 8, props.at + 12))
    if (shown <= 0) return null
    const press = Math.sin(progress(f, props.at - 6, props.at + 2) * Math.PI)
    return (
        <div style={{ position: "absolute", inset: 0, zIndex: 4, opacity: shown, background: "linear-gradient(165deg, #23407A 0%, #121A33 55%, #3A1F4F 100%)" }}>
            {HOME.map((entry) => {
                const at = iconAt(entry.app)
                const isNext = entry.app === props.app
                return (
                    <span key={entry.app} style={{ position: "absolute", left: at.x - 40, top: at.y - 31, width: 80, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, transform: `scale(${String(isNext ? 1 - press * 0.12 : 1 - (1 - shown) * 0.1)})`, filter: isNext ? `brightness(${String(1 - press * 0.25)})` : "none" }}>
                        <AppIcon app={entry.app} size={62} />
                        <span style={{ fontSize: 12, color: "#FFFFFF", textShadow: "0 1px 2px rgba(0,0,0,.4)", whiteSpace: "nowrap" }}>{entry.label}</span>
                    </span>
                )
            })}
        </div>
    )
}

/** A line arriving: it rises and settles. */
const arrive = (frame: number, at: number): CSSProperties => {
    const t = progress(frame, at, at + 8)
    return { opacity: t, transform: `translateY(${String((1 - t) * 14)}px)` }
}

/**
 * The chat app's look, light and dark (the light colours measured on the reference screen): CSS variables of the phone (`[data-site-phone]` in globals.css),
 * so the phone follows the site's theme as the phone of a reader in dark mode would .
 */
const Z = { head: "var(--phone-zalo-head, linear-gradient(90deg, #277BFF 0%, #1A90FE 33%, #0DA5FB 66%, #00BBFA 100%))", thread: "var(--phone-zalo-thread, #E2E9F1)", edge: "var(--phone-zalo-edge, #A9DCEE)", own: "var(--phone-zalo-own, #E5F1FF)", ownEdge: "var(--phone-zalo-own-edge, #BBD8F5)", bubble: "var(--phone-zalo-bubble, #FFFFFF)", ink: "var(--phone-zalo-ink, #222222)", muted: "var(--phone-zalo-muted, #6E6E6E)", white: "#FFFFFF", bar: "var(--phone-zalo-bar, #FFFFFF)", rule: "var(--phone-zalo-rule, #CBCCD0)", hint: "var(--phone-zalo-hint, #A0A5AB)", tool: "var(--phone-zalo-tool, #4B5057)", stamp: "var(--phone-zalo-stamp, #B4B9BD)" } as const

/**
 * The chat app (reference: the hero's chat screen): the head with the contact's name and when they were last on, the grey-blue thread, the contact's white
 * bubbles and the shop's own blue ones (the shop's assistant answers in its name), each arriving at its beat, the composer under it. Nobody types: the assistant sends.
 */
const Chat = (props: { readonly frame: number; readonly at: number; readonly words: Words; readonly fresh: number }) => {
    const f = props.frame
    return (
        <div style={{ position: "absolute", inset: 0, background: Z.thread }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 102, height: 657, display: "flex", flexDirection: "column", justifyContent: "flex-end", gap: 8, padding: "0 14px 12px", boxSizing: "border-box", overflow: "hidden" }}>
                <span style={{ alignSelf: "center", height: 20, padding: "0 11px", borderRadius: 10, background: Z.stamp, color: Z.white, fontSize: 14, display: "flex", alignItems: "center" }}>{props.words.time}</span>
                {props.words.lines.map((line, index) => {
                    // the lines the screen before already showed stand still; the new ones arrive one by one
                    const at = index < props.fresh ? -1 : props.at + 8 + (index - props.fresh) * 26
                    if (f < at) return null
                    const own = line.side === "out"
                    return (
                        <div key={line.text} style={{ alignSelf: own ? "flex-end" : "flex-start", display: "flex", flexDirection: "column", alignItems: own ? "flex-end" : "flex-start", gap: 6, maxWidth: 290, ...(at < 0 ? {} : arrive(f, at)) }}>
                        {/* a photo the customer sent goes as its own picture over her words, as Zalo shows one  */}
                        {line.image === undefined || assetUrl(line.image, "image") === null ? null : <img src={assetUrl(line.image, "image") ?? ""} alt="" width={200} height={200} style={{ display: "block", width: 200, height: 200, borderRadius: 11, objectFit: "cover", border: `1px solid ${Z.edge}` }} />}
                        <div
                            style={{ background: own ? Z.own : Z.bubble, border: `1px solid ${own ? Z.ownEdge : Z.edge}`, borderRadius: 11, padding: "9px 11px 10px", fontSize: 17, lineHeight: "21.5px", color: Z.ink }}
                        >
                            {line.text}
                            {line.note === undefined ? null : <span style={{ display: "block", marginTop: 4, fontSize: 13, color: Z.muted }}>{line.note}</span>}
                        </div>
                        </div>
                    )
                })}
            </div>
            <div style={{ position: "absolute", left: 0, top: 0, width: 390, height: 102, background: Z.head, color: Z.white }}>
                <span style={{ position: "absolute", left: 22, top: 63 }}>
                    <SiteReelGlyph name="left" size={25} weight={1.9} />
                </span>
                <span style={{ position: "absolute", left: 64, top: 55, width: 200 }}>
                    <span style={{ display: "block", fontSize: 21, lineHeight: "25px", fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{props.words.title}</span>
                    <span style={{ display: "block", fontSize: 15, lineHeight: "19px", opacity: 0.85 }}>{props.words.sub}</span>
                </span>
                <span style={{ position: "absolute", left: 290, top: 63 }}>
                    <SiteReelGlyph name="search" size={25} weight={1.9} />
                </span>
                <span style={{ position: "absolute", left: 345, top: 63 }}>
                    <SiteReelGlyph name="list" size={25} weight={1.9} />
                </span>
            </div>
            <div style={{ position: "absolute", left: 0, top: 759, width: 390, height: 89, background: Z.bar, borderTop: `1px solid ${Z.rule}`, boxSizing: "border-box", color: Z.tool }}>
                <span style={{ position: "absolute", left: 15, top: 13 }}>
                    <SiteReelGlyph name="smile" size={27} weight={1.7} />
                </span>
                <span style={{ position: "absolute", left: 53, top: 12, fontSize: 22, lineHeight: "30px", color: Z.hint }}>{props.words.field}</span>
                <span style={{ position: "absolute", left: 293, top: 14 }}>
                    <SiteReelGlyph name="mic" size={25} weight={1.7} />
                </span>
            </div>
        </div>
    )
}

/** The mail app's look, light and dark (the dark one from the reference screens, 2026-12-07), as CSS variables of the phone like the chat's. */
const M = { ground: "var(--phone-mail-ground, #FFFFFF)", ink: "var(--phone-mail-ink, #1F1F1F)", chip: "var(--phone-mail-chip, #E1E3E1)", chipInk: "var(--phone-mail-chip-ink, #444746)", card: "var(--phone-mail-card, #F8FAFD)", muted: "var(--phone-mail-muted, #5F6368)", body: "var(--phone-mail-body, #3C4043)", strong: "var(--phone-mail-strong, #1F1F1F)", button: "var(--phone-mail-button, #D3E3FD)", buttonInk: "var(--phone-mail-button-ink, #041E49)" } as const

/** The mail app (reference screens, 2026-12-07): the back and its tools, the subject with its Inbox chip, the sender, the body, Reply and Forward. */
const Mail = (props: { readonly frame: number; readonly at: number; readonly words: Words }) => {
    const f = props.frame
    const ink = M.ink
    return (
        <div style={{ position: "absolute", inset: 0, background: M.ground, color: ink }}>
            <div style={{ position: "absolute", left: 18, right: 18, top: 62, display: "flex", alignItems: "center", gap: 26, color: ink }}>
                <SiteReelGlyph name="left" size={24} weight={1.8} />
                <span style={{ flex: 1 }} />
                <SiteReelGlyph name="box" size={22} weight={1.8} />
                <SiteReelGlyph name="mail" size={22} weight={1.8} />
                <SiteReelGlyph name="more" size={22} weight={1.8} />
            </div>
            <div style={{ position: "absolute", left: 18, right: 40, top: 112, fontSize: 24, lineHeight: "31px", ...arrive(f, props.at) }}>
                {props.words.title}
                <span style={{ marginLeft: 8, padding: "1px 6px", borderRadius: 4, background: M.chip, color: M.chipInk, fontSize: 13, verticalAlign: "middle" }}>{props.words.tag}</span>
            </div>
            <div style={{ position: "absolute", left: 10, right: 10, top: 196, bottom: 108, borderRadius: 18, background: M.card, padding: "18px 16px", boxSizing: "border-box", ...arrive(f, props.at + 6) }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <span style={{ width: 44, height: 44, borderRadius: 22, background: "#E11D48", color: "#FFFFFF", display: "grid", placeItems: "center", fontSize: 18, fontWeight: 600 }}>{props.words.sub.charAt(0)}</span>
                    <span style={{ flex: 1 }}>
                        <span style={{ display: "block", fontSize: 16, fontWeight: 500 }}>
                            {props.words.sub}
                            <span style={{ marginLeft: 8, fontSize: 13, color: M.muted, fontWeight: 400 }}>{props.words.time}</span>
                        </span>
                        <span style={{ fontSize: 14, color: M.muted }}>{props.words.field}</span>
                    </span>
                </div>
                <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 12, fontSize: 16, lineHeight: "23px" }}>
                    {props.words.lines.map((line, index) => (
                        <div key={line.text} style={{ ...(f >= props.at + 10 + index * 10 ? arrive(f, props.at + 10 + index * 10) : { opacity: 0 }), fontWeight: line.side === "out" ? 600 : 400, color: line.side === "out" ? M.strong : M.body }}>
                            {line.text}
                        </div>
                    ))}
                </div>
            </div>
            <div style={{ position: "absolute", left: 16, right: 16, bottom: 34, display: "flex", gap: 10 }}>
                {[props.words.reply, props.words.forward].map((label) => (
                    <span key={label} style={{ flex: 1, height: 48, borderRadius: 24, background: M.button, color: M.buttonInk, display: "grid", placeItems: "center", fontSize: 17 }}>
                        {label}
                    </span>
                ))}
            </div>
        </div>
    )
}

/** VietinBank's blues, its red and the money green of a credit . */
const BANK = { head: "linear-gradient(160deg, #063D87 0%, #0A56B0 55%, #1170D2 100%)", blue: "#005BAA", deep: "#0A4C9C", red: "#E2231A", ink: "#1B2430", muted: "#6B7684", green: "#16A05A", soft: "#E8F6EE", line: "#E6EBF1", ground: "#F2F5F9" } as const

/** The amount counting up to its figure, written the bank's way (2,000,000). */
const countTo = (text: string, t: number): string => {
    const digits = text.replace(/[^0-9]/g, "")
    if (digits === "" || t >= 1) return text
    const value = Math.round(Number(digits) * (1 - (1 - t) ** 3))
    return text.replace(/[0-9][0-9,.]*/, value.toLocaleString("en-US"))
}

/**
 * VietinBank iPay's transaction detail : the push of the credit drops in, then the blue head with its back
 * and title, the white card with the VietinBank wordmark, the green tick, the status, the amount counting up, the time, label and value rows, then share and send
 * again at the foot.
 */
const Bank = (props: { readonly frame: number; readonly at: number; readonly words: Words }) => {
    const f = props.frame
    const push = progress(f, props.at, props.at + 10) * (1 - progress(f, props.at + 40, props.at + 50))
    const card = progress(f, props.at + 30, props.at + 42)
    const tick = progress(f, props.at + 40, props.at + 50)
    const count = progress(f, props.at + 44, props.at + 70)
    const amount = props.words.lines.find((line) => line.side === "out")
    const rows = props.words.lines.slice(1).filter((line) => line !== amount)
    return (
        <div style={{ position: "absolute", inset: 0, background: BANK.ground, color: BANK.ink }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 210, background: BANK.head }} />
            <div style={{ position: "absolute", left: 16, right: 16, top: 60, height: 40, display: "flex", alignItems: "center", justifyContent: "space-between", color: "#FFFFFF" }}>
                <SiteReelGlyph name="back" size={24} weight={2} />
                <span style={{ fontSize: 18, fontWeight: 600 }}>{props.words.time}</span>
                <SiteReelGlyph name="home" size={22} weight={1.8} />
            </div>
            <div style={{ position: "absolute", left: 16, right: 16, top: 118, borderRadius: 18, background: "#FFFFFF", boxShadow: "0 18px 40px -24px rgba(6,61,135,.55)", padding: "18px 20px 8px", boxSizing: "border-box", opacity: card, transform: `translateY(${String((1 - card) * 24)}px)` }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <Logo app="bank" height={30} />
                    <span style={{ fontSize: 12.5, color: BANK.muted }}>{props.words.field}</span>
                </div>
                <div style={{ marginTop: 18, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 56, height: 56, borderRadius: 999, background: BANK.soft, color: BANK.green, display: "grid", placeItems: "center", transform: `scale(${String(0.6 + tick * 0.4)})`, opacity: tick }}>
                        <SiteReelGlyph name="check" size={30} weight={2.6} />
                    </span>
                    <span style={{ fontSize: 15, fontWeight: 600, color: BANK.green, opacity: tick }}>{props.words.tag}</span>
                    <span style={{ fontSize: 30, fontWeight: 700, color: BANK.green, letterSpacing: -0.5, fontVariantNumeric: "tabular-nums" }}>{amount === undefined ? "" : countTo(amount.text, count)}</span>
                </div>
                <div style={{ margin: "16px 0 4px", borderTop: `1px dashed ${BANK.line}` }} />
                {rows.map((line, index) => (
                    <div key={line.text} style={{ display: "flex", justifyContent: "space-between", gap: 14, padding: "11px 0", borderTop: index === 0 ? "none" : `1px solid ${BANK.line}`, fontSize: 14.5, lineHeight: "20px", ...arrive(f, props.at + 50 + index * 5) }}>
                        <span style={{ color: BANK.muted, flex: "none" }}>{line.note ?? ""}</span>
                        <span style={{ textAlign: "right", fontWeight: 500 }}>{line.text}</span>
                    </div>
                ))}
            </div>
            <div style={{ position: "absolute", left: 16, right: 16, bottom: 44, display: "flex", gap: 12, opacity: card }}>
                {[props.words.reply, props.words.forward].map((label, index) => (
                    <span key={label} style={{ flex: 1, height: 50, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15.5, fontWeight: 600, background: index === 0 ? "#FFFFFF" : BANK.deep, color: index === 0 ? BANK.deep : "#FFFFFF", border: `1.5px solid ${BANK.deep}` }}>
                        <SiteReelGlyph name={index === 0 ? "share" : "arrow"} size={18} weight={2} />
                        {label}
                    </span>
                ))}
            </div>
            {push > 0 ? (
                <div style={{ position: "absolute", left: 10, right: 10, top: 52, borderRadius: 22, background: "rgba(245,247,250,.97)", boxShadow: "0 18px 40px -16px rgba(17,24,39,.45)", padding: "12px 14px", display: "flex", gap: 11, opacity: push, transform: `translateY(${String((1 - push) * -60)}px)`, zIndex: 2 }}>
                    <AppIcon app="bank" size={38} />
                    <span style={{ fontSize: 14, lineHeight: "19px", minWidth: 0 }}>
                        <b style={{ display: "block", fontWeight: 600 }}>{props.words.title}</b>
                        {props.words.lines[0]?.text ?? ""}
                    </span>
                </div>
            ) : null}
        </div>
    )
}

/** The accounting app's green (the store screens of its phone app, 2026-12-07). */
const BOOKS = { head: "linear-gradient(180deg, #37B27C 0%, #5CC69A 100%)", ink: "#1F2D27", muted: "#6B7A73", blue: "#2F7BEA", rule: "#ECF1EE" } as const

/**
 * The accounting app on the phone (the store screens of its phone app): the green head with the company and its picker, the card of the money (the total, then each
 * account and the books' figures), the newest entry lit at the top, the tabs under it. Its figures move as the entry lands.
 */
const Books = (props: { readonly frame: number; readonly at: number; readonly words: Words }) => {
    const f = props.frame
    const lit = progress(f, props.at + 14, props.at + 26)
    return (
        <div style={{ position: "absolute", inset: 0, background: "#F3F6F4", color: BOOKS.ink }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 170, background: BOOKS.head }} />
            <div style={{ position: "absolute", left: 20, top: 62, color: "#FFFFFF", fontSize: 18, fontWeight: 600, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ padding: "5px 7px", borderRadius: 8, background: "#FFFFFF" }}>
                    <Logo app="misa" height={18} />
                </span>
                {props.words.title}
            </div>
            <div style={{ position: "absolute", left: 14, right: 14, top: 110, borderRadius: 16, background: "#FFFFFF", boxShadow: "0 12px 30px -20px rgba(17,24,39,.4)", padding: "14px 16px", boxSizing: "border-box" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: BOOKS.muted }}>
                    <span>{props.words.tag}</span>
                    <span>{props.words.time}</span>
                </div>
                {props.words.lines.map((line, index) => {
                    const moved = line.side === "out" && lit > 0.5
                    return (
                        <div key={line.text} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderTop: index === 0 ? "none" : `1px solid ${BOOKS.rule}`, fontSize: index === 0 ? 16 : 15, fontWeight: index === 0 ? 600 : 400, paddingLeft: index === 0 ? 0 : 14 }}>
                            <span>{line.text}</span>
                            <span style={{ color: moved ? BOOKS.blue : BOOKS.ink, fontWeight: moved || index === 0 ? 600 : 400 }}>{line.note ?? ""}</span>
                        </div>
                    )
                })}
            </div>
            <div style={{ position: "absolute", left: 14, right: 14, top: 520, borderRadius: 14, background: "#FFFFFF", padding: "12px 14px", border: `1.5px solid ${lit > 0 ? "#37B27C" : "transparent"}`, ...arrive(f, props.at + 14) }}>
                <div style={{ fontSize: 13, color: "#37B27C", fontWeight: 600 }}>{props.words.sub}</div>
                <div style={{ marginTop: 4, fontSize: 16, fontWeight: 500 }}>{props.words.field}</div>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 84, background: "#FFFFFF", borderTop: `1px solid ${BOOKS.rule}`, display: "flex", justifyContent: "space-around", alignItems: "center", color: BOOKS.muted, fontSize: 12 }}>
                {[props.words.reply, props.words.forward].map((label, index) => (
                    <span key={label} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4, color: index === 0 ? "#37B27C" : BOOKS.muted }}>
                        <SiteReelGlyph name={index === 0 ? "overview" : "chart"} size={22} weight={1.8} />
                        {label}
                    </span>
                ))}
            </div>
        </div>
    )
}

/** The CRM's look: a calm white app with one indigo for its stages and the new entries (after the deal pages of the well-known phone CRMs: a progress bar of stages, the activity under it). */
const CRM = { ink: "var(--phone-crm-ink, #101828)", muted: "var(--phone-crm-muted, #667085)", faint: "var(--phone-crm-faint, #98A2B3)", rule: "var(--phone-crm-rule, #EAECF0)", ground: "var(--phone-crm-ground, #F7F8FA)", surface: "var(--phone-crm-surface, #FFFFFF)", brand: "#4F46E5", soft: "var(--phone-crm-soft, #EEF2FF)", softEdge: "var(--phone-crm-soft-edge, #C7D2FE)", softInk: "var(--phone-crm-soft-ink, #3730A3)", track: "var(--phone-crm-track, #E4E7EC)" } as const

/**
 * The shop's CRM on its record page : the head with the record's name, value and owner, the
 * stages as one bar of segments (the one the record moves into fills as the screen comes up, its name changing beside "Giai đoạn"), the tabs, then the activity,
 * newest first, where the new entry lands. The first line is the record; the others its activity (`out` is what was just done).
 */
const Crm = (props: { readonly frame: number; readonly at: number; readonly words: Words }) => {
    const f = props.frame
    const { words } = props
    const record = words.lines[0]
    const activity = words.lines.slice(1).toReversed()
    const stages = words.stages
    const move = progress(f, props.at + 18, props.at + 30)
    const current = move >= 1 ? words.stage : Math.max(0, words.stage - 1)
    const initial = (words.sub.trim()[0] ?? "").toLocaleUpperCase("vi")
    return (
        <div style={{ position: "absolute", inset: 0, background: CRM.ground, color: CRM.ink }}>
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 104, background: CRM.surface, borderBottom: `1px solid ${CRM.rule}` }}>
                <div style={{ position: "absolute", left: 16, right: 16, top: 60, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <SiteReelGlyph name="back" size={22} weight={2} />
                    <span style={{ fontSize: 17, fontWeight: 600 }}>{words.title}</span>
                    <SiteReelGlyph name="more" size={22} weight={2} />
                </div>
            </div>
            <div style={{ position: "absolute", left: 14, right: 14, top: 118, borderRadius: 16, background: CRM.surface, border: `1px solid ${CRM.rule}`, padding: 16 }}>
                <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <span style={{ width: 46, height: 46, borderRadius: 999, background: CRM.soft, color: CRM.softInk, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19, fontWeight: 600 }}>{initial}</span>
                    <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 18, fontWeight: 650, letterSpacing: -0.2 }}>{record?.text ?? ""}</div>
                        <div style={{ fontSize: 13.5, color: CRM.muted, marginTop: 2 }}>{words.sub}</div>
                    </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 14 }}>
                    <span style={{ fontSize: 24, fontWeight: 700, letterSpacing: -0.4 }}>{record?.note ?? ""}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 10px", borderRadius: 999, background: CRM.ground, border: `1px solid ${CRM.rule}`, fontSize: 12.5, color: CRM.muted }}>
                        <span style={{ width: 18, height: 18, borderRadius: 999, background: CRM.brand, color: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700 }}>N</span>
                        {words.tag}
                    </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 16, fontSize: 13 }}>
                    <span style={{ color: CRM.muted }}>{words.time}</span>
                    <span style={{ color: CRM.brand, fontWeight: 600 }}>{stages[current] ?? ""}</span>
                </div>
                <div style={{ display: "flex", gap: 4, marginTop: 8 }}>
                    {stages.map((stage, index) => {
                        const fill = index < words.stage || (index === words.stage && true) ? (index === words.stage ? move : 1) : 0
                        return (
                            <div key={stage} style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ position: "relative", height: 8, borderRadius: 999, background: CRM.track, overflow: "hidden" }}>
                                    <i style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${String(fill * 100)}%`, background: CRM.brand, borderRadius: 999 }} />
                                </div>
                                <div style={{ marginTop: 6, fontSize: 10.5, color: index === current ? CRM.softInk : CRM.faint, fontWeight: index === current ? 600 : 400, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{stage}</div>
                            </div>
                        )
                    })}
                </div>
            </div>
            <div style={{ position: "absolute", left: 14, right: 14, top: 352, display: "flex", gap: 22, borderBottom: `1px solid ${CRM.rule}`, fontSize: 14 }}>
                {[words.field, words.reply, words.forward].filter((tab) => tab !== "").map((tab, index) => (
                    <span key={tab} style={{ paddingBottom: 10, fontWeight: index === 0 ? 600 : 400, color: index === 0 ? CRM.ink : CRM.muted, borderBottom: index === 0 ? `2px solid ${CRM.ink}` : "2px solid transparent" }}>
                        {tab}
                    </span>
                ))}
            </div>
            <div style={{ position: "absolute", left: 14, right: 14, top: 396, display: "flex", flexDirection: "column", gap: 10 }}>
                {activity.map((line) => {
                    const isOut = line.side === "out"
                    const look = isOut ? arrive(f, props.at + 30) : {}
                    return (
                        <div key={line.text} style={{ display: "flex", gap: 10, padding: "11px 12px", borderRadius: 12, background: isOut ? CRM.soft : CRM.surface, border: `1px solid ${isOut ? CRM.softEdge : CRM.rule}`, ...look }}>
                            <span style={{ width: 26, height: 26, flex: "none", borderRadius: 999, background: isOut ? CRM.brand : CRM.ground, color: isOut ? "#FFFFFF" : CRM.muted, display: "flex", alignItems: "center", justifyContent: "center" }}>
                                <SiteReelGlyph name={isOut ? "check" : "chat"} size={14} weight={2.2} />
                            </span>
                            <div style={{ minWidth: 0 }}>
                                <div style={{ fontSize: 13.5, lineHeight: 1.35, color: isOut ? CRM.softInk : CRM.ink, fontWeight: isOut ? 600 : 400 }}>{line.text}</div>
                                <div style={{ fontSize: 12, color: CRM.faint, marginTop: 3 }}>{line.note ?? ""}</div>
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

/** The screen of one tool. */
const Screen = (props: { readonly frame: number; readonly screen: ToolScreen; readonly words: Words; readonly fresh: number }): ReactNode => {
    const { app, at } = props.screen
    if (app === "zalo") return <Chat frame={props.frame} at={at} words={props.words} fresh={props.fresh} />
    if (app === "gmail") return <Mail frame={props.frame} at={at} words={props.words} />
    if (app === "bank") return <Bank frame={props.frame} at={at} words={props.words} />
    if (app === "misa") return <Books frame={props.frame} at={at} words={props.words} />
    return <Crm frame={props.frame} at={at} words={props.words} />
}

/**
 * Whether the status bar is drawn in black: over a tool whose top is light (the mail app and the CRM in the light theme). The chat's, the bank's and the books'
 * heads are coloured and the home screen is dark, so the bar stays white over them, and over every tool in the dark theme.
 */
export const isStatusInkDark = (screens: ReadonlyArray<ToolScreen>, frame: number, isDark: boolean): boolean => {
    if (isDark) return false
    if (screens.some((screen, at) => at > 0 && screens[at - 1]?.app !== screen.app && frame >= screen.at - 14 && frame < screen.at + 6)) return false
    const app = screens[screens.findLastIndex((screen) => frame >= screen.at)]?.app
    return app === "gmail" || app === "crm"
}

/** The phone: the tools' screens as they come up, and the home screen between two tools. */
export const ToolPhone = (props: ToolPhoneProps) => {
    const f = props.frame
    const shown = props.screens.findLastIndex((screen) => f >= screen.at)
    return (
        <div style={{ display: "contents" }}>
            <div data-site-phone="" style={{ position: "absolute", inset: 0, fontFamily: PHONE_FONT, background: Z.thread, ...(props.dark === true ? TOOL_PHONE_DARK : {}) }}>
                {props.screens.map((screen, index) => {
                    if (index < shown - 1 || index > shown) return null
                    const words = props.words[index]
                    if (words === undefined) return null
                    const slide = index === 0 ? 1 : progress(f, screen.at, screen.at + 12)
                    // a tool the phone was not on opens out of its icon on the home screen; the same tool goes on in place
                    const isNewApp = index > 0 && props.screens[index - 1]?.app !== screen.app
                    const icon = iconAt(screen.app)
                    const open = 1 - (1 - slide) ** 3
                    // the chat lines a screen shares with the last screen of the same chat (its first lines alike) are no news
                    const before = props.words.slice(0, index).findLast((other, at) => props.screens[at]?.app === screen.app && other.title === words.title)
                    const fresh = before === undefined ? 0 : words.lines.findIndex((line, at) => before.lines[at]?.text !== line.text) === -1 ? words.lines.length : words.lines.findIndex((line, at) => before.lines[at]?.text !== line.text)
                    return (
                        <div key={`${screen.app}-${String(screen.at)}`} style={{ position: "absolute", inset: 0, zIndex: isNewApp && f < screen.at + 14 ? 5 : 1, ...(isNewApp ? { transformOrigin: `${String(icon.x)}px ${String(icon.y)}px`, transform: `scale(${String(0.16 + open * 0.84)})`, borderRadius: (1 - open) * 60, overflow: "hidden", opacity: Math.min(1, open * 3) } : { transform: `translateX(${String((1 - slide) * 390)}px)` }) }}>
                            <Screen frame={f} screen={screen} words={words} fresh={fresh} />
                        </div>
                    )
                })}
                {props.screens.map((screen, index) => (index > 0 && props.screens[index - 1]?.app !== screen.app ? <Home key={`home-${String(screen.at)}`} frame={f} at={screen.at} app={screen.app} /> : null))}
            </div>
        </div>
    )
}
