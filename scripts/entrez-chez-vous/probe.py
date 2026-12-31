"""Sonde de réflexion : panorama équirectangulaire du salon fermé et meublé.
python probe.py [spp] [largeur]   -> out/lm/probe.webp + portée dans meta.json"""
import sys, os, json, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import look
import numpy as np
from PIL import Image

OUT = look.OUT
os.makedirs(os.path.join(OUT, 'lm'), exist_ok=True)
SPP = int(sys.argv[1]) if len(sys.argv) > 1 else 32
W = int(sys.argv[2]) if len(sys.argv) > 2 else 512
POS = (0.2, 1.25, 0.35)
from bake_mats import dress          # matières diffuses du précalcul

bpy.ops.wm.open_mainfile(filepath=os.path.join(OUT, 'scene.blend'))
D = bpy.data.objects
D.remove(D['gobo'])
dress()
box('far', -80, 80, -.30, -.182, -80, 80, bpy.data.materials.get('plaster'))
look.cycles(SPP)
sc = bpy.context.scene
w = look.world(.45, (.90, .95, 1.0))
nt = w.node_tree
lp = nt.nodes.new('ShaderNodeLightPath')
mx = nt.nodes.new('ShaderNodeMix')
mx.inputs[2].default_value, mx.inputs[3].default_value = .45, 2.4     # le ciel vu directement est plus lumineux
nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0])
nt.links.new(mx.outputs[0], nt.nodes['Background'].inputs[1])
look.sun(26, 24, 8., (1., .93, .84), 1.2)
c = bpy.data.cameras.new('P'); c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'
o = bpy.data.objects.new('P', c); link(o)
o.location = V(*POS)
o.rotation_euler = (V(1, 0, 0)).to_track_quat('-Z', 'Y').to_euler()   # centre de l'image = +x
sc.camera = o
sc.render.resolution_x, sc.render.resolution_y = W, W // 2
sc.render.image_settings.file_format = 'OPEN_EXR'
sc.render.image_settings.color_depth = '32'
p = os.path.join(OUT, 'probe.exr')
sc.render.filepath = p
t = time.time(); bpy.ops.render.render(write_still=True); print('PROBE', round(time.time() - t, 1), 's')
im = bpy.data.images.load(p); im.colorspace_settings.name = 'Non-Color'
a = np.empty(W * W // 2 * 4, np.float32); im.pixels.foreach_get(a)
a = a.reshape(W // 2, W, 4)[::-1, :, :3]
np.save(os.path.join(OUT, 'probe.npy'), a)
R = 6.0
v = np.sqrt(np.clip(a / R, 0, 1))
Image.fromarray((v * 255 + .5).astype(np.uint8)).save(os.path.join(OUT, 'lm', 'probe.webp'), quality=92, method=6)
print('PROBE max', a.max(), 'moy', a.mean((0, 1)))
json.dump(dict(pos=POS, range=R), open(os.path.join(OUT, 'lm', 'probe.json'), 'w'))
