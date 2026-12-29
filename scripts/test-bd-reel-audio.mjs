#!/usr/bin/env node
// A B&D reel must carry an audible audio track.
// Usage: node scripts/test-bd-reel-audio.mjs <reel.mp4>
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const file = process.argv[2];
if (!file) { console.error("Usage: node scripts/test-bd-reel-audio.mjs <reel.mp4>"); process.exit(2); }
const probe = spawnSync("npx", ["remotion", "ffprobe", "-v", "error", "-select_streams", "a",
  "-show_entries", "stream=codec_name,duration", "-of", "csv=p=0", file], { encoding: "utf8" });
const line = probe.stdout.trim();
if (!line) { console.error(`FAIL: ${file} has no audio stream`); process.exit(1); }
const [codec, duration] = line.split(",");
if (Number(duration) < 14) { console.error(`FAIL: audio only ${duration}s`); process.exit(1); }
// Decode to mono 16-bit WAV and measure loudness ourselves (bundled ffmpeg lacks volumedetect).
const tmp = path.join(os.tmpdir(), `bd-audio-${process.pid}.wav`);
const dec = spawnSync("npx", ["remotion", "ffmpeg", "-y", "-v", "error", "-i", file, "-vn", "-c:a", "pcm_s16le", "-ac", "1", tmp]);
if (dec.status !== 0 || !fs.existsSync(tmp)) { console.error("FAIL: could not decode audio"); process.exit(1); }
const pcm = fs.readFileSync(tmp).subarray(44);
fs.rmSync(tmp);
let sum = 0, peak = 0;
for (let i = 0; i + 1 < pcm.length; i += 2) {
  const v = pcm.readInt16LE(i) / 32768;
  sum += v * v; peak = Math.max(peak, Math.abs(v));
}
const rmsDb = 10 * Math.log10(sum / (pcm.length / 2) || 1e-12);
if (rmsDb < -40) { console.error(`FAIL: audio is near-silent (${rmsDb.toFixed(1)} dB RMS)`); process.exit(1); }
if (peak >= 0.999) { console.error("FAIL: audio clips"); process.exit(1); }
console.log(`PASS: audio ${codec}, ${Number(duration).toFixed(1)}s, ${rmsDb.toFixed(1)} dB RMS, peak ${peak.toFixed(2)}`);
