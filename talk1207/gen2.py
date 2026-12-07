"""v2 (7 Dec, founder notes): captions for EVERY spoken word (word-exact, each word lands on its own time, one line at a time),
big neon kinetic text, 3D icons (Microsoft Fluent 3D, MIT) BIG behind his head so the face stays in front, arriving 0.35 s
before the word. python gen2.py W H"""
import json, os, re, sys
W, H = int(sys.argv[1]), int(sys.argv[2]); DUR = 56.2; FPS = 30; LEAD = 0.35
P = '#A6A9F2'; WH = '#F7F6F9'; INK = '#0E0C16'
NEON = '0 0 4px rgba(255,255,255,.45), 0 0 14px rgba(166,169,242,.55), 0 0 30px rgba(166,169,242,.30)'
NEON_P = '0 0 6px rgba(166,169,242,.85), 0 0 18px rgba(166,169,242,.6), 0 0 38px rgba(139,143,232,.4)'
os.makedirs('compositions', exist_ok=True)
for f in os.listdir('compositions'): os.remove(os.path.join('compositions', f))

# ---------- words (Whisper on the cut, corrected by ear-checked spellings) ----------
words = [[w[0].strip(), w[1], w[2]] for s in json.load(open('words.json', encoding='utf-8'))['segments'] for w in s['words']]
FIX = {'Avinur': 'Aminur', 'Mahanur': 'Rahman Noor', 'fanshachat.': 'FansaChat.', 'printer': 'matter', 'Anyone': 'Everyone'}
out = []
for i, (w, a, b) in enumerate(words):
    w = FIX.get(w, w)
    if w.lower() == 'same' and out and out[-1][0].lower() == 'same': continue   # stutter "same same"
    out.append([w, a, b])
words = out
HERO = {'anymore.', 'hardest', 'part?', 'talk', 'Aminur', 'Rahman', 'Noor', 'FansaChat.', 'AI', 'anything', 'automate', 'build', 'problem',
        'around', 'similar', 'criteria', 'categories,', 'different', 'problem', 'solving', 'days', 'time?', 'money?', 'problems', 'market.',
        'facing', 'better', 'Bye.'}
KEY = {'product', 'products', 'problem', 'solving', 'AI', 'FansaChat.', 'problems', 'better', 'market.', 'ideas'}
# group: break on pause >= .28 s, sentence end, or 5 words
groups, g = [], []
for i, w in enumerate(words):
    g.append(w)
    nxt = words[i + 1][1] if i + 1 < len(words) else None
    nw = words[i + 1][0] if i + 1 < len(words) else ''
    cap_next = nw[:1].isupper() and nw not in ('I', "I'm", 'AI', 'Aminur', 'Rahman', 'Noor', 'FansaChat.')
    if (re.search(r'[.?!,]$', w[0]) and len(g) >= 2) or len(g) >= 5 or nxt is None or nxt - w[2] >= 0.28 or cap_next:
        groups.append(g); g = []
if g: groups.append(g)

CSS = f"""
@font-face {{ font-family: 'Clash Display'; src: url('assets/fonts/clash-display-400.woff2'); font-weight: 400; }}
@font-face {{ font-family: 'Clash Display'; src: url('assets/fonts/clash-display-600.woff2'); font-weight: 600; }}
@font-face {{ font-family: 'Clash Display'; src: url('assets/fonts/clash-display-700.woff2'); font-weight: 700; }}
#ROOT {{ position: absolute; inset: 0; overflow: visible; }}
.cap {{ position: absolute; left: 4%; width: 92%; bottom: 7%; text-align: center; opacity: 0; line-height: 1.04; }}
.cw {{ display: inline-block; white-space: pre; font: 600 {round(W * 0.064)}px 'Clash Display'; color: {WH}; text-shadow: {NEON}; }}
.cw.k {{ color: {P}; text-shadow: {NEON_P}; }}
.cw.h {{ display: inline-block; white-space: pre; font: 700 {round(W * 0.105)}px 'Clash Display'; letter-spacing: -.02em; color: {P}; text-shadow: {NEON_P}; text-transform: uppercase; line-height: .95; }}
.big {{ position: absolute; left: -10%; width: 120%; text-align: center; font: 400 {round(W * 0.30)}px 'League Gothic'; color: {WH};
        line-height: .85; text-shadow: {NEON}; opacity: 0; }}
.i3 {{ position: absolute; opacity: 0; filter: drop-shadow(0 18px 28px rgba(0,0,0,.55)) drop-shadow(0 0 22px rgba(166,169,242,.45)); }}
.i3 img {{ width: 100%; height: 100%; object-fit: contain; }}
.tag {{ position: absolute; left: 0; width: 100%; top: 100%; text-align: center; font: 600 {round(W * 0.034)}px 'Clash Display'; color: {WH}; text-shadow: {NEON}; }}
"""
SCRIPT = """
const tl = gsap.timeline({ paused: true });
const R = document.getElementById('ROOT');
R.querySelectorAll('.cap').forEach(el => {
  const s = +el.dataset.start, e = s + +el.dataset.duration;
  tl.set(el, { opacity: 1 }, s);
  el.querySelectorAll('.cw').forEach(w => {
    const t = +w.dataset.t, h = w.classList.contains('h');
    tl.fromTo(w, h ? { opacity: 0, scale: 1.55, filter: 'blur(14px)' } : { opacity: 0, y: 34, scale: 0.82, filter: 'blur(8px)' },
                 { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: h ? 0.34 : 0.26, ease: h ? 'power4.out' : 'expo.out' }, t);
  });
  tl.to(el, { opacity: 0, y: -18, filter: 'blur(10px)', duration: 0.14, ease: 'power3.in' }, e - 0.14);
  tl.set(el, { opacity: 0 }, e);
});
R.querySelectorAll('.i3, .big').forEach(el => {
  const s = +el.dataset.start, e = s + +el.dataset.duration, side = +el.dataset.side || 0;
  if (el.classList.contains('big'))
    tl.fromTo(el, { opacity: 0, scale: 1.35, filter: 'blur(18px)' }, { opacity: 0.95, scale: 1, filter: 'blur(0px)', duration: 0.5, ease: 'expo.out' }, s);
  else
    tl.fromTo(el, { opacity: 0, scale: 0.25, rotationY: side * 75, rotationX: 25, z: -300, filter: 'blur(10px)' },
                  { opacity: 1, scale: 1, rotationY: side * 12, rotationX: 0, z: 0, filter: 'blur(0px)', duration: 0.62, ease: 'back.out(1.5)' }, s);
  tl.to(el, { opacity: 0, scale: 0.7, filter: 'blur(12px)', duration: 0.22, ease: 'power3.in' }, e - 0.22);
  tl.set(el, { opacity: 0 }, e);
});
window.__timelines["ROOT"] = tl;
"""
def comp(id_, start, dur, body):
    html = (f'<template>\n<style>{CSS.replace("ROOT", id_)}</style>\n'
            f'<div id="{id_}" data-composition-id="{id_}" data-width="{W}" data-height="{H}" data-layout-allow-overlap data-layout-allow-overflow style="perspective:1400px;">\n'
            + '\n'.join(body) + '\n</div>\n<script>' + SCRIPT.replace('ROOT', id_) + '</script>\n</template>\n')
    open(f'compositions/{id_}.html', 'w', encoding='utf-8').write(html); return (id_, start, dur)
def ic(id_, t, d, name, x, y, w, side=0, tag=''):  # t = absolute time of the word; arrives LEAD before
    tg = f'<div class="tag">{tag}</div>' if tag else ''
    return (f'<div id="{id_}" class="i3 clip" data-start="{max(0, t - LEAD):.2f}" data-duration="{d}" data-side="{side}" '
            f'style="left:{x}%;top:{y}%;width:{w}%;height:{w * W / H:.2f}%;"><img src="assets/i3d/{name}.png" alt="">{tg}</div>')
def big(id_, t, d, text, y):
    return f'<div id="{id_}" class="big clip" data-start="{max(0, t - LEAD):.2f}" data-duration="{d}" style="top:{y}%;">{text}</div>'

# ---------- captions (one composition, one group at a time) ----------
caps = []
for k, g in enumerate(groups):
    s = max(0.05, g[0][1] - 0.06); nxt = groups[k + 1][0][1] - 0.06 if k + 1 < len(groups) else DUR - 0.05
    e = min(nxt, g[-1][2] + 0.55); e = max(e, s + 0.5) if k + 1 == len(groups) else min(max(e, s + 0.4), nxt)
    sp = ''.join(f'<span class="cw{" h" if w in HERO else (" k" if w in KEY else "")}" data-t="{a:.2f}">{w} </span>' for w, a, b in g)
    caps.append(f'<div id="cap{k}" class="cap clip" data-start="{s:.2f}" data-duration="{e - s:.2f}">{sp}</div>')
CAPS = comp('caps', 0, DUR, caps)

# ---------- depth elements BEHIND the head (head covers their centre -> face in front) ----------
L, Rr = 3, 66          # left / right columns, 31 % wide: they tuck under the head edges
B = [comp('d1', 0, 9.0, [
        big('d1-b', 0.30, 2.6, 'BUILDING', 6),
        ic('d1-h', 2.86, 1.95, 'hammer', L, 10, 31, -1),
        ic('d1-r', 3.38, 1.45, 'rocket', Rr, 8, 31, 1),
        big('d1-q', 4.04, 1.0, '?', -2),
        ic('d1-s', 4.80, 0.75, 'speech_balloon', Rr, 14, 30, 1),
        ic('d1-p', 5.80, 2.9, 'eyes', L, 12, 28, -1)]),       # "Hello everyone" - he looks at us
     comp('d2', 9.0, 9.2, [
        big('d2-ai', 9.44 - 9.0, 1.4, 'AI', -2),
        ic('d2-r', 10.18 - 9.0, 4.1, 'robot', L, 6, 33, -1),
        ic('d2-l', 11.58 - 9.0, 2.9, 'laptop', Rr, 10, 32, 1),
        ic('d2-q', 15.30 - 9.0, 2.7, 'red_question_mark', L, 8, 30, -1),
        ic('d2-t', 17.38 - 9.0, 1.0, 'direct_hit', Rr, 8, 32, 1)]),
     comp('d3', 18.2, 15.2, [
        ic('d3-e', 19.88 - 18.2, 1.8, 'eyes', Rr, 8, 30, 1),
        big('d3-a', 20.48 - 18.2, 1.25, 'AROUND', 6),
        ic('d3-p1', 22.16 - 18.2, 3.1, 'package', L, 10, 26, -1, 'same'),
        ic('d3-p2', 22.78 - 18.2, 2.5, 'package', Rr + 4, 10, 26, 1, 'same'),
        ic('d3-c', 24.92 - 18.2, 1.5, 'clipboard', L + 2, 40, 22, -1, 'criteria'),
        ic('d3-k', 26.80 - 18.2, 1.9, 'card_index_dividers', Rr, 8, 31, 1, 'categories'),
        big('d3-d', 29.16 - 18.2, 1.3, 'DIFFERENT', 6),
        ic('d3-t', 30.46 - 18.2, 2.0, 'direct_hit', L, 8, 32, -1, 'the problem'),
        ic('d3-w', 32.42 - 18.2, 1.0, 'stopwatch', Rr, 10, 28, 1, 'for days')]),
     comp('d4', 34.0, 12.0, [
        ic('d4-t', 35.72 - 34.0, 1.6, 'stopwatch', L, 8, 30, -1, 'time'),
        ic('d4-m', 37.36 - 34.0, 1.6, 'money_bag', Rr, 8, 30, 1, 'money'),
        ic('d4-c', 39.04 - 34.0, 1.3, 'check_mark_button', L, 8, 30, -1, 'solving it?'),
        ic('d4-p', 43.16 - 34.0, 1.3, 'package', L, 10, 28, -1, 'product'),
        ic('d4-i', 44.06 - 34.0, 1.0, 'light_bulb', Rr, 10, 28, 1, 'ideas'),
        big('d4-x', 45.64 - 34.0, 0.75, 'PROBLEMS', 6)]),
     comp('d5', 46.0, 10.2, [
        ic('d5-m', 46.02 - 46.0, 1.6, 'magnifying_glass_tilted_left', L, 8, 31, -1, 'the market'),
        ic('d5-e', 47.44 - 46.0, 1.8, 'eyes', Rr, 10, 30, 1),
        ic('d5-c', 50.02 - 46.0, 3.3, 'chart_increasing', Rr, 6, 33, 1),
        big('d5-b', 51.34 - 46.0, 1.9, 'BETTER', 6),
        ic('d5-r', 53.38 - 46.0, 2.6, 'rocket', L, 8, 30, -1)])]
# outro card in FRONT (logo + url), above the captions
OUT = comp('outro', 53.4, 2.8, [
    f'<div id="o-logo" class="i3 clip" data-start="0.2" data-duration="2.6" data-side="0" style="left:40%;top:30%;width:20%;height:{20 * W / H:.2f}%;"><img src="assets/logo-mark.png" alt=""></div>',
    f'<div id="o-url" class="big clip" data-start="0.45" data-duration="2.35" style="top:52%;font:700 {round(W * 0.075)}px \'Clash Display\';">fansachat<span style="color:{P}">.com</span></div>'])

hosts = []
for (id_, s, d), z, lane in [(x, 2, 2) for x in B] + [(OUT, 4, 3), (CAPS, 5, 4)]:
    kind = 'captions' if id_ == 'caps' else 'graphics'
    hosts.append(f'<div id="{id_}" data-composition-id="{id_}" data-composition-src="compositions/{id_}.html" data-start="{s}" data-duration="{d}" '
                 f'data-track-index="{lane}" data-track-kind="{kind}" data-width="{W}" data-height="{H}" style="position:absolute;inset:0;z-index:{z};"></div>')
sfx = json.load(open('sfx_cues2.json'))
aud = [f'<audio id="sfx{i}" class="clip" src="assets/sfx/{c["kind"]}.wav" data-start="{c["t"]}" data-duration="{c["d"]}" data-track-index="{7 + i % 3}" data-volume="{c["v"]}"></audio>' for i, c in enumerate(sfx)]
root = f"""<!doctype html>
<html><head><meta charset="utf-8"><script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script><style>
html,body{{margin:0;background:{INK};}} #main{{position:relative;width:{W}px;height:{H}px;overflow:hidden;background:{INK};}}
.cam{{position:absolute;inset:0;}} .cam video{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;}}
#scrim{{position:absolute;left:0;right:0;bottom:0;height:34%;background:linear-gradient(to top, rgba(14,12,22,.62), rgba(14,12,22,0));z-index:4;}}
</style></head><body>
<div id="main" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="{W}" data-height="{H}" data-fps="{FPS}">
  <div id="camA" class="cam" style="z-index:1;"><video id="plate" class="clip" src="assets/plate.mp4" data-start="0" data-duration="{DUR}" data-track-index="0" muted></video></div>
  <div id="camB" class="cam" style="z-index:3;"><video id="person" class="clip" src="assets/person.webm" data-start="0" data-duration="{DUR}" data-track-index="1" muted data-layout-allow-occlusion></video></div>
  <div id="scrim" class="clip" data-start="0" data-duration="{DUR}" data-track-index="6"></div>
  {chr(10).join(hosts)}
  <audio id="voice" class="clip" src="assets/voice_clean.wav" data-start="0" data-duration="{DUR}" data-track-index="5" data-volume="1.12"></audio>
  {chr(10).join(aud)}
</div>
<script>
const tl = gsap.timeline({{ paused: true }});
const P = [[2.44, 1.10], [4.80, 1.0], [17.38, 1.12], [18.2, 1.0], [29.16, 1.08], [33.2, 1.0], [45.64, 1.12], [46.3, 1.0], [53.38, 0.92]];
P.forEach(([t, s]) => tl.to('#camA, #camB', {{ scale: s, duration: s < 1 ? 0.6 : 0.35, ease: s < 1 ? 'power2.inOut' : 'expo.out', transformOrigin: '50% 38%' }}, t));
window.__timelines["main"] = tl;
</script></body></html>"""
open('index.html', 'w', encoding='utf-8').write(root)
missing = [w for w, a, b in words if not any(w == x[0] for g in groups for x in g)]
print('ok', W, H, 'words', len(words), 'groups', len(groups), 'missing', missing)
