import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Easing, Img, OffthreadVideo, delayRender, continueRender, staticFile} from 'remotion';
import {prog} from './util';
import {E, SEGS} from '../words';

const D = 'talk60v2/';
const cOut = Easing.out(Easing.cubic);
export type TKind = 'zoom' | 'whip' | 'glitch' | 'leak';
export type TEv = {kind: TKind; at: number; len: number; dir?: 1 | -1; flash?: number};

/** state of the stage-level transitions at frame f (applied to the whole video stage) */
export const stageFx = (f: number, evs: TEv[]) => {
  let scale = 1, blurX = 0, tx = 0, rgb = 0;
  for (const e of evs) {
    const p = (f - e.at) / e.len; if (p < 0 || p > 1) continue;
    if (e.kind === 'zoom') { const q = 1 - cOut(p); scale *= 1 + 0.25 * q; blurX = Math.max(blurX, 20 * q); }
    if (e.kind === 'whip') { const env = Math.sin(Math.PI * p); blurX = Math.max(blurX, 46 * env); tx += (e.dir ?? 1) * 260 * (p < 0.5 ? env * env : -env * env * 0.4); }
    if (e.kind === 'glitch') rgb = Math.max(rgb, f - e.at < 2 ? 1 : 0);
  }
  return {scale, blurX, tx, rgb};
};
/** overlays that sit above the stage: white flash + procedural warm light leak */
export const TransOverlay: React.FC<{f: number; evs: TEv[]}> = ({f, evs}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {evs.map((e, i) => {
      const p = (f - e.at) / e.len;
      if (e.kind === 'leak' && p >= 0 && p <= 1) { const k = Math.sin(Math.PI * p); return <AbsoluteFill key={i} style={{mixBlendMode: 'screen', opacity: Math.min(1, k * 1.1), background: `radial-gradient(ellipse at ${25 + p * 55}% 55%, #fff3d0 0%, #ff9a3c 32%, #c2301a 62%, transparent 88%)`}} />; }
      const fl = e.flash ?? 0;
      if (fl && f >= e.at && f < e.at + fl) return <AbsoluteFill key={i} style={{background: '#fff', opacity: 1 - (f - e.at) / fl * 0.4}} />;
      return null;
    })}
  </AbsoluteFill>
);

export const VR = {from: 39.3, to: 42.4};
const srcOf = (te: number) => { const g = [...SEGS].reverse().find((x) => te >= x.at) ?? SEGS[0]; return g.s + (te - g.at); };
export const VR_A = () => Math.round(E(VR.from) * 30), VR_B = () => Math.round(E(VR.to) * 30);
/** background replacement: founder + chair matte (rembg PNG sequence, frame-synced to the footage) over the blue tunnel loop. Missing matte => renders nothing. */
export const VirtualRoom: React.FC<{f: number}> = ({f}) => {
  const [n, setN] = useState(0);
  useEffect(() => {
    const h = delayRender('matte manifest');
    fetch(staticFile(D + 'matte/manifest.json')).then((r) => (r.ok ? r.json() : null)).then((j) => {setN(j?.n ?? 0); continueRender(h);}).catch(() => continueRender(h));
  }, []);
  const a = VR_A(), b = VR_B();
  if (!n || f < a || f > b) return null;
  const wi = prog(f, a, a + 10, Easing.inOut(Easing.cubic)), wo = prog(f, b - 10, b, Easing.inOut(Easing.cubic));
  const open = wi * (1 - wo); // 0..1: how much of the virtual room is shown
  const idx = Math.min(n, Math.max(1, Math.round((srcOf(f / 30) - VR.from) * 30) + 1));
  const z = 1 + 0.08 * prog(f, a, b, (x) => x);
  // luma/scan wipe: the room occupies x >= X%; enters from the right edge, leaves back to it
  const X = (1 - wi) * 100 + wo * 100, line = X;
  return (
    <AbsoluteFill style={{clipPath: `inset(0 0 0 ${X}%)`}}>
      <AbsoluteFill style={{overflow: 'hidden', background: '#031024'}}>
        <OffthreadVideo src={staticFile(D + 'refs/vr_19583.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(10,26,58,0) 38%, rgba(10,26,58,.75) 100%)'}} />
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id="matteEdge" x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB"><feMorphology in="SourceAlpha" operator="erode" radius="2" result="er" /><feGaussianBlur in="er" stdDeviation="1.5" result="bl" /><feComposite in="SourceGraphic" in2="bl" operator="in" /></filter></svg>
      <Img src={staticFile(D + `matte/${String(idx).padStart(4, '0')}.png`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'url(#matteEdge) drop-shadow(0 0 6px rgba(120,200,255,.5))'}} />
      <div style={{position: 'absolute', top: 0, bottom: 0, left: `${line}%`, width: 6, background: 'linear-gradient(90deg, transparent, #bfeaff, transparent)', boxShadow: '0 0 30px 8px rgba(100,200,255,.7)', opacity: open > 0 && open < 1 ? 1 : 0}} />
    </AbsoluteFill>
  );
};
