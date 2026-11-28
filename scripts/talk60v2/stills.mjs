// node scripts/talk60v2/stills.mjs outdir frame[,frame...]  (placeholder media ok; renders both ratios)
import {bundle} from '@remotion/bundler'; import {renderStill, selectComposition} from '@remotion/renderer';
const [out, fl] = process.argv.slice(2); const frames = fl.split(',').map(Number);
const url = await bundle({entryPoint: 'src/talk60v2/index.ts', publicDir: 'public'});
for (const r of ['1x1', '4x5']) {
  const comp = await selectComposition({serveUrl: url, id: `Talk60v2-${r}`, inputProps: {ratio: r, preview: false}, browserExecutable: '/opt/pw-browsers/chromium'});
  for (const f of frames) await renderStill({composition: comp, serveUrl: url, frame: f, output: `${out}/${r}_f${f}.png`, inputProps: {ratio: r, preview: false}, browserExecutable: '/opt/pw-browsers/chromium', chromiumOptions: {gl: 'swangle'}});
}
console.log('done');
