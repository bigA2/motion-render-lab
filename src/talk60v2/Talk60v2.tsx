import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Easing, Img, Loop, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {getInfo as interInfo} from '@remotion/google-fonts/InterTight';
import {BRAND, CTA_SEC, CUES, E, M, MUSIC, PHRASES, SEGS, TALK_SEC, W, WORDS, isKey, wordAt} from './words';
import {easeOut, prog} from './fx/util';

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

/* ---------- camera ---------- */
const punch = (t: number, a: number, b: number, back: number, peak: number, inDur = 0.3) => {
  if (t < a || t > b + back) return 1;
  if (t < b) return 1 + (peak - 1) * cubicOut(Math.min(1, (t - a) / inDur));
  return 1 + (peak - 1) * (1 - Easing.inOut(Easing.cubic)((t - b) / back));
};
const camScale = (t: number) => Math.max(
  punch(t, M.hook[0], M.hook[1], 1.3, 1.22, 9 / 30),
  punch(t, M.repeatNO[0], M.repeatNO[1], 0.35, 1.15, 0.25),
  punch(t, M.virtual[0], M.virtual[1], 0.3, 1.08, 0.25),
);
/** 0..1: frame zoomed out (how it works) */
const howT = (t: number) => prog(t * 30, M.how[0] * 30, M.how[0] * 30 + 14, Easing.inOut(Easing.cubic)) - prog(t * 30, M.howBack * 30, M.howBack * 30 + 10, Easing.inOut(Easing.cubic));

/* ---------- text atoms ---------- */
const reveal = (f: number, startF: number, len = 6) => {
  const p = prog(f, startF, startF + len, easeOut);
  return {opacity: p, transform: `translateY(${(1 - p) * 14}px)`, filter: `blur(${(1 - p) * 6}px)`};
};
const Word: React.FC<{w: string; fs: number; style?: React.CSSProperties; forceKey?: boolean}> = ({w, fs, style, forceKey}) => {
  const key = forceKey ?? isKey(w);
  return key
    ? <span style={{fontFamily: SANS, fontWeight: 800, fontSize: fs, textTransform: 'uppercase', letterSpacing: '0.01em', color: '#fff', textShadow: GLOW, ...style}}>{w}</span>
    : <span style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: fs * 1.22, color: '#fff', textShadow: GLOW, ...style}}>{w}</span>;
};

/** regular captions: 1-4 words, word-by-word reveal, ~56% height */
const Captions: React.FC<{hide: [number, number][]; y: number}> = ({hide, y}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig(); const t = sec(f);
  if (hide.some(([a, b]) => t >= a && t <= b)) return null;
  const ph = PHRASES.find((p) => t >= p.s && t < p.e); if (!ph) return null;
  const out = 1 - prog(f, ph.e * 30 - 5, ph.e * 30);
  const fs = width * 0.066;
  return (
    <div style={{position: 'absolute', left: '5%', right: '5%', top: height * y, transform: 'translateY(-50%)', textAlign: 'center', opacity: out, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', gap: `0 ${fs * 0.28}px`}}>
      {ph.words.map((w, i) => <span key={i} style={{display: 'inline-block', ...reveal(f, E(w.s) * 30)}}><Word w={w.t.replace(/[.,?]$/, '')} fs={fs} /></span>)}
    </div>
  );
};

/** big phrase with optional cyan sweep bars behind words (josue_edicion style) */
const BigPhrase: React.FC<{words: W[]; y: number; fs: number; bar?: number[] | 'all'; barStartF: number; endF: number}> = ({words, y, fs, bar, barStartF, endF}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const out = 1 - prog(f, endF - 6, endF);
  let k = -1;
  return (
    <div style={{position: 'absolute', left: '5%', right: '5%', top: height * y, transform: 'translateY(-50%)', textAlign: 'center', opacity: out, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', rowGap: fs * 0.2}}>
      {words.map((w, i) => {
        const on = bar === 'all' || (bar ?? []).includes(i);
        if (on) k++;
        const sweep = on ? prog(f, barStartF + k * 3, barStartF + k * 3 + 10, Easing.out(Easing.quad)) : 0;
        return (
          <span key={i} style={{position: 'relative', display: 'inline-block', padding: `0 ${fs * 0.16}px`, ...reveal(f, E(w.s) * 30)}}>
            {on && <span style={{position: 'absolute', inset: `${fs * 0.02}px 0 ${fs * 0.02}px 0`, background: `linear-gradient(90deg, ${BRAND.cyan}cc, ${BRAND.cyan}88)`, boxShadow: `0 0 28px ${BRAND.cyan}88`, transformOrigin: 'left', transform: `scaleX(${sweep})`, borderRadius: 6, filter: 'blur(.4px)'}} />}
            <span style={{position: 'relative'}}><Word w={w.t.replace(/[.,?]$/, '')} fs={fs} forceKey={on ? true : undefined} style={on ? {color: '#06222e', textShadow: 'none'} : undefined} /></span>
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
  const t0 = M.hook[0] * 30; const L = f - t0;
  const glitch = L >= 0 && L < 6 ? width * 0.022 * (L % 2 ? 1 : -1.4) : 0;
  const a = reveal(f, t0, 7), b = reveal(f, E(2.0) * 30, 7), c = reveal(f, E(2.8) * 30, 8);
  const out = 1 - prog(f, M.hook[1] * 30, M.hook[1] * 30 + 8);
  const bigGlow = `0 0 ${width * 0.04}px rgba(255,255,255,.55), 0 0 ${width * 0.1}px ${BRAND.violet}88`;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.5, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: out, lineHeight: 0.95}}>
      <div style={{...a}}><Rgb amount={glitch}><span style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: width * 0.2, color: '#fff', textShadow: bigGlow}}>AI</span></Rgb></div>
      <div style={{...b, fontFamily: SANS, fontWeight: 800, fontSize: width * 0.055, letterSpacing: '0.18em', color: '#fff', textShadow: GLOW, marginTop: width * 0.005}}>IS NOT GOING TO</div>
      <div style={{...c, fontFamily: SANS, fontWeight: 800, fontSize: width * 0.145, color: '#fff', textShadow: bigGlow, marginTop: width * 0.01}}>REPLACE US</div>
    </div>
  );
};

/* ---------- moment 2: lower third ---------- */
const LowerThird: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const s = width / 1080, a = M.name[0] * 30, o = M.ltOut * 30;
  const fw = (x: number, y: number) => prog(f, a + x, a + y, easeOut);
  const rv = (x: number, y: number) => 1 - prog(f, o + x, o + y, Easing.inOut(Easing.cubic));
  const dot = Math.min(fw(0, 5), rv(14, 18)), line = Math.min(fw(5, 15), rv(8, 14)), photo = Math.min(fw(8, 18), rv(4, 10)), text = Math.min(fw(13, 27), rv(0, 8));
  if (f < a - 1 || f > o + 20) return null;
  const R = 60 * s;
  return (
    <div style={{position: 'absolute', left: width * 0.06, top: height * 0.6, display: 'flex', alignItems: 'center', gap: 18 * s}}>
      <Img src={staticFile(D + 'founder.jpg')} style={{width: R * 2, height: R * 2, borderRadius: '50%', objectFit: 'cover', border: `${4 * s}px solid #fff`, boxShadow: '0 0 24px rgba(255,255,255,.35)', transform: `scale(${photo})`, opacity: photo}} />
      <div style={{width: 5 * s, height: 120 * s, display: 'flex', alignItems: 'flex-end', position: 'relative'}}>
        <div style={{position: 'absolute', bottom: 0, left: 0, width: 5 * s, height: Math.max(5 * s, 120 * s * line), borderRadius: 4, background: BRAND.cyan, boxShadow: `0 0 14px ${BRAND.cyan}`, transform: `scale(${dot})`, transformOrigin: 'bottom'}} />
      </div>
      <div style={{overflow: 'hidden', clipPath: `inset(-10px ${(1 - text) * 100}% -10px 0)`, opacity: text, transform: `translateX(${(text - 1) * 50}px)`}}>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 46 * s, color: '#fff', whiteSpace: 'nowrap', textShadow: GLOW}}>Aminur Rahman Noor</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 34 * s, color: BRAND.cyan, whiteSpace: 'nowrap', marginTop: 2}}>Solo founder</div>
      </div>
    </div>
  );
};

/* ---------- moment 4: brand ---------- */
const Brand: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const a = M.brand[0] * 30, e = M.brand[1] * 30;
  const p = prog(f, a, a + 14), q = prog(f, a + 6, a + 20), out = 1 - prog(f, e - 6, e);
  const dim = Math.sin(Math.PI * prog(f, a - 4, e)) * 0.45;
  if (f < a - 5 || f > e) return null;
  return (<>
    <AbsoluteFill style={{background: `rgba(0,0,0,${dim})`}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.5, transform: 'translateY(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, opacity: out}}>
      <Img src={staticFile(D + 'logo-fansa.png')} style={{width: 180 * width / 1080, height: 180 * width / 1080, objectFit: 'contain', opacity: p, transform: `scale(${0.9 + 0.1 * p})`, filter: `blur(${(1 - p) * 20}px) drop-shadow(0 0 20px ${BRAND.cyan}66)`}} />
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: width * 0.1, color: '#fff', textShadow: GLOW, opacity: q, transform: `scale(${0.9 + 0.1 * q})`, filter: `blur(${(1 - q) * 20}px)`}}>FansaChat</div>
    </div>
  </>);
};

/* ---------- moment 5: how it works title ---------- */
const HowTitle: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const a = (M.how[0] + 0.45) * 30, e = M.howBack * 30;
  if (f < a || f > e + 4) return null;
  const p = prog(f, a, a + 14), out = 1 - prog(f, e - 6, e);
  const y = (height - width * 0.68) / 4;
  const fs = width * 0.095;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: Math.max(y, fs * 0.8), transform: 'translateY(-50%)', textAlign: 'center', opacity: p * out, filter: `blur(${(1 - p) * 10}px)`, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: fs * 0.25}}>
      <span style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: fs * 1.25, color: '#fff', textShadow: `${GLOW}, 0 0 40px ${BRAND.violet}aa`}}>How it</span>
      <span style={{fontFamily: SANS, fontWeight: 800, fontSize: fs, color: '#fff', textShadow: `0 0 20px ${BRAND.cyan}aa, 0 0 50px ${BRAND.cyan}66`}}>WORKS</span>
    </div>
  );
};

/* ---------- moment 6: NO. ---------- */
const BigNo: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const a = M.repeatNO[0] * 30 + 4, e = M.repeatNO[1] * 30 + 8;
  if (f < a || f > e) return null;
  const p = prog(f, a, a + 6, easeOut), out = 1 - prog(f, e - 6, e);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.55, transform: `translateY(-50%) scale(${1.3 - 0.3 * p})`, textAlign: 'center', opacity: p * out, fontFamily: SANS, fontWeight: 800, fontSize: width * 0.22 * 1.9, lineHeight: 1, letterSpacing: '-0.03em', color: '#fff', textShadow: `0 0 ${width * 0.05}px rgba(255,255,255,.6), 0 0 ${width * 0.12}px ${BRAND.violet}`}}>NO.</div>
  );
};

/* ---------- moment 8: callouts + final word ---------- */
const Chip: React.FC<{at: number; text: string; x: number; y: number; side?: 'l' | 'r'}> = ({at, text, x, y}) => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const a = at * 30, p = prog(f, a, a + 8, easeOut), out = 1 - prog(f, a + 36, a + 44);
  if (f < a || f > a + 44) return null;
  return (
    <div style={{position: 'absolute', left: width * x, top: height * y, opacity: p * out, transform: `translateY(${(1 - p) * 16}px) scale(${0.92 + 0.08 * p})`, padding: `${width * 0.013}px ${width * 0.032}px`, borderRadius: 999, background: 'rgba(255,255,255,.12)', backdropFilter: 'blur(14px)', border: '1.5px solid rgba(255,255,255,.35)', boxShadow: `0 0 24px ${BRAND.cyan}44, inset 0 0 18px rgba(255,255,255,.08)`, fontFamily: SANS, fontWeight: 700, fontSize: width * 0.04, color: '#fff', whiteSpace: 'nowrap'}}>
      <span style={{color: BRAND.cyan, marginRight: 10}}>●</span>{text}
    </div>
  );
};
const Sparkle: React.FC<{x: number; y: number; d: number; sz: number}> = ({x, y, d, sz}) => {
  const f = useCurrentFrame(); const k = Math.max(0, Math.sin(((f - d) / 14) * Math.PI)); const on = f > d && f < d + 14;
  return <div style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: sz, height: sz, opacity: on ? k : 0, transform: `translate(-50%,-50%) rotate(${k * 90}deg) scale(${k})`, background: 'radial-gradient(circle, #fff 0%, rgba(255,255,255,0) 60%)', clipPath: 'polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%)', filter: `drop-shadow(0 0 8px ${BRAND.cyan})`}} />;
};
const Final: React.FC = () => {
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const a = M.automate * 30;
  if (f < a - 2) return null;
  const p = prog(f, a, a + 12, easeOut), q = prog(f, a + 6, a + 18, easeOut), out = 1 - prog(f, TALK_SEC * 30 - 4, TALK_SEC * 30);
  const fs = width * 0.15;
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.55, transform: 'translateY(-50%)', textAlign: 'center', lineHeight: 1}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: fs, color: '#fff', textTransform: 'uppercase', opacity: p, transform: `scale(${1.15 - 0.15 * p})`, filter: `blur(${(1 - p) * 14}px)`, textShadow: `0 0 ${fs * 0.2}px rgba(255,255,255,.6), 0 0 ${fs * 0.55}px ${BRAND.cyan}`}}>Automate</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: fs * 0.95, color: '#fff', opacity: q, transform: `translateY(${(1 - q) * 16}px)`, textShadow: `0 0 ${fs * 0.2}px rgba(255,255,255,.55), 0 0 ${fs * 0.5}px ${BRAND.violet}`}}>that.</div>
      </div>
      {[[22, 40, 3, 70], [78, 36, 6, 90], [66, 66, 9, 60], [30, 68, 12, 80], [50, 30, 15, 50], [86, 58, 18, 60]].map(([x, y, d, sz], i) => <Sparkle key={i} x={x} y={y} d={a + d} sz={sz * width / 1080} />)}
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
  const a = prog(f, 0, 14), b = prog(f, 8, 22), c = prog(f, 16, 30), fs = width * 0.1;
  return (
    <AbsoluteFill>
      <StripeBg tv={0.6} />
      <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.17, display: 'flex', justifyContent: 'center', opacity: a, transform: `scale(${0.9 + 0.1 * a})`}}>
        <Img src={staticFile(D + 'logo-fansa.png')} style={{width: width * 0.17, height: width * 0.17, objectFit: 'contain', filter: `drop-shadow(0 0 22px ${BRAND.cyan}77)`}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: height * 0.5, transform: 'translateY(-50%)', textAlign: 'center'}}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: fs, color: '#fff', opacity: b, transform: `translateY(${(1 - b) * 24}px)`, filter: `blur(${(1 - b) * 8}px)`, textShadow: `${GLOW}, 0 0 50px ${BRAND.violet}88`}}>Join the waitlist</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: fs * 0.85, color: BRAND.cyan, marginTop: fs * 0.2, opacity: c, transform: `translateY(${(1 - c) * 20}px)`, textShadow: cyanGlow}}>fansachat.com</div>
      </div>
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
  const ht = howT(t);
  const intro = 1 - prog(f, 0, 15, Easing.out(Easing.cubic)); // 0.9 -> 1 landing
  const s = (1 - (1 - 0.68) * ht) * (1 - 0.1 * intro);
  const cam = camScale(t);
  const radius = is45 ? 28 : Math.max(28 * ht, 28 * intro);
  const framed = is45 || ht > 0.01 || intro > 0.01;
  const whip = Math.sin(Math.PI * prog(f, M.howBack * 30, M.howBack * 30 + 10)) + Math.sin(Math.PI * prog(f, M.how[0] * 30, M.how[0] * 30 + 14)) * 0.5;
  const shake = f >= M.hook[0] * 30 && f < M.hook[0] * 30 + 6 ? (f % 2 ? 7 : -9) : 0;
  const boxTop = is45 ? (height - width) / 2 : 0;
  const hide: [number, number][] = [[M.hook[0] - 0.05, M.hook[1] + 0.2], [M.name[0] - 0.05, M.ltOut + 0.4], [M.brand[0] - 0.05, M.brand[1] + 0.1], [M.how[0] - 0.05, M.howBack + 0.1], [M.repeatNO[0] - 0.05, M.repeatNO[1] + 0.3], [M.hook2[0] - 0.05, M.hook2[1] + 0.1], [M.automate - 0.05, 999]];
  const tag = WORDS.filter((w) => w.s >= 10.5 && w.s <= 12.5), hk2 = WORDS.filter((w) => w.s >= 32.8 && w.s <= 35.2);
  const cuePlay = props.preview !== false;
  return (
    <AbsoluteFill style={{background: '#0a0a0e'}}>
      <StripeBg tv={Math.max(ht, 0)} />
      <div style={{position: 'absolute', left: 0, top: boxTop, width, height: width, transform: `scale(${s})`, borderRadius: radius, overflow: 'hidden', background: '#000', border: framed ? `${Math.max(1, 2 * (is45 ? 1 : Math.max(ht, intro) * 1))}px solid ${BRAND.cyan}66` : 'none', boxShadow: framed ? `0 0 ${is45 ? 36 : 50 * Math.max(ht, intro)}px ${BRAND.cyan}55` : 'none'}}>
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
        <Captions hide={hide} y={is45 ? 0.58 : 0.57} />
        <Hook />
        <LowerThird />
        <BigPhrase words={tag} y={0.83} fs={width * 0.058} bar="all" barStartF={Math.round(M.tagline[0] * 30)} endF={Math.round(M.ltOut * 30)} />
        <Brand />
        <HowTitle />
        <BigNo />
        <BigPhrase words={hk2} y={0.6} fs={width * 0.06} bar={[4]} barStartF={Math.round(E(34.9) * 30)} endF={Math.round(M.hook2[1] * 30)} />
        <Chip at={M.monday} text="Every Monday" x={0.55} y={0.2} />
        <Chip at={M.friday} text="Every Friday" x={0.5} y={0.29} />
        <Chip at={M.manual} text="Manual task" x={0.06} y={0.22} />
        <Final />
      </Sequence>
      <Sequence from={Math.round(TALK_SEC * 30)} durationInFrames={CTA_SEC * 30} layout="none"><Cta props={props} /></Sequence>
      {cuePlay && CUES.map((c, i) => <Sequence key={i} from={Math.round(c.at * 30)} layout="none"><Audio src={staticFile(D + 'sfx/' + c.file)} volume={c.vol} onError={() => undefined} /></Sequence>)}
    </AbsoluteFill>
  );
};
export const TOTAL_FRAMES = Math.round((TALK_SEC + CTA_SEC) * 30);
void random; void interpolate; void wordAt; void MUSIC;
