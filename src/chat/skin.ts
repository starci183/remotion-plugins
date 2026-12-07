// What a chat skin is: one messaging app's look as a plugin. A skin gives its colours and four parts (Header, Bubble,
// Composer, the thread background) plus how it sits on a desktop window (its rail, an optional centered column).
// ChatScreen owns the layout (rows, avatars, scrolling, entrances); the skin only paints. Optional parts (Typing, Divider,
// Tool, System) fall back to the shared ones in parts.tsx, tinted by the skin's colours.
import type { CSSProperties, ReactNode } from "react";
import type { ChatItem, ChatPerson, ChatScript, ConversationRow, MessageItem, ShownItem } from "./script";

/** The two devices a chat can be drawn on. */
export type ChatDevice = "phone" | "desktop";

/** Everything a skin part may need to know about where it is drawn. */
export interface SkinCtx {
  readonly device: ChatDevice;
  readonly script: ChatScript;
  /** The other side (header avatar and name). */
  readonly peer: ChatPerson;
  readonly title: string;
  /** The accent in force: ChatScreen's `accent` prop, else the skin's own. */
  readonly accent: string;
  /** The current step (fractional), for parts that animate with the chat. */
  readonly step: number;
}

/** A skin's colours. Bubble backgrounds are CSS backgrounds (a gradient is fine). */
export interface SkinColors {
  readonly accent: string;
  readonly ink: string;
  readonly muted: string;
  readonly line: string;
  readonly ownBubble: string;
  readonly ownText: string;
  readonly otherBubble: string;
  readonly otherText: string;
}

export interface BubbleProps {
  readonly ctx: SkinCtx;
  readonly item: MessageItem;
  readonly mine: boolean;
  readonly person: ChatPerson;
  /** First and last of a run of items from the same sender (for tails, names and avatars). */
  readonly first: boolean;
  readonly last: boolean;
}

export interface RailProps {
  readonly ctx: SkinCtx;
  /** The open conversation first, then the script's other rows. */
  readonly rows: ReadonlyArray<ConversationRow & { readonly active: boolean }>;
}

/** What a whole-screen skin draws from: the context, the items on screen (with their entrance) and the desktop rail's rows. */
export interface ScreenProps {
  readonly ctx: SkinCtx;
  readonly items: ReadonlyArray<ShownItem>;
  readonly rows: ReadonlyArray<ConversationRow & { readonly active: boolean }>;
  /** The status bar's clock at this step. */
  readonly clock: string;
}

export interface Skin {
  /** The registry key ("zalo"); also what `onlyIn` on an item matches. */
  readonly id: string;
  /** The font stack of every part. */
  readonly font: string;
  readonly colors: SkinColors;
  /** The thread's background (colour, gradient or pattern). */
  readonly background: CSSProperties;
  /** Draw the other person's avatar beside their bubbles. */
  readonly avatars: boolean;
  /** Phone: the status bar's background and foreground, and the home strip's background. */
  readonly phone: { readonly statusBg: string; readonly statusFg: string; readonly homeBg: string };
  /** Desktop: the window bar, an optional rail, and an optional centered column width for the thread. */
  readonly desktop: {
    readonly barBg: string;
    readonly windowTitle?: string;
    readonly Rail?: (props: RailProps) => ReactNode;
    readonly column?: number;
  };
  /** The thread's inner padding per device ([vertical, horizontal]). */
  readonly threadPad?: { readonly phone: readonly [number, number]; readonly desktop: readonly [number, number] };
  readonly Header: (props: { readonly ctx: SkinCtx }) => ReactNode;
  readonly Bubble: (props: BubbleProps) => ReactNode;
  readonly Composer: (props: { readonly ctx: SkinCtx }) => ReactNode;
  readonly Typing?: (props: { readonly ctx: SkinCtx; readonly person: ChatPerson }) => ReactNode;
  readonly Divider?: (props: { readonly ctx: SkinCtx; readonly text: string }) => ReactNode;
  readonly Tool?: (props: { readonly ctx: SkinCtx; readonly item: Extract<ChatItem, { readonly kind: "tool" }> }) => ReactNode;
  readonly System?: (props: { readonly ctx: SkinCtx; readonly text: string }) => ReactNode;
  /**
   * The app drawn whole for a device, copied pixel for pixel from a reference (the phone: a 390x844 screen that draws its own
   * status bar; the desktop: the window's body under its bar). When set it replaces Header / thread / Composer / Rail there.
   */
  readonly Screen?: Partial<Record<ChatDevice, (props: ScreenProps) => ReactNode>>;
}
