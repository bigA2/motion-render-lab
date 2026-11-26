#!/usr/bin/env node
// talk60 audio: build cleaned audio from props.json timeline: per-segment 10 ms fades, 80 ms J-cut lead-in,
// then afftdn denoise + loudnorm -14 LUFS. usage: node audio.mjs --props props.json --video in.mp4 --out audio.m4a
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
const a = Object.fromEntries(process.argv.slice(2).reduce((r, v, i, x) => (v.startsWith('--') ? [...r, [v.slice(2), x[i + 1]]] : r), []));
const p = JSON.parse(fs.readFileSync(a.props, 'utf8'));
const J = 0.08, F = 0.01;
const parts = [];
p.timeline.forEach((s, i) => {
  const lead = i === 0 ? 0 : Math.min(J, s.srcStart);
  const st = s.srcStart - lead, len = s.srcEnd - st;
  const delay = Math.max(0, Math.round((s.outStart - lead) * 1000));
  parts.push(`[0:a]atrim=${st.toFixed(4)}:${s.srcEnd.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=${F},afade=t=out:st=${(len - F).toFixed(4)}:d=${F},adelay=${delay}|${delay}[a${i}]`);
});
const ins = p.timeline.map((_, i) => `[a${i}]`).join('');
const fc = `${parts.join(';')};${ins}amix=inputs=${p.timeline.length}:normalize=0:duration=longest,atrim=0:${p.totalSec.toFixed(4)},afftdn=nr=12:nf=-40,loudnorm=I=-14:TP=-1.5:LRA=11[out]`;
const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-i', a.video, '-filter_complex', fc, '-map', '[out]', '-c:a', 'aac', '-b:a', '192k', a.out], { stdio: 'inherit' });
process.exit(r.status ?? 1);
