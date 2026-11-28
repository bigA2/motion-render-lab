import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {easeInOut, prog} from './util';

export type FrameZoomProps = {
  /** content of the framed "video" (OffthreadVideo, Img, or shapes) */
  children: React.ReactNode;
  background?: React.ReactNode | string;
  /** zoom-out starts / holds / returns (frames, local) */
  outStart: number;
  returnStart: number;
  duration?: number;
  scaleTo?: number;
  radius?: number;
};

/** Video frame scales to ~0.7 with rounded corners + shadow over a background, then back to full. */
export const FrameZoom: React.FC<FrameZoomProps> = ({
  children, background = '#14102a', outStart, returnStart, duration = 14, scaleTo = 0.7, radius = 48,
}) => {
  const f = useCurrentFrame();
  const t = prog(f, outStart, outStart + duration, easeInOut) - prog(f, returnStart, returnStart + duration, easeInOut);
  const s = 1 - (1 - scaleTo) * t;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={typeof background === 'string' ? {background} : undefined}>{typeof background === 'string' ? null : background}</AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${s})`, borderRadius: radius * t, overflow: 'hidden',
        boxShadow: `0 ${40 * t}px ${90 * t}px rgba(0,0,0,${0.55 * t})`}}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
