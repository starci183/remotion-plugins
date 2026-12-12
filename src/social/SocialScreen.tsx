// One post drawn as any social screen, the way ChatScreen draws a chat as any app:
//   <SocialScreen app="tiktok" device="phone" script={post} step={stepAt(frame, [20, 50, 80])} />
// Each screen is also exported on its own (FacebookPost, InstagramPost, InstagramReel, InstagramStory, TikTokVideo).
import type { CSSProperties, ReactNode } from "react";
import { FacebookPost } from "./facebook";
import { InstagramPost, InstagramReel, InstagramStory } from "./instagram";
import type { SocialApp, SocialDevice, SocialScript } from "./script";
import { TikTokVideo } from "./tiktok";

export interface SocialScreenProps {
  readonly app: SocialApp;
  /** "desktop" only where SOCIAL_DEVICES lists it; the phone-only screens draw the phone either way. */
  readonly device: SocialDevice;
  readonly script: SocialScript;
  /** Items 0..step-1 show; a fraction is the newest item's entrance. */
  readonly step: number;
  /** Uniform scale (1 = 402x856 phone, 1280x960 window). */
  readonly scale?: number;
  readonly style?: CSSProperties;
}

/** The devices each screen has: the reel and the story are phone screens only. */
export const SOCIAL_DEVICES = {
  facebook: ["phone", "desktop"],
  instagram: ["phone", "desktop"],
  "instagram-reel": ["phone"],
  "instagram-story": ["phone"],
  tiktok: ["phone", "desktop"],
} as const satisfies Record<SocialApp, ReadonlyArray<SocialDevice>>;

/** Every screen id, in order. */
export const SOCIAL_APPS = Object.keys(SOCIAL_DEVICES) as ReadonlyArray<SocialApp>;

/** One post at a step in the chosen screen and device. */
export const SocialScreen = (props: SocialScreenProps): ReactNode => {
  const common = { script: props.script, step: props.step, scale: props.scale, style: props.style };
  switch (props.app) {
    case "facebook":
      return <FacebookPost device={props.device} {...common} />;
    case "instagram":
      return <InstagramPost device={props.device} {...common} />;
    case "instagram-reel":
      return <InstagramReel {...common} />;
    case "instagram-story":
      return <InstagramStory {...common} />;
    case "tiktok":
      return <TikTokVideo device={props.device} {...common} />;
  }
};
