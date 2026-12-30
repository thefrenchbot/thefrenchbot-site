"""Pièces souples (simulation de tissu Blender) et végétaux. Résultats mis en cache."""
import os, random, pickle
from kit import *
from mathutils import noise

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'cache')
os.makedirs(CACHE, exist_ok=True)


def cached(name, fn, material):
    """fn() -> objet ; on ne garde que la géométrie."""
    f = os.path.join(CACHE, name + '.pkl')
    if os.path.exists(f):
        vs, fs = pickle.load(open(f, 'rb'))
        me = bpy.data.meshes.new(name)
        me.from_pydata(vs, [], fs)
        me.materials.append(material)
        me.shade_smooth()
        ob = bpy.data.objects.new(name, me)
        return link(ob)
    ob = fn()
    me = ob.data
    pickle.dump(([tuple(v.co) for v in me.vertices], [tuple(p.vertices) for p in me.polygons]), open(f, 'wb'))
    ob.name = name
    me.materials.clear()
    me.materials.append(material)
    me.shade_smooth()
    return ob


def run_cloth(ob, frames, collide=(), **st):
    s = bpy.context.scene
    for c in collide:
        m = c.modifiers.new('col', 'COLLISION')
        c.collision.thickness_outer = .012
        c.collision.cloth_friction = 12
    mod = ob.modifiers.new('cloth', 'CLOTH')
    S = mod.settings
    for k, v in st.items():
        if k == 'gravity':
            S.effector_weights.gravity = v
        elif hasattr(S, k):
            setattr(S, k, v)
    if collide:
        C = mod.collision_settings
        C.use_collision = True
        C.distance_min = .010
        C.collision_quality = 4
    mod.point_cache.frame_start = 1
    mod.point_cache.frame_end = frames + 1
    for f in range(1, frames + 1):
        s.frame_set(f)
    apply_mods(ob)
    for c in collide:
        c.modifiers.remove(c.modifiers['col'])
    s.frame_set(1)
    return ob


def sim_pillow(s=.5, res=26, seed=0, pressure=6.):
    """Deux carrés cousus bord à bord, puis gonflés."""
    rnd = random.Random(seed)
    b = bmesh.new()
    T, B = {}, {}
    for i in range(res + 1):
        for j in range(res + 1):
            x, y = (i / res - .5) * s, (j / res - .5) * s
            e = min(i, j, res - i, res - j)
            T[i, j] = b.verts.new((x, y, .004 + rnd.uniform(-.002, .002)))
            B[i, j] = T[i, j] if e == 0 else b.verts.new((x, y, -.004 + rnd.uniform(-.002, .002)))
    for i in range(res):
        for j in range(res):
            b.faces.new((T[i, j], T[i + 1, j], T[i + 1, j + 1], T[i, j + 1]))
            b.faces.new((B[i, j + 1], B[i + 1, j + 1], B[i + 1, j], B[i, j]))
    ob = from_bm('p', b, None, smooth_angle=0)
    run_cloth(ob, 42, quality=8, mass=.12, use_pressure=True, uniform_pressure_force=pressure, gravity=0.,
              tension_stiffness=22, compression_stiffness=14, shear_stiffness=4, bending_stiffness=.35, air_damping=2.)
    return ob


def heightfield(obs, x0, x1, z0, z1, step=.02):
    """Relief unique (lancer de rayons vertical) : collision propre pour le tissu."""
    from mathutils.bvhtree import BVHTree
    dg = bpy.context.evaluated_depsgraph_get()
    trees = []
    for o in obs:
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        trees.append(BVHTree.FromPolygons([o.matrix_world @ v.co for v in me.vertices], [tuple(p.vertices) for p in me.polygons]))
        ev.to_mesh_clear()
    nx, nz = int((x1 - x0) / step), int((z1 - z0) / step)
    b = bmesh.new()
    G = {}
    for i in range(nx + 1):
        for j in range(nz + 1):
            x, z = x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz
            h = 0.
            for t in trees:
                hit = t.ray_cast(V(x, 3, z), Vector((0, 0, -1)))
                if hit[0]:
                    h = max(h, hit[0].z)
            G[i, j] = b.verts.new(V(x, h, z))
    for i in range(nx):
        for j in range(nz):
            b.faces.new((G[i, j], G[i, j + 1], G[i + 1, j + 1], G[i + 1, j]))
    return from_bm('hf', b, None, smooth_angle=0)


def sim_throw(colliders, w=.86, l=1.62, x=1.55, ztop=-2.27, tail=.20, seed=3, frames=44, res=.036):
    """Plaid jeté sur le dossier, épinglé sur son arête haute puis lâché."""
    hf = heightfield(colliders, x - .8, x + .8, ztop - .45, ztop + 1.9)
    from mathutils.bvhtree import BVHTree
    t = BVHTree.FromPolygons([v.co.copy() for v in hf.data.vertices], [tuple(p.vertices) for p in hf.data.polygons])
    H_ = lambda px, pz: t.ray_cast(V(px, 3, pz), Vector((0, 0, -1)))[0].z
    zs = [ztop - .40 + .01 * k for k in range(60)]
    ztop = max(zs, key=lambda q: sum(H_(x + d, q) for d in (-.3, -.1, .1, .3)))
    nx, ny = int(w / res), int(l / res)
    pin_j = round(tail / l * ny)
    top = max(H_(x + (i / nx - .5) * w, ztop) for i in range(nx + 1)) + .02
    b = bmesh.new()
    G, pins = {}, []
    for i in range(nx + 1):
        for j in range(ny + 1):
            u = (i / nx - .5) * w
            z = ztop + (j - pin_j) / ny * l
            fold = .020 * math.sin(u * 24 + seed + (j - pin_j) * .03) + .012 * math.sin(u * 51 + 1.3)
            sk = (j - pin_j) / ny * .16
            y = top + .012 + fold * .8
            G[i, j] = b.verts.new(V(x + u * .93 + sk, y, z))
            if abs(j - pin_j) <= 1:
                pins.append((i, j))
    b.verts.index_update()
    pi = [G[k].index for k in pins]
    for i in range(nx):
        for j in range(ny):
            b.faces.new((G[i, j], G[i, j + 1], G[i + 1, j + 1], G[i + 1, j]))
    ob = from_bm('throw', b, None, smooth_angle=0)
    vg = ob.vertex_groups.new(name='pin')
    vg.add(pi, 1., 'REPLACE')
    run_cloth(ob, frames, [hf], quality=10, mass=.3, vertex_group_mass='pin', tension_stiffness=12, compression_stiffness=10,
              shear_stiffness=3, bending_stiffness=.3, air_damping=1.2)
    bpy.data.objects.remove(hf)
    return ob


# ---------------------------------------------------------------- végétaux
class Plant:
    def __init__(self, seed):
        self.r = random.Random(seed)
        self.wood = bmesh.new()
        self.lv, self.lf = [], []

    def leaf(self, p, d, n, L, W, fold=.35):
        d = d.normalized()
        s = d.cross(n)
        if s.length < 1e-3:
            s = d.cross(Vector((1, 0, .1)))
        s.normalize()
        n = s.cross(d).normalized()
        i = len(self.lv)
        droop = -.10 * L
        self.lv += [V(*p), V(*(p + d * L * .45 + s * W * .5 + n * W * fold)),
                    V(*(p + d * L + Vector((0, droop, 0)))), V(*(p + d * L * .45 - s * W * .5 + n * W * fold))]
        self.lf += [(i, i + 1, i + 2), (i, i + 2, i + 3)]

    def stem(self, pts, r0, r1, seg=6):
        n = len(pts)
        bm_append(self.wood, bm_tube(pts, [r0 + (r1 - r0) * k / (n - 1) for k in range(n)], seg, caps=False))

    def twig(self, p, d, length, r, Lf, leaves=16, grav=.25, seg=8, sub=0, minr=.0012):
        rn = self.r
        pts = [p.copy()]
        d = d.normalized()
        step = length / seg
        for k in range(seg):
            d = (d + Vector((rn.gauss(0, .10), rn.gauss(0, .08) - grav * step * 1.2, rn.gauss(0, .10)))).normalized()
            pts.append(pts[-1] + d * step)
        self.stem(pts, r, max(minr, r * .35), 5 if r < .006 else 7)
        for k in range(leaves):
            t = .18 + .82 * (k + rn.random() * .6) / leaves
            x = min(t, .999) * seg
            i = int(x)
            q = pts[i].lerp(pts[i + 1], x - i)
            ax = (pts[i + 1] - pts[i]).normalized()
            a = rn.uniform(0, 2 * math.pi)
            u = ax.cross(Vector((0, 1, 0)))
            u = u.normalized() if u.length > 1e-3 else Vector((1, 0, 0))
            w = ax.cross(u)
            side = u * math.cos(a) + w * math.sin(a)
            dd = ax * rn.uniform(.45, .9) + side * rn.uniform(.5, .9)
            sc = rn.uniform(.7, 1.15) * (1 - .25 * t)
            self.leaf(q, dd, side.cross(dd) + Vector((0, .6, 0)), Lf * sc, Lf * sc * .30)
        for k in range(sub):
            i = rn.randint(2, seg - 2)
            ax = (pts[i + 1] - pts[i]).normalized()
            dd = (ax + Vector((rn.gauss(0, .5), rn.gauss(.1, .35), rn.gauss(0, .5)))).normalized()
            self.twig(pts[i], dd, length * rn.uniform(.35, .55), r * .55, Lf, max(5, int(leaves * .5)), grav, max(4, seg - 3))
        return pts

    def out(self, name, M):
        w = from_bm(name + '_wood', self.wood, M['bark'], smooth_angle=80)
        me = bpy.data.meshes.new(name + '_leaf')
        me.from_pydata(self.lv, [], self.lf)
        me.materials.append(M['leaf'])
        me.shade_smooth()
        l = link(bpy.data.objects.new(name + '_leaf', me))
        return w, l


def olive_branches(M, seed=11):
    P = Plant(seed)
    for k, (a, tilt, L) in enumerate([(200, .55, .95), (150, .75, .78), (250, .5, .88), (100, .42, 1.02), (300, .7, .70), (30, .35, .85)]):
        a = math.radians(a)
        d = Vector((math.cos(a) * tilt, 1, math.sin(a) * tilt))
        P.twig(Vector((math.cos(a) * .02, .42, math.sin(a) * .02)), d, L, .0052, .074, 30, grav=.55, seg=10, sub=4)
    return P.out('olive', M)


def olive_tree(M, seed=4, h=3.3):
    P = Plant(seed)
    r = P.r
    tips = []

    def grow(p, d, L, rad, depth):
        seg = 5
        pts = [p.copy()]
        dd = d.normalized()
        for k in range(seg):
            dd = (dd + Vector((r.gauss(0, .13), r.gauss(.03, .07), r.gauss(0, .13)))).normalized()
            pts.append(pts[-1] + dd * L / seg)
        P.stem(pts, rad, rad * .62, 8 if rad > .02 else 6)
        if depth == 0:
            tips.append((pts[-1], dd))
            for k in (2, 3, 4):
                tips.append((pts[k], (dd + Vector((r.gauss(0, .8), r.gauss(.1, .4), r.gauss(0, .8)))).normalized()))
            return
        n = 3
        a0 = r.uniform(0, 6.28)
        for k in range(n):
            a = a0 + 2 * math.pi * k / n + r.gauss(0, .3)
            side = Vector((math.cos(a), 0, math.sin(a)))
            grow(pts[-1], (dd * .9 + side * r.uniform(.55, .85) + Vector((0, .12, 0))), L * r.uniform(.62, .78), rad * .6, depth - 1)

    for a, t in ((.3, .22), (2.5, .30), (4.4, .26)):
        grow(Vector((math.cos(a) * .05, -.18, math.sin(a) * .05)), Vector((math.cos(a) * t, 1, math.sin(a) * t)), h * .36, .042, 2)
    for p, d in tips:
        P.twig(p, d, r.uniform(.34, .60), .005, .098, 24, grav=.5, seg=5, sub=2, minr=.0018)
    return P.out('tree', M)


def gobo(M, seed=8, w=5.2, h=2.6, n=26):
    """Feuillage hors champ : il n'existe que par son ombre."""
    P = Plant(seed)
    r = P.r
    for k in range(n):
        p = Vector((r.uniform(-w / 2, w / 2), r.uniform(-h / 2, h / 2), r.uniform(-.5, .5)))
        d = Vector((r.gauss(.5, .5), r.gauss(-.05, .3), r.gauss(0, .3)))
        P.twig(p, d, r.uniform(.8, 1.5), .010, .13, 24, grav=.25, seg=7, sub=2)
    w_, l = P.out('gobo', M)
    return join('gobo', [w_, l])
