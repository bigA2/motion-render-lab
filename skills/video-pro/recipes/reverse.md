# Reverse - study a reference reel and turn it into numbers

Method merged from **reanimate** (record -> spec rows -> rebuild -> re-record -> diff until the numbers match) and **rea-video** (per-shot "how was it made", evidence-first, write "unknown" instead of guessing). Footage of people stays on the local machine - never commit frames; commit only the numbers.

## 0. Rules
- Evidence over vibes: every claim = a frame number or a measurement. Unsure -> "TBD (lean X, 70%)".
- Fidelity level, say it up front: **motion-faithful** (timings +-80 ms, easing family, direction) vs **pixel-faithful** (also colours/sizes). Default motion-faithful.
- Local only; reference is for study, rebuild with your own footage/copy.

## 1. Extract
```bash
ffprobe -v error -show_entries stream=r_frame_rate,width,height,duration ref.mp4
mkdir -p .ref/frames && ffmpeg -i ref.mp4 -vf fps=30 .ref/frames/f%04d.png      # every frame (short clips)
ffmpeg -i ref.mp4 -vf "select='gt(scene,0.25)',showinfo" -f null - 2>&1 | grep pts_time   # cut candidates
ffmpeg -i ref.mp4 -vf fps=3,tile=6x5 .ref/sheet.png                              # contact sheet to read first
ffmpeg -i ref.mp4 -vn -ac 1 -ar 22050 .ref/a.wav && python3 scripts/beats.py .ref/a.wav .ref/beats.json
```
Read the contact sheet first, then zoom into frames around each cut (+-6f).

## 2. Per-shot table (fill one row per shot)
`# | start f | end f | len | footage? (live/generated/screen/code-render) | crop & scale | camera move | caption (text, font class, colour, stroke, y%) | transition | sfx | beat? (nearest beat +-f)`

## 3. Per-element motion spec
One row per element per property: `element | prop | start f | dur f | from -> to | easing | delay/stagger`.
How to get numbers:
- **Scale/position**: measure bbox of a fixed landmark (eye line, logo) per frame (pixel crop + eyeball, or `ffmpeg -vf crop` and compare); plot over frames -> read start/dur; fit easing: fast-start+long-tail = easeOut (our `bezier(0.16,1,0.3,1)`), symmetric = easeInOut.
- **Colour**: eyedrop caption fill/stroke/accent from a zoomed frame (`python3 -c "from PIL import Image; print(Image.open('f0123.png').getpixel((x,y)))"`); compute contrast with the formula in `typography.md`.
- **Type size**: cap-height px / frame height -> % -> map to our size table.
- **Cut rhythm**: list cut times; divide by the beat period -> are cuts on beats (every 1, 2, 4)? Record the pattern.
- **Glitch/whip length**: count frames from first distorted to first clean frame.
- **SFX**: read the waveform/onsets near each visual event; record offset in frames (before/after).

## 4. Rebuild & verify (reanimate loop)
1. Implement from the table with `fx/*` components.
2. Render the same frame numbers: `npx remotion still ... --frame=N`.
3. Compare side by side (contact sheet of ref vs ours at cut frames, and at +-3f around each hit). Differences > 3f in timing or > 10% in scale -> fix numbers, repeat.
4. Stop when timings are within +-80 ms and the user agrees on look; don't chase pixel parity unless asked.

## 5. Output
Save `docs/reverse/<name>.md` with: reel length/fps, BPM, shot table, motion spec, palette (hex + contrast), SFX map. No frames, no faces in git.
