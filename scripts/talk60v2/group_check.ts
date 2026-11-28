// node --experimental-strip-types scripts/talk60v2/group_check.ts  (prints min/max caption group length; exit 1 if a group is outside 10-20 chars)
// @ts-ignore
import {GROUPS} from '../../src/talk60v2/schedule.ts';
const txt = (g: any) => g.words.map((w: any) => w.t).join(' ');
const bad = GROUPS.filter((g: any) => (txt(g).length < 10 || txt(g).length > 20) && !(g.words.length === 1 && txt(g).length > 20));
const n = GROUPS.map((g: any) => txt(g).length);
console.log(`groups ${GROUPS.length}, min ${Math.min(...n)}, max ${Math.max(...n)}`);
GROUPS.forEach((g: any) => console.log(String(txt(g).length).padStart(2), txt(g)));
if (bad.length) { console.error('OUT OF RANGE:\n' + bad.map(txt).join('\n')); process.exit(1); }
