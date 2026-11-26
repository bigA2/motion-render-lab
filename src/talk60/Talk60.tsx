import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, delayRender, continueRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FPS, frameState, W, Dead} from './lib';
import {Particles, Vintage} from './Backgrounds';
import {Captions, Payoff, THEMES, WordElements} from './Overlays';

export {FPS};
export type Talk60Props = {
  videoSrc: string; bg: 'particles' | 'vintage'; totalSec: number;
  timeline: {srcStart: number; srcEnd: number; outStart: number}[];
  words: W[]; deads: Dead[]; keywords?: string[]; logos: string[];
  payoff: {brokenWord: string; fixedWord: string; seconds: number};
};
export const defaultProps: Talk60Props = {videoSrc: '', bg: 'particles', totalSec: 2, timeline: [], words: [], deads: [], logos: [], payoff: {brokenWord: 'broken', fixedWord: 'fixed', seconds: 3.8}};

const useFont = () => {
  const [h] = React.useState(() => delayRender('font'));
  React.useEffect(() => {
    new FontFace('T60Display', `url(${staticFile('fonts/BricolageGrotesque-800.woff2')})`, {weight: '800'}).load()
      .then((ff) => { document.fonts.add(ff); }).catch(() => {}).finally(() => continueRender(h));
  }, [h]);
};

export const Talk60: React.FC<Talk60Props> = (p) => {
  useFont();
  const f = useCurrentFrame(); const {width, height} = useVideoConfig();
  const theme = THEMES[p.bg] || THEMES.particles;
  const st = frameState(f, p.deads, width, height);
  // cumulative frame rounding so segments tile exactly
  const starts = p.timeline.map((s) => Math.round(s.outStart * FPS)); const total = Math.round(p.totalSec * FPS);
  const dead = p.deads.find((d) => f >= Math.round(d.start * FPS) && f < Math.round(d.end * FPS));
  const deadWords = dead ? p.words.filter((w) => w.start >= dead.start - 0.05 && w.end <= dead.end + 0.05) : [];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {st.bg > 0 && <AbsoluteFill style={{opacity: st.bg}}>{p.bg === 'vintage' ? <Vintage /> : <Particles />}</AbsoluteFill>}
      <AbsoluteFill style={{transform: `translate(${st.tx}px, ${st.ty}px) scale(${st.scale}) rotate(${st.rot}deg)`, borderRadius: st.radius, overflow: 'hidden', boxShadow: st.bg > 0 ? '0 30px 90px rgba(0,0,0,0.5)' : 'none'}}>
        {p.timeline.map((s, i) => {
          const from = starts[i], to = i + 1 < starts.length ? starts[i + 1] : total;
          return (
            <Sequence key={i} from={from} durationInFrames={Math.max(1, to - from)} layout="none">
              <Sequence from={0} layout="none"><AbsoluteFill><OffthreadVideo src={staticFile(p.videoSrc)} startFrom={Math.round(s.srcStart * FPS)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} /></AbsoluteFill></Sequence>
            </Sequence>
          );
        })}
      </AbsoluteFill>
      {st.text > 0 && <Captions words={deadWords} big theme={theme} opacity={st.text} />}
      {!dead && <Captions words={p.words} theme={theme} />}
      <WordElements words={p.words} logos={p.logos} keywords={p.keywords || []} theme={theme} />
      <Payoff words={p.words} cfg={p.payoff} theme={theme} />
    </AbsoluteFill>
  );
};
