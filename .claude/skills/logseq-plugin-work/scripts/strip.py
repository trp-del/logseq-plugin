# python3 strip.py <dir> <name> <x> <y> <w> <h> [cols] [every]
# The frames of one recording (record.js) side by side, each with its time, cropped to the spot: how the screen moved.
# x y w h are in page points of a 1280-wide recording. A frame the same as the one before it is marked "=".
import sys, json, glob
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1].rstrip('/') + '/'; name = sys.argv[2]; x, y, w, h = map(int, sys.argv[3:7])
cols = int(sys.argv[7]) if len(sys.argv) > 7 else 4; every = int(sys.argv[8]) if len(sys.argv) > 8 else 0
meta = json.load(open(D + name + '.json')); files = sorted(glob.glob(D + name + '-*.jpg'))
pick = list(range(len(files)))
if every: pick = pick[::every]
elif len(pick) > cols * 4: step = len(pick) / (cols * 4); pick = [int(i * step) for i in range(cols * 4)]
F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
tiles, prev = [], None
for i in pick:
    im = Image.open(files[i]).convert('RGB'); sx = im.width / 1280
    t = im.crop((int(x * sx), int(y * sx), int((x + w) * sx), int((y + h) * sx))).resize((w, h))
    same = prev is not None and list(t.getdata()) == prev; prev = list(t.getdata())
    d = ImageDraw.Draw(t); d.rectangle([0, 0, 120, 20], fill=(255, 255, 255)); d.text((4, 2), f'{meta["times"][i]} ms' + (' =' if same else ''), fill=(200, 40, 40), font=F)
    tiles.append(t)
rows = (len(tiles) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (w + 6), rows * (h + 6)), (120, 120, 120))
for k, t in enumerate(tiles): sheet.paste(t, ((k % cols) * (w + 6), (k // cols) * (h + 6)))
sheet.save(D + name + '-strip.png'); print(D + name + '-strip.png', len(files), 'frames', sheet.size)
