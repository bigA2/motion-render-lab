# talk60: presets applied (v2)

Source: fansachat-research branch `video-study-2026-11-15` (`DEEP_STUDY_2026-11-15.md`, `DETAILS_ADDENDUM_2026-11-17.md`, `PRESETS.json`), read only.

| Area | Applied | Where |
|---|---|---|
| Easing | `easeInOut` bezier(.33,0,.67,1) is the default (zoom-out, return, counters); `easeOut` bezier(0,0,.58,1) for the camera pull-out; `easeOutStrong` bezier(.05,.7,.1,1) for the dead-moment slide landing. Replaces the earlier unmeasured (.22,1,.36,1). | `lib.ts` |
| Durations | Dead zoom 12-18 frames (0.4-0.6 s, in the measured move range 8-34 f); word entrance: translateY 24 px over 18 f; chip/counter fade-out 12 f (line_fade_out); pops use spring damping 12 (overshoot allowed for pops only, ADDENDUM #13). | `lib.ts`, `Overlays.tsx` |
| Type scale (1080 px wide) | Captions 64 px (top of headline range 44-64), weight 800, tracking -0.01 em, <= 2 lines; chips 44 px uppercase +0.04 em (lower bound of headline range); dead-moment kinetic text 0.15 x width (162 px, below the hero range 270-430 px because up to 3 words stack). Same px on 4:5. | `Overlays.tsx` |
| Camera breath | Push-in 1.0 s to 1.10 (10 %/s, preset 11 %/s) then pull-out in 0.37 s (about 27 %/s, preset 30 %/s), on the video only so text stays sharp; plus hold zoom 1.00-1.02 (<= 1.5 %/s, preset 1-3 %/s). Scale never goes below 1, so a square source fills 1:1 with no edges. | `lib.ts camScale`, `Talk60.tsx` |
| Pacing | Camera breath is re-triggered at a beat start at least every 2.8 s (re-hook every 2-4 s); chips are rationed to one per 1.5 s; dead moments keep the zoom-out/slide/kinetic-text change of scene. | `lib.ts breathTimes`, `Overlays.tsx` |
| SFX on action | Cues written to `props.sfx`: `pop` on the chip frame, `whoosh` when a dead moment starts to slide (not on cuts, per section 6.4). Mixed at gain 0.3-0.35 under the voice from `public/sfx/presets/{pop,whoosh}.wav`; skipped silently if absent. Max 6 per spot rule not binding for a 60 s piece. | `prep.mjs`, `audio.mjs` |
| Layout | Subject anchor and lower-third captions: captions at 86 % height (1:1) / in the bottom band (4:5); chips at the top corners (1:1) / top band (4:5). Pay-off card moved to the top-right corner, off the face. | `lib.ts layoutFor` |

Not applied (not relevant to a talking head): word stagger delay between words (words appear when spoken, so sync stays exact), blur-glow resolve, marquee, whip zoom, glass tiles, music/beat cutting.
