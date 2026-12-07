// The colours the shared pieces read (pointer rings, spotlight, confetti, wires). A film passes its own
// ReelTheme; DEFAULT_THEME is a plain blue.

export type ReelTheme = {
  readonly accent: string;
  readonly success: string;
  readonly warning: string;
  readonly danger: string;
  readonly info: string;
  /** Page and ink of a light console. */
  readonly background: string;
  readonly surface: string;
  readonly border: string;
  readonly foreground: string;
  readonly muted: string;
};

export const DEFAULT_THEME: ReelTheme = {
  accent: "#2563EB",
  success: "#16A34A",
  warning: "#F59E0B",
  danger: "#DC2626",
  info: "#378ADD",
  background: "#FFFFFF",
  surface: "#F7F7F8",
  border: "#E5E7EB",
  foreground: "#111827",
  muted: "#6B7280",
};

/**
 * The type of the phone's apps: on an iPhone they draw in SF Pro, which no film may ship; Inter is the free face drawn
 * closest to it. Import "@starci/remotion-plugins/fonts" once to load Inter (and Be Vietnam Pro) into the render.
 */
export const UI_FONT = `"Inter Variable", ui-sans-serif, system-ui, sans-serif`;

/** The face of the app screens drawn in Vietnamese (chat skins, bank, wallet, phone system). */
export const APP_FONT = `"Be Vietnam Pro", system-ui, sans-serif`;

export const PHONE_FONT = `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter Variable", "Be Vietnam Pro", sans-serif`;
