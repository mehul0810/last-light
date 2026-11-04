// Renderable navigation blockouts for the nine new expanded-campaign sectors.
// They are intentionally not wired into the shipping game: dressing, reference
// review, shelters, pickups, transitions and playtesting are still required.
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
].map(s=>Object.freeze({...s,layout:Object.freeze(s.layout.map(Object.freeze)),props:Object.freeze(s.props.map(Object.freeze))})));
export const EXPANDED_BOUNDS=Object.freeze({minX:-33.5,maxX:33.5,minZ:-50.5,maxZ:31.5});
export function createExpandedMapBlockout(T,{sector,root,materials,colliders}){
 if(!EXPANDED_SECTORS.includes(sector))throw new RangeError('Unknown sector');
 const group=new T.Group(),geometry=new T.BoxGeometry(1,1,1),matrices=[];group.name='Unfinished blockout / '+sector.landmark;
 for(const [x,z,w,d,h] of sector.layout)matrices.push({x,z,w,d,h,kind:'structure'});
 for(const [x,z,w,h,d] of sector.props)matrices.push({x,z,w,d,h,kind:'cover'});
 const mesh=new T.InstancedMesh(geometry,materials.concrete,matrices.length),own=[];
 matrices.forEach((v,i)=>{const matrix=new T.Matrix4().compose(new T.Vector3(v.x,v.h/2,v.z),new T.Quaternion(),new T.Vector3(v.w,v.h,v.d));mesh.setMatrixAt(i,matrix);const c={minX:v.x-v.w/2,maxX:v.x+v.w/2,minZ:v.z-v.d/2,maxZ:v.z+v.d/2,minY:0,maxY:v.h,name:sector.id+' '+v.kind,disabled:true};colliders.push(c);own.push(c);});
 mesh.instanceMatrix.needsUpdate=true;mesh.receiveShadow=true;mesh.castShadow=true;mesh.computeBoundingSphere();group.add(mesh);
 const floor=new T.Mesh(new T.BoxGeometry(67,.1,82),materials.floor);floor.position.set(0,-.08,-9);floor.receiveShadow=true;group.add(floor);
 // Start dressing the underground blockout as a roofed service corridor.
 // The high ceiling and pipe runs are visual; player and enemy routes remain unchanged.
 const ownedGeometries=[],ownedMaterials=[];
 if(sector.id==='underground'){
  const steel=new T.MeshStandardMaterial({color:0x39423f,metalness:.55,roughness:.78}),warning=new T.MeshStandardMaterial({color:0x9b8050,emissive:0x765021,emissiveIntensity:.28,roughness:.9});ownedMaterials.push(steel,warning);
  const roofGeom=new T.BoxGeometry(67,.4,82),roof=new T.Mesh(roofGeom,materials.concrete);roof.position.set(0,5.2,-9);roof.receiveShadow=true;group.add(roof);ownedGeometries.push(roofGeom);
  const pipeGeom=new T.CylinderGeometry(.12,.12,77,8),pipes=new T.InstancedMesh(pipeGeom,steel,4);ownedGeometries.push(pipeGeom);
  [-9,-7,7,9].forEach((x,i)=>pipes.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(x,4.75,-9),new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0)),new T.Vector3(1,1,1))));pipes.instanceMatrix.needsUpdate=true;pipes.computeBoundingSphere();group.add(pipes);
  const beamGeom=new T.BoxGeometry(1,1,1),beams=new T.InstancedMesh(beamGeom,steel,9);ownedGeometries.push(beamGeom);
  for(let i=0;i<9;i++)beams.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(0,4.9,-41+i*8),new T.Quaternion(),new T.Vector3(28,.16,.22)));beams.instanceMatrix.needsUpdate=true;beams.computeBoundingSphere();group.add(beams);
  const lampGeom=new T.BoxGeometry(.9,.06,.24),lamps=new T.InstancedMesh(lampGeom,warning,7);ownedGeometries.push(lampGeom);
  for(let i=0;i<7;i++)lamps.setMatrixAt(i,new T.Matrix4().makeTranslation(0,4.86,-38+i*9));lamps.instanceMatrix.needsUpdate=true;lamps.computeBoundingSphere();group.add(lamps);
 }
 group.visible=false;root.add(group);
 return {group,colliders:own,doors:[],shelters:[],update(){},dispose(){root.remove(group);geometry.dispose();floor.geometry.dispose();for(const g of ownedGeometries)g.dispose();for(const m of ownedMaterials)m.dispose();}};
}
