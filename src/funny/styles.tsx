import React, { createContext, useContext } from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { loadFont as loadBaloo } from "@remotion/google-fonts/Baloo2";
import { loadFont as loadBangers } from "@remotion/google-fonts/Bangers";
import { loadFont as loadBeVietnam } from "@remotion/google-fonts/BeVietnamPro";
import { loadFont as loadPangolin } from "@remotion/google-fonts/Pangolin";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { loadFont as loadTektur } from "@remotion/google-fonts/Tektur";
import { loadFont as loadVT323 } from "@remotion/google-fonts/VT323";
import type { StyleName } from "./schema";
import type { Palette } from "./theme";

export type CharacterKind = "stick" | "cartoon" | "toy3d";

export type StyleDef = {
  /** Tên hiển thị cho người dùng. */
  label: string;
  loadFont: () => string;
  /** Ghi đè bảng màu theo phong cách (null = giữ theme người dùng chọn). */
  palette: (p: Palette) => Palette;
  textShadow: string;
  /** Kiểu nhân vật trong cảnh diễn (skit). */
  character: CharacterKind;
  /** Vẽ bối cảnh bằng nét (người que) hay mảng màu. */
  lineArt: boolean;
  /** Lọc màu toàn khung hình. */
  filter?: string;
  Overlay?: React.FC;
  Backdrop?: React.FC<{ palette: Palette }>;
};

const outline = (w: number, c = "#000") =>
  [
    `-${w}px -${w}px 0 ${c}`,
    `${w}px -${w}px 0 ${c}`,
    `-${w}px ${w}px 0 ${c}`,
    `${w}px ${w}px 0 ${c}`,
  ].join(", ");

// ---------- Lớp phủ theo phong cách ----------

const FilmGrain: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg
        width="100%"
        height="100%"
        style={{ opacity: 0.16, mixBlendMode: "overlay" }}
      >
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            seed={frame % 30}
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.65) 100%)",
        }}
      />
      {/* Thanh đen trên dưới kiểu điện ảnh */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 150,
          background: "#000",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 150,
          background: "#000",
        }}
      />
    </AbsoluteFill>
  );
};

const ComicOverlay: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        backgroundImage:
          "radial-gradient(rgba(0,0,0,0.16) 22%, transparent 24%)",
        backgroundSize: "18px 18px",
        mixBlendMode: "multiply",
      }}
    />
    <AbsoluteFill
      style={{ border: "18px solid #111", boxShadow: "inset 0 0 0 8px #fff" }}
    />
  </AbsoluteFill>
);

const PixelOverlay: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      backgroundImage:
        "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 3px, transparent 3px 8px)",
    }}
  />
);

const NeonOverlay: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse at 50% 40%, rgba(255,43,214,0.12), transparent 60%)",
    }}
  />
);

const PaperBackdrop: React.FC = () => (
  <AbsoluteFill
    style={{
      background: "#fbfaf4",
      backgroundImage:
        "repeating-linear-gradient(0deg, transparent 0 58px, rgba(70,120,200,0.18) 58px 60px), linear-gradient(90deg, transparent 110px, rgba(220,60,60,0.35) 110px 113px, transparent 113px)",
    }}
  />
);

const NeonBackdrop: React.FC<{ palette: Palette }> = ({ palette }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${palette.bg}, ${palette.bg2})`,
      }}
    >
      <svg width="1080" height="1920" style={{ position: "absolute" }}>
        {Array.from({ length: 14 }).map((_, i) => {
          const y = 1280 + ((i * 60 + frame * 3) % 840) * (1 + i * 0.02);
          return (
            <line
              key={`h${i}`}
              x1={0}
              x2={1080}
              y1={y}
              y2={y}
              stroke="#ff2bd6"
              strokeOpacity={0.35}
              strokeWidth={2}
            />
          );
        })}
        {Array.from({ length: 17 }).map((_, i) => (
          <line
            key={`v${i}`}
            x1={540}
            y1={1280}
            x2={-1200 + i * 220}
            y2={1920}
            stroke="#00e5ff"
            strokeOpacity={0.3}
            strokeWidth={2}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

const PixelBackdrop: React.FC<{ palette: Palette }> = ({ palette }) => (
  <AbsoluteFill style={{ background: palette.bg }}>
    <svg
      width="1080"
      height="1920"
      style={{ position: "absolute" }}
      shapeRendering="crispEdges"
    >
      {Array.from({ length: 40 }).map((_, i) => (
        <rect
          key={i}
          x={Math.floor(random(`sx${i}`) * 135) * 8}
          y={Math.floor(random(`sy${i}`) * 140) * 8}
          width={8}
          height={8}
          fill="#fff"
          opacity={0.6}
        />
      ))}
      <rect x={0} y={1280} width={1080} height={640} fill={palette.bg2} />
      {Array.from({ length: 27 }).map((_, i) => (
        <rect
          key={`g${i}`}
          x={i * 40}
          y={1280}
          width={40}
          height={16}
          fill={i % 2 ? "#3fbf3f" : "#2e9a2e"}
        />
      ))}
    </svg>
  </AbsoluteFill>
);

// ---------- Danh sách phong cách ----------

export const STYLES: Record<StyleName, StyleDef> = {
  motion: {
    label: "Đồ hoạ chuyển động (mặc định)",
    loadFont: () =>
      loadBeVietnam("normal", {
        weights: ["500", "800"],
        subsets: ["vietnamese", "latin"],
      }).fontFamily,
    palette: (p) => p,
    textShadow: "0 6px 0 rgba(0,0,0,0.18)",
    character: "cartoon",
    lineArt: false,
  },
  "nguoi-que": {
    label: "Người que vẽ tay",
    loadFont: () =>
      loadPangolin("normal", {
        weights: ["400"],
        subsets: ["vietnamese", "latin"],
      }).fontFamily,
    palette: (p) => ({
      ...p,
      bg: "#fbfaf4",
      bg2: "#f2efe4",
      text: "#1b1b1b",
      accent: "#ffe14d",
      bubbleMe: "#1b1b1b",
      bubbleThem: "#ffffff",
      bubbleThemText: "#1b1b1b",
    }),
    textShadow: "none",
    character: "stick",
    lineArt: true,
    Backdrop: PaperBackdrop,
  },
  "hoat-hinh-2d": {
    label: "Hoạt hình 2D",
    loadFont: () =>
      loadBaloo("normal", {
        weights: ["600", "800"],
        subsets: ["vietnamese", "latin"],
      }).fontFamily,
    palette: (p) => p,
    textShadow: "0 5px 0 rgba(0,0,0,0.22)",
    character: "cartoon",
    lineArt: false,
  },
  "3d": {
    label: "Hoạt hình 3D",
    loadFont: () =>
      loadBaloo("normal", {
        weights: ["600", "800"],
        subsets: ["vietnamese", "latin"],
      }).fontFamily,
    palette: (p) => p,
    textShadow: "0 5px 0 rgba(0,0,0,0.22)",
    character: "toy3d",
    lineArt: false,
  },
  cinematic: {
    label: "Điện ảnh (cinematic)",
    loadFont: () =>
      loadPlayfair("normal", {
        weights: ["600", "800"],
        subsets: ["vietnamese", "latin"],
      }).fontFamily,
    palette: (p) => ({
      ...p,
      bg: "#0d0f14",
      bg2: "#24303f",
      text: "#f5efe2",
      accent: "#e8b04a",
      bubbleMe: "#e8b04a",
      bubbleThem: "#f5efe2",
      bubbleThemText: "#1b1b1b",
    }),
    textShadow: "0 3px 18px rgba(0,0,0,0.7)",
    character: "cartoon",
    lineArt: false,
    filter: "contrast(1.08) saturate(0.82) sepia(0.12)",
    Overlay: FilmGrain,
  },
  "truyen-tranh": {
    label: "Truyện tranh",
    loadFont: () =>
      loadBangers("normal", {
        weights: ["400"],
        subsets: ["vietnamese", "latin"],
      }).fontFamily,
    palette: (p) => ({ ...p, text: "#ffffff", accent: "#ffe14d" }),
    textShadow: `${outline(4)}, 8px 8px 0 #000`,
    character: "cartoon",
    lineArt: false,
    filter: "saturate(1.25) contrast(1.05)",
    Overlay: ComicOverlay,
  },
  pixel: {
    label: "Pixel 8-bit",
    loadFont: () =>
      loadVT323("normal", {
        weights: ["400"],
        subsets: ["vietnamese", "latin"],
      }).fontFamily,
    palette: (p) => ({
      ...p,
      bg: "#1d1b3a",
      bg2: "#3b2e6e",
      text: "#ffffff",
      accent: "#ffd23f",
      bubbleMe: "#3f7bff",
      bubbleThem: "#ffffff",
      bubbleThemText: "#1b1b1b",
    }),
    textShadow: "5px 5px 0 #000",
    character: "cartoon",
    lineArt: false,
    Overlay: PixelOverlay,
    Backdrop: PixelBackdrop,
  },
  neon: {
    label: "Neon đêm",
    loadFont: () =>
      loadTektur("normal", {
        weights: ["500", "800"],
        subsets: ["vietnamese", "latin"],
      }).fontFamily,
    palette: (p) => ({
      ...p,
      bg: "#07060f",
      bg2: "#1a0b2e",
      text: "#ffffff",
      accent: "#ff2bd6",
      bubbleMe: "#00b8d9",
      bubbleThem: "#1f1a33",
      bubbleThemText: "#ffffff",
    }),
    textShadow: "0 0 8px #ff2bd6, 0 0 22px #ff2bd6, 0 0 40px #7a2bff",
    character: "stick",
    lineArt: true,
    Overlay: NeonOverlay,
    Backdrop: NeonBackdrop,
  },
};

export type ActiveStyle = StyleDef & { name: StyleName; font: string };

const fontCache = new Map<StyleName, string>();
export const resolveStyle = (name: StyleName): ActiveStyle => {
  const def = STYLES[name];
  if (!fontCache.has(name)) fontCache.set(name, def.loadFont());
  return { ...def, name, font: fontCache.get(name)! };
};

export const StyleContext = createContext<ActiveStyle | null>(null);

export const useStyle = () => {
  const s = useContext(StyleContext);
  if (!s) throw new Error("useStyle phải nằm trong StyleContext");
  return s;
};
