"""v2 (7 Dec, founder notes): captions for EVERY spoken word (word-exact, each word lands on its own time, one line at a time),
big neon kinetic text, 3D icons (Microsoft Fluent 3D, MIT) BIG behind his head so the face stays in front, arriving 0.35 s
before the word. python gen2.py W H"""
import json, os, re, sys
W, H = int(sys.argv[1]), int(sys.argv[2]); CA, CB = 8.50, 9.40; DUR = round(56.2 - (CB - CA), 2); FPS = 30; LEAD = 0.35
def S(t): return t if t < CA else (CA if t < CB else round(t - (CB - CA), 3))
P = '#A6A9F2'; WH = '#F7F6F9'; INK = '#0E0C16'; YEL = '#FFD84D'; BLU = '#4DA8FF'; RED = '#FF4D5E'
DEEP = {'problem', 'problems', 'different', 'solving', 'matter', 'better'}
def acc(t, w): return RED if w.strip('.,?!').lower() in DEEP else (YEL if t < 12 or 30 < t < 40 else BLU)
def glow(c): return f'0 0 5px {c}cc, 0 0 16px {c}88, 0 0 32px {c}44'
NEON = '0 0 4px rgba(255,255,255,.45), 0 0 14px rgba(166,169,242,.55), 0 0 30px rgba(166,169,242,.30)'
NEON_P = '0 0 6px rgba(166,169,242,.85), 0 0 18px rgba(166,169,242,.6), 0 0 38px rgba(139,143,232,.4)'
os.makedirs('compositions', exist_ok=True)
for f in os.listdir('compositions'): os.remove(os.path.join('compositions', f))

# ---------- words (Whisper on the cut, corrected by ear-checked spellings) ----------
words = [[w[0].strip(), S(w[1]), S(w[2])] for s in json.load(open('words.json', encoding='utf-8'))['segments'] for w in s['words'] if not (CA <= w[1] < CB)]
FIX = {'Avinur': 'Aminur', 'Mahanur': 'Rahman Noor', 'fanshachat.': 'FansaChat.', 'printer': 'matter', 'Anyone': 'Everyone'}
out = []
for i, (w, a, b) in enumerate(words):
    if w == 'Mahanur' and out and out[-1][0] == 'Aminur': out[-1] = ['Aminur Rahman Noor', out[-1][1], b]; continue  # one name, one group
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
.i3 {{ position: absolute; opacity: 0; border-radius: 50%; background: radial-gradient(circle at 35% 30%, rgba(255,255,255,.16), rgba(18,20,30,.82) 62%); border: 2px solid rgba(255,255,255,.22); box-shadow: 0 0 0 6px rgba(255,255,255,.04), 0 24px 40px rgba(0,0,0,.55), 0 0 34px rgba(77,168,255,.35); backdrop-filter: blur(10px); }}
.i3 img {{ position: absolute; left: 14%; top: 12%; width: 72%; height: 72%; object-fit: contain; filter: drop-shadow(0 10px 14px rgba(0,0,0,.45)); }}
.tag {{ position: absolute; left: 50%; top: 104%; transform: translateX(-50%); white-space: nowrap; padding: 6px 16px; border-radius: 99px; background: rgba(14,14,20,.78); border: 1px solid rgba(255,255,255,.18); font: 600 {round(W * 0.03)}px 'Clash Display'; color: {WH}; }}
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
R.querySelectorAll('.bg').forEach(el => { const s = +el.dataset.start, e = s + +el.dataset.duration;
  tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: 'power2.out' }, s); tl.to(el, { opacity: 0, duration: 0.35, ease: 'power2.inOut' }, e - 0.35); tl.set(el, { opacity: 0 }, e); });
R.querySelectorAll('.hd, .bw').forEach(el => { const s = +el.dataset.start, e = s + +el.dataset.duration;
  tl.fromTo(el, { opacity: 0, y: -30, scale: 1.12, filter: 'blur(12px)' }, { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.5, ease: 'expo.out' }, s);
  tl.to(el, { opacity: 0, filter: 'blur(10px)', duration: 0.2, ease: 'power3.in' }, e - 0.2); tl.set(el, { opacity: 0 }, e); });
R.querySelectorAll('.px').forEach(el => { const s = +el.dataset.start, e = s + +el.dataset.duration;
  // pixel-glow fade in: stepped opacity + blur + brightness flash, then one smooth shake, then it holds still
  tl.fromTo(el, { opacity: 0, filter: 'blur(8px) brightness(2.2)', scale: 0.92 }, { opacity: 1, filter: 'blur(0px) brightness(1)', scale: 1, duration: 0.55, ease: 'steps(7)' }, s);
  tl.to(el, { keyframes: { x: [0, -7, 6, -4, 3, 0] }, duration: 0.36, ease: 'power1.out' }, s + 0.56);
  el.querySelectorAll('.ty').forEach(l => tl.to(l, { width: '100%', duration: 0.38, ease: 'steps(18)' }, s + +l.dataset.ty));
  tl.to(el, { opacity: 0, filter: 'blur(10px)', duration: 0.22, ease: 'power3.in' }, e - 0.22); tl.set(el, { opacity: 0 }, e); });
R.querySelectorAll('.ic3, .i3b').forEach(el => { const s = +el.dataset.start, e = s + +el.dataset.duration;
  tl.fromTo(el, { opacity: 0, y: 60, scale: 0.4, rotation: -14, filter: 'blur(8px)' }, { opacity: 1, y: 0, scale: 1, rotation: 0, filter: 'blur(0px)', duration: 0.6, ease: 'back.out(1.6)' }, s);
  tl.to(el, { opacity: 0, scale: 0.75, filter: 'blur(10px)', duration: 0.22, ease: 'power3.in' }, e - 0.22); tl.set(el, { opacity: 0 }, e); });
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
def ic(id_, t, d, name, x, y, w, side=0, tag=''):  # t = absolute (pre-cut) time of the word; arrives LEAD before
    t = S(t)
    tg = f'<div class="tag">{tag}</div>' if tag else ''
    return (f'<div id="{id_}" class="i3 clip" data-start="{max(0, t - LEAD):.2f}" data-duration="{d}" data-side="{side}" '
            f'style="left:{x}%;top:{y}%;width:{w}%;height:{w * W / H:.2f}%;"><img src="assets/i3d/{name}.png" alt="">{tg}</div>')
def big(id_, t, d, text, y):
    t = S(t)
    return f'<div id="{id_}" class="big clip" data-start="{max(0, t - LEAD):.2f}" data-duration="{d}" style="top:{y}%;">{text}</div>'

BEHIND = {'AROUND', 'DIFFERENT', 'PROBLEMS', 'BETTER'}
# ---------- captions (one composition, one group at a time) ----------
caps = []
for k, g in enumerate(groups):
    s = max(0.05, g[0][1] - 0.06); nxt = groups[k + 1][0][1] - 0.06 if k + 1 < len(groups) else DUR - 0.05
    e = min(nxt, g[-1][2] + 0.55); e = max(e, s + 0.5) if k + 1 == len(groups) else min(max(e, s + 0.4), nxt)
    def span(w, a):
        if w.strip('.,?!').upper() in BEHIND: return f'<span class="cw" data-t="{a:.2f}">{w} </span>'   # shown once, behind the head
        c = acc(a, w)
        if w in HERO: return f'<span class="cw h" data-t="{a:.2f}" style="color:{c};text-shadow:{glow(c)}">{w} </span>'
        if w in KEY: return f'<span class="cw k" data-t="{a:.2f}" style="color:{c};text-shadow:{glow(c)}">{w} </span>'
        return f'<span class="cw" data-t="{a:.2f}">{w} </span>'
    sp = ''.join(span(w, a) for w, a, b in g)
    caps.append(f'<div id="cap{k}" class="cap clip" data-start="{s:.2f}" data-duration="{e - s:.2f}">{sp}</div>')
CAPS = comp('caps', 0, DUR, caps)

# ---------- depth elements BEHIND the head (head covers their centre -> face in front) ----------
L, Rr = 3, 66
GRID_A = ("background:#15110A; background-image: linear-gradient(rgba(255,216,77,.13) 1px, transparent 1px), linear-gradient(90deg, rgba(255,216,77,.13) 1px, transparent 1px);"
          "background-size: 54px 54px; background-position: center;")
GRID_B = ("background:#07142A; background-image: linear-gradient(rgba(77,168,255,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(77,168,255,.16) 1px, transparent 1px);"
          "background-size: 54px 54px; background-position: center;")
VIG = "box-shadow: inset 0 0 220px 90px rgba(0,0,0,.85);"
def el(id_, t0, d, style, html='', cls='fx'):
    return f'<div id="{id_}" class="{cls} clip" data-start="{t0:.2f}" data-duration="{d:.2f}" style="position:absolute;opacity:0;{style}">{html}</div>'
# 1) intro on a warm amber grid (his room is hidden, he is cut out in front, a little smaller), cover H1/H2 + panels + real tool logos
T2 = S(4.80)   # "Let's talk about it" - the grid melts away and the camera returns to his room
INTRO = comp('intro', 0, T2 + 0.4, [
  el('in-grid', 0, T2 + 0.4, f'inset:0;{GRID_A}{VIG}', cls='bg'),
  el('in-h1', 0.15, T2 - 0.1, f"left:0;width:100%;top:3%;text-align:center;font:700 {round(W*0.082)}px 'Clash Display';color:{YEL};text-shadow:{glow(YEL)};letter-spacing:-.02em;", 'Building a product', cls='hd'),
  el('in-h2', 0.55, T2 - 0.5, f"left:0;width:100%;top:12.5%;text-align:center;font:500 {round(W*0.042)}px 'Clash Display';color:{WH};text-shadow:{NEON};", "isn't the hard part anymore", cls='hd'),
  el('in-photo', 0.35, T2 - 0.2, f'left:3%;top:23%;width:29%;height:{29*W/H*0.92:.2f}%;border-radius:18px;overflow:hidden;border:1px solid rgba(255,216,77,.5);box-shadow:0 0 30px rgba(255,216,77,.35);',
     '<img src="assets/brand/typing_bw.jpg" style="width:100%;height:100%;object-fit:cover;">', cls='px'),
  el('in-code', 0.6, T2 - 0.4, f"left:68%;top:23%;width:29%;padding:14px 16px;border-radius:18px;background:rgba(10,10,14,.88);border:1px solid rgba(255,216,77,.45);box-shadow:0 0 30px rgba(255,216,77,.25);font:500 {round(W*0.019)}px 'JetBrains Mono';color:#d8d8e0;text-align:left;line-height:1.55;",
     ''.join(f'<div class="ty" data-ty="{0.9 + i * 0.42:.2f}" style="white-space:nowrap;overflow:hidden;width:0;">{l}</div>' for i, l in enumerate([
       '<span style="color:#FFD84D">$</span> npm create app', 'auth <span style="color:#3ECF8E">supabase</span> ✓', 'deploy <span style="color:#32E6E2">netlify</span> ✓',
       'ai <span style="color:#8AB4F8">gemini</span> ✓', '<span style="color:#FFD84D">built in 1 day</span>'])), cls='px'),
  *[el(f'in-l{i}', 1.0 + i * 0.28, T2 - 1.0 - i * 0.28, f'left:{x}%;top:{y}%;width:12%;height:{12*W/H:.2f}%;border-radius:22px;background:rgba(15,15,20,.9);border:1px solid {c}88;box-shadow:0 0 26px {c}66;display:flex;align-items:center;justify-content:center;',
       f'<img src="assets/brand/{n}.svg" style="width:58%;height:58%;filter:invert(1) drop-shadow(0 0 6px {c});">', cls='ic3')
    for i, (n, x, y, c) in enumerate([('supabase', 6, 58, '#3ECF8E'), ('netlify', 82, 58, '#32E6E2'), ('googlegemini', 20, 66, '#8AB4F8')])],
])
# 2) words placed ONCE behind his head on a blue grid, camera zooms out a little so the word clears his head
GW = []
for k, (wd, t) in enumerate([('AROUND', 20.48), ('DIFFERENT', 29.16), ('PROBLEMS', 45.64), ('BETTER', 51.34)]):
    t0 = S(t) - LEAD; d = 1.55
    GW.append(comp(f'gw{k}', t0, d, [el(f'gw{k}-bg', 0, d, f'inset:0;{GRID_B}{VIG}', cls='bg'),
        el(f'gw{k}-w', 0.05, d - 0.05, f"left:-5%;width:110%;top:1%;text-align:center;font:400 {round(W*0.27)}px 'League Gothic';line-height:.85;color:{RED if wd in ('DIFFERENT','PROBLEMS','BETTER') else BLU};text-shadow:{glow(RED if wd in ('DIFFERENT','PROBLEMS','BETTER') else BLU)};", wd, cls='bw')]))

def tile(id_, t, d, logo, x, y, c):
    t0 = S(t) - LEAD
    return [el(id_, t0, d, f'left:{x}%;top:{y}%;width:15%;height:{15*W/H:.2f}%;border-radius:26px;background:rgba(15,15,20,.9);border:1px solid {c}88;box-shadow:0 0 30px {c}55;display:flex;align-items:center;justify-content:center;',
               f'<img src="assets/brand/{logo}.svg" style="width:56%;height:56%;filter:invert(1) drop-shadow(0 0 6px {c});">', cls='ic3')]
def apps(name, sub, c):
    return (f'<div style="display:flex;align-items:center;gap:14px;margin:8px 0;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.06)">'
            f'<div style="width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,{c},#1b1f2e);box-shadow:0 0 14px {c}66"></div>'
            f'<div><div style="font-weight:700">{name}</div><div style="opacity:.7;font-size:.8em">★★★★☆ · {sub}</div></div></div>')
def panel(id_, t, d, x, y, w, body, title=''):
    t0 = S(t) - LEAD; hd = f'<div style="font-weight:700;color:{YEL};margin-bottom:6px;text-transform:uppercase;letter-spacing:.06em">{title}</div>' if title else ''
    return el(id_, t0, d, f"left:{x}%;top:{y}%;width:{w}%;padding:16px 18px;border-radius:20px;background:rgba(12,13,20,.9);border:1px solid rgba(255,255,255,.18);box-shadow:0 20px 40px rgba(0,0,0,.5),0 0 30px rgba(77,168,255,.25);font:600 {round(W*0.026)}px 'Clash Display';color:{WH};text-align:left;", hd + body, cls='ic3')
# 3) 3D icons: only where a word asks for one, short (<= 1.6 s), arc in with depth, always leave
ICONS = comp('icons', 0, DUR, [
  el('ph', S(6.62) - LEAD, round(min(1.9, S(8.02) - LEAD - (S(6.62) - LEAD)), 2), f'left:62%;top:3%;width:33%;height:{33*W/H:.2f}%;border-radius:50%;overflow:hidden;box-shadow:0 0 0 5px {YEL},0 0 46px {YEL}88;',
     '<img src="assets/founder.jpg" style="width:100%;height:100%;object-fit:cover;">', cls='i3b'),
  el('lg', S(8.02) - LEAD, round(S(9.40) - 0.08 - (S(8.02) - LEAD), 2), f'left:5%;top:8%;width:22%;height:{22*W/H:.2f}%;', '<img src="assets/logo-mark.png" style="width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 0 16px rgba(255,216,77,.6));">', cls='i3b'),
  *tile('t-gem', 9.44 + LEAD + 0.06, 1.5, 'googlegemini', L + 2, 8, '#8AB4F8'), *tile('t-cl', 10.18 + LEAD, 1.1, 'claude', L + 18, 22, '#D97757'),
  *tile('t-gh', 11.58, 1.4, 'github', Rr + 4, 8, '#FFFFFF'), *tile('t-vc', 11.92, 1.1, 'vercel', Rr + 18, 22, '#FFFFFF'),
  ic('r3', 16.98, 1.2, 'red_question_mark', L, 8, 28, -1),
  ic('r4', 17.38, 1.0, 'direct_hit', Rr, 8, 30, 1),
  panel('p-same', 22.78, 1.6, L, 8, 30, apps('App', 'same', '#4DA8FF') + apps('App', 'same', '#4DA8FF')),
  panel('p-crit', 24.92, 1.3, L, 10, 30, ''.join(f'<div style="margin:6px 0">✓ {x}</div>' for x in ('price', 'features', 'design')), title='criteria'),
  panel('p-cat', 26.80, 1.5, Rr - 4, 8, 34, ''.join(f'<span style="display:inline-block;margin:5px;padding:6px 14px;border-radius:99px;background:rgba(77,168,255,.18);border:1px solid rgba(77,168,255,.5)">{x}</span>' for x in ('Productivity', 'AI', 'Finance', 'Health')), title='categories'),
  ic('r9', 30.46, 1.2, 'direct_hit', L, 8, 30, -1, 'the problem'),
  ic('r10', 32.96, 1.0, 'stopwatch', Rr, 10, 27, 1, 'for days'),
  ic('r11', 35.72, 1.2, 'stopwatch', L, 8, 28, -1, 'time'),
  ic('r12', 37.36, 1.2, 'money_bag', Rr, 8, 28, 1, 'money'),
  ic('r13', 39.04, 1.2, 'check_mark_button', L, 8, 28, -1, 'solving it?'),
  panel('p-prod', 43.16, 1.0, L, 10, 28, apps('Product', 'v1', '#FFD84D')),
  ic('r15', 44.06, 1.0, 'light_bulb', 72, 24, 24, 1, 'ideas'),
  ic('r16', 47.00, 1.3, 'magnifying_glass_tilted_left', L, 8, 29, -1, 'the market'),
  ic('r17', 50.24, 1.0, 'chart_increasing', Rr, 6, 30, 1)])
B = [INTRO, ICONS] + GW
OUT = comp('outro', S(53.4), DUR - S(53.4), [
  el('o-logo', 0.2, DUR - S(53.4) - 0.2, f'left:4%;top:4%;width:13%;height:{13*W/H:.2f}%;', '<img src="assets/logo-mark.png" style="width:100%;height:100%;object-fit:contain;">', cls='i3b'),
  el('o-url', 0.35, DUR - S(53.4) - 0.35, f"left:19%;top:6.5%;font:700 {round(W*0.05)}px 'Clash Display';color:{WH};text-shadow:{NEON};", f'fansachat<span style="color:{YEL}">.com</span>', cls='hd')])
hosts = []
for (id_, s, d), z, lane in [(x, 4 if x[0] == 'icons' else 2, 2) for x in B] + [(OUT, 4, 3), (CAPS, 5, 4)]:
    kind = 'captions' if id_ == 'caps' else 'graphics'
    hosts.append(f'<div id="{id_}" data-composition-id="{id_}" data-composition-src="compositions/{id_}.html" data-start="{s}" data-duration="{d}" '
                 f'data-track-index="{lane}" data-track-kind="{kind}" data-width="{W}" data-height="{H}" style="position:absolute;inset:0;z-index:{z};"></div>')
sfx = [dict(c, t=S(c['t'])) for c in json.load(open('sfx_cues2.json')) if not (CA <= c['t'] < CB)]; json.dump(sfx, open('sfx_cues3.json', 'w'))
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
const P = {{P_LIST}};
P.forEach(([t, s, d]) => tl.to('#camB, #camA', {{ scale: s, duration: d, ease: 'power2.inOut', transformOrigin: '50% 92%' }}, t));
window.__timelines["main"] = tl;
</script></body></html>"""
PL = [[0, 0.84, 0.01], [S(4.8) - 0.35, 1.0, 0.6]] + [[S(t) - LEAD, 0.86, 0.35] for t in (20.48, 29.16, 45.64, 51.34)] + [[S(t) - LEAD + 1.3, 1.0, 0.45] for t in (20.48, 29.16, 45.64, 51.34)] + [[S(17.38), 1.10, 0.35], [S(18.2), 1.0, 0.5]]
root = root.replace('{P_LIST}', json.dumps(sorted([[round(a, 2), b, c] for a, b, c in PL])))
root = root.replace("P.forEach(([t, s, d]) => tl.to('#camB, #camA', {{ scale: s, duration: d, ease: 'power2.inOut', transformOrigin: '50% 92%' }}, t));", '')
open('index.html', 'w', encoding='utf-8').write(root)
missing = [w for w, a, b in words if not any(w == x[0] for g in groups for x in g)]
print('ok', W, H, 'words', len(words), 'groups', len(groups), 'missing', missing)
