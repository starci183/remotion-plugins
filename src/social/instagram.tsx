// Instagram, three screens: the feed post (phone app and desktop site), the reel (phone, full screen black) and the story
// (phone). The feed post has the story strip, the post (header, media with the carousel dots, heart / comment / send /
// bookmark with their counts, the caption and the newest comments under it) and the tab bar; a "sheet" item slides the
// white comment sheet up over it. The reel has the right-hand column (heart, comment, send, more, the sound square), the
// author row with "Theo dõi", the caption and the sound line. The story has the segment bars, the author, the media
// card and the "Gửi tin nhắn" field. Colours from the light app: #000000 ink, #737373 grey, #DBDBDB lines, #0095F6
// blue, #FF3040 heart. No wordmark and no logo: the feed's top bar holds "Dành cho bạn" (`ui.title`).
import type { CSSProperties, ReactNode } from "react";
import { useCurrentFrame } from "remotion";
import { TypingDots } from "../chat/parts";
import {
  enterStyle,
  FollowFoot,
  MediaFill,
  mediaHeight,
  popScale,
  Ringed,
  SocialAvatar,
  SocialFrame,
  SocialIcon,
  STORY_RING,
  Verified,
  WithTags,
  type SocialIconName,
} from "./parts";
import { formatCount, handleOf, socialPersonOf, socialStateAt, uiOf, type SocialDevice, type SocialScript, type SocialState } from "./script";

export const IG = {
  ink: "#000000",
  muted: "#737373",
  line: "#DBDBDB",
  blue: "#0095F6",
  heart: "#FF3040",
  field: "#EFEFEF",
} as const;

export interface InstagramProps {
  readonly script: SocialScript;
  /** Items 0..step-1 show; a fraction is the newest item's entrance. */
  readonly step: number;
  readonly scale?: number;
  readonly style?: CSSProperties;
}

/** "2 giờ" read as Instagram writes it: "2 giờ trước". */
const agoOf = (script: SocialScript): string => (/trước|vừa/i.test(script.time) ? script.time : `${script.time} ${uiOf(script, "ago", "trước")}`);

/** The heart: outlined, or red and filled once `me` liked it, popping as it turns on. */
const Heart = (props: { readonly on: number; readonly size: number; readonly color: string }) => (
  <span style={{ display: "block", transform: `scale(${popScale(props.on)})` }}>
    <SocialIcon name="heart" size={props.size} color={props.on >= 0.5 ? IG.heart : props.color} fill={props.on >= 0.5} weight={2} />
  </span>
);

/** One comment of the sheet: avatar, name and time, the words, "Trả lời", the small heart and its count on the right. */
const SheetComment = (props: { readonly script: SocialScript; readonly shown: SocialState["shown"][number] }) => {
  const { item, enter } = props.shown;
  const person = socialPersonOf(props.script, item.from);
  const reply = item.kind === "comment" && item.reply === true;
  return (
    <div style={{ ...enterStyle(enter), display: "flex", gap: 12, padding: `8px 16px 8px ${reply ? 60 : 16}px` }}>
      <SocialAvatar person={person} size={reply ? 24 : 32} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, lineHeight: 1.3 }}>
          <span style={{ fontWeight: 600, color: IG.ink }}>{handleOf(person)}</span>
          {person.verified === true ? <Verified size={12} /> : null}
          {item.kind === "comment" ? <span style={{ color: IG.muted }}>{item.time ?? uiOf(props.script, "justNow", "Vừa xong")}</span> : null}
        </div>
        {item.kind === "typing" ? (
          <div style={{ paddingTop: 6 }}>
            <TypingDots color={IG.muted} size={6} />
          </div>
        ) : (
          <>
            <div style={{ fontSize: 14, color: IG.ink, lineHeight: 1.35, marginTop: 1 }}>{item.text}</div>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: IG.muted, marginTop: 4 }}>{uiOf(props.script, "reply", "Trả lời")}</div>
          </>
        )}
      </div>
      {item.kind === "comment" ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, paddingTop: 6, width: 20 }}>
          <SocialIcon name="heart" size={14} color={IG.muted} weight={2} />
          {item.likes === undefined || item.likes <= 0 ? null : <span style={{ fontSize: 11.5, color: IG.muted }}>{formatCount(item.likes)}</span>}
        </div>
      ) : null}
    </div>
  );
};

/** The white comment sheet sliding up from the foot (`up` 0 down, 1 up), the screen dimmed behind it. */
const CommentSheet = (props: { readonly script: SocialScript; readonly state: SocialState; readonly height: number }) => {
  const up = props.state.sheet;
  if (up <= 0) return null;
  const author = socialPersonOf(props.script, props.script.author);
  const me = socialPersonOf(props.script, props.script.me);
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `rgba(0,0,0,${0.45 * up})`, zIndex: 6 }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: props.height,
          background: "#FFFFFF",
          borderRadius: "14px 14px 0 0",
          transform: `translateY(${(1 - up) * 100}%)`,
          zIndex: 7,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ alignSelf: "center", width: 36, height: 4, borderRadius: 2, background: IG.line, marginTop: 8 }} />
        <div style={{ textAlign: "center", fontSize: 16, fontWeight: 600, color: IG.ink, padding: "12px 0 12px", borderBottom: `0.5px solid ${IG.line}` }}>{uiOf(props.script, "commentsTitle", "Bình luận")}</div>
        <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
          <FollowFoot style={{ paddingTop: 6 }}>
            {props.state.shown.map((shown) => (
              <SheetComment key={shown.index} script={props.script} shown={shown} />
            ))}
          </FollowFoot>
        </div>
        <div style={{ borderTop: `0.5px solid ${IG.line}`, display: "flex", alignItems: "center", gap: 12, padding: "10px 16px 42px" }}>
          <SocialAvatar person={me} size={36} />
          <div style={{ flex: 1, height: 40, borderRadius: 20, border: `1px solid ${IG.line}`, display: "flex", alignItems: "center", padding: "0 16px", fontSize: 14, color: IG.muted }}>
            {`${uiOf(props.script, "commentHint", "Thêm bình luận cho")} ${handleOf(author)}...`}
          </div>
        </div>
      </div>
    </>
  );
};

/** The phone's bottom tab bar: home, search, new post, reels and the avatar (`dark` on the reel). */
const TabBar = (props: { readonly script: SocialScript; readonly active: "home" | "reels"; readonly dark?: boolean }) => {
  const ink = props.dark === true ? "#FFFFFF" : IG.ink;
  const me = socialPersonOf(props.script, props.script.me);
  const icons: ReadonlyArray<SocialIconName> = ["home", "search", "plusSquare", "reels"];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 84, background: props.dark === true ? "#000000" : "#FFFFFF", borderTop: props.dark === true ? "0.5px solid #262626" : `0.5px solid ${IG.line}`, display: "flex", alignItems: "flex-start", justifyContent: "space-around", paddingTop: 12, boxSizing: "border-box", zIndex: 5 }}>
      {icons.map((name) => (
        <SocialIcon key={name} name={name} size={27} color={ink} weight={name === props.active ? 2.5 : 1.9} fill={name === "home" && props.active === "home"} />
      ))}
      <span style={{ display: "block", borderRadius: 14, padding: 1.5, border: `1.5px solid ${props.dark === true ? "transparent" : "transparent"}` }}>
        <SocialAvatar person={me} size={26} />
      </span>
    </div>
  );
};

/** The author row of a feed post: the avatar in its story ring, the handle and the line under it, the dots. */
const PostHead = (props: { readonly script: SocialScript; readonly state: SocialState; readonly desktop: boolean }) => {
  const { script } = props;
  const author = socialPersonOf(script, script.author);
  const sub = script.sponsored !== undefined ? uiOf(script, "sponsored", "Được tài trợ") : script.location ?? script.audio;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: props.desktop ? "0 4px 12px" : "10px 12px" }}>
      <Ringed size={props.desktop ? 42 : 38} ring={STORY_RING}>
        <SocialAvatar person={author} size={props.desktop ? 34 : 30} />
      </Ringed>
      <div style={{ flex: 1, minWidth: 0, lineHeight: 1.25 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 14, fontWeight: 600, color: IG.ink }}>
          {handleOf(author)}
          {author.verified === true ? <Verified size={13} /> : null}
          {props.desktop ? <span style={{ fontWeight: 400, color: IG.muted }}>{` • ${script.time}`}</span> : null}
          {props.desktop && script.sponsored === undefined ? (
            <span style={{ color: props.state.followed >= 0.5 ? IG.muted : IG.blue, fontWeight: 600, marginLeft: 2 }}>
              {` • ${props.state.followed >= 0.5 ? uiOf(script, "following", "Đang theo dõi") : uiOf(script, "follow", "Theo dõi")}`}
            </span>
          ) : null}
        </div>
        {sub === undefined ? null : <div style={{ fontSize: 12, color: IG.ink }}>{sub}</div>}
      </div>
      <SocialIcon name="more" size={22} color={IG.ink} weight={3} />
    </div>
  );
};

/** The heart / comment / send row with the counts beside the icons (the phone) or bare (the desktop), the bookmark right. */
const ActionRow = (props: { readonly script: SocialScript; readonly state: SocialState; readonly counts: boolean }) => {
  const { state } = props;
  const count = (value: number) => (props.counts && value > 0 ? <span style={{ fontSize: 14, fontWeight: 600, color: IG.ink }}>{formatCount(value)}</span> : null);
  return (
    <div style={{ display: "flex", alignItems: "center", height: 46, padding: props.counts ? "0 14px" : "0 2px", gap: 16 }}>
      <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <Heart on={state.liked} size={26} color={IG.ink} />
        {count(state.likes)}
      </span>
      <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <SocialIcon name="bubble" size={25} color={IG.ink} weight={2} style={{ transform: "scaleX(-1)" }} />
        {count(state.comments)}
      </span>
      <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <SocialIcon name="plane" size={25} color={IG.ink} weight={2} />
        {count(state.shares)}
      </span>
      <span style={{ flex: 1 }} />
      <span style={{ display: "block", transform: `scale(${popScale(state.saved)})` }}>
        <SocialIcon name="bookmark" size={25} color={IG.ink} weight={2} fill={state.saved >= 0.5} />
      </span>
    </div>
  );
};

/** The post's media with the carousel count and dots when there is more than one item. */
const PostMedia = (props: { readonly script: SocialScript; readonly width: number; readonly framed?: boolean }) => {
  const media = props.script.media;
  const height = mediaHeight(props.width, props.script.ratio ?? "4:5");
  return (
    <div style={{ position: "relative" }}>
      <MediaFill media={media[0]} style={{ width: props.width, height, borderRadius: props.framed === true ? 4 : 0, boxShadow: props.framed === true ? `0 0 0 1px ${IG.line}` : undefined }} />
      {media.length > 1 ? (
        <div style={{ position: "absolute", right: 12, top: 12, padding: "4px 9px", borderRadius: 13, background: "rgba(18,18,18,0.7)", color: "#FFFFFF", fontSize: 12.5, fontWeight: 500 }}>{`1/${media.length}`}</div>
      ) : null}
      {media.length > 1 ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 12, display: "flex", justifyContent: "center", gap: 4 }}>
          {media.map((_, index) => (
            <span key={index} style={{ width: 6, height: 6, borderRadius: 3, background: index === 0 ? "#FFFFFF" : "rgba(255,255,255,0.5)" }} />
          ))}
        </div>
      ) : null}
    </div>
  );
};

/** The sponsored strip under the media: the button's words and a chevron. */
const AdStrip = (props: { readonly script: SocialScript; readonly desktop: boolean }) =>
  props.script.sponsored === undefined ? null : (
    <div style={{ height: 44, display: "flex", alignItems: "center", padding: props.desktop ? "0 4px" : "0 14px", borderBottom: `0.5px solid ${IG.line}`, fontSize: 14, fontWeight: 600, color: IG.ink }}>
      <span style={{ flex: 1 }}>{props.script.sponsored.cta}</span>
      <SocialIcon name="chevronRight" size={18} color={IG.ink} weight={2.2} />
    </div>
  );

/** The caption, the comments link, the newest comments as lines and the time. */
const PostFoot = (props: { readonly script: SocialScript; readonly state: SocialState; readonly desktop: boolean }) => {
  const { script, state } = props;
  const author = socialPersonOf(script, script.author);
  const pad = props.desktop ? "0 4px" : "0 14px";
  const lines = state.shown.slice(-3);
  return (
    <div style={{ padding: pad, display: "flex", flexDirection: "column", gap: 4, fontSize: 14, color: IG.ink, lineHeight: 1.36 }}>
      {props.desktop ? <div style={{ fontWeight: 600 }}>{`${formatCount(state.likes, "full")} ${uiOf(script, "likes", "lượt thích")}`}</div> : null}
      <div>
        <span style={{ fontWeight: 600 }}>{handleOf(author)}</span> <WithTags text={script.text} tags={script.hashtags} tagColor="#00376B" tagWeight={400} />
      </div>
      {state.comments > lines.length ? <div style={{ color: IG.muted }}>{`${uiOf(script, "seeAll", "Xem tất cả")} ${formatCount(state.comments, "full")} ${uiOf(script, "comments", "bình luận")}`}</div> : null}
      {lines.map((shown) => {
        const person = socialPersonOf(script, shown.item.from);
        return (
          <div key={shown.index} style={{ ...enterStyle(shown.enter, 6), display: "flex", alignItems: "flex-start", gap: 8 }}>
            <div style={{ flex: 1 }}>
              <span style={{ fontWeight: 600 }}>{handleOf(person)}</span>{" "}
              {shown.item.kind === "typing" ? (
                <span style={{ display: "inline-flex", verticalAlign: "middle" }}>
                  <TypingDots color={IG.muted} size={5} />
                </span>
              ) : (
                shown.item.text
              )}
            </div>
            {shown.item.kind === "comment" ? <SocialIcon name="heart" size={12} color={IG.muted} weight={2.2} style={{ marginTop: 4 }} /> : null}
          </div>
        );
      })}
      {props.desktop ? (
        <div style={{ height: 40, display: "flex", alignItems: "center", color: IG.muted, borderBottom: `1px solid ${IG.line}`, marginTop: 2 }}>{uiOf(script, "addComment", "Thêm bình luận...")}</div>
      ) : (
        <div style={{ fontSize: 12, color: IG.muted, marginTop: 2 }}>{agoOf(script)}</div>
      )}
    </div>
  );
};

/** The story strip: `me` first with the blue plus, then the others in their rings, their handles under them. */
const StoryStrip = (props: { readonly script: SocialScript; readonly size: number; readonly count: number }) => {
  const { script } = props;
  const me = socialPersonOf(script, script.me);
  const others = Object.keys(script.people).filter((id) => id !== script.me);
  const ring = props.size;
  const face = ring - 8;
  return (
    <div style={{ display: "flex", gap: props.size > 60 ? 14 : 16, padding: "8px 12px 10px", overflow: "hidden", flexShrink: 0 }}>
      <div style={{ width: ring, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flexShrink: 0 }}>
        <div style={{ position: "relative", width: ring, height: ring, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <SocialAvatar person={me} size={face} />
          <span style={{ position: "absolute", right: 0, bottom: 0, width: 22, height: 22, borderRadius: 11, background: IG.ink, border: "2.5px solid #FFFFFF", boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <SocialIcon name="plus" size={13} color="#FFFFFF" weight={3} />
          </span>
        </div>
        <span style={{ fontSize: 12, color: IG.muted, whiteSpace: "nowrap" }}>{uiOf(script, "yourStory", "Tin của bạn")}</span>
      </div>
      {Array.from({ length: props.count - 1 }, (_, index) => {
        const id = others[index % Math.max(1, others.length)];
        const person = id === undefined ? { name: "" } : socialPersonOf(script, id);
        return (
          <div key={index} style={{ width: ring, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, flexShrink: 0 }}>
            <Ringed size={ring} ring={STORY_RING} width={2.5} gap={3}>
              <SocialAvatar person={person} size={face - 3} />
            </Ringed>
            <span style={{ fontSize: 12, color: IG.ink, width: ring + 8, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{handleOf(person)}</span>
          </div>
        );
      })}
    </div>
  );
};

/** The feed on the phone. */
const PhonePost = (props: { readonly script: SocialScript; readonly state: SocialState }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 54, height: 44, display: "flex", alignItems: "center", padding: "0 14px", background: "#FFFFFF", zIndex: 3 }}>
      <SocialIcon name="plusSquare" size={26} color={IG.ink} weight={1.9} />
      <span style={{ flex: 1, display: "flex", justifyContent: "center", alignItems: "center", gap: 4, fontSize: 18, fontWeight: 700, color: IG.ink }}>
        {uiOf(props.script, "title", "Dành cho bạn")}
        <SocialIcon name="chevronDown" size={16} color={IG.ink} weight={2.6} />
      </span>
      <span style={{ position: "relative" }}>
        <SocialIcon name="heart" size={26} color={IG.ink} weight={1.9} />
        <span style={{ position: "absolute", right: -1, top: 0, width: 8, height: 8, borderRadius: 4, background: IG.heart }} />
      </span>
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 98, bottom: 84 }}>
      <FollowFoot>
        <StoryStrip script={props.script} size={76} count={5} />
        <div style={{ borderTop: `0.5px solid ${IG.line}` }} />
        <PostHead script={props.script} state={props.state} desktop={false} />
        <PostMedia script={props.script} width={390} />
        <AdStrip script={props.script} desktop={false} />
        <ActionRow script={props.script} state={props.state} counts />
        <PostFoot script={props.script} state={props.state} desktop={false} />
        <div style={{ height: 14, flexShrink: 0 }} />
      </FollowFoot>
    </div>
    <TabBar script={props.script} active="home" />
    <CommentSheet script={props.script} state={props.state} height={620} />
  </>
);

/** One row of the desktop's left nav. */
const NavRow = (props: { readonly icon: ReactNode; readonly label: string; readonly bold?: boolean }) => (
  <div style={{ height: 48, display: "flex", alignItems: "center", gap: 16, padding: "0 12px", margin: "2px 0", fontSize: 16, fontWeight: props.bold === true ? 700 : 400, color: IG.ink }}>
    {props.icon}
    {props.label}
  </div>
);

/** The feed on the desktop site: the left nav, the story strip and the post in the middle, suggestions on the right. */
const DesktopPost = (props: { readonly script: SocialScript; readonly state: SocialState }) => {
  const { script } = props;
  const me = socialPersonOf(script, script.me);
  const others = Object.keys(script.people).filter((id) => id !== script.me && id !== script.author);
  const nav: ReadonlyArray<readonly [SocialIconName, string]> = [
    ["home", uiOf(script, "navHome", "Trang chủ")],
    ["search", uiOf(script, "navSearch", "Tìm kiếm")],
    ["compass", uiOf(script, "navExplore", "Khám phá")],
    ["reels", uiOf(script, "navReels", "Reels")],
    ["plane", uiOf(script, "navMessages", "Tin nhắn")],
    ["heart", uiOf(script, "navNotifications", "Thông báo")],
    ["plusSquare", uiOf(script, "navCreate", "Tạo")],
  ];
  return (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 244, borderRight: `1px solid ${IG.line}`, padding: "88px 12px 20px", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
        {nav.map(([name, label], index) => (
          <NavRow key={name} label={label} bold={index === 0} icon={<SocialIcon name={name} size={26} color={IG.ink} weight={index === 0 ? 2.4 : 1.9} fill={index === 0} />} />
        ))}
        <NavRow label={uiOf(script, "navProfile", "Trang cá nhân")} icon={<SocialAvatar person={me} size={26} />} />
        <div style={{ flex: 1 }} />
        <NavRow label={uiOf(script, "navMore", "Xem thêm")} icon={<SocialIcon name="menu" size={26} color={IG.ink} weight={1.9} />} />
      </div>
      <div style={{ position: "absolute", left: 244 + 90, top: 0, bottom: 0, width: 470 }}>
        <FollowFoot>
          <div style={{ paddingTop: 22 }}>
            <StoryStrip script={script} size={66} count={6} />
          </div>
          <div style={{ height: 18 }} />
          <PostHead script={script} state={props.state} desktop />
          <PostMedia script={script} width={470} framed />
          <AdStrip script={script} desktop />
          <ActionRow script={script} state={props.state} counts={false} />
          <PostFoot script={script} state={props.state} desktop />
          <div style={{ height: 24, flexShrink: 0 }} />
        </FollowFoot>
      </div>
      <div style={{ position: "absolute", left: 244 + 90 + 470 + 64, top: 36, width: 319, fontSize: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <SocialAvatar person={me} size={44} />
          <div style={{ flex: 1, minWidth: 0, lineHeight: 1.3 }}>
            <div style={{ fontWeight: 600, color: IG.ink }}>{handleOf(me)}</div>
            <div style={{ color: IG.muted }}>{me.name}</div>
          </div>
          <span style={{ fontSize: 12.5, fontWeight: 600, color: IG.blue }}>{uiOf(script, "switch", "Chuyển")}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", margin: "24px 0 8px", fontWeight: 600 }}>
          <span style={{ flex: 1, color: IG.muted }}>{uiOf(script, "suggested", "Gợi ý cho bạn")}</span>
          <span style={{ fontSize: 12.5, color: IG.ink }}>{uiOf(script, "seeAllShort", "Xem tất cả")}</span>
        </div>
        {others.map((id) => {
          const person = socialPersonOf(script, id);
          return (
            <div key={id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 0" }}>
              <SocialAvatar person={person} size={44} />
              <div style={{ flex: 1, minWidth: 0, lineHeight: 1.3 }}>
                <div style={{ fontWeight: 600, color: IG.ink }}>{handleOf(person)}</div>
                <div style={{ fontSize: 12, color: IG.muted }}>{uiOf(script, "suggestedFor", "Gợi ý cho bạn")}</div>
              </div>
              <span style={{ fontSize: 12.5, fontWeight: 600, color: IG.blue }}>{uiOf(script, "follow", "Theo dõi")}</span>
            </div>
          );
        })}
      </div>
    </>
  );
};

/** An Instagram feed post at a step, on the phone app or the desktop site. */
export const InstagramPost = (props: InstagramProps & { readonly device: SocialDevice }) => {
  const state = socialStateAt(props.script, props.step, "instagram");
  return (
    <SocialFrame device={props.device} bg="#FFFFFF" clock={props.script.clock} scale={props.scale} style={props.style} statusBg="#FFFFFF">
      {props.device === "phone" ? <PhonePost script={props.script} state={state} /> : <DesktopPost script={props.script} state={state} />}
    </SocialFrame>
  );
};

/** A count under a reel's or story's white icon (13, semibold, with a soft shadow for any footage). */
const WhiteCount = (props: { readonly value: number }) => (
  <span style={{ fontSize: 13, fontWeight: 600, color: "#FFFFFF", textShadow: "0 1px 2px rgba(0,0,0,0.35)" }}>{props.value > 0 ? formatCount(props.value) : ""}</span>
);

/** The white icons over footage carry a soft shadow so they read on a bright frame. */
const SHADOW: CSSProperties = { filter: "drop-shadow(0 1px 2px rgba(0,0,0,0.35))" };

/** An Instagram reel at a step on the phone: full-screen clip, the right column, the author and caption, the sound. */
export const InstagramReel = (props: InstagramProps) => {
  const frame = useCurrentFrame();
  const { script } = props;
  const state = socialStateAt(script, props.step, "instagram-reel");
  const author = socialPersonOf(script, script.author);
  const played = script.played ?? 0.34;
  return (
    <SocialFrame device="phone" bg="#000000" dark clock={script.clock} scale={props.scale} style={props.style}>
      <MediaFill media={script.media[0]} style={{ position: "absolute", left: 0, top: 0, width: 390, height: 760 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 130, background: "linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0))" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 84, height: 300, background: "linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.5))" }} />
      {/* the top bar */}
      <div style={{ position: "absolute", left: 16, right: 16, top: 58, height: 40, display: "flex", alignItems: "center", gap: 4, color: "#FFFFFF", ...SHADOW }}>
        <span style={{ fontSize: 23, fontWeight: 700 }}>{uiOf(script, "reels", "Reels")}</span>
        <SocialIcon name="chevronDown" size={18} color="#FFFFFF" weight={2.6} />
        <span style={{ flex: 1 }} />
        <SocialIcon name="camera" size={27} color="#FFFFFF" weight={1.9} />
      </div>
      {/* the right column */}
      <div style={{ position: "absolute", right: 10, bottom: 84 + 22, width: 48, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, ...SHADOW }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
          <Heart on={state.liked} size={30} color="#FFFFFF" />
          <WhiteCount value={state.likes} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
          <SocialIcon name="bubble" size={29} color="#FFFFFF" weight={2} style={{ transform: "scaleX(-1)" }} />
          <WhiteCount value={state.comments} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
          <SocialIcon name="plane" size={28} color="#FFFFFF" weight={2} />
          <WhiteCount value={state.shares} />
        </div>
        <SocialIcon name="more" size={26} color="#FFFFFF" weight={3.2} />
        <div style={{ width: 28, height: 28, borderRadius: 7, border: "2px solid #FFFFFF", overflow: "hidden", boxSizing: "border-box", transform: `rotate(${(frame * 2) % 360}deg)` }}>
          <SocialAvatar person={author} size={24} />
        </div>
      </div>
      {/* the author, caption and sound */}
      <div style={{ position: "absolute", left: 14, right: 74, bottom: 84 + 18, color: "#FFFFFF", ...SHADOW }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <SocialAvatar person={author} size={32} />
          <span style={{ fontSize: 14, fontWeight: 600 }}>{handleOf(author)}</span>
          {author.verified === true ? <Verified size={13} /> : null}
          <span style={{ marginLeft: 4, height: 28, padding: "0 10px", borderRadius: 8, border: "1px solid rgba(255,255,255,0.7)", fontSize: 13.5, fontWeight: 600, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
            {state.followed >= 0.5 ? uiOf(script, "following", "Đang theo dõi") : uiOf(script, "follow", "Theo dõi")}
          </span>
        </div>
        <div style={{ fontSize: 14, lineHeight: 1.35, marginTop: 10, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
          <WithTags text={script.text} tags={script.hashtags} tagWeight={600} />
        </div>
        {script.sponsored !== undefined ? (
          <div style={{ marginTop: 10, height: 36, borderRadius: 8, background: "rgba(255,255,255,0.22)", display: "flex", alignItems: "center", padding: "0 12px", fontSize: 14, fontWeight: 600 }}>
            <span style={{ flex: 1 }}>{script.sponsored.cta}</span>
            <SocialIcon name="chevronRight" size={16} color="#FFFFFF" weight={2.4} />
          </div>
        ) : null}
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <span style={{ height: 26, padding: "0 10px", borderRadius: 13, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, minWidth: 0, overflow: "hidden", whiteSpace: "nowrap", textOverflow: "ellipsis" }}>
            <SocialIcon name="note" size={13} color="#FFFFFF" weight={2.2} />
            {script.audio ?? `${handleOf(author)} · ${uiOf(script, "original", "Âm thanh gốc")}`}
          </span>
          {script.sponsored !== undefined ? (
            <span style={{ height: 26, padding: "0 10px", borderRadius: 13, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", fontSize: 12.5, whiteSpace: "nowrap", flexShrink: 0 }}>{uiOf(script, "sponsored", "Được tài trợ")}</span>
          ) : null}
        </div>
      </div>
      {/* the played bar over the tab bar */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 84, height: 2, background: "rgba(255,255,255,0.25)" }}>
        <div style={{ width: `${played * 100}%`, height: "100%", background: "rgba(255,255,255,0.85)" }} />
      </div>
      <TabBar script={script} active="reels" dark />
      <CommentSheet script={script} state={state} height={600} />
    </SocialFrame>
  );
};

/** An Instagram story at a step on the phone: the segment bars, the author, the media card, the reply field. */
export const InstagramStory = (props: InstagramProps) => {
  const { script } = props;
  const state = socialStateAt(script, props.step, "instagram-story");
  const author = socialPersonOf(script, script.author);
  const count = Math.max(1, script.media.length);
  const played = Math.min(0.9999, Math.max(0, script.played ?? 0.34)) * count;
  const current = Math.floor(played);
  const cardH = Math.round((390 * 16) / 9);
  return (
    <SocialFrame device="phone" bg="#000000" dark clock={script.clock} scale={props.scale} style={props.style}>
      <div style={{ position: "absolute", left: 0, top: 54, width: 390, height: cardH, borderRadius: 10, overflow: "hidden" }}>
        <MediaFill media={script.media[current]} style={{ position: "absolute", inset: 0 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 110, background: "linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0))" }} />
        {/* the segment bars */}
        <div style={{ position: "absolute", left: 8, right: 8, top: 8, display: "flex", gap: 4 }}>
          {Array.from({ length: count }, (_, index) => (
            <div key={index} style={{ flex: 1, height: 2.5, borderRadius: 2, background: "rgba(255,255,255,0.35)", overflow: "hidden" }}>
              <div style={{ width: `${Math.max(0, Math.min(1, played - index)) * 100}%`, height: "100%", background: "#FFFFFF" }} />
            </div>
          ))}
        </div>
        {/* the author */}
        <div style={{ position: "absolute", left: 12, right: 10, top: 20, height: 40, display: "flex", alignItems: "center", gap: 9, color: "#FFFFFF", ...SHADOW }}>
          <SocialAvatar person={author} size={32} />
          <div style={{ lineHeight: 1.2 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 14, fontWeight: 600 }}>
              {handleOf(author)}
              {author.verified === true ? <Verified size={13} /> : null}
              {script.sponsored === undefined ? <span style={{ fontWeight: 400, opacity: 0.75 }}>{script.time}</span> : null}
            </div>
            {script.sponsored !== undefined ? <div style={{ fontSize: 12 }}>{uiOf(script, "sponsored", "Được tài trợ")}</div> : null}
          </div>
          <span style={{ flex: 1 }} />
          <SocialIcon name="more" size={24} color="#FFFFFF" weight={3.2} />
          <SocialIcon name="close" size={28} color="#FFFFFF" weight={1.8} style={{ marginLeft: 12 }} />
        </div>
        {/* the words on the story */}
        {script.text === "" ? null : (
          <div style={{ position: "absolute", left: 28, right: 28, top: "58%", display: "flex", justifyContent: "center" }}>
            <span style={{ background: "#FFFFFF", color: IG.ink, fontSize: 19, fontWeight: 600, lineHeight: 1.45, padding: "4px 10px", borderRadius: 8, textAlign: "center", boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" }}>{script.text}</span>
          </div>
        )}
        {script.sponsored !== undefined ? (
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 18, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <SocialIcon name="chevronUp" size={20} color="#FFFFFF" weight={2.6} style={SHADOW} />
            <span style={{ height: 36, padding: "0 18px", borderRadius: 18, background: "#FFFFFF", color: IG.ink, fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center" }}>{script.sponsored.cta}</span>
          </div>
        ) : null}
      </div>
      {/* the reply field */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 54 + cardH, height: 64, display: "flex", alignItems: "center", gap: 18, padding: "0 16px" }}>
        <div style={{ flex: 1, height: 44, borderRadius: 22, border: "1px solid rgba(255,255,255,0.55)", display: "flex", alignItems: "center", padding: "0 18px", fontSize: 15, color: "#FFFFFF" }}>{uiOf(script, "storyReply", "Gửi tin nhắn")}</div>
        <Heart on={state.liked} size={28} color="#FFFFFF" />
        <SocialIcon name="plane" size={27} color="#FFFFFF" weight={1.9} />
      </div>
    </SocialFrame>
  );
};
