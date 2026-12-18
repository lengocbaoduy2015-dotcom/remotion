import React, { useMemo } from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Html5Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { FPS, Scene, Script, ScriptInput, scriptSchema } from "./schema";
import {
  ChatScene,
  CtaScene,
  HookScene,
  MemeScene,
  TextScene,
  VersusScene,
} from "./scenes";
import { SkitScene } from "./SkitScene";
import { resolveStyle, StyleContext, useStyle } from "./styles";
import { Palette, palettes, SAFE } from "./theme";

const SceneSwitch: React.FC<{ scene: Scene; palette: Palette }> = ({
  scene,
  palette,
}) => {
  switch (scene.type) {
    case "skit":
      return <SkitScene scene={scene} palette={palette} />;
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

/** Góc máy ảo: chuyển động liên tục trong suốt cảnh. */
const Camera: React.FC<{
  kind: Scene["camera"];
  children: React.ReactNode;
}> = ({ kind, children }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const p = Math.min(1, frame / Math.max(1, durationInFrames - 1));
  let transform = "none";
  switch (kind) {
    case "push-in":
      transform = `scale(${1 + 0.14 * p})`;
      break;
    case "pull-out":
      transform = `scale(${1.16 - 0.16 * p})`;
      break;
    case "pan-left":
      transform = `scale(1.12) translateX(${interpolate(p, [0, 1], [50, -50])}px)`;
      break;
    case "pan-right":
      transform = `scale(1.12) translateX(${interpolate(p, [0, 1], [-50, 50])}px)`;
      break;
    case "shake": {
      const k = Math.max(0.25, 1 - p);
      const x = (Math.sin(frame * 1.7) + Math.sin(frame * 3.1)) * 9 * k;
      const y = (Math.cos(frame * 2.3) + Math.sin(frame * 1.3)) * 9 * k;
      transform = `scale(1.06) translate(${x}px, ${y}px) rotate(${Math.sin(frame * 1.9) * 0.8 * k}deg)`;
      break;
    }
    case "dutch":
      transform = `scale(1.1) rotate(${interpolate(p, [0, 1], [-3, -5])}deg)`;
      break;
    case "punch": {
      const s = spring({ frame, fps, config: { damping: 10, stiffness: 180 } });
      transform = `scale(${interpolate(s, [0, 1], [1.35, 1.06])})`;
      break;
    }
    default:
      break;
  }
  return <AbsoluteFill style={{ transform }}>{children}</AbsoluteFill>;
};

/** Chuyển cảnh: hiệu ứng khi cảnh xuất hiện. */
const Enter: React.FC<{
  kind: Scene["transition"];
  children: React.ReactNode;
}> = ({ kind, children }) => {
  const frame = useCurrentFrame();
  const c = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
  let style: React.CSSProperties = {};
  let overlay: React.ReactNode = null;
  switch (kind) {
    case "zoom":
      style = {
        transform: `scale(${interpolate(frame, [0, 6], [1.08, 1], c)})`,
        opacity: interpolate(frame, [0, 4], [0, 1], c),
      };
      break;
    case "slide-up":
      style = {
        transform: `translateY(${interpolate(frame, [0, 8], [100, 0], c)}%)`,
      };
      break;
    case "slide-left":
      style = {
        transform: `translateX(${interpolate(frame, [0, 8], [100, 0], c)}%)`,
      };
      break;
    case "whip": {
      const x = interpolate(frame, [0, 6], [-110, 0], {
        ...c,
        easing: (t) => 1 - (1 - t) ** 3,
      });
      style = {
        transform: `translateX(${x}%)`,
        filter: `blur(${interpolate(frame, [0, 6], [24, 0], c)}px)`,
      };
      break;
    }
    case "flash":
      overlay = (
        <AbsoluteFill
          style={{
            background: "#fff",
            opacity: interpolate(frame, [0, 7], [1, 0], c),
          }}
        />
      );
      break;
    case "glitch": {
      const on = frame < 8;
      const j = on ? ((frame * 37) % 7) - 3 : 0;
      style = {
        transform: `translate(${j * 8}px, ${-j * 3}px)`,
        filter: on
          ? `hue-rotate(${j * 40}deg) saturate(${1 + Math.abs(j) * 0.4})`
          : undefined,
      };
      break;
    }
    default:
      break;
  }
  return (
    <AbsoluteFill style={style}>
      {children}
      {overlay}
    </AbsoluteFill>
  );
};

/** Phụ đề lời đọc, đặt ngay trên vùng giao diện TikTok che ở dưới. */
const Subtitle: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { font: fontFamily } = useStyle();
  const o = interpolate(frame, [2, 7], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: SAFE.left,
        right: SAFE.right,
        bottom: SAFE.bottom,
        display: "flex",
        justifyContent: "center",
        opacity: o,
      }}
    >
      <div
        style={{
          fontFamily,
          background: "rgba(0,0,0,0.72)",
          color: "#fff",
          fontSize: 40,
          fontWeight: 500,
          lineHeight: 1.3,
          padding: "14px 24px",
          borderRadius: 18,
          textAlign: "center",
        }}
      >
        {text}
      </div>
    </div>
  );
};

type Sfx = { name: string; frame: number; volume: number };

/** Gom mọi hiệu ứng âm thanh: do kịch bản chỉ định và tự động (chat, whip). */
const collectSfx = (script: Script, fps: number) => {
  const out: Sfx[] = [];
  let from = 0;
  for (const sc of script.scenes) {
    const dur = Math.round(sc.durationSec * fps);
    for (const s of sc.sfx) {
      out.push({
        name: s.name,
        frame: from + Math.round(s.atSec * fps),
        volume: s.volume,
      });
    }
    if (script.autoSfx) {
      if (
        sc.transition === "whip" &&
        !sc.sfx.some((s) => s.name === "whoosh" && s.atSec < 0.3)
      ) {
        out.push({ name: "whoosh", frame: Math.max(0, from - 4), volume: 0.6 });
      }
      if (sc.type === "chat") {
        // Phải khớp nhịp xuất hiện tin nhắn trong ChatScene.
        const start = Math.round(0.25 * fps);
        const step = Math.max(
          8,
          Math.floor((dur * 0.85 - start) / sc.messages.length),
        );
        sc.messages.forEach((m, i) => {
          out.push({
            name: m.from === "me" ? "send" : "notification",
            frame: from + start + i * step,
            volume: 0.55,
          });
        });
      }
    }
    from += dur;
  }
  return out;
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

export const FunnyVideo: React.FC<ScriptInput> = (input) => {
  const script = useMemo(() => scriptSchema.parse(input), [input]);
  const style = useMemo(() => resolveStyle(script.style), [script.style]);
  const palette = style.palette(palettes[script.theme]);
  const { fps, durationInFrames } = useVideoConfig();

  const timeline = useMemo(() => {
    let from = 0;
    return script.scenes.map((scene) => {
      const dur = Math.round(scene.durationSec * fps);
      const item = { scene, from, dur };
      from += dur;
      return item;
    });
  }, [script, fps]);

  const sfx = useMemo(() => collectSfx(script, fps), [script, fps]);

  // Nhạc nền tự giảm khi có giọng đọc (ducking), mờ dần ở đầu và cuối.
  const voiceRanges = timeline
    .filter((t) => t.scene.voiceFile)
    .map((t) => [t.from, t.from + t.dur] as const);
  const musicVolume = (f: number) => {
    const speaking = voiceRanges.some(([a, b]) => f >= a && f < b);
    const base = script.music.volume * (speaking ? 0.45 : 1);
    const fade = Math.min(
      interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp" }),
      interpolate(f, [durationInFrames - 30, durationInFrames], [1, 0], {
        extrapolateLeft: "clamp",
      }),
    );
    return base * fade;
  };

  const Backdrop = style.Backdrop;
  const Overlay = style.Overlay;

  return (
    <StyleContext.Provider value={style}>
      <AbsoluteFill
        style={{
          background: `linear-gradient(160deg, ${palette.bg}, ${palette.bg2})`,
        }}
      >
        {Backdrop ? <Backdrop palette={palette} /> : null}
        <AbsoluteFill style={{ filter: style.filter }}>
          {timeline.map(({ scene, from, dur }, i) => (
            <Sequence
              key={i}
              from={from}
              durationInFrames={dur}
              name={`${i + 1}. ${scene.type}`}
            >
              <Enter kind={scene.transition}>
                <Camera kind={scene.camera}>
                  <SceneSwitch scene={scene} palette={palette} />
                </Camera>
              </Enter>
              {scene.voiceFile ? (
                <Html5Audio src={staticFile(scene.voiceFile)} />
              ) : null}
            </Sequence>
          ))}
        </AbsoluteFill>
        {Overlay ? <Overlay /> : null}
        {timeline.map(({ scene, from, dur }, i) =>
          script.subtitles && scene.voice ? (
            <Sequence
              key={`sub-${i}`}
              from={from}
              durationInFrames={dur}
              name={`phụ đề ${i + 1}`}
            >
              <Subtitle text={scene.voice} />
            </Sequence>
          ) : null,
        )}
        {sfx.map((s, i) => (
          <Sequence
            key={`sfx-${i}`}
            from={s.frame}
            name={`sfx ${s.name}`}
            layout="none"
          >
            <Html5Audio
              src={staticFile(`sfx/${s.name}.mp3`)}
              volume={s.volume}
            />
          </Sequence>
        ))}
        {script.music.track !== "none" ? (
          <Html5Audio
            src={staticFile(`music/${script.music.track}.mp3`)}
            volume={musicVolume}
            loop
          />
        ) : null}
        <ProgressBar color={palette.accent} />
      </AbsoluteFill>
    </StyleContext.Provider>
  );
};

export const calculateFunnyMetadata: CalculateMetadataFunction<ScriptInput> = ({
  props,
}) => {
  const frames = props.scenes.reduce(
    (s, sc) => s + Math.round(sc.durationSec * FPS),
    0,
  );
  return {
    durationInFrames: Math.max(1, frames),
    fps: FPS,
  };
};
