// ONE text scheduler (pure, node-runnable). At any frame exactly one caption group OR one special title is visible.
// @ts-ignore
import {E, M, TALK_SEC, WORDS} from './words.ts';
// @ts-ignore
import {CAL, LT_OUT_F, T, calEnd} from './layout.ts';
import type {W} from './words';

const F = (s: number) => Math.round(s * 30);
export const HOOK2_HOLD = E(35.2 + 0.325) + 0.25;
export type Special = {name: string; a: number; b: number};
/** windows in frames [a, b] inclusive in which a special title owns the text layer. Components gate on these exact numbers. */
export const SPECIALS: Special[] = [
  {name: 'hook', a: F(M.hook[0]) - 3, b: F(M.hook[1]) + 9},
  {name: 'idLT', a: F(T.ltIn) - 1, b: Math.max(F(T.ltOut) + LT_OUT_F + 1, F(T.barTag[1]) + 13)},
  {name: 'brand', a: F(M.brand[0]) + 9, b: F(M.brand[1])},
  {name: 'how', a: F(E(22.8)), b: F(M.howBack) + 4},
  {name: 'no', a: F(M.repeatNO[0]) + 4, b: F(M.repeatNO[1]) + 8},
  {name: 'hook2', a: F(M.hook2[0]), b: Math.round(HOOK2_HOLD * 30) + 13},
  {name: 'cal', a: CAL.c0, b: calEnd},
  {name: 'manual', a: Math.max(F(T.manual[0]) - 1, calEnd + 1), b: F(T.manual[1]) + 18},
  {name: 'automate', a: F(M.automate) - 2, b: F(TALK_SEC)},
];
export const spec = (name: string) => SPECIALS.find((s) => s.name === name)!;
export const inSpec = (name: string, f: number) => { const s = spec(name); return f >= s.a && f <= s.b; };

export type Group = {words: W[]; a: number; b: number};
export const FUNC = new Set(['a', 'an', 'the', 'to', 'is', 'it', 'we', 'you', 'i', "i'm", 'and', 'if', 'of', 'my', 'not', 'going', 'gonna', 'so', 'all', 'what', 'how', 'can', 'will', 'are', 'do', 'that', 'there', 'in', 'on', 'at', 'for', 'our', 'your', 'today', 'about', "let's"]);
export const isFunc = (t: string) => FUNC.has(t.toLowerCase().replace(/[^a-z']/g, ''));
const LEAD = 4; // entry starts 4 f before the spoken word
export const GROUPS: Group[] = (() => {
  const raw: W[][] = []; let cur: W[] = [];
  const len = (ws: W[]) => ws.map((w) => w.t).join(' ').length;
  // 1-3 words, <=20 chars, phrase-aware: function words attach to the next content word, a content word closes the group at punctuation/pause/2nd content word
  WORDS.forEach((w, i) => {
    const nxt = WORDS[i + 1];
    cur.push(w);
    const sentEnd = /[.?!]$/.test(w.t), boundary = sentEnd || /,$/.test(w.t) || (nxt && nxt.s - w.e > 0.25);
    const overflow = nxt && len([...cur, nxt]) > 20;
    const content = !isFunc(w.t);
    const nContent = cur.filter((x) => !isFunc(x.t)).length;
    const full = sentEnd || (content && (boundary || (nxt && isFunc(nxt.t)) || nContent >= 2)) || cur.length >= 3;
    const nextUs = nxt && /^us[.?!]?$/i.test(nxt.t) && cur.length < 4 && !sentEnd;
    if (!nxt || overflow || (!nextUs && (full || (boundary && nContent > 0)))) { raw.push(cur); cur = []; }
  });
  const g = raw.map((ws) => ({words: ws, a: F(E(ws[0].s)) - LEAD, b: 0}));
  g.forEach((x, i) => {
    const lastE = F(E(x.words[x.words.length - 1].e));
    const nx = g[i + 1];
    x.b = nx && nx.a - lastE < 15 ? nx.a : lastE + 9; // ends exactly when the next starts
    if (nx && x.b > nx.a) x.b = nx.a;
  });
  // clip against specials (a special owns the layer in its window)
  const out: Group[] = [];
  for (const x of g) {
    let {a, b} = x;
    for (const s of SPECIALS) {
      if (b <= s.a || a > s.b) continue;
      if (a >= s.a && b <= s.b + 1) { b = a; break; }
      if (a < s.a) b = s.a; else a = s.b + 1;
    }
    if (b - a >= 3) out.push({words: x.words, a, b});
  }
  return out;
})();
export const groupAt = (f: number) => GROUPS.find((g) => f >= g.a && f < g.b);
/** names of text layers visible at frame f (idLT = lower third + tagline bar, one family) */
export const layersAt = (f: number): string[] => {
  const o: string[] = [];
  const g = groupAt(f); if (g) o.push('caption');
  for (const s of SPECIALS) if (f >= s.a && f <= s.b) o.push(s.name);
  return o;
};
