# Changelog

## 0.1.3

- New entry `./social`: one post (`SocialScript`) drawn as a Facebook feed post (phone app, desktop site), an Instagram
  post (phone, desktop), reel and story (phone), and a TikTok video (phone, desktop), through `SocialScreen` or each
  screen's own component. Comments, typing, likes, shares, saves, the follow and the comment sheet land step by step from
  the same fractional `step` as `ChatScreen`; `sponsored` draws the paid variant. No logo, no wordmark.
- `PhoneFrame bare thin` now colours its home bar with `homeFg` (black by default, as before).
- Example compositions `social-sheet` and `social-sheet-ads`.

## 0.1.2

- `ChatScreen` takes `thin` to put a phone skin (Messenger, Telegram, the assistants on the phone) in the reel's thin iPhone, as
  `PhoneFrame thin` does. Nothing else changes.
- `PhoneFrame thin` with its status bar (not bare) now draws the thin frame's narrow Dynamic Island too.

## 0.1.1

- New, copied verbatim from the approved landing reels and decoupled from it (words and beats as props, no site types):
  `ChatGptWindow` and `ClaudeWindow` (in `./chat`), `ToolPhone`, `isStatusInkDark`, `ToolScreen` (new `./phone` entry). The
  ToolPhone's colours are `--phone-*` CSS variables with the light look as fallback; `dark` sets the dark look.
- `setProviderAssetResolver` now gets `(file, kind)` with kind `"logo"` or `"image"`; `assetUrl` exported. `./fonts` exports
  `PHONE_FONT`.
- ChatGPT (desktop), Claude (desktop) and Zalo (phone) skins redrawn as pixel copies of the approved landing reels. A skin can now
  draw its whole screen per device (`Skin.Screen`); `ChatScript.ui` carries the app's own words (model, hint, sidebar).
- `BankTransferFlow` and `WalletFlow` draw with the landing's payment screens (amount on the pad, ticket, receipt) in their own
  colours; both take an optional `words` to change any line. The older screens stay exported.
- Screen skins sit in the reel's thin iPhone (`PhoneFrame thin`: 6 px bezel, titanium edge, Dynamic Island, home bar) and,
  on the desktop, in a window with no title bar (`DesktopWindow bar={false}`); both are opt-in props, off by default.
- `ZaloFileCard` (in `./chat`): Zalo's file bubble with the gift glyph on the red document, for a quote card.
- `WalletFlow` shows the wallet balance as the source (`balance`, default 1.250.000đ) instead of a masked value.
- Same API: `ChatScreen`, `BankTransferFlow`, `WalletFlow`, `PhoneFrame`, `LockScreen` and the rest keep their props.

## 0.1.0

- First release.
