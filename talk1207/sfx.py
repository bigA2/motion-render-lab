"""Procedural SFX (ours, no third-party audio): character measured from the founder's reference reels
(impacts on word landings, short glass ticks, risers into reveals, paper whooshes, digital glitch). 48 kHz stereo wav."""
import numpy as np, wave, os
SR = 48000; rng = np.random.default_rng(7); os.makedirs('assets/sfx', exist_ok=True)
def save(name, x, width=0.25):
    x = x / (np.abs(x).max() + 1e-9) * 0.89
    d = int(SR * 0.004); l = x; r = np.concatenate([np.zeros(d), x[:-d]]) * (1 - width) + x * width  # slight stereo
    st = (np.stack([l, r], 1) * 32767).astype(np.int16)
    w = wave.open(f'assets/sfx/{name}.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
t = lambda s: np.arange(int(SR * s)) / SR
def bp(x, lo, hi):  # cheap FFT band-pass
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X[(f < lo) | (f > hi)] = 0; return np.fft.irfft(X, len(x))
def env(n, a, d):
    k = np.arange(n) / SR; return np.minimum(1, k / max(a, 1e-4)) * np.exp(-k / d)
# impact: pitched-down sub thump + air + transient click
tt = t(0.9); f = 110 * np.exp(-tt * 9) + 42
imp = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.002, 0.22)
imp += bp(rng.normal(size=len(tt)), 1500, 9000) * env(len(tt), 0.001, 0.035) * 0.5
save('impact', imp, 0.4)
# soft impact (quieter, rounder) for gentle landings
save('impact_soft', np.sin(2 * np.pi * np.cumsum(70 * np.exp(-tt * 6) + 38) / SR) * env(len(tt), 0.004, 0.18), 0.4)
# whoosh: band-passed noise with a moving band + swell
tt = t(0.55); n = rng.normal(size=len(tt)); sw = np.sin(np.pi * tt / tt[-1]) ** 2
wh = np.zeros_like(n)
for i, (lo, hi) in enumerate([(300, 1200), (600, 2500), (1200, 5000), (2000, 8000)]):
    seg = slice(i * len(n) // 4, (i + 1) * len(n) // 4); wh[seg] = bp(n, lo, hi)[seg]
save('whoosh', bp(wh, 200, 9000) * sw, 0.7)
# swipe: short fast whoosh
tt = t(0.25); save('swipe', bp(rng.normal(size=len(tt)), 800, 7000) * np.sin(np.pi * tt / tt[-1]) ** 3, 0.8)
# glass tick: two decaying partials + noise click
tt = t(0.18); tick = (np.sin(2 * np.pi * 3800 * tt) + 0.6 * np.sin(2 * np.pi * 5600 * tt)) * env(len(tt), 0.0005, 0.03)
tick += bp(rng.normal(size=len(tt)), 4000, 12000) * env(len(tt), 0.0003, 0.006) * 0.6
save('tick', tick, 0.2)
# pop for icons: short sine blip with pitch drop
tt = t(0.16); save('pop', np.sin(2 * np.pi * np.cumsum(900 * np.exp(-tt * 30) + 320) / SR) * env(len(tt), 0.001, 0.05), 0.2)
# riser: noise + rising tone, ends abruptly into the hit
tt = t(1.0); rise = (bp(rng.normal(size=len(tt)), 500, 9000) * 0.6 + np.sin(2 * np.pi * np.cumsum(200 + 900 * tt ** 2) / SR) * 0.4) * (tt / tt[-1]) ** 2
save('riser', rise, 0.6)
# glitch: bit-crushed chirp bursts
tt = t(0.35); g = np.sign(np.sin(2 * np.pi * np.cumsum(400 + 3000 * rng.random(len(tt)).round(1)) / SR)) * env(len(tt), 0.001, 0.12)
g = np.round(g * 6) / 6 * (rng.random(len(tt)) > 0.25)
save('glitch', bp(g, 200, 10000), 0.5)
print('sfx ok', sorted(os.listdir('assets/sfx')))
