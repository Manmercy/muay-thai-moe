#!/usr/bin/env python3
"""Gacha banners (v1.91.629, Man: "a picture, told apart at a glance — more machines are coming"; then "40% lower, a straight line, the background clearly that machine's own").
One picture per machine: a/gban_<box>.webp, 1062x303 (three times the 354x101 it is shown at).
Left = a panel in the machine's own colour, where the game writes the name, the dates and the price. Right = the machine's own scene, sharp, with its girls in front.
A new machine: add a line to BOX here, run `python3 tools/gbanner.py <box>`, then a line to GB_BAN in src/ui.js.
  bg    background in a/ · y = where its crop starts (0 top .. 1 bottom)
  col   the panel: (top, bottom) · edge = the bright line beside it
  who   back to front: (file in a/, x of her face in the picture, y of the top of her head, scale)
  cards (only for `--cards`, the other look): files of card art, left to right"""
import sys
from PIL import Image, ImageDraw, ImageFilter
W, H, A, SS = 1062, 303, "a/", 3
BOX = {
 "n":    dict(bg="bg_fair", y=.30, col=((214, 44, 58), (140, 20, 38)), edge=(255, 214, 92), who=[("ploy_fight_happy", 930, 14, .60), ("kati_fight_happy", 640, 8, .62)],
              cards=("ssr_g_kati.webp", "ssr_g_ploy_v2.webp", "ssr_g_rin.webp", "ssr_g_fah.webp")),
 "xmas": dict(bg="bg_xmas_lights", y=.22, col=((28, 140, 82), (10, 84, 52)), edge=(255, 255, 255), who=[("fah_xmas", 925, 8, .58), ("mali_xmas", 620, 10, .56)],
              cards=("ssr_xg_team.webp", "sr_xg_kati.webp", "sr_xg_mali.webp", "sr_xg_ploy.webp")),
 "loy":  dict(bg="bg_loy_night", y=.16, col=((86, 62, 190), (44, 28, 122)), edge=(255, 190, 90), who=[("ploy_thai", 925, 10, .62), ("rin_thai", 630, 12, .62)],
              cards=("ssr_lg_team.webp", "sr_lg_rin_sr.webp", "sr_lg_kati_sr.webp", "sr_lg_mali_sr.webp")),
 # four girls, a strip each, cut from one picture of equal panels: (file, panels, middle of her face inside each panel 0..1)
 "four": dict(strips=("rg_four", 4, (.56, .55, .54, .53)), col=((222, 150, 34), (146, 78, 12)), edge=(255, 244, 196), cards=("ssr_g4_bb.webp", "ssr_g4_tt.webp", "ssr_g4_al.webp", "ssr_g4_cb.webp")),
}
XT, XB = 452, 400 # the slanted edge: where it starts at the top and ends at the bottom
def panel(im, B):
    def m(dx): a = Image.new("L", (W * SS, H * SS), 0); ImageDraw.Draw(a).polygon([(0, 0), ((XT + dx) * SS, 0), ((XB + dx) * SS, H * SS), (0, H * SS)], fill=255); return a.resize((W, H), Image.LANCZOS)
    a, b = B["col"]; g = Image.new("RGB", (1, H)); [g.putpixel((0, y), tuple(round(a[i] + (b[i] - a[i]) * y / H) for i in range(3))) for y in range(H)]
    im.paste(Image.new("RGB", (W, H), B["edge"]), (0, 0), m(9)); im.paste(g.resize((W, H)), (0, 0), m(0)); return im
def girl(im, f, x, y, s):
    g = Image.open(A + f + ".webp").convert("RGBA"); g = g.crop(g.getbbox()); bb = g.split()[3].crop((0, 0, g.width, round(g.height * .11))).getbbox(); hx = (bb[0] + bb[2]) / 2 # her head = the top of the picture
    g = g.resize((round(g.width * s), round(g.height * s)), Image.LANCZOS); g = g.crop((0, 0, g.width, min(g.height, H - y))); px = round(x - hx * s)
    al = Image.new("L", (W, H), 0); al.paste(g.split()[3], (px, y)); im.paste((16, 10, 28), (0, 0), al.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(3)).point(lambda v: int(v * .8))); im.paste(g, (px, y), g)
def strips(f, n, fx):
    b = Image.open(A + f + ".webp").convert("RGB"); pw = b.width / n; v = (W - 440) / n; X = [390] + [round(440 + v * (i + 1)) for i in range(n)]; im = Image.new("RGB", (W, H)); d = ImageDraw.Draw(im)
    for i in range(n): # as wide as the strip, from the top of the picture down
        w = X[i + 1] - X[i]; s = max(.5, w / (pw - 12)); mid = X[i + 1] - v / 2 - X[i]; l = min(max(pw * (i + fx[i]) - mid / s, pw * i + 6), pw * (i + 1) - w / s - 6); t = b.height * .03
        im.paste(b.crop((round(l), round(t), round(l + w / s), round(t + H / s))).resize((w, H), Image.LANCZOS), (X[i], 0))
        if i: d.rectangle([X[i] - 3, 0, X[i] + 2, H], fill=(255, 255, 255))
    return im
def scene(B):
    b = Image.open(A + B["bg"] + ".webp").convert("RGB"); w = W - 380; s = max(w / b.width, .62); b = b.resize((round(b.width * s), round(b.height * s)), Image.LANCZOS); l = round((b.width - w) / 2); t = round((b.height - H) * B["y"])
    im = Image.new("RGB", (W, H)); im.paste(b.crop((l, t, l + w, t + H)), (380, 0)); return im
def fan(im, L):
    for i, f in enumerate(L):
        c = Image.open(A + f).convert("RGBA"); h = 292; c = c.resize((round(c.width * h / c.height), h), Image.LANCZOS); k = Image.new("RGBA", (c.width + 12, h + 12), (255, 255, 255, 255)); k.paste(c, (6, 6)); k = k.rotate([5, 1.5, -2, -5.5][i], expand=True, resample=Image.BICUBIC)
        x, y = 458 + i * 148, [22, 10, 12, 26][i]; al = Image.new("L", (W, H), 0); al.paste(k.split()[3], (x, y)); im.paste((10, 6, 20), (0, 0), al.filter(ImageFilter.GaussianBlur(8)).point(lambda v: int(v * .6))); im.paste(k, (x, y), k)
def make(k, cards=False):
    B = BOX[k]; im = scene(B) if "bg" in B else strips(*B["strips"])
    if cards: fan(im, B["cards"])
    elif "who" in B:
        for w in B["who"]: girl(im, *w)
    panel(im, B).save(f"{A}gban_{k}.webp" if not cards else f"/tmp/gbanc_{k}.webp", quality=88, method=6)
if __name__ == "__main__":
    c = "--cards" in sys.argv
    for k in ([x for x in sys.argv[1:] if x[0] != "-"] or BOX): make(k, c)
