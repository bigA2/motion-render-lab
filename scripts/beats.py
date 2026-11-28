#!/usr/bin/env python3
"""Beat + onset detection -> JSON for Remotion.
Usage: python3 scripts/beats.py audio.mp3 out.json [--fps 30] [--hpss]
Requires: pip install librosa numpy
Output: {bpm, t0, period, beats:[s], onsets:[s], beatFrames:[f], onsetFrames:[f], strong:[s]}
Seconds stay float; frames are rounded only at the end (same rule as video-shotcraft).
"""
import argparse, json
import numpy as np
import librosa


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio"); ap.add_argument("out")
    ap.add_argument("--fps", type=float, default=30)
    ap.add_argument("--hpss", action="store_true", help="use percussive part (thick mixes)")
    a = ap.parse_args()
    y, sr = librosa.load(a.audio, sr=None, mono=True)
    if a.hpss:
        y = librosa.effects.hpss(y)[1]
    _, beats = librosa.beat.beat_track(y=y, sr=sr, units="time", tightness=400)
    beats = np.asarray(beats, dtype=float)
    bpm = t0 = period = None
    if len(beats) > 4:  # least-squares grid: scalar tempo can be off 2%+, the sequence is fine
        i = np.arange(len(beats))
        (period, t0), *_ = np.linalg.lstsq(np.vstack([i, np.ones_like(i)]).T, beats, rcond=None)
        bpm = 60.0 / period
    env = librosa.onset.onset_strength(y=y, sr=sr)
    on = librosa.onset.onset_detect(onset_envelope=env, sr=sr, units="time", backtrack=False)
    on_f = librosa.onset.onset_detect(onset_envelope=env, sr=sr, units="frames")
    strength = env[on_f] if len(on_f) else np.array([])
    strong = on[strength >= np.percentile(strength, 80)] if len(strength) else on
    fr = lambda xs: [int(round(float(x) * a.fps)) for x in xs]
    out = {
        "bpm": None if bpm is None else round(float(bpm), 2),
        "t0": None if t0 is None else round(float(t0), 4),
        "period": None if period is None else round(float(period), 5),
        "fps": a.fps,
        "beats": [round(float(x), 4) for x in beats],
        "onsets": [round(float(x), 4) for x in on],
        "strong": [round(float(x), 4) for x in strong],
        "beatFrames": fr(beats), "onsetFrames": fr(on), "strongFrames": fr(strong),
    }
    json.dump(out, open(a.out, "w"), indent=1)
    print(f"bpm={out['bpm']} beats={len(beats)} onsets={len(on)} strong={len(strong)} -> {a.out}")


if __name__ == "__main__":
    main()
