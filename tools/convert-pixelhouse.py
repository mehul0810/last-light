"""Convert ufbx JSON to glTF 2.0. Offline only; see asset-source/README.md.
Usage: python3 tools/convert-pixelhouse.py <extracted-source-directory>
"""
import json,struct,sys,math,pathlib
src=pathlib.Path(sys.argv[1]); data=json.load(open(src/'walk.json')); blob=bytearray(); views=[]; access=[]
def buffer(values,kind='f',typ='VEC3'):
 while len(blob)%4:blob.append(0)
 offset=len(blob);blob.extend(struct.pack('<'+kind*len(values),*values));vi=len(views);views.append({'buffer':0,'byteOffset':offset,'byteLength':len(blob)-offset});size={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[typ];a={'bufferView':vi,'componentType':5126 if kind=='f' else 5123 if kind=='H' else 5125,'count':len(values)//size,'type':typ}
 if typ in ['VEC3','SCALAR'] and kind=='f':a.update(min=[min(values[k::size]) for k in range(size)],max=[max(values[k::size]) for k in range(size)])
 access.append(a);return len(access)-1
aliases={'Bip01':'root_motion','Bip01 Pelvis':'hips','Bip01 Spine':'spine','Bip01 Spine3':'ribs','Bip01 Neck':'neck','Bip01 Head':'head'}
for s in ['L','R']:
 for f,t in [('Thigh','thigh'),('Calf','shin'),('Foot','foot'),('Toe0','toe'),('Clavicle','shoulder'),('UpperArm','upper_arm'),('Forearm','forearm'),('Hand','hand')]:aliases['Bip01 '+s+' '+f]=t+s
nodes=[]
for n in data['nodes']:
 tr=n['transform'];nodes.append({'name':aliases.get(n['name'],n['name'].replace(' ','_')) or 'FBX_axis','translation':tr['t'],'rotation':tr['r'],'scale':tr['s']})
for n in data['nodes']:
 if n['parent']>=0:nodes[n['parent']].setdefault('children',[]).append(n['id'])
m=data['meshes'][0];unique={};vs=[];remap=[]
for v in m['vertices']:
 key=tuple(x for f in ['p','n','uv','j','w'] for x in v[f])
 if key not in unique:unique[key]=len(vs);vs.append(v)
 remap.append(unique[key])
m['indices']=[remap[i] for i in m['indices']]
# FBX UVs start at bottom-left; glTF textures use top-left with flipY=false.
for v in vs:v['uv'][1]=1-v['uv'][1]
attrs={}
for prop,field,typ,kind in [('POSITION','p','VEC3','f'),('NORMAL','n','VEC3','f'),('TEXCOORD_0','uv','VEC2','f'),('JOINTS_0','j','VEC4','H'),('WEIGHTS_0','w','VEC4','f')]:attrs[prop]=buffer([v for vert in vs for v in vert[field]],kind,typ)
primitive={'attributes':attrs,'indices':buffer(m['indices'],'H','SCALAR'),'material':0}
skin={'joints':[c['node'] for c in m['clusters']],'inverseBindMatrices':buffer([v for c in m['clusters'] for v in c['inverse']],'f','MAT4'),'skeleton':2}
nodes[m['node']].update(mesh=0,skin=0)
animations=[]
for name,file in [('walk','walk'),('attack1_l','fury'),('dead1','dead')]:
 d=json.load(open(src/(file+'.json')));frames=d['animation']['frames'];duration=frames[-1]['time'];times=buffer([f['time'] for f in frames],'f','SCALAR');samplers=[];channels=[];name_ids={n['name']:i for i,n in enumerate(d['nodes'])}
 for node in data['nodes']:
  ni=node['id'];fi=name_ids.get(node['name']);
  if fi is None or ni in [0,1,3,4,5]:continue
  for prop,field,typ in [('rotation','r','VEC4'),('translation','t','VEC3')]:
   values=[f['transforms'][fi][field][:] for f in frames]
   # In-place locomotion: retain vertical motion but remove travel of the biped root.
   if ni==2 and prop=='translation':
    for val in values:val[0]=values[0][0];val[1]=values[0][1]
   if prop=='rotation':
    for i in range(1,len(values)):
     if sum(a*b for a,b in zip(values[i],values[i-1]))<0:values[i]=[-v for v in values[i]]
   if all(max(abs(a-b) for a,b in zip(v,values[0]))<1e-7 for v in values[1:]):continue
   sampler=len(samplers);samplers.append({'input':times,'output':buffer([v for val in values for v in val],'f',typ),'interpolation':'LINEAR'});channels.append({'sampler':sampler,'target':{'node':ni,'path':prop}})
 animations.append({'name':name,'channels':channels,'samplers':samplers})
# 3,574 triangles, one skinned draw. Texture maps are local and shared by every clone.
gltf={'asset':{'version':'2.0','generator':'Last Light ufbx offline conversion','copyright':'Zombie by Pixelhouse, CC BY 3.0; Last Light conversion and motion adaptations'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':nodes,'meshes':[{'name':'Pixelhouse Zombie · sculpted anatomy / torn clothes','primitives':[primitive]}],'skins':[skin],'animations':animations,'materials':[{'name':'Pixelhouse flesh / fabric','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.86},'normalTexture':{'index':1,'scale':.65}}],'textures':[{'source':0},{'source':1}],'images':[{'uri':'../../textures/high/pixelhouse-albedo.jpg'},{'uri':'../../textures/high/pixelhouse-normal.jpg'}],'bufferViews':views,'accessors':access,'buffers':[{'byteLength':len(blob)}]}
j=json.dumps(gltf,separators=(',',':')).encode();j+=b' '*((-len(j))%4);blob+=b'\0'*((-len(blob))%4);out=struct.pack('<III',0x46546c67,2,28+len(j)+len(blob))+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(blob),0x004e4942)+blob
pathlib.Path('assets/zombies/pixelhouse/zombie.glb').write_bytes(out);print('GLB',len(out),'bytes;',len(vs),'vertices;',len(m['indices'])//3,'triangles; clips',[(a['name'],len(a['channels'])) for a in animations])
