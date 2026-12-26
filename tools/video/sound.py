"""Mix narration with a phone ring, message pops and a quiet pad. All synthesized, nothing licensed.

Usage: python3 sound.py <demo|services> <work folder>
"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf

name, work = sys.argv[1], Path(sys.argv[2])
info = json.loads((Path(__file__).parent / "timings.json").read_text())[name]
R = 48000
N = int(info["seconds"] * R)
at = [c["start"] for c in info["cues"]]
end = [c["end"] for c in info["cues"]]
out = np.zeros(N)

def add(sig, t, gain):
    i = int(t * R)
    n = min(len(sig), N - i)
    if n > 0:
        out[i:i + n] += sig[:n] * gain

def env(n, a, r):
    e = np.ones(n); a, r = min(int(a * R), n), min(int(r * R), n)
    e[:a] = np.linspace(0, 1, a); e[-r:] *= np.linspace(1, 0, r) ** 2
    return e

def ring(d=0.95):  # US ringback pair, softened
    t = np.arange(int(d * R)) / R
    return (np.sin(2 * np.pi * 440 * t) + np.sin(2 * np.pi * 480 * t)) * 0.5 * env(len(t), 0.02, 0.09)

def pop(f0=520, f1=880, d=0.13):
    t = np.arange(int(d * R)) / R
    f = f0 + (f1 - f0) * (t / d) ** 0.5
    return np.sin(2 * np.pi * np.cumsum(f) / R) * env(len(t), 0.004, 0.11)

def chime():
    t = np.arange(int(0.9 * R)) / R
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * k) * g for f, k, g in ((659, 5, 1), (988, 6, .7), (1319, 8, .35))) * env(len(t), 0.004, 0.2)

def thud():
    t = np.arange(int(0.35 * R)) / R
    return np.sin(2 * np.pi * (70 + 60 * np.exp(-t * 22)) * t) * np.exp(-t * 11) * env(len(t), 0.003, 0.05)

voice, vr = sf.read(work / f"{name}-voice.wav")
voice = np.interp(np.arange(int(len(voice) * R / vr)) / R, np.arange(len(voice)) / vr, voice)

# pad: slow open chords, low in the mix, ducked under the voice
t = np.arange(N) / R
chords = [(110.0, 164.81, 220.0, 329.63), (87.31, 174.61, 220.0, 261.63), (130.81, 196.0, 261.63, 329.63), (98.0, 146.83, 196.0, 293.66)]
pad = np.zeros(N); L = 6.0
for i in range(int(info["seconds"] / L) + 2):
    w = np.clip(1 - np.abs(t - i * L) / L, 0, 1)
    w = np.sin(w * np.pi / 2) ** 2
    for f in chords[i % 4]:
        pad += w * (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.003 * t) + 0.5 * np.sin(2 * np.pi * f * 0.997 * t)) / 7
k = int(0.05 * R)
level = np.convolve(np.abs(voice), np.ones(k) / k, "same")[:N]
level = np.pad(level, (0, max(0, N - len(level))))
gate = np.convolve((level > 0.01).astype(float), np.ones(int(.4 * R)) / int(.4 * R), "same")
out += pad * 0.045 * (1 - 0.45 * np.clip(gate, 0, 1)) * np.clip(t / 1.2, 0, 1) * np.clip((info["seconds"] - t) / 1.5, 0, 1)

if name == "demo":
    ask = (end[10] - at[10]) / 2
    offer, booked = at[10] + ask * 0.92, at[10] + ask * 1.55
    add(ring(), 0.35, 0.10); add(ring(), 2.0, 0.09); add(ring(0.75), 3.65, 0.08)
    add(thud(), at[2] + 0.25, 0.30); add(pop(), at[5] + 0.35, 0.12); add(thud(), at[6] - 0.08, 0.5)
    for i, m in enumerate((at[8] - 0.1, at[9] + 0.15, at[10] + 0.1, at[10] + 1.15, offer, offer + 0.95, booked)):
        add(pop(520, 880) if i % 2 == 0 else pop(720, 1180, 0.1), m, 0.16)
    add(chime(), booked + 0.65, 0.17); add(chime(), at[11] + (end[11] - at[11]) * 0.62 + 0.1, 0.13); add(chime(), at[13] - 0.05, 0.12)
else:
    for i in range(4): add(pop(), at[0] + 0.8 + i * 0.4, 0.09)
    for i in (2, 6, 8, 10): add(thud(), at[i] - 0.08, 0.28)
    add(ring(0.8), at[2] + 0.15, 0.07); add(pop(), at[3], 0.15); add(pop(300, 520, 0.2), at[4], 0.16); add(chime(), at[5], 0.15)
    for i in (6, 8, 10): add(pop(), at[i] + 0.35, 0.14)
    add(pop(), at[12] + 0.15, 0.12); add(chime(), at[14], 0.14)

v = voice[:N] / max(1e-6, np.max(np.abs(voice))) * 0.72
out[: len(v)] += v
sf.write(work / f"{name}-mix.wav", np.stack([out, out], 1) / max(1.0, np.max(np.abs(out)) / 0.95), R)
print(name, "mixed", round(N / R, 2), "s")
