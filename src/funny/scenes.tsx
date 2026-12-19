import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { Scene } from "./schema";
import { useStyle } from "./styles";
import { Palette, SAFE } from "./theme";

type P<T extends Scene["type"]> = {
  scene: Extract<Scene, { type: T }>;
  palette: Palette;
};

const usePop = (delay = 0, damping = 12) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping } });
};

export { usePop };

export const Safe: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ children, style }) => {
  const { font: fontFamily } = useStyle();
  return (
    <AbsoluteFill
      style={{
        paddingTop: SAFE.top,
        paddingBottom: SAFE.bottom + 160, // chừa chỗ cho phụ đề
        paddingLeft: SAFE.left,
        paddingRight: SAFE.right,
        justifyContent: "center",
        alignItems: "center",
        fontFamily,
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Emoji: React.FC<{
  e: string;
  size: number;
  delay?: number;
  wobble?: boolean;
}> = ({ e, size, delay = 0, wobble }) => {
  const frame = useCurrentFrame();
  const pop = usePop(delay, 8);
  const rot = wobble ? Math.sin(frame / 4) * 8 : 0;
  return (
    <div
      style={{
        fontSize: size,
        lineHeight: 1.1,
        transform: `scale(${pop}) rotate(${rot}deg)`,
      }}
    >
      {e}
    </div>
  );
};

export const HookScene: React.FC<P<"hook">> = ({ scene, palette }) => {
  const frame = useCurrentFrame();
  const pop = usePop(0, 9);
  const shake = frame < 12 ? Math.sin(frame * 2.2) * (12 - frame) : 0;
  return (
    <Safe>
      {scene.emoji ? (
        <Emoji e={scene.emoji} size={220} delay={6} wobble />
      ) : null}
      <div
        style={{
          marginTop: 30,
          background: palette.accent,
          color: "#1b1b1b",
          padding: "28px 40px",
          borderRadius: 32,
          fontSize: 84,
          fontWeight: 800,
          lineHeight: 1.2,
          textAlign: "center",
          boxShadow: "0 16px 0 rgba(0,0,0,0.2)",
          transform: `scale(${interpolate(pop, [0, 1], [1.6, 1])}) translateX(${shake}px) rotate(-2deg)`,
          opacity: pop,
        }}
      >
        {scene.text}
      </div>
    </Safe>
  );
};

const TypingDots: React.FC<{ palette: Palette }> = ({ palette }) => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        alignSelf: "flex-start",
        background: palette.bubbleThem,
        borderRadius: 40,
        padding: "22px 30px",
        display: "flex",
        gap: 12,
      }}
    >
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          style={{
            width: 18,
            height: 18,
            borderRadius: 9,
            background: palette.bubbleThemText,
            opacity: 0.3 + 0.7 * Math.abs(Math.sin((frame + i * 5) / 6)),
          }}
        />
      ))}
    </div>
  );
};

export const ChatScene: React.FC<P<"chat">> = ({ scene, palette }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const n = scene.messages.length;
  // Tin nhắn xuất hiện lần lượt trong 85% đầu của cảnh.
  const start = Math.round(0.25 * fps);
  const step = Math.max(8, Math.floor((durationInFrames * 0.85 - start) / n));
  const appearAt = scene.messages.map((_, i) => start + i * step);
  const visible = appearAt.filter((t) => frame >= t).length;
  const next = scene.messages[visible];
  const typing =
    next &&
    next.from === "them" &&
    frame >= appearAt[visible] - Math.min(18, step - 2);

  return (
    <Safe style={{ justifyContent: "flex-start" }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "rgba(255,255,255,0.92)",
          borderRadius: 48,
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 24px 60px rgba(0,0,0,0.25)",
        }}
      >
        <div
          style={{
            padding: "28px 36px",
            display: "flex",
            alignItems: "center",
            gap: 20,
            borderBottom: "2px solid rgba(0,0,0,0.08)",
            color: "#1b1b1b",
          }}
        >
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: 38,
              background: palette.bg,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontWeight: 800,
              fontSize: 38,
            }}
          >
            {scene.contactName.slice(0, 1).toUpperCase()}
          </div>
          <div style={{ fontSize: 42, fontWeight: 800 }}>
            {scene.contactName}
          </div>
        </div>
        <div
          style={{
            flex: 1,
            padding: 32,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            gap: 22,
            overflow: "hidden",
          }}
        >
          {scene.messages.slice(0, visible).map((m, i) => {
            const t = frame - appearAt[i];
            const s = spring({ frame: t, fps, config: { damping: 14 } });
            const me = m.from === "me";
            return (
              <div
                key={i}
                style={{
                  alignSelf: me ? "flex-end" : "flex-start",
                  maxWidth: "82%",
                  background: me ? palette.bubbleMe : palette.bubbleThem,
                  color: me ? "#fff" : palette.bubbleThemText,
                  border: me ? "none" : "2px solid rgba(0,0,0,0.08)",
                  borderRadius: 40,
                  padding: "22px 30px",
                  fontSize: 44,
                  fontWeight: 500,
                  lineHeight: 1.3,
                  transform: `scale(${s})`,
                  transformOrigin: me ? "right bottom" : "left bottom",
                }}
              >
                {m.text}
              </div>
            );
          })}
          {typing ? <TypingDots palette={palette} /> : null}
        </div>
      </div>
    </Safe>
  );
};

const BigText: React.FC<{
  children: React.ReactNode;
  palette: Palette;
  size?: number;
  delay?: number;
}> = ({ children, palette, size = 76, delay = 0 }) => {
  const pop = usePop(delay);
  const { textShadow: shadow } = useStyle();
  return (
    <div
      style={{
        color: palette.text,
        fontSize: size,
        fontWeight: 800,
        lineHeight: 1.2,
        textAlign: "center",
        textShadow: shadow,
        opacity: pop,
        transform: `translateY(${interpolate(pop, [0, 1], [40, 0])}px)`,
      }}
    >
      {children}
    </div>
  );
};

export const MemeScene: React.FC<P<"meme">> = ({ scene, palette }) => {
  const { fps } = useVideoConfig();
  return (
    <Safe style={{ justifyContent: "space-around" }}>
      {scene.top ? <BigText palette={palette}>{scene.top}</BigText> : <div />}
      <Emoji e={scene.emoji} size={360} delay={4} wobble />
      <BigText palette={palette} size={84} delay={Math.round(fps * 0.6)}>
        {scene.bottom}
      </BigText>
    </Safe>
  );
};

export const TextScene: React.FC<P<"text">> = ({ scene, palette }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const { textShadow: shadow } = useStyle();
  const words = scene.text.split(/\s+/);
  const per = Math.max(2, Math.floor((durationInFrames * 0.6) / words.length));
  return (
    <Safe>
      {scene.emoji ? <Emoji e={scene.emoji} size={200} /> : null}
      <div
        style={{
          marginTop: 30,
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: "6px 22px",
          color: palette.text,
          fontSize: 80,
          fontWeight: 800,
          lineHeight: 1.2,
          textShadow: shadow,
        }}
      >
        {words.map((w, i) => {
          const t = frame - i * per;
          const o = interpolate(t, [0, 5], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          });
          return (
            <span
              key={i}
              style={{
                opacity: o,
                transform: `scale(${0.6 + 0.4 * o})`,
                display: "inline-block",
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </Safe>
  );
};

const Half: React.FC<{
  label: string;
  text: string;
  emoji: string;
  bg: string;
  color: string;
  progress: number;
  fromLeft: boolean;
}> = ({ label, text, emoji, bg, color, progress, fromLeft }) => (
  <div
    style={{
      flex: 1,
      width: "100%",
      background: bg,
      borderRadius: 40,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      padding: 30,
      color,
      transform: `translateX(${(1 - progress) * (fromLeft ? -1200 : 1200)}px)`,
      boxShadow: "0 16px 40px rgba(0,0,0,0.2)",
    }}
  >
    <div
      style={{
        fontSize: 40,
        fontWeight: 800,
        textTransform: "uppercase",
        letterSpacing: 3,
        opacity: 0.75,
      }}
    >
      {label}
    </div>
    <div style={{ fontSize: 150, lineHeight: 1.1 }}>{emoji}</div>
    <div
      style={{
        fontSize: 58,
        fontWeight: 800,
        textAlign: "center",
        lineHeight: 1.2,
      }}
    >
      {text}
    </div>
  </div>
);

export const VersusScene: React.FC<P<"versus">> = ({ scene }) => {
  const { durationInFrames } = useVideoConfig();
  const a = usePop(0, 14);
  const b = usePop(Math.round(durationInFrames * 0.4), 14);
  return (
    <Safe style={{ flexDirection: "column", gap: 36 }}>
      <Half
        label={scene.leftLabel}
        text={scene.leftText}
        emoji={scene.leftEmoji}
        bg="rgba(255,255,255,0.95)"
        color="#1b1b1b"
        progress={a}
        fromLeft
      />
      <Half
        label={scene.rightLabel}
        text={scene.rightText}
        emoji={scene.rightEmoji}
        bg="#1b1b1b"
        color="#ffffff"
        progress={b}
        fromLeft={false}
      />
    </Safe>
  );
};

export const CtaScene: React.FC<P<"cta">> = ({ scene, palette }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const btn = usePop(Math.round(fps * 0.5), 9);
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  return (
    <Safe style={{ gap: 40 }}>
      <BigText palette={palette} size={88}>
        {scene.text}
      </BigText>
      {scene.subtext ? (
        <BigText palette={palette} size={52} delay={8}>
          {scene.subtext}
        </BigText>
      ) : null}
      <div
        style={{
          background: palette.accent,
          color: "#1b1b1b",
          fontSize: 56,
          fontWeight: 800,
          padding: "26px 60px",
          borderRadius: 999,
          boxShadow: "0 12px 0 rgba(0,0,0,0.2)",
          transform: `scale(${btn * pulse})`,
        }}
      >
        {scene.handle ? `Follow ${scene.handle}` : "Follow ngay 👉"}
      </div>
    </Safe>
  );
};
