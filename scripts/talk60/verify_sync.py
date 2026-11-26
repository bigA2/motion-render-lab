#!/usr/bin/env python3
"""Verify caption sync (+-80 ms) and dead-segment trigger from a Remotion PNG sequence (rendered at --scale=0.25).
usage: verify_sync.py props.json seqdir"""
import json, math, sys, glob
from PIL import Image
props = json.load(open(sys.argv[1])); files = sorted(glob.glob(sys.argv[2] + '/element-*.png'))
FPS = 30
def yellow(im):
    w, h = im.size; px = im.load(); n = sx = 0
    for y in range(int(h*0.55), h):
        for x in range(w):
            r, g, b = px[x, y][:3]
            if r > 230 and 190 < g < 235 and b < 70: n += 1; sx += x
    return (sx / n if n > 8 else None)
cx, edge = [], []
for f in files:
    im = Image.open(f).convert('RGB'); cx.append(yellow(im)); ex = 20 if im.size[1] > im.size[0] * 1.1 else 1  # 4:5 has bg bands: sample inside the video box edge
    r, g, b = im.getpixel((ex, im.size[1] // 2)); edge.append(0.3*r + 0.59*g + 0.11*b)
dead = [(round(d['start']*FPS), round(d['end']*FPS)) for d in props['deads']]
in_dead = lambda F: any(a - 2 <= F <= b + 2 for a, b in dead)
changes = [i for i in range(1, len(cx)) if (cx[i-1] is None) != (cx[i] is None) or (cx[i] is not None and abs(cx[i]-cx[i-1]) > 4)]
res = []
for w in props['words']:
    F = math.ceil(w['start']*FPS - 1e-6)
    if in_dead(F): continue
    near = min(changes, key=lambda c: abs(c - F)); res.append((w['word'], F, near, (near - F) / FPS * 1000))
bad = [r for r in res if abs(r[3]) > 80]
for r in res: print(f"{r[0]:<12} expected f{r[1]:>3} seen f{r[2]:>3} delta {r[3]:+.0f} ms")
print(f"caption sync: {len(res)-len(bad)}/{len(res)} words within +-80 ms")
dk = [i for i, e in enumerate(edge) if e < 45]
for a, b in dead:
    inside = [i for i in dk if a - 3 <= i <= b + 3]
    ok = bool(inside) and min(inside) <= a + 12 and max(inside) >= b - 12
    print(f"dead segment f{a}-f{b}: zoomed-out frames seen f{min(inside) if inside else None}-f{max(inside) if inside else None} -> {'TRIGGERED' if ok else 'FAILED'}")
sys.exit(1 if bad or not dead else 0)
