// Bank app skins. A skin is one plain object: every colour the bank screens paint comes from here,
// so a second bank look is one more object, never a code change in the screens.
//
// Rules every theme keeps (films show no real bank):
// - no logo, no bank name, no wordmark: the header text is "Ngân hàng" or the screen's purpose;
// - colours only hint at a "big green bank" or "purple bank" family, they copy no brand asset.

/** Every colour and radius a bank screen reads. */
export type BankTheme = {
  /** Short id, used for keys and debugging only (never shown on screen). */
  id: string;
  /** Text in the app header on the home screen (generic, never a bank name). */
  appTitle: string;
  /** Main brand-like colour: header band, primary button, links. */
  primary: string;
  /** Darker partner of `primary`: gradient end, pressed button. */
  primaryDeep: string;
  /** Lighter accent: success ring, incoming amounts, small highlights. */
  accent: string;
  /** Very light tint of the primary family: icon tiles, chips, row highlight. */
  tint: string;
  /** Text drawn on top of `primary`. */
  onPrimary: string;
  /** Screen background behind the white cards. */
  bg: string;
  /** Card surface. */
  card: string;
  /** Main text. */
  ink: string;
  /** Secondary text (labels, times). */
  mute: string;
  /** Hairlines between rows and around inputs. */
  line: string;
  /** Colour of money coming in (+). */
  credit: string;
  /** Colour of money going out (-). */
  debit: string;
  /** Card corner radius in px. */
  radius: number;
};

/** Default skin: deep green family of the big Vietnamese green bank app (no logo, no name). */
export const GREEN_BANK: BankTheme = {
  id: "green",
  appTitle: "Ngân hàng",
  primary: "#006B3F",
  primaryDeep: "#004D2C",
  accent: "#00A651",
  tint: "#E6F4EC",
  onPrimary: "#FFFFFF",
  bg: "#F2F5F3",
  card: "#FFFFFF",
  ink: "#10241A",
  mute: "#6B7A72",
  line: "#E3E9E5",
  credit: "#00A651",
  debit: "#C62828",
  radius: 16,
};

/** Alternative generic skin: purple with a red accent, for a second bank in the same film. */
export const PURPLE_BANK: BankTheme = {
  id: "purple",
  appTitle: "Ngân hàng",
  primary: "#5B2A86",
  primaryDeep: "#3E1A5E",
  accent: "#E0384B",
  tint: "#F1EAF7",
  onPrimary: "#FFFFFF",
  bg: "#F5F3F8",
  card: "#FFFFFF",
  ink: "#1E1428",
  mute: "#756C80",
  line: "#E8E3EE",
  credit: "#1E9E5A",
  debit: "#E0384B",
  radius: 18,
};

/** All shipped skins, handy for sheets and pickers. */
export const BANK_THEMES: BankTheme[] = [GREEN_BANK, PURPLE_BANK];
