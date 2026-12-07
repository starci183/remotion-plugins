// The e-wallet phone app for films: the customer pays the shop's order from a generic pink e-wallet ("Ví", no brand).
// Import from here: WalletFlow walks screens 1-4 by step; the single screens and WalletHistory are for custom cuts.
export { WALLET_FINAL_STEP, WalletFlow, type WalletFlowProps } from "./WalletFlow";
export {
  WALLET_DEFAULT_CODE,
  WalletConfirm,
  WalletHistory,
  WalletHistoryRow,
  WalletHome,
  WalletScan,
  WalletSuccess,
  type WalletStory,
} from "./screens";
export { W as WALLET_COLORS, WALLET_SCREEN, formatVnd } from "./theme";
