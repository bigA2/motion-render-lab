# RESULT talk60v2 FX

Code: `src/talk60v2/fx/` (exports via `fx/index.ts`). Entry `src/talk60v2/index.ts`, compositions `FxDemo-1x1` (1080x1080) and
`FxDemo-4x5` (1080x1350), 30 fps, 180 f (6 s). Sizes scale from composition width; margins 6%.
`npx tsc --noEmit`: no errors in talk60v2 (pre-existing errors elsewhere in repo unchanged). One still per component rendered (not committed).

| Component | Props |
|---|---|
| LowerThird | name, role?, photoSrc? (circular), inFrame?, outFrame, accent?, textColor?, bottom? |
| GlowText | text, palette? (text/glow/accent; GLOW_PALETTES), stagger?, startFrame?, accentWords?, fontSize?, align? |
| FrameZoom | children, background?, outStart, returnStart, duration?, scaleTo? (0.7), radius? |
| OldTVBackground | videoSrc?, blend? (none/negate/difference), base?, scanlines?, grain?, flicker?, vignette?, children? |
| GlitchTransition | children, start, duration? (8-12) |
| WhipBlur | children, start, duration? (8-12), direction? |
| LogoReveal | logoSrc?, wordmark, startFrame?, color?, accent? |
| PhraseCaption | words {text,startSec,endSec}[], maxWords? (2-4), accent?, color?, y? (0.6) |
| CTAEnd | headline?, url?, voiceSrc? (audio slot), background?, accent? |

Not done: per-reference VIDEO.md breakdowns (reference host blocked, 403) - see docs/talk60v2_VIDEO_refs.md.
Public/talk60v2/ is gitignored; no private media committed.

DONE no
