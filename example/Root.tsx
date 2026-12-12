import React from "react";
import { Composition } from "remotion";
import "../src/fonts";
import { DEMO, PluginsDemo } from "./Demo";
import { BANK_SHEET_FRAMES, BankSheet } from "./sheets/BankSheet";
import { CHAT_SKINS_SHEET_FRAMES, CHAT_SKINS_SHEET_SIZE, ChatSkinsSheet } from "./sheets/ChatSheet";
import { PHONE_SYSTEM_SHEET_FRAMES, PhoneSystemSheet } from "./sheets/SystemSheet";
import { WALLET_SHEET_FRAMES, WalletSheet } from "./sheets/WalletSheet";
import { SOCIAL_SHEET_FRAMES, SOCIAL_SHEET_SIZE, SocialAdsSheet, SocialSheet } from "./sheets/SocialSheet";

export const Root = () => (
  <>
    <Composition id="plugins-demo" component={PluginsDemo} durationInFrames={DEMO.frames} fps={DEMO.fps} width={DEMO.width} height={DEMO.height} />
    <Composition id="chat-sheet" component={ChatSkinsSheet} durationInFrames={CHAT_SKINS_SHEET_FRAMES} fps={30} width={CHAT_SKINS_SHEET_SIZE.width} height={CHAT_SKINS_SHEET_SIZE.height} />
    <Composition id="bank-sheet" component={BankSheet} durationInFrames={BANK_SHEET_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="wallet-sheet" component={WalletSheet} durationInFrames={WALLET_SHEET_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="phone-system-sheet" component={PhoneSystemSheet} durationInFrames={PHONE_SYSTEM_SHEET_FRAMES} fps={30} width={1920} height={1080} />
    <Composition id="social-sheet" component={SocialSheet} durationInFrames={SOCIAL_SHEET_FRAMES} fps={30} width={SOCIAL_SHEET_SIZE.width} height={SOCIAL_SHEET_SIZE.height} />
    <Composition id="social-sheet-ads" component={SocialAdsSheet} durationInFrames={SOCIAL_SHEET_FRAMES} fps={30} width={SOCIAL_SHEET_SIZE.width} height={SOCIAL_SHEET_SIZE.height} />
  </>
);
