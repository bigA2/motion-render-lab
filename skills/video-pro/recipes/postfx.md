# Post-FX in plain CSS/SVG (no three.js)

Implemented in `src/talk60v2/fx/postfx.tsx` (exported via fx index): `Grain`, `Vignette`, `Bloom`, `ChromaticSplit`.

## Stack order (bottom -> top)
footage -> (Bloom wrapper) -> captions -> Vignette -> Grain.   Keep captions **outside** ChromaticSplit unless it's a hit, or they fringe.

```tsx
<AbsoluteFill>
  <Bloom radius={18} intensity={0.45}><Footage/></Bloom>
  <Captions/>
  <Vignette strength={0.5}/>
  <Grain opacity={0.1}/>
</AbsoluteFill>
```
## Settings that work on warm/dark footage
| FX | Subtle (default) | Hit |
|----|------------------|-----|
| Grain | opacity 0.08-0.12, hold 2f, `overlay` | 0.2 for 4f |
| Vignette | strength 0.45-0.55, inner 55%, warm tint `10,5,2` | 0.7 on punch-in |
| Bloom | radius 14-20, intensity 0.35-0.5 | intensity 0.8 on flash |
| ChromaticSplit | 0-2px static | 6-22px, 6-10f, with jitter |
Perf: Bloom and ChromaticSplit render children 2-3x - use on the footage layer only, not full comps. SVG `feTurbulence` is slow at 4K; render grain at `size=220` or pre-bake a 256px noise PNG and tile it.

## Lygia ideas ported (GLSL -> CSS/SVG)
- `filter/*` gaussian/box blur -> `filter: blur()`; radial blur -> stacked scaled blurred copies (cross-zoom).
- `color/space` / `color/tonemap` -> `contrast()+saturate()+brightness()` approximations; split-tone via two `mix-blend-mode: soft-light` gradients (teal shadows `#0B3A4A`, amber highlights `#FFB566` at 15-25%).
- `generative/*` noise -> `feTurbulence` (grain, heat shimmer via `feDisplacementMap` on 2% scale).
- `sdf/*` vignette-like masks -> `radial-gradient` / `mask-image`.
Licence note: lygia is Prosperity (non-commercial) - ideas only, no code copied.
