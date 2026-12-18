import React from "react";
import type { SettingName } from "./schema";

/**
 * Bối cảnh cho cảnh diễn, vẽ bằng SVG trong khung 1080x1920.
 * Sàn ở y = FLOOR. lineArt = chỉ vẽ nét (người que, neon), ngược lại tô màu.
 */
export const FLOOR = 1280;

type SetProps = { lineArt: boolean; ink: string };

const F = (lineArt: boolean, color: string) => (lineArt ? "none" : color);

const Office: React.FC<SetProps> = ({ lineArt, ink }) => (
  <g stroke={ink} strokeWidth={lineArt ? 7 : 5} strokeLinejoin="round">
    <rect
      x={620}
      y={360}
      width={330}
      height={300}
      rx={10}
      fill={F(lineArt, "#cfe9ff")}
    />
    <line x1={785} y1={360} x2={785} y2={660} />
    <line x1={620} y1={510} x2={950} y2={510} />
    <rect
      x={560}
      y={1060}
      width={460}
      height={34}
      rx={8}
      fill={F(lineArt, "#b9875a")}
    />
    <line x1={600} y1={1094} x2={600} y2={FLOOR} />
    <line x1={980} y1={1094} x2={980} y2={FLOOR} />
    <rect
      x={700}
      y={930}
      width={190}
      height={124}
      rx={8}
      fill={F(lineArt, "#3a3f4b")}
    />
    <rect x={770} y={1054} width={50} height={8} fill={F(lineArt, "#3a3f4b")} />
    <rect
      x={120}
      y={1120}
      width={90}
      height={110}
      rx={10}
      fill={F(lineArt, "#d9734e")}
    />
    <path
      d="M 165 1120 Q 120 1020 150 980 M 165 1120 Q 175 1010 210 990 M 165 1120 Q 200 1060 240 1060"
      fill="none"
      stroke={lineArt ? ink : "#3f9d4a"}
      strokeWidth={12}
      strokeLinecap="round"
    />
  </g>
);

const Home: React.FC<SetProps> = ({ lineArt, ink }) => (
  <g stroke={ink} strokeWidth={lineArt ? 7 : 5} strokeLinejoin="round">
    <rect
      x={160}
      y={420}
      width={300}
      height={200}
      rx={8}
      fill={F(lineArt, "#ffe7a8")}
    />
    <rect
      x={120}
      y={1060}
      width={840}
      height={150}
      rx={40}
      fill={F(lineArt, "#7d6bd6")}
    />
    <rect
      x={150}
      y={980}
      width={780}
      height={110}
      rx={40}
      fill={F(lineArt, "#9a8af0")}
    />
    <line x1={170} y1={1210} x2={170} y2={FLOOR} />
    <line x1={910} y1={1210} x2={910} y2={FLOOR} />
    <line x1={860} y1={520} x2={860} y2={980} />
    <path
      d="M 800 520 L 920 520 L 890 440 L 830 440 Z"
      fill={F(lineArt, "#ffd23f")}
    />
  </g>
);

const Cafe: React.FC<SetProps> = ({ lineArt, ink }) => (
  <g stroke={ink} strokeWidth={lineArt ? 7 : 5} strokeLinejoin="round">
    <rect
      x={120}
      y={360}
      width={360}
      height={260}
      rx={12}
      fill={F(lineArt, "#2f3a33")}
    />
    <line x1={160} y1={420} x2={420} y2={420} stroke={lineArt ? ink : "#fff"} />
    <line x1={160} y1={480} x2={380} y2={480} stroke={lineArt ? ink : "#fff"} />
    <line x1={160} y1={540} x2={400} y2={540} stroke={lineArt ? ink : "#fff"} />
    {[640, 820].map((x) => (
      <g key={x}>
        <line x1={x} y1={0} x2={x} y2={420} />
        <path
          d={`M ${x - 50} 470 Q ${x} 400 ${x + 50} 470 Z`}
          fill={F(lineArt, "#ffcf5a")}
        />
      </g>
    ))}
    <ellipse cx={540} cy={1120} rx={300} ry={30} fill={F(lineArt, "#c48b5c")} />
    <line x1={540} y1={1150} x2={540} y2={FLOOR} />
    <path
      d="M 470 1040 L 500 1100 L 560 1100 L 590 1040 Z"
      fill={F(lineArt, "#f2d1a8")}
    />
    <line x1={545} y1={1040} x2={570} y2={990} />
  </g>
);

const Street: React.FC<SetProps> = ({ lineArt, ink }) => (
  <g stroke={ink} strokeWidth={lineArt ? 7 : 5} strokeLinejoin="round">
    <rect
      x={40}
      y={520}
      width={260}
      height={810}
      fill={F(lineArt, "#8fa7c9")}
    />
    <rect
      x={320}
      y={700}
      width={220}
      height={630}
      fill={F(lineArt, "#c9a28f")}
    />
    <rect
      x={760}
      y={460}
      width={280}
      height={870}
      fill={F(lineArt, "#a3c98f")}
    />
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i}>
        <rect
          x={80}
          y={580 + i * 140}
          width={60}
          height={70}
          fill={F(lineArt, "#fff3b0")}
        />
        <rect
          x={200}
          y={580 + i * 140}
          width={60}
          height={70}
          fill={F(lineArt, "#fff3b0")}
        />
        <rect
          x={810}
          y={520 + i * 150}
          width={70}
          height={80}
          fill={F(lineArt, "#fff3b0")}
        />
        <rect
          x={930}
          y={520 + i * 150}
          width={70}
          height={80}
          fill={F(lineArt, "#fff3b0")}
        />
      </g>
    ))}
    <line x1={640} y1={760} x2={640} y2={FLOOR} strokeWidth={14} />
    <circle cx={640} cy={740} r={30} fill={F(lineArt, "#ffe680")} />
  </g>
);

const Classroom: React.FC<SetProps> = ({ lineArt, ink }) => (
  <g stroke={ink} strokeWidth={lineArt ? 7 : 5} strokeLinejoin="round">
    <rect
      x={100}
      y={380}
      width={880}
      height={420}
      rx={10}
      fill={F(lineArt, "#24543c")}
      stroke={lineArt ? ink : "#8a5a2b"}
      strokeWidth={16}
    />
    <path
      d="M 180 480 L 420 480 M 180 560 L 520 560 M 180 640 L 360 640"
      stroke={lineArt ? ink : "#e8f5ec"}
      strokeWidth={8}
      strokeLinecap="round"
    />
    <rect
      x={130}
      y={1120}
      width={300}
      height={30}
      fill={F(lineArt, "#c48b5c")}
    />
    <line x1={160} y1={1150} x2={160} y2={FLOOR} />
    <line x1={400} y1={1150} x2={400} y2={FLOOR} />
  </g>
);

const Bedroom: React.FC<SetProps> = ({ lineArt, ink }) => (
  <g stroke={ink} strokeWidth={lineArt ? 7 : 5} strokeLinejoin="round">
    <rect
      x={620}
      y={380}
      width={300}
      height={260}
      rx={10}
      fill={F(lineArt, "#1c2551")}
    />
    <circle cx={840} cy={450} r={34} fill={F(lineArt, "#fff6c8")} />
    <rect
      x={80}
      y={1080}
      width={620}
      height={160}
      rx={20}
      fill={F(lineArt, "#f6b8c8")}
    />
    <rect
      x={80}
      y={940}
      width={40}
      height={300}
      rx={10}
      fill={F(lineArt, "#a0705a")}
    />
    <rect
      x={130}
      y={1020}
      width={180}
      height={70}
      rx={30}
      fill={F(lineArt, "#fff")}
    />
    <line x1={120} y1={1240} x2={120} y2={FLOOR} />
    <line x1={680} y1={1240} x2={680} y2={FLOOR} />
  </g>
);

const Party: React.FC<SetProps> = ({ lineArt, ink }) => {
  const colors = ["#ff4f81", "#ffd23f", "#3fb6ff", "#5cd65c"];
  return (
    <g stroke={ink} strokeWidth={lineArt ? 7 : 5} strokeLinejoin="round">
      <path d="M 0 300 Q 270 420 540 300 Q 810 420 1080 300" fill="none" />
      {Array.from({ length: 9 }).map((_, i) => {
        const x = 60 + i * 120;
        const y = 330 + (i % 2 ? 40 : 30);
        return (
          <path
            key={i}
            d={`M ${x - 30} ${y} L ${x + 30} ${y} L ${x} ${y + 60} Z`}
            fill={F(lineArt, colors[i % 4])}
          />
        );
      })}
      {[150, 930].map((x, i) => (
        <g key={x}>
          <line x1={x} y1={700} x2={x + 10} y2={1000} strokeWidth={4} />
          <ellipse
            cx={x}
            cy={640}
            rx={60}
            ry={74}
            fill={F(lineArt, colors[i + 1])}
          />
        </g>
      ))}
    </g>
  );
};

const SETS: Record<SettingName, React.FC<SetProps> | null> = {
  none: null,
  office: Office,
  home: Home,
  cafe: Cafe,
  street: Street,
  classroom: Classroom,
  bedroom: Bedroom,
  party: Party,
};

export const SetBackground: React.FC<{
  setting: SettingName;
  lineArt: boolean;
  ink: string;
  floor: string;
}> = ({ setting, lineArt, ink, floor }) => {
  const C = SETS[setting];
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      {C ? <C lineArt={lineArt} ink={ink} /> : null}
      {lineArt ? (
        <line
          x1={0}
          y1={FLOOR}
          x2={1080}
          y2={FLOOR}
          stroke={ink}
          strokeWidth={8}
        />
      ) : (
        <rect x={0} y={FLOOR} width={1080} height={1920 - FLOOR} fill={floor} />
      )}
    </svg>
  );
};
