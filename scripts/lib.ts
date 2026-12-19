import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { Script, scriptSchema } from "../src/funny/schema";

export const root = path.resolve(__dirname, "..");

/** Nhận slug (vd. "seen-khong-rep") hoặc đường dẫn tới script.json. */
export const scriptPath = (arg: string | undefined) => {
  if (!arg) {
    console.error("Thiếu tên video. Ví dụ: npm run check -- seen-khong-rep");
    process.exit(1);
  }
  const p = arg.endsWith(".json")
    ? path.resolve(arg)
    : path.join(root, "videos", arg, "script.json");
  if (!fs.existsSync(p)) {
    console.error(`Không thấy file ${p}`);
    process.exit(1);
  }
  return p;
};

export const slugOf = (p: string) => path.basename(path.dirname(p));

export const loadScript = (p: string): Script => {
  const raw = JSON.parse(fs.readFileSync(p, "utf8"));
  const parsed = scriptSchema.safeParse(raw);
  if (!parsed.success) {
    console.error("❌ Kịch bản sai định dạng:");
    for (const issue of parsed.error.issues) {
      console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
    }
    process.exit(1);
  }
  return parsed.data;
};

export const saveScript = (p: string, s: Script) =>
  fs.writeFileSync(p, JSON.stringify(s, null, 2) + "\n");

/** Đo thời lượng file âm thanh bằng ffprobe đi kèm Remotion. */
export const audioSeconds = (file: string) => {
  const out = execFileSync(
    "npx",
    [
      "remotion",
      "ffprobe",
      "-v",
      "error",
      "-show_entries",
      "format=duration",
      "-of",
      "csv=p=0",
      file,
    ],
    { cwd: root, encoding: "utf8", shell: process.platform === "win32" },
  );
  const n = parseFloat(out.trim().split(/\s+/).pop() ?? "");
  if (!Number.isFinite(n))
    throw new Error(`Không đo được thời lượng ${file}: ${out}`);
  return n;
};
