/**
 * Kiểm tra kịch bản theo luật chung của kênh. Lỗi (❌) phải sửa, cảnh báo (⚠️) nên xem.
 * Dùng: npm run check -- <slug>
 */
import { totalSeconds } from "../src/funny/schema";
import { loadScript, scriptPath } from "./lib";

const p = scriptPath(process.argv[2]);
const s = loadScript(p);
const errors: string[] = [];
const warns: string[] = [];

const first = s.scenes[0];
const last = s.scenes[s.scenes.length - 1];
if (first.type !== "hook") errors.push("Cảnh đầu phải là hook.");
else if (first.durationSec > 3.5) errors.push(`Hook dài ${first.durationSec}s, tối đa 3.5s.`);
if (last.type !== "cta") errors.push("Cảnh cuối phải là CTA.");
else if (!last.handle) warns.push("CTA chưa có handle @FunnyVids.");

const total = totalSeconds(s);
if (total < 12) errors.push(`Video chỉ ${total.toFixed(1)}s, tối thiểu 12s.`);
if (total > 60) errors.push(`Video dài ${total.toFixed(1)}s, tối đa 60s.`);

s.scenes.forEach((sc, i) => {
  const n = i + 1;
  if (!sc.voice) warns.push(`Cảnh ${n} (${sc.type}) chưa có lời đọc.`);
  if (sc.voice) {
    // Ước lượng: giọng AI tiếng Việt ở +15% đọc khoảng 4.5 từ/giây.
    const words = sc.voice.trim().split(/\s+/).length;
    const need = words / 4.5;
    if (need > sc.durationSec + 0.5)
      warns.push(`Cảnh ${n}: lời đọc ~${need.toFixed(1)}s dài hơn cảnh ${sc.durationSec}s (npm run voice sẽ tự kéo dài).`);
  }
  if (sc.type === "chat") {
    const perMsg = sc.durationSec / sc.messages.length;
    if (perMsg < 0.9) errors.push(`Cảnh ${n}: tin nhắn hiện quá nhanh (${perMsg.toFixed(2)}s/tin), cần ≥0.9s.`);
  }
});

if (!s.hashtags.some((h) => h.toLowerCase() === "#funnyvids")) warns.push("Thiếu hashtag #FunnyVids.");

console.log(`📄 ${s.title} · ${s.scenes.length} cảnh · ${total.toFixed(1)}s`);
warns.forEach((w) => console.log(`⚠️  ${w}`));
errors.forEach((e) => console.log(`❌ ${e}`));
if (errors.length) process.exit(1);
console.log("✅ Kịch bản hợp lệ.");
