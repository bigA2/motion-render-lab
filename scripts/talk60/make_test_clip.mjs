#!/usr/bin/env node
// Synthetic CC0 "talking head" test clip (generated here with ffmpeg, no third-party footage):
// a cartoon head (square 1080x1080 like the real footage) whose mouth opens only inside word windows, a hand sweeping over the head in "dead" windows,
// and a tone burst per word as audio. usage: node make_test_clip.mjs words.json edit.json out.mp4 [dur]
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
const [wf, ef, out, durS] = process.argv.slice(2); const dur = +(durS || 14);
const words = JSON.parse(fs.readFileSync(wf, 'utf8')); const edit = JSON.parse(fs.readFileSync(ef, 'utf8'));
const win = words.map((w) => `between(T,${w.start},${w.end})`).join('+') || '0';
const dead = (edit.segments || []).filter((s) => s.type === 'dead').map((s) => `between(T,${s.start},${s.end})`).join('+') || '0';
const X2 = (e) => e.replace(/\bX\b/g, '(2*X)').replace(/\bY\b/g, '(2*Y)');
const speak = `(${win})`;
const mo = `(4+24*abs(sin(T*11))*${speak})`;
const head = `lt(hypot(X-640,Y-300),170)`;
const mouth = `lt(hypot((X-640)/55,(Y-(380))/(2+${mo}/2)),1)`;
const eye = `lt(hypot(X-585,Y-270),14)+lt(hypot(X-695,Y-270),14)`;
const hand = `(${dead})*lt(hypot(X-(640+190*sin(T*5)),Y-(150+40*cos(T*7))),70)`;
const body = `gt(Y,470)*lt(abs(X-640),260+(Y-470)*0.6)`;
const lum = `if(${hand},170,if(${eye}+${mouth},35,if(${head},215,if(${body},95,60+Y/18))))`;
const cb = `if(${hand},120,if(${head},118,if(${body},170,150)))`;
const cr = `if(${hand},150,if(${head},146,if(${body},110,115)))`;
const tone = words.map((w) => `between(t,${w.start},${w.end})`).join('+') || '0';
const aud = `aevalsrc='0.35*sin(2*PI*(150+60*sin(2*PI*3*t))*t)*(${tone})*(0.6+0.4*sin(2*PI*5*t))+0.002*random(0)':s=48000:d=${dur}`;
const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', `color=c=black:s=640x360:r=30:d=${dur},format=yuv444p,geq=lum='${X2(lum)}':cb='${X2(cb)}':cr='${X2(cr)}',scale=1280:720:flags=bicubic,crop=720:720:280:0,scale=1080:1080,format=yuv420p`, '-f', 'lavfi', '-i', aud, '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', out], {stdio: 'inherit'});
process.exit(r.status ?? 1);
