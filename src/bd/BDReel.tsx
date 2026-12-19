import React from "react";
import {
  AbsoluteFill,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Bubble, Logo } from "./Parts";
import type { BDReelProps } from "./schema";
import { theme } from "./theme";

export const REEL_FPS = 30;
export const REEL_FRAMES = 450;
const HOOK = 60; // 0–2s
const OUTRO = 60; // last 2s

const Pop: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 12 } });
  return (
    <div
      style={{
        transform: `scale(${interpolate(s, [0, 1], [0.6, 1])}) translateY(${interpolate(s, [0, 1], [80, 0])}px)`,
        opacity: s,
      }}
    >
      {children}
    </div>
  );
};

const Big: React.FC<{ text: string; color: string; bg?: string }> = ({
  text,
  color,
  bg,
}) => (
  <AbsoluteFill style={{ justifyContent: "center", padding: 80 }}>
    <Pop>
      <div
        style={{
          fontFamily: theme.font,
          fontWeight: 800,
          fontSize: 84,
          lineHeight: 1.32,
          textAlign: "center",
          color,
          background: bg,
          padding: bg ? "40px 44px" : 0,
          borderRadius: 40,
        }}
      >
        {text}
      </div>
    </Pop>
  </AbsoluteFill>
);

export const BDReel: React.FC<BDReelProps> = ({
  hook,
  scenes,
  punchline,
  cta,
}) => {
  const body = REEL_FRAMES - HOOK - OUTRO;
  const per = Math.floor(body / scenes.length);
  return (
    <AbsoluteFill style={{ background: theme.bg }}>
      <Sequence durationInFrames={HOOK}>
        <Big text={hook} color={theme.coffee} />
      </Sequence>
      {scenes.map((sc, i) => (
        <Sequence key={i} from={HOOK + i * per} durationInFrames={per}>
          <AbsoluteFill style={{ justifyContent: "center", padding: 60 }}>
            <Pop>
              <Bubble who={sc.who} text={sc.text} fontSize={52} />
            </Pop>
          </AbsoluteFill>
        </Sequence>
      ))}
      <Sequence from={REEL_FRAMES - OUTRO}>
        <AbsoluteFill
          style={{ justifyContent: "center", padding: 70, gap: 50 }}
        >
          <Pop>
            <div
              style={{
                fontFamily: theme.font,
                fontWeight: 800,
                fontSize: 72,
                lineHeight: 1.32,
                textAlign: "center",
                color: "white",
                background: theme.accent,
                padding: "36px 40px",
                borderRadius: 40,
              }}
            >
              {punchline}
            </div>
            <div
              style={{
                fontFamily: theme.font,
                fontWeight: 500,
                fontSize: 56,
                textAlign: "center",
                color: theme.coffee,
                marginTop: 40,
              }}
            >
              {cta}
            </div>
          </Pop>
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{ padding: 70, pointerEvents: "none" }}>
        <Logo size={52} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
