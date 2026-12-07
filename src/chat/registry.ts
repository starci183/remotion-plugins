// Every chat skin by its app id. Adding an app = one file in skins/ and one line here; ChatScreen and the sheet pick it up.
import { chatgptSkin } from "./skins/chatgpt";
import { claudeSkin } from "./skins/claude";
import { messengerSkin } from "./skins/messenger";
import { telegramSkin } from "./skins/telegram";
import { zaloSkin } from "./skins/zalo";
import type { Skin } from "./skin";

export const SKINS = {
  zalo: zaloSkin,
  telegram: telegramSkin,
  messenger: messengerSkin,
  claude: claudeSkin,
  chatgpt: chatgptSkin,
} as const satisfies Record<string, Skin>;

/** An app a chat can be drawn as. */
export type AppId = keyof typeof SKINS;

/** Every app id, in the registry's order. */
export const APP_IDS = Object.keys(SKINS) as ReadonlyArray<AppId>;

/** The skin of an app. */
export const skinOf = (app: AppId): Skin => SKINS[app];
