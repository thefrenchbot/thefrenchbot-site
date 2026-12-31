"""Débruitage (OIDN RTLightmap), dilatation, mélange ciel + rebond soleil, encodage 8 bits.
python lm_post.py [--sky .45 --sun 8 ...]   -> out/lm/"""
import os, json, sys, argparse
import numpy as np
from scipy import ndimage as ndi
from PIL import Image
import pyoidn as oidn

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
DST = os.path.join(OUT, 'lm'); os.makedirs(DST, exist_ok=True)


def denoise(a):
    a = np.ascontiguousarray(a.astype(np.float32))
    out = np.zeros_like(a)
    with oidn.Device() as dev:
        dev.commit()
        with oidn.Filter(dev, oidn.OIDN_FILTER_TYPE_RT_LIGHTMAP) as f:
            f.set_image(oidn.OIDN_IMAGE_COLOR, a, oidn.OIDN_FORMAT_FLOAT3)
            f.set_image(oidn.OIDN_IMAGE_OUTPUT, out, oidn.OIDN_FORMAT_FLOAT3)
            f.commit(); f.execute()
        e = dev.get_error()
        if e: raise RuntimeError(e)
    return out


def fill(a, mask):
    """Prolonge les îlots dans le vide par une pyramide (push-pull) : aucun bord franc, rien que le débruiteur puisse prendre pour du détail."""
    niv = [(a * mask[..., None], mask.astype(np.float32))]
    while min(niv[-1][1].shape) > 4:
        c, w = niv[-1]; h, l = w.shape
        q = lambda z: z.reshape(h // 2, 2, l // 2, 2, *z.shape[2:]).sum((1, 3))
        c2, w2 = q(c * np.minimum(w, 1)[..., None]), q(np.minimum(w, 1))
        niv.append((c2 / np.maximum(w2, 1e-6)[..., None], w2))
    cur = niv[-1][0]
    for c, w in niv[-2::-1]:
        up = np.repeat(np.repeat(cur, 2, 0), 2, 1)
        up = ndi.uniform_filter(up, (3, 3, 1), mode='nearest')
        k = np.minimum(w, 1)[..., None]
        cur = c * k + up * (1 - k)
    return cur.astype(np.float32)


def sain(m):
    """Écarte le liseré d'un texel au bord des îlots (positions limites, souvent fausses), sauf s'ils sont trop fins."""
    e = ndi.binary_erosion(m, np.ones((3, 3), bool))
    return e | (m & ~ndi.binary_dilation(e, np.ones((3, 3), bool), iterations=2))


def load(st, ps, tag):
    a = np.load(os.path.join(OUT, f'bake_{st}_{ps}_{tag}.npy'))[::-1]     # origine en haut
    # Un texel sans un seul rayon de ciel est recouvert par une autre pièce : on l'ignore, sinon il noircit ses voisins.
    ciel = a if ps == 'sky' else np.load(os.path.join(OUT, f'bake_{st}_sky_{tag}.npy'))[::-1]
    return a[..., :3], (a[..., 3] > .5) & (ciel[..., :3].mean(-1) > 1e-4)


def layer(st, tag, sky, sun):
    res = 0
    for ps, w in (('sky', sky), ('sun', sun)):
        c, m = load(st, ps, tag)
        ok = sain(m)
        c = fill(c, ok)
        c = denoise(c)
        c = fill(c, ok)
        res = res + c * w
    return np.maximum(res, 0), m


def encode(name, a, rng_, q=88):
    """v = sqrt(x / range), décodé d'un simple carré dans le shader ; léger tramage contre les bandes."""
    v = np.sqrt(np.clip(a / rng_, 0, 1))
    d = (np.random.default_rng(1).random(v.shape[:2]) - .5)[..., None] / 255
    im = Image.fromarray((np.clip(v + d, 0, 1) * 255 + .5).astype(np.uint8))
    im.save(os.path.join(DST, name + '.webp'), quality=q, method=6)
    im.save(os.path.join(DST, name + '.png'))
    print(name, im.size, 'range', round(float(rng_), 3), os.path.getsize(os.path.join(DST, name + '.webp')) // 1024, 'Ko')


if __name__ == '__main__':
    p = argparse.ArgumentParser()
    p.add_argument('--sky', type=float, default=.45); p.add_argument('--sun', type=float, default=8.)
    p.add_argument('--osky', type=float, default=.45); p.add_argument('--osun', type=float, default=5.)
    a = p.parse_args()
    ch = json.load(open(os.path.join(OUT, 'charts.json')))
    meta = dict(charts=ch, ranges={})
    for st in 'ABC':
        sky, sun = (a.sky, a.sun) if st == 'C' else (a.osky, a.osun)
        L, m = layer(st, 'room', sky, sun)
        if st in 'BC':           # le sol caché par le tapis reprend la lumière du tapis
            k = L.shape[0] / 2048
            f, r = ch['floor'], ch['rug']
            H = L.shape[0]
            fx = lambda c, x: (c['px'][0] + (x - c['x0']) / (c['x1'] - c['x0']) * c['px'][2]) * k
            fy = lambda c, z: H - (c['px'][1] + (c['z1'] - z) / (c['z1'] - c['z0']) * c['px'][3]) * k
            x0, x1 = int(fx(f, r['x0'])) , int(np.ceil(fx(f, r['x1'])))
            y0, y1 = sorted((int(fy(f, r['z0'])), int(np.ceil(fy(f, r['z1'])))))
            rx0, rx1 = fx(r, r['x0']), fx(r, r['x1']); ry0, ry1 = sorted((fy(r, r['z0']), fy(r, r['z1'])))
            crop = L[int(ry0):int(np.ceil(ry1)), int(rx0):int(np.ceil(rx1))]
            zz = [(y1 - y0) / crop.shape[0], (x1 - x0) / crop.shape[1], 1]
            L[y0:y1, x0:x1] = ndi.zoom(crop, zz, order=1)[:y1 - y0, :x1 - x0]
        R = float(np.percentile(L[m], 99.6)) * 1.05
        meta['ranges'][f'{st}_room'] = R
        encode(f'lm_{st}_room', L, R)
        if st != 'A':
            L, m = layer(st, 'furn', sky, sun)
            R = float(np.percentile(L[m], 99.7)) * 1.05
            meta['ranges'][f'{st}_furn'] = R
            encode(f'lm_{st}_furn', L, R)
    # ombre de contact : le ciel que la maison cache au sol, tout autour
    g = np.load(os.path.join(OUT, 'bake_C_sky_ground.npy'))[::-1, :, :3].mean(-1)
    g = ndi.gaussian_filter(g, 1.2)
    g = np.clip(g / np.percentile(g, 97), 0, 1)
    Image.fromarray((g * 255).astype(np.uint8)).convert('RGB').save(os.path.join(DST, 'contact.webp'), quality=90, method=6)
    json.dump(meta, open(os.path.join(DST, 'meta.json'), 'w'))
    print(json.dumps(meta['ranges']))
