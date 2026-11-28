# Shots - 20 recipes for talking-head SaaS reels

Distilled (re-expressed, no code copied) from video-shotcraft shot cards (Apache-2.0; card names in brackets), OpenMontage short-form/typography/sound skills (AGPL - ideas only), and the opus-video-prompts talking-head case. Frames @30 fps. "Hold" = time the viewer can read.

| # | Shot | Recipe | Timing |
|---|------|--------|--------|
| 1 | Hook slam | Cold open on face mid-sentence; first 3 words as hero type scale 1.25->1 with hard shadow [slam-entrance-moves] | 0-45f, text in 6f |
| 2 | Lead-word zoom | First key word huge centre, drifts +6% while held, then shrinks to caption size as the rest of the line pushes in [lead-word-zoom-assemble] | 84f total |
| 3 | Crash-zoom punchline | Wide -> tight 6f ease-in, overshoot back 3-6%, 2f flash [crash-zoom-punch] | 6f move, hold >= 30f before / 45f after |
| 4 | Beat-cut montage | 3-5 cuts on consecutive beats, each scene a different crop of the same take (1.0 / 1.15 / 1.3) [beat-cut-moves] | 1 cut per beat |
| 5 | Rhythm interrupt | Regular cuts, then one deliberately off-beat hold (1.5x length) before the key claim [rhythm-interrupt-moves] | hold 45-60f |
| 6 | Speed-ramp freeze | Footage 1x -> freeze on a gesture, circle/underline the point, thaw [speed-ramp-freeze] | freeze >= 45f |
| 7 | Marker underline | Hand-drawn underline swipes under the claim word, accent colour [marker-underline-title] | draw 10-14f |
| 8 | Gradient word sweep | Highlight sweeps across caption word-by-word in sync with speech [gradient-word-sweep] | per-word timing from words.ts |
| 9 | Pill slot cycle | A pill/chip cycles 3 values ("Founders / Teams / Agencies") then locks [pill-slot-cycle] | 6f per value, lock w/ overshoot |
| 10 | Document typewriter | Screenshot/doc card appears, key line types in at 2 chars/frame [document-typewriter-reveal] | 40-60f |
| 11 | UI frame-zoom | Tight face -> zoom OUT to reveal product UI card at the side [camera.md frame-zoom-out] | 14-20f |
| 12 | Scanline annotate | Scan bar sweeps UI screenshot, bracket locks onto the feature, label pops [scanline-annotate-focus] | sweep 20f, bracket 8f |
| 13 | Hit-counter stats | 3 stat cards slam in; each hit freezes 2f + number pops, counter ticks [impact-feedback] | 12f per card |
| 14 | Impact frame | Kick-synced 3f invert + radial speed lines + RGB split for the single biggest claim [impact-feedback / anime-impact] | 3f, once per reel |
| 15 | Hidden-cut transition | Cover cut with blur/flash/burn peak, swap at peak [transition-hidden-cut] | 8-12f |
| 16 | Circle iris match | Iris closes on a circular element and opens on the next scene's circle [circle-match-iris] | 16f |
| 17 | Brand frame snap | Corner brackets snap around the speaker as the name lower-third lands [brand-frame-snap] | 8f |
| 18 | Glow flyline | Accent glow line travels from caption word to the UI element it refers to [glow-flyline-moves] | 18-24f |
| 19 | Depth layer parallax | Speaker cut-out / UI card / bg shift at 3 speeds on a slow push [depth-layer-moves] | whole shot, +-2% |
| 20 | White-flash logo CTA | Flash on a kick, logo simplifies to mark, CTA chip settles [white-flash-logo-simplify-cut] | flash 4f, hold 60f |

## Extras (talking-head specific)
- **PiP swap** (opus-video-prompts #10): shrink speaker to a circular PiP bottom-right (not covering captions), main frame becomes B-roll tied to the concept being spoken. Keep original audio/captions/duration untouched.
- **Pacing (OpenMontage short-form)**: hook <= 3 s, a visual change every 2-3 s, a payoff every ~7-10 s, loop-friendly last frame.
- **Budget**: <= 1 hero effect (3, 14, or 20) per 8 s; everything else is quiet punch-ins.
- Pick recipes by beat grid (`sound.md`); caption palette from `typography.md`.
