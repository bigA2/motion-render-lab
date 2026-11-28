// Pure geometry + timeline (no React, no remotion): shared by the composition and by scripts/talk60v2/safezone.ts (node).
// @ts-ignore (node strip-types needs the .ts extension)
import {E, M, TALK_SEC, WORDS, isKey} from './words.ts';

export type Ratio = '1x1' | '4x5';
export type Rect = {x0: number; y0: number; x1: number; y1: number};
export const CW = 1080;
export const chH = (r: Ratio) => (r === '1x1' ? 1080 : 1350);
export const boxTop = (r: Ratio) => (r === '4x5' ? 135 : 0);
/** video-area fractions (square 1:1 source box) -> canvas px. 4:5 maps into the framed video area. */
export const vr = (r: Ratio, x0: number, y0: number, x1: number, y1: number): Rect => ({x0: x0 * CW, y0: boxTop(r) + y0 * CW, x1: x1 * CW, y1: boxTop(r) + y1 * CW});

/* ---- face / neck in 1:1 source (fractions of the square, camera origin 50% / 38%) ---- */
export const FACE = {x0: 0.33, y0: 0.08, x1: 0.67, y1: 0.52};
export const NECK = {x0: 0.40, y0: 0.50, x1: 0.60, y1: 0.58};
export const CAM_ORIGIN = {x: 0.5, y: 0.38};
export const CHEST = {captionY: [0.60, 0.76] as const}; // caption baseline lands 66-74%

const CAL_C0 = Math.round(E(43.2) * 30) - 21;
const cubicOut = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const inOut = (x: number) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const pr = (f: number, a: number, b: number, e: (x: number) => number = inOut) => e((f - a) / (b - a));

/* ---- camera punches ---- */
const punch = (t: number, a: number, b: number, back: number, peak: number, inDur = 0.3) => {
  if (t < a || t > b + back) return 1;
  if (t < b) return 1 + (peak - 1) * cubicOut(Math.min(1, (t - a) / inDur));
  return 1 + (peak - 1) * (1 - inOut((t - b) / back));
};
/** emphasis punch-ins (accent keywords only, >=66 f apart, never in calendar move / virtual segment / other titled moments): 1.0 -> 1.15 in 4 f, hold 4 f, back in 6 f */
const PUNCH_SKIP: [number, number][] = [
  [M.hook[0] - 0.2, M.hook[1] + 1.5], [M.hook2[0] - 0.2, M.hook2[1] + 0.5], [M.how[0] - 0.2, M.howBack + 0.4], [M.brand[0] - 0.2, M.brand[1] + 0.4],
  [M.repeatNO[0] - 0.2, M.repeatNO[1] + 0.8], [E(39.3) - 0.3, E(42.4) + 0.3], [(CAL_C0 - 8) / 30, (CAL_C0 + 129 + 8) / 30], [M.automate - 0.2, 999], [E(9.1) - 0.2, E(13.9) + 0.6],
];
export const PUNCH_F: number[] = (() => {
  const out: number[] = [];
  for (const w of WORDS) {
    if (!isKey(w.t)) continue;
    const t = E(w.s); const f = Math.round(t * 30);
    if (PUNCH_SKIP.some(([a, b]) => t >= a && t <= b) || (out.length && f - out[out.length - 1] < 66)) continue;
    out.push(f);
  }
  return out;
})();
const punchIns = (t: number) => { let m = 1; for (const p of PUNCH_F) { const d = t * 30 - p; if (d < 0 || d >= 14) continue; m = Math.max(m, 1 + 0.15 * (d < 4 ? cubicOut(d / 4) : d < 8 ? 1 : 1 - inOut((d - 8) / 6))); } return m; };
export const camScale = (t: number) => Math.max(
  punchIns(t),
  punch(t, M.hook[0], M.hook[1], 1.3, 1.22, 9 / 30),
  punch(t, M.repeatNO[0], M.repeatNO[1], 0.35, 1.15, 0.25),
  punch(t, M.virtual[0], M.virtual[1], 0.3, 1.08, 0.25),
);

/* ---- moments (edit time) ---- */
export const T = {
  ltIn: E(9.1),                       // on "I'm"
  ltOut: E(13.9),                     // after "founder,"
  barTag: [E(10.5), E(12.94) + 0.25] as const, // last word 'Tool,' (est. end 12.94) + .25 s
  calIn: E(44.6),                     // 'every Monday'
  manual: [E(46.8), E(47.8)] as const,
};
export const LT_IN_F = 14, LT_OUT_F = 12;
const F = (s: number) => Math.round(s * 30);
/** calendar camera (v3.4): ONE founder card at (0,0), calendar card at (+2.2W,0), only one card visible at any moment.
 *  out: S-curved cubic bezier, 66 f (2.2 s) easeInOutCubic, scale dips 1 -> .6 -> 1; founder card gone by 40% of the move, calendar appears after 55%. hold. back: same path reversed [78,129], calendar gone by 40%, founder in after 55%.
 *  window starts 21 f before the old one (the virtual-room matte ends 24 f earlier); ui = calendar UI start (taps stay on 'every Monday / Friday'). */
export const CAL = {c0: CAL_C0, len: 129, dx: 2.2 * CW, ui: 44, outEnd: 66, backStart: 78};
export const calEnd = CAL.c0 + CAL.len;
const lin = (L: number, a: number, b: number) => Math.min(1, Math.max(0, (L - a) / (b - a)));
const bez = (t: number, p0: number, p1: number, p2: number, p3: number) => { const m = 1 - t; return m * m * m * p0 + 3 * m * m * t * p1 + 3 * m * t * t * p2 + t * t * t * p3; };
const calRaw = (L: number) => {
  const back = L >= 72;
  const t = back ? inOut(lin(L, CAL.backStart, CAL.len)) : inOut(lin(L, 0, CAL.outEnd));
  const u = back ? 1 - t : t, env = Math.sin(Math.PI * t);
  const cx = bez(u, 0, 0.3 * CAL.dx, 0.7 * CAL.dx, CAL.dx), cy = bez(u, 0, -0.55 * CW, 0.55 * CW, 0);
  const oF = back ? lin(t, 0.55, 0.8) : 1 - lin(t, 0, 0.4), oC = back ? 1 - lin(t, 0, 0.4) : lin(t, 0.55, 0.8);
  return {s: 1 - 0.4 * env, cx, cy, rot: -3 * env, oF, oC};
};
/** camera over the world: centre (cx, cy) in world px relative to the founder card centre, scale s, rotation (deg); oF/oC = card opacities; vx/vy = screen speed (px/f) for the directional blur */
export const calCam = (f: number) => {
  const L = f - CAL.c0, c = calRaw(L), p = calRaw(L - 1);
  return {...c, vx: c.cx * c.s - p.cx * p.s, vy: c.cy * c.s - p.cy * p.s};
};
/** 0 at normal framing .. 1 fully zoomed out: drives the white TV background + corner radius */
export const calK = (f: number) => (f >= CAL.c0 && f < calEnd ? Math.min(1, Math.max(0, (1 - calCam(f).s) / 0.4)) : 0);

export const howT = (f: number) => pr(f, F(M.how[0]), F(M.how[0]) + 14) - pr(f, F(M.howBack), F(M.howBack) + 10);
export const BRAND_ZOOM = 0.72, BRAND_DY = 0.09 * CW;
export const brandT = (f: number) => pr(f, F(M.brand[0]), F(M.brand[0]) + 12) - pr(f, F(M.brand[1]) + 2, F(M.brand[1]) + 12);

export type Xf = {s: number; tx: number; ty: number; cam: number; calendar: boolean};
/** transform of the framed video box at frame f (box transform origin = box centre). */
export const frameXf = (f: number, r: Ratio): Xf => {
  const ht = howT(f), bt = brandT(f);
  let s = (1 - 0.32 * ht) * (1 - 0.28 * Math.max(0, bt));
  let tx = 0, ty = bt * BRAND_DY, calendar = false;
  if (f >= CAL.c0 && f < calEnd) { calendar = true; s = 1; tx = 0; ty = 0; }
  void r;
  return {s, tx, ty, cam: camScale(f / 30), calendar};
};

/** map a box-space point (canvas px, inside the unscaled box) through camera + box transform */
export const mapPt = (r: Ratio, x: number, y: number, xf: Xf) => {
  const ox = CAM_ORIGIN.x * CW, oy = boxTop(r) + CAM_ORIGIN.y * CW;
  const cx = ox + (x - ox) * xf.cam, cy = oy + (y - oy) * xf.cam;
  const bx = CW / 2, by = boxTop(r) + CW / 2;
  return {x: bx + (cx - bx) * xf.s + xf.tx, y: by + (cy - by) * xf.s + xf.ty};
};
const SHAKE_PAD = 12;
const regionRect = (r: Ratio, g: Rect, xf: Xf): Rect => {
  const a = mapPt(r, g.x0, g.y0, xf), b = mapPt(r, g.x1, g.y1, xf);
  return {x0: a.x - SHAKE_PAD, y0: a.y, x1: b.x + SHAKE_PAD, y1: b.y};
};
export const faceRect = (r: Ratio, xf: Xf) => regionRect(r, vr(r, FACE.x0, FACE.y0, FACE.x1, FACE.y1), xf);
export const neckRect = (r: Ratio, xf: Xf) => regionRect(r, vr(r, NECK.x0, NECK.y0, NECK.x1, NECK.y1), xf);
export const hit = (a: Rect, b: Rect) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

/**
 * safeZone(): the keep-out rectangle (face box, current camera + frame transform) in canvas px.
 * Everything drawn over the footage must keep out of it.
 */
export const safeZone = (r: Ratio, f: number): Rect => faceRect(r, frameXf(f, r));

/* ---- overlay registry: every element drawn over the talking head, with the time window it is on screen ---- */
export type Overlay = {name: string; t0: number; t1: number; rect: (r: Ratio) => Rect; skip?: (t: number) => boolean};
const brandTop = (r: Ratio) => {
  const xf = frameXf(F(M.brand[0]) + 12, r); // full zoom-out
  return boxTop(r) + CW / 2 + (-CW / 2) * xf.s + xf.ty; // top edge of the shrunk frame
};
/** windows in which the regular captions are hidden (a bigger graphic owns the screen) */
export const HIDE: [number, number][] = [
  [M.hook[0] - 0.05, M.hook[1] + 0.2], [T.ltIn - 0.05, T.ltOut + 0.45], [M.brand[0] - 0.05, M.brand[1] + 0.5],
  [M.how[0] - 0.05, M.howBack + 0.1], [M.repeatNO[0] - 0.05, M.repeatNO[1] + 0.3], [M.hook2[0] - 0.05, M.hook2[1] + 0.1],
  [CAL.c0 / 30 - 0.05, calEnd / 30 + 0.05], [T.manual[0] - 0.05, T.manual[1] + 0.35], [M.automate - 0.05, 999],
];
export const LOCKUP_H = 150;
export const brandLockupRect = (r: Ratio): Rect => { const top = brandTop(r); const cy = top / 2; return {x0: 270, y0: cy - LOCKUP_H / 2, x1: 810, y1: cy + LOCKUP_H / 2}; };
export const OVERLAYS: Overlay[] = [
  {name: 'hook', t0: M.hook[0], t1: M.hook[1] + 0.2, rect: (r) => vr(r, 0.04, 0.62, 0.96, 0.80)},
  {name: 'lowerThird', t0: T.ltIn, t1: T.ltOut + LT_OUT_F / 30, rect: (r) => vr(r, 0.06, 0.60, 0.74, 0.705)},
  {name: 'bar-tagline', t0: T.barTag[0], t1: T.barTag[1] + 0.4, rect: (r) => vr(r, 0.05, 0.74, 0.95, 0.88)},
  {name: 'brand-lockup', t0: M.brand[0] + 10 / 30, t1: M.brand[1], rect: brandLockupRect},
  {name: 'how-title', t0: M.how[0] + 0.5, t1: M.howBack, rect: (r) => ({x0: 100, y0: 0, x1: 980, y1: boxTop(r) + 0.16 * CW})},
  {name: 'NO', t0: M.repeatNO[0], t1: M.repeatNO[1] + 0.3, rect: (r) => vr(r, 0.1, 0.625, 0.9, 0.875)},
  {name: 'bar-hook2', t0: M.hook2[0], t1: M.hook2[1] + 0.4, rect: (r) => vr(r, 0.03, 0.60, 0.97, 0.72)},
  {name: 'gear', t0: T.manual[0], t1: T.manual[1] + 0.4, rect: (r) => vr(r, 0.72, 0.42, 0.95, 0.64)},
  {name: 'caption-manual', t0: T.manual[0], t1: T.manual[1] + 0.3, rect: (r) => vr(r, 0.05, CHEST.captionY[0], 0.95, CHEST.captionY[1])},
  {name: 'caption', t0: 0, t1: TALK_SEC, rect: (r) => vr(r, 0.05, CHEST.captionY[0], 0.95, CHEST.captionY[1]), skip: (t) => HIDE.some(([a, b]) => t >= a && t <= b)},
  {name: 'automate', t0: M.automate, t1: TALK_SEC, rect: (r) => vr(r, 0.1, 0.60, 0.9, 0.88)},
];

/** frames in which no overlay may touch the face; returns violations */
export const checkSafeZone = () => {
  const bad: string[] = [];
  for (const r of ['1x1', '4x5'] as Ratio[]) {
    for (const o of OVERLAYS) {
      for (let f = F(o.t0); f <= F(o.t1); f++) {
        const xf = frameXf(f, r);
        if (xf.calendar || o.skip?.(f / 30)) continue; // calendar UI replaces the frame
        if (hit(o.rect(r), faceRect(r, xf))) { bad.push(`${r} ${o.name} f${f}`); break; }
      }
    }
  }
  void WORDS;
  return bad;
};
