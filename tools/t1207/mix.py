# Exact audio mix: cleaned voice x1.12 + procedural SFX cues (same volumes as the composition).
import json, subprocess
cues = json.load(open('talk1207/sfx_cues3.json'))
ins = ['-i', 'talk1207/voice_clean.wav']; fl = ['[0:a]volume=1.12[v0]']; labs = ['[v0]']
for i, c in enumerate(cues, 1):
    ins += ['-i', f"talk1207/assets/sfx/{c['kind']}.wav"]
    ms = int(c['t'] * 1000); fl.append(f"[{i}:a]volume={c['v']},adelay={ms}|{ms}[s{i}]"); labs.append(f'[s{i}]')
fl.append(''.join(labs) + f'amix=inputs={len(labs)}:normalize=0:duration=first,alimiter=limit=0.95[m]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fl), '-map', '[m]', '-ac', '2', '-ar', '48000', 'mix.wav'], check=True)
print('mix ok', len(cues), 'cues')
