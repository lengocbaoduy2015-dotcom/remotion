/**
 * Tạo giọng đọc AI cho từng cảnh có trường "voice", lưu vào public/voice/<slug>/,
 * điền voiceFile và kéo dài durationSec nếu lời đọc dài hơn cảnh.
 * Dùng: npm run voice -- <slug>
 *
 * Giọng dùng Microsoft Edge TTS qua thư viện msedge-tts (miễn phí, không cần key,
 * nhưng là dịch vụ không chính thức). Có thể thay bằng ElevenLabs sau.
 */
import fs from "node:fs";
import type { Agent } from "node:http";
import path from "node:path";
import { HttpsProxyAgent } from "https-proxy-agent";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import {
  audioSeconds,
  loadScript,
  root,
  saveScript,
  scriptPath,
  slugOf,
} from "./lib";

const synth = async (
  tts: MsEdgeTTS,
  text: string,
  out: string,
  rate: string,
  pitch: string,
) => {
  const { audioStream } = tts.toStream(text, { rate, pitch });
  await new Promise<void>((resolve, reject) => {
    const file = fs.createWriteStream(out);
    audioStream.pipe(file);
    audioStream.on("error", reject);
    file.on("finish", () => resolve());
    file.on("error", reject);
  });
};

const main = async () => {
  const p = scriptPath(process.argv[2]);
  const slug = slugOf(p);
  const s = loadScript(p);
  const dir = path.join(root, "public", "voice", slug);
  fs.mkdirSync(dir, { recursive: true });

  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
  const tts = new MsEdgeTTS(
    proxy ? { agent: new HttpsProxyAgent(proxy) as unknown as Agent } : {},
  );
  await tts.setMetadata(
    s.voice.name,
    OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3,
  );

  for (const [i, sc] of s.scenes.entries()) {
    if (!sc.voice) {
      delete sc.voiceFile;
      continue;
    }
    const rel = `voice/${slug}/${String(i + 1).padStart(2, "0")}.mp3`;
    const abs = path.join(root, "public", rel);
    await synth(tts, sc.voice, abs, s.voice.rate, s.voice.pitch);
    const sec = audioSeconds(abs);
    sc.voiceFile = rel;
    const need = Math.ceil((sec + 0.35) * 10) / 10;
    const note =
      need > sc.durationSec
        ? ` → kéo cảnh từ ${sc.durationSec}s lên ${need}s`
        : "";
    if (need > sc.durationSec) sc.durationSec = Math.min(12, need);
    console.log(`🎙️  Cảnh ${i + 1}: ${sec.toFixed(2)}s${note}`);
  }
  tts.close();
  saveScript(p, s);
  console.log(
    `✅ Đã lưu giọng đọc vào public/voice/${slug}/ và cập nhật ${path.relative(root, p)}`,
  );
};

main().catch((e) => {
  console.error("❌ Không tạo được giọng đọc:", e?.message ?? e);
  process.exit(1);
});
