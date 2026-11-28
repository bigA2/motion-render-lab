---
name: video-pro
description: Practical recipes for Remotion talking-head SaaS reels (9:16, dark/warm footage) - caption colour systems, camera punch/whip timings, transitions, CSS/SVG post-fx, beat-synced SFX, shot recipes, and reverse-engineering a reference reel into numbers. Use when building or polishing a talking-head reel in src/talk60v2.
---

# video-pro

One pack, seven recipes. Everything is code you can paste into Remotion 4 (`src/talk60v2/fx/*`). No three.js required.

## When to use
- Building/polishing a talking-head reel: captions, cuts, punch-ins, SFX, finishing look.
- Matching a reference reel the user likes (use `reverse.md` first, then the others).
- Not for: full product promos with page captures (see video-shotcraft upstream), photoreal generation.

## Workflow (order matters)
1. **Reverse** (`recipes/reverse.md`) if a reference exists -> a numbers table (cuts, zooms, caption timings).
2. **Beats** (`python3 scripts/beats.py music.mp3 public/beats.json`) -> `sound.md` for hit placement.
3. **Typography** palette + sizes (`typography.md`), captions via `PhraseCaption`.
4. **Camera + transitions** on beats (`camera.md`, `transitions.md`); pick shots from `shots.md`.
5. **Finish** with `Grain`, `Vignette`, `Bloom`, `ChromaticSplit` from `src/talk60v2/fx/postfx.tsx` (`postfx.md`).
6. Verify: `npx tsc --noEmit` (note: repo has 21 unrelated pre-existing errors in img100/v5), then render stills at cut frames and look at them.

## Rules (Karpathy-style)
- Think before coding: state the target numbers; one change at a time; surgical edits only.
- Simplicity: one accent colour per reel, max 2 effects per beat, 1 hero moment per ~5 s.
- Keep seconds as floats; round to frames only inside Remotion.
- Public repo: text/code only, no footage of people committed.
- Third-party licences: see `docs/RESULT_SKP.md`. Recipes are re-expressed, not copied; AGPL/NC sources were read for ideas only.
