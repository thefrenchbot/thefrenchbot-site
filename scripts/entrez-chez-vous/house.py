"""Le salon. Coordonnées Three.js, mètres."""
import math, random
from kit import *
import soft

# ---------------------------------------------------------------- dimensions
XW, XE = -4.2, 4.2          # nu intérieur ouest / est
ZN, ZS = -2.8, 2.8          # nu intérieur nord / sud
H = 3.0                     # hauteur sous plafond
OX0, OX1, OZ0, OZ1 = -4.5, 4.5, -3.1, 3.1
TZ = 5.6                    # rive sud de la terrasse = soulignement du titre
SLOT = 3.55                 # début de la verrière zénithale
PLINTH = .18
ROOF_T, OVER = .30, .45
DOOR = (-3.90, -2.95)       # baie de la porte (mur nord)
FIRE = (-1.05, .85, .52, .98)  # z0 z1 y0 y1


def mats():
    M = {}
    M['plaster'] = mat('plaster', (.86, .855, .845), .9)
    M['ceiling'] = mat('ceiling', (.88, .88, .875), .95)
    M['concrete'] = mat('concrete', (.46, .455, .44), .62)
    M['terrace'] = mat('terrace', (.60, .59, .57), .75)
    M['oakfloor'] = mat('oakfloor', (.50, .345, .205), .38)
    M['oak'] = mat('oak', (.47, .315, .18), .5)
    M['bronze'] = mat('bronze', (.035, .032, .030), .42, .85)
    M['steel'] = mat('steel', (.018, .018, .019), .5, .6)
    M['fabric'] = mat('fabric', (.74, .71, .655), .95)
    M['leather'] = mat('leather', (.36, .155, .062), .46)
    M['wool'] = mat('wool', (.76, .735, .69), 1.)
    M['travertine'] = mat('travertine', (.67, .59, .49), .5)
    M['ink'] = mat('ink', (.013, .013, .015), .6)
    M['paper'] = mat('paper', (.83, .82, .79), .9)
    M['ceramic'] = mat('ceramic', (.80, .77, .72), .55)
    M['ceramicdark'] = mat('ceramicdark', (.05, .047, .045), .45)
    M['ground'] = mat('ground', (.82, .82, .82), 1.)
    M['glass'] = mat('glass', (1, 1, 1), 0.)
    M['linen'] = mat('linen', (.88, .87, .85), 1.)
    M['throw'] = mat('throw', (.60, .555, .49), 1.)
    M['leaf'] = mat('leaf', (.20, .25, .13), .6)
    M['bark'] = mat('bark', (.22, .17, .125), .9)
    M['soil'] = mat('soil', (.05, .035, .025), 1.)
    return M


# -------------------------------------------------------------- architecture
def architecture(M, roof=True):
    O = {}
    O['floor'] = box('floor', XW, XE, -.02, 0, ZN, OZ1 - .02, M['oakfloor'])
    O['terrace'] = box('terrace', OX0, OX1, -PLINTH, -.0005, OZ1 - .02, TZ, M['terrace'])
    O['slab'] = box('slab', OX0, OX1, -PLINTH, -.021, OZ0, OZ1 - .02, M['terrace'])
    O['wallN1'] = box('wallN1', OX0, DOOR[0], 0, H, OZ0, ZN, M['plaster'])
    O['wallN2'] = box('wallN2', DOOR[1], OX1, 0, H, OZ0, ZN, M['plaster'])
    O['wallW'] = box('wallW', OX0, XW, 0, H, ZN, OZ1, M['plaster'])
    # mur est, béton, percé du foyer
    z0, z1, y0, y1 = FIRE
    O['wallE'] = pierced('wallE', XE, OX1, (0, y0, y1, H), (ZN, z0, z1, OZ1), M['concrete'])
    O['firebox'] = box('firebox', XE + .255, OX1 - .01, y0, y1, z0, z1, M['steel'])
    O['hearth'] = box('hearth', 3.74, XE, .30, .42, ZN, 2.35, M['concrete'], bevel=.004, seg=1)
    if roof:
        O['roof'] = box('roof', OX0, SLOT, H, H + ROOF_T, OZ0, OZ1 + OVER, M['ceiling'])
    d = box('door', DOOR[0] + .005, DOOR[1] - .005, .008, H - .008, ZN - .055, ZN - .01, M['oak'], bevel=.003, seg=1)
    t = box('tirant', DOOR[1] - .085, DOOR[1] - .067, .86, 1.24, ZN - .012, ZN + .034, M['steel'], bevel=.004, seg=2)
    O['door'] = join('door', [d, t])
    # menuiseries
    fr = []
    for i, (a, b) in enumerate([(-4.2, -1.4), (-1.4, 1.4), (1.4, 4.2)]):
        z = 2.99 if i == 0 else 2.92
        fr.append(frame(f'frame{i+1}', a - (0 if i == 0 else .02), b + (.02 if i == 0 else 0), z, M['bronze']))
        O[f'frame{i+1}'] = fr[-1]
    return O


def pierced(name, x0, x1, ys, zs, m):
    """Mur percé d'un trou, en un seul volume : aucune face cachée, aucun jour."""
    b = bmesh.new(); vs = {}
    plein = lambda j, k: 0 <= j < 3 and 0 <= k < 3 and (j, k) != (1, 1)
    def v(x, j, k):
        if (x, j, k) not in vs: vs[x, j, k] = b.verts.new(V(x, ys[j], zs[k]))
        return vs[x, j, k]
    for j in range(3):
        for k in range(3):
            if not plein(j, k): continue
            for x in (x0, x1): b.faces.new([v(x, j, k), v(x, j + 1, k), v(x, j + 1, k + 1), v(x, j, k + 1)])
            for dj, dk, e in ((-1, 0, ((j, k), (j, k + 1))), (1, 0, ((j + 1, k), (j + 1, k + 1))), (0, -1, ((j, k), (j + 1, k))), (0, 1, ((j, k + 1), (j + 1, k + 1)))):
                if not plein(j + dj, k + dk): b.faces.new([v(x0, *e[0]), v(x0, *e[1]), v(x1, *e[1]), v(x1, *e[0])])
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    return from_bm(name, b, m, smooth_angle=0)


def frame(name, x0, x1, z, m, w=.042, d=.055, top=.05, bot=.035):
    p = [box('s1', x0, x0 + w, 0, H, z - d / 2, z + d / 2, m, .002, 1),
         box('s2', x1 - w, x1, 0, H, z - d / 2, z + d / 2, m, .002, 1),
         box('r1', x0 + w, x1 - w, H - top, H, z - d / 2, z + d / 2, m, .002, 1),
         box('r2', x0 + w, x1 - w, 0, bot, z - d / 2, z + d / 2, m, .002, 1)]
    return join(name, p)


# ------------------------------------------------------------------ mobilier
def pillow(name, w, d, h, m, seed=0, nx=26, nz=22, crown=.55, wrinkle=.006):
    """Coussin : boîte gonflée, arêtes cousues, plis fins. Origine au centre bas."""
    rnd = random.Random(seed)
    off = Vector((rnd.uniform(-50, 50), rnd.uniform(-50, 50), rnd.uniform(-50, 50)))
    from mathutils import noise
    b = bmesh.new()

    def shape(u, v, s):
        # u,v in [-1,1] ; s in [-1,1] (haut/bas)
        eu, ev = abs(u) ** 5, abs(v) ** 5
        edge = (1 - eu) * (1 - ev)
        x = u * (w / 2) * (1 - .03 * abs(v) ** 4)
        z = v * (d / 2) * (1 - .03 * abs(u) ** 4)
        dome = (1 - u * u * .55) * (1 - v * v * .55)
        y = s * (h / 2) * ((1 - crown) + crown * dome) * (.42 + .58 * edge ** .45)
        return x, y, z

    vs = {}

    def vert(u, v, s, key):
        if key in vs:
            return vs[key]
        x, y, z = shape(u, v, s)
        n = noise.noise(Vector((x * 7, y * 9, z * 7)) + off) * .6 + noise.noise(Vector((x * 19, y * 21, z * 19)) + off) * .4
        e = max(abs(u), abs(v))
        amp = wrinkle * (0.35 + 1.6 * max(0, e - .55) / .45)
        y += n * amp * (1 if s >= 0 else -1)
        vs[key] = b.verts.new(V(x, y + h / 2, z))
        return vs[key]

    def param(i, n):
        t = -1 + 2 * i / n
        return math.copysign(abs(t) ** .82, t)

    for s, tag in ((1, 't'), (-1, 'b')):
        for i in range(nx):
            for j in range(nz):
                q = []
                for (a, c) in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)):
                    q.append(vert(param(a, nx), param(c, nz), s, (tag, a, c)))
                b.faces.new(q if s < 0 else q[::-1])
    # flancs
    ring = [(i, 0) for i in range(nx)] + [(nx, j) for j in range(nz)] + [(i, nz) for i in range(nx, 0, -1)] + [(0, j) for j in range(nz, 0, -1)]
    lev = 4
    side = {}
    for k, (a, c) in enumerate(ring):
        u, v = param(a, nx), param(c, nz)
        for l in range(1, lev):
            s = 1 - 2 * l / lev
            x, y, z = shape(u, v, s)
            bul = .018 * math.cos(s * math.pi / 2)
            nxv = Vector((u if abs(u) > .999 else 0, 0, v if abs(v) > .999 else 0))
            if nxv.length:
                nxv.normalize()
            nn = noise.noise(Vector((x * 9, y * 14, z * 9)) + off) * wrinkle * .8
            side[(k, l)] = b.verts.new(V(x + nxv.x * (bul + nn), y + h / 2, z + nxv.z * (bul + nn)))
        side[(k, 0)] = vs[('t', a, c)]
        side[(k, lev)] = vs[('b', a, c)]
    n = len(ring)
    for k in range(n):
        for l in range(lev):
            b.faces.new((side[(k, l)], side[((k + 1) % n, l)], side[((k + 1) % n, l + 1)], side[(k, l + 1)]))
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    return from_bm(name, b, m, smooth_angle=80)


def sofa(M):
    """Canapé bas, 2,95 m. Origine : centre, assise vers +z."""
    W, D = 2.95, 1.04
    parts = {}
    parts['plinth'] = box('p', -W / 2 + .1, W / 2 - .1, 0, .07, -D / 2 + .1, D / 2 - .12, M['steel'])
    base = box('b', -W / 2, W / 2, .07, .25, -D / 2, D / 2, M['fabric'], bevel=.035, seg=4)
    # quelques millimètres d'écart entre les volumes : jamais deux faces dans le même plan
    back = box('bk', -W / 2 + .016, W / 2 - .016, .21, .66, -D / 2 + .006, -D / 2 + .17, M['fabric'], bevel=.05, seg=5)
    armL = box('al', -W / 2 + .005, -W / 2 + .19, .205, .54, -D / 2 + .018, D / 2 - .005, M['fabric'], bevel=.05, seg=5)
    armR = box('ar', W / 2 - .19, W / 2 - .005, .205, .54, -D / 2 + .018, D / 2 - .005, M['fabric'], bevel=.05, seg=5)
    parts['body'] = join('body', [base, back, armL, armR])
    sw = (W - .38) / 3
    seats, backs = [], []
    for i in range(3):
        x = -W / 2 + .19 + sw * (i + .5)
        c = pillow(f'seat{i}', sw - .008, .80, .21, M['fabric'], seed=i + 3, crown=.32, wrinkle=.005)
        xf(c, (x, .235, .105))
        apply_xf(c)
        seats.append(c)
        k = pillow(f'bc{i}', sw - .015, .44, .20, M['fabric'], seed=i + 13, crown=.5, wrinkle=.007, nz=18)
        k.matrix_world = Matrix.Translation(V(x, .43, -.335)) @ Matrix.Rotation(math.radians(90 - 14), 4, 'X') @ Matrix.Translation(Vector((0, .22, -.10)))
        apply_xf(k)
        backs.append(k)
    for i in range(3):
        parts[f'seat{i}'], parts[f'back{i}'] = seats[i], backs[i]
    return parts


def lounge(M):
    """Fauteuil : cadre chêne, coussins cuir. Assise vers +z."""
    fr = []
    r = .017
    for sx in (-1, 1):
        x = sx * .345
        front = [(x, 0, .36), (x, .28, .345), (x, .52, .335)]
        rear = [(x, 0, -.40), (x, .30, -.335), (x, .52, -.30)]
        fr.append(from_bm('l', bm_tube(smooth_path(front, 5), [.014 + .006 * min(1, i / 6) for i in range(11)], 12), M['oak']))
        fr.append(from_bm('l', bm_tube(smooth_path(rear, 5), [.014 + .006 * min(1, i / 6) for i in range(11)], 12), M['oak']))
        arm = smooth_path([(x, .525, .40), (x, .54, .12), (x, .535, -.18), (x, .515, -.37)], 7)
        fr.append(from_bm('a', bm_tube(arm, 1, 16, flat=(.034, .0125)), M['oak']))
        fr.append(from_bm('s', bm_tube([(x, .27, .345), (x, .215, -.355)], .013, 12), M['oak']))
    for z, y in ((.33, .262), (-.31, .222)):
        fr.append(from_bm('c', bm_tube([(-.345, y, z), (.345, y, z)], .014, 12), M['oak']))
    # dossier : deux traverses
    for t in (.25, .95):
        y, z = .30 + .46 * t, -.30 - .17 * t
        fr.append(from_bm('c', bm_tube([(-.30, y, z), (.30, y, z)], .012, 12), M['oak']))
    for x in (-.27, .27):
        fr.append(from_bm('c', bm_tube([(x, .235, -.27), (x, .775, -.475)], .012, 12), M['oak']))
    frame_ = join('chairframe', fr)
    seat = pillow('cs', .62, .66, .15, M['leather'], seed=31, crown=.42, wrinkle=.006)
    seat.matrix_world = Matrix.Translation(V(0, .262, .035)) @ Matrix.Rotation(math.radians(4.5), 4, 'X')
    apply_xf(seat)
    bk = pillow('cb', .62, .58, .14, M['leather'], seed=37, crown=.5, wrinkle=.007)
    bk.matrix_world = Matrix.Translation(V(0, .375, -.245)) @ Matrix.Rotation(math.radians(90 - 20), 4, 'X') @ Matrix.Translation(Vector((0, .27, -.07)))
    apply_xf(bk)
    cush = join('chaircush', [seat, bk])
    return {'frame': frame_, 'cush': cush}


def tables(M):
    a = from_bm('tableA', bm_lathe(rounded_profile(.50, 0, .30, .016, 4), 0, 0, 80), M['travertine'], wn=True)
    top = from_bm('t', bm_lathe(rounded_profile(.30, .425, .445, .006, 3), 0, 0, 64), M['steel'], wn=True)
    stem = from_bm('s', bm_lathe(rounded_profile(.022, .0, .43, .004, 2), 0, 0, 20), M['steel'])
    foot = from_bm('f', bm_lathe(rounded_profile(.19, 0, .014, .005, 2), 0, 0, 56), M['steel'], wn=True)
    b = join('tableB', [top, stem, foot])
    return a, b


def vase(name, m, prof, seg=56):
    return from_bm(name, bm_lathe(prof, 0, 0, seg), m, smooth_angle=60)


def rug(M, w=3.7, d=2.7, t=.022):
    return box('rug', -w / 2, w / 2, 0, t, -d / 2, d / 2, M['wool'], bevel=.009, seg=3)


def lamp(M):
    """Lampadaire : fût fin, grand dôme."""
    foot = from_bm('f', bm_lathe(rounded_profile(.15, 0, .02, .006, 3), 0, 0, 48), M['steel'], wn=True)
    stem = from_bm('s', bm_tube([(0, .015, 0), (0, 1.50, 0)], .0085, 12), M['steel'])
    pr = []
    R = .23
    for i in range(15):
        a = math.pi / 2 * i / 14
        pr.append((max(R * math.cos(a), 0), 1.44 + R * .62 * math.sin(a)))
    inner = [(r * .985, y - .004) for r, y in pr]
    dome = from_bm('d', bm_lathe(pr, 0, 0, 56), M['steel'], smooth_angle=60)
    inn = from_bm('i', bm_lathe(inner, 0, 0, 56), M['ceramic'], smooth_angle=60)
    return join('lamp', [foot, stem, dome, inn])


def library(M, x0=2.32, x1=XE, depth=.34, seed=5):
    """Bibliothèque chêne toute hauteur contre le mur nord."""
    rnd = random.Random(seed)
    zb, zf = ZN, ZN + depth
    t = .028
    P = []
    P.append(box('l', x0, x0 + t, 0, H, zb, zf, M['oak'], .0015, 1))
    P.append(box('l', x1 - t, x1, 0, H, zb, zf, M['oak'], .0015, 1))
    ys = [.0, .46, .86, 1.24, 1.60, 1.98, 2.36, H - t]
    for y in ys:
        P.append(box('l', x0 + t, x1 - t, y, y + t, zb, zf - .004, M['oak'], .0015, 1))
    P.append(box('l', x0 + t, x1 - t, t, H - t, zb, zb + .012, M['oak']))
    cols = {1: [.55], 2: [.35], 3: [.68], 4: [.45], 5: [.28, .72], 6: [.6]}
    splits = {}
    for i in range(1, 7):
        xs = [x0 + t] + [x0 + t + (x1 - x0 - 2 * t) * f for f in cols[i]] + [x1 - t]
        splits[i] = xs
        for xm in xs[1:-1]:
            P.append(box('l', xm - t / 2, xm + t / 2, ys[i] + t, ys[i + 1], zb + .012, zf - .006, M['oak'], .0015, 1))
    # placards bas
    for k in range(2):
        a = x0 + t + (x1 - x0 - 2 * t) * k / 2 + .002
        b = x0 + t + (x1 - x0 - 2 * t) * (k + 1) / 2 - .002
        P.append(box('l', a, b, t + .002, ys[1] - .002, zf - .024, zf - .003, M['oak'], .0015, 1))
    shelf = join('library', P)
    groups = []
    pal = [(.80, .78, .73), (.68, .64, .57), (.55, .50, .43), (.12, .12, .125), (.36, .33, .30),
           (.74, .70, .62), (.42, .22, .12), (.22, .24, .24), (.86, .85, .82), (.60, .54, .44)]
    for i in range(1, 7):
        xs = splits[i]
        for a, b in zip(xs, xs[1:]):
            y = ys[i] + t
            hmax = ys[i + 1] - y - .03
            if rnd.random() < .22:
                continue
            books = []
            x = a + .02
            end = a + (b - a) * rnd.uniform(.42, .92)
            while x < end - .05:
                th = rnd.uniform(.014, .042)
                hh = min(hmax, rnd.uniform(.19, .31))
                dd = rnd.uniform(.15, .22)
                c = rnd.choice(pal)
                m = mat(f'book{pal.index(c)}', c, .75)
                books.append(box('bk', x, x + th, y, y + hh, zf - .05 - dd, zf - .05, m, .0015, 1))
                x += th + .0012
            if books:
                groups.append(join(f'books{len(groups)}', books))
    return shelf, groups


def art(M, w=1.5, h=1.02):
    f = .022
    P = [box('a', -w / 2, w / 2, h / 2 - f, h / 2, 0, .035, M['oak'], .001, 1),
         box('a', -w / 2, w / 2, -h / 2, -h / 2 + f, 0, .035, M['oak'], .001, 1),
         box('a', -w / 2, -w / 2 + f, -h / 2 + f, h / 2 - f, 0, .035, M['oak'], .001, 1),
         box('a', w / 2 - f, w / 2, -h / 2 + f, h / 2 - f, 0, .035, M['oak'], .001, 1)]
    fr = join('artframe', P)
    pa = box('artpaper', -w / 2 + f, w / 2 - f, -h / 2 + f, h / 2 - f, .004, .012, M['paper'])
    return fr, pa


def curtain(M, x0, x1, z=2.66, y0=.012, y1=H - .02, waves=11, amp=.055, seed=1, nu=None, nv=14):
    """Voilage : plis souples, plus serrés en haut."""
    from mathutils import noise
    nu = nu or waves * 10
    b = bmesh.new()
    G = []
    for j in range(nv + 1):
        t = j / nv
        row = []
        for i in range(nu + 1):
            s = i / nu
            ph = s * waves * 2 * math.pi
            n = noise.noise(Vector((s * 6 + seed, t * 1.2, 0)))
            a = amp * (.72 + .35 * (1 - t)) * (1 + .35 * n)
            x = x0 + (x1 - x0) * s + .012 * math.sin(2 * ph) * (1 - .3 * t) + .010 * n * (1 - t)
            zz = z + a * math.sin(ph + .55 * n * (1 - t))
            row.append(b.verts.new(V(x, y0 + (y1 - y0) * t, zz)))
        G.append(row)
    for j in range(nv):
        for i in range(nu):
            b.faces.new((G[j][i], G[j][i + 1], G[j + 1][i + 1], G[j + 1][i]))
    return from_bm('curtain', b, M['linen'], smooth_angle=170)


def furnish(M):
    O = {}
    O['rug'] = xf(rug(M), (.75, 0, -.30))
    s = sofa(M)
    for k, o in s.items():
        O['sofa_' + k] = xf(o, (.60, 0, -1.98))
    p1 = soft.cached('pillow1', lambda: soft.sim_pillow(.52, 26, 1, 5.), M['leather'])
    p1.matrix_world = Matrix.Translation(V(-.50, .438, -1.90)) @ Matrix.Rotation(math.radians(26), 4, 'Z') @ Matrix.Rotation(math.radians(66), 4, 'X') @ Matrix.Translation(Vector((0, .215, .02)))
    p2 = soft.cached('pillow2', lambda: soft.sim_pillow(.58, 28, 2, 4.2), M['wool'])
    p2.matrix_world = Matrix.Translation(V(-.17, .438, -1.93)) @ Matrix.Rotation(math.radians(6), 4, 'Z') @ Matrix.Rotation(math.radians(70), 4, 'X') @ Matrix.Translation(Vector((0, .24, .0)))
    O['pillow1'], O['pillow2'] = p1, p2
    bpy.context.view_layer.update()
    thr = soft.cached('throw', lambda: soft.sim_throw([O[k] for k in O if k.startswith('sofa_')], x=1.50), M['throw'])
    O['throw'] = thr
    ta, tb = tables(M)
    O['tableA'] = xf(ta, (.72, .022, -.38))
    O['tableB'] = xf(tb, (1.30, .022, .05))
    ch = lounge(M)
    for i, (x, z, r) in enumerate([(-.28, 1.02, math.radians(180 - 24)), (1.72, 1.22, math.radians(180 + 20))]):
        for k, o in ch.items():
            c = o if i == 0 else link(o.copy())
            O[f'chair{i+1}_{k}'] = xf(c, (x, 0, z), r)
    O['lamp'] = xf(lamp(M), (-1.32, 0, -2.20))
    lib, books = library(M)
    O['library'] = lib
    for i, b in enumerate(books):
        O[f'books{i}'] = b
    f, p = art(M)
    O['artframe'] = xf(f, (.60, 1.72, ZN + .002))
    O['artpaper'] = xf(p, (.60, 1.72, ZN + .002))
    O['curtainE'] = curtain(M, 2.45, 4.12, waves=10)
    O['curtainW'] = curtain(M, -4.14, -3.72, waves=8, amp=.07, seed=4)
    # céramiques
    v1 = vase('vase1', M['ceramic'], [(0, 0), (.075, 0), (.115, .05), (.135, .12), (.125, .20), (.085, .265), (.042, .30), (.036, .34), (.046, .365), (.038, .362), (.030, .33), (0, .30)])
    O['vase1'] = xf(v1, (.56, .322, -.52))
    bowl = vase('bowl', M['ceramicdark'], [(0, 0), (.055, 0), (.10, .02), (.145, .06), (.165, .10), (.158, .10), (.13, .055), (.06, .022), (0, .018)])
    O['bowl'] = xf(bowl, (.93, .322, -.22))
    v2 = vase('vase2', M['ceramicdark'], [(0, 0), (.10, 0), (.15, .06), (.175, .16), (.165, .28), (.11, .40), (.055, .46), (.052, .50), (.064, .52), (.054, .515), (.044, .47), (0, .44)])
    O['vase2'] = xf(v2, (3.97, .42, 1.72))
    v3 = vase('vase3', M['ceramic'], [(0, 0), (.06, 0), (.085, .04), (.09, .12), (.07, .21), (.03, .25), (.03, .29), (.036, .30), (.028, .298), (.024, .25), (0, .23)])
    O['vase3'] = xf(v3, (3.96, .42, 1.36))
    ow, ol = soft.olive_branches(M)
    O['olive_wood'], O['olive_leaf'] = xf(ow, (3.97, .42, 1.72)), xf(ol, (3.97, .42, 1.72))
    for i, (w, d, t, c, r) in enumerate([(.31, .23, .034, (.80, .78, .73), .1), (.27, .20, .026, (.12, .12, .125), -.05)]):
        y = .322 + (.034 if i else 0)
        O[f'cb{i}'] = xf(box(f'cb{i}', -w / 2, w / 2, 0, t, -d / 2, d / 2, mat(f'cb{i}', c, .7), .003, 2), (.72, y, -.10), r + .35)
    return O
