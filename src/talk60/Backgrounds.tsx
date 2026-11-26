import React, {useEffect, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';

const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const PARTS = (() => { const r = rng(7); return Array.from({length: 110}, () => ({x: r(), y: r(), vx: (r() - 0.5) * 0.012, vy: -0.004 - r() * 0.012, s: 2 + r() * 7, ph: r() * 6.28, a: 0.25 + r() * 0.6})); })();

/** Slow-drifting blue glowing particle field (deterministic per frame). */
export const Particles: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return; const g = c.getContext('2d')!; const t = f / 30;
    const bg = g.createRadialGradient(width * 0.5, height * 0.35, 0, width * 0.5, height * 0.5, Math.max(width, height) * 0.8);
    bg.addColorStop(0, '#0f2a66'); bg.addColorStop(0.55, '#08163a'); bg.addColorStop(1, '#030816');
    g.fillStyle = bg; g.fillRect(0, 0, width, height);
    g.globalCompositeOperation = 'lighter';
    for (const p of PARTS) {
      const x = (((p.x + p.vx * t) % 1) + 1) % 1 * width, y = (((p.y + p.vy * t) % 1) + 1) % 1 * height;
      const r = p.s * (width / 1080) * 5, al = p.a * (0.6 + 0.4 * Math.sin(t * 0.9 + p.ph));
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(120,190,255,${al})`); gr.addColorStop(0.35, `rgba(60,130,255,${al * 0.35})`); gr.addColorStop(1, 'rgba(40,100,255,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
    }
    g.globalCompositeOperation = 'source-over';
  }, [f, width, height]);
  return <canvas ref={ref} width={width} height={height} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />;
};

/** Warm off-white vintage paper: vignette + fibres + film grain re-seeded at 12 fps + light brightness flicker. */
export const Vintage: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const gw = 270, gh = Math.round((270 * height) / width);
  useEffect(() => {
    const c = ref.current; if (!c) return; const g = c.getContext('2d')!;
    const img = g.createImageData(gw, gh); const r = rng(Math.floor(f / 2.5) + 1000);
    for (let i = 0; i < img.data.length; i += 4) { const v = r() > 0.5 ? 255 : 0; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = r() * 26; }
    g.putImageData(img, 0, 0);
  }, [f, gw, gh]);
  const flick = 1 + 0.018 * Math.sin(f * 1.7) + 0.012 * Math.sin(f * 0.37);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #f6eedb 0%, #eddfc2 60%, #d9c8a2 100%)', filter: `brightness(${flick})`}}>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(97deg, rgba(120,90,50,0.025) 0 2px, transparent 2px 7px)'}} />
      <canvas ref={ref} width={gw} height={gh} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', imageRendering: 'pixelated', mixBlendMode: 'multiply'}} />
      <AbsoluteFill style={{boxShadow: 'inset 0 0 220px rgba(90,60,25,0.38)'}} />
    </AbsoluteFill>
  );
};
