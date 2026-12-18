import { loadFont } from "@remotion/google-fonts/BeVietnamPro";
import type { ThemeName } from "./schema";

export const { fontFamily } = loadFont("normal", {
  weights: ["500", "800"],
  subsets: ["vietnamese", "latin"],
});

export type Palette = {
  bg: string;
  bg2: string;
  text: string;
  accent: string;
  bubbleMe: string;
  bubbleThem: string;
  bubbleThemText: string;
};

export const palettes: Record<ThemeName, Palette> = {
  hong: {
    bg: "#ff6fa8",
    bg2: "#ffb36b",
    text: "#ffffff",
    accent: "#ffe14d",
    bubbleMe: "#2f7bff",
    bubbleThem: "#ffffff",
    bubbleThemText: "#1b1b1b",
  },
  xanh: {
    bg: "#2bd2c4",
    bg2: "#3f6bff",
    text: "#ffffff",
    accent: "#ffe14d",
    bubbleMe: "#ff4f81",
    bubbleThem: "#ffffff",
    bubbleThemText: "#1b1b1b",
  },
  toi: {
    bg: "#15151f",
    bg2: "#3a2160",
    text: "#ffffff",
    accent: "#7cff6b",
    bubbleMe: "#7a5cff",
    bubbleThem: "#2b2b3a",
    bubbleThemText: "#ffffff",
  },
  vang: {
    bg: "#ffd23f",
    bg2: "#ff8a3d",
    text: "#1b1b1b",
    accent: "#ffffff",
    bubbleMe: "#1b1b1b",
    bubbleThem: "#ffffff",
    bubbleThemText: "#1b1b1b",
  },
};

/** Vùng an toàn: tránh phần giao diện TikTok/Reels che ở trên, dưới và bên phải. */
export const SAFE = { top: 220, bottom: 420, left: 70, right: 150 };
