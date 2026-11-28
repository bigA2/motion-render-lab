# talk60v2 reference breakdown (text only)

## Status
The reference footage (5 founder reels, AE cinematic transitions, old-TV effect video) could NOT be downloaded in this run:
the cloud proxy answered 403 for the media host. Per-reel shot breakdowns (VIDEO.md per ref) are therefore **pending**; no footage was
analysed and nothing below is claimed from watching the refs. Re-run once the host is allow-listed:
`rea-video decompose <ref>.mp4 -o out/<ref>` then `rea-video videomd out/<ref>`.

## Method taken from rea-video (JuneYaooo/rea-video)
VIDEO.md package layers: card -> overview/map -> `video/timeline.md` (one line per shot: story, seen, act, camera, overlay,
made~, material~, remake) -> `video/packaging.md` (captions, kinetic text, stickers: timing + style) -> `video/rhythm.md`
(cuts/min, shot lengths, cut points and transition durations in frames) -> `video/remake.md` (code-composited units).
`~` keys mean inferred. For each ref we fill: shots, text animation, camera, transitions.

## Motion guides from openmotion (nexu-io/openmotion)
Matching guides found: `glitch-text` / `text-glitch-rgb` (RGB split + slice jitter), "Glitch Logo Sting", "Tactical Telemetry & CRT
Terminal" (scanlines, flicker, vignette), "Caption Styling" / "Bilingual Captions" / "Frame Caption variants" (phrase captions),
motion-graphic placement skill. Mapped to components:

| Look | Component | Technique |
|---|---|---|
| Lower third (dot -> line -> name) | LowerThird | staged scale/height/clip reveal, mirrored on out |
| Kinetic glow typography | GlowText | per-word rise+blur-in, text-shadow glow decaying 1.6x -> 1x |
| Frame zoom-out | FrameZoom | scale 1 -> 0.7, radius+shadow ramp, ease-in-out 14 f |
| Old TV / CRT | OldTVBackground | scanlines, SVG-noise grain moved per frame, flicker, vignette, optional negate/difference video |
| Glitch / whip | GlitchTransition, WhipBlur | 8-12 f sine envelope; RGB offset + slice jitter / directional blur + shift |
| Captions | PhraseCaption | 2-4 word phrases at 60% height, active word accent, single phrase at a time |
