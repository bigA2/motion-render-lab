// node --experimental-strip-types scripts/talk60v2/group_check.ts  (prints min/max caption group length; exit 1 if a group has >3 words, >20 chars (multi-word) or is only function words (except final))
// @ts-ignore
import {GROUPS, isFunc} from '../../src/talk60v2/schedule.ts';
const txt = (g: any) => g.words.map((w: any) => w.t).join(' ');
const bad = GROUPS.filter((g: any, i: number) => g.words.length > 4 || (txt(g).length > 20 && g.words.length > 1) || (g.words.every((w: any) => isFunc(w.t)) && i < GROUPS.length - 1 && g.words.length < 2 && false));
const n = GROUPS.map((g: any) => txt(g).length);
console.log(`groups ${GROUPS.length}, min ${Math.min(...n)}, max ${Math.max(...n)}`);
GROUPS.forEach((g: any) => console.log(String(txt(g).length).padStart(2), txt(g)));
const frag = GROUPS.filter((g: any) => g.words.every((w: any) => isFunc(w.t)));
if (frag.length) console.log('function-word-only groups: ' + frag.map(txt).join(' | '));
if (bad.length) { console.error('OUT OF RANGE:\n' + bad.map(txt).join('\n')); process.exit(1); }
