import { z } from "zod";

export const speakerSchema = z.enum(["cat", "dog", "narrator"]);

export const lineSchema = z.object({
  who: speakerSchema,
  text: z.string().min(1),
});

export const bdPostSchema = z.object({
  headline: z.string().min(1),
  lines: z.array(lineSchema).min(1).max(4),
  punchline: z.string().min(1),
});

export const bdReelSchema = z.object({
  hook: z.string().min(1),
  scenes: z.array(lineSchema).min(1).max(6),
  punchline: z.string().min(1),
  cta: z.string().min(1),
});

export type BDPostProps = z.infer<typeof bdPostSchema>;
export type BDReelProps = z.infer<typeof bdReelSchema>;
export type Speaker = z.infer<typeof speakerSchema>;
