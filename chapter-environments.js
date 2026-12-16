// Chapter identities, arrivals, lighting and spawn preferences.
export const CHAPTER_ENVIRONMENTS=Object.freeze([
 {id:'breach',label:'MERCER LAB / THE BREACH',arrival:{x:0,z:-36,yaw:Math.PI},focus:{x:0,z:-36},fog:0x3d5359,near:26,far:110,key:0xb4cddd,keyPower:1.8,sky:0xabc6cb,ground:0x41453b,skyPower:.65,fire:1,stops:['#152e3c','#365667','#71817f','#a29a80','#465f63','#263c43'],spawns:[{x:0,z:-40},{x:-31,z:-5},{x:31,z:-17},{x:-5,z:-10}]},
 {id:'containment',label:'MERCER MOTOR WORKS / CONTAINMENT',arrival:{x:0,z:-20,yaw:Math.PI},focus:{x:6,z:-26},fog:0x293e4d,near:23,far:100,key:0xa3bed4,keyPower:1.55,sky:0x90abc7,ground:0x343b37,skyPower:.6,fire:1.18,stops:['#101c32','#263c55','#516977','#696e72','#354958','#1d303e'],spawns:[{x:0,z:-40},{x:0,z:9},{x:31,z:-17},{x:-31,z:-5},{x:29,z:15}]},
 {id:'dawn',label:'SIGNAL NINE / HOLD UNTIL DAWN',arrival:{x:0,z:8,yaw:Math.PI},focus:{x:14,z:27},fog:0x798790,near:32,far:125,key:0xffc69a,keyPower:2.1,sky:0xc5d2dd,ground:0x655e50,skyPower:.72,fire:.75,stops:['#35485e','#778797','#bdafa9','#e8bd92','#7f939a','#485f70'],spawns:[{x:0,z:-2},{x:-31,z:12},{x:31,z:9},{x:29,z:15},{x:-5,z:-10},{x:1,z:28}]}
].map(p=>Object.freeze({...p,arrival:Object.freeze(p.arrival),focus:Object.freeze(p.focus),spawns:Object.freeze(p.spawns.map(Object.freeze))})));

export function applyChapterLighting(scene,skyTexture,index,profiles=CHAPTER_ENVIRONMENTS){const p=profiles[index];if(!p)throw new RangeError('Invalid chapter environment');scene.fog.color.setHex(p.fog);scene.fog.near=p.near;scene.fog.far=p.far;const key=scene.children.find(o=>o.isDirectionalLight),sky=scene.children.find(o=>o.isHemisphereLight);if(key){key.color.setHex(p.key);key.intensity=p.keyPower;key.position.set(...(p.id==='dawn'?[-12,22,44]:[-28,25,-22]));}if(sky){sky.color.setHex(p.sky);sky.groundColor.setHex(p.ground);sky.intensity=p.skyPower;}const canvas=skyTexture?.image,ctx=canvas?.getContext?.('2d');if(ctx){const g=ctx.createLinearGradient(0,0,0,canvas.height);[0,.32,.49,.54,.65,1].forEach((stop,i)=>g.addColorStop(stop,p.stops[i]));ctx.fillStyle=g;ctx.fillRect(0,0,canvas.width,canvas.height);if(skyTexture.userData?.cloudImage){ctx.save();if(p.cloudSaturation!==undefined)ctx.filter='saturate('+p.cloudSaturation+')';ctx.globalAlpha=p.id==='dawn'?.42:.68;ctx.drawImage(skyTexture.userData.cloudImage,0,0,canvas.width,canvas.height);ctx.restore();}
 paintBlackwater(ctx,canvas,skyTexture.userData?.horizon,p,index);
 // Three.js caches equirectangular background cubemaps by texture identity.
 // Invalidate that cache when the source canvas changes so the next render
 // actually displays the selected chapter sky. The texture will re-upload.
 skyTexture.dispose?.();skyTexture.needsUpdate=true;}return p;}

export function createChapterEnvironment(T,{root,colliders,barrierSource,concrete,steel,timber,fires}){
 const vista=new T.Group();vista.name='Blackwater river / crossing / Signal Nine';root.add(vista);
 const phases=CHAPTER_ENVIRONMENTS.map((p,i)=>{const g=new T.Group();g.name='Chapter environment / '+p.id;g.visible=i===0;root.add(g);return g;}),phaseColliders=[],cube=new T.BoxGeometry(1,1,1),buckets=new Map();
 const transform=(x,y,z,w,h,d,q=new T.Quaternion())=>new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d));
 function block(group,mat,x,y,z,w,h,d){const k=group.uuid+'/'+mat.uuid;let b=buckets.get(k);if(!b){b={group,mat,matrices:[]};buckets.set(k,b);}b.matrices.push(transform(x,y,z,w,h,d));}
 function beam(group,a,b,width=.12){const delta=new T.Vector3(...b).sub(new T.Vector3(...a)),mid=new T.Vector3(...a).add(new T.Vector3(...b)).multiplyScalar(.5),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize());const k=group.uuid+'/'+steel.uuid;let bucket=buckets.get(k);if(!bucket){bucket={group,mat:steel,matrices:[]};buckets.set(k,bucket);}bucket.matrices.push(transform(mid.x,mid.y,mid.z,width,delta.length(),width,q));}
 // River and broken crossing are beyond the existing north movement boundary.
 const waterMat=new T.MeshStandardMaterial({color:0x304d61,roughness:.3,metalness:.4}),water=new T.Mesh(new T.PlaneGeometry(150,90),waterMat);water.name='North river';water.rotation.x=-Math.PI/2;water.position.set(0,-.6,78);water.receiveShadow=false;vista.add(water);
 for(const[z0,z1]of[[34,47],[54,72]]){block(vista,concrete,0,-.15,(z0+z1)/2,9,.6,z1-z0);for(const x of[-4.5,4.5]){beam(vista,[x,.4,z0],[x,.4,z1],.18);beam(vista,[x,4.4,z0],[x,4.4,z1],.18);for(let z=z0;z<z1;z+=4){const end=Math.min(z+4,z1);beam(vista,[x,.4,z],[x,4.4,end]);beam(vista,[x,4.4,z],[x,.4,end]);}block(vista,concrete,x,-2,(z0+z1)/2,.9,4,1.4);}}
 for(const x of[-5.4,5.4]){block(vista,concrete,x,2.8,32.7,1.25,5.6,1.2);block(vista,steel,x,5.6,32.7,2.8,.25,2.6);for(const dx of[-1,1])for(const dz of[-1,1])block(vista,steel,x+dx,4.9,32.7+dz,.08,1.3,.08);}
 // Cheap original distant industrial skyline; no collisions or gameplay spawns.
 for(let i=0;i<13;i++){const x=-65+i*10,h=7+(i*7%13);block(vista,concrete,x,h/2,108+(i%3)*6,7,h,9);}
 // Radio mast sits on the existing Signal Nine outbuilding; no new lights.
 for(const[x,z]of[[-.85,-.85],[-.85,.85],[.85,-.85],[.85,.85]])beam(vista,[28+x,3.3,24+z],[28+x*.2,16,24+z*.2],.11);
 for(let y=4;y<15;y+=2)for(const side of[-1,1]){const spread=.9*(1-(y-3)/16);beam(vista,[28-spread,y,24+side*spread],[28+spread,y+1.8,24+side*spread],.06);beam(vista,[28+side*spread,y,24-spread],[28+side*spread,y+1.8,24+spread],.06);}
 const beaconMaterial=new T.MeshStandardMaterial({color:0xcc493b,emissive:0xff2d1f,emissiveIntensity:2.5,roughness:.5}),beacon=new T.Mesh(new T.SphereGeometry(.13,8,6),beaconMaterial);beacon.position.set(28,16.1,24);vista.add(beacon);
 const positions=[[[ -2.8,-39],[2.8,-39]], [[-3.5,-8],[3.5,-8],[30,10],[-30.7,10]], [[-5.5,25],[-2.7,25],[2.7,25],[5.5,25]]];
 const source=barrierSource.children[0];source.updateWorldMatrix(true,true);const inverse=source.matrixWorld.clone().invert();
 let barrierBatches=0;for(let index=0;index<3;index++){
  for(const[x,z]of positions[index]){const collider={minX:x-.82,maxX:x+.82,minZ:z-.38,maxZ:z+.38,minY:0,maxY:.9,name:CHAPTER_ENVIRONMENTS[index].id+' barricade',chapterPhase:index,disabled:index!==0};colliders.push(collider);phaseColliders.push(collider);}
  source.traverse(mesh=>{if(!mesh.isMesh)return;barrierBatches++;const instances=new T.InstancedMesh(mesh.geometry,mesh.material,positions[index].length),relative=new T.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld);positions[index].forEach(([x,z],i)=>instances.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.015,z).multiply(relative)));instances.name='Chapter '+(index+1)+' / licensed barrier kit';instances.instanceMatrix.needsUpdate=true;instances.castShadow=true;instances.receiveShadow=true;instances.computeBoundingSphere();phases[index].add(instances);});
 }
 // Layered failed barricade dressing and a northern final-siege line. These
 // pieces sit against existing solid building edges, clear of doors/hatches.
 const solid=(index,x,z,w,d)=>{const c={minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,minY:0,maxY:.92,name:'chapter defensive supplies',chapterPhase:index,disabled:index!==0};colliders.push(c);phaseColliders.push(c);};
 for(const[x,z]of[[6.5,-20.2],[6.5,-31.7],[-6.4,-9.7]]){block(phases[1],timber,x,.32,z,1.4,.64,.65);block(phases[1],steel,x,.74,z,1.1,.2,.5);solid(1,x,z,1.4,.65);}
 for(const x of[-5.5,5.5]){block(phases[2],timber,x,.35,27.3,1.5,.7,.7);block(phases[2],steel,x,.8,27.3,1.3,.2,.6);solid(2,x,27.3,1.5,.7);}
 let triangles=2,drawBatches=2+barrierBatches;
 for(const b of buckets.values()){const mesh=new T.InstancedMesh(cube,b.mat,b.matrices.length);mesh.name='Original chapter infrastructure';b.matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;mesh.castShadow=false;mesh.computeBoundingSphere();b.group.add(mesh);drawBatches++;triangles+=b.matrices.length*12;}
 let active=0,time=0;const diagnostics={drawBatches,triangles,phaseBarriers:phaseColliders.length,riverOutsideBoundary:true,addedLights:0};
 return{phases,diagnostics,get current(){return CHAPTER_ENVIRONMENTS[active];},get index(){return active;},set(index){if(!CHAPTER_ENVIRONMENTS[index])throw new RangeError('Invalid chapter environment');const changed=index!==active;active=index;phases.forEach((g,i)=>g.visible=i===index);for(const c of phaseColliders)c.disabled=c.chapterPhase!==index;for(const f of fires)f.baseIntensity=16*CHAPTER_ENVIRONMENTS[index].fire;waterMat.color.setHex(index===2?0x78919c:index===1?0x203b52:0x304d61);return changed;},update(dt){time+=dt;beaconMaterial.emissiveIntensity=1.8+Math.pow(Math.max(0,Math.sin(time*1.5)),8)*2;waterMat.roughness=.29+Math.sin(time*.45)*.025;}};
}

// Composite once per chapter. Reflections sample the same panorama as the sky.
function paintBlackwater(ctx,canvas,image,profile,index){
 if(!image || profile.id==='underground' || profile.id==='dawn')return;
 const width=canvas.width,height=canvas.height;
 const band=document.createElement('canvas');
 band.width=width;
 band.height=Math.round(height*.31);
 const layer=band.getContext('2d');
 if(!layer)return;
 const span=width/2;
 layer.drawImage(image,0,0,span,band.height);
 layer.save();
 layer.translate(width,0);
 layer.scale(-1,1);
 layer.drawImage(image,0,0,span,band.height);
 layer.restore();
 const mist=layer.createLinearGradient(0,0,0,band.height);
 mist.addColorStop(0,'transparent');
 mist.addColorStop(.31,'black');
 mist.addColorStop(.8,'black');
 mist.addColorStop(1,'transparent');
 layer.globalCompositeOperation='destination-in';
 layer.fillStyle=mist;
 layer.fillRect(0,0,width,band.height);
 ctx.save();
 ctx.globalAlpha=profile.id==='outskirts'?.48:.89;
 const shift=Math.round(width*(.12+index*.137)%width);
 const top=Math.round(height*.5-band.height*.85);
 ctx.drawImage(band,shift,top);
 ctx.drawImage(band,shift-width,top);
 ctx.restore();
}
