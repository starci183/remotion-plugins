# @starci/remotion-plugins

Remotion pieces for product films that show real apps at work, drawn pixel for pixel:

- an iPhone and a desktop browser to put screens in;
- a pointer that glides and presses, a spotlight with confetti, links and shines;
- a camera that follows a flow step by step;
- voice lines kept in step with the picture, and captions (phụ đề);
- chat apps as skins (Zalo, Messenger, Telegram, a Claude-style and a ChatGPT-style assistant), on a phone or a desktop window;
- social screens (a Facebook feed post, an Instagram post, reel and story, a TikTok video), on a phone or a desktop window;
- the Vietnamese tools a shop uses (Zalo OA chat, Gmail, VietinBank receipt, MISA books, a CRM record) and payments (MoMo,
  ZaloPay, a generic wallet, SePay);
- a generic bank app, a generic e-wallet app and the phone system around them (lock screen, push banner, notification
  shade, home screen, app open).

Every piece is a pure function of the Remotion frame: the same frame always draws the same picture, so a film can seek,
retime or pause anywhere. All sample data is made up.

```
npm install @starci/remotion-plugins
```

Peer dependencies: `react` 18 or later, `remotion` 4.

## Entries

| import | what |
|---|---|
| `@starci/remotion-plugins` | frames (`progress`, `rise`, `arrive`, `typed`, `roll`, `countTo`, `formatVnd`), `Glyph`, `PhoneFrame`, `BrowserFrame`, `Pointer`, `Tap`, `Burst`, `Confetti`, `Spotlight`, `Link`, `DeviceShine`, `Camera`, `cameraAt`, `followSteps`, `voiceStarts`, `voiceShift`, `VoiceTrack`, `Caption`, `ReelTheme` / `DEFAULT_THEME` |
| `@starci/remotion-plugins/providers` | `PROVIDERS`, `setProviderAssetResolver`, `ProviderLogo`, `AppIcon`; `ZaloChatScreen`, `GmailScreen`, `BankReceiptScreen`, `MisaBooksScreen`, `CrmRecordScreen`, `WalletPayFlow` (`MOMO_LOOK`, `ZALOPAY_LOOK`, `GENERIC_WALLET_LOOK`), `SePayScreen`, `HomeScreen`, `ToolPhone` |
| `@starci/remotion-plugins/chat` | `ChatGptWindow`, `ClaudeWindow` (the landing's windows: `frame`, `words`, `at`, `stage`), `ChatScreen`, `ChatScript`, `stepAt`, `SKINS` (`zalo`, `telegram`, `messenger`, `claude`, `chatgpt`), the `Skin` type to add your own |
| `@starci/remotion-plugins/phone` | `ToolPhone` (the landing's phone of a shop's tools: chat, mail, bank, books, CRM), `isStatusInkDark`, `ToolScreen`, `ToolPhoneWords`, `TOOL_PHONE_DARK` |
| `@starci/remotion-plugins/phone/bank` | `BankTransferFlow`, `BankHome`, `BankConfirm`, `BankSuccess`, `BankHistory`, `BankBalanceChange`, `GREEN_BANK`, `PURPLE_BANK` |
| `@starci/remotion-plugins/phone/wallet` | `WalletFlow`, `WalletHome`, `WalletScan`, `WalletConfirm`, `WalletSuccess`, `WalletHistory` |
| `@starci/remotion-plugins/phone/system` | `StatusBar`, `LockScreen`, `PushBanner`, `NotificationShade`, `HomeScreen`, `AppSwitch`, preset `PhoneApp`s |
| `@starci/remotion-plugins/social` | `SocialScreen` (`app`: `facebook`, `instagram`, `instagram-reel`, `instagram-story`, `tiktok`), `FacebookPost`, `InstagramPost`, `InstagramReel`, `InstagramStory`, `TikTokVideo`, `SocialScript`, `socialStateAt`, `SOCIAL_DEVICES` |
| `@starci/remotion-plugins/fonts` | loads Inter, Be Vietnam Pro and Source Serif 4 into the render (import once) |

## What is copied from where

The ChatGPT and Claude desktop apps, Zalo on the phone, and the payment screens (amount on the pad, ticket to confirm,
receipt) behind `WalletPayFlow`, `BankTransferFlow` and `WalletFlow` are pixel copies of an approved product landing's demo
reels: same fonts, colours and spacing. Words that are not messages (the composer hint, the model picker, the sidebar) come
from `ChatScript.ui`, with defaults. The Messenger and Telegram skins, the ChatGPT and Claude phone looks, the Zalo desktop and
the bank history / balance and wallet history screens have no such reference and keep their own drawing.

## Logos and trademarks

The package ships **no logo files**. MoMo, ZaloPay, SePay, Zalo, VietinBank, MISA, Gmail and the other names belong to their
owners. Without logos every provider draws its name as a word tile in its colour. A film that has the right to show the
real logos puts them in its own `public/` and registers them once:

```ts
import { staticFile } from "remotion";
import { setProviderAssetResolver } from "@starci/remotion-plugins/providers";

setProviderAssetResolver((file, kind) => staticFile(`${kind === "logo" ? "logos" : "pictures"}/${file}`)); // logos: "momo.png", "zalo.svg", ...
```

The assistant skins and the bank, wallet and phone-system screens use no vendor mark at all.

## A phone that shows the tools at work

```tsx
import { useCurrentFrame } from "remotion";
import "@starci/remotion-plugins/fonts";
import { PhoneFrame } from "@starci/remotion-plugins";
import { ToolPhone, isStatusInkDark, type PhoneScreen } from "@starci/remotion-plugins/providers";

const screens: PhoneScreen[] = [
  { app: "zalo", at: 8, words: { title: "Chị Lan", sub: "Vừa truy cập", time: "14:02", field: "Tin nhắn", tag: "", reply: "", forward: "", lines: [{ side: "in", text: "Shop ơi bó hồng 20 bông giá bao nhiêu ạ?" }] } },
  { app: "momo", at: 120, words: walletWords }, // amount typed, ticket confirmed, receipt
  { app: "sepay", at: 280, words: sepayWords }, // the credit lands
];

export const Scene = () => {
  const frame = useCurrentFrame();
  return (
    <PhoneFrame x={1340} y={70} width={440} time="14:06" darkStatus={isStatusInkDark(screens, frame)}>
      <ToolPhone frame={frame} screens={screens} />
    </PhoneFrame>
  );
};
```

- Each screen is drawn at 390 x 848 and animates from its own `at`; `PhoneFrame` scales it to its width.
- The same app slides on in place; a new app opens out of its icon on the home screen (`home` picks the icons).
- `dark` gives Zalo, Gmail and the CRM their dark look.

## One chat, any app

```tsx
import { ChatScreen, stepAt, type ChatScript } from "@starci/remotion-plugins/chat";

const chat: ChatScript = {
  people: { khach: { name: "Anh Bảy" }, shop: { name: "Trại cá giống Hồng Phát" } },
  me: "khach",
  startClock: "21:40",
  items: [
    { kind: "text", from: "khach", time: "21:40", text: "Cá rô phi giống bao nhiêu một ký vậy em?" },
    { kind: "typing", from: "shop" },
    { kind: "text", from: "shop", time: "21:41", text: "Dạ 180.000đ một ký anh ạ." },
  ],
};

<ChatScreen app="zalo" device="phone" script={chat} step={stepAt(frame, [20, 60, 90])} />;
```

`app` is `zalo`, `telegram`, `messenger`, `claude` or `chatgpt`; `device` is `phone` or `desktop`. A skin only paints
(header, bubble, composer, background); add one with a file like `src/chat/skins/zalo.tsx` and a line in the registry.

## One post, any social screen

```tsx
import { stepAt } from "@starci/remotion-plugins/chat";
import { SocialScreen, type SocialScript } from "@starci/remotion-plugins/social";

const post: SocialScript = {
  people: { me: { name: "Anh Bảy" }, shop: { name: "Trại cá giống Hồng Phát", verified: true } },
  me: "me",
  author: "shop",
  time: "2 giờ",
  text: "Lứa rô phi đơn tính mới về sáng nay.",
  media: [{ kind: "video", file: "farm/pond.mp4" }],
  stats: { likes: 1248, comments: 36, shares: 12 },
  items: [
    { kind: "comment", from: "me", text: "Giữ cho anh 5 ký nha." },
    { kind: "like", from: "me" },
    { kind: "sheet", open: true },
  ],
};

<SocialScreen app="tiktok" device="phone" script={post} step={stepAt(frame, [20, 50, 80])} />;
```

Items land in order like a chat: `comment` (with `reply` to indent it), `typing`, `like` (from `me` turns the button on),
`share`, `save`, `follow`, `views`, and `sheet` to slide the comment sheet up or down. `sponsored` turns the post into a paid
one (Được tài trợ, the call-to-action bar). Media are pictures, clips (they play with the scene) or any drawn React node.
The reel and the story are phone-only; the others take `device="desktop"` too. Look-alike layouts with plain icons: no app
logo, no wordmark.

## Pointer, spotlight, confetti, links, captions

```tsx
<Pointer frame={f} target={{ x: 875, y: 754 }} beat={{ glide: [130, 152], press: 158, gone: 174, isBurst: true }} />
<Spotlight frame={f} box={{ x: 1355, y: 200, width: 397, height: 241 }} from={640} to={740} />
<Link frame={f} at={186} from={stepOnStage} to={phoneEdge} width={1920} height={1080} />
<Caption frame={f} cues={[{ from: 14, text: "Khách hỏi giá trên Zalo." }, { from: 110, text: "Chủ tiệm chỉ việc duyệt." }]} />
```

Colours come from a `ReelTheme` (`DEFAULT_THEME`, blue): pass `theme` to use your brand's.

## A camera that follows the steps

```tsx
const shots = followSteps(steps.map((s) => ({ at: s.at, x: s.cx, y: s.cy })), 1.15);
<Camera frame={f} shots={shots} width={944} height={760}>{canvas}</Camera>
```

`cameraAt(frame, shots)` gives the same position, to place overlays on the stage.

## Voice in step with the picture

```ts
const seconds = [3.2, 4.1, 5.0]; // measured once from the MP3s
const starts = voiceStarts([10, 160, 280], seconds, 30); // each line at its beat, or after the line before
const at = voiceShift([10, 160, 280], starts); // at(200) moves a picture beat by how late its line started
<VoiceTrack lines={[{ src: staticFile("voice/1.mp3"), seconds: 3.2 }, ...]} starts={starts} fps={30} />;
```

## Example

```
npm install
npm run typecheck
npm run build
npm run studio           # every composition below
npm run example:render   # out/plugins-demo.mp4
```

- `plugins-demo`: a made-up flower shop's order. The customer asks on Zalo, the order flow lights step by step with the
  camera on it, the owner presses Duyệt, the phone shows the Zalo reply, the MoMo payment, SePay's credit, the MISA entry,
  the Gmail invoice and the CRM record, lit with confetti; captions run along.
- `chat-sheet`: one script in every chat skin, phone and desktop.
- `social-sheet`, `social-sheet-ads`: one post in every social screen, phone and desktop, plain and sponsored.
- `bank-sheet`, `wallet-sheet`, `phone-system-sheet`: every screen of the bank, wallet and phone system.

## License

MIT. Third-party names and logos belong to their owners; this package ships none of their logo files.
