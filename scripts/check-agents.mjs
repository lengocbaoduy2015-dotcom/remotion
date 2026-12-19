#!/usr/bin/env node
// Checks that every B&D agent exists and has valid frontmatter.
import fs from "node:fs";
import path from "node:path";

const dir = ".claude/agents";
const required = [
  "bd-planner",
  "bd-copywriter",
  "bd-visual",
  "bd-video",
  "bd-reviewer",
  "bd-publisher",
];
const errors = [];

for (const name of required) {
  const file = path.join(dir, `${name}.md`);
  if (!fs.existsSync(file)) {
    errors.push(`${file}: missing`);
    continue;
  }
  const m = fs.readFileSync(file, "utf8").match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) {
    errors.push(`${file}: no frontmatter`);
    continue;
  }
  const fm = Object.fromEntries(
    m[1]
      .split("\n")
      .map((l) => l.match(/^(\w+):\s*(.*)$/))
      .filter(Boolean)
      .map((x) => [x[1], x[2]]),
  );
  for (const k of ["name", "description", "tools"])
    if (!fm[k]) errors.push(`${file}: no ${k}`);
  if (fm.name && fm.name !== name)
    errors.push(`${file}: name "${fm.name}" != file name`);
  const canPublish = /facebook_organic_create|upload_photo/.test(
    fm.tools ?? "",
  );
  if (canPublish && name !== "bd-publisher")
    errors.push(`${file}: only bd-publisher may post`);
}
for (const f of [".claude/commands/bd-post.md", "brand/bd-brand.md"]) {
  if (!fs.existsSync(f)) errors.push(`${f}: missing`);
}

// Safety rules that must stay in the instructions.
const must = [
  [".claude/commands/bd-post.md", "Chỉ bd-publisher được gọi công cụ đăng bài của Windsor", "orchestrator must never post itself"],
  [".claude/agents/bd-publisher.md", "published.json` đã tồn tại", "publisher must check for an existing post"],
  [".claude/agents/bd-publisher.md", "KHÔNG thử lại", "publisher must not blindly retry a create call"],
  [".claude/agents/bd-publisher.md", "--orphan bd-media", "bd-media must be created as an orphan branch"],
];
for (const [f, text, why] of must) {
  if (fs.existsSync(f) && !fs.readFileSync(f, "utf8").includes(text)) errors.push(`${f}: ${why}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`OK: ${required.length} agents, command and brand profile present`);
