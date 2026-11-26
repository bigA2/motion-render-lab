import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {W, Dead, FPS, groupBeats, norm, wordFrame, ease} from './lib';

export type Theme = {ink: string; accent: string; chipBg: string; chipInk: string};
export const THEMES: Record<string, Theme> = {
  particles: {ink: '#ffffff', accent: '#ffd60a', chipBg: 'rgba(255,255,255,0.12)', chipInk: '#fff'},
  vintage: {ink: '#2b2118', accent: '#b4531a', chipBg: 'rgba(43,33,24,0.08)', chipInk: '#2b2118'},
};
export const FONT = "'T60Display', 'Inter', 'Helvetica Neue', Arial, sans-serif";

const pop = (f: number, start: number, fps = FPS) => spring({frame: f - start, fps, config: {damping: 13, stiffness: 190, mass: 0.7}});

/** Word-synced captions: 2-4 word beats, active word highlighted. Also used (bigger, stacked) for kinetic dead-moment text. */
export const Captions: React.FC<{words: W[]; big?: boolean; theme: Theme; opacity?: number}> = ({words, big, theme, opacity = 1}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const portrait = height > width;
  const beats = React.useMemo(() => groupBeats(words), [words]);
  let bi = -1;
  for (let i = 0; i < beats.length; i++) if (f >= wordFrame(beats[i][0].start)) bi = i;
  if (bi < 0) return null;
  const beat = beats[bi]; const nextStart = beats[bi + 1] ? wordFrame(beats[bi + 1][0].start) : Infinity;
  const endF = Math.min(nextStart, Math.ceil(beat[beat.length - 1].end * FPS) + 5);
  if (f >= endF) return null;
  const b0 = wordFrame(beat[0].start);
  const size = big ? (portrait ? width * 0.15 : width * 0.085) : (portrait ? width * 0.088 : width * 0.046);
  const bp = spring({frame: f - b0, fps: FPS, config: {damping: 16, stiffness: 220}});
  return (
    <AbsoluteFill style={{justifyContent: big ? 'center' : 'flex-end', alignItems: 'center', paddingBottom: big ? 0 : height * (portrait ? 0.2 : 0.09), opacity}}>
      <div style={{display: 'flex', flexDirection: big && portrait ? 'column' : 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: size * 0.32, maxWidth: width * 0.9, transform: `scale(${0.88 + 0.12 * bp}) translateY(${(1 - bp) * 24}px)`, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.02, textTransform: 'uppercase', letterSpacing: -1}}>
        {beat.map((w, i) => {
          const wf = wordFrame(w.start); const active = f >= wf && (i === beat.length - 1 || f < wordFrame(beat[i + 1].start));
          const seen = f >= wf; const wp = big ? pop(f, wf) : 1;
          return (
            <span key={i} data-w={norm(w.word)} style={{display: 'inline-block', color: active ? (big ? theme.accent : '#ffd60a') : (big ? theme.ink : '#ffffff'), opacity: seen ? 1 : 0.0, transform: `scale(${active ? 1.12 : 1}) translateY(${big ? (1 - wp) * 40 : 0}px)`, textShadow: !big ? '0 4px 18px rgba(0,0,0,0.75), 0 0 2px #000' : 'none', WebkitTextStroke: !big ? `${size * 0.04}px rgba(0,0,0,0.55)` : undefined, paintOrder: 'stroke fill'}}>{w.word.replace(/[.,!?;:]$/, '')}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

type Ev = {kind: 'chip'; label: string; logo?: string; at: number; until: number; slot: number} | {kind: 'counter'; at: number; endAt: number; until: number};

/** word-driven UI elements: chips (logos from repo assets when present), "under 10 seconds" counter */
const buildEvents = (words: W[], logos: string[], keywords: string[]): Ev[] => {
  const ev: Ev[] = []; let slot = 0;
  words.forEach((w, i) => {
    const n = norm(w.word);
    if (logos.includes(n) || n === 'gmail' || n === 'slack') ev.push({kind: 'chip', label: w.word.replace(/[.,!?]$/, ''), logo: logos.includes(n) ? `logos/ap/${n}.png` : undefined, at: w.start, until: w.end + 1.4, slot: slot++ % 2});
    else if (keywords.map(norm).includes(n)) ev.push({kind: 'chip', label: w.word.replace(/[.,!?]$/, ''), at: w.start, until: w.end + 1.2, slot: slot++ % 2});
    if (n === 'under' && ['10', 'ten'].includes(norm(words[i + 1]?.word || '')) && norm(words[i + 2]?.word || '') === 'seconds') ev.push({kind: 'counter', at: w.start, endAt: words[i + 2].end, until: words[i + 2].end + 1.4});
  });
  return ev;
};

const Chip: React.FC<{e: Extract<Ev, {kind: 'chip'}>; theme: Theme; u: number}> = ({e, theme, u}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig(); const portrait = height > width;
  const s = pop(f, Math.round(e.at * FPS)); const out = interpolate(f, [e.until * FPS - 8, e.until * FPS], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const dx = portrait ? (e.slot ? 1 : -1) * width * 0.17 : (e.slot ? 1 : -1) * width * 0.12;
  return (
    <div style={{position: 'absolute', left: width / 2 + dx, top: height * (portrait ? 0.27 : 0.17), transform: `translate(-50%,-50%) scale(${s * out})`, opacity: out, display: 'flex', alignItems: 'center', gap: u * 0.5, padding: `${u * 0.45}px ${u * 0.9}px`, borderRadius: 999, background: theme.ink === '#ffffff' ? 'rgba(15,25,55,0.82)' : 'rgba(255,250,235,0.92)', border: `2px solid ${theme.accent}`, boxShadow: '0 12px 40px rgba(0,0,0,0.35)', fontFamily: FONT, fontWeight: 800, fontSize: u, color: theme.chipInk === '#fff' ? '#fff' : theme.ink}}>
      {e.logo && <Img src={staticFile(e.logo)} style={{width: u * 1.5, height: u * 1.5, borderRadius: u * 0.3, objectFit: 'contain'}} />}
      {e.label}
    </div>
  );
};

const Counter: React.FC<{e: Extract<Ev, {kind: 'counter'}>; theme: Theme; u: number}> = ({e, theme, u}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig(); const portrait = height > width;
  const a = Math.round(e.at * FPS), b = Math.max(a + 6, Math.round(e.endAt * FPS));
  const s = pop(f, a); const out = interpolate(f, [e.until * FPS - 8, e.until * FPS], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const v = Math.round(interpolate(f, [a, b], [0, 10], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}));
  return (
    <div style={{position: 'absolute', left: width / 2, top: height * (portrait ? 0.15 : 0.1), transform: `translate(-50%,-50%) scale(${s * out})`, opacity: out, padding: `${u * 0.5}px ${u * 1.2}px`, borderRadius: u, background: theme.ink === '#ffffff' ? 'rgba(15,25,55,0.85)' : 'rgba(255,250,235,0.94)', border: `2px solid ${theme.accent}`, fontFamily: FONT, fontWeight: 800, color: theme.ink, display: 'flex', alignItems: 'baseline', gap: u * 0.3, boxShadow: '0 12px 40px rgba(0,0,0,0.35)'}}>
      <span style={{fontSize: u * 0.8, opacity: 0.8}}>UNDER</span><span style={{fontSize: u * 2.4, color: theme.accent, minWidth: u * 2.6, textAlign: 'center'}}>{v}</span><span style={{fontSize: u * 0.8, opacity: 0.8}}>SECONDS</span>
    </div>
  );
};

export const WordElements: React.FC<{words: W[]; logos: string[]; keywords: string[]; theme: Theme}> = ({words, logos, keywords, theme}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const u = (height > width ? width : width * 0.55) * 0.045;
  const ev = React.useMemo(() => buildEvents(words, logos, keywords), [words, logos, keywords]);
  return <AbsoluteFill>{ev.filter((e) => f >= Math.round(e.at * FPS) && f <= e.until * FPS).map((e, i) => e.kind === 'chip' ? <Chip key={i} e={e} theme={theme} u={u} /> : <Counter key={i} e={e} theme={theme} u={u} />)}</AbsoluteFill>;
};

/** payoff: red BROKEN detection flash on a preview card -> vanishes as card turns green "Fixed in 3.8 s" (counter) */
export const Payoff: React.FC<{words: W[]; cfg: {brokenWord: string; fixedWord: string; seconds: number}; theme: Theme}> = ({words, cfg, theme}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig(); const portrait = height > width;
  const bw = words.find((w) => norm(w.word) === norm(cfg.brokenWord)); if (!bw) return null;
  const fw = words.find((w) => norm(w.word) === norm(cfg.fixedWord) && w.start > bw.start);
  const A = Math.round(bw.start * FPS); const B = fw ? Math.round(fw.start * FPS) : A + 66; const X = B + 54;
  if (f < A || f > X + 10) return null;
  const u = (portrait ? width : width * 0.55) * 0.045; const cw = portrait ? width * 0.66 : width * 0.34; const ch = cw * 0.62;
  const s = pop(f, A) * interpolate(f, [X, X + 10], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fixed = f >= B; const fl = f - B;
  const red = '#ff2d3d', green = '#22c55e';
  const flash = !fixed ? (Math.sin((f - A) * 1.4) > 0 ? 1 : 0.35) : 0;
  const jitter = !fixed && f - A < 20 ? Math.sin(f * 9) * 4 : 0;
  const bOut = fixed ? interpolate(fl, [0, 8], [1, 0], {extrapolateRight: 'clamp', easing: ease}) : 1;
  const val = interpolate(fl, [4, 34], [0, cfg.seconds], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const col = fixed ? green : red;
  const line = (wd: number) => <div style={{height: u * 0.5, width: `${wd}%`, borderRadius: u, background: 'rgba(120,140,180,0.35)', marginTop: u * 0.5}} />;
  return (
    <div data-payoff={fixed ? 'fixed' : 'broken'} style={{position: 'absolute', left: width / 2 + jitter, top: height * (portrait ? 0.5 : 0.45), width: cw, height: ch, transform: `translate(-50%,-50%) scale(${s})`, borderRadius: u * 0.9, background: '#101a33', border: `${u * 0.16}px solid ${col}`, boxShadow: `0 0 ${fixed ? 60 : 90 * flash}px ${col}, 0 24px 60px rgba(0,0,0,0.45)`, padding: u * 0.9, fontFamily: FONT, overflow: 'hidden'}}>
      <div style={{display: 'flex', gap: u * 0.3}}>{['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: u * 0.45, height: u * 0.45, borderRadius: 99, background: c}} />)}<div style={{marginLeft: u * 0.4, color: 'rgba(255,255,255,0.55)', fontSize: u * 0.55, fontWeight: 700}}>preview</div></div>
      {line(80)}{line(62)}{line(70)}{line(40)}
      {!fixed && <div style={{position: 'absolute', inset: 0, background: red, opacity: 0.18 * flash}} />}
      <div style={{position: 'absolute', left: '50%', top: '58%', transform: `translate(-50%,-50%) scale(${bOut * (fixed ? 1 : 0.92 + 0.08 * flash)})`, opacity: bOut, background: red, color: '#fff', fontWeight: 800, fontSize: u * 1.5, padding: `${u * 0.2}px ${u * 0.8}px`, borderRadius: u * 0.4, letterSpacing: 2}}>BROKEN</div>
      {fixed && <div style={{position: 'absolute', left: '50%', top: '58%', transform: `translate(-50%,-50%) scale(${pop(f, B + 4)})`, background: green, color: '#04210f', fontWeight: 800, fontSize: u * 1.3, padding: `${u * 0.2}px ${u * 0.8}px`, borderRadius: u * 0.4, whiteSpace: 'nowrap'}}>Fixed in {val.toFixed(1)} s</div>}
    </div>
  );
};
