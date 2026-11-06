import {weatherSurface} from './world-surfaces.js';
// Original, instanced sector landmarks and environmental dressing. Geometry is
// decorative or stays within existing cover colliders. No extra lights cast shadows.
export function createSectorDressing(T,{sector,group,assets,materials}){
 const id=sector.id,ownedGeometries=[],ownedMaterials=[],textures=[],batches=new Map(),animated=[];let time=0,lights=0;
 const cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(.5,.5,1,12);ownedGeometries.push(cube,cylinder);
 const mat=(color,metalness=0,roughness=.9,emissive=0)=>{const m=new T.MeshStandardMaterial({color,metalness,roughness,...(emissive?{emissive,emissiveIntensity:.7}:{})});ownedMaterials.push(m);return m;};
 const steel=mat(0x404b4a,.7,.62),dark=mat(0x252d2c,.5,.83),rust=mat(0x705246,.45,.8),glass=mat(0x314247,.35,.36),wood=mat(0x655843,.05,.96),paint=mat(0xb4a07a,.15,.8),warning=mat(0xb3984e,.25,.8),lamp=mat(0xf2c786,.05,.65,0xc57930);
 const add=(geom,material,x,y,z,w,h,d,rotation=new T.Quaternion())=>{const key=geom.uuid+'/'+material.uuid;let b=batches.get(key);if(!b){b={geom,material,matrices:[]};batches.set(key,b);}b.matrices.push(new T.Matrix4().compose(new T.Vector3(x,y,z),rotation,new T.Vector3(w,h,d)));};
 const box=(material,x,y,z,w,h,d,rotation)=>add(cube,material,x,y,z,w,h,d,rotation);
 const tube=(material,x,y,z,r,length,axis='y')=>{const q=axis==='z'?new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0)):axis==='x'?new T.Quaternion().setFromEuler(new T.Euler(0,0,Math.PI/2)):new T.Quaternion();add(cylinder,material,x,y,z,r*2,length,r*2,q);};
 function prefab(kit,name,x,y,z,yaw=0,scale=1){const source=assets?.[kit]?.getObjectByName(name);if(!source)return;source.updateWorldMatrix(true,true);const inv=source.matrixWorld.clone().invert(),world=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),new T.Vector3(scale,scale,scale));source.traverse(m=>{if(!m.isMesh)return;const k=m.geometry.uuid+'/'+m.material.uuid;let b=batches.get(k);if(!b){b={geom:m.geometry,material:m.material,matrices:[]};batches.set(k,b);}b.matrices.push(world.clone().multiply(inv).multiply(m.matrixWorld));});}
 function light(x,y,z,power=8,range=14){const l=new T.PointLight(0xffaa5c,power,range,2);l.position.set(x,y,z);group.add(l);lights++;}
 function flame(x,z){if(typeof document==='undefined')return;const canvas=document.createElement('canvas');canvas.width=64;canvas.height=128;const ctx=canvas.getContext('2d');if(!ctx)return;const gradient=ctx.createRadialGradient(32,91,2,32,75,54);gradient.addColorStop(0,'#fff5c8');gradient.addColorStop(.23,'#ffc35c');gradient.addColorStop(.55,'#df671bc0');gradient.addColorStop(1,'#a62d0000');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,128);const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);const material=new T.SpriteMaterial({map:tex,color:0xffbd72,transparent:true,depthWrite:false,blending:T.AdditiveBlending});ownedMaterials.push(material);const sprite=new T.Sprite(material);sprite.position.set(x,1.15,z);sprite.scale.set(.85,1.65,1);group.add(sprite);animated.push({sprite,phase:x+z});}
 function panels(x,z,w,d,h,style='factory'){
  const face=x<0?x+w/2+.13:x-w/2-.13,dir=x<0?1:-1;
  for(const dz of [-d*.27,d*.12]){box(dark,face,1.35,z+dz,.06,1.7,Math.min(2.5,d*.22));box(wood,face+dir*.04,1.4,z+dz,.04,.1,Math.min(2.45,d*.22),new T.Quaternion().setFromEuler(new T.Euler((dz<0?.16:-.13),0,0)));}
  box(steel,face,2.65,z,.16,.13,Math.min(d*.64,6));box(rust,face+dir*.55,2.58,z,1.2,.1,Math.min(d*.64,6));
  if(style==='street')for(const dz of [-d*.25,d*.22]){box(steel,face+dir*.95,1.32,z+dz,.08,2.55,.08);}
 }
 if(['blackwater-streets','silent-district'].includes(id)){
  for(const [i,[x,z,w,d,h]]of sector.layout.entries()){panels(x,z,w,d,h,'street');if(i===1||i===3){const face=x<0?x+w/2+.18:x-w/2-.18,dir=x<0?1:-1;for(const y of [3.3,6.3]){prefab('escape','modular_fire_escape_platform_middle',face+dir*.1,y,z,dir*Math.PI/2,.75);prefab('escape','modular_fire_escape_railing_middle',face+dir*.1,y+.74,z,dir*Math.PI/2,.75);}}}
  for(const [x,z]of [[-5.8,-8],[5.8,20]]){tube(rust,x,.42,z,.3,.84);box(dark,x,.88,z,.45,.08,.45);}
 }
 if(id==='underground'){
  // Close the visible tunnel horizon above the already-solid boundary; hang
  // conduits and utility cabinets on existing building shells, away from routes.
  box(materials.concrete,0,3.85,31.77,67,2.5,.35);
  for(const x of [-33.7,33.7])box(materials.concrete,x,3.85,-9,.35,2.5,82);
  for(const [x,z,w,d,h] of sector.layout){const face=x<0?x+w/2+.09:x-w/2-.09,dir=x<0?1:-1;box(steel,face,1.35,z,.12,2.4,2.8);box(dark,face+dir*.07,1.35,z,.04,1.9,2.4);for(const dz of [-.7,0,.7])box(paint,face+dir*.1,1.6,z+dz,.04,.08,.4);tube(rust,face+dir*.12,3.5,z,.09,Math.min(d*.85,8),'z');}
  for(const x of [-15,15])for(const z of [-38,-16,6,25]){box(steel,x,4.88,z,1.8,.12,.18);box(lamp,x,4.78,z,1.2,.05,.12);}
 }
 if(id==='floodline'){
  for(const [x,z,w,h,d] of sector.props){for(const y of [.37,1.05])for(const dx of [-.47,.47]){tube(rust,x+dx,y,z,.31,d*.88,'z');tube(steel,x+dx,y,z-d*.44,.34,.09,'z');tube(steel,x+dx,y,z+d*.44,.34,.09,'z');}}
  const water=mat(0x405a5c,.22,.27);water.transparent=true;water.opacity=.7;water.depthWrite=false;
  for(const x of [-5.8,5.8])for(const [z,d] of [[-30,12],[-10,13],[12,14]])box(water,x,.012,z,1.3,.018,d);
  for(const x of [-11,11]){tube(steel,x,3,-8,.24,55,'z');for(const z of [-30,-10,10])tube(rust,x,1.6,z,.3,3.2);}
 }
 if(id==='dead-station'){
  // Original recessed-window railcars with curved roof profiles, wheels and doors.
  const profile=new T.Shape();profile.moveTo(-.5,-.5);profile.lineTo(.5,-.5);profile.lineTo(.5,.28);profile.quadraticCurveTo(.5,.5,.32,.5);profile.lineTo(-.32,.5);profile.quadraticCurveTo(-.5,.5,-.5,.28);profile.closePath();
  const carGeom=new T.ExtrudeGeometry(profile,{depth:1,bevelEnabled:false,curveSegments:4});carGeom.translate(0,0,-.5);ownedGeometries.push(carGeom);const carPaint=mat(0x4d5c58,.55,.72);
  for(const [x,z,w,h,d] of sector.props){add(carGeom,carPaint,x,1.25,z,w*.92,2.2,d*.94);box(rust,x,.36,z,w*.95,.3,d*.96);
   for(const side of [-1,1]){for(const dz of [-d*.30,0,d*.30]){box(dark,x+side*w*.47,1.5,z+dz,.045,.9,d*.21);box(glass,x+side*w*.48,1.52,z+dz,.03,.7,d*.17);box(paint,x+side*w*.48,.8,z+dz,.04,.08,d*.19);}for(const dz of [-d*.3,d*.3]){tube(dark,x+side*w*.4,.26,z+dz,.27,.16,'x');tube(steel,x+side*w*.48,.26,z+dz,.1,.04,'x');}}
   for(const dz of [-d*.47,d*.47]){box(dark,x,1.23,z+dz,1.05,1.8,.05);box(glass,x,1.65,z+dz,.7,.45,.07);box(paint,x,.58,z+dz,1.5,.09,.08);}
  }
  for(const x of [-9,9])for(const z of [-32,-8,16]){box(steel,x,3.55,z,4,.14,7);for(const dz of [-3.1,3.1])box(dark,x,1.75,z+dz,.12,3.5,.12);}
  // A legible station sign is original canvas art, not a reference image.
  if(typeof document!=='undefined'){const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');if(ctx){ctx.fillStyle='#26312f';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#ad9569';ctx.lineWidth=5;ctx.strokeRect(6,6,500,116);ctx.fillStyle='#dfd1ae';ctx.textAlign='center';ctx.font='bold 50px sans-serif';ctx.fillText('DEAD STATION',256,65);ctx.font='20px sans-serif';ctx.fillText('BLACKWATER TRANSIT',256,96);const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;textures.push(tex);const signMaterial=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});ownedMaterials.push(signMaterial);const signGeometry=new T.PlaneGeometry(5.8,1.45);ownedGeometries.push(signGeometry);const sign=new T.Mesh(signGeometry,signMaterial);sign.position.set(0,4.05,-17);sign.rotation.y=Math.PI;group.add(sign);}}
 }
 if(id==='ashfall'){
  for(const [x,z] of sector.props){for(const dx of [-.45,.45]){tube(rust,x+dx,.45,z,.35,.9);box(dark,x+dx,.92,z,.55,.08,.55);}flame(x,z);}
  light(-4,1.3,-23,12,12);light(4,1.3,-3,12,12);
 }
 if(id==='signal-nine'){
  for(const [x,z] of sector.props){box(steel,x,.8,z,1.65,1.5,1.65);box(dark,x,1.58,z,1.75,.12,1.75);for(const dz of [-.5,0,.5])box(paint,x+1.0,.8,z+dz,.04,.65,.08);}
  // Visible radio-mast silhouette beyond the central lane; structure is above head height.
  for(const [x,z]of [[-12,20],[-9,20],[-12,23],[-9,23]])box(rust,x,13,z,.19,10,.19);
  for(let y=9;y<18;y+=2){box(rust,-10.5,y,20,3.1,.1,.1);box(rust,-10.5,y,23,3.1,.1,.1);box(rust,-12,y,21.5,.1,.1,3.1);box(rust,-9,y,21.5,.1,.1,3.1);}box(lamp,-10.5,18.15,21.5,.35,.3,.35);
 }
 if(id==='siege'){
  for(const [x,z,w,h,d] of sector.props){box(materials.concrete,x,.34,z,w*.9,.68,d*.9);box(materials.concrete,x,.85,z,w*.55,.34,d*.84);for(const side of [-1,1])for(const dz of [-.9,0,.9])box(warning,x+side*w*.47,.45,z+dz,.03,.12,.55);}
  for(const x of [-6,6])for(const z of [-31,-13,7,22]){box(wood,x,.28,z,1.3,.55,.7);box(paint,x,.62,z,1.2,.12,.6);}
  flame(-4,-26);light(-4,1.3,-26,10,12);
 }
 if(id==='outskirts'){
  // Original pitched roofs and timber siding replace urban facade ornament.
  const roofShape=new T.Shape();roofShape.moveTo(-.5,0);roofShape.lineTo(.5,0);roofShape.lineTo(0,.38);roofShape.closePath();const roofGeom=new T.ExtrudeGeometry(roofShape,{depth:1,bevelEnabled:false});roofGeom.translate(0,0,-.5);ownedGeometries.push(roofGeom);const roof=mat(0x3d4743,.15,.92);
  for(const [x,z,w,d,h] of sector.layout){add(roofGeom,roof,x,h,z,w,Math.max(2,h*.55),d+.35);const face=x<0?x+w/2+.08:x-w/2-.08,dir=x<0?1:-1;box(wood,face,h*.45,z,.08,h*.75,d*.8);for(const dz of [-d*.25,d*.25]){box(glass,face+dir*.06,1.6,z+dz,.04,1.15,1.35);box(paint,face+dir*.09,2.24,z+dz,.04,.09,1.5);}box(steel,face+dir*.45,2.55,z,1,.1,3.3);}
  // Sparse tree silhouettes outside playable bounds preserve routes and frame the road.
  const canopy=new T.ConeGeometry(1,1,7);ownedGeometries.push(canopy);const foliage=mat(0x35443b,0,.99);for(const side of [-1,1])for(let i=0;i<12;i++){const x=side*(36+(i%3)*2),z=-45+i*7,h=5+(i%4);tube(wood,x,h*.25,z,.16,h*.5);add(canopy,foliage,x,h*.66,z,2.1,h*.8,2.1);}
 }
 for(const m of [steel,dark,rust,wood,paint,warning])weatherSurface(m,materials.concrete,{colorDetail:true});
 for(const b of batches.values()){const mesh=new T.InstancedMesh(b.geom,b.material,b.matrices.length);b.matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);}
 return {diagnostics:{batches:batches.size,lights,animated:computedAnimated()},update(dt){time+=dt;for(const a of animated)a.sprite.scale.y=1.65*(.9+.1*Math.sin(time*9+a.phase));},dispose(){for(const g of ownedGeometries)g.dispose();for(const m of ownedMaterials)m.dispose();for(const t of textures)t.dispose();}};
 function computedAnimated(){return animated.length;}
}
