import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Img, Loop, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {getInfo as interInfo} from '@remotion/google-fonts/InterTight';
import {BRAND, CTA_SEC, CUES, E, M, MUSIC, PHRASES, SEGS, TALK_SEC, W, WORDS, isKey, wordAt} from './words';
import {easeOut, prog} from './fx/util';
import {CAL, CHEST, HIDE, LT_IN_F, LT_OUT_F, T, boxTop, brandLockupRect, calEnd, calReturn, frameXf, howT, brandT, Ratio} from './layout';
import {CAP, CalendarUI, Capsule} from './fx/Calendar';
import {GearOrbit} from './fx/Gear';

const SANS = `"InterTightX", "Inter Tight", Inter, Helvetica, Arial, sans-serif`;
const SERIF = `"InstrumentSerifI", "Playfair Display", Georgia, serif`;
const GLOW = '0 0 18px rgba(255,255,255,.45)';
const cyanGlow = `0 0 22px ${BRAND.cyan}aa, 0 0 6px ${BRAND.cyan}66`;
const D = 'talk60v2/';
const cubicOut = Easing.out(Easing.cubic);

/** local serif italic (Instrument Serif Italic) */
const useSerif = () => {
  useEffect(() => {
    const h = delayRender('fonts');
    const ff = (fam: string, src: string, d: FontFaceDescriptors) => new FontFace(fam, `url(${src})`, d).load().then((x) => {document.fonts.add(x);}).catch(() => undefined);
    const urls = interInfo().fonts.normal; // Google Fonts (tolerates being offline: falls back to Inter/Helvetica)
    Promise.all([
      ff('InstrumentSerifI', staticFile('fonts/InstrumentSerif-400i.woff2'), {style: 'italic'}),
      ff('InterTightX', (urls['800'] ?? urls['700']).latin, {weight: '700 800'}),
    ]).then(() => continueRender(h));
  }, []);
};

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
const cap2 = `0 0 14px rgba(0,0,0,.55), 0 3px 18px rgba(0,0,0,.5)`;
/** caption word: white fill + 2px dark stroke (paint-order) + glow; accent words = glass-blue gradient text over a stroked copy */
const Word: React.FC<{w: string; fs: number; style?: React.CSSProperties; forceKey?: boolean; plain?: boolean}> = ({w, fs, style, forceKey, plain}) => {
  const key = forceKey ?? isKey(w);
  const base: React.CSSProperties = key
    ? {fontFamily: SANS, fontWeight: 800, fontSize: fs, textTransform: 'uppercase', letterSpacing: '0.01em'}
    : {fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: fs * 1.22};
  if (plain) return <span style={{...base, color: '#fff', textShadow: GLOW, ...style}}>{w}</span>;
  const stroked: React.CSSProperties = {...base, WebkitTextStroke: '4px ' + STROKE, paintOrder: 'stroke fill', textShadow: cap2};
  if (!key) return <span style={{...stroked, color: '#fff', ...style}}>{w}</span>;
  return (
    <span style={{position: 'relative', display: 'inline-block'}}>
      <span style={{...stroked, color: STROKE, ...style}}>{w}</span>
      <span style={{...base, position: 'absolute', left: 0, top: 0, whiteSpace: 'nowrap', backgroundImage: GLASS_TXT, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 0 10px rgba(110,150,255,.7))', ...style}}>{w}</span>
    </span>
  );
};

/** regular captions at CHEST (baseline 66-74%): 1-4 words, per-word reveal, size 54-64px */
const Captions: React.FC<{y: number}> = ({y}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig(); const t = sec(f);
  const r = width === 1080 && height === 1350 ? '4x5' : '1x1';
  if (HIDE.some(([a, b]) => t >= a && t <= b)) return null;
  const ph = PHRASES.find((p) => t >= p.s && t < p.e); if (!ph) return null;
  const ws = ph.words.filter((w) => !/^(solo|founder,?)$/i.test(w.t)); // 'solo founder' is already in the lower third
  if (!ws.length) return null;
  const fs = 58 * width / 1080;
  return (
    <div style={{position: 'absolute', left: '5%', right: '5%', top: boxTop(r) + width * y, transform: 'translateY(-50%)', textAlign: 'center', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', gap: `0 ${fs * 0.28}px`}}>
      {ws.map((w, i) => <span key={i} style={{display: 'inline-block', ...reveal(f, E(w.s) * 30)}}><Word w={w.t.replace(/[.,?]$/, '')} fs={fs} /></span>)}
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
            <span style={{position: 'relative'}}><Word w={w.t.replace(/[.,?]$/, '')} fs={fs} plain forceKey={on ? true : undefined} style={on ? {fontWeight: 800, color: '#fff', textShadow: '0 2px 10px rgba(10,20,80,.55)'} : {WebkitTextStroke: '3px ' + STROKE, paintOrder: 'stroke fill'}} /></span>
          </span>
        );
      })}
    </div>
  );
};

/* ---------- moment 1: hook ---------- */
const Rgb: React.FC<{amount: number; children: React.ReactNode}> = ({amount, children}) => (
  <div style={{position: 'relative', display: 'inline-block'}}>
    {amount > 0 && [['#ff2a55', -1], ['#22e0ff', 1]].map(([c, d], i) => (
      <div key={i} style={{position: 'absolute', inset: 0, color: c as string, mixBlendMode: 'screen', transform: `translate(${(d as number) * amount}px, ${(d as number) * amount * 0.25}px)`, opacity: 0.85}}>{children}</div>
    ))}
    <div style={{position: 'relative'}}>{children}</div>
  </div>
);
const Hook: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const r = width === 1080 && height === 1350 ? '4x5' : '1x1';
  const t0 = M.hook[0] * 30; const L = f - t0;
  const glitch = L >= 0 && L < 6 ? width * 0.02 * (L % 2 ? 1 : -1.4) : 0;
  const a = reveal(f, t0, 7), b = reveal(f, E(2.0) * 30, 7), c = reveal(f, E(2.8) * 30, 8);
  const out = 1 - prog(f, M.hook[1] * 30, M.hook[1] * 30 + 8);
  const bigGlow = `0 0 ${width * 0.04}px rgba(255,255,255,.55), 0 0 ${width * 0.1}px ${BRAND.violet}88`;
  const st = {WebkitTextStroke: '5px ' + STROKE, paintOrder: 'stroke fill'} as React.CSSProperties;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: boxTop(r) + width * 0.585, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: out, lineHeight: 0.95}}>
      <div style={{...a}}><Rgb amount={glitch}><span style={{...st, fontFamily: SERIF, fontStyle: 'italic', fontSize: width * 0.13, color: '#fff', textShadow: bigGlow}}>AI</span></Rgb></div>
      <div style={{...b, ...st, fontFamily: SANS, fontWeight: 800, fontSize: width * 0.045, letterSpacing: '0.16em', color: '#fff', textShadow: GLOW, marginTop: width * 0.004}}>IS NOT GOING TO</div>
      <div style={{...c, ...st, fontFamily: SANS, fontWeight: 800, fontSize: width * 0.108, color: '#fff', textShadow: bigGlow, marginTop: width * 0.008}}>REPLACE US</div>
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
  if (f < a - 1 || f > o + OUT + 1) return null;
  const R = 44 * s, LH = 86 * s;
  return (
    <div style={{position: 'absolute', left: width * 0.06, top: boxTop(r) + width * 0.60, height: LH, display: 'flex', alignItems: 'center'}}>
      <Img src={staticFile(D + 'founder.jpg')} style={{width: R * 2, height: R * 2, borderRadius: '50%', objectFit: 'cover', border: `${3 * s}px solid #fff`, boxShadow: '0 0 20px rgba(255,255,255,.3)', transform: `scale(${photo})`, opacity: photo, marginRight: 16 * s}} />
      <div style={{position: 'relative', width: 5 * s, height: LH}}>
        <div style={{position: 'absolute', bottom: 0, left: 0, width: 5 * s, height: Math.max(5 * s, LH * line), borderRadius: 4, background: '#fff', boxShadow: '0 0 12px rgba(255,255,255,.8)', transform: `scale(${dot})`, transformOrigin: 'bottom'}} />
      </div>
      <div style={{marginLeft: 16 * s, clipPath: `inset(-10px ${(1 - text) * 100}% -10px 0)`, opacity: text, transform: `translateX(${(text - 1) * 40}px)`}}>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 46 * s, color: '#fff', whiteSpace: 'nowrap', lineHeight: 1.08, WebkitTextStroke: `4px ${STROKE}`, paintOrder: 'stroke fill', textShadow: cap2}}>Aminur Rahman Noor</div>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28 * s, color: '#bfe6ff', whiteSpace: 'nowrap', marginTop: 4 * s, WebkitTextStroke: `3px ${STROKE}`, paintOrder: 'stroke fill', textShadow: cap2}}>Solo founder · FansaChat</div>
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
  if (f < a - 1 || f > e) return null;
  const L = brandLockupRect(r), sz = 104 * width / 1080;
  return (
    <div style={{position: 'absolute', left: L.x0, width: L.x1 - L.x0, top: L.y0, height: L.y1 - L.y0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22 * width / 1080, opacity: out}}>
      <Img src={staticFile(D + 'logo-fansa.png')} style={{width: sz, height: sz, objectFit: 'contain', opacity: p, transform: `scale(${0.9 + 0.1 * p})`, filter: `blur(${(1 - p) * 16}px) drop-shadow(0 0 18px ${BRAND.cyan}66)`}} />
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 82 * width / 1080, color: '#fff', textShadow: GLOW, opacity: q, transform: `scale(${0.9 + 0.1 * q})`, filter: `blur(${(1 - q) * 16}px)`}}>FansaChat</div>
    </div>
  );
};

/* ---------- moment 5: how it works title ---------- */
const HowTitle: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const a = (M.how[0] + 0.5) * 30, e = M.howBack * 30;
  if (f < a || f > e + 4) return null;
  const p = prog(f, a, a + 14), out = 1 - prog(f, e - 6, e);
  const y = (height - width * 0.68) / 4;
  const fs = width * 0.085;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: Math.max(y, fs * 0.8), transform: 'translateY(-50%)', textAlign: 'center', opacity: p * out, filter: `blur(${(1 - p) * 10}px)`, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: fs * 0.25}}>
      <span style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: fs * 1.25, color: '#fff', textShadow: `${GLOW}, 0 0 40px ${BRAND.violet}aa`}}>How it</span>
      <span style={{fontFamily: SANS, fontWeight: 800, fontSize: fs, color: '#fff', textShadow: `0 0 20px ${BRAND.cyan}aa, 0 0 50px ${BRAND.cyan}66`}}>WORKS</span>
    </div>
  );
};

/* ---------- moment 6: NO. (chest) ---------- */
const BigNo: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const r = width === 1080 && height === 1350 ? '4x5' : '1x1';
  const a = M.repeatNO[0] * 30 + 4, e = M.repeatNO[1] * 30 + 8;
  if (f < a || f > e) return null;
  const p = prog(f, a, a + 6, easeOut), out = 1 - prog(f, e - 6, e);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: boxTop(r) + width * 0.75, transform: `translateY(-50%) scale(${1.3 - 0.3 * p})`, textAlign: 'center', opacity: Math.max(p * out, 0.001), fontFamily: SANS, fontWeight: 800, fontSize: width * 0.25, lineHeight: 1, letterSpacing: '-0.03em', color: '#fff', WebkitTextStroke: `6px ${STROKE}`, paintOrder: 'stroke fill', textShadow: `0 0 ${width * 0.05}px rgba(255,255,255,.5), 0 0 ${width * 0.12}px ${BRAND.violet}`}}>NO.</div>
  );
};

/* ---------- moment 8: manual task (caption + capsule + gear) ---------- */
const ManualTask: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const r = width === 1080 && height === 1350 ? '4x5' : '1x1';
  const a = Math.round(T.manual[0] * 30), e = Math.round(T.manual[1] * 30) + 8;
  if (f < a - 1 || f > e + 10) return null;
  const p = prog(f, a, a + 8, easeOut), out = 1 - prog(f, e, e + 8);
  const fs = 58 * width / 1080, s = width / 1080, bt = boxTop(r);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out}}>
      <div style={{position: 'absolute', left: '5%', right: '5%', top: bt + width * 0.68, transform: `translateY(-50%) translateY(${(1 - p) * 14}px)`, textAlign: 'center', display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: fs * 0.28}}>
        <Word w="every day" fs={fs} /><span style={{fontFamily: SANS, fontSize: fs, color: '#fff', WebkitTextStroke: `4px ${STROKE}`, paintOrder: 'stroke fill'}}>·</span><Word w="manual task" fs={fs} forceKey />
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
  if (f < a - 2) return null;
  const p = prog(f, a, a + 12, easeOut), q = prog(f, a + 6, a + 18, easeOut), out = 1 - prog(f, TALK_SEC * 30 - 4, TALK_SEC * 30);
  const fs = width * 0.115, bt = boxTop(r);
  const st = {WebkitTextStroke: `${fs * 0.04}px ${STROKE}`, paintOrder: 'stroke fill'} as React.CSSProperties;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: bt + width * 0.73, transform: 'translateY(-50%)', textAlign: 'center', lineHeight: 1}}>
        <div style={{...st, fontFamily: SANS, fontWeight: 800, fontSize: fs, color: '#fff', textTransform: 'uppercase', opacity: Math.max(p, 0.001), transform: `scale(${1.15 - 0.15 * p})`, filter: `blur(${(1 - p) * 14}px)`, textShadow: `0 0 ${fs * 0.2}px rgba(255,255,255,.5), 0 0 ${fs * 0.5}px ${BRAND.cyan}`}}>Automate</div>
        <div style={{...st, fontFamily: SERIF, fontStyle: 'italic', fontSize: fs * 0.95, color: '#fff', opacity: Math.max(q, 0.001), transform: `translateY(${(1 - q) * 16}px)`, textShadow: `0 0 ${fs * 0.2}px rgba(255,255,255,.5), 0 0 ${fs * 0.5}px ${BRAND.violet}`}}>that.</div>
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
    {tv > 0.01 && <AbsoluteFill style={{opacity: 0.5 * tv, mixBlendMode: 'screen'}}>
      <Loop durationInFrames={300}><OffthreadVideo src={staticFile(D + 'refs/yt_Z0hCxcGvX2E.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Loop>
    </AbsoluteFill>}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, transparent 42%, rgba(0,0,0,.7) 100%)'}} />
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
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const s = width / 1080;
  const lg = prog(f, 0, 14), h1 = prog(f, 6, 22), h2 = prog(f, 16, 32), sub = prog(f, 30, 46), btn = prog(f, 44, 60), small = prog(f, 62, 76);
  const pulse = 1 + 0.012 * Math.sin(f / 6);
  const rise = (p: number): React.CSSProperties => ({opacity: p, transform: `translateY(${(1 - p) * 22}px)`, filter: `blur(${(1 - p) * 8}px)`});
  const hs = 84 * s;
  return (
    <AbsoluteFill>
      <StripeBg tv={0.6} />
      <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.09, display: 'flex', justifyContent: 'center', opacity: lg, transform: `scale(${0.9 + 0.1 * lg})`}}>
        <Img src={staticFile(D + 'logo-fansa.png')} style={{width: 150 * s, height: 150 * s, objectFit: 'contain', filter: `drop-shadow(0 0 22px ${BRAND.cyan}77)`}} />
      </div>
      <div style={{position: 'absolute', left: '7%', right: '7%', top: height * 0.40, transform: 'translateY(-50%)', textAlign: 'center', lineHeight: 1.08}}>
        <div style={{...rise(h1), fontFamily: SERIF, fontStyle: 'italic', fontSize: hs * 1.15, color: '#fff', textShadow: `${GLOW}, 0 0 50px ${BRAND.violet}88`}}>Stop doing the</div>
        <div style={{...rise(h2), fontFamily: SANS, fontWeight: 800, fontSize: hs, textTransform: 'uppercase', backgroundImage: GLASS_TXT, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent', filter: `drop-shadow(0 0 16px rgba(110,150,255,.5)) ${rise(h2).filter}`}}>same tasks</div>
        <div style={{...rise(h2), fontFamily: SERIF, fontStyle: 'italic', fontSize: hs * 1.15, color: '#fff', textShadow: `${GLOW}, 0 0 50px ${BRAND.violet}88`}}>every day.</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.60, textAlign: 'center', ...rise(sub), fontFamily: SANS, fontWeight: 600, fontSize: 38 * s, color: '#d6e4ff', letterSpacing: '0.01em'}}>Let AI handle the busywork.</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.70, display: 'flex', justifyContent: 'center', opacity: btn, transform: `translateY(${(1 - btn) * 20}px) scale(${(0.94 + 0.06 * btn) * pulse})`}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 18 * s, padding: `${24 * s}px ${44 * s}px`, borderRadius: 999, background: 'linear-gradient(90deg, rgba(56,140,255,.65), rgba(120,90,255,.6))', backdropFilter: 'blur(10px)', border: '1.5px solid rgba(255,255,255,.4)', boxShadow: '0 0 40px rgba(80,130,255,.55), 0 10px 30px rgba(20,30,100,.5), inset 0 1px 0 rgba(255,255,255,.5)', fontFamily: SANS, fontWeight: 800, fontSize: 40 * s, color: '#fff', whiteSpace: 'nowrap'}}>
          Join the waitlist
          <svg width={40 * s} height={40 * s} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: 46 * s}}>fansachat.com</span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.80, textAlign: 'center', opacity: small * 0.85, fontFamily: SANS, fontWeight: 600, fontSize: 26 * s, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#cfd8ff'}}>Link in bio</div>
      <CtaVoice src={props.ctaVoice ?? D + 'cta.wav'} />
    </AbsoluteFill>
  );
};

/* ---------- main ---------- */
export const Talk60v2: React.FC<Props> = (props) => {
  useSerif();
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const t = sec(f);
  const is45 = props.ratio === '4x5';
  const xf = frameXf(f, props.ratio);
  const ht = howT(f), bt = Math.max(0, brandT(f));
  const intro = 1 - prog(f, 0, 15, Easing.out(Easing.cubic)); // 0.9 -> 1 landing
  const cam = xf.cam;
  const zoomed = Math.max(ht, bt);
  const radius = is45 ? 28 : Math.max(28 * zoomed, 28 * intro);
  const calMove = xf.calendar;
  const framed = is45 || zoomed > 0.01 || intro > 0.01 || calMove;
  const whip = Math.sin(Math.PI * prog(f, M.howBack * 30, M.howBack * 30 + 10)) + Math.sin(Math.PI * prog(f, M.how[0] * 30, M.how[0] * 30 + 14)) * 0.5;
  const shake = f >= M.hook[0] * 30 && f < M.hook[0] * 30 + 6 ? (f % 2 ? 7 : -9) : 0;
  const boxTopPx = boxTop(props.ratio);
  const tag = WORDS.filter((w) => w.s >= 10.5 && w.s <= 12.5), hk2 = WORDS.filter((w) => w.s >= 32.8 && w.s <= 35.2);
  const cuePlay = props.preview !== false;
  // calendar transition: frame slides LEFT with horizontal motion blur, calendar slides in from the right, frame returns from BELOW
  const slide = prog(f, CAL.c0, CAL.c0 + CAL.out, Easing.inOut(Easing.cubic));
  const motionBlur = calMove && f < calReturn ? Math.sin(Math.PI * slide) * 46 : calMove ? Math.sin(Math.PI * prog(f, calReturn, calReturn + CAL.up)) * 30 : 0;
  const calOpacity = f >= calReturn + CAL.up ? 1 - prog(f, calReturn + CAL.up, calEnd) : 1;
  const calX = f < CAL.c0 + CAL.out ? (1 - slide) * width : 0;
  return (
    <AbsoluteFill style={{background: '#0a0a0e'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id="hblur" x="-30%" y="-5%" width="160%" height="110%"><feGaussianBlur stdDeviation={`${motionBlur} 0`} /></filter></svg>
      <StripeBg tv={Math.max(zoomed, 0)} />
      {calMove && <AbsoluteFill style={{opacity: calOpacity, transform: `translateX(${calX}px)`, filter: motionBlur > 0.5 && f < CAL.c0 + CAL.out ? 'url(#hblur)' : undefined}}><CalendarUI local={f - CAL.c0} /></AbsoluteFill>}
      <div style={{position: 'absolute', left: 0, top: boxTopPx, width, height: width, transform: `translate(${xf.tx}px, ${xf.ty}px) scale(${xf.s})`, filter: motionBlur > 0.5 ? 'url(#hblur)' : undefined, borderRadius: calMove ? 36 : radius, overflow: 'hidden', background: '#000', border: framed ? `${Math.max(1, 2 * (is45 ? 1 : Math.max(zoomed, intro)))}px solid ${BRAND.cyan}66` : 'none', boxShadow: framed ? `0 0 ${is45 ? 36 : 50 * Math.max(zoomed, intro)}px ${BRAND.cyan}55` : 'none'}}>
        <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 38%', transform: `scale(${cam}) translateX(${shake}px)`, filter: whip > 0.02 ? `blur(${whip * 14}px)` : undefined}}>
          {SEGS.map((g, i) => {
            const from = Math.round(g.at * 30), next = i + 1 < SEGS.length ? Math.round(SEGS[i + 1].at * 30) : Math.round(TALK_SEC * 30);
            return (
              <Sequence key={i} from={from} durationInFrames={Math.max(1, next - from)} layout="none">
                <AbsoluteFill><OffthreadVideo src={staticFile(D + 'footage.mp4')} startFrom={Math.round(g.s * 30)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></AbsoluteFill>
              </Sequence>
            );
          })}
        </div>
      </div>
      <Sequence from={0} durationInFrames={Math.round(TALK_SEC * 30)} layout="none">
        <Captions y={0.68} />
        <Hook />
        <LowerThird />
        <BigPhrase words={tag} top={0.74} fs={52 * width / 1080} bar="all" holdEndSec={T.barTag[1]} />
        <Brand />
        <HowTitle />
        <BigNo />
        <BigPhrase words={hk2} top={0.64} fs={58 * width / 1080} bar={[4]} holdEndSec={E(35.2 + 0.325) + 0.25} />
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
