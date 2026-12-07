# Changelog

## 0.1.1

- ChatGPT (desktop), Claude (desktop) and Zalo (phone) skins redrawn as pixel copies of the approved landing reels. A skin can now
  draw its whole screen per device (`Skin.Screen`); `ChatScript.ui` carries the app's own words (model, hint, sidebar).
- `BankTransferFlow` and `WalletFlow` draw with the landing's payment screens (amount on the pad, ticket, receipt) in their own
  colours; both take an optional `words` to change any line. The older screens stay exported.
- Same API: `ChatScreen`, `BankTransferFlow`, `WalletFlow`, `PhoneFrame`, `LockScreen` and the rest keep their props.

## 0.1.0

- First release.
