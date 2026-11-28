// node --experimental-strip-types scripts/talk60v2/overlap_check.ts  (exit 1 if two text layers are visible at any frame)
// @ts-ignore
import {GROUPS, SPECIALS, layersAt} from '../../src/talk60v2/schedule.ts';
// @ts-ignore
import {TALK_SEC} from '../../src/talk60v2/words.ts';
const bad: string[] = [];
for (let f = 0; f < Math.round(TALK_SEC * 30); f++) {
  const l = layersAt(f);
  if (l.length > 1) bad.push(`f${f} (${(f / 30).toFixed(2)}s): ${l.join(' + ')}`);
}
for (let i = 1; i < GROUPS.length; i++) if (GROUPS[i].a < GROUPS[i - 1].b) bad.push(`group overlap ${i}`);
for (const g of GROUPS) { const n = g.words.map((w: any) => w.t).join(' ').length; if (n > 21) bad.push(`group too long: ${n} ${g.words.map((w: any) => w.t).join(' ')}`); }
console.log(`groups: ${GROUPS.length}, specials: ${SPECIALS.length}, frames: ${Math.round(TALK_SEC * 30)}`);
if (bad.length) { console.error('OVERLAPS:\n' + bad.slice(0, 40).join('\n')); process.exit(1); }
console.log('overlap_check OK: exactly <=1 text layer at every frame');
