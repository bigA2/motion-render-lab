import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';

export type CaptionWord = {text: string; startSec: number; endSec: number};
export type PhraseCaptionProps = {
  words: CaptionWord[];
  /** words per phrase (2-4) */
  maxWords?: number;
  accent?: string;
  color?: string;
  /** vertical position as fraction of height */
  y?: number;
};

/** group timed words into 2-4 word phrases */
export const groupPhrases = (words: CaptionWord[], maxWords = 3): CaptionWord[][] => {
  const n = Math.min(4, Math.max(2, maxWords));
  const out: CaptionWord[][] = [];
  for (let i = 0; i < words.length; i += n) out.push(words.slice(i, i + n));
  return out;
};

/** Phrase captions at ~60% height. Active word in accent; one phrase on screen at a time (no overlap). */
export const PhraseCaption: React.FC<PhraseCaptionProps> = ({words, maxWords = 3, accent = '#FCD34D', color = '#fff', y = 0.6}) => {
  const f = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const t = f / fps;
  const phrases = groupPhrases(words, maxWords);
  // phrase visible from its first word start until next phrase starts (or own end) -> never two at once
  let idx = -1;
  phrases.forEach((p, i) => {
    const end = i + 1 < phrases.length ? phrases[i + 1][0].startSec : p[p.length - 1].endSec;
    if (t >= p[0].startSec && t < end) idx = i;
  });
  if (idx < 0) return null;
  const ph = phrases[idx];
  const age = Math.min(1, (t - ph[0].startSec) * 8);
  const fs = width * 0.075;
  return (
    <div style={{position: 'absolute', left: '6%', right: '6%', top: height * y, transform: `translateY(-50%) scale(${0.94 + 0.06 * age})`, opacity: age,
      textAlign: 'center', fontFamily: 'Inter, Helvetica, Arial, sans-serif', fontWeight: 900, fontSize: fs, lineHeight: 1.12,
      textShadow: '0 4px 24px rgba(0,0,0,0.7)'}}>
      {ph.map((w, i) => {
        const active = t >= w.startSec && t < w.endSec;
        return <span key={i} style={{color: active ? accent : color, marginRight: i < ph.length - 1 ? fs * 0.25 : 0}}>{w.text}</span>;
      })}
    </div>
  );
};
