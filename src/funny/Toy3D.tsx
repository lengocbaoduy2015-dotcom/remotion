import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useCurrentFrame } from "remotion";
import type { LivePose } from "./characters";
import type { Pose, Scene } from "./schema";
import { FLOOR } from "./sets";
import { slotsX } from "./slots";

type Skit = Extract<Scene, { type: "skit" }>;

const SHIRTS = ["#ff4f81", "#3f7bff", "#ffb020"];
const SKIN = "#ffd2ae";
const rad = (d: number) => (d * Math.PI) / 180;

/** Đổi toạ độ màn hình (px) sang toạ độ 3D của camera trực giao. */
const W = (x: number, y: number): [number, number, number] => [
  x - 540,
  960 - y,
  0,
];

const Limb3D: React.FC<{
  at: [number, number, number];
  a1: number;
  a2: number;
  side: number;
  len: number;
  r: number;
  color: string;
  endColor: string;
  endR: number;
}> = ({ at, a1, a2, side, len, r, color, endColor, endR }) => (
  <group position={at} rotation={[0, 0, side * rad(a1)]}>
    <mesh position={[0, -len / 2, 0]}>
      <capsuleGeometry args={[r, len, 6, 12]} />
      <meshStandardMaterial color={color} roughness={0.55} />
    </mesh>
    <group position={[0, -len, 0]} rotation={[0, 0, side * rad(a2)]}>
      <mesh position={[0, -len / 2, 0]}>
        <capsuleGeometry args={[r * 0.92, len, 6, 12]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh position={[0, -len, 0]}>
        <sphereGeometry args={[endR, 20, 16]} />
        <meshStandardMaterial color={endColor} roughness={0.5} />
      </mesh>
    </group>
  </group>
);

/** Nhân vật đồ chơi 3D: thân con nhộng, đầu tròn to, mắt hạt đậu. */
const Toy: React.FC<{
  pose: LivePose;
  cur: Pose;
  color: string;
  gender: "nam" | "nu";
  x: number;
  flip: boolean;
  frame: number;
}> = ({ pose, cur, color, gender, x, flip, frame }) => {
  const s = flip ? -1 : 1;
  const legLen = 100;
  const hipY = legLen * 2 + 30;
  const torso = 150;
  const headR = 92;
  const blink = frame % 90 < 4 && pose.face !== "shock";
  const eyeH =
    pose.face === "laugh" ||
    pose.face === "smile" ||
    pose.face === "down" ||
    pose.face === "meh" ||
    blink
      ? 0.25
      : pose.face === "shock"
        ? 1.5
        : 1;
  const mouthW = pose.face === "shock" ? 0.6 : 1;
  const mouthH = 0.25 + pose.mouthOpen * (pose.face === "shock" ? 1.2 : 0.8);
  const hair = gender === "nu" ? "#3b2416" : "#20160f";
  const [bx, by] = W(x + pose.dx, FLOOR - pose.bob - pose.jump);
  return (
    <group position={[bx, by, 0]} rotation={[0, s * rad(-22), 0]}>
      {/* Chân */}
      <Limb3D
        at={[-24, hipY, 0]}
        a1={pose.lLeg[0]}
        a2={pose.lLeg[1]}
        side={-1}
        len={legLen}
        r={20}
        color="#2d3a5a"
        endColor="#222"
        endR={26}
      />
      <Limb3D
        at={[24, hipY, 0]}
        a1={pose.rLeg[0]}
        a2={pose.rLeg[1]}
        side={1}
        len={legLen}
        r={20}
        color="#2d3a5a"
        endColor="#222"
        endR={26}
      />
      {/* Thân */}
      <mesh position={[0, hipY + torso / 2 - 10, 0]}>
        <capsuleGeometry args={[58, torso - 40, 8, 20]} />
        <meshStandardMaterial color={color} roughness={0.5} />
      </mesh>
      {/* Tay */}
      <Limb3D
        at={[-60, hipY + torso - 30, 0]}
        a1={(flip ? pose.rArm : pose.lArm)[0]}
        a2={(flip ? pose.rArm : pose.lArm)[1]}
        side={-1}
        len={78}
        r={17}
        color={color}
        endColor={SKIN}
        endR={22}
      />
      <Limb3D
        at={[60, hipY + torso - 30, 0]}
        a1={(flip ? pose.lArm : pose.rArm)[0]}
        a2={(flip ? pose.lArm : pose.rArm)[1]}
        side={1}
        len={78}
        r={17}
        color={color}
        endColor={SKIN}
        endR={22}
      />
      {cur === "phone" ? (
        <mesh
          position={[30 * s, hipY + torso - 10, 90]}
          rotation={[rad(-20), 0, 0]}
        >
          <boxGeometry args={[44, 76, 8]} />
          <meshStandardMaterial color="#222" roughness={0.3} />
        </mesh>
      ) : null}
      {/* Đầu */}
      <group
        position={[0, hipY + torso + headR - 20, 0]}
        rotation={[rad(pose.headTilt * 0.6), 0, rad(-pose.headTilt) * s]}
      >
        <mesh>
          <sphereGeometry args={[headR, 36, 28]} />
          <meshStandardMaterial
            color={pose.face === "angry" ? "#ffb39a" : SKIN}
            roughness={0.45}
          />
        </mesh>
        <mesh
          position={[0, 22, -8]}
          scale={[1.04, gender === "nu" ? 1 : 0.82, 1.04]}
        >
          <sphereGeometry
            args={[headR, 36, 28, 0, Math.PI * 2, 0, Math.PI * 0.48]}
          />
          <meshStandardMaterial color={hair} roughness={0.7} />
        </mesh>
        {gender === "nu" ? (
          <mesh position={[0, -30, -40]}>
            <capsuleGeometry args={[70, 80, 6, 16]} />
            <meshStandardMaterial color={hair} roughness={0.7} />
          </mesh>
        ) : null}
        {[-1, 1].map((k) => (
          <mesh
            key={k}
            position={[k * 32, 6, headR - 10]}
            scale={[1, eyeH, 0.6]}
          >
            <sphereGeometry args={[13, 16, 12]} />
            <meshStandardMaterial color="#1b1b1b" roughness={0.3} />
          </mesh>
        ))}
        {pose.face === "cry"
          ? [-1, 1].map((k) => {
              const fall = ((frame * 4 + (k + 1) * 15) % 60) / 60;
              return (
                <mesh
                  key={`t${k}`}
                  position={[k * 34, -10 - fall * 70, headR - 6]}
                >
                  <sphereGeometry args={[8, 12, 10]} />
                  <meshStandardMaterial
                    color="#4fb3ff"
                    transparent
                    opacity={1 - fall}
                  />
                </mesh>
              );
            })
          : null}
        <mesh position={[0, -36, headR - 14]} scale={[mouthW, mouthH, 0.4]}>
          <sphereGeometry args={[22, 20, 14]} />
          <meshStandardMaterial color="#7a2030" roughness={0.4} />
        </mesh>
        {(pose.face === "laugh" || pose.face === "smile") && (
          <>
            <mesh position={[-52, -18, headR - 30]} scale={[1, 0.6, 0.3]}>
              <sphereGeometry args={[16, 12, 10]} />
              <meshStandardMaterial color="#ff7a9a" transparent opacity={0.7} />
            </mesh>
            <mesh position={[52, -18, headR - 30]} scale={[1, 0.6, 0.3]}>
              <sphereGeometry args={[16, 12, 10]} />
              <meshStandardMaterial color="#ff7a9a" transparent opacity={0.7} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
};

export const Toy3DStage: React.FC<{
  scene: Skit;
  poses: { cur: Pose; live: LivePose }[];
}> = ({ scene, poses }) => {
  const frame = useCurrentFrame();
  const xs = slotsX(scene.characters.length);
  return (
    <ThreeCanvas
      width={1080}
      height={1920}
      style={{ position: "absolute", inset: 0 }}
      orthographic
      camera={{
        left: -540,
        right: 540,
        top: 960,
        bottom: -960,
        near: -2000,
        far: 2000,
        position: [0, 0, 1000],
        zoom: 1,
      }}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[300, 600, 800]} intensity={2.2} />
      <directionalLight
        position={[-500, 200, 300]}
        intensity={0.6}
        color="#bcd4ff"
      />
      {scene.characters.map((c, i) => {
        const n = scene.characters.length;
        return (
          <Toy
            key={i}
            pose={poses[i].live}
            cur={poses[i].cur}
            color={c.color ?? SHIRTS[i % SHIRTS.length]}
            gender={c.gender}
            x={xs[i]}
            flip={n > 1 && i === n - 1}
            frame={frame + i * 13}
          />
        );
      })}
    </ThreeCanvas>
  );
};
