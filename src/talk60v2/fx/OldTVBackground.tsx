import React from 'react';
import {AbsoluteFill, OffthreadVideo, random, useCurrentFrame, useVideoConfig} from 'remotion';

export type OldTVBackgroundProps = {
  /** optional video src; omit for pure texture */
  videoSrc?: string;
  /** negate/difference look on the video */
  blend?: 'none' | 'negate' | 'difference';
  base?: string;
  scanlines?: number;
  grain?: number;
  flicker?: number;
  vignette?: number;
  children?: React.ReactNode;
};

/** Old TV / CRT look: scanlines, animated grain, flicker, vignette; optional negate/difference video. */
export const OldTVBackground: React.FC<OldTVBackgroundProps> = ({
  videoSrc, blend = 'none', base = '#0b0b10', scanlines = 0.28, grain = 0.18, flicker = 0.06, vignette = 0.75, children,
}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const fl = 1 - flicker * random(`fl${f}`) - flicker * 0.5 * Math.sin(f * 0.9);
  const gx = Math.floor(random(`gx${f}`) * 200), gy = Math.floor(random(`gy${f}`) * 200);
  const noise = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>")`;
  const vf = blend === 'negate' ? 'invert(1) contrast(1.2)' : blend === 'difference' ? 'contrast(1.3) saturate(0.4)' : undefined;
  return (
    <AbsoluteFill style={{background: base, opacity: fl}}>
      {videoSrc && (
        <AbsoluteFill style={{mixBlendMode: blend === 'difference' ? 'difference' : 'normal', filter: vf}}>
          <OffthreadVideo src={videoSrc} muted style={{width, height, objectFit: 'cover'}} />
        </AbsoluteFill>
      )}
      {children}
      <AbsoluteFill style={{backgroundImage: noise, backgroundPosition: `${gx}px ${gy}px`, opacity: grain, mixBlendMode: 'overlay'}} />
      <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,1) 0px, rgba(0,0,0,1) 1px, transparent 1px, transparent 4px)', opacity: scanlines,
        transform: `translateY(${(f % 4)}px)`}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,${vignette}) 100%)`}} />
    </AbsoluteFill>
  );
};
