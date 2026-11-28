import React from 'react';
import {AbsoluteFill, Easing, useCurrentFrame, useVideoConfig} from 'remotion';
import {prog, easeOut} from './util';

export const CAP = {
  monday: 'linear-gradient(135deg, #7c5cff, #4f8bff)',
  friday: 'linear-gradient(135deg, #ff6a88, #ff9966)',
  manual: 'linear-gradient(135deg, #00c9a7, #2f80ed)',
};
const SYS = `-apple-system, "SF Pro Display", "Inter Tight", Inter, "Segoe UI", Helvetica, Arial, sans-serif`;

/** coloured glass capsule: gradient fill, white 700 text, icon dot */
export const Capsule: React.FC<{text: string; grad: string; glow: string; scale?: number; style?: React.CSSProperties; icon?: React.ReactNode}> = ({text, grad, glow, scale = 1, style, icon}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 12 * scale, padding: `${13 * scale}px ${28 * scale}px`, borderRadius: 999, background: grad, border: '1.5px solid rgba(255,255,255,.45)',
    boxShadow: `0 8px 28px ${glow}, inset 0 1px 0 rgba(255,255,255,.5), inset 0 0 18px rgba(255,255,255,.12)`, fontFamily: SYS, fontWeight: 700, fontSize: 30 * scale, color: '#fff', whiteSpace: 'nowrap', ...style}}>
    {icon ?? <span style={{width: 14 * scale, height: 14 * scale, borderRadius: '50%', background: '#fff', boxShadow: '0 0 10px rgba(255,255,255,.9)'}} />}{text}
  </div>
);

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// December 2026 starts on a Tuesday; Monday-first grid. cells: {d, cur}
const CELLS: {d: number; cur: boolean}[] = [{d: 30, cur: false}, ...Array.from({length: 31}, (_, i) => ({d: i + 1, cur: true})), {d: 1, cur: false}, {d: 2, cur: false}, {d: 3, cur: false}];

const Cursor: React.FC<{x: number; y: number; press: number}> = ({x, y, press}) => (
  <svg width={56} height={56} viewBox="0 0 24 24" style={{position: 'absolute', left: x, top: y, transform: `scale(${1 - 0.14 * press})`, transformOrigin: '4px 3px', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,.35))'}}>
    <path d="M4 2.5l15 8.2-6.6 1.9-2.7 6.4z" fill="#111" stroke="#fff" strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);

/** Clean month view (Apple/Google Calendar feel). f = local frame since the calendar appeared. */
export const CalendarUI: React.FC<{local: number; w?: number; h?: number}> = ({local, w, h}) => {
  const vc = useVideoConfig(); const width = w ?? vc.width, height = h ?? vc.height;
  const f = useCurrentFrame(); void f;
  const padX = 48, top = height > width ? 170 : 90;
  const gridTop = top + 250, cw = (width - padX * 2) / 7;
  const rows = 5, gh = Math.min(height - gridTop - (height > width ? 190 : 70), rows * 150), ch = gh / rows;
  const cellXY = (idx: number) => ({x: padX + (idx % 7) * cw, y: gridTop + Math.floor(idx / 7) * ch});
  const monIdx = CELLS.findIndex((c) => c.cur && c.d === 7), friIdx = CELLS.findIndex((c) => c.cur && c.d === 11);
  const tapM = 14, tapF = 24;
  const m = prog(local, tapM, tapM + 6, easeOut), fr = prog(local, tapF, tapF + 6, easeOut);
  const cm = cellXY(monIdx), cf = cellXY(friIdx);
  const cur = (() => { // cursor path: enter -> Monday -> Friday
    const p1 = prog(local, 0, tapM - 1, Easing.inOut(Easing.cubic)), p2 = prog(local, tapM + 4, tapF - 1, Easing.inOut(Easing.cubic));
    const sx = width * 0.8, sy = gridTop + gh * 0.95;
    const x1 = sx + (cm.x + cw * 0.55 - sx) * p1, y1 = sy + (cm.y + ch * 0.55 - sy) * p1;
    return {x: x1 + (cf.x + cw * 0.55 - (cm.x + cw * 0.55)) * p2, y: y1 + (cf.y + ch * 0.55 - (cm.y + ch * 0.55)) * p2};
  })();
  const press = Math.max(Math.sin(Math.PI * prog(local, tapM, tapM + 5, (x) => x)), Math.sin(Math.PI * prog(local, tapF, tapF + 5, (x) => x)));
  const head = prog(local, 0, 10);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#f7f8fc,#eceff7)', fontFamily: SYS, color: '#1b1d29'}}>
      <div style={{position: 'absolute', left: padX, right: padX, top, opacity: head, transform: `translateY(${(1 - head) * 14}px)`, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div style={{fontSize: 72, fontWeight: 800, letterSpacing: '-0.02em'}}>December <span style={{color: '#8a90a6', fontWeight: 600}}>2026</span></div>
        <div style={{display: 'flex', gap: 14}}>{['‹', '›'].map((c) => <div key={c} style={{width: 64, height: 64, borderRadius: 18, background: '#fff', boxShadow: '0 2px 10px rgba(30,40,80,.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, color: '#4a5068'}}>{c}</div>)}</div>
      </div>
      <div style={{position: 'absolute', left: padX, right: padX, top: top + 100, display: 'flex', gap: 14, opacity: prog(local, 6, 16)}}>
        <Capsule text="Monday" grad={CAP.monday} glow="rgba(100,110,255,.45)" scale={0.9} /><Capsule text="Friday" grad={CAP.friday} glow="rgba(255,120,130,.45)" scale={0.9} />
      </div>
      <div style={{position: 'absolute', left: padX, top: gridTop - 44, width: width - padX * 2, display: 'flex'}}>
        {DAYS.map((d, i) => <div key={d} style={{width: cw, textAlign: 'center', fontSize: 26, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: i === 0 ? '#5b5cf0' : i === 4 ? '#f2557a' : '#8a90a6'}}>{d}</div>)}
      </div>
      <div style={{position: 'absolute', left: padX, top: gridTop, width: width - padX * 2, height: gh, borderRadius: 28, background: '#fff', boxShadow: '0 18px 50px rgba(30,40,80,.14)', overflow: 'hidden'}} />
      {CELLS.map((c, i) => {
        const {x, y} = cellXY(i); const col = i % 7;
        const isM = col === 0 && c.cur, isF = col === 4 && c.cur;
        const hi = (isM && c.d === 7 ? m : isM ? prog(local, 4 + c.d * 0.2, 14 + c.d * 0.2) * 0.55 : 0) || (isF && c.d === 11 ? fr : isF ? prog(local, 8 + c.d * 0.2, 18 + c.d * 0.2) * 0.55 : 0);
        const ev = (isM && c.d === 7 && m > 0.4) ? ['Weekly report', CAP.monday] : (isF && c.d === 11 && fr > 0.4) ? ['Invoice run', CAP.friday] : null;
        const evSmall = (isM && c.d !== 7 && hi > 0.3) ? ['Weekly report', CAP.monday] : (isF && c.d !== 11 && hi > 0.3) ? ['Invoice run', CAP.friday] : null;
        const E2 = ev ?? evSmall;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: cw, height: ch, borderTop: i >= 7 ? '1px solid #eceef5' : undefined, borderLeft: col > 0 ? '1px solid #eceef5' : undefined, boxSizing: 'border-box', padding: 8,
            background: isM ? `linear-gradient(180deg, rgba(110,100,255,${0.07 + hi * 0.2}), rgba(79,139,255,${0.03 + hi * 0.1}))` : isF ? `linear-gradient(180deg, rgba(255,106,136,${0.07 + hi * 0.2}), rgba(255,153,102,${0.03 + hi * 0.1}))` : undefined}}>
            <div style={{fontSize: 30, fontWeight: 600, color: c.cur ? '#1b1d29' : '#b6bbcc', ...(c.d === 7 && c.cur ? {color: '#fff', background: CAP.monday, width: 44, height: 44, borderRadius: '50%', textAlign: 'center', lineHeight: '44px', fontWeight: 700, transform: `scale(${0.8 + 0.2 * m})`} : c.d === 11 && c.cur ? {color: '#fff', background: CAP.friday, width: 44, height: 44, borderRadius: '50%', textAlign: 'center', lineHeight: '44px', fontWeight: 700, transform: `scale(${0.8 + 0.2 * fr})`} : {})}}>{c.d}</div>
            {E2 && <div style={{marginTop: 10, padding: '5px 8px', borderRadius: 10, background: E2[1], color: '#fff', fontSize: ev ? 22 : 18, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', opacity: ev ? 1 : 0.85, transform: ev ? `scale(${0.85 + 0.15 * (c.d === 7 ? m : fr)})` : undefined, transformOrigin: 'left top'}}>{E2[0]}</div>}
          </div>
        );
      })}
      {[[cm, m], [cf, fr]].map(([cc, v], i) => { const p = v as number; const q = cc as {x: number; y: number}; return p > 0 && p < 1 ? <div key={i} style={{position: 'absolute', left: q.x + cw * 0.55 - 40, top: q.y + ch * 0.55 - 40, width: 80, height: 80, borderRadius: '50%', border: '4px solid rgba(90,100,255,.6)', opacity: 1 - p, transform: `scale(${0.4 + p * 1.6})`}} /> : null; })}
      <Cursor x={cur.x} y={cur.y} press={press} />
    </AbsoluteFill>
  );
};
