// Transcript (word @ source seconds). Pure data + helpers: no React, runnable with node --experimental-strip-types.
export type W = {t: string; s: number; e: number};
const RAW = `AI@1.2 is@1.8 not@2.0 going@2.3 to@2.6 replace@2.8 us.@3.1 So,@4.6 how@5.1 can@5.4 it@5.7 not@5.8 going@6.1 to@6.3 replace@6.4 us?@6.7 Let's@7.3 talk@7.5 about@7.6 it.@7.9 Hello@8.5 everyone,@8.7 I'm@9.1 Aminur@9.4 Rahman@9.7 Noor,@10.05 Bangladesh's@10.5 first@11.0 AI@11.2 Workflow@11.5 Automation@11.9 Tool,@12.5 solo@13.3 founder,@13.4 FansaChat.@14.8 So,@16.3 what@16.8 we@16.9 today@17.1 gonna@17.3 talk@17.4 about@17.6 that,@17.9 is@19.0 AI@19.2 really@19.9 going@20.5 to@20.7 replace@20.9 us?@21.2 And@22.6 if@22.8 not,@23.2 how@24.3 it@24.6 is@24.8 possible?@24.9 First@25.3 thing@26.1 we@26.4 gonna@26.8 focus@26.9 that,@27.3 is@28.4 it@28.4 going@28.5 to@28.6 replace@28.7 us?@28.9 What@29.9 my@30.2 answer@30.5 is,@30.6 is@31.2 absolutely@31.4 no.@31.8 AI@32.8 is@33.2 not@33.8 going@34.2 to@34.7 replace@34.9 us.@35.2 What@36.5 it@36.8 gonna@37.0 do?@37.2 That@37.9 it@37.9 will@38.3 make@38.5 all@38.9 the@39.5 virtual@39.7 steps,@40.2 all@40.9 the@41.2 steps@41.4 you@41.6 going@41.9 to@42.1 do@42.3 every@42.5 day,@42.8 every@43.4 day@43.7 morning@43.9 work,@44.1 every@44.6 Monday,@44.7 every@45.3 Friday,@45.3 every@45.8 single@46.0 day@46.3 you@46.5 are@46.6 doing@46.8 manual@47.1 task.@47.8 AI,@49.1 Automate@49.6 that.@50.4`;

const raw = RAW.split(/\s+/).map((x) => {const i = x.lastIndexOf('@'); return {t: x.slice(0, i), s: +x.slice(i + 1)};});
// word end estimate (no end times in transcript): speech length by chars, never past next start
export const WORDS: W[] = raw.map((w, i) => {
  const nxt = raw[i + 1]?.s ?? w.s + 1;
  const est = w.s + Math.min(0.9, 0.16 + 0.055 * w.t.length);
  return {...w, e: Math.min(est, nxt)};
});

export const MAX_GAP = 0.45; // pauses longer than this are cut
export const PAD = 0.12;
export const SRC_FPS = 30;
export const FOOTAGE_SEC = 51;
export const CTA_SEC = 3; // founder loop line cta.wav = 2.85 s

export type Seg = {s: number; e: number; at: number}; // source start/end, edit start
/** kept source spans: words joined unless gap > MAX_GAP; each span padded by PAD both sides */
export const SEGS: Seg[] = (() => {
  const spans: {s: number; e: number}[] = [];
  WORDS.forEach((w, i) => {
    const last = spans[spans.length - 1];
    if (last && w.s - last.e <= MAX_GAP) last.e = w.e;
    else spans.push({s: w.s, e: w.e});
  });
  let at = 0;
  const out: Seg[] = [];
  spans.forEach((sp, i) => {
    const s = Math.max(0, i === 0 ? sp.s - PAD : Math.max(sp.s - PAD, out[i - 1].e));
    const e = Math.min(FOOTAGE_SEC, sp.e + PAD);
    out.push({s, e, at});
    at += e - s;
  });
  return out;
})();
export const TALK_SEC = SEGS[SEGS.length - 1].at + (SEGS[SEGS.length - 1].e - SEGS[SEGS.length - 1].s);
export const TOTAL_SEC = TALK_SEC + CTA_SEC;

/** source seconds -> edit seconds. A cut gap collapses to one point so this works for starts and ends alike. */
export const E = (t: number): number => {
  for (let i = 0; i < SEGS.length; i++) {
    const g = SEGS[i];
    if (t < g.s) return i === 0 ? 0 : SEGS[i - 1].at + (SEGS[i - 1].e - SEGS[i - 1].s);
    if (t <= g.e) return g.at + (t - g.s);
  }
  return TALK_SEC;
};
export const frame = (sec: number, fps = 30) => Math.round(sec * fps);
/** edit time of the Nth occurrence helper: first word whose text starts with `t` at/after source `from` */
export const wordAt = (t: string, from = 0): W => WORDS.find((w) => w.s >= from && w.t.toLowerCase().startsWith(t.toLowerCase()))!;

// ---- caption styling ----
const KEY = new Set(['ai', 'replace', 'bangladesh\'s', 'first', 'workflow', 'automation', 'tool', 'fansachat', 'possible', 'absolutely', 'no', 'virtual', 'steps', 'monday', 'friday', 'manual', 'task', 'automate', 'founder', 'solo', 'day', 'talk']);
export const isKey = (t: string) => KEY.has(t.toLowerCase().replace(/[^a-z']/g, ''));

export type Phrase = {words: W[]; s: number; e: number}; // edit-time seconds in s/e, words keep source times
export const PHRASES: Phrase[] = (() => {
  const out: W[][] = [];
  let cur: W[] = [];
  WORDS.forEach((w, i) => {
    cur.push(w);
    const nxt = WORDS[i + 1];
    const brk = /[.,?!]$/.test(w.t) || cur.length >= 4 || !nxt;
    if (brk) {out.push(cur); cur = [];}
  });
  return out.map((ws, i) => {
    const s = E(ws[0].s);
    const nextS = out[i + 1] ? E(out[i + 1][0].s) : TALK_SEC;
    return {words: ws, s, e: Math.min(nextS, E(ws[ws.length - 1].e) + 0.3)};
  });
})();

/** moments in EDIT seconds (anchored on source times from the brief) */
export const M = {
  hook: [E(1.2), E(3.1)] as const,
  name: [E(8.5), E(10.4)] as const,
  ltOut: E(13.3),
  tagline: [E(10.5), E(12.5)] as const,
  brand: [E(14.4), E(14.8) + 0.9] as const,
  how: [E(22.6), E(26.0)] as const,
  howWords: [E(24.3), E(24.9)] as const,
  howBack: E(26.2),
  repeatNO: [E(31.2), E(31.8)] as const,
  hook2: [E(32.8), E(35.2)] as const,
  virtual: [E(39.7), E(40.9)] as const,
  monday: E(wordAt('Monday').s), friday: E(wordAt('Friday').s), manual: E(wordAt('manual').s),
  automate: E(wordAt('Automate').s),
};

// ---- SFX (Kenyset files in public/talk60v2/sfx/). EDIT the two guessed names (IMPACT, BASS) to the closest file in your sfx folder. ----
export const SFX = {
  glitch: 'glitch-fx-transitions-8-311809.mp3',
  whoosh: 'whoosh-velocity-383019.mp3',
  lower: 'simple-whoosh-02-433006.mp3',
  zoomBack: 'whoosh-end-384629.mp3',
  typing: 'keyboard-typing-fast-371229.mp3',
  IMPACT: 'mechanical-impact.mp3', // hook "mechanical" hit - EDIT. Missing file => synthesized fallback in mux
  BASS: 'bass-hit.mp3', // 'NO.' bass hit - EDIT. Missing file => synthesized fallback in mux
} as const;
export type Cue = {file: string; at: number; vol: number; dur?: number};
export const CUES: Cue[] = [
  {file: SFX.glitch, at: M.hook[0], vol: 0.5},
  {file: SFX.IMPACT, at: M.hook[0], vol: 0.55},
  {file: SFX.lower, at: M.name[0], vol: 0.4},
  {file: SFX.lower, at: M.ltOut - 0.1, vol: 0.3},
  {file: SFX.whoosh, at: M.brand[0], vol: 0.35},
  {file: SFX.whoosh, at: M.how[0], vol: 0.5},
  {file: SFX.zoomBack, at: M.howBack, vol: 0.5},
  {file: SFX.BASS, at: M.repeatNO[0], vol: 0.6},
  {file: SFX.typing, at: M.manual, vol: 0.12, dur: 1.6},
];
export const MUSIC = {file: '02_calm-minimal_once-more-with-you_loyalty-freak-music.mp3', dbUnderVoice: -22};
export const BRAND = {cyan: '#5fd4ff', violet: '#a78bfa'};
// gear/wrench taps (manual task): quiet mechanical click, reuses the typing sample, very short
CUES.push({file: SFX.typing, at: E(46.8) + 14 / 30, vol: 0.1, dur: 0.35}, {file: SFX.typing, at: E(46.8) + 30 / 30, vol: 0.1, dur: 0.35});
// calendar frame transition: whoosh out / zoom-back whoosh
CUES.push({file: SFX.whoosh, at: E(44.6) - 0.05, vol: 0.45}, {file: SFX.zoomBack, at: E(44.6) + (8 + 34) / 30, vol: 0.45});

// v3.3 transition + virtual-room SFX (names from public/talk60v2/sfx; missing file => synthesized fallback in mux)
CUES.push(
  {file: SFX.whoosh, at: E(8.5) - 0.12, vol: 0.55}, {file: SFX.IMPACT, at: E(8.5), vol: 0.5}, {file: SFX.glitch, at: E(8.5) - 0.07, vol: 0.4},
  {file: SFX.whoosh, at: E(22.6) - 0.3, vol: 0.45},
  {file: SFX.zoomBack, at: E(31.2) - 0.15, vol: 0.4},
  {file: SFX.glitch, at: E(39.3), vol: 0.5}, {file: SFX.glitch, at: E(42.4) - 0.33, vol: 0.4},
  {file: SFX.whoosh, at: E(43.2) - 0.6, vol: 0.4}, {file: SFX.zoomBack, at: E(43.2) + 1.9, vol: 0.4},
  {file: SFX.glitch, at: TALK_SEC - 0.07, vol: 0.45}, {file: SFX.whoosh, at: TALK_SEC - 0.1, vol: 0.45},
);
