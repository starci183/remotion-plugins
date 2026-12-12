// Social screens: one post written once (SocialScript) and drawn as a Facebook feed post, an Instagram post, reel or
// story, or a TikTok video, on a phone or a desktop window, its comments, likes, shares and follow landing step by step.
// Look-alike layouts with plain icons: no app logo, no wordmark.
export * from "./SocialScreen";
export { FacebookPost, FB, type FacebookPostProps } from "./facebook";
export { InstagramPost, InstagramReel, InstagramStory, IG, type InstagramProps } from "./instagram";
export { TikTokVideo, TT, type TikTokVideoProps } from "./tiktok";
export * from "./parts";
export * from "./script";
