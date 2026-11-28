import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

/** lucide "settings" gear + "wrench" paths */
export const GEAR = 'M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z';
export const WRENCH = 'M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z';
/** frames (relative to start) at which the wrench taps the gear: SFX click cues use the same offsets */
export const TAPS = [14, 30];

/** gear rotating and drifting in a small spring orbit with a wrench tapping it. Draws inside a (size x size) box. */
export const GearOrbit: React.FC<{start: number; size: number; color?: string}> = ({start, size, color = '#fff'}) => {
  const f = useCurrentFrame() - start; const {fps} = useVideoConfig();
  if (f < 0) return null;
  const inS = spring({frame: f, fps, config: {damping: 12, stiffness: 120}});
  const out = 1 - Math.min(1, Math.max(0, (f - 38) / 8));
  const ang = f * 7 + 40 * Math.sin(f / 9) , orb = f / 13;
  const ox = Math.cos(orb) * size * 0.1, oy = Math.sin(orb) * size * 0.08;
  const tap = TAPS.map((t) => Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t + 3) / 6))))).reduce((a, b) => Math.max(a, b), 0);
  const g = size * 0.62;
  return (
    <div style={{position: 'relative', width: size, height: size, opacity: out, transform: `translate(${ox}px, ${oy}px) scale(${inS})`}}>
      <svg width={g} height={g} viewBox="0 0 24 24" style={{position: 'absolute', left: size * 0.1, top: size * 0.3, transform: `rotate(${ang}deg)`, filter: 'drop-shadow(0 0 10px rgba(80,170,255,.8)) drop-shadow(0 3px 6px rgba(0,0,0,.6))'}} fill="rgba(60,120,255,.35)" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
        <path d={GEAR} /><circle cx={12} cy={12} r={3} />
      </svg>
      <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" style={{position: 'absolute', right: 0, top: 0, transformOrigin: '20% 85%', transform: `rotate(${-30 + tap * 38}deg) translate(${-tap * 8}px, ${tap * 10}px)`, filter: 'drop-shadow(0 3px 6px rgba(0,0,0,.6))'}} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
        <path d={WRENCH} />
      </svg>
    </div>
  );
};
