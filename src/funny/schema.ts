import { z } from "zod";

/**
 * Định dạng kịch bản chung cho cả đội agent.
 * Biên kịch viết ra file JSON theo schema này, Remotion dựng video từ nó.
 */

/** Lời đọc AI cho cảnh (tuỳ chọn). voiceFile do lệnh `npm run voice` tự điền. */
const voiceFields = {
  voice: z.string().max(220).optional().describe("Lời đọc giọng AI cho cảnh này"),
  voiceFile: z.string().optional().describe("Tự điền bởi npm run voice"),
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

export const scene = z.discriminatedUnion("type", [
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
  voice: z
    .object({
      name: z.enum(voices).default("vi-VN-HoaiMyNeural"),
      rate: z.string().default("+15%").describe("Tốc độ đọc, ví dụ +15%"),
      pitch: z.string().default("+0Hz"),
    })
    .default({ name: "vi-VN-HoaiMyNeural", rate: "+15%", pitch: "+0Hz" }),
  scenes: z.array(scene).min(3).max(10),
  caption: z.string().min(1).max(300),
  hashtags: z.array(z.string().regex(/^#\S+$/)).min(1).max(8),
});

export type Script = z.infer<typeof scriptSchema>;
export type Scene = z.infer<typeof scene>;
export type ThemeName = (typeof themes)[number];

export const FPS = 30;

export const totalSeconds = (s: Pick<Script, "scenes">) =>
  s.scenes.reduce((sum, sc) => sum + sc.durationSec, 0);
