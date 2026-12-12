// Parts every social screen shares: the media box (picture, playing clip or a drawn scene), the verified tick, the
// entrance motion, the like pop, and the line icons the apps draw that heroicons has no close match for (Instagram's
// comment and send, TikTok's filled heart, comment, bookmark and share, Facebook's reaction badges). Every icon is a plain
// shape in the current colour: no app mark, no logo.
import type { CSSProperties, ReactNode } from "react";
import { Img, OffthreadVideo } from "remotion";
import { Avatar, srcOf } from "../chat/parts";
import { DesktopWindow, PhoneFrame } from "../chat/devices";
import { PhoneStatusBar } from "../core/devices";
import type { MediaRatio, SocialMedia, SocialPerson } from "./script";

/** The font the social screens draw with: the phone's system face, Inter where it is missing. */
export const SOCIAL_FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', 'Inter Variable', Inter, 'Be Vietnam Pro', sans-serif";

/** The height of a media box of a width and a ratio. */
export const mediaHeight = (width: number, ratio: MediaRatio): number => {
  const [w, h] = ratio.split(":").map(Number) as [number, number];
  return Math.round((width * h) / w);
};

/** One media item filling its box (cover). A clip plays with the scene's frame, muted unless the script says otherwise. */
export const MediaFill = (props: { readonly media: SocialMedia | undefined; readonly style?: CSSProperties }) => {
  const fill: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };
  const media = props.media;
  return (
    <div style={{ position: "relative", overflow: "hidden", background: "#1C1E21", ...props.style }}>
      {media === undefined ? null : media.kind === "image" ? (
        <Img src={srcOf(media.file)} style={fill} />
      ) : media.kind === "video" ? (
        <OffthreadVideo src={srcOf(media.file)} startFrom={media.startFrom} muted={media.muted !== false} style={fill} />
      ) : (
        <div style={{ position: "absolute", inset: 0 }}>{media.node}</div>
      )}
    </div>
  );
};

/** A row entering: fade and a short rise (0 hidden, 1 settled). */
export const enterStyle = (enter: number, lift = 10): CSSProperties => ({ opacity: enter, transform: `translateY(${(1 - enter) * lift}px)` });

/** The like button's pop as it turns on: a quick overshoot and back. */
export const popScale = (on: number): number => (on <= 0 || on >= 1 ? 1 : 1 + 0.35 * Math.sin(on * Math.PI));

/** The blue verified tick (a scalloped badge with a check), drawn beside a name. */
export const Verified = (props: { readonly size: number; readonly color?: string }) => (
  <svg width={props.size} height={props.size} viewBox="0 0 24 24" style={{ flexShrink: 0, display: "block" }} aria-hidden="true">
    <path
      d="M12 1.5l2.4 1.8 3-.2.9 2.9 2.5 1.7-1 2.8 1 2.8-2.5 1.7-.9 2.9-3-.2L12 22.5l-2.4-1.8-3 .2-.9-2.9-2.5-1.7 1-2.8-1-2.8 2.5-1.7.9-2.9 3 .2z"
      fill={props.color ?? "#0095F6"}
    />
    <path d="M7.8 12.2l2.8 2.8 5.6-5.8" fill="none" stroke="#FFFFFF" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** A line icon in a 24 grid: the path, its size, stroke and colour; `fill` paints it solid instead. */
const Line = (props: { readonly d: string; readonly size: number; readonly color: string; readonly weight?: number; readonly fill?: boolean; readonly style?: CSSProperties }) => (
  <svg width={props.size} height={props.size} viewBox="0 0 24 24" style={{ flexShrink: 0, display: "block", ...props.style }} aria-hidden="true">
    <path
      d={props.d}
      fill={props.fill === true ? props.color : "none"}
      stroke={props.fill === true ? "none" : props.color}
      strokeWidth={props.weight ?? 2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export interface IconProps {
  readonly size: number;
  readonly color: string;
  readonly weight?: number;
  readonly fill?: boolean;
  readonly style?: CSSProperties;
}

/** The shapes, each a path in a 24 grid. */
const PATHS = {
  // a rounded heart
  heart: "M12 20.6s-8.1-4.9-8.1-10.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8.1 2.8c0 5.9-8.1 10.8-8.1 10.8z",
  // a round speech bubble with its tail at the lower left (Instagram's comment)
  bubble: "M20.7 17.4A9.6 9.6 0 1 0 17 20.9L21.6 22z",
  // the paper plane, tilted, with the fold line (Instagram's send)
  plane: "M22 3 9.2 10.1M22 3l-7.2 18-5.6-10.9L2.4 6.5z",
  // a bookmark ribbon
  bookmark: "M19.5 21 12 15.4 4.5 21V3.5h15z",
  // three dots in a row
  more: "M5 12h.01M12 12h.01M19 12h.01",
  // a plus in a rounded square (Instagram's new post)
  plusSquare: "M3.5 6.5a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3zM12 8v8M8 12h8",
  // the clapper box of reels: a rounded square, a band over the top and two slants in it, a play triangle
  reels: "M3.5 6.5a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3zM3.5 8.5h17M9 3.6l2.8 4.9M14.5 3.6l2.8 4.9M10.2 11.5v5.5l4.6-2.75z",
  // a magnifier
  search: "M10.8 18.2a7.4 7.4 0 1 0 0-14.8 7.4 7.4 0 0 0 0 14.8zM21 21l-5-5",
  // a house with a door
  home: "M3.5 10.2 12 3l8.5 7.2V20a1 1 0 0 1-1 1h-5v-6.5h-5V21h-5a1 1 0 0 1-1-1z",
  // a camera
  camera: "M3 8.5a2 2 0 0 1 2-2h2.2l1.6-2.5h6.4l1.6 2.5H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 16.8a3.8 3.8 0 1 0 0-7.6 3.8 3.8 0 0 0 0 7.6z",
  // a chevron down
  chevronDown: "m6 9 6 6 6-6",
  chevronRight: "m9 6 6 6-6 6",
  chevronLeft: "m15 6-6 6 6 6",
  close: "M6 6l12 12M18 6 6 18",
  // a thumbs-up (Facebook's like)
  thumb: "M7 10.5v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM7 10.5 11 3a2.3 2.3 0 0 1 2.6 2.4L13 9.5h5.6a2 2 0 0 1 2 2.4l-1.5 7.2a2 2 0 0 1-2 1.4H7",
  // Facebook's comment: an oval bubble
  oval: "M12 3.5c5 0 9 3.5 9 7.9s-4 7.9-9 7.9c-1.2 0-2.3-.2-3.3-.5L4 20.5l1.3-3.9C3.9 15.2 3 13.4 3 11.4 3 7 7 3.5 12 3.5z",
  // Facebook's share: an arrow leaving a curve
  shareCurve: "M14 4.5 21 11l-7 6.5v-4c-5.5 0-8.6 1.5-11 5 .8-5.5 3.6-10 11-11z",
  // Facebook's send (Messenger-like bolt in a bubble, drawn as a plain bubble with a zigzag)
  sendBubble: "M12 3c5 0 9 3.7 9 8.3s-4 8.3-9 8.3c-.9 0-1.8-.1-2.6-.4L5 21l.9-3.6C4.1 15.9 3 13.7 3 11.3 3 6.7 7 3 12 3zM7.5 13.5l3-3.2 2.3 2 3.7-3.8",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.7 3.5 5.7 3.5 9s-1 6.3-3.5 9c-2.5-2.7-3.5-5.7-3.5-9s1-6.3 3.5-9",
  // a musical note
  note: "M9 18.5V5.5l11-2v12.5M9 18.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM20 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z",
  // a TV with the live dot (TikTok's live, at top left)
  live: "M3.5 7.5h17v12h-17zM8.5 3.5l3.5 4 3.5-4",
  // people (friends)
  friends: "M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.7a3.4 3.4 0 0 1 0 6.6M17.5 14.2c2.4.6 4 2.8 4 5.8",
  // an inbox tray
  inbox: "M3 13h5l1.5 3h5l1.5-3h5M5.5 5h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6z",
  // a person
  person: "M12 11.5a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4.2 3.6-7 8-7s8 2.8 8 7",
  // a bell
  bell: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0",
  // a play triangle in a rounded screen (video tab)
  video: "M3.5 6.5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2zM10 9v6l5-3z",
  // a shop front (marketplace)
  shop: "M4 9.5 5.5 4h13L20 9.5M4 9.5c0 1.4 1.1 2.5 2.7 2.5s2.6-1.1 2.6-2.5c0 1.4 1.2 2.5 2.7 2.5s2.7-1.1 2.7-2.5c0 1.4 1 2.5 2.6 2.5S20 10.9 20 9.5M5 12v8h14v-8M10 20v-4.5h4V20",
  // three lines (menu)
  menu: "M4 6.5h16M4 12h16M4 17.5h16",
  // a compass (explore)
  compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.8 8.2l-2.1 5.5-5.5 2.1 2.1-5.5z",
  // a plus
  plus: "M12 5v14M5 12h14",
  // a picture
  picture: "M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.5 9h.01",
  // a nine-dot grid (menu on desktop)
  grid: "M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01",
  // an up / down chevron
  chevronUp: "m6 15 6-6 6 6",
  // a gift-free flag (report)
  flag: "M5 21V4h12l-2.5 4L17 12H5",
  // a tick
  check: "m5 12.5 4.5 4.5L19 7.5",
  // lines with dots (feeds)
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  // a clock (memories)
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  // the bookmark with a fold (saved)
  saved: "M6 3.5h12v17.5l-6-4.5-6 4.5z",
} as const;

export type SocialIconName = keyof typeof PATHS;

/** One icon by name. */
export const SocialIcon = (props: IconProps & { readonly name: SocialIconName }) => (
  <Line d={PATHS[props.name]} size={props.size} color={props.color} weight={props.weight} fill={props.fill} style={props.style} />
);

/** TikTok's comment: a filled bubble with three dots knocked out. */
export const FilledBubbleDots = (props: { readonly size: number; readonly color: string; readonly dots?: string }) => (
  <svg width={props.size} height={props.size} viewBox="0 0 24 24" style={{ flexShrink: 0, display: "block" }} aria-hidden="true">
    <path d="M12 2.5c5.5 0 10 3.9 10 8.8s-4.5 8.8-10 8.8c-.6 0-1.2 0-1.8-.1L5.3 22.6c-.6.3-1.2-.2-1.1-.8l.7-3.7C3 16.4 2 14 2 11.3 2 6.4 6.5 2.5 12 2.5z" fill={props.color} />
    {[8, 12, 16].map((x) => (
      <circle key={x} cx={x} cy={11.3} r={1.35} fill={props.dots ?? "rgba(0,0,0,0.35)"} />
    ))}
  </svg>
);

/** TikTok's share: a filled curved arrow bending right. */
export const FilledShare = (props: { readonly size: number; readonly color: string }) => (
  <svg width={props.size} height={props.size} viewBox="0 0 24 24" style={{ flexShrink: 0, display: "block" }} aria-hidden="true">
    <path d="M13.2 3.4c0-.7.8-1 1.3-.6l8 7.4c.4.4.4 1 0 1.3l-8 7.4c-.5.5-1.3.1-1.3-.6v-3.8c-5.4 0-8.8 1.4-11.2 5-.3.4-.9.2-.8-.3.9-6.2 4.6-10.4 12-11z" fill={props.color} />
  </svg>
);

/** Facebook's reaction badges: like (blue, thumb) and love (red, heart), overlapping with a white edge. */
export const ReactionBadges = (props: { readonly size: number; readonly kinds?: ReadonlyArray<"like" | "love" | "care"> }) => {
  const kinds = props.kinds ?? ["like", "love"];
  const s = props.size;
  const face = (kind: "like" | "love" | "care"): ReactNode => {
    switch (kind) {
      case "like":
        return (
          <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block" }}>
            <defs>
              <linearGradient id="fb-like" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#18AFFF" />
                <stop offset="1" stopColor="#0062DF" />
              </linearGradient>
            </defs>
            <circle cx={12} cy={12} r={12} fill="url(#fb-like)" />
            <path d="M8.6 11.2v6H7a.8.8 0 0 1-.8-.8v-4.4c0-.5.4-.8.8-.8zM9.6 17.2v-6.1l2.6-4.4c.3-.5 1.2-.4 1.4.3l-.4 2.9h3.2c.7 0 1.2.6 1.1 1.3l-.8 4.8c-.1.7-.7 1.2-1.3 1.2z" fill="#FFFFFF" />
          </svg>
        );
      case "love":
        return (
          <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block" }}>
            <defs>
              <linearGradient id="fb-love" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#FF6680" />
                <stop offset="1" stopColor="#E61739" />
              </linearGradient>
            </defs>
            <circle cx={12} cy={12} r={12} fill="url(#fb-love)" />
            <path d="M12 17.3s-5-3-5-6.6A2.8 2.8 0 0 1 12 9a2.8 2.8 0 0 1 5 1.7c0 3.6-5 6.6-5 6.6z" fill="#FFFFFF" />
          </svg>
        );
      case "care":
        return (
          <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block" }}>
            <circle cx={12} cy={12} r={12} fill="#F7B125" />
            <circle cx={9} cy={10} r={1.2} fill="#5B3A00" />
            <circle cx={15} cy={10} r={1.2} fill="#5B3A00" />
            <path d="M8 14c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4" fill="none" stroke="#5B3A00" strokeWidth={1.4} strokeLinecap="round" />
          </svg>
        );
    }
  };
  return (
    <span style={{ display: "inline-flex", alignItems: "center" }}>
      {kinds.map((kind, index) => (
        <span key={kind} style={{ width: s, height: s, borderRadius: s / 2, boxShadow: "0 0 0 2px #FFFFFF", marginLeft: index === 0 ? 0 : -4, position: "relative", zIndex: kinds.length - index, display: "block" }}>
          {face(kind)}
        </span>
      ))}
    </span>
  );
};

/** The gradient story ring around an avatar (the unseen-story ring of Instagram), as a CSS background. */
export const STORY_RING = "linear-gradient(45deg, #FEDA75 0%, #FA7E1E 28%, #D62976 55%, #962FBF 78%, #4F5BD5 100%)";

/** An avatar inside a ring: `ring` a CSS background (a story ring) or a solid edge colour, `gap` the white gap. */
export const Ringed = (props: { readonly size: number; readonly ring: string; readonly gap?: number; readonly gapColor?: string; readonly width?: number; readonly children: ReactNode }) => {
  const width = props.width ?? 2;
  const gap = props.gap ?? 2;
  return (
    <div style={{ width: props.size, height: props.size, borderRadius: props.size / 2, background: props.ring, padding: width, boxSizing: "border-box", flexShrink: 0 }}>
      <div style={{ width: "100%", height: "100%", borderRadius: "50%", background: props.gapColor ?? "#FFFFFF", padding: gap, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
        {props.children}
      </div>
    </div>
  );
};

/** The text with its hashtags drawn bold (or in a link colour). */
export const WithTags = (props: { readonly text: string; readonly tags?: ReadonlyArray<string>; readonly tagColor?: string; readonly tagWeight?: number }) => (
  <>
    {props.text}
    {(props.tags ?? []).map((tag) => (
      <span key={tag} style={{ color: props.tagColor, fontWeight: props.tagWeight ?? 600 }}>{` ${tag.startsWith("#") ? tag : `#${tag}`}`}</span>
    ))}
  </>
);

/** A round avatar: the person's picture filling the circle, else their initials on a soft tone (the chat skins' Avatar). */
export const SocialAvatar = (props: { readonly person: SocialPerson; readonly size: number; readonly edge?: string }) =>
  props.person.avatar === undefined ? (
    <span style={{ display: "block", borderRadius: props.size / 2, boxShadow: props.edge === undefined ? undefined : `0 0 0 1px ${props.edge}`, flexShrink: 0 }}>
      <Avatar person={props.person} size={props.size} />
    </span>
  ) : (
    <span style={{ display: "block", width: props.size, height: props.size, borderRadius: props.size / 2, overflow: "hidden", flexShrink: 0, background: "#FFFFFF", boxShadow: props.edge === undefined ? undefined : `0 0 0 1px ${props.edge}` }}>
      <Img src={srcOf(props.person.avatar)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
    </span>
  );

/**
 * The device a social screen is drawn in: on the phone the reel's thin iPhone with a bare 390x844 screen and the iOS status
 * bar on top (`dark` for a black app: white status and home bar); on the desktop a 1280x960 window with no title bar.
 * The children fill the screen (the phone's first 54 px sit under the status bar).
 */
export const SocialFrame = (props: {
  readonly device: "phone" | "desktop";
  readonly children: ReactNode;
  readonly bg: string;
  readonly dark?: boolean;
  readonly clock?: string;
  readonly scale?: number;
  readonly style?: CSSProperties;
  /** The status bar's own background on the phone (the app's top colour); none for a screen that runs under it. */
  readonly statusBg?: string;
}) =>
  props.device === "phone" ? (
    <PhoneFrame bare thin scale={props.scale} style={props.style} screenBg={props.bg} homeFg={props.dark === true ? "#FFFFFF" : "#000000"}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", fontFamily: SOCIAL_FONT, background: props.bg }}>
        {props.children}
        {props.statusBg === undefined ? null : <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 54, background: props.statusBg, zIndex: 4 }} />}
        <PhoneStatusBar time={props.clock ?? "9:41"} dark={props.dark !== true} />
      </div>
    </PhoneFrame>
  ) : (
    <DesktopWindow bar={false} scale={props.scale} style={props.style} bg={props.bg}>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", fontFamily: SOCIAL_FONT, background: props.bg }}>{props.children}</div>
    </DesktopWindow>
  );

/**
 * A scrolling column that reads from the top while its content fits and keeps its foot in view once it grows past the box
 * (the newest comment stays on screen, the top leaves). Fill a box with it.
 */
export const FollowFoot = (props: { readonly children: ReactNode; readonly style?: CSSProperties }) => (
  <div style={{ position: "absolute", inset: 0, overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end", ...props.style }}>
    <div style={{ flexShrink: 0, minHeight: "100%", display: "flex", flexDirection: "column" }}>{props.children}</div>
  </div>
);
