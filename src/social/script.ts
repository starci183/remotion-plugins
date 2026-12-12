// The social script: one post written once, then drawn by any social screen (Facebook feed, Instagram post / reel / story,
// TikTok video) on a phone or a desktop window. A script names its people, whose screen it is (`me`), who posted
// (`author`), the post itself (words, media, the counts it starts with) and its items in order: comments, likes, shares,
// a follow, the comment sheet opening. Item i shows from step i + 1; a scene drives `step` from its frame (`stepAt` from
// "./chat" works the same), so step may be fractional: the part after the integer is the newest item's entrance.
import type { ReactNode } from "react";

/** One person on the post. `avatar` is a URL or a file under the film's public/; without one, initials are drawn. */
export interface SocialPerson {
  readonly name: string;
  /** The short handle TikTok and Instagram show ("traicagiong.hp"); made from the name when left out. */
  readonly handle?: string;
  readonly avatar?: string;
  /** The initials' background when there is no avatar. */
  readonly color?: string;
  /** Draw the blue verified tick beside the name. */
  readonly verified?: boolean;
}

/** One picture or clip of the post. `node` is a drawn scene (any React node filling the box) for films without footage. */
export type SocialMedia =
  | { readonly kind: "image"; readonly file: string }
  | { readonly kind: "video"; readonly file: string; readonly startFrom?: number; readonly muted?: boolean }
  | { readonly kind: "node"; readonly node: ReactNode };

/** The box a feed post's media sits in (reels, stories and TikTok are always 9:16 full screen). */
export type MediaRatio = "1:1" | "4:5" | "16:9" | "1.91:1" | "9:16";

/** A paid post: the label under the name becomes "Được tài trợ" and a call-to-action bar sits under the media. */
export interface Sponsored {
  /** The button's words ("Tìm hiểu thêm", "Nhắn tin", "Mua ngay"). */
  readonly cta: string;
  /** Facebook's link bar: the site in capitals, the headline, an optional line under it. */
  readonly domain?: string;
  readonly headline?: string;
  readonly description?: string;
}

/** The counts the post has before the film's items add to them. */
export interface SocialStats {
  readonly likes: number;
  /** Comments already on the post (the shown items add to it). */
  readonly comments?: number;
  readonly shares?: number;
  readonly saves?: number;
  readonly views?: number;
}

/** Fields every item shares: the screens it shows in (all when left out). */
interface ItemBase {
  /** Only these screens draw the item (e.g. a comment only on "facebook"); the others skip it but keep the step count. */
  readonly onlyIn?: ReadonlyArray<SocialApp>;
}

/** Every kind of item a script can hold. */
export type SocialItem =
  /** A comment (`reply`: under the comment before it, indented). `likes` is its heart count. */
  | (ItemBase & { readonly kind: "comment"; readonly from: string; readonly text: string; readonly time?: string; readonly likes?: number; readonly reply?: boolean })
  /** Someone writing a comment: the dots, gone once a later item starts. */
  | (ItemBase & { readonly kind: "typing"; readonly from: string })
  /** A like: adds `count` (default 1) to the likes; from `me`, the like button turns on. */
  | (ItemBase & { readonly kind: "like"; readonly from?: string; readonly count?: number })
  | (ItemBase & { readonly kind: "share"; readonly count?: number })
  /** A save (bookmark); from `me` by default, so the bookmark turns on. */
  | (ItemBase & { readonly kind: "save"; readonly count?: number })
  /** `me` follows the author: the follow button turns to "Đang theo dõi" (or goes away on TikTok). */
  | (ItemBase & { readonly kind: "follow" })
  /** The comment sheet (reel, TikTok, Instagram post) slides up or down. */
  | (ItemBase & { readonly kind: "sheet"; readonly open: boolean })
  | (ItemBase & { readonly kind: "views"; readonly count: number });

/** A whole post with what happens to it. */
export interface SocialScript {
  readonly people: Readonly<Record<string, SocialPerson>>;
  /** Whose phone or window this is (their avatar in the composer and nav; their likes turn the buttons on). */
  readonly me: string;
  /** Who posted. */
  readonly author: string;
  /** When it was posted, as the app says it ("2 giờ", "3 ngày"). */
  readonly time: string;
  readonly text: string;
  /** Tags drawn bold after the text ("#cagiong"). */
  readonly hashtags?: ReadonlyArray<string>;
  /** The sound line on reels and TikTok ("Âm thanh gốc - traicagiong.hp"). */
  readonly audio?: string;
  /** A place under the name on Instagram. */
  readonly location?: string;
  readonly media: ReadonlyArray<SocialMedia>;
  /** The feed media box (default 4:5 on Instagram, 1:1 on Facebook). */
  readonly ratio?: MediaRatio;
  readonly sponsored?: Sponsored;
  readonly stats: SocialStats;
  /** The app's own words that are not the post (composer hint, tab names), by key; each screen has defaults. */
  readonly ui?: Readonly<Record<string, string>>;
  /** How far the clip or story has played (0..1) for the progress bars; the screens default to a third. */
  readonly played?: number;
  /** The phone's clock. */
  readonly clock?: string;
  readonly items: ReadonlyArray<SocialItem>;
}

/** The screens a post can be drawn as. */
export type SocialApp = "facebook" | "instagram" | "instagram-reel" | "instagram-story" | "tiktok";

/** The two devices. */
export type SocialDevice = "phone" | "desktop";

/** The step at which every item has shown. */
export const finalSocialStep = (script: SocialScript): number => script.items.length;

/** How far item `index` has entered at `step` (0 hidden, 1 settled). */
const entrance = (step: number, index: number): number => Math.max(0, Math.min(1, step - index));

/** One comment on screen with its entrance. */
export interface ShownComment {
  readonly item: Extract<SocialItem, { readonly kind: "comment" | "typing" }>;
  readonly index: number;
  readonly enter: number;
}

/** Everything a screen draws at one step. */
export interface SocialState {
  readonly likes: number;
  readonly comments: number;
  readonly shares: number;
  readonly saves: number;
  readonly views: number;
  /** How far `me`'s like has landed (0 off, 1 on): the button pops as it turns on. */
  readonly liked: number;
  readonly saved: number;
  readonly followed: number;
  /** How far the comment sheet is up (0 down, 1 up). */
  readonly sheet: number;
  /** The comments and typing rows in order (a typing row only while it is the newest item). */
  readonly shown: ReadonlyArray<ShownComment>;
}

/** The state of a post at a step for one screen. A count lands when its item is halfway in. */
export const socialStateAt = (script: SocialScript, step: number, app: SocialApp): SocialState => {
  const live = script.items
    .map((item, index) => ({ item, index, enter: entrance(step, index) }))
    .filter((entry) => entry.enter > 0 && (entry.item.onlyIn === undefined || entry.item.onlyIn.includes(app)));
  const newest = script.items.reduce((last, _item, index) => (entrance(step, index) > 0 ? index : last), -1);
  const landed = (enter: number): number => (enter >= 0.5 ? 1 : 0);
  let likes = script.stats.likes;
  let shares = script.stats.shares ?? 0;
  let saves = script.stats.saves ?? 0;
  let views = script.stats.views ?? 0;
  let comments = script.stats.comments ?? 0;
  let liked = 0;
  let saved = 0;
  let followed = 0;
  let sheet = 0;
  const shown: ShownComment[] = [];
  for (const { item, index, enter } of live) {
    switch (item.kind) {
      case "comment":
        comments += landed(enter);
        shown.push({ item, index, enter });
        break;
      case "typing":
        if (index === newest) shown.push({ item, index, enter });
        break;
      case "like":
        likes += (item.count ?? 1) * landed(enter);
        if (item.from === script.me) liked = enter;
        break;
      case "share":
        shares += (item.count ?? 1) * landed(enter);
        break;
      case "save":
        saves += (item.count ?? 1) * landed(enter);
        saved = enter;
        break;
      case "follow":
        followed = enter;
        break;
      case "sheet":
        sheet = item.open ? enter : 1 - enter;
        break;
      case "views":
        views += item.count * landed(enter);
        break;
    }
  }
  return { likes, comments, shares, saves, views, liked, saved, followed, sheet, shown };
};

/** The person behind an id; an unknown id reads as its own name so a typo still shows. */
export const socialPersonOf = (script: SocialScript, id: string): SocialPerson => script.people[id] ?? { name: id };

/** A handle from a person: their own, else the name without marks and spaces ("Trại cá Hồng Phát" gives "traicahongphat"). */
export const handleOf = (person: SocialPerson): string =>
  person.handle ??
  person.name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^A-Za-z0-9._]/g, "")
    .toLowerCase();

/** A count the Vietnamese apps' way: 999, 1.234 (Instagram likes) or short (1,2K, 12K, 1,5 Tr). */
export const formatCount = (value: number, style: "full" | "short" = "short"): string => {
  const whole = Math.max(0, Math.round(value));
  if (style === "full" || whole < 1000) return String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const short = (n: number, unit: string): string => `${(Math.floor(n * 10) / 10).toFixed(n < 10 ? 1 : 0).replace(/\.0$/, "").replace(".", ",")}${unit}`;
  return whole < 1_000_000 ? short(whole / 1000, "K") : short(whole / 1_000_000, " Tr");
};

/** A word from the script's `ui`, else the screen's default. */
export const uiOf = (script: SocialScript, key: string, fallback: string): string => script.ui?.[key] ?? fallback;
