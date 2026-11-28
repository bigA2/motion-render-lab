// node --experimental-strip-types scripts/talk60v2/caption_audit.ts  -> exit 1 on any (a)/(b)/(c)/(d) finding; writes scripts/talk60v2/caption_groups.txt
import {writeFileSync} from 'node:fs';
// @ts-ignore
import {E, WORDS} from '../../src/talk60v2/words.ts';
// @ts-ignore
import {GROUPS, SPECIALS, coverOf} from '../../src/talk60v2/schedule.ts';
const wf = (w: any) => Math.round(E(w.s) * 30);
const bad: string[] = [];
const sp = (n: string) => SPECIALS.find((s: any) => s.name === n);
WORDS.forEach((w: any) => {
  const f = wf(w), c = coverOf(w), ins = GROUPS.filter((g: any) => g.words.includes(w));
  // (a) every word shown by some text layer around its time
  const shownBody = ins.some((g: any) => g.a <= f + 3 && g.b > f - 4), s: any = c && sp(c), shownSpec = !!s && s.a <= f + 8 && s.b >= f;
  if (!shownBody && !shownSpec) bad.push(`(a) MISSING f${f} "${w.t}"${c ? ' [special ' + c + ' ' + s.a + '-' + s.b + ']' : ''}`);
  // (b) two layers at once / repeats
  if (ins.length > 1) bad.push(`(b) in ${ins.length} groups f${f} "${w.t}"`);
  if (ins.length && c) bad.push(`(b) body + special(${c}) f${f} "${w.t}"`);
});
for (let i = 1; i < GROUPS.length; i++) {
  const A = GROUPS[i - 1].words, B = GROUPS[i].words;
  if (A[A.length - 1] === B[0] || A.map((w: any) => w.t).join() === B.map((w: any) => w.t).join()) bad.push(`(b) back-to-back repeat g${i}`);
}
// (c) group must start <= first word - 2 frames
for (const g of GROUPS) { const f = wf(g.words[0]); if (g.a > f - 2) bad.push(`(c) late group a=${g.a} first word f${f}: ${g.words.map((w: any) => w.t).join(' ')}`); }
const L = GROUPS.map((g: any) => g.words.map((w: any) => w.t).join(' ').length), N = GROUPS.map((g: any) => g.words.length);
if (Math.max(...L) > 22 || Math.max(...N) > 4) bad.push(`(d) limits exceeded: chars ${Math.max(...L)} words ${Math.max(...N)}`);
const list = GROUPS.map((g: any) => `${String(g.a).padStart(5)}-${String(g.b).padEnd(5)} ${g.words.map((w: any) => w.t).join(' ')}`);
writeFileSync(new URL('./caption_groups.txt', import.meta.url), list.join('\n') + '\n');
console.log(list.join('\n'));
console.log(`(d) groups ${GROUPS.length}; chars min ${Math.min(...L)} max ${Math.max(...L)}; words min ${Math.min(...N)} max ${Math.max(...N)}`);
console.log('specials: ' + SPECIALS.map((s: any) => `${s.name} ${s.a}-${s.b}`).join(', '));
if (bad.length) { console.log('FINDINGS:\n' + bad.join('\n')); process.exit(1); }
console.log('AUDIT OK: (a)(b)(c) empty');
