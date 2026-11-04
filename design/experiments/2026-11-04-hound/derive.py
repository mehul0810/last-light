import bpy, math, sys, argparse, hashlib
parser=argparse.ArgumentParser()
parser.add_argument('--source',required=True);parser.add_argument('--texture',required=True);parser.add_argument('--output',required=True)
args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
expected='8382f3d3b97e2338d2fd26190ddcc095d34d642d0e97105bda807ec87ccfd534'
with open(args.source,'rb') as f:
 if hashlib.sha256(f.read()).hexdigest()!=expected:raise RuntimeError('Unexpected wolf source hash')
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
bpy.ops.import_scene.gltf(filepath=args.source)
m=bpy.data.objects['Wolf'];a=bpy.data.objects['AnimalArmature']
for o in list(bpy.data.objects):
 if o.type=='MESH' and o!=m: bpy.data.objects.remove(o,do_unlink=True)
# Vertex-group guided proportion edits; preserve joints and original animation.
groups={g.index:g.name for g in m.vertex_groups}
tail_bone=a.data.bones['Tail1'];tail_head=m.matrix_world.inverted() @ (a.matrix_world @ tail_bone.head_local)
head_bone=a.data.bones['Head'];head_head=m.matrix_world.inverted() @ (a.matrix_world @ head_bone.head_local)
for v in m.data.vertices:
 weights={groups.get(g.group,''):g.weight for g in v.groups};tail=min(1,sum(w for n,w in weights.items() if n.startswith('Tail')));head=min(1,sum(w for n,w in weights.items() if n=='Head' or n.startswith('Ear')));torso=min(1,sum(w for n,w in weights.items() if n.startswith('Torso') or n in ('Back','Body')))
 v.co.x *= 1-.48*tail-.12*head-.10*torso
 if tail:v.co.y=tail_head.y+(v.co.y-tail_head.y)*(1-.45*tail)
 if head:v.co.y=head_head.y+(v.co.y-head_head.y)*(1-.10*head)
# Weld source material and normal seams before smoothing the deformable mesh.
bpy.context.view_layer.objects.active=m;m.select_set(True)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.remove_doubles(threshold=0.0000001);bpy.ops.object.mode_set(mode='OBJECT')
sub=m.modifiers.new(name='HoundSurface',type='SUBSURF');sub.subdivision_type='CATMULL_CLARK';sub.levels=1;sub.render_levels=1
while m.modifiers.find(sub.name)>0: bpy.ops.object.modifier_move_up(modifier=sub.name)
bpy.ops.object.modifier_apply(modifier=sub.name)
uv=m.data.uv_layers.new(name='HideUV');mins=[min(v.co[i] for v in m.data.vertices) for i in range(3)];maxs=[max(v.co[i] for v in m.data.vertices) for i in range(3)]
for poly in m.data.polygons:
 poly.use_smooth=True
 for li in poly.loop_indices:
  co=m.data.vertices[m.data.loops[li].vertex_index].co
  uv.data[li].uv=(0.15+1.6*(co.z-mins[2])/(maxs[2]-mins[2]),0.1+1.4*(co.y-mins[1])/(maxs[1]-mins[1]))
# Two slots: fur and the source's dark eye/nose details.
original=[x.name for x in m.data.materials];indices=[0 if original[p.material_index] in ('Main','Main_Light') else 1 for p in m.data.polygons]
m.data.materials.clear()
fur=bpy.data.materials.new('InfectedHide');fur.use_nodes=True;fur.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(1,1,1,1);fur.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.94
dark=bpy.data.materials.new('EyesAndNose');dark.diffuse_color=(.015,.014,.012,1);dark.use_nodes=True;dark.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.015,.014,.012,1)
tex=fur.node_tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(args.texture);fur.node_tree.links.new(tex.outputs['Color'],fur.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
m.data.materials.append(fur);m.data.materials.append(dark)
for poly,index in zip(m.data.polygons,indices):poly.material_index=index
keep=['Attack','Death','Gallop','Idle','Idle_HitReact_Left','Walk']
a.animation_data_create();a.animation_data.action=None
for track in list(a.animation_data.nla_tracks):a.animation_data.nla_tracks.remove(track)
for name in keep:
 matches=[x for x in bpy.data.actions if x.name=='AnimalArmature|'+name+'_AnimalArmature']
 if not matches:raise RuntimeError('Missing action '+name)
 act=matches[0];track=a.animation_data.nla_tracks.new();track.name=name;track.strips.new(name,int(act.frame_range[0]),act)
bpy.ops.export_scene.gltf(filepath=args.output,export_format='GLB',export_animations=True,export_animation_mode='NLA_TRACKS',export_nla_strips=True,export_apply=False)
print('DERIVATIVE',len(m.data.vertices),len(m.data.polygons),'tail center',tuple(tail_head),'head center',tuple(head_head))
