"""Generates the HyperFrames project for the 7 Dec founder talk (beat sheet: E:/research/motion_packs/STYLE_1207.md).
python gen.py 1080 1080   -> 1:1      python gen.py 1080 1350 -> 4:5
Layers (z): 1 footage (vignette baked) | 2 BACK scenes (behind head) | 3 person cutout (VP9 alpha) | 4 FRONT scenes | audio.
Every timed element is written in HTML; one generic script per scene animates them from data-* attributes."""
import json, os, sys
W, H = int(sys.argv[1]), int(sys.argv[2]); DUR = 56.2; FPS = 30
P = '#A6A9F2'; P2 = '#8B8FE8'; BL = '#F4B8A8'; WH = '#F7F6F9'; INK = '#0E0C16'
GLOW = f'0 0 8px rgba(166,169,242,.60), 0 0 22px rgba(166,169,242,.35)'
os.makedirs('compositions', exist_ok=True)

CSS = f"""
@font-face {{ font-family: 'Clash Display'; src: url('assets/fonts/clash-display-400.woff2'); font-weight: 400; }}
@font-face {{ font-family: 'Clash Display'; src: url('assets/fonts/clash-display-600.woff2'); font-weight: 600; }}
@font-face {{ font-family: 'Clash Display'; src: url('assets/fonts/clash-display-700.woff2'); font-weight: 700; }}
#root {{ position: absolute; inset: 0; overflow: visible; }}
.el {{ position: absolute; left: 0; width: 100%; text-align: center; opacity: 0; }}
.sm {{ font: 400 {round(W*0.036)}px 'Clash Display'; color: {WH}; letter-spacing: .01em; text-shadow: 0 2px 14px rgba(0,0,0,.55); }}
.big {{ font: 700 {round(W*0.118)}px 'Clash Display'; color: {WH}; line-height: .95; letter-spacing: -.02em; text-shadow: 0 4px 24px rgba(0,0,0,.45); }}
.cond {{ font: 400 {round(W*0.26)}px 'League Gothic'; color: {WH}; line-height: .85; letter-spacing: .01em; }}
.acc {{ color: {P}; text-shadow: {GLOW}; }}
.dot {{ color: {P}; }}
.w {{ display: inline-block; white-space: pre; }}
.glass {{ position: absolute; border-radius: 22px; background: rgba(20,18,34,.62); border: 1px solid rgba(166,169,242,.45);
          box-shadow: 0 0 0 1px rgba(255,255,255,.06) inset, 0 0 26px rgba(166,169,242,.28); backdrop-filter: blur(14px); opacity: 0; }}
.glass img {{ position: absolute; inset: 22%; width: 56%; height: 56%; filter: invert(1) brightness(1.6) drop-shadow(0 0 6px {P}); }}
.lbl {{ position: absolute; bottom: 8%; width: 100%; text-align: center; font: 600 {round(W*0.022)}px 'Clash Display'; color: {WH}; }}
"""

def pct(v, total): return f'{v:.2f}%'
# ---------- element builders (times are LOCAL to the scene) ----------
def words(id_, t, d, text, y, cls='sm', anim='words', extra=''):
    sp = ''.join(f'<span class="w">{w} </span>' for w in text.split(' '))
    return f'<div id="{id_}" class="el clip {cls}" data-start="{t}" data-duration="{d}" data-in="{anim}" style="top:{y}%;{extra}">{sp}</div>'
def big(id_, t, d, text, y, dot=True, cls='big', anim='blur', extra=''):
    tail = '<span class="dot">.</span>' if dot else ''
    return f'<div id="{id_}" class="el clip {cls}" data-start="{t}" data-duration="{d}" data-in="{anim}" style="top:{y}%;{extra}">{text}{tail}</div>'
def card(id_, t, d, x, y, w, h, icon=None, label='', anim='rise', extra=''):
    img = f'<img src="assets/icons/{icon}.svg" alt="">' if icon else ''
    lb = f'<div class="lbl">{label}</div>' if label else ''
    return (f'<div id="{id_}" class="glass clip" data-start="{t}" data-duration="{d}" data-in="{anim}" '
            f'style="left:{x}%;top:{y}%;width:{w}%;height:{h * W / H:.2f}%;{extra}">{img}{lb}</div>')
def raw(id_, t, d, html, style, anim='fade'):
    return f'<div id="{id_}" class="clip" data-start="{t}" data-duration="{d}" data-in="{anim}" style="position:absolute;opacity:0;{style}">{html}</div>'

SCRIPT = """
const tl = gsap.timeline({ paused: true });
document.querySelectorAll('#ROOTID .clip').forEach(el => {
  const s = +el.dataset.start, d = +el.dataset.duration, a = el.dataset.in, e = s + d;
  const out = Math.max(s + 0.3, e - 0.22);
  if (a === 'words') {
    tl.set(el, { opacity: 1 }, s);
    const ws = el.querySelectorAll('.w');
    ws.forEach((w, i) => tl.fromTo(w, { opacity: 0, filter: 'blur(6px)', y: 10 }, { opacity: 1, filter: 'blur(0px)', y: 0, duration: 0.32, ease: 'expo.out' }, s + i * 0.075));
  } else if (a === 'blur') {
    tl.fromTo(el, { opacity: 0, filter: 'blur(14px)', scale: 1.08 }, { opacity: 1, filter: 'blur(0px)', scale: 1, duration: 0.6, ease: 'expo.out' }, s);
  } else if (a === 'slam') {
    tl.fromTo(el, { opacity: 0, scale: 1.6, filter: 'blur(10px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.42, ease: 'power4.out' }, s);
  } else if (a === 'rise') {
    tl.fromTo(el, { opacity: 0, y: 60, scale: 0.86, filter: 'blur(8px)' }, { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.7, ease: 'back.out(1.4)' }, s);
  } else if (a === 'pop') {
    tl.fromTo(el, { opacity: 0, scale: 0.4, rotation: -12 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.55, ease: 'back.out(1.7)' }, s);
  } else if (a === 'slidel') {
    tl.fromTo(el, { opacity: 0, x: -140, filter: 'blur(10px)' }, { opacity: 1, x: 0, filter: 'blur(0px)', duration: 0.65, ease: 'expo.out' }, s);
  } else if (a === 'slider') {
    tl.fromTo(el, { opacity: 0, x: 140, filter: 'blur(10px)' }, { opacity: 1, x: 0, filter: 'blur(0px)', duration: 0.65, ease: 'expo.out' }, s);
  } else {
    tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' }, s);
  }
  tl.to(el, { opacity: 0, filter: 'blur(8px)', duration: 0.2, ease: 'power3.in' }, out);
  tl.set(el, { opacity: 0 }, e);
});
EXTRA
window.__timelines["ROOTID"] = tl;
"""

def scene(id_, start, dur, body, extra_js=''):
    html = (f'<template>\n<style>{CSS.replace("#root", "#" + id_)}</style>\n'
            f'<div id="{id_}" data-composition-id="{id_}" data-width="{W}" data-height="{H}" data-layout-allow-overlap data-layout-allow-overflow>\n'
            + '\n'.join(body) + '\n</div>\n<script>' + SCRIPT.replace('ROOTID', id_).replace('EXTRA', extra_js) + '</script>\n</template>\n')
    open(f'compositions/{id_}.html', 'w', encoding='utf-8').write(html)
    return (id_, start, dur)

B, F = [], []   # back (behind head) and front scenes
# 0.00-5.30 hook --------------------------------------------------------------
B.append(scene('b1', 0.0, 5.3, [
    big('b1-build', 0.05, 2.75, 'BUILDING', 10, dot=False, cls='cond', anim='slam', extra=f'color:{WH};opacity:0;'),
    card('b1-ic1', 2.86, 2.4, 6, 18, 17, 17, 'hammer', anim='pop'),
    card('b1-ic2', 3.38, 1.9, 77, 18, 17, 17, 'rocket-launch', anim='pop'),
    big('b1-q', 4.04, 1.2, '?', 4, dot=False, cls='cond acc', anim='slam'),
]))
F.append(scene('f1', 0.0, 5.3, [
    words('f1-a', 1.36, 1.45, 'not the hardest part', 68),
    big('f1-b', 2.44, 0.4, 'anymore', 75),
    words('f1-c', 3.76, 1.0, 'the actual', 66),
    big('f1-d', 4.04, 1.2, 'HARDEST PART?', 73, dot=False, extra=f'font-size:{round(W*0.1)}px;'),
]))
# 5.44-8.50 intro: round photo behind head + lower third + logo ------------------
B.append(scene('b2', 5.44, 3.1, [
    raw('b2-ph', 0.0, 3.0, f'<img src="assets/founder.jpg" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">',
        f'left:{50 - 21}%;top:2%;width:42%;height:{42 * W / H:.2f}%;border-radius:50%;box-shadow:0 0 0 4px {P},0 0 40px rgba(166,169,242,.55);', anim='rise'),
]))
F.append(scene('f2', 5.44, 3.1, [
    raw('f2-dot', 0.9, 2.15, '', f'left:8%;top:74%;width:14px;height:14px;border-radius:50%;background:{P};box-shadow:{GLOW};', anim='pop'),
    raw('f2-line', 1.0, 2.05, '', f'left:calc(8% + 6px);top:66%;width:2px;height:8%;background:{P};transform-origin:bottom;', anim='fade'),
    words('f2-name', 1.18, 1.9, 'Aminur Rahman Noor', 66, cls='sm', extra=f'left:10%;width:auto;text-align:left;font-weight:600;font-size:{round(W*0.05)}px;'),
    words('f2-role', 1.98, 1.1, 'Founder, FansaChat', 72.5, cls='sm', extra=f'left:10%;width:auto;text-align:left;color:{P};'),
    raw('f2-logo', 2.56, 0.5, '<img src="assets/logo-mark.png" style="width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 12px rgba(166,169,242,.7));">',
        f'right:8%;top:68%;width:16%;height:{16 * W / H:.2f}%;', anim='pop'),
]))
# 9.04-14.40 AI can build anything: glass app cards behind head -------------------
B.append(scene('b3', 9.04, 5.4, [card(f'b3-c{i}', 0.4 + i * 0.35, 5.0 - i * 0.35, x, 10 + (i % 2) * 6, 16, 16, ic, anim='slidel' if x < 50 else 'slider')
                                   for i, (x, ic) in enumerate([(4, 'robot'), (78, 'app-window'), (8, 'code'), (74, 'gear-six'), (2, 'chat-circle-dots')])]))
F.append(scene('f3', 9.04, 5.4, [
    words('f3-a', 0.4, 2.6, 'AI can automate and build', 67),
    big('f3-b', 3.36, 1.9, 'ANYTHING', 74),
]))
# 14.44-18.0 is it solving a problem?: hand-drawn ellipse ---------------------------
F.append(scene('f4', 14.44, 3.7, [
    words('f4-a', 1.5, 2.1, 'but is it solving a', 66),
    big('f4-b', 2.94, 0.75, '<span class="acc">PROBLEM?</span>', 73, dot=False),
    raw('f4-ring', 2.94, 0.75, f'<svg viewBox="0 0 600 160" width="100%" height="100%"><path id="f4-path" d="M40,90 C40,20 560,10 565,80 C570,150 60,155 30,85" fill="none" stroke="{BL}" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1.2" stroke-dashoffset="1.1"/></svg>',
        f'left:18%;top:71%;width:64%;height:{64 * 160 / 600 * W / H:.2f}%;', anim='fade'),
], extra_js="tl.fromTo('#f4-path',{strokeDashoffset:1.1},{strokeDashoffset:0,duration:0.45,ease:'power2.out'},2.98);"))
# 18.28-25.0 everyone has the same products: 3 grey clone cards behind ----------------
B.append(scene('b5', 18.28, 14.7, [card(f'b5-c{i}', 2.8 + i * 1.6, 8.0 - i * 1.6, x, 12, 18, 22, 'app-window', 'same', anim='rise', extra='filter:grayscale(1);')
                                    for i, x in enumerate([5, 41, 77])] + [
    card('b5-win', 11.0, 3.7, 34, 6, 32, 34, 'target', 'THE PROBLEM', anim='slam', extra=f'border-color:{P};box-shadow:0 0 0 2px {P},0 0 60px rgba(166,169,242,.6);'),
]))
F.append(scene('f5', 18.28, 14.7, [
    words('f5-a', 0.72, 2.9, "people don't look for products", 67),
    words('f5-b', 3.5, 2.1, 'everyone has similar products', 67),
    big('f5-c', 5.1, 1.9, 'SAME', 74),
    words('f5-d', 7.2, 3.1, 'what makes them different', 67),
    big('f5-e', 10.9, 3.8, '<span class="acc">the problem</span>', 74, extra=f'font-size:{round(W*0.1)}px;'),
]))
# 34.06-39.9 badges 1 time 2 money 3 solving ----------------------------------------
F.append(scene('f6', 34.06, 6.0, [
    card('f6-1', 1.2, 4.7, 14, 70, 18, 18, 'clock', 'time', anim='pop'),
    card('f6-2', 2.9, 3.0, 41, 70, 18, 18, 'coins', 'money', anim='pop'),
    card('f6-3', 4.6, 1.3, 68, 70, 18, 18, 'check-circle', 'solves it?', anim='pop', extra=f'border-color:{P};'),
]))
# 40.34-45.7 run behind problems -----------------------------------------------------
F.append(scene('f7', 40.34, 5.6, [
    words('f7-a', 2.6, 1.9, 'not the product, not the ideas', 67, extra='text-decoration:line-through;text-decoration-color:' + BL + ';'),
    words('f7-b', 4.2, 0.9, 'run behind the', 66),
    big('f7-c', 5.25, 0.35, '<span class="acc">PROBLEMS</span>', 73),
]))
# 46.0-53.3 watch the market, even better -------------------------------------------
B.append(scene('b8', 46.0, 7.3, [card('b8-m', 0.2, 5.3, 4, 10, 18, 18, 'magnifying-glass', 'market', anim='slidel'),
                                  card('b8-t', 1.5, 4.0, 78, 10, 18, 18, 'target', 'their pain', anim='slider')]))
F.append(scene('f8', 46.0, 7.3, [
    words('f8-a', 0.0, 2.2, 'watch the market', 67),
    words('f8-b', 2.2, 2.4, 'see what they are facing', 67),
    words('f8-c', 4.8, 0.5, 'even', 66),
    big('f8-d', 5.34, 1.9, 'BETTER', 74),
]))
# 53.38-56.2 outro --------------------------------------------------------------------
F.append(scene('f9', 53.38, 2.82, [
    raw('f9-scrim', 0.0, 2.82, '', f'inset:0;background:radial-gradient(circle at 50% 55%, rgba(14,12,22,.15), rgba(14,12,22,.92));', anim='fade'),
    raw('f9-logo', 0.3, 2.5, '<img src="assets/logo-mark.png" style="width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 18px rgba(166,169,242,.8));">',
        f'left:41%;top:58%;width:18%;height:{18 * W / H:.2f}%;', anim='pop'),
    big('f9-url', 0.6, 2.2, 'fansachat<span class="acc">.com</span>', 78, dot=False, extra=f'font-size:{round(W*0.07)}px;'),
]))

# ---------- root ----------
hosts = []
for z, lane, group in ((2, 2, B), (4, 3, F)):
    for id_, s, d in group:
        hosts.append(f'<div id="{id_}" data-composition-id="{id_}" data-composition-src="compositions/{id_}.html" data-start="{s}" data-duration="{d}" '
                     f'data-track-index="{lane}" data-track-kind="graphics" data-width="{W}" data-height="{H}" style="position:absolute;inset:0;z-index:{z};"></div>')
sfx = json.load(open('sfx_cues.json'))
aud = [f'<audio id="sfx{i}" class="clip" src="assets/sfx/{c["kind"]}.wav" data-start="{c["t"]}" data-duration="{c["d"]}" data-track-index="{6 + i % 3}" data-volume="{c["v"]}"></audio>'
       for i, c in enumerate(sfx)]
root = f"""<!doctype html>
<html><head><meta charset="utf-8"><script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script><style>
html,body{{margin:0;background:{INK};}} #main{{position:relative;width:{W}px;height:{H}px;overflow:hidden;background:{INK};}}
  .cam{{position:absolute;inset:0;}} .cam video{{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;}}
</style></head><body>
<div id="main" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="{W}" data-height="{H}" data-fps="{FPS}">
  <div id="camA" class="cam" style="z-index:1;">
    <video id="plate" class="clip" src="assets/plate.mp4" data-start="0" data-duration="{DUR}" data-track-index="0" muted></video>
  </div>
  <div id="camB" class="cam" style="z-index:3;">
    <video id="person" class="clip" src="assets/person.webm" data-start="0" data-duration="{DUR}" data-track-index="1" muted data-layout-allow-occlusion></video>
  </div>
  {chr(10).join(hosts)}
  <audio id="voice" class="clip" src="assets/voice_clean.wav" data-start="0" data-duration="{DUR}" data-track-index="5" data-volume="1.12"></audio>
  {chr(10).join(aud)}
</div>
<script>
const tl = gsap.timeline({{ paused: true }});
// punch-ins on key lines: plate + person move together inside #cam (camera = transition on text beats, never continuous)
const P = [[2.44, 1.10], [4.80, 1.0], [17.38, 1.12], [18.2, 1.0], [29.16, 1.08], [33.2, 1.0], [45.64, 1.12], [46.3, 1.0], [53.38, 0.9]];
P.forEach(([t, s]) => tl.to('#camA, #camB', {{ scale: s, duration: s < 1 ? 0.6 : 0.35, ease: s < 1 ? 'power2.inOut' : 'expo.out', transformOrigin: '50% 38%' }}, t));
window.__timelines["main"] = tl;
</script></body></html>"""
open('index.html', 'w', encoding='utf-8').write(root)
print('ok', W, H, len(B) + len(F), 'scenes', len(sfx), 'sfx')
