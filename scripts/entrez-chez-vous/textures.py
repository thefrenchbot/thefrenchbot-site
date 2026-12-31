"""Textures PBR 100 % procédurales. python textures.py [nom ...]"""
import sys, os
import numpy as np
from scipy import ndimage as ndi
from PIL import Image

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'tex')
os.makedirs(OUT, exist_ok=True)


def rng(s):
    return np.random.default_rng(s)


def value_noise(shape, cells, seed, wrap=True):
    """Bruit de valeur lissé, raccordable. cells=(cy,cx)."""
    h, w = shape
    cy, cx = cells
    g = rng(seed).random((cy, cx)).astype(np.float32)
    y = np.linspace(0, cy, h, endpoint=False)
    x = np.linspace(0, cx, w, endpoint=False)
    yi, xi = np.floor(y).astype(int), np.floor(x).astype(int)
    fy, fx = y - yi, x - xi
    fy, fx = (fy ** 3 * (fy * (fy * 6 - 15) + 10))[:, None], (fx ** 3 * (fx * (fx * 6 - 15) + 10))[None]
    a = g[yi % cy][:, xi % cx]
    b = g[yi % cy][:, (xi + 1) % cx]
    c = g[(yi + 1) % cy][:, xi % cx]
    d = g[(yi + 1) % cy][:, (xi + 1) % cx]
    return ((a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy).astype(np.float32)


def fbm(shape, cells, seed, oct=5, gain=.5):
    s, a, n = 0, 1., 0.
    for o in range(oct):
        c = (min(cells[0] * 2 ** o, shape[0]), min(cells[1] * 2 ** o, shape[1]))
        s = s + a * value_noise(shape, c, seed + o * 17)
        n += a
        a *= gain
    return s / n


def norm01(a, lo=.5, hi=99.5):
    p, q = np.percentile(a, [lo, hi])
    return np.clip((a - p) / (q - p + 1e-9), 0, 1)


def gblur(a, s, wrap=True):
    return ndi.gaussian_filter(a, s, mode='wrap' if wrap else 'nearest')


def normal_map(h, k):
    """h en unités arbitraires, y vers le haut (OpenGL)."""
    dx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * .5 * k
    dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * .5 * k
    n = np.dstack([-dx, dy, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    return n


def lin2srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)


def save(name, a, q=90):
    a = np.clip(a, 0, 1)
    im = Image.fromarray((a * 255 + .5).astype(np.uint8))
    im.save(os.path.join(OUT, name + '.png'))
    print(name, im.size)


def pack_nr(n, rough):
    """xy de la normale + rugosité dans le bleu (z recalculé dans le shader)."""
    return np.dstack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, rough])


# --------------------------------------------------------------------- chêne
def oak_board(L, W, seed, ppm, cut=None):
    """Une lame : coupe d'un tronc simulé. L×W pixels, ppm = pixels par mètre.
    Renvoie (couleur linéaire, hauteur, rugosité)."""
    r = rng(seed)
    x = (np.arange(L) / ppm)[None, :].astype(np.float32)          # fil du bois (m)
    y = ((np.arange(W) - W / 2) / ppm)[:, None].astype(np.float32)  # largeur (m)
    cut = cut if cut is not None else r.choice(['flat', 'rift', 'quarter'], p=[.42, .33, .25])
    dist = {'flat': r.uniform(.035, .075), 'rift': r.uniform(.07, .13), 'quarter': r.uniform(.12, .2)}[cut]
    ang = {'flat': r.uniform(-.12, .12), 'rift': r.uniform(.5, .95), 'quarter': r.uniform(1.3, 1.57)}[cut]
    yoff = r.uniform(-.02, .02)
    taper = r.uniform(-.030, .030)
    big = value_noise((1, L), (1, max(2, int(L / ppm * 3.2))), seed + 1, False)
    big2 = value_noise((1, L), (1, max(2, int(L / ppm * 2.4))), seed + 2, False)
    # position dans le tronc
    d = dist + (big - .5) * .020 + taper * (x - x.mean())
    yy = y - yoff + (big2 - .5) * .018
    X = yy * np.cos(ang) + d * np.sin(ang)
    Y = -yy * np.sin(ang) + d * np.cos(ang)
    wob = fbm((W, L), (3, max(2, int(L / ppm * 7))), seed + 3, 4) - .5
    R = np.sqrt(X ** 2 + Y ** 2) + wob * .0035
    ringw = r.uniform(.0021, .0034)
    phase = R / ringw + (value_noise((1, 4096), (1, 300), seed + 4)[0][np.clip((R / .3 * 4095).astype(int), 0, 4095)] - .5) * 1.6
    f = phase - np.floor(phase)
    ring_id = np.floor(phase).astype(int)
    rv = rng(seed + 9).random(4096)[np.abs(ring_id) % 4096]
    early = np.exp(-(f / .20) ** 2) + np.exp(-((1 - f) / .05) ** 2)      # bois de printemps poreux
    late = np.clip((f - .25) / .75, 0, 1) ** 1.6                          # bois d'été, plus dense
    # fibres et pores, étirés dans le fil
    fib = rng(seed + 5).standard_normal((W, L)).astype(np.float32)
    fibf = norm01(gblur(ndi.gaussian_filter1d(fib, ppm * .010, axis=1, mode='wrap'), (.55, 0)))
    fibm = norm01(ndi.gaussian_filter1d(ndi.gaussian_filter(rng(seed + 6).standard_normal((W, L)), (1.6, 0), mode='wrap'), ppm * .03, axis=1, mode='wrap'))
    pn = rng(seed + 7).random((W, L)).astype(np.float32)
    pores = (pn > .9955).astype(np.float32)
    pores = ndi.gaussian_filter1d(pores, ppm * .0042, axis=1, mode='wrap')
    pores = pores / (np.percentile(pores, 99.7) + 1e-6)
    pores = np.clip(gblur(pores, (.45, 0)) * 1.25, 0, 1) * (.18 + .95 * np.clip(early, 0, 1))
    # maillures (rayons médullaires), surtout sur quartier
    k = {'flat': .05, 'rift': .22, 'quarter': .8}[cut]
    mn = ndi.gaussian_filter(rng(seed + 8).standard_normal((W, L)), (ppm * .0035, ppm * .0016), mode='wrap')
    mail = np.clip(norm01(mn, 1, 99.9) - .80, 0, 1) * 5 * k
    patch = fbm((W, L), (2, max(2, int(L / ppm * 5))), seed + 11, 3)
    c_light = np.array([.555, .395, .245])
    c_dark = np.array([.405, .262, .143])
    t = .34 * early + .20 * (rv - .5) + .30 * (fibm - .5) + .20 * (fibf - .5) + .50 * (patch - .5) + .16 * late * .3
    t = np.clip(t + .16, 0, 1)
    col = c_light * (1 - t[..., None]) + c_dark * t[..., None]
    col *= (1 - .55 * np.clip(pores, 0, 1))[..., None]
    col += mail[..., None] * np.array([.055, .046, .032])
    tint = r.normal(0, 1, 3)
    col *= np.array([1, 1 + .012 * tint[0], 1 + .030 * tint[1]]) * (1 + .055 * tint[2])
    h = -.9 * np.clip(pores, 0, 1) + .22 * (fibf - .5) - .18 * early
    rough = .40 + .22 * np.clip(pores, 0, 1) + .06 * (fibm - .5) + .05 * early - .05 * mail
    return np.clip(col, 0, 1), h, np.clip(rough, 0, 1)


def oak_floor():
    """Atlas de 16 lames (2048 × 2048) : 1,0 m × ~9 cm chacune."""
    S, n = 2048, 16
    W = S // n
    ppm = 2048 / 1.0
    C, H, Rg = [], [], []
    for i in range(n):
        # surface physique : 9 cm sur W px -> on simule à l'échelle puis on compresse la largeur
        Wp = int(.092 * ppm)
        c, h, r = oak_board(S, Wp, 100 + i * 31, ppm)
        zc = np.stack([ndi.zoom(c[..., k], (W / Wp, 1), order=1) for k in range(3)], -1)
        C.append(zc[:W])
        H.append(ndi.zoom(h, (W / Wp, 1), order=1)[:W])
        Rg.append(ndi.zoom(r, (W / Wp, 1), order=1)[:W])
    c, h, r = np.concatenate(C), np.concatenate(H), np.concatenate(Rg)
    save('oakfloor_c', lin2srgb(c))
    n = normal_map(gblur(h, .6), 1.15)
    nr = pack_nr(n, r)
    im = Image.fromarray((np.clip(nr, 0, 1) * 255).astype(np.uint8)).resize((1024, 1024), Image.LANCZOS)
    im.save(os.path.join(OUT, 'oakfloor_n.png'))
    print('mean floor linear', c.mean((0, 1)))


def oak_panel():
    """Chêne de menuiserie, raccordable (approx.), 1 m × 0,5 m."""
    L, W, ppm = 1024, 512, 1024
    parts, hs, rs = [], [], []
    for i in range(4):
        c, h, r = oak_board(L, W // 4, 900 + i * 7, ppm, cut=['rift', 'flat', 'quarter', 'rift'][i])
        parts.append(c); hs.append(h); rs.append(r)
    c, h, r = np.concatenate(parts), np.concatenate(hs), np.concatenate(rs)
    # raccord dans le fil : fondu croisé
    b = 96
    w = np.linspace(0, 1, b)[None, :, None]
    c[:, :b] = c[:, :b] * w + c[:, -b:][:, ::-1] * (1 - w)
    c = c * .97
    save('oak_c', lin2srgb(c))
    save('oak_n', pack_nr(normal_map(gblur(h, .6), .9), np.clip(r + .06, 0, 1)))
    print('mean oak linear', c.mean((0, 1)))


# --------------------------------------------------------------------- béton
def concrete():
    """Mur 5,9 × 3,0 m : banches 1,475 × 1,0 m, trous d'écarteurs, nuages, bullage."""
    W, H = 2048, 1024
    pxm = W / 5.9
    n1 = fbm((H, W), (3, 6), 1, 6, .55)
    n2 = fbm((H, W), (9, 5), 40, 5, .55)
    n3 = fbm((H, W), (48, 96), 80, 4, .6)
    fine = gblur(rng(3).standard_normal((H, W)), .7)
    fine /= fine.std()
    v = .455 + .16 * (n1 - .5) + .10 * (n2 - .5) + .05 * (n3 - .5) + .0065 * fine
    # coulures verticales
    st = ndi.gaussian_filter(rng(5).standard_normal((H, W)), (90, 1.6), mode='wrap')
    st = st / st.std()
    v += .0085 * st * norm01(fbm((H, W), (2, 7), 60, 3))
    h = .5 * (n3 - .5) + .05 * fine
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    X, Y = xx / pxm, (H - 1 - yy) / H * 3.0
    pw, ph = 5.9 / 4, 1.0
    pr = rng(12)
    tone = pr.normal(0, .017, (3, 4))
    ix, iy = np.clip((X / pw).astype(int), 0, 3), np.clip((Y / ph).astype(int), 0, 2)
    v += tone[iy, ix]
    # joints de banches
    dx = np.abs((X + pw / 2) % pw - pw / 2)
    dy = np.abs((Y + ph / 2) % ph - ph / 2)
    dj = np.minimum(np.where((X > .02) & (X < 5.88), dx, 9), np.where((Y > .02) & (Y < 2.98), dy, 9))
    j = np.exp(-(dj / .0032) ** 2)
    v -= .13 * j
    v -= .020 * np.exp(-(dj / .03) ** 2) * norm01(n3)
    h -= 1.6 * j
    # trous d'écarteurs
    for a in range(4):
        for b_ in range(3):
            for ox in (.36, pw - .36):
                for oy in (.24, .76):
                    cx, cy = a * pw + ox, b_ * ph + oy
                    d = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2)
                    hole = 1 / (1 + np.exp((d - .0135) / .0011))
                    v = v * (1 - .80 * hole)
                    v += .035 * np.exp(-((d - .019) / .004) ** 2)
                    h -= 3.2 * hole
                    m = (np.abs(X - cx) < .012) & (Y < cy) & (Y > cy - .30)
                    v -= m * .014 * np.exp(-(cy - Y) / .12) * (.4 + n3)
    # bullage
    bub = np.zeros((H, W), np.float32)
    br = rng(21)
    N = 1500
    px, py = br.integers(0, W, N), br.integers(0, H, N)
    dens = norm01(fbm((H, W), (4, 8), 77, 3))
    for x, y in zip(px, py):
        if br.random() > dens[y, x] ** 1.7:
            continue
        r = br.choice([.6, .8, 1.1, 1.7], p=[.45, .32, .17, .06])
        R = int(r * 3) + 1
        ys, xs = np.arange(y - R, y + R + 1), np.arange(x - R, x + R + 1)
        gy, gx = np.meshgrid(ys - y, xs - x, indexing='ij')
        g = np.exp(-(gx ** 2 + gy ** 2) / (r * r))
        bub[np.ix_(ys % H, xs % W)] = np.maximum(bub[np.ix_(ys % H, xs % W)], g)
    v -= .17 * bub
    h -= 1.4 * bub
    v = np.clip(v, .02, .9)
    warm = (n2 - .5)[..., None] * np.array([.022, .008, -.016])
    c = v[..., None] * np.array([1.0, .985, .955]) + warm * .6
    save('concrete_c', lin2srgb(c))
    r = np.clip(.62 + .22 * (n1 - .5) + .12 * (n3 - .5) + .2 * bub, .3, 1)
    save('concrete_n', pack_nr(normal_map(gblur(h, .55), 1.0), r))
    print('mean concrete', c.mean((0, 1)))


def terrace():
    """Béton fin sablé, raccordable, 2 m."""
    S = 1024
    n1, n3 = fbm((S, S), (3, 3), 201, 6, .55), fbm((S, S), (64, 64), 230, 3, .6)
    fine = gblur(rng(31).standard_normal((S, S)), .6)
    fine /= fine.std()
    sp = rng(32).random((S, S))
    grains = gblur((sp > .985).astype(np.float32), .7)
    grains /= grains.max()
    gd = gblur((sp < .012).astype(np.float32), .8)
    gd /= gd.max()
    v = .60 + .085 * (n1 - .5) + .05 * (n3 - .5) + .012 * fine + .07 * grains - .10 * gd
    c = v[..., None] * np.array([1., .985, .955])
    save('terrace_c', lin2srgb(c))
    save('terrace_n', pack_nr(normal_map(gblur(.35 * fine + .8 * (n3 - .5) + grains - gd, .6), .55), np.clip(.78 + .2 * (n1 - .5), 0, 1)))


# -------------------------------------------------------------------- textiles
def boucle():
    """Bouclette : boucles de laine superposées. ~12 cm."""
    S = 512
    r = rng(51)
    h = np.zeros((S, S), np.float32)
    yy, xx = np.mgrid[-20:21, -20:21].astype(np.float32)
    for i in range(5200):
        cx, cy = r.integers(0, S, 2)
        R, t = r.uniform(4.5, 9.0), r.uniform(1.7, 2.7)
        e, a = r.uniform(.55, 1.), r.uniform(0, np.pi)
        X = xx * np.cos(a) + yy * np.sin(a)
        Y = (-xx * np.sin(a) + yy * np.cos(a)) / e
        d = np.sqrt(X * X + Y * Y)
        ring = np.sqrt(np.clip(1 - ((d - R) / t) ** 2, 0, 1))
        th = np.arctan2(Y, X)
        z = ring * (.75 + .25 * np.sin(th + r.uniform(0, 6.28))) * r.uniform(.6, 1.) + i / 5200 * .35 * (ring > 0)
        iy, ix = (np.arange(-20, 21) + cy) % S, (np.arange(-20, 21) + cx) % S
        q = h[np.ix_(iy, ix)]
        h[np.ix_(iy, ix)] = np.where(ring > .05, np.maximum(q * .72, z), q)
    fz = gblur(rng(52).standard_normal((S, S)), .8)
    h = gblur(h, .7) + .03 * fz / fz.std()
    H = norm01(h)
    big = fbm((S, S), (4, 4), 55, 3)
    v = .60 + .40 * H ** .8 + .06 * (big - .5)
    c = v[..., None] * np.array([.80, .765, .70])
    save('boucle_c', lin2srgb(c))
    save('boucle_n', pack_nr(normal_map(H, 4.2), .82 + .16 * (1 - H)))
    print('mean boucle', c.mean((0, 1)))


def wool():
    """Tapis tufté : points en rangs. ~25 cm."""
    S = 512
    r = rng(61)
    n = 40
    p = S / n
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
    jx = value_noise((S, S), (n, n), 62) - .5
    jy = value_noise((S, S), (n, n), 63) - .5
    u = (xx + jx * p * .7) / p
    v = (yy + jy * p * .7) / p
    row = np.floor(v)
    uu = u + .5 * (row % 2)
    fx, fy = uu - np.floor(uu) - .5, v - row - .5
    h = np.sqrt(np.clip(1 - (fx * 2.1) ** 2 - (fy * 2.15) ** 2, 0, 1))
    tuft = r.random((n + 1, n + 1))[np.clip(row.astype(int), 0, n), np.floor(uu).astype(int) % n]
    f = gblur(rng(64).standard_normal((S, S)), .8)
    h = h * (.7 + .3 * tuft) + .08 * f / f.std()
    H = norm01(gblur(h, .8))
    c = (.62 + .38 * H + .05 * (tuft - .5))[..., None] * np.array([.80, .775, .725])
    save('wool_c', lin2srgb(c))
    save('wool_n', pack_nr(normal_map(H, 3.4), .92 + .06 * (1 - H)))
    print('mean wool', c.mean((0, 1)))


def leather():
    """Cuir pleine fleur : cellules de Voronoï fines. ~20 cm."""
    S = 512
    from scipy.spatial import cKDTree
    r = rng(71)
    P = r.random((5200, 2)) * S
    Q = np.concatenate([P + np.array([a, b]) * S for a in (-1, 0, 1) for b in (-1, 0, 1)])
    yy, xx = np.mgrid[0:S, 0:S]
    wx, wy = (fbm((S, S), (9, 9), 72, 3) - .5) * 14, (fbm((S, S), (9, 9), 75, 3) - .5) * 14
    d, _ = cKDTree(Q).query(np.dstack([xx + wx, yy + wy]).reshape(-1, 2), k=2)
    e = (d[:, 1] - d[:, 0]).reshape(S, S)
    H = np.clip(e / 3.4, 0, 1) ** .6
    big = fbm((S, S), (3, 3), 78, 5)
    H2 = gblur(H, .6)
    v = .84 + .16 * H2 + .34 * (big - .5)
    c = v[..., None] * np.array([.345, .142, .054])
    c[..., 0] += .035 * (big - .5)
    save('leather_c', lin2srgb(c))
    save('leather_n', pack_nr(normal_map(H2, 1.35), np.clip(.46 + .16 * (1 - H2) - .22 * (big - .5), 0, 1)))
    print('mean leather', c.mean((0, 1)))


def travertine():
    """Travertin coupé dans le lit : veines horizontales, cavités. ~1 m."""
    S = 512
    w = fbm((S, S), (4, 3), 81, 5) - .5
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32) / S
    v = yy + w * .055
    lay = value_noise((2048, 1), (90, 1), 82)[:, 0] * .55 + value_noise((2048, 1), (26, 1), 83)[:, 0] * .45
    b = lay[(np.floor((v % 1) * 2048).astype(int)) % 2048]
    n = fbm((S, S), (60, 14), 84, 4)
    ho = norm01(ndi.gaussian_filter(rng(85).standard_normal((S, S)), (1.1, 3.6), mode='wrap'), 0, 100)
    hole = np.clip((ho - .76) * 9, 0, 1) * (b < .52)
    t = .60 + .24 * (b - .5) + .16 * (n - .5)
    c = np.stack([t * 1.10, t * .985, t * .835], -1) * (1 - .55 * hole[..., None])
    save('travertine_c', lin2srgb(c))
    save('travertine_n', pack_nr(normal_map(gblur(-hole * 1.6 + .2 * n, .7), 1.4), np.clip(.42 + .4 * hole + .1 * (n - .5), 0, 1)))
    print('mean travertine', c.mean((0, 1)))


ALL = dict(oak_floor=oak_floor, oak_panel=oak_panel, concrete=concrete, terrace=terrace, boucle=boucle, wool=wool,
           leather=leather, travertine=travertine)
if __name__ == '__main__':
    for k in (sys.argv[1:] or ALL):
        ALL[k]()
