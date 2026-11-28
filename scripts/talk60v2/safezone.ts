// node --experimental-strip-types scripts/talk60v2/safezone.ts   (exit 1 on any overlay/face intersection)
// @ts-ignore
import {OVERLAYS, checkSafeZone, faceRect, frameXf, CHEST} from '../../src/talk60v2/layout.ts';
const bad = checkSafeZone();
let worst = 1;
for (const r of ['1x1', '4x5'] as const) for (let f = 0; f < 1300; f++) { const x = faceRect(r, frameXf(f, r)); worst = Math.max(worst, x.y1); }
console.log(`overlays checked: ${OVERLAYS.length} x 2 ratios; caption chest band y ${CHEST.captionY.join('-')}`);
if (bad.length) { console.error('FACE INTERSECTIONS:\n' + bad.join('\n')); process.exit(1); }
console.log('safe-zone OK: no overlay intersects the face box');
