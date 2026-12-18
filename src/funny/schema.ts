import { z } from "zod";

/**
 * Định dạng kịch bản chung cho cả đội agent.
 * Biên kịch viết ra file JSON theo schema này, Remotion dựng video từ nó.
 */

export const sfxNames = [
  "whoosh",
  "pop",
  "ding",
  "notification",
  "send",
  "boom",
  "scratch",
  "typing",
  "fail",
  "rise",
  "cash",
] as const;

export const cameras = [
  "static",
  "push-in",
  "pull-out",
  "pan-left",
  "pan-right",
  "shake",
  "dutch",
  "punch",
] as const;

export const transitions = [
  "cut",
  "zoom",
  "slide-up",
  "slide-left",
  "whip",
  "flash",
  "glitch",
] as const;

export const styleNames = [
  "motion",
  "nguoi-que",
  "hoat-hinh-2d",
  "3d",
  "cinematic",
  "truyen-tranh",
  "pixel",
  "neon",
] as const;

export const poses = [
  "idle",
  "talk",
  "shock",
  "laugh",
  "cry",
  "facepalm",
  "wave",
  "angry",
  "shrug",
  "phone",
  "run",
] as const;

export const settings = [
  "none",
  "office",
  "home",
  "cafe",
  "street",
  "classroom",
  "bedroom",
  "party",
] as const;

export const musicTracks = ["vui", "hoi-hop", "chill", "none"] as const;

/**
 * Trường chung cho mọi cảnh: lời đọc AI, góc máy, chuyển cảnh, hiệu ứng âm thanh.
 * voiceFile do lệnh `npm run voice` tự điền.
 */
const voiceFields = {
  voice: z
    .string()
    .max(220)
    .optional()
    .describe("Lời đọc giọng AI cho cảnh này"),
  voiceFile: z.string().optional().describe("Tự điền bởi npm run voice"),
  camera: z
    .enum(cameras)
    .default("static")
    .describe("Chuyển động máy ảo trong cảnh"),
  // eslint-disable-next-line @remotion/non-pure-animation
  transition: z
    .enum(transitions)
    .default("zoom")
    .describe("Cách cảnh này xuất hiện"),
  sfx: z
    .array(
      z.object({
        name: z.enum(sfxNames),
        atSec: z
          .number()
          .min(0)
          .default(0)
          .describe("Thời điểm phát, tính từ đầu cảnh"),
        volume: z.number().min(0).max(1).default(0.8),
      }),
    )
    .max(6)
    .default([]),
};

const duration = z
  .number()
  .min(1)
  .max(12)
  .describe("Thời lượng cảnh, tính bằng giây");

export const hookScene = z.object({
  type: z.literal("hook"),
  text: z.string().min(1).max(70),
  emoji: z.string().optional(),
  durationSec: duration,
  ...voiceFields,
});

export const chatScene = z.object({
  type: z.literal("chat"),
  contactName: z.string().min(1).max(24),
  messages: z
    .array(
      z.object({
        from: z.enum(["me", "them"]),
        text: z.string().min(1).max(90),
      }),
    )
    .min(1)
    .max(7),
  durationSec: duration,
  ...voiceFields,
});

export const memeScene = z.object({
  type: z.literal("meme"),
  top: z.string().max(60).optional(),
  emoji: z.string().min(1),
  bottom: z.string().min(1).max(60),
  durationSec: duration,
  ...voiceFields,
});

export const textScene = z.object({
  type: z.literal("text"),
  text: z.string().min(1).max(120),
  emoji: z.string().optional(),
  durationSec: duration,
  ...voiceFields,
});

export const versusScene = z.object({
  type: z.literal("versus"),
  leftLabel: z.string().min(1).max(20),
  leftText: z.string().min(1).max(60),
  leftEmoji: z.string().min(1),
  rightLabel: z.string().min(1).max(20),
  rightText: z.string().min(1).max(60),
  rightEmoji: z.string().min(1),
  durationSec: duration,
  ...voiceFields,
});

export const ctaScene = z.object({
  type: z.literal("cta"),
  text: z.string().min(1).max(60),
  subtext: z.string().max(60).optional(),
  handle: z.string().max(30).optional(),
  durationSec: duration,
  ...voiceFields,
});

/** Cảnh diễn: nhân vật (người que, 2D, 3D tuỳ phong cách) thoại và làm động tác. */
export const skitScene = z.object({
  type: z.literal("skit"),
  setting: z.enum(settings).default("none").describe("Bối cảnh"),
  characters: z
    .array(
      z.object({
        name: z.string().min(1).max(16),
        gender: z.enum(["nam", "nu"]).default("nam"),
        color: z.string().optional().describe("Màu áo, ví dụ #ff6fa8"),
      }),
    )
    .min(1)
    .max(3),
  beats: z
    .array(
      z.object({
        who: z
          .number()
          .int()
          .min(0)
          .max(2)
          .describe("Chỉ số nhân vật nói/làm động tác"),
        pose: z.enum(poses).default("talk"),
        line: z
          .string()
          .max(70)
          .optional()
          .describe("Câu thoại hiện trong bong bóng"),
        others: z
          .enum(poses)
          .default("idle")
          .describe("Động tác của những nhân vật còn lại"),
      }),
    )
    .min(1)
    .max(6),
  caption: z
    .string()
    .max(50)
    .optional()
    .describe("Chữ lớn phía trên, ví dụ 'POV: ...'"),
  durationSec: duration,
  ...voiceFields,
});

export const scene = z.discriminatedUnion("type", [
  skitScene,
  hookScene,
  chatScene,
  memeScene,
  textScene,
  versusScene,
  ctaScene,
]);

export const voices = ["vi-VN-HoaiMyNeural", "vi-VN-NamMinhNeural"] as const;

export const themes = ["hong", "xanh", "toi", "vang"] as const;

export const scriptSchema = z.object({
  title: z.string().min(1),
  topic: z.string().min(1),
  theme: z.enum(themes).default("hong"),
  style: z
    .enum(styleNames)
    .default("motion")
    .describe("Phong cách hình ảnh của cả video"),
  voice: z
    .object({
      name: z.enum(voices).default("vi-VN-HoaiMyNeural"),
      rate: z.string().default("+15%").describe("Tốc độ đọc, ví dụ +15%"),
      pitch: z.string().default("+0Hz"),
    })
    .default({ name: "vi-VN-HoaiMyNeural", rate: "+15%", pitch: "+0Hz" }),
  music: z
    .object({
      track: z.enum(musicTracks).default("vui"),
      volume: z.number().min(0).max(1).default(0.22),
    })
    .default({ track: "vui", volume: 0.22 }),
  autoSfx: z
    .boolean()
    .default(true)
    .describe(
      "Tự thêm tiếng gửi/nhận tin nhắn, tiếng vút khi chuyển cảnh whip",
    ),
  subtitles: z.boolean().default(true).describe("Hiện phụ đề lời đọc"),
  scenes: z.array(scene).min(3).max(10),
  caption: z.string().min(1).max(300),
  hashtags: z
    .array(z.string().regex(/^#\S+$/))
    .min(1)
    .max(8),
});

export type Script = z.output<typeof scriptSchema>;
/** Dạng JSON người/agent viết ra: các trường có mặc định có thể bỏ trống. */
export type ScriptInput = z.input<typeof scriptSchema>;
export type Scene = z.infer<typeof scene>;
export type StyleName = (typeof styleNames)[number];
export type Pose = (typeof poses)[number];
export type SettingName = (typeof settings)[number];
export type ThemeName = (typeof themes)[number];

export const FPS = 30;

export const totalSeconds = (s: { scenes: { durationSec: number }[] }) =>
  s.scenes.reduce((sum, sc) => sum + sc.durationSec, 0);
