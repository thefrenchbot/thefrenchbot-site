"""Convertit les textures en WebP pour le web. python tex_web.py DESTINATION"""
import os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, 'out')
DST = sys.argv[1]; os.makedirs(DST, exist_ok=True)
T = dict(oakfloor_c=(2048, 84), oakfloor_n=(1024, 86), oak_c=(1024, 84), oak_n=(1024, 84), concrete_c=(2048, 84), concrete_n=(2048, 82),
         terrace_c=(1024, 82), terrace_n=(1024, 80), boucle_c=(512, 80), boucle_n=(512, 84), wool_c=(512, 80), wool_n=(512, 84),
         leather_c=(512, 84), leather_n=(512, 86), travertine_c=(512, 88), travertine_n=(512, 86))
tot = 0
for k, (w, q) in T.items():
    im = Image.open(os.path.join(OUT, 'tex', k + '.png')).convert('RGB')
    if im.width > w: im = im.resize((w, im.height * w // im.width), Image.LANCZOS)
    p = os.path.join(DST, k + '.webp'); im.save(p, quality=q, method=6)
    n = os.path.getsize(p); tot += n; print(f'{k:14s} {im.size} {n // 1024} Ko')
print('TOTAL', tot // 1024, 'Ko')
