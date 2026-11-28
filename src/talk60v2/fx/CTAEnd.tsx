import React from 'react';
import {AbsoluteFill, Audio, useCurrentFrame, useVideoConfig} from 'remotion';
import {prog} from './util';

export type CTAEndProps = {
  headline?: string;
  url?: string;
  /** slot for a later voice file (staticFile path). Omitted = silent. */
  voiceSrc?: string;
  background?: string;
  accent?: string;
};

/** End card: 'Join the waitlist - fansachat.com' + audio slot for a later voice file. */
export const CTAEnd: React.FC<CTAEndProps> = ({headline = 'Join the waitlist', url = 'fansachat.com', voiceSrc, background = '#0d0a1f', accent = '#8B5CFF'}) => {
  const f = useCurrentFrame();
  const {width} = useVideoConfig();
  const a = prog(f, 0, 14), b = prog(f, 8, 24), pulse = 1 + 0.015 * Math.sin(f / 5);
  return (
    <AbsoluteFill style={{background, alignItems: 'center', justifyContent: 'center', fontFamily: 'Inter, Helvetica, Arial, sans-serif'}}>
      {voiceSrc && <Audio src={voiceSrc} />}
      <div style={{color: '#fff', fontWeight: 900, fontSize: width * 0.085, opacity: a, transform: `translateY(${(1 - a) * 30}px)`}}>{headline}</div>
      <div style={{marginTop: width * 0.04, padding: `${width * 0.02}px ${width * 0.05}px`, borderRadius: 999, background: accent, color: '#fff', fontWeight: 800,
        fontSize: width * 0.06, opacity: b, transform: `scale(${(0.9 + 0.1 * b) * pulse})`, boxShadow: `0 0 ${width * 0.06}px ${accent}`}}>{url}</div>
    </AbsoluteFill>
  );
};
