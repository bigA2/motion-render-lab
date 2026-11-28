# RESULT talk60v2

Branch `video/talk60-v2-2026-11-28` (merged `video/talk60-v2-fx-2026-11-28`; only its `fx/util.ts` is reused, the other fx components did not match the brief's layouts so v2 has its own in `Talk60v2.tsx`).
Comps: `Talk60v2-1x1` (1080x1080) and `Talk60v2-4x5` (1080x1350), 30 fps, 1423 f (43.4 s talk + 4 s CTA). Entry `src/talk60v2/index.ts`:
`npx remotion studio src/talk60v2/index.ts` (media in `public/talk60v2/`, gitignored). Props: `ratio`, `preview` (SFX/music `<Audio>` in Studio; the workflow passes `false`), `ctaVoice` (default `talk60v2/cta.wav`, played only if the file exists).

## Files
- `src/talk60v2/words.ts` - transcript, pause cut (gap > 0.45 s cut, 0.12 s pads) -> 12 kept segments (video + audio use the same list), `E()` source->edit time, caption phrases, moments `M`, `SFX`/`CUES`, `MUSIC`, `BRAND`.
- `src/talk60v2/Talk60v2.tsx` - composition. `scripts/talk60v2/plan.ts` (segments+cues JSON) and `mux.sh` (voice/music/SFX mix). `.github/workflows/talk60v2.yml`.

## Moments (edit seconds; source time in brackets)
1. 0.12-2.0 hook [1.2-3.1]: punch 1.0->1.22 in 9 f (easeOutCubic), eases back; serif-italic `AI` + `IS NOT GOING TO` + huge `REPLACE US`, 6 f RGB split + shake on `AI`; glitch + impact SFX.
2. 6.5-11.3 name [8.5-13.3]: dot, line 0->120 px (10 f), `Aminur Rahman Noor` (sans 700) + `Solo founder` (serif italic, cyan), 120 px founder.jpg with white ring left of the line, reverse out at [13.3]; captions hidden meanwhile.
3. 8.5-10.5 tagline [10.5-12.5]: cyan sweep bars behind `Bangladesh's first AI workflow automation tool` (bottom, y 83%).
4. 12.1-13.1 brand [14.4-15.8]: logo 180 px + `FansaChat` blur 20->0, scale .9->1, dim, whoosh.
5. 18.2-21.3 how [22.6-26.2]: frame zooms to 0.68, 28 px radius, cyan glowing border, striped dark bg + dust clip (screen, 0.5) + vignette; `How it` (serif italic) + `WORKS` (sans); whip blur on the way back, zoom-back whoosh at 21.3. Intro: 0.9 -> 1 in 15 f.
6. 25.5-26.1 `NO.` [31.2-31.8]: punch 1.15, huge glowing `NO.`, bass hit.
7. 26.6-29.0 hook repeat [32.8-35.2] smaller, cyan bar on `replace`.
8. Chips `Every Monday`, `Every Friday`, `Manual task` (glass, staggered beside head); `Automate that.` glowing finale with sparkles. 1.08 hold at `virtual steps`.
9. CTA 4 s: logo, `Join the waitlist` (sans), `fansachat.com` (serif italic cyan) on striped bg; silent slot `cta.wav`.
Camera: punch only at 1, 6, `virtual steps`; otherwise steady; max 1.22.

## Fonts / colours
Instrument Serif Italic (public/fonts, local) for connecting words and titles; Inter Tight 800/700 (Google Fonts, falls back to Inter/Helvetica if offline) for key words. White + soft glow `0 0 18px rgba(255,255,255,.45)`, cyan `#5fd4ff`, violet `#a78bfa`; no yellow. Captions 1-4 words at ~57% height, per-word reveal opacity + 14 px + blur 6->0 over 6 f.

## SFX (public/talk60v2/sfx/, edit constants in `words.ts`)
glitch-fx-transitions-8-311809 (hook, .5), whoosh-velocity-383019 (brand .35, how .5), simple-whoosh-02-433006 (lower third in/out .4/.3), whoosh-end-384629 (zoom back .5), keyboard-typing-fast-371229 (`manual task`, .12).
**Guessed, EDIT:** `IMPACT = mechanical-impact.mp3` (hook hit, .55) and `BASS = bass-hit.mp3` (`NO.`, .6): I cannot see your sfx list from here; if the file is missing the mux synthesizes a sine boom (70 Hz / 48 Hz).
Music: `public/audio/02_calm-minimal_once-more-with-you_loyalty-freak-music.mp3` (Loyalty Freak Music, CC0 per MUSIC_CREDITS.md), loudnorm -35 LUFS = -22 dB under the -13 LUFS voice, 1.5 s fade in / 2 s out.

## Audio chain (Actions)
voice cut to the same segments (12 ms fades) -> arnndn (rnnoise-models sh.rnnn) -> highpass 80 -> acompressor 3:1 -> +2 dB @3 kHz -> loudnorm I=-13 TP=-1; amix voice + music + SFX (+ cta.wav at the CTA if the tunnel serves it); alimiter. Renders muted, mux with ffmpeg (aac 192k). Tar (1x1, 4x5, 2 fps contact sheet 10x10) is PUT to `$base_url/out/talk60v2.tar.gz`; media deleted at end; no artifacts.

## Verified here (placeholder media, not committed)
`remotion render` of both comps (frames 0-120) OK; stills of moments 1-9 checked visually in both ratios; `mux.sh` ran end to end (47.4 s mix). The full workflow was NOT run (no tunnel URL here). Not done: openmotion / rea-video clones (not needed for the code), real-footage face position (camera origin guessed at 50%/38%, constant `transformOrigin` in `Talk60v2.tsx`), 4:5 layout uses the square footage letterboxed in a 28 px framed box.

## v3 (founder feedback pass)
- **Safe zone**: `src/talk60v2/layout.ts` holds the geometry (face box x33-67 / y8-52, neck y50-58, camera origin 50/38, frame transforms) plus `safeZone()` and an overlay registry. `node --experimental-strip-types scripts/talk60v2/safezone.ts` checks every overlay against the face box for each frame, in both ratios, and exits 1 on a hit. It passes. All overlays sit at chest (captions y 60-76%, baseline 66-74%); in 4:5 they map into the framed video area.
- **FansaChat**: frame zooms to 0.72 and shifts down; logo + wordmark sit above the frame.
- **Lower third**: appears on "I'm" and leaves after "founder," (14 f in, 12 f out). White line, text starts 16 px right of it. Name 46 px, role 'Solo founder · FansaChat' 28 px. Sits at y 60-68%, the bar at y 74%+. The duplicate 'SOLO FOUNDER' caption is removed.
- **Glass bars**: blue gradient, blur 10, 1 px border, glow. Sweep in 14 f at the word, hold to the last word + 0.25 s, out 12 f.
- **Capsules**: Monday / Friday / Manual task gradients (`CAP` in `fx/Calendar.tsx`). Monday and Friday appear as the calendar legend; Manual task sits at the chest side.
- **Calendar** (`fx/Calendar.tsx`): the frame slides left with horizontal motion blur, a December 2026 month view comes in, a cursor taps Mon 7 then Fri 11 and the recurring chips 'Weekly report' / 'Invoice run' appear. After about 1.1 s the frame comes back from below at 0.72, then zooms to full.
- **Manual task**: caption 'every day · manual task', lucide gear + wrench (`fx/Gear.tsx`) in a spring orbit, and two quiet click cues (the typing sample).
- **Captions**: white, 2 px dark stroke (paint-order) + glow, accent words in glass-blue gradient text, 58 px, opacity 1 while active.
- **CTA**: 5 s card with the new headline, sub, glass pill button, 'Link in bio'. `cta.wav` slot kept. Total 48.4 s.
- Kept: hook punch-in, how-it-works zoom with TV dust, music, SFX, audio chain.
- **Verified** with placeholder media (a drawn face box): stills at hook, lower third, bar, hook repeat, calendar (3 phases), manual, automate, CTA in both ratios; `tsc` clean for `src/talk60v2`; safe-zone script OK. The full render and mux were not run. The calendar timing is judged from stills only.


## v3.2 (founder fixes)
1. Repeat hook (32.8-35.2): `HookLine`, one nowrap line, per-word rise, a single glass chip behind "replace" only (no duplicated text).
2. Text stroke <= 1px everywhere + soft shadow `0 2px 10px rgba(0,0,0,.45)`.
3. Hook 1.2-3.1: glass plate (12% white, blur 14, 1px border, r22) at 64% height; cyan laser line reveals the text L->R in 12 f.
4. Lower third role line: 34px / 600.
5. Title "If not," (serif italic) + "HOW IS IT POSSIBLE?" (sans 800 glass-blue gradient), word-synced to 22.8/24.3/24.6/24.8/24.9.
6. Intro 0-0.8 s: SVG feMorphology mosaic 48,24,12,6,3,1 px, 4 glitch slices (2 f each, red/cyan fringe), red flash, landing zoom kept.
7. Calendar: one world canvas (founder (0,0), calendar (+1.3W,0), return card (+1.3W,+1.1W)), single camera `calCam` with cubic-bezier(.65,0,.35,1): out 9 f, track right, in, hold, out, down, in; 72 f = 2.4 s from E(44.3). Old motion blur / slide removed.
8. Echo clones: 3 offset alpha copies from `clones/NNNN.png` + `manifest.json`; workflow step runs rembg u2net_human_seg, skips cleanly on failure.
9. 40.9-42.4: full-screen `refs/vw_31771.mp4` cut (zoom 1.0->1.06, -15%, 8 f cross-fades), caption kept.
Workflow: vw_31771 / vw_12748 added to downloads (cta.wav was already fetched). Verified: tsc clean for src/talk60v2, safe-zone OK, placeholder stills (`scripts/talk60v2/stills.mjs`) in both ratios; real footage not seen by the agent.

## v3.3 (founder fixes, live)
1. Fonts: Montserrat only (`@remotion/google-fonts`, 700 base / 800 keywords); no serif or italic anywhere. Captions 68px, white vertical gradient, soft shadow + glow, no stroke, keyword #7cc4ff on a glass chip, per-word entry (translateY 40, blur 12, 8 f, 4 f before the word), groups 10-20 chars.
2. One text scheduler `src/talk60v2/schedule.ts`: caption groups end exactly when the next starts and are clipped by special titles (hook, hook2, how, NO, automate, manual, lower third, brand, calendar). `scripts/talk60v2/overlap_check.ts` asserts at most one text layer per frame (passes). Note: the check proves the schedule data, not the rendered pixels.
3. Intro punch on 'Hello everyone': zoom punch 1.25 to 1.0 with horizontal blur 20 to 0 (10 f), 2 f RGB split, 3 f white flash, whoosh+impact+glitch SFX.
4. Virtual room: clones and vw_31771 cutaway removed. `fx/V33.tsx` `VirtualRoom`: vr_19583 tunnel (cover, push 1.0 to 1.08) under the rembg matte sequence (founder + chair), cyan rim, 10 f scan wipe in from the right and back out. Workflow step runs rembg isnet-general-use (fallback u2net_human_seg) on source 39.3-42.4 at 30 fps into `public/talk60v2/matte/` + manifest; if it fails the effect is skipped. vr_19583 added to the downloads.
5. Calendar camera: 108 f (3.6 s), starts at 'every day morning work' so it ends where 'manual task' begins. Zoom out to 0.35, quadratic-bezier arc (control -0.25W) to the calendar at 1.7W, rotate 0 to -3 to 0, cubic-bezier(.45,0,.2,1), arc back (control +0.25W) and zoom in to the same single founder card.
6. Transitions with SFX: intro punch, whip-pan before 'If not', zoom punch before 'NO.', scan wipe into the virtual room, light leak out of the calendar, RGB glitch + leak into 'Part ONE'.
7. Kept: lower third, logo, gear, calendar UI, white TV bg, loop ending, audio chain; total unchanged.
Verified: tsc clean for src/talk60v2, overlap_check OK, safe-zone OK. NOT verified: placeholder stills could not be rendered (no placeholder media in this checkout, footage 404), so nothing was seen visually; real footage and the matte were not run. Remaining risks: 'Part' / fansachat.com sizes, calendar UI timing against the longer hold, transition SFX file names.

v3.3 DONE no
