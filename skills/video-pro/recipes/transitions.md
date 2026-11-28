# Transitions - Remotion snippets (8-12 frames)

Existing components in `src/talk60v2/fx/Transitions.tsx`: `GlitchTransition`, `WhipBlur`, plus others - reuse first. Pattern: envelope `e = sin(pi*t)` over the window, hide cut at `e ~ 1` (frame 5 of 10).

## Hidden cut
Swap the A/B scene exactly at the peak frame. The peak must fully obscure the frame (blur >= 40px, or flash opacity 1, or burn >= 0.9).

## Glitch
```tsx
<GlitchTransition start={cut-5} duration={10}>{scene}</GlitchTransition>
// or build from ChromaticSplit:
<ChromaticSplit amount={22*e} jitter={14*e}>{scene}</ChromaticSplit>
// + 6 horizontal slices with clipPath inset() and random translateX (see component)
```
## Whip blur
Horizontal blur via SVG `feGaussianBlur stdDeviation="${60*e} 0"` + translateX(dir * 900 * e^2). Add 2-3f overlap of next scene entering from the opposite side.
```tsx
<svg width={0} height={0}><filter id="mb"><feGaussianBlur stdDeviation={`${60*e} 0`}/></filter></svg>
<AbsoluteFill style={{filter: 'url(#mb)', transform: `translateX(${dir*900*e*e}px)`}}>{scene}</AbsoluteFill>
```
## Film burn
Warm light-leak that peaks at the cut.
```tsx
const FilmBurn: React.FC<{start: number; duration?: number}> = ({start, duration = 12}) => {
  const f = useCurrentFrame(); const t = (f - start) / duration;
  if (t < 0 || t > 1) return null; const e = Math.sin(t * Math.PI);
  return <AbsoluteFill style={{mixBlendMode: 'screen', opacity: Math.min(1, e * 1.2), pointerEvents: 'none',
    background: `radial-gradient(ellipse at ${20 + t * 60}% 60%, #FFF3D0 0%, #FF9A3C 30%, #C2301A 60%, transparent 85%)`}} />;
};
```
## Cross-zoom
Outgoing scales 1 -> 1.6 with radial-ish blur and fades; incoming scales 0.7 -> 1.
```tsx
const t = prog(f, start, start + 10, easeInOut);
<AbsoluteFill style={{opacity: 1 - t, transform: `scale(${1 + 0.6*t})`, filter: `blur(${14*t}px)`}}>{A}</AbsoluteFill>
<AbsoluteFill style={{opacity: t,     transform: `scale(${0.7 + 0.3*t})`, filter: `blur(${14*(1-t)}px)`}}>{B}</AbsoluteFill>
```
Rules: one transition family per reel (plus the hero one), duration 8-12f, SFX whoosh starts 2-4f **before** the peak, never transition inside a sentence's stressed word.
