import React from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Html5Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FPS, Scene, Script, totalSeconds } from "./schema";
import {
  ChatScene,
  CtaScene,
  HookScene,
  MemeScene,
  TextScene,
  VersusScene,
} from "./scenes";
import { Palette, palettes } from "./theme";

const SceneSwitch: React.FC<{ scene: Scene; palette: Palette }> = ({ scene, palette }) => {
  switch (scene.type) {
    case "hook":
      return <HookScene scene={scene} palette={palette} />;
    case "chat":
      return <ChatScene scene={scene} palette={palette} />;
    case "meme":
      return <MemeScene scene={scene} palette={palette} />;
    case "text":
      return <TextScene scene={scene} palette={palette} />;
    case "versus":
      return <VersusScene scene={scene} palette={palette} />;
    case "cta":
      return <CtaScene scene={scene} palette={palette} />;
  }
};

/** Mỗi cảnh vào bằng một cú zoom nhẹ để giữ nhịp nhanh. */
const Enter: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const s = interpolate(frame, [0, 6], [1.08, 1], { extrapolateRight: "clamp" });
  const o = interpolate(frame, [0, 4], [0, 1], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ transform: `scale(${s})`, opacity: o }}>{children}</AbsoluteFill>;
};

const ProgressBar: React.FC<{ color: string }> = ({ color }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        height: 14,
        width: `${(frame / durationInFrames) * 100}%`,
        background: color,
      }}
    />
  );
};

export const FunnyVideo: React.FC<Script> = (script) => {
  const palette = palettes[script.theme ?? "hong"];
  const { fps } = useVideoConfig();
  let from = 0;
  return (
    <AbsoluteFill
      style={{ background: `linear-gradient(160deg, ${palette.bg}, ${palette.bg2})` }}
    >
      {script.scenes.map((scene, i) => {
        const dur = Math.round(scene.durationSec * fps);
        const seq = (
          <Sequence key={i} from={from} durationInFrames={dur} name={`${i + 1}. ${scene.type}`}>
            <Enter>
              <SceneSwitch scene={scene} palette={palette} />
            </Enter>
            {scene.voiceFile ? <Html5Audio src={staticFile(scene.voiceFile)} /> : null}
          </Sequence>
        );
        from += dur;
        return seq;
      })}
      <ProgressBar color={palette.accent} />
    </AbsoluteFill>
  );
};

export const calculateFunnyMetadata: CalculateMetadataFunction<Script> = ({ props }) => {
  const frames = props.scenes.reduce((s, sc) => s + Math.round(sc.durationSec * FPS), 0);
  return {
    durationInFrames: Math.max(1, frames),
    fps: FPS,
  };
};

export { totalSeconds };
