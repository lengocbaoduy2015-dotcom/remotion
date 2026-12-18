"""
Tạo thư viện hiệu ứng âm thanh (SFX) và nhạc nền cho FunnyVids bằng tổng hợp âm thanh.
Tất cả đều tự tạo nên không vướng bản quyền.

Dùng: npm run audio   (cần numpy và ffmpeg)
Kết quả: public/sfx/*.mp3, public/music/*.mp3
"""
import os
import subprocess
import tempfile
import wave

import numpy as np

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rng = np.random.default_rng(7)


def t_axis(sec):
    return np.arange(int(sec * SR)) / SR


def env(n, attack=0.005, decay=0.2):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    return a * np.exp(-t / decay)


def lowpass(x, cutoff):
    """Lọc thông thấp một cực, đủ dùng cho tiếng gió, tiếng nổ."""
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - a) * v + a * acc
        y[i] = acc
    return y


def highpass(x):
    return np.diff(x, prepend=0.0)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def save(path, x, stereo=False):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = np.clip(x, -1, 1)
    if stereo and data.ndim == 1:
        data = np.stack([data, data], axis=1)
    pcm = (data * 32767).astype("<i2")
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f:
        tmp = f.name
    with wave.open(tmp, "wb") as w:
        w.setnchannels(2 if pcm.ndim == 2 else 1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-b:a", "128k", path], check=True
    )
    os.remove(tmp)
    print("  ", os.path.relpath(path, ROOT))


# ---------- SFX ----------

def sfx_whoosh():
    n = int(0.45 * SR)
    noise = rng.standard_normal(n)
    t = np.arange(n) / SR
    # Quét tần số lọc lên rồi xuống tạo cảm giác vụt qua.
    cut = 300 + 3500 * np.sin(np.pi * t / t[-1]) ** 2
    y = np.empty(n)
    acc = 0.0
    for i in range(n):
        a = np.exp(-2 * np.pi * cut[i] / SR)
        acc = (1 - a) * noise[i] + a * acc
        y[i] = acc
    return norm(y * np.sin(np.pi * t / t[-1]) ** 1.5, 0.8)


def sfx_pop():
    t = t_axis(0.12)
    f = 900 * np.exp(-t * 30) + 250
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.001, 0.03), 0.8)


def sfx_ding():
    t = t_axis(1.2)
    y = sum(
        a * np.sin(2 * np.pi * f * t) * np.exp(-t / d)
        for f, a, d in [(1318, 1, 0.5), (2637, 0.4, 0.25), (3951, 0.2, 0.15), (1975, 0.3, 0.35)]
    )
    return norm(y * env(len(t), 0.002, 10), 0.7)


def sfx_notification():
    # Hai nốt như tiếng tin nhắn tới.
    out = np.zeros(int(0.35 * SR))
    for start, f in [(0.0, 1046), (0.11, 1568)]:
        t = t_axis(0.22)
        tone = (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(len(t), 0.002, 0.07)
        s = int(start * SR)
        out[s : s + len(t)] += tone[: len(out) - s]
    return norm(out, 0.6)


def sfx_send():
    t = t_axis(0.18)
    f = 500 + 1400 * (t / t[-1])
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.002, 0.06), 0.5)


def sfx_boom():
    t = t_axis(1.4)
    f = 90 * np.exp(-t * 2.5) + 30
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.5)
    crack = lowpass(rng.standard_normal(len(t)), 900) * np.exp(-t / 0.12) * 4
    return norm(np.tanh(1.8 * (sub + crack)), 0.95)


def sfx_scratch():
    # Tiếng xước đĩa "khựng lại" kiểu meme.
    t = t_axis(0.6)
    noise = highpass(rng.standard_normal(len(t)))
    wob = 0.5 + 0.5 * np.sin(2 * np.pi * 9 * t)
    tone = np.sin(2 * np.pi * np.cumsum(400 + 900 * np.sin(2 * np.pi * 4 * t) ** 2) / SR)
    return norm((0.6 * noise * wob + 0.5 * tone) * env(len(t), 0.003, 0.25), 0.7)


def sfx_typing():
    out = np.zeros(int(1.2 * SR))
    for k in range(10):
        s = int((k * 0.11 + rng.uniform(0, 0.04)) * SR)
        n = int(0.025 * SR)
        click = highpass(rng.standard_normal(n)) * env(n, 0.0005, 0.006)
        out[s : s + n] += click * rng.uniform(0.6, 1)
    return norm(out, 0.5)


def sfx_fail():
    # Kèn "wah wah" thất bại.
    out = []
    for f0, dur in [(392, 0.3), (370, 0.3), (349, 0.3), (330, 0.9)]:
        t = t_axis(dur)
        f = f0 * (1 + 0.012 * np.sin(2 * np.pi * 6 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR
        tone = sum(np.sin(h * ph) / h for h in range(1, 7))
        out.append(tone * env(len(t), 0.02, dur * 0.9))
    return norm(np.concatenate(out), 0.6)


def sfx_rise():
    # Tiếng căng thẳng dâng lên trước cú twist.
    t = t_axis(1.5)
    f = 200 * 2 ** (t * 2)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * lowpass(rng.standard_normal(len(t)), 2000)
    return norm(y * (t / t[-1]) ** 2, 0.6)


def sfx_cash():
    bell = sfx_ding()[: int(0.6 * SR)]
    t = t_axis(0.15)
    chk = highpass(rng.standard_normal(len(t))) * env(len(t), 0.001, 0.03)
    out = np.zeros(int(0.8 * SR))
    out[: len(chk)] += chk
    s = int(0.08 * SR)
    out[s : s + len(bell)] += bell[: len(out) - s]
    return norm(out, 0.7)


SFX = {
    "whoosh": sfx_whoosh,
    "pop": sfx_pop,
    "ding": sfx_ding,
    "notification": sfx_notification,
    "send": sfx_send,
    "boom": sfx_boom,
    "scratch": sfx_scratch,
    "typing": sfx_typing,
    "fail": sfx_fail,
    "rise": sfx_rise,
    "cash": sfx_cash,
}


# ---------- Nhạc nền ----------

def note_hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def kick(n):
    t = np.arange(n) / SR
    f = 120 * np.exp(-t * 25) + 45
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.18)


def hat(n):
    return highpass(highpass(rng.standard_normal(n))) * env(n, 0.0005, 0.02) * 0.25


def clap(n):
    return lowpass(highpass(rng.standard_normal(n)), 3000) * env(n, 0.001, 0.08) * 1.5


def pluck(freq, n, decay=0.25, bright=4):
    t = np.arange(n) / SR
    y = sum(np.sin(2 * np.pi * freq * h * t) * np.exp(-t * h / decay / 2) / h for h in range(1, bright + 1))
    return y * env(n, 0.003, decay)


def bass_note(freq, n):
    t = np.arange(n) / SR
    return np.tanh(2.5 * np.sin(2 * np.pi * freq * t)) * env(n, 0.005, 0.35) * 0.6


def make_track(bpm, chords, bars, swing=0.0, drums="pop", lead=True, root_shift=0):
    beat = 60 / bpm
    total = int(bars * 4 * beat * SR)
    mix = np.zeros(total)

    def put(sig, at):
        s = int(at * SR)
        if s >= total:
            return
        e = min(total, s + len(sig))
        mix[s:e] += sig[: e - s]

    for bar in range(bars):
        chord = [c + root_shift for c in chords[bar % len(chords)]]
        t0 = bar * 4 * beat
        # Trống
        for b in range(4):
            tb = t0 + b * beat
            if drums == "pop":
                if b in (0, 2):
                    put(kick(int(0.4 * SR)) * 0.9, tb)
                if b in (1, 3):
                    put(clap(int(0.25 * SR)) * 0.35, tb)
                for half in (0, 0.5):
                    put(hat(int(0.05 * SR)), tb + half * beat + (swing * beat if half else 0))
            elif drums == "pulse":
                put(kick(int(0.4 * SR)) * 0.8, tb)
                put(hat(int(0.05 * SR)) * 0.8, tb + 0.5 * beat)
            elif drums == "lofi":
                if b == 0 or (b == 2 and bar % 2):
                    put(kick(int(0.4 * SR)) * 0.7, tb)
                if b in (1, 3):
                    put(lowpass(clap(int(0.25 * SR)), 1500) * 0.5, tb)
                put(hat(int(0.05 * SR)) * 0.6, tb + 0.5 * beat + swing * beat)
        # Bass
        for b in (0, 1.5, 2, 3.5) if drums != "pulse" else (0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5):
            put(bass_note(note_hz(chord[0] - 12), int(0.45 * beat * SR)), t0 + b * beat)
        # Hợp âm
        for b in (0, 2) if drums == "lofi" else (0.5, 1.5, 2.5, 3.5):
            for m in chord:
                put(pluck(note_hz(m + 12), int(beat * 1.2 * SR), decay=0.35 if drums == "lofi" else 0.18) * 0.18, t0 + b * beat)
        # Giai điệu arpeggio
        if lead:
            pattern = [0, 1, 2, 1, 2, 0, 1, 2]
            for k, idx in enumerate(pattern):
                m = chord[idx] + 24
                put(pluck(note_hz(m), int(0.3 * SR), decay=0.12, bright=3) * 0.12, t0 + k * beat / 2)
    return norm(np.tanh(mix * 1.2), 0.7)


MUSIC = {
    # Vui tươi, nảy: C - G - Am - F
    "vui": lambda: make_track(118, [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]], 16, swing=0.08),
    # Hồi hộp, dồn dập: Am - F - Dm - E
    "hoi-hop": lambda: make_track(128, [[57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59]], 16, drums="pulse", lead=False),
    # Chill lofi: Fmaj7 - Em7 - Dm7 - Cmaj7
    "chill": lambda: make_track(84, [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], 8, swing=0.15, drums="lofi", lead=False),
}


if __name__ == "__main__":
    print("SFX:")
    for name, fn in SFX.items():
        save(os.path.join(ROOT, "public", "sfx", f"{name}.mp3"), fn())
    print("Nhạc nền:")
    for name, fn in MUSIC.items():
        save(os.path.join(ROOT, "public", "music", f"{name}.mp3"), fn(), stereo=True)
