import json, struct, math, sys
p=sys.argv[1];b=open(p,'rb').read();jlen=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+jlen]); pos=20+jlen; blen=struct.unpack_from('<I',b,pos)[0]; blob=b[pos+8:pos+8+blen]
def get_values(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];assert a['componentType']==5126
 dim={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]; stride=v.get('byteStride',dim*4); off=v.get('byteOffset',0)+a.get('byteOffset',0)
 return [struct.unpack_from('<'+'f'*dim,blob,off+stride*k) for k in range(a['count'])]
def static_on_bind(c,s):
 n=g['nodes'][c['target']['node']];p=c['target']['path'];target=n.get(p,{'translation':[0,0,0],'rotation':[0,0,0,1],'scale':[1,1,1]}[p]); values=get_values(s['output'])
 def near(v):
  err=sum((x-y)**2 for x,y in zip(v,target))
  if p=='rotation':err=min(err,sum((x+y)**2 for x,y in zip(v,target)))
  return err < 1e-14
 return all(near(v) for v in values)
for anim in g['animations']:
 old=len(anim['channels']);anim['channels']=[c for c in anim['channels'] if not static_on_bind(c,anim['samplers'][c['sampler']])]
 used=sorted({c['sampler'] for c in anim['channels']});remap={v:i for i,v in enumerate(used)};anim['samplers']=[anim['samplers'][i] for i in used]
 for c in anim['channels']:c['sampler']=remap[c['sampler']]
 print(anim['name'],old,'->',len(anim['channels']))
j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4);binpad=blob+b'\0'*((-len(blob))%4);data=struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(binpad))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(binpad),b'BIN\0')+binpad
open(sys.argv[2],'wb').write(data)
