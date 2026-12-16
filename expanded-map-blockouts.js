import {createDeadStationArt} from './dead-station-art.js';
import {ROUTE_LAYOUTS} from './chapter-route-layouts.js';
import {createRouteLandmarks} from './route-landmarks.js';
import {createSignalCompound} from './signal-nine-visuals.js';
import {createArchitectureDetail} from './architectural-detail.js';
import {weatherSurface} from './world-surfaces.js';
import {createSectorDressing} from './sector-dressing.js';
// Playable navigation layouts and initial visual dressing for nine expanded sectors.
// Their visual finish and normal-speed playtesting remain in progress.
export const EXPANDED_SECTORS=Object.freeze([
 {chapter:2,id:'blackwater-streets',landmark:'collapsed avenue',layout:[[ -15,-33,14,11,8],[15,-27,14,15,7],[-15,-5,12,17,9],[15,4,15,14,6],[-17,23,13,10,6],[17,24,13,10,8]],props:[[ -4,-15,2,1.3,3],[4,9,2,1.3,3]]},
 {chapter:4,id:'silent-district',landmark:'residential courtyard',layout:[[-17,-34,14,12,6],[16,-35,13,11,6],[-19,-6,12,19,6],[18,0,13,14,7],[-15,23,14,9,6],[16,23,12,9,6]],props:[[-4,0,2,1.2,4],[4,-20,2,1.2,4]]},
 {chapter:5,id:'underground',landmark:'service tunnel',layout:[[-19,-32,11,13,5],[18,-30,12,10,5],[-20,-6,10,15,5],[19,2,11,15,5],[-16,23,15,10,5],[16,22,15,10,5]],props:[[-4,-24,1.4,4,1.4],[4,-12,1.4,4,1.4],[-4,0,1.4,4,1.4],[4,12,1.4,4,1.4]]},
 {chapter:6,id:'floodline',landmark:'pumping works',layout:[[-17,-32,12,13,6],[17,-34,12,12,7],[-19,-4,10,16,5],[19,-3,10,14,5],[-15,23,14,9,6],[15,23,14,9,6]],props:[[ -4,-16,2,1.5,5],[4,8,2,1.5,5]]},
 {chapter:7,id:'dead-station',landmark:'abandoned rail platforms',layout:[[-19,-31,11,17,5],[19,-31,11,17,5],[-19,-3,10,16,5],[19,-3,10,16,5],[-15,22,15,10,7],[15,22,15,10,7]],props:[[-4,-18,2,1.4,6],[4,1,2,1.4,6],[-4,17,2,1.4,5]]},
 {chapter:8,id:'ashfall',landmark:'burned industrial foundry',layout:[[-15,-34,14,13,10],[15,-34,14,13,8],[-18,-3,12,17,9],[18,-3,12,17,9],[-16,22,14,11,7],[16,22,14,11,10]],props:[[-4,-23,2,2,2],[4,-3,2,2,2],[-4,15,2,2,2]]},
 {chapter:9,id:'outskirts',landmark:'rural evacuation road',layout:[[-20,-31,10,10,5],[19,-28,11,10,5],[-19,-5,10,11,5],[19,1,11,10,5],[-18,23,12,9,5],[18,23,12,9,5]],props:[[-4,-9,2,1.4,4],[4,11,2,1.4,4]]},
 {chapter:10,id:'signal-nine',landmark:'transmitter compound',layout:[[-17,-31,12,12,6],[17,-31,12,12,6],[-19,-5,10,15,7],[19,-5,10,15,7],[-15,21,14,10,8],[15,21,14,10,8]],props:[[-4,-21,2,2,2],[4,-8,2,2,2],[-4,8,2,2,2],[4,20,2,2,2]]},
 {chapter:11,id:'siege',landmark:'defensive line',layout:[[-17,-34,12,12,7],[17,-34,12,12,7],[-18,-3,12,15,7],[18,-3,12,15,7],[-15,23,13,9,6],[15,23,13,9,6]],props:[[-4,-26,2,1.3,3],[4,-18,2,1.3,3],[-4,-7,2,1.3,3],[4,5,2,1.3,3],[-4,17,2,1.3,3]]}
].map(s=>({...s,...ROUTE_LAYOUTS[s.id]})).map(s=>Object.freeze({...s,layout:Object.freeze(s.layout.map(Object.freeze)),props:Object.freeze(s.props.map(Object.freeze))})));
export const EXPANDED_SPAWNS=Object.freeze([[0,-40],[0,25],[-6,-34],[6,-25],[-6,-1],[6,18],[-31,-5],[31,-5]].map(([x,z])=>Object.freeze({x,z})));
export const EXPANDED_BOUNDS=Object.freeze({minX:-33.5,maxX:33.5,minZ:-50.5,maxZ:31.5});
export function createExpandedMapBlockout(T,{sector,root,materials,colliders,assets={},abandonedCar=null}){
 if(!EXPANDED_SECTORS.includes(sector))throw new RangeError('Unknown sector');
 const group=new T.Group(),geometry=new T.BoxGeometry(1,1,1),matrices=[],ownedGeometries=[],ownedMaterials=[];group.name=(sector.topology?'Authored routes / ':'Unfinished blockout / ')+sector.landmark;
 const useCars=!!abandonedCar&&['blackwater-streets','silent-district','outskirts'].includes(sector.id);
 for(const [x,z,w,d,h] of sector.layout)matrices.push({x,z,w,d,h,kind:'structure'});
 for(const [x,z,w,d,h] of sector.defenses||[])matrices.push({x,z,w,d,h,kind:'defense'});
 for(const [x,z,w,h,d] of sector.props)matrices.push({x,z,w,d:useCars?Math.max(d,3.8):d,h:sector.id==='dead-station'?2.4:h,kind:'cover'});
 const themedCover=['floodline','dead-station','ashfall','signal-nine','siege'].includes(sector.id),visual=matrices.filter(v=>v.kind!=='cover'||(!useCars&&!themedCover)),mesh=new T.InstancedMesh(geometry,materials.concrete,visual.length),own=[];
 visual.forEach((v,i)=>mesh.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(v.x,v.h/2,v.z),new T.Quaternion(),new T.Vector3(v.w,v.h,v.d))));
 matrices.forEach(v=>{const c={minX:v.x-v.w/2,maxX:v.x+v.w/2,minZ:v.z-v.d/2,maxZ:v.z+v.d/2,minY:0,maxY:v.h,name:sector.id+' '+v.kind,disabled:true};colliders.push(c);own.push(c);});
 if(useCars){const batches=new Map();for(const v of matrices.filter(v=>v.kind==='cover')){const world=new T.Matrix4().compose(new T.Vector3(v.x,0,v.z),new T.Quaternion(),new T.Vector3(1,1,1));for(const part of abandonedCar.parts){const key=part.geometry.uuid+'/'+part.material.uuid;let b=batches.get(key);if(!b){b={geometry:part.geometry,material:part.material,matrices:[]};batches.set(key,b);}b.matrices.push(world.clone().multiply(part.matrix));}}for(const b of batches.values()){const vehicle=new T.InstancedMesh(b.geometry,b.material,b.matrices.length);b.matrices.forEach((m,i)=>vehicle.setMatrixAt(i,m));vehicle.instanceMatrix.needsUpdate=true;vehicle.castShadow=true;vehicle.receiveShadow=true;vehicle.computeBoundingSphere();group.add(vehicle);}}
 mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;mesh.castShadow=true;mesh.computeBoundingSphere();group.add(mesh);
 const floor=new T.Mesh(new T.BoxGeometry(67,.1,82),materials.floor);floor.position.set(0,-.08,-9);floor.receiveShadow=true;group.add(floor);
 // Four independent shelters retain the current door and low-hatch contracts.
 const doors=[],shelters=[],walls=[],doorGeometry=new T.BoxGeometry(.16,2.65,2.95),doorMaterial=new T.MeshStandardMaterial({color:0x5e6259,metalness:.5,roughness:.76});ownedGeometries.push(doorGeometry);ownedMaterials.push(doorMaterial);
 function shelterBox(x,y,z,w,h,d,name){walls.push(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(w,h,d)));const c={minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,minY:y-h/2,maxY:y+h/2,name,mapIndex:sector.chapter-1,disabled:true};colliders.push(c);own.push(c);}
 for(const [x,z,side] of [[-29,-20,1],[29,-20,-1],[-29,10,1],[29,sector.id==='underground'?12:10,-1]]){
  const name=sector.id+' shelter '+(doors.length+1),face=x+side*4,inner=x-side*4,start=z-4,dir=-side;
  shelterBox(x,1.5,z-4,8,3,.25,name+' side');shelterBox(x,1.5,z+4,8,3,.25,name+' side');shelterBox(inner,1.5,z,.25,3,8,name+' back');
  shelterBox(face,1.5,start+.725,.28,3,1.45,name+' jamb');shelterBox(face,1.5,start+4.685,.28,3,.27,name+' jamb');shelterBox(face,1.5,start+7.86,.28,3,.28,name+' jamb');shelterBox(face,1.5,start+6.79,.28,3,2.14,name+' wall');shelterBox(face,2.08,start+5.27,.28,1.84,.9,name+' hatch lintel');
  walls.push(new T.Matrix4().compose(new T.Vector3(x,3.1,z),new T.Quaternion(),new T.Vector3(8.25,.2,8.25)));
  const hinge=new T.Group();hinge.position.set(face,0,start+1.5);group.add(hinge);const leaf=new T.Mesh(doorGeometry,doorMaterial);leaf.position.set(0,1.325,1.475);leaf.castShadow=true;hinge.add(leaf);
  const blocker={minX:face-.16,maxX:face+.16,minZ:start+1.5,maxZ:start+4.45,minY:0,maxY:2.65,name:name+' door',door:true,mapIndex:sector.chapter-1,disabled:true};colliders.push(blocker);own.push(blocker);
  const door={name,hinge,leaf,blocker,open:false,angle:0,target:0,direction:side===1?-1:1,position:{x:face,z:start+3},integrity:3.8,mapIndex:sector.chapter-1};doors.push(door);
  shelters.push({name,door,capacity:4,direction:dir,hatch:{x:face,z:start+5.27},minX:Math.min(inner,face)+.25,maxX:Math.max(inner,face)-.25,minZ:start+.25,maxZ:start+7.75,approach:{x:face-dir*1.2,y:0,z:start+3},entry:{x:face+dir*1.15,y:0,z:start+3},hide:{x:face+dir*3,y:0,z:start+5.8}});
 }
 const shelterMesh=new T.InstancedMesh(geometry,materials.concrete,walls.length);walls.forEach((matrix,i)=>shelterMesh.setMatrixAt(i,matrix));shelterMesh.instanceMatrix.needsUpdate=true;shelterMesh.receiveShadow=true;shelterMesh.castShadow=true;shelterMesh.computeBoundingSphere();group.add(shelterMesh);
 // Reuse the project's licensed modular facade geometry when the caller has
 // loaded it. All instances share source geometry/materials; collision stays
 // on the simple authored shells and remains independent of decoration.
 const prefabs=new Map(),kitName=['blackwater-streets','silent-district','outskirts'].includes(sector.id)?'urban':'factory',kit=['underground','outskirts'].includes(sector.id)?null:assets[kitName];
 if(kit){
  const pair=kitName==='urban'?'centered_large_02':'centered_large_01',cornice=kitName==='urban'?'cornice_standard_standard_01':'cornice01_standard_standard_01';
  function prefab(name,x,y,z,yaw){const source=kit.getObjectByName(name);if(!source)throw new Error('Missing facade '+kitName+'/'+name);source.updateWorldMatrix(true,true);const inverse=source.matrixWorld.clone().invert(),world=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),new T.Vector3(1,1,1));source.traverse(node=>{if(!node.isMesh)return;const key=node.geometry.uuid+'/'+node.material.uuid;let bucket=prefabs.get(key);if(!bucket){bucket={geometry:node.geometry,material:node.material,matrices:[]};prefabs.set(key,bucket);}bucket.matrices.push(world.clone().multiply(inverse).multiply(node.matrixWorld));});}
  for(const [x,z,w,d,h] of sector.layout){const x0=x-w/2,z0=z-d/2,x1=x+w/2,z1=z+d/2,sides=[{n:Math.floor(w/3),yaw:Math.PI,point:i=>[x0+i*3,z0-.06]},{n:Math.floor(w/3),yaw:0,point:i=>[x0+(i+1)*3,z1+.06]},{n:Math.floor(d/3),yaw:Math.PI/2,point:i=>[x1+.06,z0+i*3]},{n:Math.floor(d/3),yaw:-Math.PI/2,point:i=>[x0-.06,z0+(i+1)*3]}];for(const side of sides)for(let i=0;i<side.n;i++){const [px,pz]=side.point(i);for(let y=0;y<h;y+=3){prefab('wall_window_'+pair,px,y,pz,side.yaw);prefab('window_'+pair,px,y,pz,side.yaw);if(y)prefab(cornice,px,y,pz,side.yaw);}prefab('crown_standard_standard_01',px,h,pz,side.yaw);}}
  for(const bucket of prefabs.values()){const facade=new T.InstancedMesh(bucket.geometry,bucket.material,bucket.matrices.length);bucket.matrices.forEach((matrix,i)=>facade.setMatrixAt(i,matrix));facade.instanceMatrix.needsUpdate=true;facade.receiveShadow=true;facade.castShadow=true;facade.computeBoundingSphere();group.add(facade);}
 }
 // Start dressing the underground blockout as a roofed service corridor.
 // The high ceiling and pipe runs are visual; player and enemy routes remain unchanged.
 // Outer retaining walls sit beyond navigation bounds, giving the city edge a visible physical limit.
 const edgeGeom=new T.BoxGeometry(1,1,1),edges=new T.InstancedMesh(edgeGeom,materials.concrete,3);ownedGeometries.push(edgeGeom);for(const [i,[x,y,z,w,h,d]]of [[-33.7,1.3,-9,.4,2.6,82],[33.7,1.3,-9,.4,2.6,82],[0,1.3,31.75,67,2.6,.4]].entries())edges.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(w,h,d)));edges.instanceMatrix.needsUpdate=true;edges.computeBoundingSphere();edges.receiveShadow=true;group.add(edges);
 // Small rubble is instanced outside the principal route and adds no new solid cover.
 const rubbleGeom=new T.DodecahedronGeometry(1,0),rubble=new T.InstancedMesh(rubbleGeom,materials.concrete,96);ownedGeometries.push(rubbleGeom);
 for(let i=0;i<96;i++){const side=i%2?1:-1,x=side*(6.4+(i*37%31)/10),z=-45+(i*19%70),size=.045+(i*7%9)*.012;rubble.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(x,size*.5,z),new T.Quaternion().setFromEuler(new T.Euler(0,i*.7,0)),new T.Vector3(size*1.5,size,size*2)));}rubble.instanceMatrix.needsUpdate=true;rubble.computeBoundingSphere();rubble.receiveShadow=true;group.add(rubble);
 // Boarding over selected windows breaks the repeating facade silhouette.
 if(kit){const boardGeom=new T.BoxGeometry(1,1,1),boardMat=new T.MeshStandardMaterial({color:0x534b3c,roughness:.98}),boards=[];ownedGeometries.push(boardGeom);ownedMaterials.push(boardMat);for(let i=0;i<sector.layout.length;i++){const [x,z,w,d]=sector.layout[i],face=x<0?x+w/2+.1:x-w/2-.1;for(const dz of [-2,1])boards.push(new T.Matrix4().compose(new T.Vector3(face,1.5,z+dz),new T.Quaternion().setFromEuler(new T.Euler((i%2?1:-1)*.18,0,0)),new T.Vector3(.08,.14,2.1)));}const batch=new T.InstancedMesh(boardGeom,boardMat,boards.length);boards.forEach((m,i)=>batch.setMatrixAt(i,m));batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();batch.castShadow=true;group.add(batch);}
 // Low, non-solid lane details and overhead landmarks distinguish sector
 // blockouts while leaving navigation and collision authored separately.
 if(!sector.topology&&sector.id!=='underground'){
  const geom=new T.BoxGeometry(1,1,1),steel=new T.MeshStandardMaterial({color:0x424b48,metalness:.45,roughness:.82}),paint=new T.MeshStandardMaterial({color:0x9a967e,roughness:1});ownedGeometries.push(geom);ownedMaterials.push(steel,paint);
  const details=[],markings=[],add=(list,x,y,z,w,h,d)=>list.push(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(w,h,d))),solid=(x,z,w,d,h)=>{const c={minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,minY:0,maxY:h,name:sector.id+' fixture',disabled:true};colliders.push(c);own.push(c);};
  for(const x of [-7.5,7.5]){add(details,x,.025,-9,1.6,.05,78);for(const z of [-32,-10,12,25]){add(details,x,3,z,.12,6,.12);solid(x,z,.12,.12,6);add(details,x+(x<0?1:-1)*.45,5.9,z,.9,.12,.12);}}
  for(let z=-42;z<25;z+=7)add(markings,0,.004,z,.12,.015,2);
  if(sector.id==='dead-station'){for(const x of [-2.8,2.8])add(details,x,.04,-9,.12,.08,78);for(let z=-43;z<25;z+=2)add(details,0,.025,z,6,.04,.18);for(const x of [-9,9])for(const z of [-32,-8,16]){add(details,x,4,z,.2,8,.2);solid(x,z,.2,.2,8);add(details,x,8,z,4,.16,7);}}
  if(sector.id==='signal-nine'||sector.id==='siege'){for(const x of [19,22])for(const z of [19,22]){add(details,x,7,z,.25,14,.25);solid(x,z,.25,.25,14);}for(let y=3;y<=13;y+=2){add(details,20.5,y,19,3.2,.1,.1);add(details,20.5,y,22,3.2,.1,.1);add(details,19,y,20.5,.1,.1,3.2);add(details,22,y,20.5,.1,.1,3.2);}}
  if(sector.id==='ashfall'){for(const [x,z]of [[-19,-32],[19,-3],[-19,20]]){add(details,x,12,z,1.6,8,1.6);add(details,x,16,z,2,.3,2);}}
  if(sector.id==='floodline'){for(const x of [-11,11])for(const z of [-28,-6,16]){add(details,x,2.4,z,3,.2,3);for(const dx of [-1.3,1.3]){add(details,x+dx,1.2,z,.12,2.4,.12);solid(x+dx,z,.12,.12,2.4);}}}
  for(const [list,material]of [[details,steel],[markings,paint]]){const batch=new T.InstancedMesh(geom,material,list.length);list.forEach((matrix,i)=>batch.setMatrixAt(i,matrix));batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();batch.receiveShadow=true;group.add(batch);}
 }
 if(sector.id==='underground'){
  const steel=new T.MeshStandardMaterial({color:0x39423f,metalness:.55,roughness:.78}),warning=new T.MeshStandardMaterial({color:0x9b8050,emissive:0x765021,emissiveIntensity:.28,roughness:.9});ownedMaterials.push(steel,warning);
  const roofGeom=new T.BoxGeometry(67,.4,82),roof=new T.Mesh(roofGeom,materials.concrete);roof.position.set(0,5.2,-9);roof.receiveShadow=true;group.add(roof);ownedGeometries.push(roofGeom);
  for(const [x,z] of [[-17,-26],[17,6]]){const light=new T.PointLight(0xe3b476,8,20,2);light.position.set(x,4.5,z);group.add(light);}
 }
 for(const m of ownedMaterials)weatherSurface(m,materials.concrete,{colorDetail:!m.emissive?.getHex()});
 // Floodline's pools are visible obstacles, not decorative paint. Use the
 // same four perimeters for standing collision, rail rows and water extent.
 if(sector.basins?.length){
  const water=new T.MeshStandardMaterial({color:0x293e36,roughness:.24,metalness:0});
  const rails=new T.MeshStandardMaterial({color:0x82928a,roughness:.57,metalness:.28});
  weatherSurface(rails,materials.concrete);
  ownedMaterials.push(water,rails);
  const surface=[],concreteEdges=[],steelEdges=[];
  const add=(list,x,y,z,w,h,d)=>list.push(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(w,h,d)));
  for(const [x,z,w,d] of sector.basins){
   const c={minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,minY:0,maxY:1.34,
    name:'Floodline fenced settling basin',mapIndex:sector.chapter-1,disabled:true,skyOpen:true};
   colliders.push(c);own.push(c);
   add(surface,x,-.009,z,w,.02,d);
   for(const [ex,ez,ew,ed] of [[x-w/2,z,.16,d],[x+w/2,z,.16,d],[x,z-d/2,w,.16],[x,z+d/2,w,.16]]){
    add(concreteEdges,ex,.16,ez,ew,.30,ed);
    for(const y of [.81,1.31])add(steelEdges,ex,y,ez,ew,.055,ed);
    const alongX=ew>ed,length=alongX?ew:ed,count=Math.max(2,Math.ceil(length/3));
    for(let i=0;i<=count;i++){const a=(i/count-.5)*length;add(steelEdges,ex+(alongX?a:0),.76,ez+(alongX?0:a),.10,1.18,.10);}
   }
  }
  for(const [list,mat,name] of [[surface,water,'Floodline shallow water'],[concreteEdges,materials.concrete,'Floodline retaining edges'],[steelEdges,rails,'Floodline service rails']]){
   const batch=new T.InstancedMesh(geometry,mat,list.length);
   batch.name=name;list.forEach((m,i)=>batch.setMatrixAt(i,m));batch.instanceMatrix.needsUpdate=true;
   batch.computeBoundingSphere();batch.receiveShadow=true;batch.castShadow=mat!==water;group.add(batch);
  }
 }
 const stationArt=sector.id==='dead-station'?createDeadStationArt(T,{group,sector,materials,metal:assets.stationMetal}):null;
 const routeArt=sector.topology&&!stationArt?createRouteLandmarks(T,{group,sector}):null;
 const architecture=createArchitectureDetail(T,{group,buildings:(sector.architectureLayout||sector.layout).map(([x,z,w,d,h])=>({x,z,w,d,h})),concrete:materials.concrete,theme:sector.id});
 const dressing=createSectorDressing(T,{sector,group,assets,materials});const signalArt=sector.id==='signal-nine'?createSignalCompound(T,{group,sector}):null;if(signalArt){dressing.diagnostics.signal=signalArt.diagnostics;dressing.diagnostics.lights+=signalArt.diagnostics.lights;}if(stationArt)dressing.diagnostics.station=stationArt.diagnostics;dressing.diagnostics.architecture=architecture.diagnostics;group.visible=false;root.add(group);
 return {group,colliders:own,doors,shelters,diagnostics:dressing.diagnostics,update(dt){dressing.update(dt);},dispose(){root.remove(group);routeArt?.dispose();stationArt?.dispose();signalArt?.dispose();architecture.dispose();dressing.dispose();group.traverse(o=>{if(o.isInstancedMesh)o.dispose();});geometry.dispose();floor.geometry.dispose();for(const g of ownedGeometries)g.dispose();for(const m of ownedMaterials)m.dispose();}};
}
