# Fetch one icon per website and pack them into atlas sheets for the FansaChat app map.
# Input: domains.json (list, layout order, '' = no website). Output: out/sheet_NN.webp + out/index.json
import json, io, hashlib, os, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
CELL, COLS = 48, 32                      # 32x32 cells of 48 px -> 1536 px sheets, 1024 icons each
doms = json.load(open('tools/appicons/domains.json'))
uniq = sorted({d for d in doms if d})
UA = {'User-Agent': 'Mozilla/5.0 (app-map icon builder)'}
def get(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=12) as r:
            return r.read()
    except Exception:
        return None
# Google's service returns the same grey globe for sites with no icon: learn its hash, treat it as "no icon".
DEFAULT = {hashlib.md5(b).hexdigest() for b in [get('https://www.google.com/s2/favicons?domain=no-such-site-zq81x.example&sz=64') or b'']}
def icon(d):
    b = get(f'https://www.google.com/s2/favicons?domain={d}&sz=64')
    if not b or hashlib.md5(b).hexdigest() in DEFAULT:
        b = get(f'https://icons.duckduckgo.com/ip3/{d}.ico')
    if not b: return None
    try:
        im = Image.open(io.BytesIO(b)); im.load()
        im = im.convert('RGBA')
        if im.width < 16: return None
        return im.resize((CELL, CELL), Image.LANCZOS)
    except Exception:
        return None
with ThreadPoolExecutor(48) as ex:
    ims = list(ex.map(icon, uniq))
ok = [(d, im) for d, im in zip(uniq, ims) if im is not None]
print('icons', len(ok), 'of', len(uniq), flush=True)
os.makedirs('out', exist_ok=True)
cell = {}
per = COLS * COLS
for s in range(0, len(ok), per):
    sheet = Image.new('RGBA', (COLS * CELL, COLS * CELL), (0, 0, 0, 0))
    for k, (d, im) in enumerate(ok[s:s + per]):
        sheet.paste(im, ((k % COLS) * CELL, (k // COLS) * CELL))
        cell[d] = s + k
    sheet.save(f'out/sheet_{s // per:02d}.webp', 'WEBP', quality=82, method=6)
# per app (layout order): atlas cell number, or -1 = letter badge
json.dump({'cell': CELL, 'cols': COLS, 'per': per, 'sheets': (len(ok) + per - 1) // per,
           'app': [cell.get(d, -1) if d else -1 for d in doms]}, open('out/index.json', 'w'), separators=(',', ':'))
print('sheets', (len(ok) + per - 1) // per)
