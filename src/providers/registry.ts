// The providers a film's phone can show: their names, kinds, colours and logo file names. The package ships NO logo files:
// the logos are their owners' trademarks. A film that has the right to show them registers where they live with
// setProviderAssetResolver (its own public/, a CDN); without it every provider draws its name as a word tile.
export type ProviderKind = "chat" | "mail" | "bank" | "wallet" | "gateway" | "books" | "crm" | "shop" | "shipping" | "social";

export type Provider = {
  readonly key: string;
  readonly name: string;
  readonly kind: ProviderKind;
  /** The brand colour (header, icon ground). */
  readonly color: string;
  /** The app icon's ground on the home screen. */
  readonly iconGround: string;
  /** The logo file name the film's resolver maps to a URL (null: always a word tile). */
  readonly logo: string | null;
  /** The logo used as the home-screen icon, when it differs from `logo`. */
  readonly icon?: string;
  /** Inset of the icon inside its tile, in px of a 62px tile. */
  readonly inset?: number;
};

export const PROVIDERS = {
  zalo: { key: "zalo", name: "Zalo", kind: "chat", color: "#0068FF", iconGround: "#0068FF", logo: "zalo.svg", icon: "zalo-app.svg", inset: 0 },
  "zalo-zns": { key: "zalo-zns", name: "Zalo ZNS", kind: "chat", color: "#0068FF", iconGround: "#FFFFFF", logo: "zalo-zns.svg", inset: 8 },
  gmail: { key: "gmail", name: "Gmail", kind: "mail", color: "#EA4335", iconGround: "#FFFFFF", logo: "gmail.svg", inset: 13 },
  vietinbank: { key: "vietinbank", name: "VietinBank", kind: "bank", color: "#005BAA", iconGround: "#FFFFFF", logo: "vietinbank.png", icon: "vietinbank-mark.png", inset: 0 },
  misa: { key: "misa", name: "MISA", kind: "books", color: "#37B27C", iconGround: "#FFFFFF", logo: "misa.png", inset: 6 },
  crm: { key: "crm", name: "CRM", kind: "crm", color: "#4F46E5", iconGround: "#4F46E5", logo: null },
  momo: { key: "momo", name: "MoMo", kind: "wallet", color: "#A50064", iconGround: "#A50064", logo: "momo.png", inset: 0 },
  zalopay: { key: "zalopay", name: "ZaloPay", kind: "wallet", color: "#0068FF", iconGround: "#FFFFFF", logo: null },
  sepay: { key: "sepay", name: "SePay", kind: "gateway", color: "#3E6AC8", iconGround: "#FFFFFF", logo: "sepay.svg", inset: 9 },
  payos: { key: "payos", name: "payOS", kind: "gateway", color: "#00B14F", iconGround: "#FFFFFF", logo: "payos.svg", inset: 8 },
  vnpay: { key: "vnpay", name: "VNPay", kind: "gateway", color: "#005BAA", iconGround: "#FFFFFF", logo: "vnpay.png", inset: 6 },
  telegram: { key: "telegram", name: "Telegram", kind: "chat", color: "#2AABEE", iconGround: "#FFFFFF", logo: "telegram.svg", inset: 4 },
  meta: { key: "meta", name: "Meta", kind: "social", color: "#0866FF", iconGround: "#FFFFFF", logo: "meta.svg", inset: 10 },
  google: { key: "google", name: "Google", kind: "mail", color: "#4285F4", iconGround: "#FFFFFF", logo: "google.svg", inset: 12 },
  tiktok: { key: "tiktok", name: "TikTok", kind: "social", color: "#000000", iconGround: "#FFFFFF", logo: "tiktok.svg", inset: 10 },
  esms: { key: "esms", name: "eSMS", kind: "chat", color: "#F26522", iconGround: "#FFFFFF", logo: "esms.png", inset: 8 },
  ghn: { key: "ghn", name: "GHN", kind: "shipping", color: "#F26522", iconGround: "#FFFFFF", logo: "ghn.png", inset: 6 },
  ghtk: { key: "ghtk", name: "GHTK", kind: "shipping", color: "#00904A", iconGround: "#FFFFFF", logo: "ghtk.png", inset: 6 },
  haravan: { key: "haravan", name: "Haravan", kind: "shop", color: "#1E88E5", iconGround: "#FFFFFF", logo: "haravan.svg", inset: 8 },
  kiotviet: { key: "kiotviet", name: "KiotViet", kind: "shop", color: "#1C5CA8", iconGround: "#FFFFFF", logo: "kiotviet.png", inset: 6 },
  sapo: { key: "sapo", name: "Sapo", kind: "shop", color: "#0088FF", iconGround: "#FFFFFF", logo: "sapo.png", inset: 6 },
} as const satisfies Record<string, Provider>;

export type ProviderKey = keyof typeof PROVIDERS;

/** Where the logo files come from: nowhere by default (word tiles); a film registers its own place. */
/** What a file is: a logo (a tool's or provider's mark) or a picture in a message. */
export type AssetKind = "logo" | "image";

let resolveAsset: (file: string, kind: AssetKind) => string | null = () => null;

/** Points the logo files at the film's own copies, e.g. (file) => staticFile(`logos/${file}`). Return null to keep a word tile. */
export const setProviderAssetResolver = (resolve: (file: string, kind: AssetKind) => string | null): void => {
  resolveAsset = resolve;
};

/** The URL of any file through the registered resolver (logos and message pictures), or null when none is registered. */
export const assetUrl = (file: string, kind: AssetKind = "logo"): string | null => resolveAsset(file, kind);

export const providerOf = (key: ProviderKey): Provider => PROVIDERS[key];

/** The URL of a provider's logo, or null for a provider without one. */
export const logoUrl = (key: ProviderKey): string | null => {
  const file = (PROVIDERS[key] as Provider).logo;
  return file === null ? null : resolveAsset(file, "logo");
};

/** The URL of a provider's home-screen icon artwork. */
export const iconUrl = (key: ProviderKey): string | null => {
  const provider = PROVIDERS[key] as Provider;
  const file = provider.icon ?? provider.logo;
  return file === null ? null : resolveAsset(file, "logo");
};
