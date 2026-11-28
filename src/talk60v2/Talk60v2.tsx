import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Img, Loop, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as loadMont} from '@remotion/google-fonts/Montserrat';
import {GROUPS, HOOK2_HOLD, groupAt, inSpec, spec} from './schedule';
import {BRAND, CTA_SEC, CUES, E, M, MUSIC, PHRASES, SEGS, TALK_SEC, W, WORDS, isKey, wordAt} from './words';
import {easeOut, prog} from './fx/util';
import {CAL, CHEST, HIDE, LT_IN_F, LT_OUT_F, T, boxTop, brandLockupRect, calCam, calEnd, calK, frameXf, howT, brandT, Ratio} from './layout';
import {CAP, CalendarUI, Capsule} from './fx/Calendar';
import {GearOrbit} from './fx/Gear';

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
const CapWord: React.FC<{w: string; key2?: boolean; f: number; startF: number; fs: number}> = ({w, key2, f, startF, fs}) => {
  const p = prog(f, startF - 4, startF + 4, cubicOut);
  return (
    <span style={{position: 'relative', display: 'inline-block', padding: key2 ? `${fs * 0.05}px ${fs * 0.22}px` : `${fs * 0.05}px 0`, opacity: p, transform: `translateY(${(1 - p) * 40}px)`, filter: `blur(${(1 - p) * 12}px)`}}>
      {key2 && <span style={{position: 'absolute', inset: 0, borderRadius: fs * 0.24, background: 'linear-gradient(180deg, rgba(255,255,255,.2), rgba(124,196,255,.12))', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,.28)'}} />}
      <span style={{position: 'relative', fontFamily: SANS, fontWeight: key2 ? 800 : 700, fontSize: fs, lineHeight: 1.1, letterSpacing: '0.005em', ...(key2 ? {color: '#7cc4ff'} : {backgroundImage: 'linear-gradient(180deg, #ffffff, #e6e9f2)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent'})}}>{w}</span>
    </span>
  );
};
const Captions: React.FC<{y: number}> = ({y}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const r = width === 1080 && height === 1350 ? '4x5' : '1x1';
  const g = groupAt(f); if (!g) return null;
  const fs = 68 * width / 1080;
  return (
    <div style={{position: 'absolute', left: '5%', right: '5%', top: boxTop(r) + width * y, transform: 'translateY(-50%)', textAlign: 'center', display: 'flex', flexWrap: 'nowrap', justifyContent: 'center', alignItems: 'center', gap: `0 ${fs * 0.26}px`, filter: 'drop-shadow(0 8px 24px rgba(0,0,0,.45)) drop-shadow(0 0 12px rgba(255,255,255,.2))'}}>
      {g.words.map((w, i) => <CapWord key={i} w={w.t.replace(/[.,?]$/, '')} key2={isKey(w.t)} f={f} startF={E(w.s) * 30} fs={fs} />)}
    </div>
  );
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
  const endF = holdEndSec * 30, outP = prog(f, endF, endF + 12, Easing.inOut(Easing.cubic));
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
  const a = M.brand[0] * 30 + 10, e = M.brand[1] * 30;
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
  const e = M.howBack * 30;
  if (!inSpec('how', f)) return null;
  const out = 1 - prog(f, e - 6, e);
  const y = (height - width * 0.68) / 4;
  const fs = width * 0.056;
  const wd = [{t: 'HOW', s: 24.3}, {t: 'IS', s: 24.6}, {t: 'IT', s: 24.8}, {t: 'POSSIBLE?', s: 24.9}]; // reading order, source seconds of the founder's words
  const rv = (sx: number) => { const p = prog(f, E(sx) * 30, E(sx) * 30 + 9); return {opacity: p, transform: `translateY(${(1 - p) * 14}px)`, filter: `blur(${(1 - p) * 8}px)`}; };
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: Math.max(y, fs * 0.8), transform: 'translateY(-50%)', textAlign: 'center', opacity: out, display: 'flex', justifyContent: 'center', alignItems: 'baseline', whiteSpace: 'nowrap', columnGap: fs * 0.26}}>
      <span style={{...rv(22.8), fontFamily: SANS, fontWeight: 700, fontSize: fs, color: '#0d1330', textShadow: '0 2px 18px rgba(70,110,255,.28)', marginRight: fs * 0.1}}>If not,</span>
      {wd.map((w, i) => <span key={i} style={{...rv(w.s), fontFamily: SANS, fontWeight: 800, fontSize: fs, backgroundImage: GLASS_TXT, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent'}}>{w.t}</span>)}
    </div>
  );
};

/* ---------- moment 6: NO. (chest) ---------- */
const BigNo: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const r = width === 1080 && height === 1350 ? '4x5' : '1x1';
  const a = M.repeatNO[0] * 30 + 4, e = M.repeatNO[1] * 30 + 8;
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
  const a = Math.round(T.manual[0] * 30), e = Math.round(T.manual[1] * 30) + 8;
  if (!inSpec('manual', f)) return null;
  const p = prog(f, a, a + 8, easeOut), out = 1 - prog(f, e, e + 8);
  const fs = 58 * width / 1080, s = width / 1080, bt = boxTop(r);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out}}>
      <div style={{position: 'absolute', left: '5%', right: '5%', top: bt + width * 0.68, transform: `translateY(-50%) translateY(${(1 - p) * 14}px)`, textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: fs * 0.28}}>
        <Word w="every day" fs={fs} /><span style={{fontFamily: SANS, fontSize: fs, color: '#fff', WebkitTextStroke: `${SW} ${STROKE}`, paintOrder: 'stroke fill'}}>·</span><Word w="manual task" fs={fs} forceKey />
      </div>
      <div style={{position: 'absolute', left: width * 0.04, top: bt + width * 0.535, opacity: p, transform: `translateY(${(1 - p) * 14}px) scale(${0.92 + 0.08 * p})`}}>
        <Capsule text="Manual task" grad={CAP.manual} glow="rgba(0,201,167,.45)" scale={s} />
      </div>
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

/* ---------- intro pixel dissolve (SVG feMorphology mosaic, steps 48,24,12,6,3,1 px) + scan-glitch slices + red flash ---------- */
const PIX = [48, 24, 12, 6, 3];
const pixStep = (f: number) => (f < 4 ? 0 : f < 8 ? 1 : f < 12 ? 2 : f < 16 ? 3 : f < 20 ? 4 : -1);
const PixDefs: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    {PIX.map((k) => (
      <filter key={k} id={`px${k}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feFlood x={k / 2 - 1} y={k / 2 - 1} width={2} height={2} />
        <feComposite width={k} height={k} />
        <feTile result="t" />
        <feComposite in="SourceGraphic" in2="t" operator="in" />
        <feMorphology operator="dilate" radius={k / 2} />
      </filter>
    ))}
  </svg>
);
const SLICES = [{a: 3, y0: 22, y1: 30, dx: 14}, {a: 7, y0: 55, y1: 63, dx: -10}, {a: 11, y0: 38, y1: 44, dx: 8}, {a: 15, y0: 70, y1: 77, dx: -6}];
const IntroGlitch: React.FC = () => {
  const f = useCurrentFrame();
  const sl = SLICES.find((x) => f >= x.a && f < x.a + 2);
  const red = f < 12 ? 0.5 * (1 - f / 12) * (f < 2 ? 0.4 : 1) : 0;
  return (
    <>
      {sl && <AbsoluteFill style={{clipPath: `inset(${sl.y0}% 0 ${100 - sl.y1}% 0)`, transform: `translateX(${sl.dx}px)`, filter: 'drop-shadow(-5px 0 0 rgba(255,40,80,.8)) drop-shadow(5px 0 0 rgba(30,225,255,.8))'}}>
        <OffthreadVideo src={staticFile(D + 'footage.mp4')} startFrom={Math.round(SEGS[0].s * 30)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>}
      {red > 0 && <AbsoluteFill style={{background: `rgba(255,30,60,${red})`, mixBlendMode: 'screen'}} />}
    </>
  );
};

/* ---------- virtual steps: echo clones (rembg alpha frames, skipped if the files are missing) ---------- */
const CL = {from: 39.3, a: 39.5, b: 40.4};
const srcOf = (te: number) => { const g = [...SEGS].reverse().find((x) => te >= x.at) ?? SEGS[0]; return g.s + (te - g.at); };
const Clones: React.FC = () => {
  const f = useCurrentFrame(); const [n, setN] = useState(0);
  useEffect(() => {
    const h = delayRender('clones manifest');
    fetch(staticFile(D + 'clones/manifest.json')).then((r) => (r.ok ? r.json() : null)).then((j) => {setN(j?.n ?? 0); continueRender(h);}).catch(() => continueRender(h));
  }, []);
  const a = E(CL.a) * 30, b = E(CL.b) * 30;
  if (!n || f < a || f > b + 8) return null;
  const OFF = [-0.24, 0.24, 0.4], DL = [4, 8, 12], OP = [0.5, 0.38, 0.26];
  return (
    <AbsoluteFill>
      {OFF.map((o, i) => {
        const inP = prog(f, a + i * 3, a + i * 3 + 7), outP = 1 - prog(f, b, b + 8);
        const idx = Math.min(n, Math.max(1, Math.round((srcOf((f - DL[i]) / 30) - CL.from) * 30) + 1));
        return <Img key={i} src={staticFile(D + `clones/${String(idx).padStart(4, '0')}.png`)} onError={() => undefined} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: OP[i] * inP * outP, transform: `translateX(${o * 100 * (0.6 + 0.4 * inP)}%) scale(${0.97 - i * 0.02})`, filter: 'saturate(1.2) hue-rotate(-12deg)'}} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------- 'virtual tasks' world: full-screen cut to the network clip (cover, slow zoom, -15%) ---------- */
const VwCut: React.FC = () => {
  const f = useCurrentFrame();
  const a = E(40.9) * 30, e = E(42.4) * 30;
  if (f < a - 1 || f > e + 1) return null;
  const op = Math.min(prog(f, a, a + 8, Easing.inOut(Easing.cubic)), 1 - prog(f, e - 8, e, Easing.inOut(Easing.cubic)));
  const z = 1 + 0.06 * prog(f, a, e, (x) => x);
  return (
    <AbsoluteFill style={{opacity: op, overflow: 'hidden', background: '#000'}}>
      <OffthreadVideo src={staticFile(D + 'refs/vw_31771.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`}} />
      <AbsoluteFill style={{background: 'rgba(0,0,0,.15)'}} />
    </AbsoluteFill>
  );
};

/* ---------- main ---------- */
export const Talk60v2: React.FC<Props> = (props) => {
  useSerif();
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const is45 = props.ratio === '4x5';
  const xf = frameXf(f, props.ratio);
  const ht = howT(f), bt = Math.max(0, brandT(f));
  const intro = 1 - prog(f, 0, 15, Easing.out(Easing.cubic)); // 0.9 -> 1 landing
  const cam = xf.cam;
  const zoomed = Math.max(ht, bt);
  const inCal = f >= CAL.c0 && f < calEnd;
  const kk = calK(f), cc = calCam(f);
  const whip = Math.sin(Math.PI * prog(f, M.howBack * 30, M.howBack * 30 + 10)) + Math.sin(Math.PI * prog(f, M.how[0] * 30, M.how[0] * 30 + 14)) * 0.5;
  const shake = f >= M.hook[0] * 30 && f < M.hook[0] * 30 + 6 ? (f % 2 ? 7 : -9) : 0;
  const boxTopPx = boxTop(props.ratio);
  const tag = WORDS.filter((w) => w.s >= 10.5 && w.s <= 12.5), hk2 = WORDS.filter((w) => w.s >= 32.8 && w.s <= 35.2);
  const cuePlay = props.preview !== false;
  const ps = pixStep(f);
  const radius = inCal ? Math.max(is45 ? 28 : 0, 64 * kk) : is45 ? 28 : Math.max(28 * zoomed, 28 * intro);
  const framed = is45 || zoomed > 0.01 || intro > 0.01 || inCal;
  const bw = inCal ? 2 / Math.max(0.3, cc.s) : Math.max(1, 2 * (is45 ? 1 : Math.max(zoomed, intro)));
  const glowPx = inCal ? 50 * kk : is45 ? 36 : 50 * Math.max(zoomed, intro);
  const boxStyle = (s: number, tx: number, ty: number): React.CSSProperties => ({position: 'absolute', left: 0, top: boxTopPx, width, height: width, transform: `translate(${tx}px, ${ty}px) scale(${s})`, borderRadius: radius, overflow: 'hidden', background: '#000', border: framed ? `${bw}px solid ${BRAND.cyan}66` : 'none', boxShadow: framed ? `0 0 ${glowPx}px ${BRAND.cyan}55` : 'none'});
  const footage = (withFx: boolean) => (
    <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 38%', transform: `scale(${cam}) translateX(${shake}px)`, filter: whip > 0.02 ? `blur(${whip * 14}px)` : undefined}}>
      <div style={{position: 'absolute', inset: 0, filter: withFx && ps >= 0 ? `url(#px${PIX[ps]})` : undefined, opacity: withFx && f < 8 ? 0.55 + 0.45 * (f / 8) : 1}}>
        {SEGS.map((g, i) => {
          const from = Math.round(g.at * 30), next = i + 1 < SEGS.length ? Math.round(SEGS[i + 1].at * 30) : Math.round(TALK_SEC * 30);
          return (
            <Sequence key={i} from={from} durationInFrames={Math.max(1, next - from)} layout="none">
              <AbsoluteFill><OffthreadVideo src={staticFile(D + 'footage.mp4')} startFrom={Math.round(g.s * 30)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></AbsoluteFill>
            </Sequence>
          );
        })}
      </div>
      {withFx && f < 20 && <Sequence from={0} durationInFrames={20} layout="none"><IntroGlitch /></Sequence>}
      {withFx && <Clones />}
    </div>
  );
  const card = (wx: number, wy: number) => ({s: cc.s, tx: (wx - cc.cx) * cc.s, ty: (wy - cc.cy) * cc.s});
  const fc = card(0, 0), cal = card(CAL.dx, 0), ret = card(CAL.dx, CAL.dy);
  return (
    <AbsoluteFill style={{background: '#0a0a0e'}}>
      <PixDefs />
      <StripeBg tv={Math.max(zoomed, kk)} />
      {inCal ? (
        <>
          <div style={boxStyle(fc.s, fc.tx, fc.ty)}>{footage(false)}</div>
          <div style={{...boxStyle(cal.s, cal.tx, cal.ty), background: '#f7f8fc'}}><CalendarUI local={f - CAL.c0 - CAL.ui} w={width} h={width} /></div>
          {f >= CAL.c0 + 46 && <div style={boxStyle(ret.s, ret.tx, ret.ty)}>{footage(false)}</div>}
        </>
      ) : (
        <div style={boxStyle(xf.s, xf.tx, xf.ty)}>{footage(true)}</div>
      )}
      <VwCut />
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
