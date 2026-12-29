import { z } from "zod";

export const speakerSchema = z.enum(["cat", "dog", "narrator"]);

// Limits keep the 1080×1350 photo readable; the layout test renders the maximum.
export const LIMITS = {
  headline: 60,
  text: 110,
  punchline: 70,
  photoTotalText: 300,
  reelPunchline: 100,
};

const text = (max: number) => z.string().trim().min(1).max(max);

export const lineSchema = z.object({
  who: speakerSchema,
  text: text(LIMITS.text),
});

export const bdPostSchema = z.object({
  headline: text(LIMITS.headline),
  lines: z
    .array(lineSchema)
    .min(1)
    .max(4)
    .refine(
      (ls) =>
        ls.reduce((n, l) => n + l.text.length, 0) <= LIMITS.photoTotalText,
      {
        message: `total bubble text must be ≤ ${LIMITS.photoTotalText} characters`,
      },
    ),
  punchline: text(LIMITS.punchline),
});

export const bdReelSchema = z.object({
  hook: text(LIMITS.headline),
  scenes: z.array(lineSchema).min(1).max(6),
  punchline: text(LIMITS.reelPunchline),
  cta: text(LIMITS.punchline),
});

export type BDPostProps = z.infer<typeof bdPostSchema>;
export type BDReelProps = z.infer<typeof bdReelSchema>;
export type Speaker = z.infer<typeof speakerSchema>;
