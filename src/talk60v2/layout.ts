// Pure geometry + timeline (no React, no remotion): shared by the composition and by scripts/talk60v2/safezone.ts (node).
// @ts-ignore (node strip-types needs the .ts extension)
import {E, M, TALK_SEC, WORDS} from './words.ts';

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

const cubicOut = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const inOut = (x: number) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const pr = (f: number, a: number, b: number, e: (x: number) => number = inOut) => e((f - a) / (b - a));

/* ---- camera punches ---- */
const punch = (t: number, a: number, b: number, back: number, peak: number, inDur = 0.3) => {
  if (t < a || t > b + back) return 1;
  if (t < b) return 1 + (peak - 1) * cubicOut(Math.min(1, (t - a) / inDur));
  return 1 + (peak - 1) * (1 - inOut((t - b) / back));
};
export const camScale = (t: number) => Math.max(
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
/** calendar camera (v3.3): ONE founder card at (0,0), calendar card at (+1.7W,0). 108 f = 3.6 s, starts 'every day morning work' so it ends as 'manual task' begins.
 *  zoom out to .35 [0,12] -> curved arc (quadratic bezier, control raised -.25W) to the calendar [8,40] with scale easing up to .6 -> hold (UI) -> arc back (control +.25W) [64,96] -> zoom in to full [86,108]. rotate 0 -> -3deg -> 0 on each arc. */
export const CAL = {c0: F(E(43.2)), len: 108, k: 0.35, dx: 1.7 * CW, dy: 0, ui: 30};
export const calEnd = CAL.c0 + CAL.len;
const cbz = (x: number) => { // cubic-bezier(.45,0,.2,1)
  x = Math.min(1, Math.max(0, x)); let t = x; const X1 = 0.45, X2 = 0.2, Y1 = 0, Y2 = 1;
  for (let i = 0; i < 10; i++) { const mt = 1 - t; const bx = 3 * mt * mt * t * X1 + 3 * mt * t * t * X2 + t * t * t; const dx = 3 * mt * mt * X1 + 6 * mt * t * (X2 - X1) + 3 * t * t * (1 - X2); if (Math.abs(dx) < 1e-6) break; t -= (bx - x) / dx; t = Math.min(1, Math.max(0, t)); }
  const mt = 1 - t; return 3 * mt * mt * t * Y1 + 3 * mt * t * t * Y2 + t * t * t;
};
const cp = (L: number, a: number, b: number) => cbz((L - a) / (b - a));
const lin = (L: number, a: number, b: number) => Math.min(1, Math.max(0, (L - a) / (b - a)));
const qb = (t: number, p0: number, c: number, p2: number) => (1 - t) * (1 - t) * p0 + 2 * (1 - t) * t * c + t * t * p2;
/** camera over the world: centre (cx, cy) in world px relative to the founder card centre, scale s, rotation (deg) */
export const calCam = (f: number) => {
  const L = f - CAL.c0, k = CAL.k;
  const s = 1 - (1 - k) * cp(L, 0, 12) + 0.25 * cp(L, 26, 40) - 0.25 * cp(L, 60, 70) + (1 - k) * cp(L, 86, 108);
  const t1 = cp(L, 8, 40), t2 = cp(L, 64, 96);
  const out = L < 52;
  const cx = out ? qb(t1, 0, CAL.dx / 2, CAL.dx) : qb(t2, CAL.dx, CAL.dx / 2, 0);
  const cy = out ? qb(t1, 0, -0.25 * CW, 0) : qb(t2, 0, 0.25 * CW, 0);
  const rot = -3 * (Math.sin(Math.PI * lin(L, 8, 40)) + Math.sin(Math.PI * lin(L, 64, 96)));
  return {s, cx, cy, rot};
};
/** 0 at normal framing .. 1 fully zoomed out: drives the white TV background + corner radius */
export const calK = (f: number) => (f >= CAL.c0 && f < calEnd ? Math.min(1, Math.max(0, (1 - calCam(f).s) / (1 - 0.6))) : 0);

export const howT = (f: number) => pr(f, F(M.how[0]), F(M.how[0]) + 14) - pr(f, F(M.howBack), F(M.howBack) + 10);
export const BRAND_ZOOM = 0.72, BRAND_DY = 0.09 * CW;
export const brandT = (f: number) => pr(f, F(M.brand[0]), F(M.brand[0]) + 12) - pr(f, F(M.brand[1]) + 2, F(M.brand[1]) + 12);

export type Xf = {s: number; tx: number; ty: number; cam: number; calendar: boolean};
/** transform of the framed video box at frame f (box transform origin = box centre). */
export const frameXf = (f: number, r: Ratio): Xf => {
  const intro = 1 - cubicOut(f / 15);
  const ht = howT(f), bt = brandT(f);
  let s = (1 - 0.32 * ht) * (1 - 0.28 * Math.max(0, bt)) * (1 - 0.1 * Math.max(0, intro));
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
  {name: 'capsule-manual', t0: T.manual[0], t1: T.manual[1] + 0.4, rect: (r) => vr(r, 0.03, 0.53, 0.31, 0.60)},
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
