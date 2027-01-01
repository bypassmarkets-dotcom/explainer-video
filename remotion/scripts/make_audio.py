"""สังเคราะห์เสียงประกอบและเพลงวนของเทมเพลต (ไม่มีลิขสิทธิ์ภายนอก) ต้องมี numpy และ ffmpeg

python3 scripts/make_audio.py
"""
import subprocess
from pathlib import Path

import numpy as np

SR = 44100
OUT = Path(__file__).resolve().parent.parent / "public"
rng = np.random.default_rng(3)


def save(name, audio, peak, bitrate):
    audio = audio / np.abs(audio).max() * peak
    pcm = (audio * 32767).astype("<i2").tobytes()
    channels = 1 if audio.ndim == 1 else audio.shape[1]
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR),
         "-ac", str(channels), "-i", "-", "-b:a", bitrate, str(OUT / "audio" / name)],
        input=pcm, check=True)


def pluck(freq, seconds, bright=0.5):
    """Karplus-Strong: สายดีดคล้ายพิณ"""
    n = int(SR * seconds)
    period = int(SR / freq)
    line = rng.uniform(-1, 1, period)
    line = bright * line + (1 - bright) * np.roll(line, 1)
    out = np.empty(n)
    for start in range(0, n, period):
        chunk = line[: min(period, n - start)]
        out[start:start + len(chunk)] = chunk
        line = 0.996 * 0.5 * (line + np.roll(line, 1))
    return out * np.minimum(1, np.arange(n)[::-1] / (0.05 * SR))


def lowpass(x, cutoff):
    spectrum = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(spectrum / (1 + (f / cutoff) ** 4), len(x))


def music():
    beat = 60 / 96
    bars = 16
    total = int(SR * beat * 4 * bars)
    mix = np.zeros((total, 2))

    def add(sound, at, gain, pan):
        # หางเสียงที่เกินท้ายเพลงวนกลับไปต้นเพลง จึงวนได้ไม่มีรอยต่อ
        idx = (np.arange(len(sound)) + int(at * SR)) % total
        mix[idx, 0] += sound * gain * (1 - pan)
        mix[idx, 1] += sound * gain * pan

    a = 220.0
    scale = [0, 3, 5, 7, 10, 12, 15, 17]  # เพนทาโทนิกไมเนอร์
    riffs = [
        [(0, 0), (1, 2), (1.5, 3), (2, 4), (3, 3)],
        [(0, 5), (0.5, 4), (1, 3), (2, 2), (2.5, 3), (3, 1)],
        [(0, 3), (1, 4), (1.5, 5), (2, 6), (3, 5), (3.5, 4)],
        [(0, 3), (0.5, 2), (1, 1), (2, 0)],
    ]
    for bar in range(bars):
        t0 = bar * 4 * beat
        for when, degree in riffs[bar % 4]:
            f = a * 2 ** (scale[degree] / 12)
            add(pluck(f, 1.6), t0 + when * beat, 0.5, 0.42)
            add(pluck(f * 2, 0.9, 0.3), t0 + when * beat + 0.006, 0.12, 0.7)
        root = [0, 0, -2, 0][bar % 4]
        for when in (0, 1.5, 2.5):
            add(pluck(a / 2 * 2 ** (root / 12), 1.2, 0.2), t0 + when * beat, 0.55, 0.5)
        n = int(SR * beat * 4.5)
        t = np.arange(n) / SR
        env = np.sin(np.pi * np.arange(n) / n) ** 0.7
        for semi, pan in ((root, 0.3), (root + 7, 0.7), (root + 12, 0.5)):
            f = a / 2 * 2 ** (semi / 12)
            tone = sum(np.sin(2 * np.pi * f * k * t) / k ** 1.8 for k in range(1, 6))
            add(tone * env, t0, 0.07, pan)
        if bar >= 4:
            for when in range(4):
                n = int(SR * 0.16)
                t = np.arange(n) / SR
                drum = np.sin(2 * np.pi * (70 * t + 4 * (1 - np.exp(-t * 40))))
                add(drum * np.exp(-t * 22), t0 + when * beat, 0.5 if when % 2 == 0 else 0.25, 0.5)
    save("phin-loop.mp3", mix, 0.8, "160k")


def ripple():
    n = int(SR * 0.9)
    t = np.arange(n) / SR
    noise = rng.normal(size=n)
    sweep = np.sin(np.pi * np.clip(t / 0.75, 0, 1)) ** 2
    air = lowpass(noise, 1400) * sweep
    drop = np.sin(2 * np.pi * np.cumsum(380 + 500 * np.exp(-((t - 0.3) / 0.06) ** 2)) / SR)
    drop *= np.exp(-np.clip(t - 0.25, 0, None) * 14) * (t > 0.25)
    save("ripple.mp3", air / np.abs(air).max() + 0.35 * drop, 0.7, "128k")


def land():
    n = int(SR * 1.1)
    t = np.arange(n) / SR
    thump = np.sin(2 * np.pi * (58 * t + 3 * (1 - np.exp(-t * 35)))) * np.exp(-t * 9)
    bell = sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((880, 6), (1320, 8), (2640, 14)))
    save("land.mp3", thump + 0.16 * bell, 0.8, "128k")


def grain():
    pixels = rng.integers(0, 256, (512, 512), dtype=np.uint8).tobytes()
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray",
         "-s", "512x512", "-i", "-", "-frames:v", "1", str(OUT / "brand" / "grain.png")],
        input=pixels, check=True)


if __name__ == "__main__":
    music()
    ripple()
    land()
    grain()
