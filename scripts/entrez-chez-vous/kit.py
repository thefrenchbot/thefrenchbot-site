"""Boîte à outils de modélisation. Tout est écrit en coordonnées « Three.js »
(x = est, y = haut, z = sud, mètres) puis converti pour Blender (z = haut)."""
import bpy, bmesh, math, random
import numpy as np
from mathutils import Vector, Matrix, Euler


def V(x, y, z):
    """Three.js -> Blender"""
    return Vector((x, -z, y))


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


_mats = {}


def mat(name, color=(.8, .8, .8), rough=.6, metal=0., **kw):
    if name in _mats and _mats[name].name in bpy.data.materials:
        return _mats[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    for k, v in kw.items():
        if k in b.inputs:
            b.inputs[k].default_value = v
    m.diffuse_color = (*color, 1)
    _mats[name] = m
    return m


def link(ob, coll=None):
    (coll or bpy.context.scene.collection).objects.link(ob)
    return ob


def from_bm(name, bm, material=None, smooth_angle=35, coll=None, wn=False):
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    if material:
        me.materials.append(material)
    if smooth_angle:
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(smooth_angle))
    ob = bpy.data.objects.new(name, me)
    link(ob, coll)
    if wn:
        m = ob.modifiers.new('wn', 'WEIGHTED_NORMAL')
        m.keep_sharp = True
        m.weight = 100
    return ob


def bm_box(x0, x1, y0, y1, z0, z1, bevel=0., seg=2, bm=None):
    own = bm is None
    b = bmesh.new()
    vs = [b.verts.new(V(x, y, z)) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    idx = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    for f in idx:
        b.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    if bevel > 0:
        bmesh.ops.bevel(b, geom=b.edges[:], offset=bevel, segments=seg, profile=.5, affect='EDGES', clamp_overlap=True)
    if own:
        return b
    me = bpy.data.meshes.new('tmp')
    b.to_mesh(me)
    b.free()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)
    return bm


def box(name, x0, x1, y0, y1, z0, z1, material=None, bevel=0., seg=2, coll=None):
    return from_bm(name, bm_box(x0, x1, y0, y1, z0, z1, bevel, seg), material, coll=coll, wn=bevel > 0)


def bm_append(bm, other):
    me = bpy.data.meshes.new('tmp')
    other.to_mesh(me)
    other.free()
    bm.from_mesh(me)
    bpy.data.meshes.remove(me)
    return bm


def bm_lathe(profile, cx, cz, seg=64):
    """Solide de révolution. profile = [(r, y), ...] de bas en haut."""
    b = bmesh.new()
    rings = []
    for r, y in profile:
        if r < 1e-5:
            rings.append([b.verts.new(V(cx, y, cz))])
        else:
            rings.append([b.verts.new(V(cx + r * math.cos(a), y, cz + r * math.sin(a)))
                          for a in (2 * math.pi * i / seg for i in range(seg))])
    for A, B in zip(rings, rings[1:]):
        if len(A) == 1 and len(B) == 1:
            continue
        for i in range(seg):
            j = (i + 1) % seg
            if len(A) == 1:
                b.faces.new((A[0], B[i], B[j]))
            elif len(B) == 1:
                b.faces.new((A[i], B[0], A[j]))
            else:
                b.faces.new((A[i], B[i], B[j], A[j]))
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    return b


def rounded_profile(r, y0, y1, rad, n=5):
    """Profil d'un cylindre plein à arêtes arrondies."""
    p = [(0, y0)]
    for i in range(n + 1):
        a = -math.pi / 2 + (math.pi / 2) * i / n
        p.append((r - rad + rad * math.cos(a), y0 + rad + rad * math.sin(a)))
    for i in range(n + 1):
        a = (math.pi / 2) * i / n
        p.append((r - rad + rad * math.cos(a), y1 - rad + rad * math.sin(a)))
    p.append((0, y1))
    return p


def bm_tube(points, radius, seg=12, caps=True, flat=None, up=(0, 1, 0)):
    """Tube le long d'une polyligne (coord. three). radius: float ou liste.
    flat=(a,b) : section elliptique/superellipse a×b au lieu d'un cercle."""
    pts = [Vector(p) for p in points]
    n = len(pts)
    b = bmesh.new()
    rings = []
    prev = None
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        if prev is None:
            u = Vector(up)
            if abs(t.dot(u)) > .95:
                u = Vector((1, 0, 0))
            s = t.cross(u).normalized()
        else:
            s = (prev - t * prev.dot(t)).normalized()
        prev = s
        w = s.cross(t).normalized()
        r = radius[i] if hasattr(radius, '__len__') else radius
        ring = []
        for k in range(seg):
            a = 2 * math.pi * k / seg
            if flat:
                c, d = math.cos(a), math.sin(a)
                e = .55
                o = s * (flat[0] * math.copysign(abs(c) ** e, c)) + w * (flat[1] * math.copysign(abs(d) ** e, d))
            else:
                o = s * (r * math.cos(a)) + w * (r * math.sin(a))
            q = p + o
            ring.append(b.verts.new(V(*q)))
        rings.append(ring)
    for A, B in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            b.faces.new((A[i], B[i], B[j], A[j]))
    if caps:
        b.faces.new(rings[0])
        b.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    return b


def smooth_path(pts, n=8):
    """Catmull-Rom échantillonnée."""
    P = [Vector(p) for p in pts]
    out = []
    for i in range(len(P) - 1):
        p0 = P[max(i - 1, 0)]
        p1, p2 = P[i], P[i + 1]
        p3 = P[min(i + 2, len(P) - 1)]
        for k in range(n):
            t = k / n
            out.append(.5 * ((2 * p1) + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t
                             + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3))
    out.append(P[-1])
    return out


def xf(ob, loc=(0, 0, 0), rot_y=0., scale=1.):
    """Place un objet (coord. three) : rotation autour de la verticale puis translation."""
    ob.matrix_world = Matrix.Translation(V(*loc)) @ Matrix.Rotation(rot_y, 4, 'Z') @ Matrix.Scale(scale, 4)
    return ob


def apply_xf(ob):
    ob.data.transform(ob.matrix_world)
    ob.matrix_world = Matrix.Identity(4)
    return ob


def apply_mods(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    ev = ob.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg)
    old = ob.data
    ob.modifiers.clear()
    ob.data = me
    if old.users == 0:
        bpy.data.meshes.remove(old)
    return ob


def join(name, obs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        apply_mods(o)
        o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]
    if len(obs) > 1:
        bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = name
    ob.data.name = name
    return ob
