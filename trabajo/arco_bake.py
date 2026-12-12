# Arco v2 - paso 2: UV, bake alta -> baja (2048), material final. Correr despues de arco.py.
import bpy
P = 'EP3_A_'
sc = bpy.context.scene
eng = sc.render.engine
try:
    sc.render.engine = 'CYCLES'
except TypeError as e:
    print(e)
sc.cycles.samples = 8
sel = list(bpy.context.selected_objects); act = bpy.context.view_layer.objects.active

def lin(h):
    h = h.lstrip('#'); return tuple((int(h[i:i+2], 16)/255)**2.2 for i in (0, 2, 4))
# material de piedra procedural para la malla alta
mh = bpy.data.materials.get(P+'Alta_Piedra') or bpy.data.materials.new(P+'Alta_Piedra'); mh.use_nodes = True
nt = mh.node_tree
for n in list(nt.nodes):
    if n.type not in ('BSDF_PRINCIPLED', 'OUTPUT_MATERIAL'): nt.nodes.remove(n)
bs = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 3.0; nz.inputs['Detail'].default_value = 8
ramp = nt.nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].color = (*lin('7d7568'), 1); ramp.color_ramp.elements[1].color = (*lin('b3ab9b'), 1)
nt.links.new(nz.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], bs.inputs['Base Color'])
rr = nt.nodes.new('ShaderNodeMapRange'); rr.inputs['To Min'].default_value = 0.75; rr.inputs['To Max'].default_value = 0.95
nt.links.new(nz.outputs['Fac'], rr.inputs['Value']); nt.links.new(rr.outputs['Result'], bs.inputs['Roughness'])
bs.inputs['Emission Strength'].default_value = 0
for low in ('Arco', 'Base'):
    h = bpy.data.objects[P+low+'_Alta']
    h.data.materials.clear(); h.data.materials.append(mh)
    for m in (bpy.data.materials[P+'Brillo_Rojo'], bpy.data.materials[P+'Brillo_Naranja']):
        h.data.materials.append(m)
for c in bpy.data.collections[P[:-3]+'_Arco_Cortes'.replace('EP3_Arco', 'EP3_Arco')].objects if False else bpy.data.collections['EP3_Arco_Cortes'].objects:
    pass

def img(n, nc=False):
    i = bpy.data.images.get(n)
    if i: bpy.data.images.remove(i)
    i = bpy.data.images.new(n, 2048, 2048, alpha=False)
    if nc: i.colorspace_settings.name = 'Non-Color'
    return i
for low in ('Arco', 'Base'):
    lo = bpy.data.objects[P+low]; hi = bpy.data.objects[P+low+'_Alta']
    for o in bpy.context.selected_objects: o.select_set(False)
    lo.select_set(True); bpy.context.view_layer.objects.active = lo
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.004)
    bpy.ops.object.mode_set(mode='OBJECT')
    m = bpy.data.materials.get(P+'Mat_'+low) or bpy.data.materials.new(P+'Mat_'+low); m.use_nodes = True
    t = m.node_tree
    for n in list(t.nodes):
        if n.type not in ('BSDF_PRINCIPLED', 'OUTPUT_MATERIAL'): t.nodes.remove(n)
    b = next(n for n in t.nodes if n.type == 'BSDF_PRINCIPLED')
    ims = {k: img(f'{P}{low}_{k}', k in ('Normal', 'Rugosidad')) for k in ('Color', 'Normal', 'Rugosidad', 'Emision')}
    nodes = {k: t.nodes.new('ShaderNodeTexImage') for k in ims}
    for k in ims: nodes[k].image = ims[k]
    lo.data.materials.clear(); lo.data.materials.append(m)
    for o in bpy.context.selected_objects: o.select_set(False)
    hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active = lo
    for k, typ in (('Color', 'DIFFUSE'), ('Normal', 'NORMAL'), ('Rugosidad', 'ROUGHNESS'), ('Emision', 'EMIT')):
        t.nodes.active = nodes[k]
        kw = dict(type=typ, use_selected_to_active=True, cage_extrusion=0.06, margin=8)
        if typ == 'DIFFUSE': kw['pass_filter'] = {'COLOR'}
        bpy.ops.object.bake(**kw)
        ims[k].pack()
    t.links.new(nodes['Color'].outputs['Color'], b.inputs['Base Color'])
    t.links.new(nodes['Rugosidad'].outputs['Color'], b.inputs['Roughness'])
    nm = t.nodes.new('ShaderNodeNormalMap'); t.links.new(nodes['Normal'].outputs['Color'], nm.inputs['Color']); t.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    t.links.new(nodes['Emision'].outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 4.0
for o in bpy.context.selected_objects: o.select_set(False)
for o in sel: o.select_set(True)
bpy.context.view_layer.objects.active = act
sc.render.engine = eng
print('bake ok', sc.render.engine)
