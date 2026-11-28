// node --experimental-strip-types scripts/talk60v2/plan.ts > plan.json  (segments + sfx cues for the ffmpeg mux)
// @ts-ignore (node strip-types needs the .ts extension)
import {SEGS, CUES, MUSIC, TALK_SEC, TOTAL_SEC} from '../../src/talk60v2/words.ts';
console.log(JSON.stringify({segments: SEGS, cues: CUES, music: MUSIC, talkSec: TALK_SEC, totalSec: TOTAL_SEC}));
