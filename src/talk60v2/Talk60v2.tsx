import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Img, Loop, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadMont} from '@remotion/google-fonts/Montserrat';
import {GROUPS, HOOK2_HOLD, HOW_END, groupAt, inSpec, isFunc, spec} from './schedule';
import {BRAND, CTA_SEC, CUES, E, M, MUSIC, PHRASES, SEGS, TALK_SEC, W, WORDS, isKey, wordAt} from './words';
import {easeOut, prog} from './fx/util';
import {CAL, CHEST, HIDE, LT_IN_F, LT_OUT_F, T, boxTop, brandLockupRect, calCam, calEnd, calK, frameXf, howT, brandT, Ratio} from './layout';
import {CalendarUI} from './fx/Calendar';
import {GearOrbit} from './fx/Gear';
import {TEv, TransOverlay, VR_A, VirtualRoom, stageFx} from './fx/V33';

const MONT = loadMont('normal', {weights: ['700', '800'], subsets: ['latin']});
const SANS = `${MONT.fontFamily}, Montserrat, Helvetica, Arial, sans-serif`;
const SERIF = SANS; // single sans family: no serif/italic anywhere
const GLOW = '0 0 18px rgba(255,255,255,.45)';
const cyanGlow = `0 0 22px ${BRAND.cyan}aa, 0 0 6px ${BRAND.cyan}66`;
const D = 'talk60v2/';
const cubicOut = Easing.out(Easing.cubic);

const useSerif = () => undefined;

export type Props = {ratio: '1x1' | '4x5'; preview?: boolean; ctaVoice?: string};
const sec = (f: number) => f / 30;

/* ---------- text atoms ---------- */
const reveal = (f: number, startF: number, len = 6) => {
  const p = prog(f, startF, startF + len, easeOut);
  // opacity stays 1 while active: the pop is carried by rise + blur only
  return {opacity: f < startF ? 0 : 1, transform: `translateY(${(1 - p) * 14}px) scale(${0.94 + 0.06 * p})`, filter: `blur(${(1 - p) * 5}px)`};
};
const STROKE = '#140d08';
const GLASS_TXT = 'linear-gradient(90deg, #7fb6ff, #b79bff)';
const cap2 = `0 2px 10px rgba(0,0,0,.45)`;
const SW = '1px'; // text stroke <= 1px everywhere; depth comes from the soft shadow
/** caption word: white fill + 2px dark stroke (paint-order) + glow; accent words = glass-blue gradient text over a stroked copy */
const Word: React.FC<{w: string; fs: number; style?: React.CSSProperties; forceKey?: boolean; plain?: boolean}> = ({w, fs, style, forceKey, plain}) => {
  const key = forceKey ?? isKey(w);
  const base: React.CSSProperties = key
    ? {fontFamily: SANS, fontWeight: 800, fontSize: fs, textTransform: 'uppercase', letterSpacing: '0.01em'}
    : {fontFamily: SANS, fontWeight: 700, fontSize: fs};
  if (plain) return <span style={{...base, color: '#fff', textShadow: GLOW, ...style}}>{w}</span>;
  const stroked: React.CSSProperties = {...base, WebkitTextStroke: SW + ' ' + STROKE, paintOrder: 'stroke fill', textShadow: cap2};
  if (!key) return <span style={{...stroked, color: '#fff', ...style}}>{w}</span>;
  return (
    <span style={{position: 'relative', display: 'inline-block'}}>
      <span style={{...stroked, color: STROKE, ...style}}>{w}</span>
      <span style={{...base, position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', backgroundImage: GLASS_TXT, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 0 10px rgba(110,150,255,.7))', ...style}}>{w}</span>
    </span>
  );
};

/** the ONE caption track: scheduler groups (10-20 chars), per-word entry translateY 40->0 + opacity + blur 12->0, 8 f easeOutCubic, 4 f before the word */
const CapWord: React.FC<{w: string; key2?: boolean; filler?: boolean; f: number; startF: number; fs: number}> = ({w, key2, filler, f, startF, fs: fs0}) => {
  const p = prog(f, startF - 4, startF + 4, cubicOut);
  const fs = fs0 * (key2 ? 1.35 : filler ? 0.85 : 1);
  return (
    <span style={{position: 'relative', display: 'inline-block', padding: key2 ? `${fs * 0.05}px ${fs * 0.22}px` : `${fs * 0.05}px 0`, opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 12}px)`}}>
      {key2 && <span style={{position: 'absolute', inset: 0, borderRadius: fs * 0.24, background: 'linear-gradient(180deg, rgba(255,255,255,.2), rgba(124,196,255,.12))', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,.28)'}} />}
      <span style={{position: 'relative', fontFamily: SANS, fontWeight: key2 ? 800 : 700, fontSize: fs, lineHeight: 1.1, letterSpacing: '0.005em', color: key2 ? '#7cc4ff' : filler ? 'rgba(255,255,255,.82)' : '#fff', textShadow: '0 2px 18px rgba(0,0,0,0.55)'}}>{w}</span>
    </span>
  );
};
/** ONE plate+row for every body caption: plate hugs the text (fixed 10/22 padding), the whole group enters together (8 f, from 4 f before the first word) */
const CapRow: React.FC<{items: {w: string; key?: boolean; filler?: boolean}[]; startF: number; y: number}> = ({items, startF, y}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const r = width === 1080 && height === 1350 ? '4x5' : '1x1';
  const fs = 68 * width / 1080, k = width / 1080, p0 = prog(f, startF - 4, startF + 4, cubicOut);
  return (
    <div style={{position: 'absolute', left: '5%', right: '5%', top: boxTop(r) + width * y, transform: 'translateY(-50%)', display: 'flex', justifyContent: 'center'}}>
      <div style={{position: 'relative', display: 'flex', flexWrap: 'nowrap', alignItems: 'center', width: 'fit-content', gap: `0 ${fs * 0.26}px`, padding: `${10 * k}px ${22 * k}px`}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 18 * k, background: 'rgba(10,12,20,0.38)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)', opacity: p0, transform: `translateY(${(1 - p0) * 40}px)`}} />
        {items.map((it, i) => <CapWord key={i} w={it.w} key2={it.key} filler={it.filler} f={f} startF={startF} fs={fs} />)}
      </div>
    </div>
  );
};
const Captions: React.FC<{y: number}> = ({y}) => {
  const f = useCurrentFrame();
  const g = groupAt(f); if (!g) return null;
  return <CapRow y={y} startF={E(g.words[0].s) * 30} items={g.words.map((w) => ({w: w.t.replace(/[.,?]$/, ''), key: isKey(w.t), filler: !isKey(w.t) && isFunc(w.t)}))} />;
};

/** big phrase with blue GLASS bars behind words: sweep in 14 f at the word, hold until phrase end + .25 s, out 12 f */
const BigPhrase: React.FC<{words: W[]; top: number; fs: number; bar?: number[] | 'all'; holdEndSec: number}> = ({words, top, fs, bar, holdEndSec}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const r = width === 1080 && height === 1350 ? '4x5' : '1x1';
  const endF = holdEndSec * 30, outP = prog(f, endF, endF + 12, Easing.inOut(Easing.cubic)), out = 1 - outP;
  if (f > endF + 13) return null;
  return (
    <div style={{position: 'absolute', left: '5%', right: '5%', top: boxTop(r) + width * top, textAlign: 'center', opacity: out, transform: `translateY(${outP * 10}px)`, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', rowGap: fs * 0.22}}>
      {words.map((w, i) => {
        const on = bar === 'all' || (bar ?? []).includes(i);
        const sweep = on ? prog(f, E(w.s) * 30, E(w.s) * 30 + 14, Easing.out(Easing.cubic)) : 0;
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block', padding: `${fs * 0.06}px ${fs * 0.2}px`, ...reveal(f, E(w.s) * 30)}}>
            {on && <span style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(56,140,255,.55), rgba(120,90,255,.45))', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,.35)', boxShadow: '0 0 26px rgba(80,130,255,.45), 0 6px 22px rgba(40,60,160,.35)', borderRadius: fs * 0.2, clipPath: `inset(-20px ${(1 - sweep) * 100}% -20px 0)`}} />}
            <span style={{position: 'relative'}}><Word w={w.t.replace(/[.,?]$/, '')} fs={fs} plain forceKey={on ? true : undefined} style={on ? {fontWeight: 800, color: '#fff', textShadow: '0 2px 10px rgba(10,20,80,.55)'} : {WebkitTextStroke: SW + ' ' + STROKE, paintOrder: 'stroke fill', textShadow: cap2}} /></span>
          </span>
        );
      })}
    </div>
  );
};

/* ---------- moment 1: hook = glassmorphism plate at chest height, LASER fade-in (cyan line sweeps L->R revealing the text) ---------- */
const TXT_SH = '0 2px 10px rgba(0,0,0,.45), 0 0 8px rgba(120,200,255,.35)';
const Hook: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const r = width === 1080 && height === 1350 ? '4x5' : '1x1';
  const t0 = M.hook[0] * 30, e0 = M.hook[1] * 30; const s = width / 1080;
  const plate = prog(f, t0 - 3, t0 + 6, easeOut), laser = prog(f, t0 + 2, t0 + 14, Easing.inOut(Easing.cubic)), out = 1 - prog(f, e0, e0 + 8, Easing.inOut(Easing.cubic));
  if (!inSpec('hook', f)) return null;
  const fs = 50 * s;
  const line = Math.min(1, Math.min(laser * 8, (1 - laser) * 8));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: boxTop(r) + width * 0.64, display: 'flex', justifyContent: 'center', opacity: plate * out, transform: `translateY(${(1 - plate) * 16}px)`}}>
      <div style={{padding: `${22 * s}px ${34 * s}px`, borderRadius: 22 * s, background: 'rgba(255,255,255,.12)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', border: '1px solid rgba(255,255,255,.3)', boxShadow: '0 12px 40px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.25)'}}>
        <div style={{position: 'relative', whiteSpace: 'nowrap', display: 'flex', alignItems: 'baseline', gap: fs * 0.3, lineHeight: 1.1}}>
          <div style={{display: 'flex', alignItems: 'baseline', gap: fs * 0.3, clipPath: `inset(-30px ${(1 - laser) * 100}% -30px -10px)`, color: '#fff', textShadow: TXT_SH}}>
            <span style={{fontFamily: SANS, fontWeight: 800, fontSize: fs}}>AI</span>
            <span style={{fontFamily: SANS, fontWeight: 700, fontSize: fs, letterSpacing: '0.02em'}}>is not going to</span>
            <span style={{fontFamily: SANS, fontWeight: 800, fontSize: fs}}>replace us</span>
          </div>
          <div style={{position: 'absolute', top: -14 * s, bottom: -14 * s, left: `${laser * 100}%`, width: 3 * s, opacity: line, background: 'linear-gradient(180deg, rgba(120,230,255,0), #a8f0ff 20%, #fff 50%, #a8f0ff 80%, rgba(120,230,255,0))', boxShadow: '0 0 12px 2px rgba(80,210,255,.85), 0 0 28px 6px rgba(80,210,255,.35)', borderRadius: 3}} />
        </div>
      </div>
    </div>
  );
};

/* repeat hook (32.8-35.2): ONE clean single-line phrase, measured gaps, one glass chip behind 'replace' only (same layer, no duplicated text) */
const HookLine: React.FC<{words: W[]; holdEndSec: number}> = ({words, holdEndSec}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const r = width === 1080 && height === 1350 ? '4x5' : '1x1'; const s = width / 1080;
  const endF = holdEndSec * 30, outP = prog(f, endF, endF + 6, Easing.inOut(Easing.cubic));
  if (!inSpec('hook2', f)) return null;
  const fs = 52 * s;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: boxTop(r) + width * 0.655, display: 'flex', justifyContent: 'center', opacity: 1 - outP, transform: `translateY(${outP * 10}px)`}}>
      <div style={{display: 'flex', flexWrap: 'nowrap', alignItems: 'baseline', whiteSpace: 'nowrap', columnGap: fs * 0.3}}>
        {words.map((w, i) => {
          const t = w.t.replace(/[.,?]$/, ''), isR = t.toLowerCase() === 'replace', ai = t === 'AI';
          const p = prog(f, E(w.s) * 30, E(w.s) * 30 + 8, easeOut), sweep = isR ? prog(f, E(w.s) * 30, E(w.s) * 30 + 12, Easing.out(Easing.cubic)) : 0;
          return (
            <span key={i} style={{position: 'relative', display: 'inline-block', padding: isR ? `${fs * 0.04}px ${fs * 0.18}px` : 0, margin: isR ? `0 ${-fs * 0.18}px` : 0, opacity: f < E(w.s) * 30 ? 0 : 1, transform: `translateY(${(1 - p) * 12}px)`}}>
              {isR && <span style={{position: 'absolute', inset: 0, borderRadius: fs * 0.22, background: 'linear-gradient(90deg, rgba(56,140,255,.5), rgba(120,90,255,.4))', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,.35)', boxShadow: '0 4px 20px rgba(60,90,220,.35)', clipPath: `inset(-10px ${(1 - sweep) * 100}% -10px 0)`}} />}
              <span style={{position: 'relative', color: '#fff', textShadow: cap2, ...(ai ? {fontFamily: SANS, fontSize: fs, fontWeight: 800, letterSpacing: '0.02em'} : {fontFamily: SANS, fontWeight: isR ? 800 : 700, fontSize: fs, letterSpacing: '0.02em'})}}>{t}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- moment 2: lower third (left edge = white line; text starts 16px right of it) ---------- */
const LowerThird: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const r = width === 1080 && height === 1350 ? '4x5' : '1x1';
  const s = width / 1080, a = Math.round(T.ltIn * 30), o = Math.round(T.ltOut * 30);
  const fw = (x: number, y: number) => prog(f, a + x, a + y, easeOut);
  const rv = (x: number, y: number) => 1 - prog(f, o + x, o + y, Easing.inOut(Easing.cubic));
  const IN = LT_IN_F, OUT = LT_OUT_F;
  const dot = Math.min(fw(0, 5), rv(OUT - 5, OUT)), line = Math.min(fw(3, 9), rv(OUT - 9, OUT - 3)), photo = Math.min(fw(4, 11), rv(2, 9)), text = Math.min(fw(6, IN), rv(0, 8));
  if (!inSpec('idLT', f)) return null;
  const R = 44 * s, LH = 96 * s;
  return (
    <div style={{position: 'absolute', left: width * 0.06, top: boxTop(r) + width * 0.60, height: LH, display: 'flex', alignItems: 'center'}}>
      <Img src={staticFile(D + 'founder.jpg')} style={{width: R * 2, height: R * 2, borderRadius: '50%', objectFit: 'cover', border: `${3 * s}px solid #fff`, boxShadow: '0 0 20px rgba(255,255,255,.3)', transform: `scale(${photo})`, opacity: photo, marginRight: 16 * s}} />
      <div style={{position: 'relative', width: 5 * s, height: LH}}>
        <div style={{position: 'absolute', bottom: 0, left: 0, width: 5 * s, height: Math.max(5 * s, LH * line), borderRadius: 4, background: '#fff', boxShadow: '0 0 12px rgba(255,255,255,.8)', transform: `scale(${dot})`, transformOrigin: 'bottom'}} />
      </div>
      <div style={{marginLeft: 16 * s, clipPath: `inset(-10px ${(1 - text) * 100}% -10px 0)`, opacity: text, transform: `translateX(${(text - 1) * 40}px)`}}>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 46 * s, color: '#fff', whiteSpace: 'nowrap', lineHeight: 1.08, WebkitTextStroke: `${SW} ${STROKE}`, paintOrder: 'stroke fill', textShadow: cap2}}>Aminur Rahman Noor</div>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 34 * s, color: '#d6efff', whiteSpace: 'nowrap', marginTop: 4 * s, WebkitTextStroke: `${SW} ${STROKE}`, paintOrder: 'stroke fill', textShadow: cap2}}>Solo founder · FansaChat</div>
      </div>
    </div>
  );
};

/* ---------- moment 4: brand (frame zooms to .72; logo + wordmark ABOVE the frame) ---------- */
const Brand: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const r: Ratio = width === 1080 && height === 1350 ? '4x5' : '1x1';
  const a = M.brand[0] * 30 + 10, e = M.brand[1] * 30 - 4;
  const p = prog(f, a, a + 12), q = prog(f, a + 5, a + 17), out = 1 - prog(f, e - 6, e);
  if (!inSpec('brand', f)) return null;
  const L = brandLockupRect(r), sz = 104 * width / 1080;
  return (
    <div style={{position: 'absolute', left: L.x0, width: L.x1 - L.x0, top: L.y0, height: L.y1 - L.y0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22 * width / 1080, opacity: out}}>
      <Img src={staticFile(D + 'logo-fansa.png')} style={{width: sz, height: sz, objectFit: 'contain', opacity: p, transform: `scale(${0.9 + 0.1 * p})`, filter: `blur(${(1 - p) * 16}px) drop-shadow(0 0 18px ${BRAND.cyan}66)`}} />
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 82 * width / 1080, color: '#0d1330', textShadow: '0 2px 18px rgba(70,110,255,.28)', opacity: q, transform: `scale(${0.9 + 0.1 * q})`, filter: `blur(${(1 - q) * 16}px)`}}>FansaChat</div>
    </div>
  );
};

/* ---------- moment 5: "If not," + HOW IS IT POSSIBLE? (founder's words, word-synced) ---------- */
const HowTitle: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const e = HOW_END;
  if (!inSpec('how', f)) return null;
  const out = 1 - prog(f, e - 4, e);
  const y = (height - width * 0.68) / 4;
  const fs = width * 0.056;
  const wd = [{t: 'HOW', s: 24.3}, {t: 'IS', s: 24.6}, {t: 'IT', s: 24.8}, {t: 'POSSIBLE?', s: 24.9}]; // reading order, source seconds of the founder's words
  const rv = (sx: number) => { const p = prog(f, E(sx) * 30 - 2, E(sx) * 30 + 6); return {opacity: p, transform: `translateY(${(1 - p) * 14}px)`, filter: `blur(${(1 - p) * 8}px)`}; };
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: Math.max(y, fs * 0.8), transform: 'translateY(-50%)', textAlign: 'center', opacity: out, display: 'flex', justifyContent: 'center', alignItems: 'baseline', whiteSpace: 'nowrap', columnGap: fs * 0.26}}>
      <span style={{...rv(22.6), fontFamily: SANS, fontWeight: 700, fontSize: fs, color: '#0d1330', textShadow: '0 2px 18px rgba(70,110,255,.28)', marginRight: fs * 0.1}}>And if not,</span>
      {wd.map((w, i) => <span key={i} style={{...rv(w.s), fontFamily: SANS, fontWeight: 800, fontSize: fs, backgroundImage: GLASS_TXT, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent'}}>{w.t}</span>)}
    </div>
  );
};

/* ---------- moment 6: NO. (chest) ---------- */
const BigNo: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const r = width === 1080 && height === 1350 ? '4x5' : '1x1';
  const a = spec('no').a, e = M.repeatNO[1] * 30 + 8;
  if (!inSpec('no', f)) return null;
  const p = prog(f, a, a + 6, easeOut), out = 1 - prog(f, e - 6, e);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: boxTop(r) + width * 0.75, transform: `translateY(-50%) scale(${1.3 - 0.3 * p})`, textAlign: 'center', opacity: Math.max(p * out, 0.001), fontFamily: SANS, fontWeight: 800, fontSize: width * 0.25, lineHeight: 1, letterSpacing: '-0.03em', color: '#fff', WebkitTextStroke: `${SW} ${STROKE}`, paintOrder: 'stroke fill', textShadow: `0 2px 10px rgba(0,0,0,.45), 0 0 ${width * 0.05}px rgba(255,255,255,.5), 0 0 ${width * 0.12}px ${BRAND.violet}`}}>NO.</div>
  );
};

/* ---------- moment 8: manual task (caption + capsule + gear) ---------- */
const ManualTask: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const r = width === 1080 && height === 1350 ? '4x5' : '1x1';
  const a = spec('manual').a + 4, e = Math.round(T.manual[1] * 30);
  if (!inSpec('manual', f)) return null;
  const p = prog(f, a, a + 8, easeOut), out = 1 - prog(f, e, e + 8);
  const fs = 58 * width / 1080, s = width / 1080, bt = boxTop(r);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out}}>
      <CapRow y={0.68} startF={a} items={[{w: 'manual task', key: true}]} />
      <div style={{position: 'absolute', left: width * 0.73, top: bt + width * 0.42}}><GearOrbit start={a} size={width * 0.2} /></div>
    </div>
  );
};

/* ---------- finale ---------- */
const Sparkle: React.FC<{x: number; y: number; d: number; sz: number}> = ({x, y, d, sz}) => {
  const f = useCurrentFrame(); const k = Math.max(0, Math.sin(((f - d) / 14) * Math.PI)); const on = f > d && f < d + 14;
  return <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: sz, height: sz, opacity: on ? k : 0, transform: `translate(-50%,-50%) rotate(${k * 90}deg) scale(${k})`, background: 'radial-gradient(circle, #fff 0%, rgba(255,255,255,0) 60%)', clipPath: 'polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%)', filter: `drop-shadow(0 0 8px ${BRAND.cyan})`}} />;
};
const Final: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const r = width === 1080 && height === 1350 ? '4x5' : '1x1';
  const a = M.automate * 30;
  if (!inSpec('automate', f)) return null;
  const p = prog(f, a, a + 12, easeOut), q = prog(f, a + 6, a + 18, easeOut), out = 1 - prog(f, TALK_SEC * 30 - 4, TALK_SEC * 30);
  const fs = width * 0.115, bt = boxTop(r);
  const st = {WebkitTextStroke: `${SW} ${STROKE}`, paintOrder: 'stroke fill'} as React.CSSProperties;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: bt + width * 0.73, transform: 'translateY(-50%)', textAlign: 'center', lineHeight: 1}}>
        <div style={{...st, fontFamily: SANS, fontWeight: 800, fontSize: fs, color: '#fff', textTransform: 'uppercase', opacity: Math.max(p, 0.001), transform: `scale(${1.15 - 0.15 * p})`, filter: `blur(${(1 - p) * 14}px)`, textShadow: `0 0 ${fs * 0.2}px rgba(255,255,255,.5), 0 0 ${fs * 0.5}px ${BRAND.cyan}`}}>Automate</div>
        <div style={{...st, fontFamily: SANS, fontWeight: 800, textTransform: 'uppercase', fontSize: fs * 0.8, color: '#fff', opacity: Math.max(q, 0.001), transform: `translateY(${(1 - q) * 16}px)`, textShadow: `0 0 ${fs * 0.2}px rgba(255,255,255,.5), 0 0 ${fs * 0.5}px ${BRAND.violet}`}}>that.</div>
      </div>
      {[[22, 62, 3, 70], [78, 60, 6, 90], [70, 84, 9, 60], [28, 84, 12, 80], [50, 62, 15, 50], [86, 76, 18, 60]].map(([x, y, d, sz], i) => <Sparkle key={i} x={x} y={(bt + width * y / 100) / height * 100} d={a + d} sz={sz * width / 1080} />)}
    </div>
  );
};


/* ---------- backgrounds ---------- */
const StripeBg: React.FC<{tv?: number}> = ({tv = 0}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{background: 'repeating-linear-gradient(90deg, #17171d 0px, #17171d 54px, #0c0c10 54px, #0c0c10 108px)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(95,212,255,.08), rgba(0,0,0,.0) 55%)'}} />
    {tv > 0.01 && <AbsoluteFill style={{opacity: Math.min(1, tv)}}>
      <AbsoluteFill style={{background: '#f3f2ee'}} />
      <AbsoluteFill style={{mixBlendMode: 'multiply'}}>
        <Loop durationInFrames={300}><OffthreadVideo src={staticFile(D + 'refs/yt_Z0hCxcGvX2E.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'invert(1) contrast(1.15)'}} /></Loop>
      </AbsoluteFill>
    </AbsoluteFill>}
    <AbsoluteFill style={{background: `radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,${(0.7 * (1 - 0.75 * Math.min(1, tv))).toFixed(2)}) 100%)`}} />
  </AbsoluteFill>
);

/* ---------- audio slot ---------- */
const CtaVoice: React.FC<{src?: string}> = ({src}) => {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (!src) return;
    const h = delayRender('cta voice probe');
    fetch(staticFile(src), {method: 'HEAD'}).then((r) => {setOk(r.ok && /audio|octet|wav/i.test(r.headers.get('content-type') || '')); continueRender(h);}).catch(() => continueRender(h));
  }, [src]);
  return ok && src ? <Audio src={staticFile(src)} volume={1} /> : null;
};

const Cta: React.FC<{props: Props}> = ({props}) => {
  // loop ending: founder line "That's part one. Stick around, 'cause I mean it -" flows into the opening "AI is not going to replace us."
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const s = width / 1080;
  const p1 = prog(f, 0, 12), chip = prog(f, 28, 42), out = 1 - prog(f, CTA_SEC * 30 - 8, CTA_SEC * 30);
  const rise = (p: number): React.CSSProperties => ({opacity: p * out, transform: `translateY(${(1 - p) * 22}px)`, filter: `blur(${(1 - p) * 8}px)`});
  return (
    <AbsoluteFill>
      <StripeBg tv={1} />
      <TransOverlay f={f} evs={[{kind: 'leak', at: 0, len: 12}]} />
      <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.40, transform: 'translateY(-50%)', textAlign: 'center', lineHeight: 1.05}}>
        <div style={{...rise(p1), fontFamily: SANS, fontWeight: 700, fontSize: 110 * s, color: '#0d1330', textShadow: '0 2px 18px rgba(70,110,255,.28)'}}>Part</div>
        <div style={{...rise(p1), fontFamily: SANS, fontWeight: 800, fontSize: 200 * s, backgroundImage: GLASS_TXT, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent'}}>ONE</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.66, display: 'flex', justifyContent: 'center', ...rise(chip)}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 14 * s, padding: `${20 * s}px ${38 * s}px`, borderRadius: 999, background: 'linear-gradient(90deg, rgba(56,140,255,.9), rgba(120,90,255,.85))', border: '1.5px solid rgba(255,255,255,.55)', boxShadow: '0 10px 30px rgba(60,80,200,.35), inset 0 1px 0 rgba(255,255,255,.5)', fontFamily: SANS, fontWeight: 800, fontSize: 38 * s, color: '#fff', whiteSpace: 'nowrap'}}>Follow for Part 2</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.80, textAlign: 'center', opacity: chip * out * 0.8, fontFamily: SANS, fontWeight: 700, fontSize: 32 * s, color: '#2a3460'}}>fansachat.com</div>
    </AbsoluteFill>
  );
};

/* ---------- intro (v3.4): zoom-blur + light-leak sweep, no pixelation ---------- */
const INTRO_F = 14;
const introP = (f: number) => prog(f, 0, INTRO_F, Easing.out(Easing.cubic));
const IntroLeak: React.FC<{f: number}> = ({f}) => {
  if (f >= 10) return null;
  const p = f / 10, c = -30 + 160 * p;
  return <AbsoluteFill style={{mixBlendMode: 'screen', opacity: 0.6 * Math.sin(Math.PI * p), background: `linear-gradient(100deg, transparent ${c - 30}%, rgba(255,250,235,1) ${c}%, transparent ${c + 30}%)`}} />;
};

/* ---------- section transitions (v3.3): stage-level, each with an SFX cue in words.ts ---------- */
const TR: TEv[] = [
  {kind: 'zoom', at: Math.round(E(8.5) * 30) - 2, len: 10, flash: 3}, // intro punch on 'Hello everyone'
  {kind: 'glitch', at: Math.round(E(8.5) * 30) - 2, len: 2},
  {kind: 'whip', at: Math.round(E(22.6) * 30) - 8, len: 8, dir: 1}, // before 'If not'
  {kind: 'zoom', at: Math.round(E(31.2) * 30) - 4, len: 10}, // before 'NO.'
  {kind: 'leak', at: calEnd - 6, len: 12}, // out of calendar
  {kind: 'glitch', at: Math.round(TALK_SEC * 30) - 2, len: 2}, // into Part ONE
];
/* ---------- main ---------- */
export const Talk60v2: React.FC<Props> = (props) => {
  useSerif();
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const is45 = props.ratio === '4x5';
  const xf = frameXf(f, props.ratio);
  const ht = howT(f), bt = Math.max(0, brandT(f));
  const ip = introP(f); // 0 -> 1 over 14 f: footage scale 1.25 -> 1, blur 14 -> 0
  const cam = xf.cam;
  const zoomed = Math.max(ht, bt);
  const inCal = f >= CAL.c0 && f < calEnd;
  const kk = calK(f), cc = calCam(f);
  const whip = Math.sin(Math.PI * prog(f, M.howBack * 30, M.howBack * 30 + 10)) + Math.sin(Math.PI * prog(f, M.how[0] * 30, M.how[0] * 30 + 14)) * 0.5;
  const shake = f >= M.hook[0] * 30 && f < M.hook[0] * 30 + 6 ? (f % 2 ? 7 : -9) : 0;
  const boxTopPx = boxTop(props.ratio);
  const tag = WORDS.filter((w) => w.s >= 10.5 && w.s <= 12.5), hk2 = WORDS.filter((w) => w.s >= 32.8 && w.s <= 35.2);
  const cuePlay = props.preview !== false;
  const radius = inCal ? Math.max(is45 ? 28 : 0, 64 * kk) : is45 ? 28 : 28 * zoomed;
  const framed = is45 || zoomed > 0.01 || inCal;
  const bw = inCal ? 2 / Math.max(0.3, cc.s) : Math.max(1, 2 * (is45 ? 1 : zoomed));
  const glowPx = inCal ? 50 * kk : is45 ? 36 : 50 * zoomed;
  const boxStyle = (s: number, tx: number, ty: number): React.CSSProperties => ({position: 'absolute', left: 0, top: boxTopPx, width, height: width, transform: `translate(${tx}px, ${ty}px) scale(${s})`, borderRadius: radius, overflow: 'hidden', background: '#000', border: framed ? `${bw}px solid ${BRAND.cyan}66` : 'none', boxShadow: framed ? `0 0 ${glowPx}px ${BRAND.cyan}55` : 'none'});
  const footage = (withFx: boolean) => (
    <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 38%', transform: `scale(${cam * (withFx ? 1 + 0.25 * (1 - ip) : 1)}) translateX(${shake}px)`, filter: whip > 0.02 || (withFx && ip < 1) ? `blur(${Math.max(whip * 14, withFx ? 14 * (1 - ip) : 0)}px)` : undefined}}>
      <div style={{position: 'absolute', inset: 0, }}>
        {SEGS.map((g, i) => {
          const from = Math.round(g.at * 30), next = i + 1 < SEGS.length ? Math.round(SEGS[i + 1].at * 30) : Math.round(TALK_SEC * 30);
          return (
            <Sequence key={i} from={from} durationInFrames={Math.max(1, next - from)} layout="none">
              <AbsoluteFill><OffthreadVideo src={staticFile(D + 'footage.mp4')} startFrom={Math.round(g.s * 30)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></AbsoluteFill>
            </Sequence>
          );
        })}
      </div>
      {withFx && <IntroLeak f={f} />}
      {withFx && <VirtualRoom f={f} />}
    </div>
  );
  const fxs = stageFx(f, TR);
  const rgbF = fxs.rgb ? 'drop-shadow(-7px 0 0 rgba(255,40,80,.85)) drop-shadow(7px 0 0 rgba(30,225,255,.85))' : '';
  const stageFilter = [fxs.blurX > 0.5 ? 'url(#mbx)' : '', rgbF].filter(Boolean).join(' ') || undefined;
  const card = (wx: number, wy: number) => ({s: cc.s, tx: (wx - cc.cx) * cc.s, ty: (wy - cc.cy) * cc.s});
  const fc = card(0, 0), cal = card(CAL.dx, 0);
  const calBlur = `${Math.min(40, Math.abs(cc.vx) * 0.18).toFixed(1)} ${Math.min(40, Math.abs(cc.vy) * 0.18).toFixed(1)}`;
  const calFlash = inCal ? (f === CAL.c0 + CAL.outEnd ? 0.4 : f === CAL.c0 + CAL.outEnd + 1 ? 0.2 : 0) : 0;
  return (
    <AbsoluteFill style={{background: '#0a0a0e'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id="calmb" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={calBlur} /></filter></svg>
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id="mbx" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation={`${fxs.blurX} 0`} /></filter></svg>
      <AbsoluteFill style={{transform: `translateX(${fxs.tx}px) scale(${fxs.scale})`, filter: stageFilter}}>
      <StripeBg tv={Math.max(zoomed, kk)} />
      {inCal ? (
        <div style={{position: 'absolute', inset: 0, transform: `rotate(${cc.rot}deg)`, filter: 'url(#calmb)'}}>
          {cc.oF > 0.001 && <div style={{position: 'absolute', inset: 0, opacity: cc.oF, transform: `scale(${0.9 + 0.1 * cc.oF})`}}><div style={boxStyle(fc.s, fc.tx, fc.ty)}>{footage(false)}</div></div>}
          {cc.oC > 0.001 && <div style={{position: 'absolute', inset: 0, opacity: cc.oC, transform: `scale(${0.9 + 0.1 * cc.oC})`}}><div style={{...boxStyle(cal.s, cal.tx, cal.ty), background: '#f7f8fc'}}><CalendarUI local={f - CAL.c0 - CAL.ui} w={width} h={width} /></div></div>}
        </div>
      ) : (
        <div style={boxStyle(xf.s, xf.tx, xf.ty)}>{footage(true)}</div>
      )}
      </AbsoluteFill>
      <TransOverlay f={f} evs={TR} />
      {calFlash > 0 && <AbsoluteFill style={{background: '#fff', opacity: calFlash, pointerEvents: 'none'}} />}
      <Sequence from={0} durationInFrames={Math.round(TALK_SEC * 30)} layout="none">
        <Captions y={0.68} />
        <Hook />
        <LowerThird />
        <BigPhrase words={tag} top={0.74} fs={52 * width / 1080} bar="all" holdEndSec={T.barTag[1]} />
        <Brand />
        <HowTitle />
        <BigNo />
        <HookLine words={hk2} holdEndSec={HOOK2_HOLD} />
        <ManualTask />
        <Final />
      </Sequence>
      <Sequence from={Math.round(TALK_SEC * 30)} durationInFrames={CTA_SEC * 30} layout="none"><Cta props={props} /></Sequence>
      {cuePlay && CUES.map((c, i) => <Sequence key={i} from={Math.round(c.at * 30)} layout="none"><Audio src={staticFile(D + 'sfx/' + c.file)} volume={c.vol} onError={() => undefined} /></Sequence>)}
    </AbsoluteFill>
  );
};
export const TOTAL_FRAMES = Math.round((TALK_SEC + CTA_SEC) * 30);
void random; void interpolate; void wordAt; void MUSIC;
