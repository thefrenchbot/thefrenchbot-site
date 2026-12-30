"""Assemble la maison, crée les UV (matière + lightmap), exporte le GLB brut et scene.blend."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import house, soft
from house import *

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')

reset()
M = house.mats()
A = house.architecture(M)
F = house.furnish(M)
bpy.context.view_layer.update()

# regroupement par pièce animée ------------------------------------------------
GROUPS = {
    'sofa': ['sofa_plinth', 'sofa_body'],
    'chair1': ['chair1_frame', 'chair1_cush'], 'chair2': ['chair2_frame', 'chair2_cush'],
    'olive': ['olive_wood', 'olive_leaf'],
    'art': ['artframe', 'artpaper'],
}
O = {**A, **F}
for ob in O.values():
    if ob.data.users > 1:
        ob.data = ob.data.copy()
    apply_mods(ob)
    apply_xf(ob)
for g, ks in GROUPS.items():
    O[g] = join(g, [O.pop(k) for k in ks])
for k in list(O):
    if k.startswith('sofa_'):
        O[k[5:]] = O.pop(k)
tw, tl = soft.olive_tree(M)
for o in (tw, tl):
    xf(o, (5.45, 0, 5.05)); apply_xf(o)
O['tree'] = join('tree', [tw, tl])
g = soft.gobo(M); apply_mods(g)
O['gobo'] = g
for k, ob in O.items():
    ob.name = ob.data.name = k

ROOM = ['floor', 'terrace', 'slab', 'wallN1', 'wallN2', 'wallW', 'wallE', 'firebox', 'hearth', 'roof', 'door', 'rug']
FREE = ['curtainE', 'curtainW', 'olive', 'tree', 'gobo', 'frame1', 'frame2', 'frame3']
FURN = [k for k in O if k not in ROOM and k not in FREE]


# livres : une seule matière, la teinte passe en couleur de sommet ---------------
bm_ = mat('book', (.6, .57, .5), .8)
for k, ob in O.items():
    if not (k.startswith('books') or k.startswith('cb')):
        continue
    me = ob.data
    cols = [tuple(m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value) for m in me.materials]
    ca = me.color_attributes.new(name='Col', type='BYTE_COLOR', domain='CORNER')
    for p in me.polygons:
        for li in p.loop_indices:
            ca.data[li].color = cols[p.material_index]
        p.material_index = 0
    me.materials.clear()
    me.materials.append(bm_)


# UV0 : projection cubique en mètres, fil du bois dans le sens long -------------
def islands(me):
    """Composantes connexes (une planche = un îlot)."""
    n = len(me.vertices)
    p = list(range(n))

    def f(a):
        while p[a] != a:
            p[a] = p[p[a]]
            a = p[a]
        return a
    for e in me.edges:
        a, b = f(e.vertices[0]), f(e.vertices[1])
        if a != b:
            p[a] = b
    return [f(i) for i in range(n)]


def uv0(ob):
    me = ob.data
    while me.uv_layers:
        me.uv_layers.remove(me.uv_layers[0])
    uv = me.uv_layers.new(name='UVMap')
    isl = islands(me)
    lo, hi = {}, {}
    for i, v in enumerate(me.vertices):
        c = v.co
        k = isl[i]
        if k not in lo:
            lo[k], hi[k] = list(c), list(c)
        for a in range(3):
            lo[k][a] = min(lo[k][a], c[a]); hi[k][a] = max(hi[k][a], c[a])
    for p in me.polygons:
        n = p.normal
        ax = max(range(3), key=lambda a: abs(n[a]))
        a, b = [(1, 2), (0, 2), (0, 1)][ax]
        k = isl[p.vertices[0]]
        name = me.materials[p.material_index].name if me.materials else ''
        if name.startswith('oak') and (hi[k][b] - lo[k][b]) > (hi[k][a] - lo[k][a]):
            a, b = b, a
        off = ((k * .6180339) % 1.0) * 1.7 if name.startswith('oak') else 0.
        for li in p.loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co
            uv.data[li].uv = ((c[a] + off + 7) / 14, (c[b] + 7) / 14)


for k, ob in O.items():
    uv0(ob)

# UV1 pièce : rectangles alignés, densité pilotée ------------------------------
RES = 2048
charts = {}
for k in ROOM:
    ob = O[k]
    me = ob.data
    lm = me.uv_layers.new(name='LM')
    for p in me.polygons:
        n = p.normal
        ax = max(range(3), key=lambda a: abs(n[a]))
        s = 1 if n[ax] > 0 else -1
        d = round(p.center[ax] / .03) if abs(n[ax]) > .95 else None
        if d is None:      # chanfreins : rattachés à la face plane la plus proche
            d = round(p.center[ax] / .03)
            cand = [c for c in charts if c[0] == k and c[1] == ax and c[2] == s]
            if cand:
                d = min(cand, key=lambda c: abs(c[3] - d))[3]
        key = (k, ax, s, d)
        a, b = [(1, 2), (0, 2), (0, 1)][ax]
        r = charts.setdefault(key, dict(rect=[1e9, 1e9, -1e9, -1e9], polys=[], ab=(a, b)))
        for vi in p.vertices:
            c = me.vertices[vi].co
            r['rect'][0] = min(r['rect'][0], c[a]); r['rect'][1] = min(r['rect'][1], c[b])
            r['rect'][2] = max(r['rect'][2], c[a]); r['rect'][3] = max(r['rect'][3], c[b])
        r['polys'].append(p.index)


def density(key, r):
    k, ax, s, d = key
    pos = d * .03
    if k == 'floor': return 1.0 if (ax, s) == (2, 1) else .03
    if k == 'rug': return 1.0 if (ax, s) == (2, 1) else .25
    if k == 'terrace': return .62 if (ax, s) == (2, 1) else .3
    if k == 'slab': return .22 if ax != 2 else .02
    if k == 'roof': return .62 if (ax, s) == (2, -1) else .2
    if k in ('wallN1', 'wallN2'): return 1. if (ax, s) == (1, -1) else .26
    if k == 'wallW': return .8 if (ax, s) == (0, 1) else .3
    if k == 'wallE': return 1.05 if (ax, s) == (0, -1) else .26
    if k == 'hearth': return 1.
    if k == 'firebox': return .3
    if k == "door": return .6 if ax == 1 and abs(pos - ZN + .01) < .1 or s == -1 and ax == 1 else .15
    return .3


def pack(scale, pad=4):
    items = []
    for key, r in charts.items():
        w, h = r['rect'][2] - r['rect'][0], r['rect'][3] - r['rect'][1]
        q = density(key, r) * scale
        pw, ph = max(3, math.ceil(w * q)), max(3, math.ceil(h * q))
        rot = ph > pw
        if rot: pw, ph = ph, pw
        items.append([ph + pad * 2, pw + pad * 2, key, rot])
    items.sort(key=lambda t: (-t[0], -t[1]))
    sky = [(0, 0, RES)]           # skyline : (x, y, largeur)
    out = {}
    for h, w, key, rot in items:
        best = None
        for i in range(len(sky)):
            x = sky[i][0]
            if x + w > RES: continue
            y, rem, j = 0, w, i
            while rem > 0 and j < len(sky):
                y = max(y, sky[j][1]); rem -= sky[j][2]; j += 1
            if rem > 0 or y + h > RES: continue
            if best is None or (y + h, x) < best[:2]: best = (y + h, x, y)
        if best is None: return None
        _, x, y = best
        out[key] = (x + pad, y + pad, w - 2 * pad, h - 2 * pad, rot)
        ns = []
        for sx, sy, sw in sky:
            if sx + sw <= x or sx >= x + w: ns.append((sx, sy, sw)); continue
            if sx < x: ns.append((sx, sy, x - sx))
            if sx + sw > x + w: ns.append((x + w, sy, sx + sw - x - w))
        ns.append((x, y + h, w)); ns.sort()
        sky = []
        for q in ns:
            if sky and sky[-1][1] == q[1] and sky[-1][0] + sky[-1][2] == q[0]: sky[-1] = (sky[-1][0], q[1], sky[-1][2] + q[2])
            else: sky.append(q)
    return out


lo, hi = 20., 400.
for _ in range(18):
    m = (lo + hi) / 2
    if pack(m): lo = m
    else: hi = m
P = pack(lo)
print('densité pièce :', round(lo), 'px/m,', len(P), 'rectangles')
info = {}
for key, (x, y, w, h, rot) in P.items():
    r = charts[key]
    me = O[key[0]].data
    lm = me.uv_layers['LM']
    a, b = r['ab']
    u0, v0, u1, v1 = r['rect']
    for pi in r['polys']:
        for li in me.polygons[pi].loop_indices:
            c = me.vertices[me.loops[li].vertex_index].co
            s = (c[a] - u0) / max(1e-6, u1 - u0)
            t = (c[b] - v0) / max(1e-6, v1 - v0)
            if rot: s, t = t, s
            lm.data[li].uv = ((x + .5 + s * (w - 1)) / RES, (y + .5 + t * (h - 1)) / RES)
    if key[0] in ('floor', 'rug', 'terrace') and key[1:3] == (2, 1):
        # x three = x blender ; z three = -y blender
        info[key[0]] = dict(px=[x, y, w, h], rot=rot, x0=u0, x1=u1, z0=-v1, z1=-v0)
json.dump(info, open(os.path.join(OUT, 'charts.json'), 'w'), indent=1)
print(json.dumps(info))

# UV1 mobilier ------------------------------------------------------------------
W8 = dict(sofa=1.15, seat0=1.2, seat1=1.2, seat2=1.2, back0=1.2, back1=1.2, back2=1.2, throw=1.2, pillow1=1.3, pillow2=1.3,
          tableA=1.5, tableB=1.5, vase1=1.8, bowl=1.6, cb0=1.5, cb1=1.5, library=.62, art=.8, lamp=.9, vase2=1.5, vase3=1.5,
          chair1=1.3, chair2=1.1)
bpy.ops.object.select_all(action='DESELECT')
for k in FURN:
    O[k].data.uv_layers.new(name='LM')
    O[k].data.uv_layers.active = O[k].data.uv_layers['LM']
    O[k].select_set(True)
bpy.context.view_layer.objects.active = O['sofa']
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0., area_weight=.3, correct_aspect=False, scale_to_bounds=False)
bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.average_islands_scale()
bpy.ops.object.mode_set(mode='OBJECT')
for k in FURN:
    w = W8.get(k, .45 if k.startswith('books') else 1.)
    for d in O[k].data.uv_layers['LM'].data:
        d.uv = d.uv * w
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=.0026, shape_method='CONCAVE')
bpy.ops.object.mode_set(mode='OBJECT')

# pivots -------------------------------------------------------------------------
def pivot(ob, p):
    b = V(*p)
    ob.data.transform(Matrix.Translation(-b))
    ob.matrix_world = Matrix.Translation(b)


for k, ob in O.items():
    vs = np.array([v.co for v in ob.data.vertices])
    mn, mx = vs.min(0), vs.max(0)
    c = (mn + mx) / 2
    p = (c[0], mn[2], -c[1])
    if k in ROOM and k not in ('door', 'rug', 'roof', 'hearth'): p = (0, 0, 0)
    if k == 'door': p = (DOOR[0], 0, ZN)
    if k == 'curtainE': p = (4.12, 0, 2.66)
    if k == 'curtainW': p = (-4.14, 0, 2.66)
    if k == 'art': p = (.60, 1.72, ZN)
    if k == 'olive': p = (3.97, .42, 1.72)
    if k == 'tree': p = (5.45, -PLINTH, 5.05)
    if k == 'gobo': p = (0, 0, 0)
    pivot(ob, p)
bpy.context.view_layer.update()
T = 0
for k, ob in O.items():
    n = sum(len(p.vertices) - 2 for p in ob.data.polygons)
    T += n
    print(f'{k:10s} {n:6d} tris  {len(ob.data.vertices):6d} v  {[m.name for m in ob.data.materials]}'[:120])
print('TOTAL', T)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'scene.blend'))
json.dump(dict(ROOM=ROOM, FURN=FURN, FREE=FREE), open(os.path.join(OUT, 'groups.json'), 'w'))
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT, 'scene_raw.glb'), export_format='GLB', export_apply=True, export_yup=True,
                          export_texcoords=True, export_normals=True, export_tangents=False, export_materials='EXPORT',
                          export_animations=False, export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_skins=False, export_morph=False, export_extras=False)
