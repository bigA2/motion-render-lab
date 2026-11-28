import {Easing, interpolate} from 'remotion';

export const FPS = 30;
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const easeOut = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.35, 1);

/** 0..1 progress between frames a and b with easing. */
export const prog = (frame: number, a: number, b: number, ease: (t: number) => number = easeOut) =>
  interpolate(frame, [a, b], [0, 1], {...clamp, easing: ease});

/** Safe margin (px) for 1:1 and 4:5 canvases: 6% of width. */
export const safe = (width: number) => Math.round(width * 0.06);
