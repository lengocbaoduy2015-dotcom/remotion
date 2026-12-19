#!/usr/bin/env node
// Validate B&D props against the zod schema, then render.
// Usage: node scripts/bd-render.mjs <post|reel> <props.json> <output.png|output.mp4>
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import { bdPostSchema, bdReelSchema } from "../src/bd/schema.ts";

const [kind, propsFile, out] = process.argv.slice(2);
const targets = {
  post: { schema: bdPostSchema, cmd: "still", id: "BDPost" },
  reel: { schema: bdReelSchema, cmd: "render", id: "BDReel" },
};
const t = targets[kind];
if (!t || !propsFile || !out) {
  console.error(
    "Usage: node scripts/bd-render.mjs <post|reel> <props.json> <output>",
  );
  process.exit(2);
}

const result = t.schema.safeParse(
  JSON.parse(fs.readFileSync(propsFile, "utf8")),
);
if (!result.success) {
  console.error(`Invalid props for ${t.id}:`);
  for (const issue of result.error.issues) {
    console.error(`  - ${issue.path.join(".") || "(root)"}: ${issue.message}`);
  }
  process.exit(1);
}

const r = spawnSync(
  "npx",
  ["remotion", t.cmd, t.id, out, `--props=${propsFile}`],
  { stdio: "inherit" },
);
process.exit(r.status ?? 1);
