"""Précalcul de l'éclairage. python bake.py ETAT PASSE ECHANTILLONS RES
ETAT : A (ouvert, vide)  B (ouvert, meublé)  C (fermé, meublé)
PASSE : sky (ciel, direct + indirect)  sun (soleil, indirect seul)"""
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import look, bake_mats

OUT = look.OUT
ST, PASS, SPP, RES = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
SUN = {'A': (-10, 46), 'B': (-10, 46), 'C': (26, 24)}[ST]
bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 'scene.blend'))
G = json.load(open(os.path.join(OUT, 'groups.json')))
D = bpy.data.objects
drop = {'A': G['FURN'] + ['rug', 'roof', 'curtainE', 'curtainW', 'olive', 'tree', 'gobo'],
        'B': ['roof', 'tree', 'gobo'], 'C': ['tree', 'gobo']}[ST]
for k in drop:
    bpy.data.objects.remove(D[k])
have = [o.name for o in D]
bake_mats.dress()

room = [k for k in G['ROOM'] if k in have]
furn = [k for k in G['FURN'] if k in have]


def joined(name, ks):
    bpy.ops.object.select_all(action='DESELECT')
    for k in ks: D[k].select_set(True)
    bpy.context.view_layer.objects.active = D[ks[0]]
    bpy.ops.object.join()
    ob = bpy.context.view_layer.objects.active
    ob.name = name
    ob.data.uv_layers.active = ob.data.uv_layers['LM']
    return ob


R = joined('ROOM', room)
rec = [('room', R, RES)]
if furn:
    rec.append(('furn', joined('FURN', furn), RES))
# sol extérieur : occlusion autour de la maison
gm = bpy.data.materials.new('ground'); gm.use_nodes = True
nt = gm.node_tree; nt.nodes.clear()
o = nt.nodes.new('ShaderNodeOutputMaterial'); d = nt.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (.82, .82, .82, 1)
nt.links.new(d.outputs[0], o.inputs[0])
box('far', -80, 80, -.30, -.182, -80, 80, gm)
b = bmesh.new()
vs = [b.verts.new(V(x, -.18, z)) for x, z in ((-12, 13.2), (12, 13.2), (12, -10.8), (-12, -10.8))]
b.faces.new(vs)
gr = from_bm('GROUND', b, gm, smooth_angle=0)
uvl = gr.data.uv_layers.new(name='LM')
for li, uv in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): uvl.data[li].uv = uv
rec.append(('ground', gr, 512))

sc = bpy.context.scene
look.cycles(SPP)
sc.cycles.max_bounces = 8; sc.cycles.diffuse_bounces = 8
sc.cycles.sample_clamp_indirect = 6
sc.cycles.use_adaptive_sampling = False
look.world(1.0 if PASS == 'sky' else 0.0, (.90, .95, 1.0))
if PASS == 'sun':
    look.sun(*SUN, 1.0, (1., .93, .84), 1.0)
bk = sc.render.bake
bk.use_pass_direct = PASS == 'sky'
bk.use_pass_indirect = True
bk.use_pass_color = False
bk.margin = 0
bk.use_clear = True

for tag, ob, res in rec:
    img = bpy.data.images.new(f'{tag}', res, res, alpha=True, float_buffer=True, is_data=True)
    for m in ob.data.materials:
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = img
        u = m.node_tree.nodes.new('ShaderNodeUVMap'); u.uv_map = 'LM'
        m.node_tree.links.new(u.outputs[0], n.inputs[0])
        for q in m.node_tree.nodes: q.select = False
        n.select = True; m.node_tree.nodes.active = n
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True); bpy.context.view_layer.objects.active = ob
    t = time.time()
    f = {'INDIRECT'} | ({'DIRECT'} if PASS == 'sky' else set())
    bpy.ops.object.bake(type='DIFFUSE', pass_filter=f, margin=0, use_clear=True, uv_layer='LM')
    a = np.empty(res * res * 4, np.float32); img.pixels.foreach_get(a)
    a = a.reshape(res, res, 4)
    np.save(os.path.join(OUT, f'bake_{ST}_{PASS}_{tag}.npy'), a)
    print(f'BAKE {ST} {PASS} {tag} {res} {SPP}spp {time.time()-t:.0f}s  alpha={a[...,3].mean():.2f} mean={a[...,:3].mean((0,1))}', flush=True)
