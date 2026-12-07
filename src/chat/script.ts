// The chat script: one conversation written once, then drawn by any skin (skins/*) on a phone or a desktop
// window. A script names its people, whose point of view it is (`me`: their bubbles sit on the right), and its items in
// order. Item i shows from step i + 1; a scene drives `step` from its frame (see `stepAt`), so step may be fractional: the
// part after the integer is the newest item's entrance (0 = not yet, 1 = settled).
import type { ReactNode } from "react";

/** One person in the chat. `avatar` is a URL or a file under the film's public/ ("brand/mark.png"); without one, initials are drawn. */
export interface ChatPerson {
  readonly name: string;
  readonly avatar?: string;
  /** The initials' background when there is no avatar (a soft colour picked from the name by default). */
  readonly color?: string;
}

/** What a card item's render function receives: the skin's colours, so a card can match the app it sits in. */
export interface CardTheme {
  readonly accent: string;
  readonly ink: string;
  readonly muted: string;
  readonly line: string;
  readonly font: string;
}

/** Fields every message item shares: who sent it, its clock time, and the apps it shows in (all when left out). */
interface MessageBase {
  readonly from: string;
  readonly time?: string;
  /** Only these skins draw the item (e.g. a tool row only in "claude"); others skip it but keep the step count. */
  readonly onlyIn?: ReadonlyArray<string>;
}

/** Every kind of item a script can hold. */
export type ChatItem =
  | (MessageBase & { readonly kind: "text"; readonly text: string })
  | (MessageBase & { readonly kind: "image"; readonly file: string; readonly ratio?: "1:1" | "4:5" | "9:16" | "16:9" })
  | (MessageBase & { readonly kind: "video"; readonly file: string; readonly duration: string; readonly stillFrame?: number })
  | (MessageBase & { readonly kind: "card"; readonly card: ReactNode | ((theme: CardTheme) => ReactNode); readonly width?: number })
  | { readonly kind: "typing"; readonly from: string; readonly onlyIn?: ReadonlyArray<string> }
  | { readonly kind: "divider"; readonly text: string; readonly onlyIn?: ReadonlyArray<string> }
  | { readonly kind: "tool"; readonly from: string; readonly name: string; readonly onlyIn?: ReadonlyArray<string> }
  | { readonly kind: "system"; readonly text: string; readonly onlyIn?: ReadonlyArray<string> };

/** The items that are bubbles from someone (text, image, video, card). */
export type MessageItem = Extract<ChatItem, { readonly kind: "text" | "image" | "video" | "card" }>;

/** A whole conversation. */
export interface ChatScript {
  /** The app's own words that are not messages (the composer hint, the model picker, the sidebar), by key; each skin has defaults. */
  readonly ui?: Readonly<Record<string, string>>;
  readonly people: Readonly<Record<string, ChatPerson>>;
  /** Whose phone or window this is; their messages are on the right. */
  readonly me: string;
  /** The conversation's name in the header; the first person who is not `me` by default. */
  readonly title?: string;
  /** The phone's clock before any timed item shows. */
  readonly startClock?: string;
  readonly items: ReadonlyArray<ChatItem>;
}

/** One other conversation for a desktop rail (the open one is added by ChatScreen itself). */
export interface ConversationRow {
  readonly name: string;
  readonly preview: string;
  readonly time: string;
  readonly unread?: number;
  readonly avatar?: string;
}

export const isMessage = (item: ChatItem): item is MessageItem =>
  item.kind === "text" || item.kind === "image" || item.kind === "video" || item.kind === "card";

/** The step at which every item has shown. */
export const finalStepOf = (script: ChatScript): number => script.items.length;

/**
 * A fractional step from a frame and the frame each item lands at (beats[i] = item i). Each item eases in over `ramp`
 * frames, so `Math.floor` of the result counts the settled items and the fraction is the newest one's entrance.
 */
export const stepAt = (frame: number, beats: ReadonlyArray<number>, ramp = 8): number =>
  beats.reduce((sum, at) => sum + Math.max(0, Math.min(1, (frame - at) / ramp)), 0);

/** How far item `index` has entered at `step` (0 hidden, 1 settled). */
export const entranceOf = (step: number, index: number): number => Math.max(0, Math.min(1, step - index));

/** One item on screen, with its index in the script and its entrance. */
export interface ShownItem {
  readonly item: ChatItem;
  readonly index: number;
  readonly enter: number;
}

/**
 * The items on screen at a step for one app: every item that has started entering, except a typing item once a later
 * item has started (its message landed, the dots are gone) and items whose `onlyIn` leaves this app out.
 */
export const itemsAt = (script: ChatScript, step: number, app: string): ReadonlyArray<ShownItem> => {
  const started = script.items.map((item, index) => ({ item, index, enter: entranceOf(step, index) })).filter((shown) => shown.enter > 0);
  const newest = started.length - 1;
  return started.filter(
    (shown) => (shown.item.kind !== "typing" || shown.index === newest) && (shown.item.onlyIn === undefined || shown.item.onlyIn.includes(app)),
  );
};

/** The person behind an id; an unknown id reads as its own name so a typo still shows. */
export const personOf = (script: ChatScript, id: string): ChatPerson => script.people[id] ?? { name: id };

/** The other side of the chat: the first person who is not `me`. */
export const peerOf = (script: ChatScript): ChatPerson => {
  const id = Object.keys(script.people).find((key) => key !== script.me);
  return id === undefined ? { name: script.title ?? "" } : personOf(script, id);
};

/** The conversation's title: the script's own, else the peer's name. */
export const titleOf = (script: ChatScript): string => script.title ?? peerOf(script).name;

/** The clock at a step: the newest shown item's time, else the script's start. */
export const clockAt = (script: ChatScript, step: number, app: string): string => {
  const timed = itemsAt(script, step, app)
    .map((shown) => shown.item)
    .filter(isMessage)
    .filter((item) => item.time !== undefined);
  return timed[timed.length - 1]?.time ?? script.startClock ?? "9:41";
};

/** A short preview of the newest shown message, for the desktop rail's open row. */
export const previewAt = (script: ChatScript, step: number, app: string): string => {
  const messages = itemsAt(script, step, app).map((shown) => shown.item).filter(isMessage);
  const last = messages[messages.length - 1];
  if (last === undefined) return "";
  const who = last.from === script.me ? "Bạn: " : "";
  switch (last.kind) {
    case "text":
      return who + last.text;
    case "image":
      return `${who}[Hình ảnh]`;
    case "video":
      return `${who}[Video]`;
    case "card":
      return `${who}[Thẻ]`;
  }
};
