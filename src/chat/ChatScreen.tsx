// One chat, drawn by any skin on a phone or a desktop window:
//   <ChatScreen app="zalo" device="phone" script={tuVan} step={stepAt(frame, [20, 70, 104])} />
// ChatScreen owns the layout every app shares: the device frame, header / thread / composer stacked, rows on the left or
// the right by sender, the other side's avatar on the last of their run, the newest-anchored thread (content sits on the
// composer, older items leave through the top), and each item's short entrance (fade, rise, settle) from the step's fraction.
// The skin (skins/*, looked up in registry.ts) paints the parts.
import type { CSSProperties, ReactNode } from "react";
import { DesktopWindow, PhoneFrame } from "./devices";
import { Avatar, DefaultDivider, DefaultSystem, DefaultTool, DefaultTyping } from "./parts";
import { skinOf, type AppId } from "./registry";
import { clockAt, isMessage, itemsAt, peerOf, personOf, previewAt, titleOf, type ChatScript, type ConversationRow, type ShownItem } from "./script";
import type { ChatDevice, Skin, SkinCtx } from "./skin";

export interface ChatScreenProps {
  readonly app: AppId;
  readonly device: ChatDevice;
  readonly script: ChatScript;
  /** Items 0..step-1 show; a fraction is the newest item's entrance (see stepAt in script.ts). */
  readonly step: number;
  /** Overrides the skin's accent (a brand colour). */
  readonly accent?: string;
  /** Other conversations for the desktop rail, below the open one. */
  readonly conversations?: ReadonlyArray<ConversationRow>;
  /** Uniform scale of the device. */
  readonly scale?: number;
  /** On the phone, the reel's thin iPhone (6 px bezel, titanium edge) instead of the thick one. Skins that draw their whole screen always use it. */
  readonly thin?: boolean;
  readonly style?: CSSProperties;
}

/** The sender of an item that has one (messages, typing, tool rows). */
const senderOf = (item: ShownItem["item"]): string | undefined => ("from" in item ? item.from : undefined);

/** The other side's avatar size beside their bubbles. */
const AVATAR = { phone: 28, desktop: 32 } as const;

/** One item of the thread in its row, with its entrance. */
const ThreadItem = (props: { readonly skin: Skin; readonly ctx: SkinCtx; readonly shown: ShownItem; readonly prevFrom?: string; readonly nextFrom?: string }) => {
  const { skin, ctx, shown } = props;
  const item = shown.item;
  const from = senderOf(item);
  const mine = from !== undefined && from === ctx.script.me;
  const enter = shown.enter;
  const motion: CSSProperties = {
    opacity: enter,
    transform: `translateY(${(1 - enter) * 12}px) scale(${0.96 + 0.04 * enter})`,
    transformOrigin: mine ? "100% 100%" : "0 100%",
  };
  // rows that are not from anyone: centered
  if (item.kind === "divider" || item.kind === "system") {
    const body = item.kind === "divider" ? (skin.Divider ?? ((p) => <DefaultDivider skin={skin} text={p.text} />))({ ctx, text: item.text }) : (skin.System ?? ((p) => <DefaultSystem skin={skin} text={p.text} />))({ ctx, text: item.text });
    return <div style={{ ...motion, display: "flex", flexDirection: "column", alignItems: "center" }}>{body}</div>;
  }
  if (item.kind === "tool") {
    const body = (skin.Tool ?? ((p) => <DefaultTool skin={skin} name={p.item.name} />))({ ctx, item });
    return <div style={{ ...motion, display: "flex", justifyContent: mine ? "flex-end" : "flex-start", paddingLeft: skin.avatars && !mine ? AVATAR[ctx.device] + 8 : 0 }}>{body}</div>;
  }
  const person = personOf(ctx.script, item.from);
  const first = props.prevFrom !== item.from;
  const last = props.nextFrom !== item.from;
  let body: ReactNode;
  if (item.kind === "typing") {
    body = (skin.Typing ?? (() => <DefaultTyping skin={skin} />))({ ctx, person });
  } else if (isMessage(item)) {
    body = skin.Bubble({ ctx, item, mine, person, first, last });
  }
  const size = AVATAR[ctx.device];
  return (
    <div style={{ ...motion, display: "flex", justifyContent: mine ? "flex-end" : "flex-start", alignItems: "flex-end", gap: 8 }}>
      {skin.avatars && !mine ? last ? <Avatar person={person} size={size} /> : <div style={{ width: size, flexShrink: 0 }} /> : null}
      {body}
    </div>
  );
};

/** The thread: bottom-anchored, so the newest item sits on the composer and older ones leave through the top. */
const Thread = (props: { readonly skin: Skin; readonly ctx: SkinCtx; readonly items: ReadonlyArray<ShownItem> }) => {
  const { skin, ctx, items } = props;
  const pad = skin.threadPad?.[ctx.device] ?? (ctx.device === "phone" ? [14, 12] : [18, 24]);
  const column = ctx.device === "desktop" ? skin.desktop.column : undefined;
  return (
    <div style={{ flex: 1, minHeight: 0, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end", ...skin.background }}>
      <div style={{ display: "flex", flexDirection: "column", padding: `${pad[0]}px ${pad[1]}px`, width: column, maxWidth: "100%", alignSelf: column === undefined ? "stretch" : "center", boxSizing: "border-box" }}>
        {items.map((shown, index) => {
          const prev = items[index - 1];
          const next = items[index + 1];
          const from = senderOf(shown.item);
          const prevFrom = prev === undefined ? undefined : senderOf(prev.item);
          // a run from one sender sits tight; a new sender or a centered row gets air
          const gap = index === 0 ? 0 : from !== undefined && from === prevFrom ? 4 : 12;
          return (
            <div key={shown.index} style={{ marginTop: gap, display: "flex", flexDirection: "column" }}>
              <ThreadItem skin={skin} ctx={ctx} shown={shown} prevFrom={prevFrom} nextFrom={next === undefined ? undefined : senderOf(next.item)} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** One chat at a step, in the chosen app and device. */
export const ChatScreen = (props: ChatScreenProps) => {
  const skin = skinOf(props.app);
  const ctx: SkinCtx = {
    device: props.device,
    script: props.script,
    peer: peerOf(props.script),
    title: titleOf(props.script),
    accent: props.accent ?? skin.colors.accent,
    step: props.step,
  };
  const items = itemsAt(props.script, props.step, skin.id);
  // the open conversation leads the rail, its preview following the chat
  const rows = [
    { name: ctx.title, preview: previewAt(props.script, props.step, skin.id), time: clockAt(props.script, props.step, skin.id), avatar: ctx.peer.avatar, active: true },
    ...(props.conversations ?? []).map((row) => ({ ...row, active: false })),
  ];
  const Whole = skin.Screen?.[props.device];
  if (Whole !== undefined) {
    return props.device === "phone" ? (
      <PhoneFrame scale={props.scale} style={props.style} bare thin>
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>{Whole({ ctx, items, rows, clock: clockAt(props.script, props.step, skin.id) })}</div>
      </PhoneFrame>
    ) : (
      <DesktopWindow scale={props.scale} style={props.style} barBg={skin.desktop.barBg} title={skin.desktop.windowTitle} bar={false}>
        {Whole({ ctx, items, rows, clock: clockAt(props.script, props.step, skin.id) })}
      </DesktopWindow>
    );
  }
  const pane = (
    <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", fontFamily: skin.font, color: skin.colors.ink, position: "relative" }}>
      {skin.Header({ ctx })}
      <Thread skin={skin} ctx={ctx} items={items} />
      {skin.Composer({ ctx })}
    </div>
  );
  if (props.device === "phone") {
    return (
      <PhoneFrame scale={props.scale} style={props.style} thin={props.thin} clock={clockAt(props.script, props.step, skin.id)} statusBg={skin.phone.statusBg} statusFg={skin.phone.statusFg} homeBg={skin.phone.homeBg}>
        {pane}
      </PhoneFrame>
    );
  }
  return (
    <DesktopWindow scale={props.scale} style={props.style} barBg={skin.desktop.barBg} title={skin.desktop.windowTitle} rail={skin.desktop.Rail === undefined ? undefined : skin.desktop.Rail({ ctx, rows })}>
      {pane}
    </DesktopWindow>
  );
};
