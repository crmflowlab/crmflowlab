"""Speak each script line, then write one narration track per video and the exact start and end of every line.

Usage: python3 voice.py <folder with kokoro-v1.0.onnx and voices-v1.0.bin> <work folder> [names...]
Without names it speaks every script. Timings of the others are kept as they are.
"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

models, work = Path(sys.argv[1]), Path(sys.argv[2])
here = Path(__file__).parent
work.mkdir(parents=True, exist_ok=True)
tts = Kokoro(str(models / "kokoro-v1.0.onnx"), str(models / "voices-v1.0.bin"))
SPOKEN = {"CRM Flow Lab": "C R M Flow Lab"}
scripts = json.loads((here / "scripts.json").read_text())
timings = json.loads((here / "timings.json").read_text())
for name in sys.argv[3:] or scripts:
    lines = scripts[name]
    rate, t, parts, cues = 24000, 0.7, [np.zeros(int(0.7 * 24000), np.float32)], []
    for text, gap in lines:
        say = text
        for a, b in SPOKEN.items():
            say = say.replace(a, b)
        audio, rate = tts.create(say, voice="am_michael", speed=0.97, lang="en-us")
        loud = np.flatnonzero(np.abs(audio) > 0.012)
        audio = audio[max(loud[0] - 480, 0): loud[-1] + 1400].astype(np.float32)
        audio[-600:] *= np.linspace(1, 0, 600)
        parts += [audio, np.zeros(int(gap * rate), np.float32)]
        cues.append({"text": text, "start": round(t, 3), "end": round(t + len(audio) / rate, 3)})
        t += len(audio) / rate + gap
    sf.write(work / f"{name}-voice.wav", np.concatenate(parts), rate)
    timings[name] = {"seconds": round(t, 3), "cues": cues}
    print(name, round(t, 2), "s")
(here / "timings.json").write_text(json.dumps(timings, indent=2) + "\n")
