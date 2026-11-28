import React from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';

/**
 * Plain CSS/SVG post effects (no three.js). Wrap footage or stack as overlays.
 * Ideas: film grain / vignette / chromatic split (ported in spirit from lygia
 * `filter/*` & `color/*`, react-postprocessing Noise/Vignette/Bloom).
 */

/** Animated film grain: SVG feTurbulence, seed changes every `holdFrames`. */
export const Grain: React.FC<{opacity?: number; size?: number; holdFrames?: number}> = ({opacity = 0.12, size = 220, holdFrames = 2}) => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / holdFrames) % 64;
  const id = `grain-${seed}`;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity}}>
      <svg width="100%" height="100%" preserveAspectRatio="none">
        <filter id={id} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency={1.2 * (220 / size)} numOctaves={2} seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${id})`} />
      </svg>
    </AbsoluteFill>
  );
};

/** Radial vignette. `strength` 0..1, `tint` lets you warm the edge. */
export const Vignette: React.FC<{strength?: number; inner?: number; tint?: string}> = ({strength = 0.55, inner = 55, tint = '10,5,2'}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse at 50% 45%, rgba(${tint},0) ${inner}%, rgba(${tint},${strength}) 100%)`,
    }}
  />
);

/** Bloom: blurred, brightened copy of children screened over the original. */
export const Bloom: React.FC<{children: React.ReactNode; radius?: number; intensity?: number; threshold?: number}> = ({
  children,
  radius = 18,
  intensity = 0.55,
  threshold = 0.9,
}) => (
  <AbsoluteFill>
    {children}
    <AbsoluteFill
      style={{
        mixBlendMode: 'screen',
        opacity: intensity,
        // contrast+brightness approximates a luminance threshold; blur spreads it
        filter: `brightness(${threshold}) contrast(1.6) blur(${radius}px) saturate(1.3)`,
        pointerEvents: 'none',
      }}
    >
      {children}
    </AbsoluteFill>
  </AbsoluteFill>
);

/**
 * Chromatic aberration / RGB split. Three copies of `children`, each isolated to a channel
 * via SVG feColorMatrix, offset horizontally and added together (mix-blend: screen).
 * `amount` in px; animate it for glitch/whip hits.
 */
export const ChromaticSplit: React.FC<{children: React.ReactNode; amount?: number; angleDeg?: number; jitter?: number}> = ({
  children,
  amount = 6,
  angleDeg = 0,
  jitter = 0,
}) => {
  const f = useCurrentFrame();
  const a = (angleDeg * Math.PI) / 180;
  const j = jitter ? (random(`cs-${f}`) - 0.5) * jitter : 0;
  const dx = Math.cos(a) * (amount + j);
  const dy = Math.sin(a) * (amount + j);
  if (amount === 0 && !jitter) return <AbsoluteFill>{children}</AbsoluteFill>;
  const ch = (m: string, k: number) => (
    <AbsoluteFill style={{mixBlendMode: 'screen', transform: `translate(${dx * k}px, ${dy * k}px)`, filter: `url(#${m})`}}>{children}</AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width="0" height="0" style={{position: 'absolute'}}>
        <filter id="cs-r" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
        <filter id="cs-g" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
        <filter id="cs-b" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" /></filter>
      </svg>
      {ch('cs-r', -1)}
      {ch('cs-g', 0)}
      {ch('cs-b', 1)}
    </AbsoluteFill>
  );
};
