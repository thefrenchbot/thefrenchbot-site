"""Soleil, ciel et caméra pour Cycles. Lancé seul, produit un rendu de référence dans out/.
python look.py view=in out=salon.png   ou   python look.py view=air roof=0 cel=42"""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import house

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')


def world(strength=1.0, color=(.93, .965, 1.)):
    w = bpy.data.worlds.new('W')
    bpy.context.scene.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes['Background']
    bg.inputs[0].default_value = (*color, 1)
    bg.inputs[1].default_value = strength
    return w


def sun(az=45, el=36, strength=5., color=(1., .93, .84), angle=1.2):
    """az : degrés depuis le sud vers l'ouest."""
    L = bpy.data.lights.new('Sun', 'SUN')
    L.energy = strength
    L.color = color
    L.angle = math.radians(angle)
    o = bpy.data.objects.new('Sun', L)
    link(o)
    a, e = math.radians(az), math.radians(el)
    d = V(-math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e))   # vers le soleil
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    return o


def camera(pos, target, vfov, w, h):
    c = bpy.data.cameras.new('C')
    c.sensor_fit = 'VERTICAL'
    c.angle_y = math.radians(vfov)
    c.clip_start = .02
    c.clip_end = 500
    o = bpy.data.objects.new('C', c)
    link(o)
    p, t = V(*pos), V(*target)
    o.location = p
    o.rotation_euler = (t - p).to_track_quat('-Z', 'Y').to_euler()
    s = bpy.context.scene
    s.camera = o
    s.render.resolution_x, s.render.resolution_y = w, h
    return o


def cycles(samples=64, exposure=0., look='AgX - Base Contrast', view='AgX'):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.device = 'CPU'
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    s.cycles.use_light_tree = False
    s.cycles.max_bounces = 10
    s.cycles.diffuse_bounces = 6
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.cycles.sample_clamp_indirect = 8
    s.view_settings.view_transform = view
    try:
        s.view_settings.look = look
    except Exception:
        pass
    s.view_settings.exposure = exposure


def render(name):
    s = bpy.context.scene
    s.render.filepath = os.path.join(OUT, name)
    s.render.image_settings.file_format = 'PNG'
    t = time.time()
    bpy.ops.render.render(write_still=True)
    print('RENDER', name, round(time.time() - t, 1), 's')


if __name__ == '__main__':
    args = dict(a.split('=') for a in sys.argv[1:])
    reset()
    M = house.mats()
    # voilage translucide
    m = M['linen']
    nt = m.node_tree
    tr = nt.nodes.new('ShaderNodeBsdfTranslucent')
    tp = nt.nodes.new('ShaderNodeBsdfTransparent')
    mx = nt.nodes.new('ShaderNodeMixShader')
    mx2 = nt.nodes.new('ShaderNodeMixShader')
    tr.inputs[0].default_value = (.9, .89, .87, 1)
    nt.links.new(nt.nodes['Principled BSDF'].outputs[0], mx.inputs[1])
    nt.links.new(tr.outputs[0], mx.inputs[2])
    mx.inputs[0].default_value = .5
    nt.links.new(mx.outputs[0], mx2.inputs[1])
    nt.links.new(tp.outputs[0], mx2.inputs[2])
    mx2.inputs[0].default_value = .35
    nt.links.new(mx2.outputs[0], nt.nodes['Material Output'].inputs[0])
    A = house.architecture(M, roof=args.get('roof', '1') == '1')
    F = house.furnish(M) if args.get('furn', '1') == '1' else {}
    import soft
    if args.get('tree','1')=='1':
        tw, tl = soft.olive_tree(M)
        xf(tw,(5.35,0,5.2)); xf(tl,(5.35,0,5.2))
    if args.get('gobo','0')=='1':
        gb = soft.gobo(M); gb.location = V(*eval(args.get('gpos','(-3.2,4.6,6.6)')))
    g = box('ground', -60, 60, -.20, -house.PLINTH, -60, 60, M['ground'])
    world(float(args.get('sky', 1.0)))
    sun(float(args.get('az', 45)), float(args.get('el', 36)), float(args.get('sun', 5)))
    cycles(int(args.get('spp', 48)), float(args.get('exp', 0)))
    W, Hh = int(args.get('w', 800)), int(args.get('h', 450))
    v = args.get('view', 'in')
    if v == 'in':
        camera(eval(args.get('pos', '(-2.95,1.45,1.35)')), eval(args.get('tgt', '(1.6,1.12,-.5)')), float(args.get('fov', 48)), W, Hh)
    elif v == 'air':
        az, el, dist = math.radians(float(args.get('caz', 28))), math.radians(float(args.get('cel', 42))), float(args.get('dist', 24))
        t = Vector(eval(args.get('tgt', '(0,.6,.9)')))
        p = t + Vector((-math.sin(az) * math.cos(el), math.sin(el), math.cos(az) * math.cos(el))) * dist
        camera(tuple(p), tuple(t), float(args.get('fov', 28)), W, Hh)
    render(args.get('out', 'ref.png'))
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'house.blend'))
