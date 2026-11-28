# Sound - beat sync & SFX placement

## Beat/onset -> JSON
```bash
pip install librosa numpy
python3 scripts/beats.py public/music.mp3 public/beats.json --fps 30   # add --hpss for thick mixes
```
JSON: `bpm, t0, period, beats[s], onsets[s], strong[s], *Frames[]`. `strong` = top-20% onset strength = big hit candidates.
Method (from librosa `beat_track`/`onset_detect` docs + video-shotcraft music-beat-sync): don't trust the scalar tempo (can be off 2%+); the script fits a least-squares grid `t_i = t0 + i*T` to the beat sequence. Check for half/double-time confusion: kicks should land on whole beats.

## Remotion
```tsx
import beats from '../../public/beats.json';
const nextBeat = (f: number) => beats.beatFrames.find(b => b >= f) ?? f;
const onBeat = beats.beatFrames.some(b => Math.abs(b - frame) <= 1);
// snap a planned cut to the nearest beat within +-4 frames:
const snap = (f: number) => beats.beatFrames.reduce((a, b) => Math.abs(b - f) < Math.abs(a - f) ? b : a);
```
Speech reel: voice is the clock; snap only *visual accents* (punch-ins, transitions) to beats, never move words.

## SFX hit placement
| Event | SFX | Start relative to visual |
|-------|-----|--------------------------|
| Whip / glitch transition | whoosh / digital zap | 2-4f **before** peak |
| Punch-in / crash zoom | low thud / boom | on the first frame of the move |
| Caption key-word pop | tick / pluck | 0-1f after text appears |
| Number / stat reveal | rise (0.4 s) + hit | rise ends on reveal frame |
| Film burn | air swell | starts at t=0, peak at burn peak |
| CTA | soft chime | on button settle |
Mix: voice -0 dB ref; music -18 to -22 dB, duck -6 dB under voice (`volume` callback); SFX -12 to -8 dB; max 1 SFX per 12 frames; no SFX on a beat that already has a transition SFX.
Offsets: audio frame = `Math.round(sec*fps)`; place with `<Sequence from=...><Audio src=.../></Sequence>`.
