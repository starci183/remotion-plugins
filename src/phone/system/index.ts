// Phone system layer: the OS-level pieces a film's phone shows around the apps (status bar, lock screen, push
// banner, notification shade, home screen, app-open zoom), plus the preset app descriptors. Every component fills
// a 390x844 screen and animates by the Remotion frame of its Sequence. The apps themselves (wallet, bank, chat)
// live in sibling folders (bank, wallet).
export * from "./parts";
export * from "./StatusBar";
export * from "./LockScreen";
export * from "./PushBanner";
export * from "./NotificationShade";
export * from "./HomeScreen";
export * from "./AppSwitch";
