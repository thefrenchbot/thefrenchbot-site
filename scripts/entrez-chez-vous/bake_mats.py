"""Matières diffuses utilisées pour le précalcul (albédos moyens des textures)."""
from kit import *

ALB = dict(plaster=(.86, .855, .845), ceiling=(.88, .88, .875), concrete=(.452, .445, .432), terrace=(.60, .59, .573),
           oakfloor=(.506, .356, .217), oak=(.485, .341, .207), bronze=(.03, .028, .026), steel=(.022, .022, .023),
           fabric=(.689, .659, .603), leather=(.326, .134, .051), wool=(.636, .616, .577), travertine=(.656, .587, .498),
           paper=(.83, .82, .79), ceramic=(.80, .77, .72), ceramicdark=(.05, .047, .045), throw=(.546, .50, .438),
           book=(.52, .49, .43), leaf=(.17, .20, .11), bark=(.2, .16, .12), soil=(.05, .04, .03), linen=(.88, .87, .85))


def dress():
    for m in list(bpy.data.materials):
        nt = m.node_tree
        if nt is None: continue
        nt.nodes.clear()
        o = nt.nodes.new('ShaderNodeOutputMaterial')
        d = nt.nodes.new('ShaderNodeBsdfDiffuse')
        d.inputs[0].default_value = (*ALB.get(m.name.split('.')[0], (.6, .6, .6)), 1)
        if m.name.startswith('linen'):
            t = nt.nodes.new('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value = (.9, .89, .87, 1)
            p = nt.nodes.new('ShaderNodeBsdfTransparent')
            a, b = nt.nodes.new('ShaderNodeMixShader'), nt.nodes.new('ShaderNodeMixShader')
            a.inputs[0].default_value, b.inputs[0].default_value = .5, .38
            nt.links.new(d.outputs[0], a.inputs[1]); nt.links.new(t.outputs[0], a.inputs[2])
            nt.links.new(a.outputs[0], b.inputs[1]); nt.links.new(p.outputs[0], b.inputs[2])
            nt.links.new(b.outputs[0], o.inputs[0])
        else:
            nt.links.new(d.outputs[0], o.inputs[0])
