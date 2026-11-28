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
