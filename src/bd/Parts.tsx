import React from "react";
import { speakers, theme } from "./theme";
import type { Speaker } from "./schema";

export const Logo: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <div
    style={{
      fontFamily: theme.font,
      fontWeight: 800,
      fontSize: size,
      color: theme.bg,
      background: theme.coffee,
      padding: "8px 22px",
      borderRadius: 999,
      alignSelf: "flex-start",
    }}
  >
    B&amp;D
  </div>
);

export const Bubble: React.FC<{
  who: Speaker;
  text: string;
  fontSize: number;
  style?: React.CSSProperties;
}> = ({ who, text, fontSize, style }) => {
  const s = speakers[who];
  const right = who === "dog";
  return (
    <div
      style={{
        display: "flex",
        flexDirection: right ? "row-reverse" : "row",
        alignItems: "flex-start",
        gap: 20,
        ...style,
      }}
    >
      <div style={{ fontSize: fontSize * 2.2, lineHeight: 1 }}>{s.emoji}</div>
      <div
        style={{
          background: s.color,
          color: theme.coffee,
          fontFamily: theme.font,
          fontWeight: 500,
          fontSize,
          lineHeight: 1.35,
          padding: "22px 28px",
          borderRadius: 32,
          border: `4px solid ${theme.coffee}`,
          maxWidth: "78%",
          overflowWrap: "break-word",
        }}
      >
        {s.label ? (
          <div style={{ fontWeight: 800, fontSize: fontSize * 0.8 }}>
            {s.label}
          </div>
        ) : null}
        {text}
      </div>
    </div>
  );
};
