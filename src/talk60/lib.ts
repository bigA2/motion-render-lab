import {Easing} from 'remotion';

export const FPS = 30;
// measured curves (fansachat-research PRESETS.json easing.*): see docs/talk60_presets_applied.md
export const easeInOut = Easing.bezier(0.33, 0, 0.67, 1);      // default: 45% of eased events, 62% of moves > 1 s
export const easeOut = Easing.bezier(0, 0, 0.58, 1);           // soft landings
export const easeOutStrong = Easing.bezier(0.05, 0.7, 0.1, 1); // SaaS-style landings
export const ease = easeInOut;

/** Only 1:1 and 4:5 exist (founder rule). Footage is square. */
export type Layout = {kind: '1x1' | '4x5'; box: {x: number; y: number; w: number; h: number}; capY: number; chipY: number; chipDx: number; bgAlways: boolean};
export const layoutFor = (w: number, h: number): Layout => {
  if (h > w * 1.1) { // 4:5, 1080x1350: 972 px video, bands 150 (top, chips) / 228 (bottom, captions)
    const s = Math.round(w * 0.9);
    return {kind: '4x5', box: {x: Math.round((w - s) / 2), y: 150, w: s, h: s}, capY: 150 + s + (h - 150 - s) / 2, chipY: 75, chipDx: w * 0.2, bgAlways: true};
  }
  return {kind: '1x1', box: {x: 0, y: 0, w, h}, capY: h * 0.86, chipY: h * 0.07, chipDx: w * 0.27, bgAlways: false};
};

/** camera breath: push-in 1.0 s to 1.10 (10%/s) then pull-out 0.37 s (~27%/s), re-triggered every >= 2.8 s at a beat start (re-hook every 2-4 s). */
export const breathTimes = (words: W[], deads: Dead[]): number[] => {
  const out: number[] = []; let last = -9;
  for (const b of groupBeats(words)) {
    const t = b[0].start;
    if (t - last >= 2.8 && !deads.some((d) => t > d.start - 1.5 && t < d.end)) { out.push(t); last = t; }
  }
  return out;
};
export const camScale = (f: number, times: number[]): number => {
  const t = f / FPS;
  let s = 1 + 0.01 * (1 - Math.cos((t / 8) * 2 * Math.PI)); // hold zoom: 1.00-1.02, <= ~1.5%/s
  for (const b of times) {
    const l = t - b;
    if (l < 0 || l > 1.37) continue;
    s += l < 1 ? 0.10 * easeInOut(l) : 0.10 * (1 - easeOut((l - 1) / 0.37));
  }
  return s;
};

export type W = {word: string; start: number; end: number};
export type Dead = {start: number; end: number; note?: string};

export const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9.]/g, '').replace(/\.+$/, '');

/** max 3-word beats; break on punctuation, long gaps, or ~22 chars. */
export const groupBeats = (words: W[]): W[][] => {
  const beats: W[][] = [];
  let cur: W[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    cur.push(w);
    const next = words[i + 1];
    const chars = cur.reduce((n, x) => n + x.word.length + 1, 0);
    const brk = !next || cur.length >= 3 || chars > 22 || /[.,!?;:]$/.test(w.word) || next.start - w.end > 0.35;
    if (brk) { beats.push(cur); cur = []; }
  }
  return beats;
};

/** frame at which a word becomes active (first frame whose time >= start) */
export const wordFrame = (sec: number) => Math.ceil(sec * FPS - 1e-6);

export type FrameState = {scale: number; tx: number; ty: number; rot: number; radius: number; bg: number; text: number};

/** Dead-moment choreography: zoom out 15% (easeInOut .33,0,.67,1) -> slide UP (easeOutStrong .05,.7,.1,1) -> kinetic text -> return. */
export const frameState = (f: number, deads: Dead[], w: number, h: number): FrameState => {
  const base: FrameState = {scale: 1, tx: 0, ty: 0, rot: 0, radius: 0, bg: 0, text: 0};
  for (const d of deads) {
    const a = Math.round(d.start * FPS), D = Math.round((d.end - d.start) * FPS);
    const l = f - a;
    if (l < 0 || l >= D) continue;
    const E = Math.min(18, Math.round(D * 0.2)), S = Math.min(22, Math.round(D * 0.15)), Z = Math.min(12, Math.round(D * 0.1));
    const R = S, H = D - E - S - R - Z;
    const up = h * 0.95;
    const slide = (q: number) => ({ty: -q * up, tx: Math.sin(q * Math.PI) * w * 0.14, rot: -5 * Math.sin(q * Math.PI * 0.5)});
    if (l < E) { const p = easeInOut(l / E); return {...base, scale: 1 - 0.15 * p, radius: 56 * p, bg: p}; }
    if (l < E + S) { const q = easeOutStrong((l - E) / S); return {...base, scale: 0.85, radius: 56, bg: 1, ...slide(q), text: q > 0.4 ? (q - 0.4) / 0.6 : 0}; }
    if (l < E + S + H) return {...base, scale: 0.85, radius: 56, bg: 1, ...slide(1), text: 1};
    if (l < E + S + H + R) { const q = 1 - easeInOut((l - E - S - H) / R); return {...base, scale: 0.85, radius: 56, bg: 1, ...slide(q), text: q > 0.4 ? (q - 0.4) / 0.6 : 0}; }
    const p = easeInOut((l - E - S - H - R) / Z);
    return {...base, scale: 0.85 + 0.15 * p, radius: 56 * (1 - p), bg: 1 - p};
  }
  return base;
};
