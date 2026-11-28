import React from 'react';
import {AbsoluteFill, Sequence, useVideoConfig} from 'remotion';
import {LowerThird, GlowText, FrameZoom, OldTVBackground, GlitchTransition, WhipBlur, LogoReveal, PhraseCaption, CTAEnd, GLOW_PALETTES} from './index';

const Shapes: React.FC<{c1: string; c2: string}> = ({c1, c2}) => (
  <AbsoluteFill style={{background: `linear-gradient(135deg, ${c1}, ${c2})`}}>
    <div style={{position: 'absolute', left: '20%', top: '25%', width: '30%', aspectRatio: '1', borderRadius: '50%', background: 'rgba(255,255,255,0.25)'}} />
    <div style={{position: 'absolute', right: '15%', bottom: '20%', width: '35%', height: '20%', borderRadius: 24, background: 'rgba(0,0,0,0.25)'}} />
  </AbsoluteFill>
);
const Center: React.FC<{children: React.ReactNode}> = ({children}) => <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>{children}</AbsoluteFill>;
const words = 'Talk to fans like friends every single day'.split(' ').map((text, i) => ({text, startSec: i * 0.3, endSec: i * 0.3 + 0.3}));

/** 6 s (180 f) demo: each 0.67 s-ish block shows one component. */
export const Demo: React.FC = () => {
  useVideoConfig();
  return (
    <AbsoluteFill style={{background: '#0b0b10'}}>
      <Sequence from={0} durationInFrames={30}><Shapes c1="#2b1a6e" c2="#0b0b10" /><LowerThird name="Founder Name" role="Founder, Fansachat" inFrame={2} outFrame={20} /></Sequence>
      <Sequence from={30} durationInFrames={30}><Shapes c1="#0b4a5a" c2="#0b0b10" /><Center><GlowText text="Kinetic glow words" accentWords={[1]} /></Center></Sequence>
      <Sequence from={60} durationInFrames={30}><FrameZoom outStart={4} returnStart={18}><Shapes c1="#a33" c2="#fa0" /></FrameZoom></Sequence>
      <Sequence from={90} durationInFrames={30}><OldTVBackground><Center><div style={{color: '#fff', fontSize: 90, fontWeight: 900}}>OLD TV</div></Center></OldTVBackground></Sequence>
      <Sequence from={120} durationInFrames={20}><GlitchTransition start={4} duration={10}><Shapes c1="#4a0e6e" c2="#e0a" /></GlitchTransition></Sequence>
      <Sequence from={140} durationInFrames={20}><WhipBlur start={4} duration={10}><Shapes c1="#064" c2="#0ea" /></WhipBlur></Sequence>
      <Sequence from={160} durationInFrames={10}><Center><LogoReveal wordmark="Fansachat" /></Center></Sequence>
      <Sequence from={0} durationInFrames={170}><PhraseCaption words={words} /></Sequence>
      <Sequence from={170} durationInFrames={10}><CTAEnd /></Sequence>
    </AbsoluteFill>
  );
};
