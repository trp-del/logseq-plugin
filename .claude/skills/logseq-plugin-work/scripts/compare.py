#!/usr/bin/env python3
"""One finding, one picture: NOW above PROPOSED, large, with the difference marked.

  python3 compare.py --title "1. The message after tagging" --now now.png --proposed proposed.png --out finding-1.png \
      [--crop X,Y,W,H] [--note-now "this message goes"] [--note-proposed "no message"] \
      [--box X,Y,W,H:"the tag already shows here"] [--no-mark] [--label-now "With Nodus"] [--label-proposed "Without"] [--no-title]

Coordinates are in page points (what the browser reports), not image pixels; --scale says how many image pixels a point
is (2, as look.js shoots). --crop first: cut to the spot, so the words in the picture are at least as large as on screen.

The place where the two pictures differ is found and outlined in red on NOW (and in green on PROPOSED), so the owner never
has to hunt for the change ("they look the same", 6 December 2026). It prints what it found:
  - "IDENTICAL": the pictures do not differ. Do not send it; the proposal is not in the picture.
  - "differs in N% of the picture": if that is nearly all of it, the two were not taken in the same state.
"""
import argparse
from PIL import Image, ImageDraw, ImageFont, ImageChops

RED, GREEN, BLUE = (200, 30, 30), (20, 130, 50), (30, 90, 200)
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

def four(text): return [int(float(v)) for v in text.split(',')]

def beside(d, left, top, right, bottom, text, font, edge):
    # where a label for the outlined place goes: to its right when there is room, else under it
    w = d.textlength(text, font=font)
    if right + 24 + w < edge - 30: return (right + 24, (top + bottom) / 2 - font.size / 2 - 3)
    return (max(30, min(left, edge - 34 - w)), bottom + 18)

def words_on(d, at, text, font, colour):
    # a label on a white patch, so it reads whatever lies under it
    x, y = at; w = d.textlength(text, font=font)
    d.rounded_rectangle([x - 8, y - 4, x + w + 8, y + font.size + 10], radius=8, fill='white')
    d.text((x, y), text, fill=colour, font=font)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--title', required=True); ap.add_argument('--now', required=True); ap.add_argument('--proposed', required=True); ap.add_argument('--out', required=True)
    ap.add_argument('--crop'); ap.add_argument('--scale', type=float, default=2)
    ap.add_argument('--note-now', default=''); ap.add_argument('--note-proposed', default='')
    ap.add_argument('--box', action='append', default=[], help='X,Y,W,H:words  a blue box on both pictures, for what stays')
    ap.add_argument('--no-mark', action='store_true'); ap.add_argument('--max-width', type=int, default=1900)
    ap.add_argument('--label-now', default='Now'); ap.add_argument('--label-proposed', default='Proposed')   # e.g. "With Nodus", "Without: Logseq's own"
    ap.add_argument('--no-title', action='store_true', help='leave the title out, for a page that puts it in its own heading')
    a = ap.parse_args()
    k = a.scale
    now, prop = Image.open(a.now).convert('RGB'), Image.open(a.proposed).convert('RGB')
    if prop.size != now.size: prop = prop.resize(now.size)
    cx = cy = 0
    if a.crop:
        cx, cy, cw, ch = four(a.crop); box = (int(cx * k), int(cy * k), int((cx + cw) * k), int((cy + ch) * k)); now, prop = now.crop(box), prop.crop(box)
    diff = ImageChops.difference(now, prop).convert('L').point(lambda v: 255 if v > 12 else 0).getbbox()
    if not diff: print('IDENTICAL: the two pictures do not differ inside the crop. Do not send this.')
    else:
        share = (diff[2] - diff[0]) * (diff[3] - diff[1]) / (now.width * now.height)
        print(f'differs in {share:.0%} of the picture, at points {[round(v / k) for v in diff]} of the crop')
    # shrink only if wider than max-width; never enlarge past 1:1
    s = min(1, (a.max_width - 40) / now.width)
    if s < 1: now, prop = (im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS) for im in (now, prop))
    F, f = ImageFont.truetype(BOLD, 40), ImageFont.truetype(BOLD, 30)
    head = 0 if a.no_title else 85
    W, H = now.width + 40, head + 2 * (now.height + 66) + 10
    out = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(out); y = 14
    if not a.no_title: d.text((20, y), a.title, fill='black', font=F); y += 70
    for label, col, pic, note in ((a.label_now, RED, now, a.note_now), (a.label_proposed, GREEN, prop, a.note_proposed)):
        d.text((20, y), label, fill=col, font=f); y += 46
        out.paste(pic, (20, y)); d.rectangle([18, y - 2, 21 + pic.width, y + pic.height + 1], outline=col, width=4)
        for spec in a.box:
            place, _, words = spec.partition(':'); bx, by, bw, bh = four(place); x0, y0 = 20 + (bx - cx) * k * s, y + (by - cy) * k * s
            d.rounded_rectangle([x0 - 8, y0 - 6, x0 + bw * k * s + 8, y0 + bh * k * s + 6], radius=10, outline=BLUE, width=4)
            if words: words_on(d, beside(d, x0 - 8, y0 - 6, x0 + bw * k * s + 8, y0 + bh * k * s + 6, words, f, W), words, f, BLUE)
        if diff and not a.no_mark:
            x0, y0, x1, y1 = (v * s for v in diff)
            d.rounded_rectangle([20 + x0 - 12, y + y0 - 10, 20 + x1 + 12, y + y1 + 10], radius=24, outline=col, width=5)
            if note: words_on(d, beside(d, 20 + x0 - 12, y + y0 - 10, 20 + x1 + 12, y + y1 + 10, note, f, W), note, f, col)
        elif note: words_on(d, (30, y + pic.height - 48), note, f, col)
        y += pic.height + 20
    out.save(a.out); print(a.out, out.size)

if __name__ == '__main__': main()
