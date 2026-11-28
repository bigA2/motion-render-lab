import React from 'react';
import {Img, useCurrentFrame, useVideoConfig} from 'remotion';
import {easeInOut, prog, safe} from './util';

export type LowerThirdProps = {
  name: string;
  role?: string;
  /** circular photo url (staticFile or remote). Optional. */
  photoSrc?: string;
  /** frames the bar is in; local to the enclosing Sequence */
  inFrame?: number;
  /** frame at which the reverse-out starts */
  outFrame: number;
  accent?: string;
  textColor?: string;
  /** bottom offset as fraction of height */
  bottom?: number;
};

/** dot -> vertical line grows -> name + role slide out; reverse on out. */
export const LowerThird: React.FC<LowerThirdProps> = ({
  name, role, photoSrc, inFrame = 0, outFrame, accent = '#7C5CFF', textColor = '#fff', bottom = 0.14,
}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const m = safe(width);
  const lineH = Math.round(width * 0.11);
  const dot = Math.round(width * 0.018);
  // forward timeline: dot 0-6, line 6-16, text 14-28 ; reverse mirrors from outFrame
  const fwd = (a: number, b: number) => prog(f, inFrame + a, inFrame + b);
  const rev = (a: number, b: number) => 1 - prog(f, outFrame + a, outFrame + b, easeInOut);
  const dotP = Math.min(fwd(0, 6), rev(18, 24));
  const lineP = Math.min(fwd(6, 16), rev(10, 18));
  const textP = Math.min(fwd(14, 28), rev(0, 10));
  const photoP = Math.min(fwd(10, 22), rev(4, 12));
  const photo = Math.round(lineH * 0.9);
  return (
    <div style={{position: 'absolute', left: m, bottom: height * bottom, display: 'flex', alignItems: 'flex-end', gap: dot * 1.4}}>
      <div style={{position: 'relative', width: dot, height: lineH, display: 'flex', alignItems: 'flex-end'}}>
        <div style={{position: 'absolute', bottom: 0, width: dot, height: Math.max(dot, lineH * lineP), borderRadius: dot,
          background: accent, transform: `scale(${dotP})`, transformOrigin: 'bottom', boxShadow: `0 0 ${dot * 2}px ${accent}`}} />
      </div>
      {photoSrc && (
        <Img src={photoSrc} style={{width: photo, height: photo, borderRadius: '50%', objectFit: 'cover',
          transform: `scale(${photoP})`, opacity: photoP, border: `3px solid ${accent}`}} />
      )}
      <div style={{overflow: 'hidden', clipPath: `inset(0 ${(1 - textP) * 100}% 0 0)`, opacity: textP, transform: `translateX(${(textP - 1) * 40}px)`}}>
        <div style={{fontFamily: 'Inter, Helvetica, Arial, sans-serif', fontWeight: 800, fontSize: width * 0.052, color: textColor, lineHeight: 1.05, whiteSpace: 'nowrap'}}>{name}</div>
        {role && <div style={{fontFamily: 'Inter, Helvetica, Arial, sans-serif', fontWeight: 500, fontSize: width * 0.028, color: textColor, opacity: 0.75, marginTop: 6, whiteSpace: 'nowrap'}}>{role}</div>}
      </div>
    </div>
  );
};
