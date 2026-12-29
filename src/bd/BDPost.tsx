import React from "react";
import { AbsoluteFill } from "remotion";
import { Bubble, Logo } from "./Parts";
import type { BDPostProps } from "./schema";
import { theme } from "./theme";

export const BDPost: React.FC<BDPostProps> = ({
  headline,
  lines,
  punchline,
}) => {
  // Shrink text as the post gets denser so the punchline always stays in frame.
  const total = lines.reduce((n, l) => n + l.text.length, 0);
  const bubbleSize =
    total > 200 ? 30 : total > 120 || lines.length > 2 ? 34 : 40;
  const headlineSize = headline.length > 36 ? 52 : 64;
  const gap = lines.length > 3 ? 22 : 34;
  return (
    <AbsoluteFill
      style={{
        background: theme.bg,
        padding: 70,
        display: "flex",
        flexDirection: "column",
        gap: 30,
        fontFamily: theme.font,
      }}
    >
      <Logo />
      <div
        style={{
          fontWeight: 800,
          fontSize: headlineSize,
          lineHeight: 1.32,
          color: theme.coffee,
        }}
      >
        {headline}
      </div>
      <div
        style={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap,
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
          fontSize: 40,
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
