import React from "react";
import { AbsoluteFill } from "remotion";
import { Bubble, Logo } from "./Parts";
import type { BDPostProps } from "./schema";
import { theme } from "./theme";

export const BDPost: React.FC<BDPostProps> = ({ headline, lines, punchline }) => {
  const bubbleSize = lines.length > 2 ? 34 : 40;
  return (
    <AbsoluteFill
      style={{
        background: theme.bg,
        padding: 70,
        display: "flex",
        flexDirection: "column",
        gap: 36,
        fontFamily: theme.font,
      }}
    >
      <Logo />
      <div
        style={{
          fontWeight: 800,
          fontSize: 64,
          lineHeight: 1.32,
          color: theme.coffee,
        }}
      >
        {headline}
      </div>
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 34,
        }}
      >
        {lines.map((l, i) => (
          <Bubble key={i} who={l.who} text={l.text} fontSize={bubbleSize} />
        ))}
      </div>
      <div
        style={{
          background: theme.accent,
          color: "white",
          fontWeight: 800,
          fontSize: 44,
          lineHeight: 1.25,
          padding: "26px 34px",
          borderRadius: 28,
          textAlign: "center",
        }}
      >
        {punchline}
      </div>
    </AbsoluteFill>
  );
};
