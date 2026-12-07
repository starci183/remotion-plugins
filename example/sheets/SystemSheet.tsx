// Preview sheet for the phone system layer (composition `phone-system-sheet`, 1920x1080, 30 fps, 6 s).
// Five phones side by side, each in the shared PhoneFrame:
//   1. lock screen, three notifications arriving one by one (bank, assistant, chat),
//   2. a push banner over a blank app (an early one auto-hides, a later one is still down on the last frame),
//   3. the notification shade pulled over the lock screen,
//   4. the home screen with a tap ripple on the assistant tile,
//   5. the zoom that opens the wallet app from its tile.
// The last frame shows every finished state. All names, amounts and people here are made up.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { PHONE_STATUS_H, PhoneFrame } from "../../src/chat/devices";
import {
  APP_BANK,
  APP_CHAT,
  APP_ASSISTANT,
  APP_WALLET,
  AppSwitch,
  HomeScreen,
  LockScreen,
  NotificationShade,
  PhoneApp,
  PhoneNotification,
  PushBanner,
  StatusBar,
  stepFromFrames,
  SYS_FONT,
} from "../../src/phone/system";

/** Sheet length in frames (6 s at 30 fps). */
export const PHONE_SYSTEM_SHEET_FRAMES = 180;

/** Phone scale on the sheet. */
const SCALE = 0.84;

/** The three demo notifications, in arrival order. */
const NOTES: PhoneNotification[] = [
  { app: APP_BANK, title: "Biến động số dư", body: "Tài khoản thanh toán +1.250.000đ. Nội dung: chuyển tiền đơn hàng DH-0128.", time: "5 phút trước" },
  { app: APP_ASSISTANT, title: "Báo giá cần anh duyệt", body: "Báo giá cho chị Lan: 3 bộ bàn ghế gỗ, tổng 8.400.000đ. Mở để xem và duyệt.", time: "2 phút trước" },
  { app: APP_CHAT, title: "Chị Lan", body: "Em ơi, chiều nay giao hàng được không em?" },
];

/**
 * A placeholder app screen: light status bar, a coloured header with the app name, grey skeleton rows.
 * Only for this sheet; real app screens come from src/phone/<app>/.
 */
const BlankApp = ({ app, clock }: { app: PhoneApp; clock: string }) => (
  <div style={{ position: "absolute", inset: 0, background: "#F5F6F8", fontFamily: SYS_FONT }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120, background: app.color }} />
    <StatusBar clock={clock} dark />
    <div style={{ position: "absolute", top: 66, left: 22, color: "#fff", fontSize: 22, fontWeight: 700 }}>{app.name}</div>
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} style={{ position: "absolute", left: 16, right: 16, top: 144 + i * 96, height: 80, borderRadius: 18, background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.06)" }}>
        <div style={{ position: "absolute", left: 16, top: 18, width: 44, height: 44, borderRadius: 22, background: "#E5E7EB" }} />
        <div style={{ position: "absolute", left: 74, top: 22, width: 160 - i * 12, height: 12, borderRadius: 6, background: "#E5E7EB" }} />
        <div style={{ position: "absolute", left: 74, top: 46, width: 220 - i * 18, height: 10, borderRadius: 5, background: "#EEF0F3" }} />
      </div>
    ))}
  </div>
);

/**
 * One phone on the sheet: PhoneFrame for the bezel, with our full 390x844 screen laid over the frame's own status bar
 * and home strip (the system layer draws its own), so the screen reads edge to edge.
 */
const Phone = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
    <div style={{ fontFamily: SYS_FONT, fontSize: 24, fontWeight: 600, color: "#111827" }}>{label}</div>
    <PhoneFrame scale={SCALE} screenBg="#000">
      <div style={{ position: "absolute", left: 0, top: -PHONE_STATUS_H, width: 390, height: 844, zIndex: 5, overflow: "hidden" }}>{children}</div>
    </PhoneFrame>
  </div>
);

/** The sheet. */
export const PhoneSystemSheet = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clock = "08:30";
  const date = "Thứ Hai, 8 tháng 12";
  return (
    <AbsoluteFill style={{ background: "#EEF0F4", fontFamily: SYS_FONT }}>
      <div style={{ position: "absolute", top: 32, left: 64, fontSize: 34, fontWeight: 700, color: "#111827" }}>
        Lớp hệ thống điện thoại
        <span style={{ marginLeft: 18, fontSize: 22, fontWeight: 500, color: "#6B7280" }}>@starci/remotion-plugins/phone/system</span>
      </div>
      <div style={{ position: "absolute", top: 130, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 28 }}>
        <Phone label="Màn hình khóa">
          <LockScreen clock={clock} date={date} notifications={NOTES} step={stepFromFrames(f, fps, [10, 40, 70])} />
        </Phone>

        <Phone label="Thông báo đẩy">
          <BlankApp app={APP_CHAT} clock={clock} />
          <PushBanner app={APP_WALLET} title="Nhận tiền thành công" body="Bạn vừa nhận 350.000đ từ Nguyễn Thị Hoa." at={12} />
          <PushBanner app={APP_BANK} title="Biến động số dư" body="Tài khoản thanh toán +1.250.000đ. Nội dung: chuyển tiền đơn hàng DH-0128." at={130} />
        </Phone>

        <Phone label="Bảng thông báo">
          <LockScreen clock={clock} date={date} notifications={[]} />
          <NotificationShade items={[...NOTES].reverse()} step={stepFromFrames(f, fps, [24])} clock={clock} date={date} />
        </Phone>

        <Phone label="Màn hình chính">
          <HomeScreen clock={clock} tapAt={100} tapIndex={3} />
        </Phone>

        <Phone label="Mở ứng dụng">
          <AppSwitch from={0} to={APP_WALLET} at={126} behind={<HomeScreen clock={clock} tapAt={118} tapIndex={0} />}>
            <BlankApp app={APP_WALLET} clock={clock} />
          </AppSwitch>
        </Phone>
      </div>
    </AbsoluteFill>
  );
};
