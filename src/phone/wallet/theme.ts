// The e-wallet's look: a generic Vietnamese pink e-wallet (magenta family, white cards on a soft grey page).
// No logo, no brand name, no wordmark anywhere: the app calls itself "Ví" and every header names the screen's purpose.
// Every amount, code and name that reaches the screen is fake and comes from props (the film's story), never a real account.

/** The phone screen in CSS px: every wallet screen is exactly this size (the bezel is added by a wrapper). */
export const WALLET_SCREEN = { width: 390, height: 844 } as const;

/** The wallet's palette: one magenta family plus neutral greys; a soft green only for "Thành công". */
export const W = {
  magenta: "#A50064",
  magentaDeep: "#7E004C",
  magentaBright: "#D82D8B",
  /** The tint behind magenta icons on white cards. */
  magentaSoft: "#FDE7F3",
  /** The header gradient, deep at the top-left, bright at the bottom-right. */
  head: "linear-gradient(135deg, #A50064 0%, #C2187A 55%, #D82D8B 100%)",
  page: "#F3F3F6",
  card: "#FFFFFF",
  ink: "#1F1F29",
  muted: "#6E6E7A",
  faint: "#A3A3AE",
  line: "#ECECF1",
  success: "#11A05B",
  successSoft: "#E6F6EE",
} as const;

/** Be Vietnam Pro carries every Vietnamese diacritic cleanly; the font files are loaded once in parts.tsx. */
export const WALLET_FONT = "'Be Vietnam Pro', system-ui, sans-serif";

/**
 * Formats a whole-dong amount the Vietnamese way: dots between thousands and a trailing "đ".
 * `formatVnd(1250000)` gives "1.250.000đ"; a sign is added only when asked (history rows show "-1.250.000đ").
 */
export const formatVnd = (amount: number, sign: "" | "-" | "+" = ""): string => {
  const whole = Math.round(Math.abs(amount));
  const grouped = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}${grouped}đ`;
};

/**
 * The status-bar clock taken from the story's time string: the first "HH:MM" in it ("14:32 - 06/12/2026" gives "14:32").
 * Falls back to a neutral "09:41" when the time string carries no clock.
 */
export const clockOf = (time: string): string => time.match(/\b\d{1,2}:\d{2}\b/)?.[0] ?? "09:41";
