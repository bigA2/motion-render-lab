# Camera - punch-in / whip / frame-zoom-out (30 fps)

All are 2D transforms on the footage layer; apply to a wrapper `<AbsoluteFill style={{transform, transformOrigin}}>`.
Origin = face centre (e.g. `50% 38%`) so the speaker stays framed.

| Move | Frames | Scale | Easing | Use |
|------|--------|-------|--------|-----|
| Punch-in (emphasis) | in 4-6f, hold 20-45f, out 6-8f | 1.0 -> 1.12-1.18 | out `bezier(0.16,1,0.3,1)`, return `bezier(0.65,0,0.35,1)` | on a key word / beat. Alternate with 1.0 to create rhythm |
| Hard crash-zoom | 4-6f (shotcraft crash-zoom-punch uses 6f) | 1.0 -> 1.3 (card: up to 2.6 on UI targets) | ease-in then overshoot-settle 3-6% | one per reel, on a punchline; add 2f white flash 20% |
| Slow push | 90-150f | 1.0 -> 1.06 | linear | under any shot > 3 s so it never feels frozen |
| Whip | 8-10f total, peak blur at f4-5 | translateX 0 -> +-1200 -> in | `bezier(0.7,0,0.2,1)` | scene change; pair with horizontal motion-blur + whoosh SFX 3f early |
| Frame-zoom-out (reveal) | 14-20f | 1.5 -> 1.0 | `bezier(0.16,1,0.3,1)` | from a tight face crop to a card/UI frame (`FrameZoom`) |
| Dutch tilt hit | 5f up, 10f settle | rotate 0 -> 1.5deg -> 0 | spring (damping 12) | on a kick; never > 2deg |
| Shake | 6-10f | +-6px, decays | `random(seed+f)` | impact only, with ChromaticSplit amount 4-8 |

## Code
```tsx
const punch = (f: number, at: number, dur = 30, peak = 1.15) => {
  const up = prog(f, at, at + 5);             // util.prog (easeOut)
  const down = prog(f, at + dur, at + dur + 8, easeInOut);
  return 1 + (peak - 1) * (up - down);
};
// <AbsoluteFill style={{transform: `scale(${punch(f, hitFrame)})`, transformOrigin: '50% 38%'}}>
```
Rules (from shotcraft crash-zoom/rhythm-interrupt cards): cut or punch **on** the beat frame or 1-2f before (anticipation reads on-beat); never punch on consecutive beats more than 3 times; the scene after a whip starts already moving (no static first frame).
