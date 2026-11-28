import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {prog} from './util';

export type TransitionProps = {
  /** content (the scene being transitioned); transition covers frames [start, start+duration) */
  children: React.ReactNode;
  start: number;
  /** 8-12 frames */
  duration?: number;
};

const clampDur = (d: number) => Math.min(12, Math.max(8, d));
/** 0 -> 1 -> 0 envelope across the transition window */
const env = (f: number, s: number, d: number) => {
  const t = (f - s) / d;
  return t < 0 || t > 1 ? 0 : Math.sin(t * Math.PI);
};

/** RGB-split + slice jitter glitch peaking at mid-window. */
export const GlitchTransition: React.FC<TransitionProps> = ({children, start, duration = 10}) => {
  const f = useCurrentFrame();
  const d = clampDur(duration);
  const e = env(f, start, d);
  const slices = 6;
  if (e === 0) return <AbsoluteFill>{children}</AbsoluteFill>;
  const ch = (color: string, dx: number) => (
    <AbsoluteFill style={{mixBlendMode: 'screen', transform: `translateX(${dx}px)`, filter: `drop-shadow(0 0 0 ${color})`}}>
      <AbsoluteFill style={{background: color, mixBlendMode: 'multiply', opacity: 0}} />
    </AbsoluteFill>
  );
  void ch;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {[-1, 0, 1].map((k) => (
        <AbsoluteFill key={k} style={{mixBlendMode: k === 0 ? 'normal' : 'screen', opacity: k === 0 ? 1 - e * 0.5 : e * 0.7,
          transform: `translateX(${k * e * 28}px)`, filter: k === 0 ? undefined : `hue-rotate(${k * 120}deg) saturate(2)`}}>{children}</AbsoluteFill>
      ))}
      {Array.from({length: slices}).map((_, i) => {
        const y0 = (i / slices) * 100, y1 = ((i + 1) / slices) * 100;
        const dx = (random(`s${i}-${Math.floor(f)}`) - 0.5) * 160 * e;
        return <AbsoluteFill key={i} style={{clipPath: `inset(${y0}% 0 ${100 - y1}% 0)`, transform: `translateX(${dx}px)`}}>{children}</AbsoluteFill>;
      })}
    </AbsoluteFill>
  );
};

/** Whip pan: horizontal directional blur + slide, peak at mid-window. */
export const WhipBlur: React.FC<TransitionProps & {direction?: 1 | -1}> = ({children, start, duration = 10, direction = 1}) => {
  const f = useCurrentFrame();
  const d = clampDur(duration);
  const t = prog(f, start, start + d, (x) => x * x * (3 - 2 * x));
  const e = env(f, start, d);
  const dx = direction * (t < 0.5 ? -t : 1 - t) * 0; // keep content anchored; blur conveys motion
  void dx;
  return (
    <AbsoluteFill style={{filter: `blur(${e * 22}px)`, transform: `translateX(${direction * e * 90}px) scale(${1 + e * 0.08})`, opacity: 1 - e * 0.25}}>
      {children}
    </AbsoluteFill>
  );
};
