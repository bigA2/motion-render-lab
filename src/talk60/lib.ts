import {Easing} from 'remotion';

export const FPS = 30;
export const ease = Easing.bezier(0.22, 1, 0.36, 1);

export type W = {word: string; start: number; end: number};
export type Dead = {start: number; end: number; note?: string};

export const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9.]/g, '').replace(/\.+$/, '');

/** 2-4 word beats; break on punctuation, long gaps, or ~22 chars. */
export const groupBeats = (words: W[]): W[][] => {
  const beats: W[][] = [];
  let cur: W[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    cur.push(w);
    const next = words[i + 1];
    const chars = cur.reduce((n, x) => n + x.word.length + 1, 0);
    const brk = !next || cur.length >= 4 || chars > 22 || /[.,!?;:]$/.test(w.word) || next.start - w.end > 0.35;
    if (brk) { beats.push(cur); cur = []; }
  }
  return beats;
};

/** frame at which a word becomes active (first frame whose time >= start) */
export const wordFrame = (sec: number) => Math.ceil(sec * FPS - 1e-6);

export type FrameState = {scale: number; tx: number; ty: number; rot: number; radius: number; bg: number; text: number};

/** Dead-moment choreography: zoom out 15% (ease-out cubic-bezier .22,1,.36,1) -> slide UP on a curve -> kinetic text -> return. */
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
    if (l < E) { const p = ease(l / E); return {...base, scale: 1 - 0.15 * p, radius: 56 * p, bg: p}; }
    if (l < E + S) { const q = ease((l - E) / S); return {...base, scale: 0.85, radius: 56, bg: 1, ...slide(q), text: q > 0.4 ? (q - 0.4) / 0.6 : 0}; }
    if (l < E + S + H) return {...base, scale: 0.85, radius: 56, bg: 1, ...slide(1), text: 1};
    if (l < E + S + H + R) { const q = 1 - ease((l - E - S - H) / R); return {...base, scale: 0.85, radius: 56, bg: 1, ...slide(q), text: q > 0.4 ? (q - 0.4) / 0.6 : 0}; }
    const p = ease((l - E - S - H - R) / Z);
    return {...base, scale: 0.85 + 0.15 * p, radius: 56 * (1 - p), bg: 1 - p};
  }
  return base;
};
