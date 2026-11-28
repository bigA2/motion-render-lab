# Typography - caption colour systems (dark/warm talking-head footage)

Goal: captions that pop on dark, warm (skin/wood/amber) footage. **Never generic white + yellow.**

## Contrast method
WCAG relative-luminance ratio, computed with the standard formula (L = 0.2126R+0.7152G+0.0722B on linearised sRGB; ratio = (L1+0.05)/(L2+0.05)) against three sample footage tones:
dark `#2B1D16`, mid `#5A4032`, bright skin `#C89A7A`. Footage is not static, so the rule is:
**text colour must be >= 4.5 against its own stroke/scrim, and fill must be >= 4.5 against dark and mid footage.** On bright skin tones (ratios ~2) the stroke/scrim carries legibility, so never ship without it.
Caveat: these are computed ratios against sample tones, not renders over your footage - spot-check stills.

## 5 palettes (fill / accent / stroke) - ratios fill-vs-dark | fill-vs-mid | accent-vs-stroke
| # | Name | Fill | Accent (key word) | Stroke | fill/dark | fill/mid | accent/stroke |
|---|------|------|-------------------|--------|-----------|----------|---------------|
| 1 | Ember Cream | `#FFEFD2` | `#FF8A2B` | `#160C07` | 14.4 | 8.4 | 8.2 |
| 2 | Mint Pop | `#E3FFF0` | `#3DFFB0` | `#07140E` | 15.4 | 9.0 | 14.5 |
| 3 | Hot Magenta | `#FFE0F0` | `#FF4FA3` | `#190611` | 13.3 | 7.8 | 6.4 |
| 4 | Ice Cyan | `#E6F9FF` | `#46D8FF` | `#06121A` | 15.0 | 8.7 | 11.3 |
| 5 | Violet Haze | `#F0E6FF` | `#B49BFF` | `#0F0A1C` | 13.5 | 7.9 | 8.4 |

Accents alone vs mid footage can be < 4.5 (orange 4.0, magenta 3.1, violet 4.1): **always** stroke accent words (>= 6px at 1080w) or sit them on a 55-65% scrim. Warm footage + cool accent (2, 4, 5) separates best; Ember Cream on warm footage relies on the stroke.

## Glow / stroke rules
- Stroke first, glow second. `-webkit-text-stroke` is centred - use `paint-order: stroke fill` + `stroke-width` 2x desired, or 8-direction `text-shadow` fallback.
- Stroke: 6-8px @1080w for body, 10px for hero. Colour = palette stroke, never pure `#000` (reads dirty on warm footage).
- Glow only on the accent word: `text-shadow: 0 0 18px ${accent}99, 0 0 42px ${accent}55`. Never glow the fill white (halo kills contrast).
- Drop shadow for lift: `0 6px 0 stroke` (hard) beats soft shadows on busy footage.
- One accent per reel. Rotate palette per episode, not per line.

## Pairing
- **Serif italic** (emotion / key word): Playfair Display Italic or Fraunces Italic 600, tracking -1%.
- **Bold sans** (claims / numbers / verbs): Inter 800/900 or Archivo Black, tracking -2%, UPPERCASE only for <= 3 words.
- Pattern: sans bold for the sentence, ONE word swapped to serif italic in the accent colour. Don't mix more than 2 families.

## Sizes by role (1080x1920)
| Role | Size | Weight | Notes |
|------|------|--------|-------|
| Hero word / number | 180-240px | 900 | 1 per scene max |
| Caption line | 84-104px | 800 | 2-3 words per phrase, max 2 lines |
| Key-word emphasis | caption x1.15 | italic serif | accent colour |
| Lower third name | 44-56px | 700 | + 32px role |
| Micro label / source | 28-34px | 600 | 70% opacity, still >= 4.5 |

## Placement
- **Chest** (default): y 58-68% of height; below chin, above the platform UI zone (bottom 14%).
- **Side-of-head**: x 6-10% margin, width <= 38%, only when the speaker is off-centre; text left-aligned toward the face, y 25-40%.
- Safe margins: 6% sides (`safe(width)`), 14% bottom, 10% top. Never cover mouth/eyes.
- Entrance: 6-8 frames, scale 0.9->1 + 12px rise, `easeOut`; exit 4 frames. Hold >= 0.5 s per phrase.
