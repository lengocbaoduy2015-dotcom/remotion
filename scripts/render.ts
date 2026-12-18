/**
 * Render video MP4 và ảnh xem trước giữa mỗi cảnh để agent kiểm duyệt nhìn lại.
 * Dùng: npm run render -- <slug>
 * Kết quả: out/<slug>/<slug>.mp4 và out/<slug>/canh-XX.png
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { FPS } from "../src/funny/schema";
import { loadScript, root, scriptPath, slugOf } from "./lib";

const p = scriptPath(process.argv[2]);
const slug = slugOf(p);
const s = loadScript(p);
const outDir = path.join(root, "out", slug);
fs.mkdirSync(outDir, { recursive: true });
const props = path.relative(root, p);
const run = (args: string[]) =>
  execFileSync("npx", ["remotion", ...args], {
    cwd: root,
    stdio: "inherit",
    shell: process.platform === "win32",
  });

let from = 0;
s.scenes.forEach((sc, i) => {
  const dur = Math.round(sc.durationSec * FPS);
  // Lấy khung ở 75% cảnh, khi phần lớn nội dung đã hiện ra.
  const frame = from + Math.floor(dur * 0.75);
  run([
    "still",
    "FunnyVideo",
    path.join(outDir, `canh-${String(i + 1).padStart(2, "0")}.png`),
    `--props=${props}`,
    `--frame=${frame}`,
    "--log=error",
  ]);
  from += dur;
});
if (!process.argv.includes("--stills-only")) {
  run([
    "render",
    "FunnyVideo",
    path.join(outDir, `${slug}.mp4`),
    `--props=${props}`,
    "--log=error",
  ]);
}
console.log(`✅ Xong: ${path.relative(root, outDir)}/`);
