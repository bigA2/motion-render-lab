import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {prog} from './util';

export type GlowPalette = {text: string; glow: string; accent: string};
export const GLOW_PALETTES: Record<'violet' | 'cyan' | 'amber', GlowPalette> = {
  violet: {text: '#fff', glow: '#8B5CFF', accent: '#C4B5FD'},
  cyan: {text: '#F0FFFF', glow: '#22D3EE', accent: '#A5F3FC'},
  amber: {text: '#FFF8E7', glow: '#F59E0B', accent: '#FCD34D'},
};

export type GlowTextProps = {
  text: string;
  palette?: GlowPalette;
  /** frames between word starts */
  stagger?: number;
  startFrame?: number;
  /** indices of words rendered in accent colour */
  accentWords?: number[];
  fontSize?: number;
  align?: 'center' | 'left';
};

/** Kinetic word-by-word reveal (rise + blur-in) with a soft glow that settles. */
export const GlowText: React.FC<GlowTextProps> = ({
  text, palette = GLOW_PALETTES.violet, stagger = 4, startFrame = 0, accentWords = [], fontSize, align = 'center',
}) => {
  const f = useCurrentFrame();
  const {width} = useVideoConfig();
  const fs = fontSize ?? width * 0.085;
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: `0 ${fs * 0.28}px`,
      fontFamily: 'Inter, Helvetica, Arial, sans-serif', fontWeight: 900, fontSize: fs, lineHeight: 1.1, maxWidth: width * 0.88}}>
      {words.map((w, i) => {
        const p = prog(f, startFrame + i * stagger, startFrame + i * stagger + 12);
        const glowK = 1.6 - 0.6 * prog(f, startFrame + i * stagger + 6, startFrame + i * stagger + 30);
        const c = accentWords.includes(i) ? palette.accent : palette.text;
        return (
          <span key={i} style={{display: 'inline-block', opacity: p, transform: `translateY(${(1 - p) * fs * 0.4}px) scale(${0.9 + 0.1 * p})`,
            filter: `blur(${(1 - p) * 10}px)`, color: c,
            textShadow: `0 0 ${fs * 0.15 * glowK}px ${palette.glow}, 0 0 ${fs * 0.45 * glowK}px ${palette.glow}88`}}>{w}</span>
        );
      })}
    </div>
  );
};
