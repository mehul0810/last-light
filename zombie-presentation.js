// Pixelhouse textured anatomy replaces the former primitive clothing overlay.
// Kept behind the same presentation boundary so AI/combat remain independent.
export function createZombieWardrobe(T,scene,releaseGeometry=g=>g.dispose()){
 const palettes={drifter:[0xf1ece0,0xd9e2d3,0xe2d8cb,0xd3dce0],runner:[0xe3cbb7,0xd9d3be],brute:[0xbec5b5],boss:[0xc9bca7]};
 const variants=new Map();
 function geometryFor(mesh,type,index){const key=type+':'+(type==='drifter'?index%3:0);if(variants.has(key))return variants.get(key);const geometry=mesh.geometry.clone(),pos=geometry.attributes.position,skin=geometry.attributes.skinIndex,weight=geometry.attributes.skinWeight,bones=mesh.skeleton.bones,centers=mesh.skeleton.boneInverses.map(m=>new T.Vector3().setFromMatrixPosition(m.clone().invert())),v=new T.Vector3();
  // Mesh-local Y is anatomical left/right; X is front/back, Z is vertical.
  // Weighted regional changes retain joint locations and blend seams smoothly.
  for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i);let chest=0,head=0;for(let j=0;j<4;j++){const bi=skin.array[i*4+j],w=weight.array[i*4+j],name=bones[bi].name;if(/Spine|spine|ribs|neck/.test(name))chest+=w;if(name==='head')head+=w;if(type==='boss'&&/upper_armL|forearmL|handL/.test(name)){const c=centers[bi];v.sub(c).multiplyScalar(1+w*.10).add(c);}}
   const width=type==='runner'?-.055:type==='brute'?.10:type==='boss'?.13:0,headWidth=type==='drifter'?[-.055,.055,0][index%3]:type==='boss'?.065:0;const center=centers[bones.findIndex(b=>b.name==='ribs')];v.y+=(v.y-center.y)*width*chest;v.x+=(v.x-center.x)*Math.max(0,width)*.6*chest;const hc=centers[bones.findIndex(b=>b.name==='head')];v.y+=(v.y-hc.y)*headWidth*head;pos.setXYZ(i,v.x,v.y,v.z);
  }geometry.computeVertexNormals();
  // Smooth UV-seam duplicates together without rounding intentional source hard edges.
  const smooth=new Map(),original=mesh.geometry.attributes.position,sourceNormals=mesh.geometry.attributes.normal,normals=geometry.attributes.normal,keys=[];for(let i=0;i<pos.count;i++){const key=[original.getX(i),original.getY(i),original.getZ(i),sourceNormals.getX(i),sourceNormals.getY(i),sourceNormals.getZ(i)].map(n=>n.toFixed(4)).join(',');keys.push(key);const n=smooth.get(key)||new T.Vector3();n.add(new T.Vector3().fromBufferAttribute(normals,i));smooth.set(key,n);}for(let i=0;i<pos.count;i++){const n=smooth.get(keys[i]).clone().normalize();normals.setXYZ(i,n.x,n.y,n.z);}geometry.computeBoundingBox();geometry.computeBoundingSphere();geometry.userData.lastLightVariant=key;variants.set(key,geometry);return geometry;}
 let count=0;function dress(e){e.wardrobeParts=[];if(e.type==='animal')return;e.visual.traverse(o=>{if(o.isSkinnedMesh)o.geometry=geometryFor(o,e.type,e.appearanceIndex);});const colors=palettes[e.type]||palettes.drifter,tint=new T.Color(colors[e.appearanceIndex%colors.length]);for(const m of e.skinMaterials){m.color.copy(tint);m.roughness=e.type==='boss'?.76:.88;m.metalness=0;if(m.normalMap)m.normalScale.setScalar(e.type==='boss'?.85:.65);}
 // Different silhouettes use the actual skinned anatomy, with no floating eyes/teeth or garment primitives.
 const neck=e.visual.getObjectByName('neck'),head=e.visual.getObjectByName('head');if(e.type==='boss'&&neck)neck.scale.multiplyScalar(1.10);if(e.type==='brute'&&head)head.scale.multiplyScalar(1.06);}
 return {dress,update(enemies){count=enemies.filter(e=>!e.remove&&e.type!=='animal').length;},diagnostics:()=>({calls:0,parts:0,overflow:0,skinnedActors:count,variants:variants.size}),dispose(){for(const g of variants.values())releaseGeometry(g);variants.clear();}};
}
export function animateZombiePresentation(e,dt){
 e.hitFlash=Math.max(0,(e.hitFlash||0)-dt);e.staggerCooldown=Math.max(0,(e.staggerCooldown||0)-dt);
 if(e.type!=='animal'){const moving=e.motionSpeed>.08&&!e.dead;e.visual.rotation.z=moving?Math.sin(e.travelled*5+e.phase)*(e.type==='drifter'?.035:.015):0;e.visual.rotation.x=e.type==='runner'&&moving?.10:(e.type==='brute'||e.type==='boss'?.035:0);if(e.state==='charge-windup')e.visual.rotation.x=-.12;else if(e.state==='charge-dash')e.visual.rotation.x=.22;if(e.head&&!e.dead)e.head.rotation.z+=Math.sin(e.phase+e.travelled*.8)*(e.type==='drifter'?.08:.035);}
 for(const material of e.skinMaterials||[])if(material.emissive){material.emissive.setHex(0x431910);material.emissiveIntensity=e.hitFlash*.7;}
}
