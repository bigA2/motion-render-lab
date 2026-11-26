#!/usr/bin/env node
// talk60 prep: words.json + edit.json (+ video duration) -> props.json (timeline, remapped words, dead ranges, keywords)
// usage: node prep.mjs --words words.json --edit edit.json --dur <sec> --video <staticFile name> --bg particles|vintage --out props.json
import fs from 'node:fs';
import path from 'node:path';
const a = Object.fromEntries(process.argv.slice(2).reduce((r, v, i, x) => (v.startsWith('--') ? [...r, [v.slice(2), x[i + 1]]] : r), []));
const words = JSON.parse(fs.readFileSync(a.words, 'utf8')).map((w) => ({ word: String(w.word).trim(), start: +w.start, end: +w.end })).filter((w) => w.word);
const edit = a.edit && fs.existsSync(a.edit) ? JSON.parse(fs.readFileSync(a.edit, 'utf8')) : {};
const SIL = 0.6, PAD = 0.15, TAIL = 0.3;
const segsE = edit.segments || [];
const cuts = segsE.filter((s) => s.type === 'cut');
const deadsSrc = segsE.filter((s) => s.type === 'dead');
const inCut = (t) => cuts.some((c) => t >= c.start && t < c.end);
// bloopers: drop words whose midpoint falls in a cut
const kept = words.filter((w) => !inCut((w.start + w.end) / 2));
const dur = +a.dur;
const removed = cuts.map((c) => [c.start, c.end]);
// silences > SIL between consecutive kept words (cut interior, keep PAD each side)
for (let i = 0; i < kept.length - 1; i++) {
  const g0 = kept[i].end, g1 = kept[i + 1].start;
  if (g1 - g0 > SIL) removed.push([g0 + PAD, g1 - PAD]);
}
removed.push([0, Math.max(0, kept[0].start - PAD)]);
removed.push([Math.min(dur, kept[kept.length - 1].end + TAIL), dur]);
// merge removed
removed.sort((x, y) => x[0] - y[0]);
const merged = [];
for (const r of removed) { if (r[1] <= r[0]) continue; const l = merged[merged.length - 1]; if (l && r[0] <= l[1]) l[1] = Math.max(l[1], r[1]); else merged.push([...r]); }
// keep = complement
const timeline = []; let cur = 0, out = 0;
const push = (s, e) => { if (e - s > 0.05) { timeline.push({ srcStart: s, srcEnd: e, outStart: out }); out += e - s; } };
for (const r of merged) { push(cur, r[0]); cur = Math.max(cur, r[1]); }
push(cur, dur);
const toOut = (t, side) => { // map source t to out time; if inside removed region snap to nearest kept edge
  for (const s of timeline) if (t >= s.srcStart && t <= s.srcEnd) return s.outStart + (t - s.srcStart);
  let best = null;
  for (const s of timeline) { if (side === 'start' && s.srcStart >= t) { best = s.outStart; break; } if (side === 'end' && s.srcEnd <= t) best = s.outStart + (s.srcEnd - s.srcStart); }
  return best;
};
const outWords = kept.map((w) => ({ word: w.word, start: toOut(w.start, 'start'), end: toOut(w.end, 'end'), srcStart: w.start })).filter((w) => w.start != null && w.end != null);
const deads = deadsSrc.map((d) => ({ start: toOut(d.start, 'start'), end: toOut(d.end, 'end'), note: d.note || '' })).filter((d) => d.start != null && d.end != null && d.end - d.start > 0.8);
// key words that become chips (talking piece: AI will not replace humans) + edit.json keywords
const LEX = ['ai', 'humans', 'human', 'people', 'replace', 'replaced', 'jobs', 'creativity', 'empathy', 'trust', 'judgment', 'taste', 'future', 'tools'];
const keywords = [...new Set([...LEX, ...(edit.keywords || [])])];
const nrm = (w) => w.toLowerCase().replace(/[^a-z0-9.]/g, '').replace(/\.+$/, '');
// SFX-on-action hints: pop on the chip frame (>= 1.5 s apart, same rule as Overlays), whoosh when a dead moment slides. Files are optional (audio.mjs skips absent ones).
const sfx = []; let lastChip = -9;
for (const w of outWords) if ((keywords.map(nrm).includes(nrm(w.word)) || ['gmail', 'slack'].includes(nrm(w.word))) && w.start - lastChip >= 1.5) { lastChip = w.start; sfx.push({ t: w.start, kind: 'pop', gain: 0.35 }); }
for (const d of deads) sfx.push({ t: d.start + Math.min(18, Math.round((d.end - d.start) * 30 * 0.2)) / 30, kind: 'whoosh', gain: 0.3 });
const props = {
  videoSrc: a.video, bg: a.bg || 'particles', totalSec: out, timeline, words: outWords, deads,
  payoff: { brokenWord: 'broken', fixedWord: 'fixed', seconds: 3.8, ...(edit.payoff || {}) },
  keywords, sfx,
  logos: ['gmail', 'slack'].filter((n) => fs.existsSync(path.resolve('public/logos/ap', n + '.png'))),
};
fs.mkdirSync(path.dirname(a.out), { recursive: true });
fs.writeFileSync(a.out, JSON.stringify(props, null, 1));
console.log(`sfx cues: ${sfx.length}`);
console.log(`prep: ${dur.toFixed(2)}s source -> ${out.toFixed(2)}s, ${timeline.length} segments, ${outWords.length} words, ${deads.length} dead`);
