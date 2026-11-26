# talk60 research notes

## nexu-io/openmotion
- License: **Apache-2.0** (LICENSE in repo root) -> vendoring is allowed with attribution/NOTICE. I did **not** vendor any code: its engine is an HTML/agent-driven studio (Motion.md, HyperFrames timeline) rather than React/Remotion components, so nothing dropped in cleanly. Learn-only.
- Useful ideas taken (skills/openmotion-production/references):
  - `typography.md`: give each text role a job (narration captions vs. display titles vs. data); choose type from the real words; check hierarchy in the actual frame. -> one heavy grotesque (Bricolage Grotesque 800, already in `public/fonts`) for captions, same family for kinetic text, UI chips in the same face.
  - `sound.md` / `verification.md`: word-level captions need strictly ordered word timestamps; use `pacing: word` only for a single continuous audio source; verify cue intervals against real speech windows (ffprobe/silencedetect); keep captions off focal UI. -> words.json is remapped through the cut timeline, and `verify_sync.py` checks it on rendered frames.
  - Preset thinking for captions (bar/clean/outline/yellow/card/cinema): we use "outline + yellow active word".

## Remotion
- `OffthreadVideo` + `startFrom` inside one `<Sequence>` per kept segment = frame-accurate cuts with no re-encode. Video rendered `--muted`; audio is rebuilt with ffmpeg (Remotion's `volume` is per frame, 33 ms, too coarse for 10 ms fades).
- `Easing.bezier(0.22,1,0.36,1)` (ease-out "expo-ish") drives zoom/slide; `spring()` drives pop-ins of chips and words.
- `calculateMetadata` sets duration from the cut timeline; `--props=file.json` feeds the plan.
- Deterministic canvases: particles/grain are pure functions of the frame (seeded RNG), so parallel render chunks stay consistent. Needed because render order is not playback order.
- Cloud Chrome: pass `--browser-executable` (BROWSER_EXEC) when Remotion cannot download Chrome; CI uses `npx remotion browser ensure`.

## Style notes (Captions.app / kinetic SaaS)
- 2-4 word beats, break on punctuation, >0.35 s gaps or ~22 chars; current beat pops in (scale .88->1 spring); active word yellow (#ffd60a) and 1.12x; white fill with dark stroke/shadow for legibility on any footage.
- Key nouns become UI: Gmail/Slack chips with logo (`public/logos/ap/gmail.png`, `slack.png` present in repo; falls back to a text chip), "under ten seconds" -> count-up 0->10, "broken" -> red flashing preview card, "fixed" -> card turns green with "Fixed in 3.8 s" counter. Extra chip words via `edit.json.keywords`.
- Dead moments: zoom out 15% (ease-out), rounded card slides up on a curved path (sine x-sway + slight rotation), full-screen kinetic text for the words of that stretch on particles or vintage paper, then returns.
