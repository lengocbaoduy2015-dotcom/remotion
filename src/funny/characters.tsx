import React from "react";
import type { Pose } from "./schema";

/**
 * Mô hình tư thế 2D dùng chung cho người que và hoạt hình 2D.
 * Góc tính bằng độ, 0 = chỉ thẳng xuống, dương = xoè ra ngoài cơ thể.
 * Góc thứ hai (khuỷu tay/đầu gối) cộng dồn lên góc thứ nhất; âm = gập vào trong.
 */
type Limb = [number, number];
type Face =
  | "neutral"
  | "talk"
  | "shock"
  | "laugh"
  | "cry"
  | "angry"
  | "smile"
  | "meh"
  | "down";

type PoseDef = {
  lArm: Limb;
  rArm: Limb;
  lLeg: Limb;
  rLeg: Limb;
  face: Face;
  headTilt: number;
};

const POSES: Record<Pose, PoseDef> = {
  idle: {
    lArm: [12, 4],
    rArm: [12, 4],
    lLeg: [8, 0],
    rLeg: [8, 0],
    face: "neutral",
    headTilt: 0,
  },
  talk: {
    lArm: [12, 4],
    rArm: [45, -70],
    lLeg: [8, 0],
    rLeg: [8, 0],
    face: "talk",
    headTilt: 0,
  },
  shock: {
    lArm: [150, 15],
    rArm: [150, 15],
    lLeg: [14, 0],
    rLeg: [14, 0],
    face: "shock",
    headTilt: 0,
  },
  laugh: {
    lArm: [35, -95],
    rArm: [35, -95],
    lLeg: [10, 0],
    rLeg: [10, 0],
    face: "laugh",
    headTilt: -8,
  },
  cry: {
    lArm: [100, -237],
    rArm: [100, -237],
    lLeg: [6, 0],
    rLeg: [6, 0],
    face: "cry",
    headTilt: 10,
  },
  facepalm: {
    lArm: [12, 4],
    rArm: [100, -237],
    lLeg: [8, 0],
    rLeg: [8, 0],
    face: "down",
    headTilt: 14,
  },
  wave: {
    lArm: [12, 4],
    rArm: [150, -25],
    lLeg: [8, 0],
    rLeg: [8, 0],
    face: "smile",
    headTilt: -4,
  },
  angry: {
    lArm: [45, -115],
    rArm: [45, -115],
    lLeg: [16, 0],
    rLeg: [16, 0],
    face: "angry",
    headTilt: 0,
  },
  shrug: {
    lArm: [35, 95],
    rArm: [35, 95],
    lLeg: [8, 0],
    rLeg: [8, 0],
    face: "meh",
    headTilt: 6,
  },
  phone: {
    lArm: [12, 4],
    rArm: [20, -150],
    lLeg: [8, 0],
    rLeg: [8, 0],
    face: "down",
    headTilt: 16,
  },
  run: {
    lArm: [30, -60],
    rArm: [30, -60],
    lLeg: [30, -40],
    rLeg: [30, -40],
    face: "shock",
    headTilt: -6,
  },
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpLimb = (a: Limb, b: Limb, t: number): Limb => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
];

/** Tư thế ở frame hiện tại: chuyển mượt từ tư thế trước + chuyển động phụ (nói, vẫy, cười...). */
export const computePose = (
  prev: Pose,
  cur: Pose,
  t: number,
  frame: number,
) => {
  const a = POSES[prev];
  const b = POSES[cur];
  const e = Math.min(1, t);
  const p: PoseDef = {
    lArm: lerpLimb(a.lArm, b.lArm, e),
    rArm: lerpLimb(a.rArm, b.rArm, e),
    lLeg: lerpLimb(a.lLeg, b.lLeg, e),
    rLeg: lerpLimb(a.rLeg, b.rLeg, e),
    face: e > 0.5 ? b.face : a.face,
    headTilt: lerp(a.headTilt, b.headTilt, e),
  };
  let bob = Math.sin(frame / 9) * 3; // thở
  let dx = 0;
  let jump = 0;
  let mouthOpen = 0;
  switch (cur) {
    case "talk":
      p.rArm = [
        p.rArm[0] + Math.sin(frame / 5) * 12,
        p.rArm[1] + Math.sin(frame / 4) * 15,
      ];
      mouthOpen = Math.abs(Math.sin(frame / 2.6));
      break;
    case "wave":
      p.rArm = [p.rArm[0], p.rArm[1] + Math.sin(frame / 2.5) * 30];
      break;
    case "laugh":
      bob += Math.abs(Math.sin(frame / 2)) * 10;
      mouthOpen = 0.6 + 0.4 * Math.abs(Math.sin(frame / 2));
      break;
    case "angry":
      dx = Math.sin(frame * 1.9) * 4;
      mouthOpen = 0.4;
      break;
    case "shock":
      jump = Math.max(0, Math.sin(Math.min(1, t) * Math.PI)) * 40;
      mouthOpen = 1;
      break;
    case "cry":
      bob += Math.sin(frame / 3) * 4;
      break;
    case "run": {
      const s = Math.sin(frame / 2.5);
      p.lLeg = [s * 35, -Math.abs(s) * 40];
      p.rLeg = [-s * 35, -Math.abs(s) * 40];
      p.lArm = [-s * 40, -60];
      p.rArm = [s * 40, -60];
      bob += Math.abs(s) * 8;
      break;
    }
    default:
      break;
  }
  return { ...p, bob, dx, jump, mouthOpen };
};

export type LivePose = ReturnType<typeof computePose>;

const rad = (d: number) => (d * Math.PI) / 180;
/** Điểm cuối của một đoạn chi. side = -1 bên trái màn hình, 1 bên phải. */
const seg = (
  x: number,
  y: number,
  angle: number,
  len: number,
  side: number,
) => ({
  x: x + side * Math.sin(rad(angle)) * len,
  y: y + Math.cos(rad(angle)) * len,
});

const limbPoints = (
  x: number,
  y: number,
  limb: Limb,
  len: number,
  side: number,
) => {
  const j = seg(x, y, limb[0], len, side);
  const end = seg(j.x, j.y, limb[0] + limb[1], len, side);
  return { j, end };
};

// Kích thước nhân vật (đơn vị px, gốc ở giữa hông).
const TORSO = 170;
const UPPER = 95;
const LEG = 115;
const HEAD = 62;

/** Khuôn mặt dùng chung. */
const FaceSvg: React.FC<{
  face: Face;
  mouthOpen: number;
  ink: string;
  frame: number;
  r: number;
}> = ({ face, mouthOpen, ink, frame, r }) => {
  const ey = -r * 0.12;
  const ex = r * 0.36;
  const sw = Math.max(5, r * 0.09);
  const blink = frame % 90 < 4 && face !== "shock";
  const eye = (cx: number) => {
    if (face === "laugh" || face === "smile")
      return (
        <path
          d={`M ${cx - 10} ${ey + 4} Q ${cx} ${ey - 8} ${cx + 10} ${ey + 4}`}
          stroke={ink}
          strokeWidth={sw}
          fill="none"
          strokeLinecap="round"
        />
      );
    if (face === "angry")
      return (
        <g>
          <line
            x1={cx - 14}
            y1={ey - 16 + (cx < 0 ? -4 : 6)}
            x2={cx + 14}
            y2={ey - 16 + (cx < 0 ? 6 : -4)}
            stroke={ink}
            strokeWidth={sw}
            strokeLinecap="round"
          />
          <circle cx={cx} cy={ey + 2} r={6} fill={ink} />
        </g>
      );
    if (face === "down" || face === "meh" || blink)
      return (
        <line
          x1={cx - 10}
          y1={ey + 2}
          x2={cx + 10}
          y2={ey + 2}
          stroke={ink}
          strokeWidth={sw}
          strokeLinecap="round"
        />
      );
    if (face === "shock")
      return (
        <circle
          cx={cx}
          cy={ey}
          r={11}
          fill="#fff"
          stroke={ink}
          strokeWidth={sw * 0.7}
        />
      );
    return <circle cx={cx} cy={ey} r={7} fill={ink} />;
  };
  const my = r * 0.38;
  let mouth: React.ReactNode;
  switch (face) {
    case "laugh":
    case "talk":
    case "shock":
    case "angry": {
      const h = 4 + mouthOpen * (face === "shock" ? 26 : 18);
      mouth = (
        <ellipse
          cx={0}
          cy={my}
          rx={face === "shock" ? 12 : 16}
          ry={h / 2}
          fill={ink}
        />
      );
      break;
    }
    case "smile":
      mouth = (
        <path
          d={`M -18 ${my - 4} Q 0 ${my + 14} 18 ${my - 4}`}
          stroke={ink}
          strokeWidth={sw}
          fill="none"
          strokeLinecap="round"
        />
      );
      break;
    case "cry":
      mouth = (
        <path
          d={`M -16 ${my + 8} Q 0 ${my - 8} 16 ${my + 8}`}
          stroke={ink}
          strokeWidth={sw}
          fill="none"
          strokeLinecap="round"
        />
      );
      break;
    case "meh":
      mouth = (
        <path
          d={`M -14 ${my} Q 0 ${my + 4} 14 ${my - 4}`}
          stroke={ink}
          strokeWidth={sw}
          fill="none"
          strokeLinecap="round"
        />
      );
      break;
    default:
      mouth = (
        <line
          x1={-12}
          y1={my}
          x2={12}
          y2={my}
          stroke={ink}
          strokeWidth={sw}
          strokeLinecap="round"
        />
      );
  }
  const tears =
    face === "cry"
      ? [-ex, ex].map((cx, i) => {
          const fall = ((frame * 4 + i * 30) % 60) / 60;
          return (
            <ellipse
              key={i}
              cx={cx}
              cy={ey + 14 + fall * r * 0.9}
              rx={6}
              ry={10}
              fill="#4fb3ff"
              opacity={1 - fall}
            />
          );
        })
      : null;
  return (
    <g>
      {eye(-ex)}
      {eye(ex)}
      {mouth}
      {tears}
    </g>
  );
};

export type CharacterProps = {
  pose: LivePose;
  color: string;
  gender: "nam" | "nu";
  frame: number;
  /** Màu nét (người que, đường viền). */
  ink: string;
  skin?: string;
  glow?: string;
  /** Lật ngang để nhân vật quay mặt về phía người kia. */
  flip?: boolean;
  holdPhone?: boolean;
};

/** Người que: nét bút dày, đầu tròn. */
export const StickFigure: React.FC<CharacterProps> = ({
  pose,
  frame,
  ink,
  glow,
  flip,
  holdPhone,
  color,
}) => {
  const sw = 12;
  const hipY = 0;
  const neckY = -TORSO;
  const L = limbPoints(0, neckY + 12, pose.lArm, UPPER, -1);
  const R = limbPoints(0, neckY + 12, pose.rArm, UPPER, 1);
  const LL = limbPoints(0, hipY, pose.lLeg, LEG, -1);
  const RL = limbPoints(0, hipY, pose.rLeg, LEG, 1);
  const path = (
    a: { x: number; y: number },
    b: { x: number; y: number },
    c: { x: number; y: number },
  ) => `M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y}`;
  const filter = glow
    ? `drop-shadow(0 0 8px ${glow}) drop-shadow(0 0 18px ${glow})`
    : undefined;
  return (
    <g
      transform={`translate(${pose.dx}, ${-pose.bob - pose.jump - LEG * 2}) scale(${flip ? -1 : 1}, 1)`}
      style={{ filter }}
    >
      <g
        stroke={ink}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <line x1={0} y1={hipY} x2={0} y2={neckY} />
        <path d={path({ x: 0, y: hipY }, LL.j, LL.end)} />
        <path d={path({ x: 0, y: hipY }, RL.j, RL.end)} />
        <path d={path({ x: 0, y: neckY + 12 }, L.j, L.end)} />
        <path d={path({ x: 0, y: neckY + 12 }, R.j, R.end)} />
      </g>
      {holdPhone ? (
        <rect
          x={R.end.x - 16}
          y={R.end.y - 40}
          width={32}
          height={56}
          rx={6}
          fill={color}
          stroke={ink}
          strokeWidth={5}
        />
      ) : null}
      <g transform={`translate(0, ${neckY - HEAD}) rotate(${pose.headTilt})`}>
        <circle
          r={HEAD}
          fill={glow ? "none" : "#fff"}
          stroke={ink}
          strokeWidth={sw}
        />
        <FaceSvg
          face={pose.face}
          mouthOpen={pose.mouthOpen}
          ink={ink}
          frame={frame}
          r={HEAD}
        />
      </g>
    </g>
  );
};

/** Hoạt hình 2D: thân áo màu, tay chân bo tròn, tóc theo giới tính. */
export const CartoonFigure: React.FC<CharacterProps> = ({
  pose,
  color,
  gender,
  frame,
  ink,
  skin = "#ffd7b5",
  flip,
  holdPhone,
}) => {
  const neckY = -TORSO;
  const sh = neckY + 20;
  const L = limbPoints(-34, sh, pose.lArm, UPPER, -1);
  const R = limbPoints(34, sh, pose.rArm, UPPER, 1);
  const LL = limbPoints(-22, 0, pose.lLeg, LEG, -1);
  const RL = limbPoints(22, 0, pose.rLeg, LEG, 1);
  const limb = (
    a: { x: number; y: number },
    b: { x: number; y: number },
    c: { x: number; y: number },
    w: number,
    col: string,
  ) => (
    <g>
      <path
        d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y}`}
        stroke={ink}
        strokeWidth={w + 8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d={`M ${a.x} ${a.y} L ${b.x} ${b.y} L ${c.x} ${c.y}`}
        stroke={col}
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  );
  const hair = gender === "nu" ? "#3b2416" : "#20160f";
  const r = HEAD + 6;
  return (
    <g
      transform={`translate(${pose.dx}, ${-pose.bob - pose.jump - LEG * 2 - 10}) scale(${flip ? -1 : 1}, 1)`}
    >
      {/* Tóc dài phía sau (nữ) */}
      {gender === "nu" ? (
        <path
          d={`M ${-r - 6} ${neckY - r} Q ${-r - 20} ${neckY + 60} ${-r + 10} ${neckY + 70} L ${r - 10} ${neckY + 70} Q ${r + 20} ${neckY + 60} ${r + 6} ${neckY - r} Z`}
          fill={hair}
          stroke={ink}
          strokeWidth={6}
          transform={`rotate(${pose.headTilt}, 0, ${neckY})`}
        />
      ) : null}
      {limb({ x: -22, y: 0 }, LL.j, LL.end, 30, "#2d3a5a")}
      {limb({ x: 22, y: 0 }, RL.j, RL.end, 30, "#2d3a5a")}
      <ellipse
        cx={LL.end.x - 8}
        cy={LL.end.y + 8}
        rx={26}
        ry={14}
        fill="#222"
      />
      <ellipse
        cx={RL.end.x + 8}
        cy={RL.end.y + 8}
        rx={26}
        ry={14}
        fill="#222"
      />
      {/* Thân áo */}
      <path
        d={`M -52 ${neckY + 14} Q 0 ${neckY - 6} 52 ${neckY + 14} L 44 18 Q 0 30 -44 18 Z`}
        fill={color}
        stroke={ink}
        strokeWidth={7}
        strokeLinejoin="round"
      />
      {limb({ x: -34, y: sh }, L.j, L.end, 26, color)}
      {limb({ x: 34, y: sh }, R.j, R.end, 26, color)}
      <circle
        cx={L.end.x}
        cy={L.end.y}
        r={17}
        fill={skin}
        stroke={ink}
        strokeWidth={6}
      />
      <circle
        cx={R.end.x}
        cy={R.end.y}
        r={17}
        fill={skin}
        stroke={ink}
        strokeWidth={6}
      />
      {holdPhone ? (
        <rect
          x={R.end.x - 18}
          y={R.end.y - 46}
          width={36}
          height={62}
          rx={8}
          fill="#222"
          stroke={ink}
          strokeWidth={5}
        />
      ) : null}
      <g transform={`translate(0, ${neckY - r + 10}) rotate(${pose.headTilt})`}>
        <circle r={r} fill={skin} stroke={ink} strokeWidth={7} />
        {/* Tóc trước */}
        {gender === "nu" ? (
          <path
            d={`M ${-r} ${-6} Q ${-r + 4} ${-r - 10} 0 ${-r - 4} Q ${r - 4} ${-r - 10} ${r} ${-6} Q ${r * 0.3} ${-r * 0.55} ${-r} ${-6} Z`}
            fill={hair}
            stroke={ink}
            strokeWidth={6}
          />
        ) : (
          <path
            d={`M ${-r + 2} ${-10} L ${-r + 6} ${-r * 0.7} L ${-r * 0.45} ${-r - 12} L ${-r * 0.1} ${-r * 0.8} L ${r * 0.25} ${-r - 14} L ${r * 0.5} ${-r * 0.8} L ${r - 2} ${-r * 0.6} L ${r - 2} ${-10} Q 0 ${-r * 0.45} ${-r + 2} ${-10} Z`}
            fill={hair}
            stroke={ink}
            strokeWidth={6}
            strokeLinejoin="round"
          />
        )}
        {pose.face === "angry" ? (
          <circle r={r - 4} fill="#ff3b3b" opacity={0.25} />
        ) : null}
        {pose.face === "laugh" || pose.face === "smile" ? (
          <g fill="#ff7a9a" opacity={0.5}>
            <ellipse cx={-r * 0.55} cy={r * 0.25} rx={12} ry={7} />
            <ellipse cx={r * 0.55} cy={r * 0.25} rx={12} ry={7} />
          </g>
        ) : null}
        <FaceSvg
          face={pose.face}
          mouthOpen={pose.mouthOpen}
          ink={ink}
          frame={frame}
          r={r}
        />
      </g>
    </g>
  );
};

export const FIGURE_HEIGHT = LEG * 2 + TORSO + HEAD * 2 + 20;
