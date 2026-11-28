# RESULT_SKP - video-pro skill pack (2026-11-28)

Branch `skills/video-pro-2026-11-28` (from `video/talk60-v2-2026-11-28`). All 15 repos cloned (`--depth 1`) OK; read READMEs plus listed skill/recipe/card files. No upstream text or code was copied: recipes are re-expressed with our own numbers. Verification: `npx tsc --noEmit` -> 0 errors in new code; 21 pre-existing errors (src/img100/kit.tsx x20, src/v5/Intro01.tsx) unchanged by this branch.

| Repo | Licence | Used for | Depth |
|------|---------|----------|-------|
| NiazMorshed2007/reanimate | MIT | reverse.md loop (record -> spec -> rebuild -> diff) | SKILL.md read |
| JuneYaooo/rea-video | Apache-2.0 | reverse.md evidence-first shot analysis | README + SKILL.md |
| Vincentwei1021/video-shotcraft | Apache-2.0 | shots.md, camera.md timings (crash-zoom 6f), beat grid method in sound.md | SKILL.md, music-beat-sync.md, 4 cards read; other card names used from listing only (timings in shots.md for those are my own estimates) |
| joeseesun/opus-video-prompts | none stated (all rights reserved by default; prompts copyright original authors) | PiP-swap idea (prompt #10) - idea only, no text | 1 prompt read |
| OpenMontage | AGPL-3.0 | pacing/sound ideas only (listing + skill names); no code/text copied | listing skimmed, not deeply read |
| lemo-opuscar | mixed (docs CC BY-NC 4.0, code other; see its LICENSE) | not used for content (NC) | listing only |
| openmotion (nexu-io) | Apache-2.0 | skill-structure reference (recreate / video-to-template) | listing only |
| awesome-opus5-5-videos | MIT | not used beyond index | not read in depth |
| ClaudeAnimationBase | MIT | not used beyond index | not read in depth |
| pmndrs/react-postprocessing | MIT | Noise/Vignette/Bloom concepts for postfx.tsx | concept only |
| patriciogonzalezvivo/lygia | Prosperity 3.0 (non-commercial) | postfx.md GLSL->CSS ideas only; no code copied | listing only |
| librosa/librosa | ISC | scripts/beats.py (beat_track, onset_detect API) | API known; docs skimmed |
| Dakkshin/after-effects-mcp | MIT | not used (AE-specific) | none |
| pmndrs/react-three-rapier | MIT | not used (3D physics, out of scope) | none |
| sparkjsdev/spark | MIT | not used (Gaussian splats, out of scope) | none |

## Caveats (honest)
- Palette contrast ratios are computed (WCAG formula) against sample footage tones (#2B1D16, #5A4032, #C89A7A), not measured on real footage. On bright skin tones fills drop to ~2.2: stroke/scrim required. "Tested" = computed + stroke rule; spot-check stills.
- `postfx.tsx` and `beats.py` typecheck/syntax-check only; not render-tested or run on audio (librosa not installed here).
- Several repos (7 of 15) were cloned but only skimmed or not used; they added little for a Remotion talking-head scope.

## Files
skills/video-pro/SKILL.md, recipes/{typography,camera,transitions,postfx,sound,shots,reverse}.md, src/talk60v2/fx/postfx.tsx (+ export in fx/index.ts), scripts/beats.py, docs/RESULT_SKP.md.
