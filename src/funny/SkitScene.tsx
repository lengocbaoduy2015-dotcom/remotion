import React from "react";
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  CartoonFigure,
  computePose,
  FIGURE_HEIGHT,
  StickFigure,
} from "./characters";
import type { Pose, Scene } from "./schema";
import { FLOOR, SetBackground } from "./sets";
import { slotsX } from "./slots";
import { useStyle } from "./styles";
import { Toy3DStage } from "./Toy3D";
import type { Palette } from "./theme";

type Skit = Extract<Scene, { type: "skit" }>;

const SHIRTS = ["#ff4f81", "#3f7bff", "#ffb020"];

/** Tính tư thế mọi nhân vật ở frame hiện tại theo các nhịp (beats) chia đều trong cảnh. */
export const useBeats = (scene: Skit) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const n = scene.beats.length;
  const per = durationInFrames / n;
  const idx = Math.min(n - 1, Math.floor(frame / per));
  const beat = scene.beats[idx];
  const local = frame - idx * per;
  const prevBeat = idx > 0 ? scene.beats[idx - 1] : null;
  const poseOf = (b: typeof beat | null, ci: number): Pose =>
    b ? (b.who === ci ? b.pose : b.others) : "idle";
  const poses = scene.characters.map((_, ci) => {
    const cur = poseOf(beat, ci);
    const prev = prevBeat ? poseOf(prevBeat, ci) : cur;
    return { cur, live: computePose(prev, cur, local / 8, frame + ci * 17) };
  });
  return { beat, idx, local, per, poses };
};

const Bubble: React.FC<{
  text: string;
  x: number;
  headY: number;
  local: number;
  font: string;
  lineArt: boolean;
  ink: string;
}> = ({ text, x, headY, local, font, lineArt, ink }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: local, fps, config: { damping: 12 } });
  const w = 560;
  const left = Math.max(70, Math.min(930 - w, x - w / 2));
  const tailX = Math.max(left + 40, Math.min(left + w - 40, x));
  const bottom = headY - 30;
  return (
    <>
      <div
        style={{
          position: "absolute",
          left,
          width: w,
          bottom: 1920 - bottom,
          display: "flex",
          justifyContent: "center",
          transform: `scale(${s})`,
          transformOrigin: `${tailX - left}px 100%`,
        }}
      >
        <div
          style={{
            background: "#fff",
            color: "#1b1b1b",
            border: `${lineArt ? 7 : 6}px solid ${ink}`,
            borderRadius: 36,
            padding: "20px 30px",
            fontFamily: font,
            fontSize: 46,
            fontWeight: 700,
            lineHeight: 1.25,
            textAlign: "center",
            boxShadow: lineArt ? "none" : "0 10px 0 rgba(0,0,0,0.18)",
          }}
        >
          {text}
        </div>
      </div>
      <svg
        width={1080}
        height={1920}
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${s})`,
          transformOrigin: `${tailX}px ${bottom}px`,
        }}
      >
        <path
          d={`M ${tailX - 22} ${bottom - 4} L ${tailX + 22} ${bottom - 4} L ${tailX + 4} ${bottom + 34} Z`}
          fill="#fff"
          stroke={ink}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <line
          x1={tailX - 19}
          y1={bottom - 7}
          x2={tailX + 19}
          y2={bottom - 7}
          stroke="#fff"
          strokeWidth={8}
        />
      </svg>
    </>
  );
};

export const SkitScene: React.FC<{ scene: Skit; palette: Palette }> = ({
  scene,
  palette,
}) => {
  const style = useStyle();
  const frame = useCurrentFrame();
  const { beat, local, poses } = useBeats(scene);
  const xs = slotsX(scene.characters.length);
  const ink = style.name === "neon" ? "#00e5ff" : "#1b1b1b";
  const headY = FLOOR - FIGURE_HEIGHT;
  const floorColor =
    style.name === "cinematic" ? "#151a22" : "rgba(0,0,0,0.12)";
  const capPop = interpolate(frame, [0, 8], [0, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <SetBackground
        setting={scene.setting}
        lineArt={style.lineArt}
        ink={ink}
        floor={floorColor}
      />
      {style.character === "toy3d" ? (
        <Toy3DStage scene={scene} poses={poses} />
      ) : (
        <svg
          width={1080}
          height={1920}
          style={{ position: "absolute", inset: 0 }}
        >
          {scene.characters.map((c, i) => {
            const P = style.character === "stick" ? StickFigure : CartoonFigure;
            const n = scene.characters.length;
            const flip = n > 1 && i === n - 1;
            return (
              <g key={i} transform={`translate(${xs[i]}, ${FLOOR})`}>
                <ellipse
                  cx={0}
                  cy={0}
                  rx={90}
                  ry={14}
                  fill="#000"
                  opacity={style.lineArt ? 0 : 0.15}
                />
                <P
                  pose={poses[i].live}
                  color={c.color ?? SHIRTS[i % SHIRTS.length]}
                  gender={c.gender}
                  frame={frame + i * 13}
                  ink={ink}
                  glow={
                    style.name === "neon"
                      ? i % 2
                        ? "#ff2bd6"
                        : "#00e5ff"
                      : undefined
                  }
                  flip={flip}
                  holdPhone={poses[i].cur === "phone"}
                />
              </g>
            );
          })}
        </svg>
      )}
      {/* Tên nhân vật dưới chân */}
      {scene.characters.map((c, i) => (
        <div
          key={`n${i}`}
          style={{
            position: "absolute",
            top: FLOOR + 8,
            left: xs[i] - 150,
            width: 300,
            textAlign: "center",
            fontFamily: style.font,
            fontSize: 34,
            fontWeight: 700,
            color: style.lineArt ? ink : palette.text,
            textShadow: style.lineArt ? "none" : "0 3px 0 rgba(0,0,0,0.3)",
          }}
        >
          {c.name}
        </div>
      ))}
      {beat.line ? (
        <Bubble
          key={`b${beat.who}-${beat.line}`}
          text={beat.line}
          x={xs[beat.who] ?? 500}
          headY={headY}
          local={local}
          font={style.font}
          lineArt={style.lineArt}
          ink={ink}
        />
      ) : null}
      {scene.caption ? (
        <div
          style={{
            position: "absolute",
            top: 230,
            left: 70,
            right: 150,
            textAlign: "center",
            fontFamily: style.font,
            fontSize: 64,
            fontWeight: 800,
            lineHeight: 1.15,
            color:
              style.lineArt && style.name !== "neon" ? "#1b1b1b" : palette.text,
            textShadow: style.textShadow,
            opacity: capPop,
          }}
        >
          {scene.caption}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
