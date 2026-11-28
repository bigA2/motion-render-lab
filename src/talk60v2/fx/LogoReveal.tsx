import React from 'react';
import {Img, useCurrentFrame, useVideoConfig} from 'remotion';
import {prog} from './util';

export type LogoRevealProps = {
  /** logo image url; if omitted a placeholder circle is drawn */
  logoSrc?: string;
  wordmark: string;
  startFrame?: number;
  color?: string;
  accent?: string;
};

/** Logo image + wordmark, blur/scale in. */
export const LogoReveal: React.FC<LogoRevealProps> = ({logoSrc, wordmark, startFrame = 0, color = '#fff', accent = '#7C5CFF'}) => {
  const f = useCurrentFrame();
  const {width} = useVideoConfig();
  const size = width * 0.2;
  const a = prog(f, startFrame, startFrame + 16);
  const b = prog(f, startFrame + 8, startFrame + 26);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: size * 0.18}}>
      <div style={{width: size, height: size, opacity: a, transform: `scale(${1.5 - 0.5 * a})`, filter: `blur(${(1 - a) * 18}px)`}}>
        {logoSrc ? <Img src={logoSrc} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
          : <div style={{width: '100%', height: '100%', borderRadius: '50%', background: accent, boxShadow: `0 0 ${size * 0.3}px ${accent}`}} />}
      </div>
      <div style={{fontFamily: 'Inter, Helvetica, Arial, sans-serif', fontWeight: 800, fontSize: width * 0.07, color, letterSpacing: '0.04em',
        opacity: b, transform: `scale(${1.2 - 0.2 * b})`, filter: `blur(${(1 - b) * 12}px)`}}>{wordmark}</div>
    </div>
  );
};
