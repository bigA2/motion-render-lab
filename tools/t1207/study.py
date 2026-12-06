"""Study one reference reel: cuts, contact sheets, motion, colours, SFX events. Numbers + sheets only.
usage: python study.py in.mp4 outdir"""
import json, os, subprocess, sys
import numpy as np, librosa
from PIL import Image

src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
def ff(*a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', src]))

# 1) frames at 10 fps, small, for motion + cuts + colours
fd = os.path.join(out, 'f'); os.makedirs(fd, exist_ok=True)
ff('-i', src, '-vf', 'fps=10,scale=180:-2', os.path.join(fd, '%05d.png'))
fr = sorted(os.listdir(fd)); arr = [np.asarray(Image.open(os.path.join(fd, f)).convert('RGB'), np.float32) for f in fr]
diff = [0.0] + [float(np.abs(arr[i] - arr[i - 1]).mean()) for i in range(1, len(arr))]
med = float(np.median(diff)); cuts = [round(i / 10, 1) for i, d in enumerate(diff) if d > max(25, 4 * med)]
# 2) contact sheets: every 0.5 s, 6 columns, 320 px tiles, timestamp burned
sd = os.path.join(out, 'sheets'); os.makedirs(sd, exist_ok=True)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
dt = ("drawtext=fontfile=" + FONT + ":text='%{pts\\:hms}':x=6:y=6:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@0.6,") if os.path.exists(FONT) else ''
ff('-i', src, '-vf', "fps=2,scale=320:-2," + dt + "tile=6x4", os.path.join(sd, 'sheet_%02d.jpg'))
# 3) colours: k-means-ish via histogram of all frames
px = np.concatenate([a.reshape(-1, 3)[::7] for a in arr]); q = (px // 32).astype(int)
keys, cnt = np.unique(q[:, 0] * 64 + q[:, 1] * 8 + q[:, 2], return_counts=True)
top = [('#%02x%02x%02x' % tuple(int(c) * 32 + 16 for c in ((k // 64), (k // 8) % 8, k % 8)), round(float(n) / len(q), 3)) for k, n in sorted(zip(keys, cnt), key=lambda x: -x[1])[:10]]
# 4) audio events: onsets with character
wav = os.path.join(out, 'a.wav'); ff('-i', src, '-vn', '-ac', '1', '-ar', '22050', wav)
y, sr = librosa.load(wav, sr=22050)
on = librosa.onset.onset_detect(y=y, sr=sr, units='time', backtrack=True)
cen = librosa.feature.spectral_centroid(y=y, sr=sr)[0]; flat = librosa.feature.spectral_flatness(y=y)[0]
rms = librosa.feature.rms(y=y)[0]; tt = librosa.frames_to_time(np.arange(len(rms)), sr=sr)
ev = []
for i, t0 in enumerate(on):
    t1 = on[i + 1] if i + 1 < len(on) else dur
    m = (tt >= t0) & (tt < min(t1, t0 + 1.2))
    if m.sum() < 2: continue
    r = rms[m]; peak = float(r.max()); L = float((r > peak * 0.25).sum() * 512 / sr)
    c = float(cen[m].mean()); f_ = float(flat[m].mean()); rise = float(r[: max(1, len(r) // 3)].mean() < r[len(r) // 3:].mean())
    kind = ('riser' if rise and L > 0.5 else 'whoosh' if f_ > 0.15 and L > 0.25 else 'impact' if c < 1800 and peak > np.percentile(rms, 90) else
            'click/tick' if L < 0.08 and c > 3000 else 'glitch' if f_ > 0.3 else 'tonal/voice')
    ev.append({'t': round(float(t0), 2), 'len': round(L, 2), 'centroid': int(c), 'flatness': round(f_, 3), 'peak_db': round(20 * np.log10(peak + 1e-9), 1), 'kind': kind})
near = lambda t: min((abs(t - c) for c in cuts), default=9) < 0.15
for e in ev: e['on_cut'] = near(e['t'])
res = {'file': os.path.basename(src), 'duration': round(dur, 2), 'cuts': cuts, 'cuts_per_sec': round(len(cuts) / dur, 2),
       'motion_median': round(med, 2), 'motion_p90': round(float(np.percentile(diff, 90)), 2), 'palette': top,
       'audio_events': ev, 'event_kinds': {k: sum(1 for e in ev if e['kind'] == k) for k in set(e['kind'] for e in ev)}}
json.dump(res, open(os.path.join(out, 'study.json'), 'w'), indent=1)
for f in fr: os.remove(os.path.join(fd, f))
os.rmdir(fd); print(json.dumps({k: res[k] for k in ('file', 'duration', 'cuts_per_sec', 'event_kinds')}))
