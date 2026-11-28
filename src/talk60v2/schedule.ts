// ONE text scheduler (pure, node-runnable). At any frame exactly one caption group OR one special title is visible.
// @ts-ignore
import {E, M, TALK_SEC, WORDS} from './words.ts';
// @ts-ignore
import {LT_OUT_F, T} from './layout.ts';
import type {W} from './words';

const F = (s: number) => Math.round(s * 30);
export const HOW_END = F(E(25.3)) - 5; // 'First thing' captions start right after the HOW title
export const HOOK2_HOLD = (F(E(35.2)) + 6) / 30; // hold ends 6 f after 'us.'; out anim 6 f
export type Special = {name: string; a: number; b: number};
/** windows in frames [a, b] inclusive in which a special title owns the text layer. Components gate on these exact numbers. */
export const SPECIALS: Special[] = [
  {name: 'hook', a: F(M.hook[0]) - 3, b: F(M.hook[1]) + 9},
  {name: 'idLT', a: F(T.ltIn) - 1, b: Math.max(F(T.ltOut) + LT_OUT_F + 1, F(T.barTag[1]) + 13)},
  {name: 'brand', a: F(M.brand[0]) + 9, b: F(M.brand[1]) - 4},
  {name: 'how', a: F(E(22.6)), b: HOW_END},
  {name: 'no', a: F(E(31.8)) - 4, b: F(M.repeatNO[1]) + 8},
  {name: 'hook2', a: F(M.hook2[0]), b: Math.round(HOOK2_HOLD * 30) + 6},
  {name: 'manual', a: F(E(47.1)) - 4, b: F(T.manual[1]) + 12},
  {name: 'automate', a: F(M.automate) - 2, b: F(TALK_SEC)},
];
export const spec = (name: string) => SPECIALS.find((s) => s.name === name)!;
export const inSpec = (name: string, f: number) => { const s = spec(name); return f >= s.a && f <= s.b; };
/** spoken words (by source start s) whose text a special title already shows: body captions must NOT repeat them */
export const COVER: Record<string, (s: number) => boolean> = {
  hook: (s) => s >= 1.2 && s <= 3.1, idLT: (s) => s >= 9.0 && s <= 14.9, how: (s) => s >= 22.6 && s <= 25.0, no: (s) => s >= 31.7 && s <= 31.9,
  hook2: (s) => s >= 32.8 && s <= 35.2, manual: (s) => s >= 47.1 && s <= 47.8, automate: (s) => s >= 49.5,
};
export const coverOf = (w: W) => Object.keys(COVER).find((k) => COVER[k](w.s));

export type Group = {words: W[]; a: number; b: number};
export const FUNC = new Set(['a', 'an', 'the', 'to', 'is', 'it', 'we', 'you', 'i', "i'm", 'and', 'if', 'of', 'my', 'not', 'going', 'gonna', 'so', 'all', 'what', 'how', 'can', 'will', 'are', 'do', 'that', 'there', 'in', 'on', 'at', 'for', 'our', 'your', 'today', 'about', "let's", 'us']);
export const isFunc = (t: string) => FUNC.has(t.toLowerCase().replace(/[^a-z']/g, ''));
const LEAD = 4; // whole group enters 8 f, starting 4 f before its first word
const len = (ws: W[]) => ws.map((w) => w.t).join(' ').length;
export const GROUPS: Group[] = (() => {
  // 1) clauses of UNCOVERED words, split at sentence/comma/long pause/covered gaps
  const clauses: W[][] = []; let cl: W[] = [];
  WORDS.forEach((w, i) => {
    if (coverOf(w)) { if (cl.length) clauses.push(cl); cl = []; return; }
    cl.push(w);
    const nxt = WORDS[i + 1];
    if (/[.,?!]$/.test(w.t) || (nxt && nxt.s - w.e > 0.45)) { clauses.push(cl); cl = []; }
  });
  if (cl.length) clauses.push(cl);
  // 2) split clauses into 1-4 word, <=22 char phrases: close after a content word when the next is a function word or 3 words reached
  const raw: W[][] = [];
  for (const c of clauses) {
    let cur: W[] = [];
    c.forEach((w, i) => {
      cur.push(w); const nxt = c[i + 1];
      const nContent = cur.filter((x) => !isFunc(x.t)).length;
      const must = !nxt || len([...cur, nxt]) > 22 || cur.length >= 4;
      if (must || (!isFunc(w.t) && (cur.length >= 3 || (nContent >= 1 && isFunc(nxt.t) && cur.length >= 2)))) { raw.push(cur); cur = []; }
    });
  }
  // 3) merge fragments (function-word-only or lone short word) into a neighbour of the same clause when it fits
  const sameClause = (a: W[], b: W[]) => !/[.,?!]$/.test(a[a.length - 1].t) && WORDS.indexOf(b[0]) === WORDS.indexOf(a[a.length - 1]) + 1 && b[0].s - a[a.length - 1].e <= 0.45;
  for (let k = 0; k < raw.length; k++) {
    const g = raw[k], frag = g.every((w) => isFunc(w.t)) || (g.length === 1 && len(g) < 4);
    if (!frag) continue;
    const n = raw[k + 1], p = raw[k - 1];
    if (n && sameClause(g, n) && len([...g, ...n]) <= 22 && g.length + n.length <= 4) { n.unshift(...g); raw.splice(k, 1); k--; }
    else if (p && sameClause(p, g) && len([...p, ...g]) <= 22 && p.length + g.length <= 4) { p.push(...g); raw.splice(k, 1); k--; }
  }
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
