// A TikTok video, on the phone app (For You, full screen) or the desktop site. The phone: the clip under the whole screen,
// "Đang theo dõi | Dành cho bạn" on top with the live and search icons, the right column (the author's avatar with the red
// plus, heart, comment, bookmark, share and the spinning disc, each count under it), the name, caption and sound line at
// the foot, the played bar and the black tab bar with the two-tone plus. A "sheet" item slides up the white comment sheet
// ("N bình luận"). The desktop: the left nav with search, the clip card in the middle with the grey round buttons beside
// it, the up / down buttons at the right edge, and the comment panel sliding in from the right. Colours from the app:
// #FE2C55 red, #25F4EE cyan, #161823 ink, #8A8B91 grey, #F1F1F2 fields, #FACE15 saved. No wordmark and no logo.
import type { CSSProperties, ReactNode } from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { TypingDots } from "../chat/parts";
import {
  enterStyle,
  FilledBubbleDots,
  FilledShare,
  FollowFoot,
  MediaFill,
  popScale,
  SocialAvatar,
  SocialFrame,
  SocialIcon,
  Verified,
  WithTags,
  type SocialIconName,
} from "./parts";
import { formatCount, handleOf, socialPersonOf, socialStateAt, uiOf, type ShownComment, type SocialDevice, type SocialScript, type SocialState } from "./script";

export const TT = {
  red: "#FE2C55",
  cyan: "#25F4EE",
  ink: "#161823",
  muted: "#8A8B91",
  field: "#F1F1F2",
  line: "#E3E3E4",
  saved: "#FACE15",
} as const;

export interface TikTokVideoProps {
  readonly device: SocialDevice;
  readonly script: SocialScript;
  /** Items 0..step-1 show; a fraction is the newest item's entrance. */
  readonly step: number;
  readonly scale?: number;
  readonly style?: CSSProperties;
}

/** The white icons over footage carry a soft shadow so they read on a bright frame. */
const SHADOW: CSSProperties = { filter: "drop-shadow(0 1px 1.5px rgba(0,0,0,0.3))" };

/** The heart, filled; red and popping once `me` liked it. */
const Heart = (props: { readonly on: number; readonly size: number; readonly color: string }) => (
  <span style={{ display: "block", transform: `scale(${popScale(props.on)})` }}>
    <SocialIcon name="heart" size={props.size} color={props.on >= 0.5 ? TT.red : props.color} fill weight={0} />
  </span>
);

/** The bookmark, filled; yellow once saved. */
const Bookmark = (props: { readonly on: number; readonly size: number; readonly color: string }) => (
  <span style={{ display: "block", transform: `scale(${popScale(props.on)})` }}>
    <SocialIcon name="bookmark" size={props.size} color={props.on >= 0.5 ? TT.saved : props.color} fill weight={0} />
  </span>
);

/** The author's avatar with the red follow plus (a white tick once followed, then gone). */
const FollowAvatar = (props: { readonly script: SocialScript; readonly state: SocialState; readonly size: number; readonly ring: string }) => {
  const author = socialPersonOf(props.script, props.script.author);
  const done = props.state.followed;
  return (
    <div style={{ position: "relative", width: props.size, height: props.size + 10 }}>
      <span style={{ display: "block", borderRadius: props.size / 2, border: `1.5px solid ${props.ring}` }}>
        <SocialAvatar person={author} size={props.size - 3} />
      </span>
      {done >= 1 ? null : (
        <span
          style={{
            position: "absolute",
            left: "50%",
            top: props.size - 10,
            width: 20,
            height: 20,
            marginLeft: -10,
            borderRadius: 10,
            background: done >= 0.5 ? "#FFFFFF" : TT.red,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: done >= 0.5 ? 1 - (done - 0.5) * 2 : 1,
          }}
        >
          <SocialIcon name={done >= 0.5 ? "check" : "plus"} size={12} color={done >= 0.5 ? TT.red : "#FFFFFF"} weight={3.4} />
        </span>
      )}
    </div>
  );
};

/** One comment of the sheet or panel: avatar, the grey name, the words, time and "Trả lời", the heart and count right. */
const Comment = (props: { readonly script: SocialScript; readonly shown: ShownComment; readonly desktop: boolean }) => {
  const { item, enter } = props.shown;
  const person = socialPersonOf(props.script, item.from);
  const reply = item.kind === "comment" && item.reply === true;
  const size = reply ? 24 : props.desktop ? 40 : 32;
  return (
    <div style={{ ...enterStyle(enter), display: "flex", gap: 10, padding: `8px 16px 8px ${reply ? (props.desktop ? 70 : 58) : 16}px` }}>
      <SocialAvatar person={person} size={size} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: props.desktop ? 14 : 13, fontWeight: props.desktop ? 600 : 500, color: props.desktop ? TT.ink : TT.muted, lineHeight: 1.3 }}>
          {person.name}
          {person.verified === true ? <Verified size={12} color="#20D5EC" /> : null}
          {item.from === props.script.author ? <span style={{ color: TT.red, fontWeight: 600 }}>{` · ${uiOf(props.script, "author", "Tác giả")}`}</span> : null}
        </div>
        {item.kind === "typing" ? (
          <div style={{ paddingTop: 7 }}>
            <TypingDots color={TT.muted} size={6} />
          </div>
        ) : (
          <>
            <div style={{ fontSize: 15, color: TT.ink, lineHeight: 1.35, marginTop: 2 }}>{item.text}</div>
            <div style={{ display: "flex", gap: 16, fontSize: 13, color: TT.muted, marginTop: 4 }}>
              <span>{item.time ?? uiOf(props.script, "justNow", "Vừa xong")}</span>
              <span style={{ fontWeight: 600 }}>{uiOf(props.script, "reply", "Trả lời")}</span>
            </div>
          </>
        )}
      </div>
      {item.kind === "comment" ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, paddingTop: 10, width: 24 }}>
          <SocialIcon name="heart" size={17} color={TT.muted} weight={1.8} />
          <span style={{ fontSize: 12, color: TT.muted }}>{item.likes === undefined || item.likes <= 0 ? "" : formatCount(item.likes)}</span>
        </div>
      ) : null}
    </div>
  );
};

/** The comment field at the foot of the sheet or panel. */
const CommentField = (props: { readonly script: SocialScript; readonly desktop: boolean }) => {
  const me = socialPersonOf(props.script, props.script.me);
  return (
    <div style={{ borderTop: `1px solid ${TT.line}`, display: "flex", alignItems: "center", gap: 10, padding: props.desktop ? "14px 20px" : "10px 14px 42px", flexShrink: 0 }}>
      {props.desktop ? null : <SocialAvatar person={me} size={32} />}
      <div style={{ flex: 1, height: 40, borderRadius: props.desktop ? 8 : 20, background: TT.field, display: "flex", alignItems: "center", padding: "0 14px", fontSize: 15, color: TT.muted }}>{uiOf(props.script, "commentHint", "Thêm bình luận...")}</div>
      {props.desktop ? <span style={{ fontSize: 15, fontWeight: 600, color: "#C4C4C7" }}>{uiOf(props.script, "post", "Đăng")}</span> : null}
    </div>
  );
};

/** The phone's comment sheet: dim behind, the white sheet with its count title and close, the comments, the field. */
const Sheet = (props: { readonly script: SocialScript; readonly state: SocialState }) => {
  const up = props.state.sheet;
  if (up <= 0) return null;
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${0.3 * up})`, zIndex: 6 }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 580, background: "#FFFFFF", borderRadius: "12px 12px 0 0", transform: `translateY(${(1 - up) * 100}%)`, zIndex: 7, display: "flex", flexDirection: "column" }}>
        <div style={{ height: 50, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", fontSize: 14, fontWeight: 600, color: TT.ink }}>
          {`${formatCount(props.state.comments, "full")} ${uiOf(props.script, "comments", "bình luận")}`}
          <SocialIcon name="close" size={20} color={TT.ink} weight={2.2} style={{ position: "absolute", right: 16, top: 15 }} />
        </div>
        <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
          <FollowFoot>
            {props.state.shown.map((shown) => (
              <Comment key={shown.index} script={props.script} shown={shown} desktop={false} />
            ))}
          </FollowFoot>
        </div>
        <CommentField script={props.script} desktop={false} />
      </div>
    </>
  );
};

/** The tab bar's plus: a white pill on a cyan and a red edge, a black plus in it. */
const PlusButton = () => (
  <div style={{ position: "relative", width: 44, height: 29 }}>
    <span style={{ position: "absolute", left: 0, top: 0, width: 38, height: 29, borderRadius: 8, background: TT.cyan }} />
    <span style={{ position: "absolute", right: 0, top: 0, width: 38, height: 29, borderRadius: 8, background: TT.red }} />
    <span style={{ position: "absolute", left: 3, top: 0, width: 38, height: 29, borderRadius: 8, background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <SocialIcon name="plus" size={18} color="#000000" weight={3.2} />
    </span>
  </div>
);

/** The phone's black tab bar: Trang chủ, Bạn bè, the plus, Hộp thư with its badge, Hồ sơ. */
const TabBar = (props: { readonly script: SocialScript }) => {
  const tab = (name: SocialIconName, label: string, on: boolean, badge?: string): ReactNode => (
    <div style={{ width: 64, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, fontSize: 10.5, fontWeight: on ? 600 : 500, color: on ? "#FFFFFF" : "rgba(255,255,255,0.75)", position: "relative" }}>
      <SocialIcon name={name} size={25} color={on ? "#FFFFFF" : "rgba(255,255,255,0.75)"} weight={on ? 2.2 : 1.9} fill={on && name === "home"} />
      {label}
      {badge === undefined ? null : (
        <span style={{ position: "absolute", left: 38, top: -4, minWidth: 18, height: 18, padding: "0 5px", boxSizing: "border-box", borderRadius: 9, background: TT.red, color: "#FFFFFF", fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{badge}</span>
      )}
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 84, background: "#000000", display: "flex", alignItems: "flex-start", justifyContent: "space-around", paddingTop: 7, boxSizing: "border-box", zIndex: 5 }}>
      {tab("home", uiOf(props.script, "tabHome", "Trang chủ"), true)}
      {tab("friends", uiOf(props.script, "tabFriends", "Bạn bè"), false)}
      <div style={{ width: 64, display: "flex", justifyContent: "center", paddingTop: 4 }}>
        <PlusButton />
      </div>
      {tab("inbox", uiOf(props.script, "tabInbox", "Hộp thư"), false, uiOf(props.script, "inboxBadge", "3"))}
      {tab("person", uiOf(props.script, "tabProfile", "Hồ sơ"), false)}
    </div>
  );
};

/** The spinning disc at the foot of the column: a dark record with the author's avatar in it. */
const Disc = (props: { readonly script: SocialScript; readonly size: number }) => {
  const frame = useCurrentFrame();
  const author = socialPersonOf(props.script, props.script.author);
  return (
    <div style={{ width: props.size, height: props.size, borderRadius: props.size / 2, background: "radial-gradient(circle, #3A3A3A 0%, #161616 62%, #2A2A2A 100%)", display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${(frame * 3) % 360}deg)` }}>
      <SocialAvatar person={author} size={Math.round(props.size * 0.56)} />
    </div>
  );
};

/** The name, caption, sponsored button and sound line at the foot of the clip (`light` on the desktop card). */
const Caption = (props: { readonly script: SocialScript; readonly width: number }) => {
  const frame = useCurrentFrame();
  const { script } = props;
  const author = socialPersonOf(script, script.author);
  const sound = script.audio ?? `${uiOf(script, "original", "nhạc nền")} - ${author.name}`;
  return (
    <div style={{ width: props.width, color: "#FFFFFF", ...SHADOW }}>
      <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 17, fontWeight: 600 }}>
        {author.name}
        {author.verified === true ? <Verified size={14} color="#20D5EC" /> : null}
        {script.sponsored === undefined ? <span style={{ fontSize: 14, fontWeight: 400, opacity: 0.75 }}>{` · ${script.time}`}</span> : null}
      </div>
      <div style={{ fontSize: 15, lineHeight: 1.35, marginTop: 6, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
        <WithTags text={script.text} tags={script.hashtags} tagWeight={600} />
      </div>
      {script.sponsored !== undefined ? (
        <>
          <div style={{ marginTop: 8, display: "inline-flex", height: 22, padding: "0 6px", borderRadius: 3, background: "rgba(255,255,255,0.22)", alignItems: "center", fontSize: 12 }}>{uiOf(script, "sponsored", "Được tài trợ")}</div>
          <div style={{ marginTop: 10, height: 40, borderRadius: 4, background: TT.red, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 12px", fontSize: 15, fontWeight: 600, filter: "none" }}>
            {script.sponsored.cta}
            <SocialIcon name="chevronRight" size={18} color="#FFFFFF" weight={2.4} />
          </div>
        </>
      ) : null}
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 10, fontSize: 14, overflow: "hidden", whiteSpace: "nowrap" }}>
        <SocialIcon name="note" size={14} color="#FFFFFF" weight={2.2} />
        <div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
          <span style={{ display: "inline-block", transform: `translateX(${-((Math.max(0, frame - 45) * 0.6) % (sound.length * 7.5 + 40))}px)` }}>{`${sound}     ${sound}`}</span>
        </div>
      </div>
    </div>
  );
};

/** One button of the phone's right column: the icon and the count under it. */
const ColumnButton = (props: { readonly icon: ReactNode; readonly count: number }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3, ...SHADOW }}>
    {props.icon}
    <span style={{ fontSize: 12.5, fontWeight: 600, color: "#FFFFFF" }}>{formatCount(props.count)}</span>
  </div>
);

/** The phone app. */
const PhoneVideo = (props: { readonly script: SocialScript; readonly state: SocialState }) => {
  const { script, state } = props;
  const played = script.played ?? 0.34;
  return (
    <>
      <MediaFill media={script.media[0]} style={{ position: "absolute", left: 0, top: 0, width: 390, height: 760 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 140, background: "linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 84, height: 320, background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.45))" }} />
      {/* the top tabs */}
      <div style={{ position: "absolute", left: 14, right: 14, top: 56, height: 44, display: "flex", alignItems: "center", ...SHADOW }}>
        <SocialIcon name="live" size={26} color="#FFFFFF" weight={1.9} />
        <div style={{ flex: 1, display: "flex", justifyContent: "center", gap: 22, fontSize: 17, fontWeight: 600 }}>
          <span style={{ color: "rgba(255,255,255,0.65)" }}>{uiOf(script, "following", "Đang theo dõi")}</span>
          <span style={{ color: "#FFFFFF", position: "relative" }}>
            {uiOf(script, "forYou", "Dành cho bạn")}
            <span style={{ position: "absolute", left: "50%", marginLeft: -15, bottom: -7, width: 30, height: 2.5, borderRadius: 2, background: "#FFFFFF" }} />
          </span>
        </div>
        <SocialIcon name="search" size={25} color="#FFFFFF" weight={2.2} />
      </div>
      {/* the right column */}
      <div style={{ position: "absolute", right: 8, bottom: 84 + 16, width: 52, display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <FollowAvatar script={script} state={state} size={48} ring="#FFFFFF" />
        <ColumnButton icon={<Heart on={state.liked} size={38} color="#FFFFFF" />} count={state.likes} />
        <ColumnButton icon={<FilledBubbleDots size={36} color="#FFFFFF" />} count={state.comments} />
        <ColumnButton icon={<Bookmark on={state.saved} size={34} color="#FFFFFF" />} count={state.saves} />
        <ColumnButton icon={<FilledShare size={36} color="#FFFFFF" />} count={state.shares} />
        <div style={{ marginTop: 4 }}>
          <Disc script={script} size={46} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 12, bottom: 84 + 18 }}>
        <Caption script={script} width={292} />
      </div>
      {/* the played bar */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 84, height: 2, background: "rgba(255,255,255,0.2)" }}>
        <div style={{ width: `${played * 100}%`, height: "100%", background: "rgba(255,255,255,0.8)" }} />
      </div>
      <TabBar script={script} />
      <Sheet script={script} state={state} />
    </>
  );
};

/** A grey round button of the desktop column, its count under it. */
const RoundAction = (props: { readonly icon: ReactNode; readonly count?: number }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
    <div style={{ width: 48, height: 48, borderRadius: 24, background: TT.field, display: "flex", alignItems: "center", justifyContent: "center" }}>{props.icon}</div>
    {props.count === undefined ? null : <span style={{ fontSize: 12, fontWeight: 700, color: TT.ink }}>{formatCount(props.count)}</span>}
  </div>
);

/** The desktop site. */
const DesktopVideo = (props: { readonly script: SocialScript; readonly state: SocialState }) => {
  const { script, state } = props;
  const me = socialPersonOf(script, script.me);
  const panel = 440;
  const videoH = 900;
  const videoW = Math.round((videoH * 9) / 16);
  const block = videoW + 20 + 48;
  const open = state.sheet;
  const leftAt = interpolate(open, [0, 1], [240 + (1040 - block) / 2, 240 + (1040 - panel - block) / 2]);
  const nav: ReadonlyArray<readonly [SocialIconName, string]> = [
    ["home", uiOf(script, "navForYou", "Dành cho bạn")],
    ["compass", uiOf(script, "navExplore", "Khám phá")],
    ["friends", uiOf(script, "navFollowing", "Đang theo dõi")],
    ["person", uiOf(script, "navFriends", "Bạn bè")],
    ["live", uiOf(script, "navLive", "LIVE")],
    ["plane", uiOf(script, "navMessages", "Tin nhắn")],
    ["bell", uiOf(script, "navActivity", "Hoạt động")],
    ["plusSquare", uiOf(script, "navUpload", "Tải lên")],
  ];
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 240, padding: "20px 12px", boxSizing: "border-box" }}>
        <div style={{ height: 40, borderRadius: 20, background: TT.field, display: "flex", alignItems: "center", gap: 10, padding: "0 14px", fontSize: 15, color: TT.muted, marginBottom: 14 }}>
          <SocialIcon name="search" size={18} color={TT.muted} weight={2.2} />
          {uiOf(script, "search", "Tìm kiếm")}
        </div>
        {nav.map(([name, label], index) => (
          <div key={name} style={{ height: 46, display: "flex", alignItems: "center", gap: 12, padding: "0 8px", fontSize: 17, fontWeight: 600, color: index === 0 ? TT.red : TT.ink }}>
            <SocialIcon name={name} size={24} color={index === 0 ? TT.red : TT.ink} weight={2.1} fill={index === 0} />
            {label}
          </div>
        ))}
        <div style={{ height: 46, display: "flex", alignItems: "center", gap: 12, padding: "0 8px", fontSize: 17, fontWeight: 600, color: TT.ink }}>
          <SocialAvatar person={me} size={24} />
          {uiOf(script, "navProfile", "Hồ sơ")}
        </div>
      </div>
      {/* the clip card and its column */}
      <div style={{ position: "absolute", left: leftAt, top: (960 - videoH) / 2, width: block, height: videoH, display: "flex", alignItems: "flex-end", gap: 20 }}>
        <div style={{ position: "relative", width: videoW, height: videoH, borderRadius: 16, overflow: "hidden", background: "#000000", flexShrink: 0 }}>
          <MediaFill media={script.media[0]} style={{ position: "absolute", inset: 0 }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 260, background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.5))" }} />
          <div style={{ position: "absolute", left: 16, bottom: 22 }}>
            <Caption script={script} width={videoW - 40} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 3, background: "rgba(255,255,255,0.25)" }}>
            <div style={{ width: `${(script.played ?? 0.34) * 100}%`, height: "100%", background: "#FFFFFF" }} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, paddingBottom: 6 }}>
          <FollowAvatar script={script} state={state} size={48} ring="transparent" />
          <RoundAction icon={<Heart on={state.liked} size={26} color={TT.ink} />} count={state.likes} />
          <RoundAction icon={<FilledBubbleDots size={25} color={TT.ink} dots={TT.field} />} count={state.comments} />
          <RoundAction icon={<Bookmark on={state.saved} size={23} color={TT.ink} />} count={state.saves} />
          <RoundAction icon={<FilledShare size={25} color={TT.ink} />} count={state.shares} />
        </div>
      </div>
      {/* the up and down buttons at the right edge */}
      <div style={{ position: "absolute", right: 24 + open * panel, top: 960 / 2 - 56, display: "flex", flexDirection: "column", gap: 16 }}>
        <RoundAction icon={<SocialIcon name="chevronUp" size={22} color={TT.ink} weight={2.4} />} />
        <RoundAction icon={<SocialIcon name="chevronDown" size={22} color={TT.ink} weight={2.4} />} />
      </div>
      {/* the comment panel */}
      {open <= 0 ? null : (
        <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: panel, background: "#FFFFFF", borderLeft: `1px solid ${TT.line}`, transform: `translateX(${(1 - open) * 100}%)`, display: "flex", flexDirection: "column", zIndex: 4 }}>
          <div style={{ height: 64, display: "flex", alignItems: "center", padding: "0 20px", fontSize: 18, fontWeight: 700, color: TT.ink, borderBottom: `1px solid ${TT.line}` }}>
            <span style={{ flex: 1 }}>{`${uiOf(script, "commentsTitle", "Bình luận")} (${formatCount(state.comments, "full")})`}</span>
            <SocialIcon name="close" size={22} color={TT.ink} weight={2.2} />
          </div>
          <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
            <FollowFoot style={{ paddingTop: 8 }}>
              {state.shown.map((shown) => (
                <Comment key={shown.index} script={script} shown={shown} desktop />
              ))}
            </FollowFoot>
          </div>
          <CommentField script={script} desktop />
        </div>
      )}
    </>
  );
};

/** One TikTok video at a step, on the phone app or the desktop site. */
export const TikTokVideo = (props: TikTokVideoProps) => {
  const state = socialStateAt(props.script, props.step, "tiktok");
  return (
    <SocialFrame device={props.device} bg={props.device === "phone" ? "#000000" : "#FFFFFF"} dark={props.device === "phone"} clock={props.script.clock} scale={props.scale} style={props.style}>
      {props.device === "phone" ? <PhoneVideo script={props.script} state={state} /> : <DesktopVideo script={props.script} state={state} />}
    </SocialFrame>
  );
};
