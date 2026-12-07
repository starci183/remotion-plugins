# Changelog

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
- Same API: `ChatScreen`, `BankTransferFlow`, `WalletFlow`, `PhoneFrame`, `LockScreen` and the rest keep their props.

## 0.1.0

- First release.
