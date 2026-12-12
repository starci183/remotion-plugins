// A Facebook feed post, on the phone app or the desktop site: the post card (author, time and audience, words, media,
// the sponsored link bar, reaction badges and counts, Thích / Bình luận / Gửi / Chia sẻ) and its comments landing one by
// one under it in grey bubbles. The phone has the feed's top bar, the "Bạn đang nghĩ gì?" row and the bottom tab bar; the
// desktop has the top nav, the shortcut rail on the left, the contacts on the right and the feed column in the middle.
// Colours from the 2024 light theme: #0866FF blue, #050505 ink, #65676B grey, #F0F2F5 page and bubbles, #CED0D4 lines.
// No wordmark, no logo: the top bar's left slot holds a plain title (`ui.title`, default "Bảng feed").
import type { CSSProperties, ReactNode } from "react";
import { TypingDots } from "../chat/parts";
import {
  enterStyle,
  FollowFoot,
  MediaFill,
  mediaHeight,
  popScale,
  ReactionBadges,
  SocialAvatar,
  SocialFrame,
  SocialIcon,
  Verified,
  WithTags,
  type SocialIconName,
} from "./parts";
import { formatCount, socialPersonOf, socialStateAt, uiOf, type ShownComment, type SocialDevice, type SocialScript, type SocialState } from "./script";

export const FB = {
  blue: "#0866FF",
  ink: "#050505",
  muted: "#65676B",
  page: "#F0F2F5",
  bubble: "#F0F2F5",
  line: "#CED0D4",
  chip: "#E4E6EB",
  green: "#45BD62",
  red: "#F3425F",
  yellow: "#F7B928",
  link: "#0064D1",
} as const;

export interface FacebookPostProps {
  readonly device: SocialDevice;
  readonly script: SocialScript;
  /** Items 0..step-1 show; a fraction is the newest item's entrance. */
  readonly step: number;
  readonly scale?: number;
  readonly style?: CSSProperties;
}

/** The author line's second row: the time (or "Được tài trợ"), a dot and the public globe. */
const SubLine = (props: { readonly script: SocialScript; readonly size: number }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: props.size, color: FB.muted, lineHeight: 1.25 }}>
    <span>{props.script.sponsored === undefined ? props.script.time : uiOf(props.script, "sponsored", "Được tài trợ")}</span>
    <span>·</span>
    <SocialIcon name="globe" size={props.size - 1} color={FB.muted} weight={2} />
  </div>
);

/** The media of the post: one item full width, or the first full width and up to two more side by side under it. */
const PostMedia = (props: { readonly script: SocialScript; readonly width: number }) => {
  const media = props.script.media;
  if (media.length === 0) return null;
  const ratio = props.script.ratio ?? (media.length > 1 ? "4:5" : "1:1");
  if (media.length === 1) return <MediaFill media={media[0]} style={{ width: props.width, height: mediaHeight(props.width, ratio) }} />;
  const rest = media.slice(1, 3);
  const tileW = (props.width - 2 * (rest.length - 1)) / rest.length;
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <MediaFill media={media[0]} style={{ width: props.width, height: Math.round(props.width * 0.75) }} />
      <div style={{ display: "flex", gap: 2 }}>
        {rest.map((item, index) => (
          <div key={index} style={{ position: "relative" }}>
            <MediaFill media={item} style={{ width: tileW, height: Math.round(tileW * (rest.length === 1 ? 0.75 : 1)) }} />
            {index === rest.length - 1 && media.length > 3 ? (
              <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)", color: "#FFFFFF", fontSize: 30, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center" }}>{`+${media.length - 3}`}</div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
};

/** The sponsored link bar under the media: the site, the headline and line, and the grey button. */
const LinkBar = (props: { readonly script: SocialScript; readonly desktop: boolean }) => {
  const ad = props.script.sponsored;
  if (ad === undefined) return null;
  return (
    <div style={{ background: FB.bubble, display: "flex", alignItems: "center", gap: 12, padding: props.desktop ? "10px 16px" : "10px 12px", borderBottom: `1px solid ${FB.line}` }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        {ad.domain === undefined ? null : <div style={{ fontSize: 12.5, color: FB.muted, textTransform: "uppercase", lineHeight: 1.3 }}>{ad.domain}</div>}
        {ad.headline === undefined ? null : <div style={{ fontSize: props.desktop ? 16 : 15, fontWeight: 600, color: FB.ink, lineHeight: 1.3 }}>{ad.headline}</div>}
        {ad.description === undefined ? null : <div style={{ fontSize: 14, color: FB.muted, lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ad.description}</div>}
      </div>
      <div style={{ height: 36, padding: "0 14px", borderRadius: 6, background: FB.chip, color: FB.ink, fontSize: 15, fontWeight: 600, display: "flex", alignItems: "center", flexShrink: 0 }}>{ad.cta}</div>
    </div>
  );
};

/** One button of the action row: its icon and word, blue when on. */
const Action = (props: { readonly icon: SocialIconName; readonly label: string; readonly on?: number; readonly desktop: boolean }) => {
  const on = (props.on ?? 0) >= 0.5;
  const color = on ? FB.blue : FB.muted;
  return (
    <div style={{ flex: 1, height: props.desktop ? 36 : 40, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, color, fontSize: 15, fontWeight: 600 }}>
      <span style={{ transform: `scale(${popScale(props.on ?? 0)})`, display: "block" }}>
        <SocialIcon name={props.icon} size={20} color={color} weight={1.9} fill={on && props.icon === "thumb"} />
      </span>
      {props.label}
    </div>
  );
};

/** A comment: the avatar, the grey bubble with the name and words, the heart count on its corner, the small row under it. */
const Comment = (props: { readonly script: SocialScript; readonly shown: ShownComment; readonly desktop: boolean }) => {
  const { item, enter } = props.shown;
  const person = socialPersonOf(props.script, item.from);
  const reply = item.kind === "comment" && item.reply === true;
  const size = reply ? 24 : 32;
  return (
    <div style={{ ...enterStyle(enter), display: "flex", gap: 6, marginLeft: reply ? 40 : 0, marginTop: 8 }}>
      <SocialAvatar person={person} size={size} />
      <div style={{ minWidth: 0, maxWidth: props.desktop ? 470 : 300, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        {item.kind === "typing" ? (
          <div style={{ background: FB.bubble, borderRadius: 18, padding: "12px 14px", display: "flex" }}>
            <TypingDots color={FB.muted} size={7} />
          </div>
        ) : (
          <>
            <div style={{ position: "relative", background: FB.bubble, borderRadius: 18, padding: "8px 12px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 600, color: FB.ink, lineHeight: 1.3 }}>
                {person.name}
                {person.verified === true ? <Verified size={12} color={FB.blue} /> : null}
                {item.from === props.script.author ? (
                  <span style={{ marginLeft: 2, fontSize: 12, fontWeight: 500, color: FB.muted }}>{uiOf(props.script, "author", "Tác giả")}</span>
                ) : null}
              </div>
              <div style={{ fontSize: 15, color: FB.ink, lineHeight: 1.33 }}>{item.text}</div>
              {item.likes === undefined || item.likes <= 0 ? null : (
                <div style={{ position: "absolute", right: -10, bottom: -9, height: 20, padding: "0 4px 0 2px", borderRadius: 10, background: "#FFFFFF", boxShadow: "0 1px 3px rgba(0,0,0,0.2)", display: "flex", alignItems: "center", gap: 3, fontSize: 13, color: FB.muted }}>
                  <ReactionBadges size={16} kinds={["like"]} />
                  {item.likes > 1 ? formatCount(item.likes) : null}
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: 14, padding: "3px 12px 0", fontSize: 12.5, color: FB.muted, fontWeight: 600 }}>
              <span style={{ fontWeight: 400 }}>{item.time ?? uiOf(props.script, "justNow", "Vừa xong")}</span>
              <span>{uiOf(props.script, "like", "Thích")}</span>
              <span>{uiOf(props.script, "reply", "Trả lời")}</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/** The post card: author, words, media, link bar, counts, the action row and the comments under it. */
const PostCard = (props: { readonly script: SocialScript; readonly state: SocialState; readonly width: number; readonly desktop: boolean }) => {
  const { script, state, desktop } = props;
  const author = socialPersonOf(script, script.author);
  const me = socialPersonOf(script, script.me);
  const pad = desktop ? 16 : 12;
  const stats: string[] = [];
  if (state.comments > 0) stats.push(`${formatCount(state.comments)} ${uiOf(script, "comments", "bình luận")}`);
  if (state.shares > 0) stats.push(`${formatCount(state.shares)} ${uiOf(script, "shares", "lượt chia sẻ")}`);
  return (
    <div style={{ width: props.width, background: "#FFFFFF", borderRadius: desktop ? 8 : 0, boxShadow: desktop ? "0 1px 2px rgba(0,0,0,0.2)" : undefined, overflow: "hidden", flexShrink: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, padding: `12px ${pad}px 0` }}>
        <SocialAvatar person={author} size={40} edge="rgba(0,0,0,0.1)" />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 15, fontWeight: 600, color: FB.ink, lineHeight: 1.33 }}>
            <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{author.name}</span>
            {author.verified === true ? <Verified size={14} color={FB.blue} /> : null}
          </div>
          <SubLine script={script} size={13} />
        </div>
        <SocialIcon name="more" size={22} color={FB.muted} weight={3} />
        <SocialIcon name="close" size={20} color={FB.muted} weight={2} style={{ marginLeft: 14 }} />
      </div>
      <div style={{ padding: `8px ${pad}px 12px`, fontSize: 15, color: FB.ink, lineHeight: 1.34, whiteSpace: "pre-wrap" }}>
        <WithTags text={script.text} tags={script.hashtags} tagColor={FB.link} tagWeight={400} />
      </div>
      <PostMedia script={script} width={props.width} />
      <LinkBar script={script} desktop={desktop} />
      <div style={{ display: "flex", alignItems: "center", padding: `10px ${pad}px`, fontSize: 15, color: FB.muted, gap: 6 }}>
        {state.likes > 0 ? (
          <>
            <ReactionBadges size={18} />
            <span style={{ whiteSpace: "nowrap" }}>{desktop && state.liked >= 0.5 && state.likes > 1 ? `${uiOf(script, "youAnd", "Bạn và")} ${formatCount(state.likes - 1)} ${uiOf(script, "others", "người khác")}` : formatCount(state.likes)}</span>
          </>
        ) : null}
        <span style={{ flex: 1 }} />
        <span style={{ whiteSpace: "nowrap" }}>{stats.join(desktop ? " · " : "  ")}</span>
      </div>
      <div style={{ margin: `0 ${pad}px`, borderTop: `1px solid ${FB.line}`, display: "flex", padding: "2px 0" }}>
        <Action icon="thumb" label={uiOf(script, "like", "Thích")} on={state.liked} desktop={desktop} />
        <Action icon="oval" label={uiOf(script, "comment", "Bình luận")} desktop={desktop} />
        <Action icon="sendBubble" label={uiOf(script, "send", "Gửi")} desktop={desktop} />
        <Action icon="shareCurve" label={uiOf(script, "share", "Chia sẻ")} desktop={desktop} />
      </div>
      {state.shown.length === 0 && !desktop ? null : (
        <div style={{ borderTop: `1px solid ${FB.line}`, margin: `0 ${pad}px`, padding: "4px 0 12px" }}>
          {state.shown.length > 1 ? (
            <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 15, fontWeight: 600, color: FB.muted, padding: "6px 0 0" }}>
              {uiOf(script, "relevant", "Phù hợp nhất")}
              <SocialIcon name="chevronDown" size={16} color={FB.muted} weight={2.4} />
            </div>
          ) : null}
          {state.shown.map((shown) => (
            <Comment key={shown.index} script={script} shown={shown} desktop={desktop} />
          ))}
          {desktop ? (
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12 }}>
              <SocialAvatar person={me} size={32} />
              <div style={{ flex: 1, height: 36, borderRadius: 18, background: FB.bubble, display: "flex", alignItems: "center", padding: "0 12px", fontSize: 15, color: FB.muted }}>
                {uiOf(script, "commentHint", "Viết bình luận công khai...")}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

/** The "Bạn đang nghĩ gì?" row: the avatar, the round field and the green picture. */
const Composer = (props: { readonly script: SocialScript; readonly desktop: boolean }) => {
  const me = socialPersonOf(props.script, props.script.me);
  const hint = uiOf(props.script, "composer", "Bạn đang nghĩ gì?");
  if (!props.desktop) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", background: "#FFFFFF", flexShrink: 0 }}>
        <SocialAvatar person={me} size={40} />
        <div style={{ flex: 1, height: 38, borderRadius: 19, border: `1px solid ${FB.line}`, display: "flex", alignItems: "center", padding: "0 14px", fontSize: 16, color: FB.ink }}>{hint}</div>
        <SocialIcon name="picture" size={26} color={FB.green} weight={2} />
      </div>
    );
  }
  const button = (name: SocialIconName, color: string, label: string) => (
    <div style={{ flex: 1, height: 40, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, fontSize: 15, fontWeight: 600, color: FB.muted }}>
      <SocialIcon name={name} size={24} color={color} weight={2.2} />
      {label}
    </div>
  );
  return (
    <div style={{ background: "#FFFFFF", borderRadius: 8, boxShadow: "0 1px 2px rgba(0,0,0,0.2)", padding: "12px 16px 10px", flexShrink: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, paddingBottom: 12, borderBottom: `1px solid ${FB.line}` }}>
        <SocialAvatar person={me} size={40} />
        <div style={{ flex: 1, height: 40, borderRadius: 20, background: FB.bubble, display: "flex", alignItems: "center", padding: "0 12px", fontSize: 17, color: FB.muted }}>{`${hint.replace(/\?$/, "")}, ${me.name.split(" ").slice(-1)[0] ?? ""}?`}</div>
      </div>
      <div style={{ display: "flex", paddingTop: 8 }}>
        {button("video", FB.red, uiOf(props.script, "live", "Video trực tiếp"))}
        {button("picture", FB.green, uiOf(props.script, "photo", "Ảnh/video"))}
        {button("friends", FB.yellow, uiOf(props.script, "feeling", "Cảm xúc/hoạt động"))}
      </div>
    </div>
  );
};

/** The phone's bottom tab bar: six icons with their words, the first blue. */
const TabBar = (props: { readonly script: SocialScript }) => {
  const tabs: ReadonlyArray<readonly [SocialIconName, string]> = [
    ["home", uiOf(props.script, "tabHome", "Trang chủ")],
    ["video", uiOf(props.script, "tabVideo", "Video")],
    ["friends", uiOf(props.script, "tabFriends", "Bạn bè")],
    ["shop", uiOf(props.script, "tabShop", "Marketplace")],
    ["bell", uiOf(props.script, "tabBell", "Thông báo")],
    ["menu", uiOf(props.script, "tabMenu", "Menu")],
  ];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 84, background: "#FFFFFF", borderTop: `1px solid ${FB.chip}`, display: "flex", padding: "6px 4px 0", boxSizing: "border-box", zIndex: 3 }}>
      {tabs.map(([name, label], index) => {
        const color = index === 0 ? FB.blue : FB.muted;
        return (
          <div key={name} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, fontSize: 10.5, fontWeight: index === 0 ? 600 : 500, color }}>
            <SocialIcon name={name} size={26} color={color} weight={index === 0 ? 2.2 : 1.8} fill={index === 0 && name === "home"} />
            {label}
          </div>
        );
      })}
    </div>
  );
};

/** A round grey button with an icon (the top bars' buttons). */
const RoundButton = (props: { readonly name: SocialIconName; readonly size: number; readonly icon?: number; readonly bg?: string; readonly color?: string; readonly fill?: boolean }) => (
  <div style={{ width: props.size, height: props.size, borderRadius: props.size / 2, background: props.bg ?? FB.chip, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
    <SocialIcon name={props.name} size={props.icon ?? 20} color={props.color ?? FB.ink} weight={2.1} fill={props.fill} />
  </div>
);

/** The phone app: top bar, the feed (composer, the post, its comments) under it, the tab bar at the foot. */
const PhoneFeed = (props: { readonly script: SocialScript; readonly state: SocialState }) => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 54, height: 48, display: "flex", alignItems: "center", gap: 8, padding: "0 12px 0 14px", background: "#FFFFFF", zIndex: 2 }}>
      <span style={{ flex: 1, fontSize: 26, fontWeight: 700, color: FB.ink, letterSpacing: -0.6 }}>{uiOf(props.script, "title", "Bảng feed")}</span>
      <RoundButton name="plus" size={36} />
      <RoundButton name="search" size={36} />
      <RoundButton name="sendBubble" size={36} />
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 102, bottom: 84, background: FB.line }}>
      <FollowFoot>
        <Composer script={props.script} desktop={false} />
        <div style={{ height: 6, flexShrink: 0 }} />
        <PostCard script={props.script} state={props.state} width={390} desktop={false} />
        <div style={{ flex: 1, background: "#FFFFFF", marginTop: 6 }} />
      </FollowFoot>
    </div>
    <TabBar script={props.script} />
  </>
);

/** One shortcut of the desktop's left rail: a tinted round icon (or the avatar) and its word. */
const Shortcut = (props: { readonly icon: ReactNode; readonly label: string }) => (
  <div style={{ height: 52, display: "flex", alignItems: "center", gap: 12, padding: "0 8px", fontSize: 15, fontWeight: 500, color: FB.ink }}>
    {props.icon}
    {props.label}
  </div>
);

/** The desktop site: top nav, rails and the feed column. */
const DesktopFeed = (props: { readonly script: SocialScript; readonly state: SocialState }) => {
  const { script } = props;
  const me = socialPersonOf(script, script.me);
  const contacts = Object.keys(script.people).filter((id) => id !== script.me && id !== script.author);
  const tinted = (name: SocialIconName, color: string) => <RoundButton name={name} size={36} bg={`${color}22`} color={color} icon={20} />;
  const tabs: ReadonlyArray<SocialIconName> = ["home", "video", "shop", "friends", "compass"];
  return (
    <>
      {/* the top nav */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 56, background: "#FFFFFF", boxShadow: "0 1px 2px rgba(0,0,0,0.1)", display: "flex", alignItems: "center", padding: "0 16px", zIndex: 2 }}>
        <div style={{ width: 240, height: 40, borderRadius: 20, background: FB.bubble, display: "flex", alignItems: "center", gap: 8, padding: "0 12px", fontSize: 15, color: FB.muted, boxSizing: "border-box" }}>
          <SocialIcon name="search" size={16} color={FB.muted} weight={2.4} />
          {uiOf(script, "search", "Tìm kiếm")}
        </div>
        <div style={{ position: "absolute", left: "50%", marginLeft: -280, width: 560, height: 56, display: "flex" }}>
          {tabs.map((name, index) => (
            <div key={name} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", position: "relative" }}>
              <SocialIcon name={name} size={26} color={index === 0 ? FB.blue : FB.muted} weight={2} fill={index === 0 && name === "home"} />
              {index === 0 ? <div style={{ position: "absolute", left: 4, right: 4, bottom: 0, height: 3, background: FB.blue, borderRadius: "3px 3px 0 0" }} /> : null}
            </div>
          ))}
        </div>
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <RoundButton name="grid" size={40} icon={22} />
          <RoundButton name="sendBubble" size={40} />
          <RoundButton name="bell" size={40} />
          <SocialAvatar person={me} size={40} />
        </div>
      </div>
      {/* the shortcut rail */}
      <div style={{ position: "absolute", left: 0, top: 56, bottom: 0, width: 300, padding: "16px 8px", boxSizing: "border-box" }}>
        <Shortcut icon={<SocialAvatar person={me} size={36} />} label={me.name} />
        <Shortcut icon={tinted("friends", "#1B74E4")} label={uiOf(script, "navFriends", "Bạn bè")} />
        <Shortcut icon={tinted("clock", "#1B74E4")} label={uiOf(script, "navMemories", "Kỷ niệm")} />
        <Shortcut icon={tinted("saved", "#A033FF")} label={uiOf(script, "navSaved", "Đã lưu")} />
        <Shortcut icon={tinted("friends", "#0EA5E9")} label={uiOf(script, "navGroups", "Nhóm")} />
        <Shortcut icon={tinted("video", "#1B74E4")} label={uiOf(script, "navVideo", "Video")} />
        <Shortcut icon={tinted("shop", "#1B74E4")} label={uiOf(script, "navShop", "Marketplace")} />
        <Shortcut icon={tinted("list", "#1B74E4")} label={uiOf(script, "navFeeds", "Bảng feed")} />
        <Shortcut icon={<RoundButton name="chevronDown" size={36} />} label={uiOf(script, "navMore", "Xem thêm")} />
      </div>
      {/* the contacts */}
      <div style={{ position: "absolute", right: 0, top: 56, bottom: 0, width: 300, padding: "20px 16px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 17, fontWeight: 600, color: FB.muted, marginBottom: 8 }}>
          <span style={{ flex: 1 }}>{uiOf(script, "contacts", "Người liên hệ")}</span>
          <SocialIcon name="search" size={18} color={FB.muted} weight={2.2} />
          <SocialIcon name="more" size={20} color={FB.muted} weight={3} style={{ marginLeft: 16 }} />
        </div>
        {contacts.map((id) => {
          const person = socialPersonOf(script, id);
          return (
            <div key={id} style={{ height: 52, display: "flex", alignItems: "center", gap: 12, fontSize: 15, fontWeight: 500, color: FB.ink }}>
              <span style={{ position: "relative" }}>
                <SocialAvatar person={person} size={36} />
                <span style={{ position: "absolute", right: -1, bottom: -1, width: 12, height: 12, borderRadius: 6, background: "#31A24C", border: `2px solid ${FB.page}`, boxSizing: "border-box" }} />
              </span>
              {person.name}
            </div>
          );
        })}
      </div>
      {/* the feed column */}
      <div style={{ position: "absolute", left: 300, right: 300, top: 56, bottom: 0 }}>
        <FollowFoot style={{ alignItems: "center" }}>
          <div style={{ width: 590, display: "flex", flexDirection: "column", gap: 16, padding: "20px 0" }}>
            <Composer script={script} desktop />
            <PostCard script={script} state={props.state} width={590} desktop />
          </div>
        </FollowFoot>
      </div>
    </>
  );
};

/** One Facebook post at a step, on the phone app or the desktop site. */
export const FacebookPost = (props: FacebookPostProps) => {
  const state = socialStateAt(props.script, props.step, "facebook");
  return (
    <SocialFrame device={props.device} bg={props.device === "phone" ? "#FFFFFF" : FB.page} clock={props.script.clock} scale={props.scale} style={props.style} statusBg="#FFFFFF">
      {props.device === "phone" ? <PhoneFeed script={props.script} state={state} /> : <DesktopFeed script={props.script} state={state} />}
    </SocialFrame>
  );
};
