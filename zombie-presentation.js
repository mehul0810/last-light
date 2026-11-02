// Original worn clothing over the retained CC BY zombie rig. Three instanced draw batches.
export function createZombieWardrobe(T,scene,capacity=512){
  const geometry={box:new T.BoxGeometry(1,1,1),limb:new T.CylinderGeometry(.85,1,1,8),round:new T.SphereGeometry(1,8,6)};
  const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(128,128);let seed=4173;for(let i=0;i<128*128;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const value=165+(seed>>>26);for(let j=0;j<3;j++)pixels.data[i*4+j]=value;pixels.data[i*4+3]=255;}ctx.putImageData(pixels,0,0);const skinDetail=new T.CanvasTexture(canvas);skinDetail.wrapS=skinDetail.wrapT=T.RepeatWrapping;skinDetail.repeat.set(4,4);
  const material=new T.MeshStandardMaterial({color:0xffffff,roughness:.92,metalness:0,bumpMap:skinDetail,bumpScale:.009,roughnessMap:skinDetail}),batches={};
  // Small uneven hems/chips soften clean primitive edges without extra draw batches.
  const points=geometry.box.attributes.position;for(let i=0;i<points.count;i++)if(points.getY(i)<0)points.setY(i,points.getY(i)+Math.sin(points.getX(i)*17+points.getZ(i)*13)*.09);points.needsUpdate=true;geometry.box.computeVertexNormals();
  for(const [key,g] of Object.entries(geometry)){const mesh=new T.InstancedMesh(g,material,capacity);mesh.name='Original zombie garments / '+key;mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);batches[key]=mesh;}
  const up=new T.Vector3(0,1,0),worldMatrix=new T.Matrix4(),inverse=new T.Matrix4(),q=new T.Quaternion(),color=new T.Color(),flashColor=new T.Color(0x897563);let overflow=0;
  function attach(e,boneName,point,size,tint,kind='box',rotation=null){const bone=e.visual.getObjectByName(boneName);if(!bone)return;const anchor=new T.Object3D(),orientation=rotation||e.root.getWorldQuaternion(new T.Quaternion());worldMatrix.compose(point,orientation,new T.Vector3(...size));inverse.copy(bone.matrixWorld).invert();anchor.matrix.multiplyMatrices(inverse,worldMatrix);anchor.matrix.decompose(anchor.position,anchor.quaternion,anchor.scale);bone.add(anchor);e.wardrobeParts.push({anchor,tint:new T.Color(tint),kind});}
  function near(e,boneName,offset,size,tint,kind='box'){const bone=e.visual.getObjectByName(boneName);if(!bone)return;const p=e.root.worldToLocal(bone.getWorldPosition(new T.Vector3()));p.add(new T.Vector3(...offset).multiplyScalar(e.bodyScale));attach(e,boneName,e.root.localToWorld(p),size.map(v=>v*e.bodyScale),tint,kind);}
  function sleeve(e,start,end,radius,tint,fraction=1){const a=e.visual.getObjectByName(start),b=e.visual.getObjectByName(end);if(!a||!b)return;const p=a.getWorldPosition(new T.Vector3()),delta=b.getWorldPosition(new T.Vector3()).sub(p),length=delta.length()*fraction;const center=p.addScaledVector(delta,.5*fraction);q.setFromUnitVectors(up,delta.normalize());attach(e,start,center,[radius*e.bodyScale,length,radius*e.bodyScale],tint,'limb',q.clone());}
  function dress(e){e.wardrobeParts=[];if(e.type==='animal')return;e.root.updateMatrixWorld(true);const coat=e.type==='drifter'?[0x53615c,0x62584c,0x4b5b68][e.appearanceIndex%3]:e.profile.coat,pants=e.type==='runner'?0x363c32:0x303635;
    near(e,'ribs',[0,-.035,0],[.225,.235,.14],coat,'round');
    near(e,'hips',[0,.045,0],[.19,.10,.115],pants,'round');
    near(e,'ribs',[-.1,.045,.145],[.025,.045,.008],0x4d332e,'round');
    near(e,'ribs',[.1,-.14,.145],[.035,.04,.008],0x534037,'round');
    if(e.type==='runner')near(e,'ribs',[0,.05,.15],[.36,.035,.016],0xc3ac65);
    for(const side of ['L','R']){sleeve(e,'upper_arm'+side,'forearm'+side,.085,coat,e.type==='runner'?.48:.85);sleeve(e,'forearm'+side,'hand'+side,.055,0x8d927a,.9);sleeve(e,'thigh'+side,'shin'+side,.10,pants,.9);sleeve(e,'shin'+side,'foot'+side,.066,side==='L'?pants:0x898c75,.86);near(e,'foot'+side,[0,-.005,.06],[.085,.075,.145],0x30332c,'round');}
    // Bone-bound facial decay: recessed sockets, cloudy eyes, exposed jaw and broken teeth.
    near(e,'head',[.06,.08,.04],[.045,.065,.04],0x797e69,'round');
    for(const side of [-1,1]){near(e,'head',[side*.043,.055,.12],[.028,.022,.014],0x252e29,'round');near(e,'head',[side*.043,.055,.133],[.010,.008,.008],0xc2c7ac,'round');}
    near(e,'head',[0,-.025,.12],[.044,.036,.014],0x35201d,'round');
    near(e,'head',[.035,-.04,.10],[.022,.04,.02],0x79473b,'round');
    for(const x of [-.026,-.009,.010,.026])near(e,'head',[x,-.006,.138],[.012,.016,.01],0xb5ac8e);
    // Uneven cloth ends and an exposed lower torso avoid clean civilian silhouettes.
    for(const side of [-1,1])near(e,'ribs',[side*.12,-.19,.08],[.065,.10,.025],coat,'box');
    near(e,'ribs',[0,-.18,.13],[.10,.055,.015],0x5c6253,'round');
    if(e.type==='boss'){for(const side of [-1,1])near(e,'hips',[side*.09,-.15,.15],[.095,.28,.026],0x5a6058);near(e,'ribs',[.17,.06,.02],[.12,.13,.11],0x7c7d6a,'round');near(e,'ribs',[-.12,.02,.15],[.035,.10,.012],0x49312c,'round');}
    e.root.updateMatrixWorld(true);
  }
  function update(enemies){const counts={box:0,limb:0,round:0};overflow=0;for(const e of enemies){if(e.remove)continue;e.root.updateMatrixWorld(true);for(const part of e.wardrobeParts||[]){const index=counts[part.kind]++;if(index>=capacity){overflow++;continue;}const batch=batches[part.kind];batch.setMatrixAt(index,part.anchor.matrixWorld);color.copy(part.tint);if(e.hitFlash>0)color.lerp(flashColor,Math.min(.22,e.hitFlash*1.5));batch.setColorAt(index,color);}}
    for(const [key,batch] of Object.entries(batches)){batch.count=Math.min(capacity,counts[key]);batch.instanceMatrix.needsUpdate=true;if(batch.instanceColor)batch.instanceColor.needsUpdate=true;}}
  return {dress,update,geometry,batches,skinDetail,diagnostics:()=>({calls:3,parts:Object.values(batches).reduce((n,b)=>n+b.count,0),overflow}),dispose(){for(const batch of Object.values(batches)){scene.remove(batch);batch.dispose();}for(const g of Object.values(geometry))g.dispose();skinDetail.dispose();material.dispose();}};
}

export function animateZombiePresentation(e,dt){
  e.hitFlash=Math.max(0,(e.hitFlash||0)-dt);e.staggerCooldown=Math.max(0,(e.staggerCooldown||0)-dt);
  if(e.type!=='animal'){const moving=e.motionSpeed>.08&&!e.dead;e.visual.rotation.z=moving?Math.sin(e.travelled*5+e.phase)*(e.type==='drifter'?.045:.02):0;e.visual.rotation.x=e.type==='runner'&&moving ? .13 : (e.type==='brute'||e.type==='boss' ? .04 : 0);if(e.state==='charge-windup')e.visual.rotation.x=-.12;else if(e.state==='charge-dash')e.visual.rotation.x=.22;if(e.head&&!e.dead)e.head.rotation.z+=Math.sin(e.phase+e.travelled*.8)*(e.type==='drifter'?.12:.05);}
  for(const material of e.skinMaterials||[]){if(material.emissive){material.emissive.setHex(0x431910);material.emissiveIntensity=e.hitFlash*.7;}}
}
