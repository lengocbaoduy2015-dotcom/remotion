#!/usr/bin/env node
// Layout regression: the longest props the schema allows must still show the punchline box.
// Run: NODE_PATH=$(npm root -g) node scripts/test-bd-layout.mjs   (needs Playwright)
import { spawnSync } from "node:child_process";
import fs from "node:fs";

const dir = "posts/_test";
fs.mkdirSync(dir, { recursive: true });
const t = (n) =>
  "Deadline dí tới cổ, cà phê ly thứ năm rồi mà mắt vẫn không mở nổi luôn đó trời ơi "
    .repeat(3)
    .slice(0, n);
const worst = {
  headline: t(60),
  lines: [
    { who: "cat", text: t(75) },
    { who: "dog", text: t(75) },
    { who: "narrator", text: t(75) },
    { who: "cat", text: t(75) },
  ],
  punchline: "Hôm nay bạn là con nào? Comment 🐱 hay 🐶 cho mọi người biết nha",
};
fs.writeFileSync(`${dir}/worst.json`, JSON.stringify(worst));
const r = spawnSync(
  "node",
  ["scripts/bd-render.mjs", "post", `${dir}/worst.json`, `${dir}/worst.png`],
  { stdio: "inherit" },
);
if (r.status !== 0) {
  console.error("render failed");
  process.exit(1);
}

// Count accent-orange (#FF7A3D) pixels in the bottom 260px, decoding the PNG in a headless browser.
const { createRequire } = await import("node:module");
const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  console.error("SKIP: playwright not available to decode the image");
  process.exit(1);
}
const browser = await chromium.launch();
const page = await browser.newPage();
const b64 = fs.readFileSync(`${dir}/worst.png`).toString("base64");
const share = await page.evaluate(async (src) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const d = ctx.getImageData(0, 1090, 1080, 260).data;
  let n = 0;
  for (let i = 0; i < d.length; i += 4) {
    if (
      Math.abs(d[i] - 0xff) < 12 &&
      Math.abs(d[i + 1] - 0x7a) < 12 &&
      Math.abs(d[i + 2] - 0x3d) < 12
    )
      n++;
  }
  // Bottom 40 rows must be background, i.e. the box ends inside the frame.
  const e = ctx.getImageData(0, 1310, 1080, 40).data;
  let m = 0;
  for (let i = 0; i < e.length; i += 4) {
    if (
      Math.abs(e[i] - 0xff) < 12 &&
      Math.abs(e[i + 1] - 0x7a) < 12 &&
      Math.abs(e[i + 2] - 0x3d) < 12
    )
      m++;
  }
  if (m / (e.length / 4) > 0.05) return -1;
  return n / (d.length / 4);
}, `data:image/png;base64,${b64}`);
await browser.close();
console.log(
  `punchline orange share in bottom band: ${(share * 100).toFixed(1)}%`,
);
if (share === -1) {
  console.error("FAIL: punchline box runs off the bottom edge");
  process.exit(1);
}
if (!(share >= 0.2)) {
  console.error("FAIL: punchline box not visible");
  process.exit(1);
}
console.log("PASS");
