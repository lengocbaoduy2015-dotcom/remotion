#!/usr/bin/env node
// Generates B&D's original, license-free reel audio into public/audio/.
//   bd-music.wav  15s upbeat loop (120 BPM, C–G–Am–F)
//   bd-pop.wav    bubble pop when a scene appears
//   bd-ding.wav   chime for the punchline
// Deterministic: same output every run. Usage: node scripts/make-bd-audio.mjs
import fs from "node:fs";

const SR = 44100;
const midi = (n) => 440 * 2 ** ((n - 69) / 12);

let seed = 12345;
const rand = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;

function writeWav(path, samples) {
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0 ? 0.8 / peak : 1;
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write("RIFF", 0); buf.writeUInt32LE(36 + samples.length * 2, 4); buf.write("WAVE", 8);
  buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write("data", 36); buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, s * gain)) * 32767), 44 + i * 2));
  fs.writeFileSync(path, buf);
  console.log(`${path}: ${(samples.length / SR).toFixed(2)}s`);
}

// Add a decaying tone starting at time t (seconds).
function tone(out, t, freq, len, amp, decay, harmonics = [1]) {
  const start = Math.floor(t * SR);
  const n = Math.floor(len * SR);
  for (let i = 0; i < n && start + i < out.length; i++) {
    const x = i / SR;
    const env = Math.min(1, x / 0.005) * Math.exp(-x * decay);
    let v = 0;
    harmonics.forEach((h, k) => { v += h * Math.sin(2 * Math.PI * freq * (k + 1) * x); });
    out[start + i] += v * env * amp;
  }
}

function noise(out, t, len, amp, decay) {
  const start = Math.floor(t * SR);
  let prev = 0;
  for (let i = 0; i < len * SR && start + i < out.length; i++) {
    const r = rand();
    const hp = r - prev; prev = r; // crude high-pass for a crisp hat
    out[start + i] += hp * Math.exp(-(i / SR) * decay) * amp;
  }
}

// --- Music ---
const DUR = 15, BEAT = 0.5;
const music = new Float64Array(DUR * SR);
const chords = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]; // C G Am F
for (let bar = 0; bar * 4 * BEAT < DUR; bar++) {
  const ch = chords[bar % 4];
  const t0 = bar * 4 * BEAT;
  for (let e = 0; e < 8; e++) { // eighth-note pluck arpeggio, up an octave
    const note = ch[[0, 1, 2, 1, 0, 2, 1, 2][e]] + 12;
    tone(music, t0 + e * BEAT / 2, midi(note), 0.4, 0.22, 7, [1, 0.35, 0.12]);
  }
  for (let b = 0; b < 4; b++) {
    const t = t0 + b * BEAT;
    tone(music, t, midi(ch[0] - 24), 0.45, 0.5, 5, [1, 0.2]); // bass
    noise(music, t + BEAT / 2, 0.06, 0.12, 60); // off-beat hat
    if (b % 2 === 1) noise(music, t, 0.18, 0.25, 22); // clap on 2 and 4
  }
}
for (let i = 0; i < music.length; i++) { // fade in 0.2s, out 1s
  const x = i / SR;
  music[i] *= Math.min(1, x / 0.2) * Math.min(1, (DUR - x) / 1);
}
fs.mkdirSync("public/audio", { recursive: true });
writeWav("public/audio/bd-music.wav", music);

// --- Pop ---
const pop = new Float64Array(Math.floor(0.15 * SR));
let phase = 0;
for (let i = 0; i < pop.length; i++) {
  const x = i / SR;
  phase += (2 * Math.PI * (900 - 600 * (x / 0.15))) / SR;
  pop[i] = Math.sin(phase) * Math.exp(-x * 30) * Math.min(1, x / 0.002);
}
writeWav("public/audio/bd-pop.wav", pop);

// --- Ding ---
const ding = new Float64Array(Math.floor(0.9 * SR));
tone(ding, 0, midi(88), 0.9, 0.6, 4, [1, 0.25, 0.1]); // E6
tone(ding, 0.08, midi(95), 0.8, 0.4, 5, [1, 0.2]); // B6
writeWav("public/audio/bd-ding.wav", ding);
