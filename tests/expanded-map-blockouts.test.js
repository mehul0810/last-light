import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../vendor/three.module.js';
import {EXPANDED_BOUNDS,EXPANDED_SECTORS,EXPANDED_SPAWNS,createExpandedMapBlockout} from '../expanded-map-blockouts.js';
import {CollisionWorld,GridNavigation} from '../survival-sim.js';
test('nine new sector blockouts have distinct colliders and a clear connected route',()=>{
 assert.equal(EXPANDED_SECTORS.length,9);assert.equal(new Set(EXPANDED_SECTORS.map(s=>s.id)).size,9);assert.equal(new Set(EXPANDED_SECTORS.map(s=>JSON.stringify(s.layout))).size,9);
 const mat=new T.MeshBasicMaterial(),root=new T.Group();
 for(const sector of EXPANDED_SECTORS){const colliders=[],map=createExpandedMapBlockout(T,{sector,root,materials:{concrete:mat,floor:mat},colliders});assert.equal(map.group.visible,false);for(const c of colliders)c.disabled=false;const world=new CollisionWorld(EXPANDED_BOUNDS,colliders);for(const {x,z} of (sector.anchors||[{x:0,z:-36},{x:0,z:-10},{x:0,z:20}]))assert.equal(world.free(x,z,.46,2.5),true,sector.id+' approach must fit a Warden');const nav=new GridNavigation(EXPANDED_BOUNDS,(x,z)=>world.free(x,z,.46,2.5));assert.ok(nav.path({x:0,z:-36},sector.focus||{x:0,z:20}).length,sector.id+' northbound path');for(const point of (sector.spawns||EXPANDED_SPAWNS)){assert.equal(world.free(point.x,point.z,.46,2.5),true,sector.id+' Warden spawn');assert.ok(nav.path(point,{x:0,z:-36}).length,sector.id+' Warden approach');}map.dispose();}
 mat.dispose();
});
test('sector facades reuse borrowed geometry without changing collision or ownership',()=>{
 const sourceGeometry=new T.BoxGeometry(1,1,1),sourceMaterial=new T.MeshBasicMaterial(),kit=new T.Group();let disposed=false;sourceGeometry.addEventListener('dispose',()=>disposed=true);
 for(const name of ['wall_window_centered_large_02','window_centered_large_02','cornice_standard_standard_01','crown_standard_standard_01']){const mesh=new T.Mesh(sourceGeometry,sourceMaterial);mesh.name=name;kit.add(mesh);}
 const material=new T.MeshBasicMaterial(),root=new T.Group(),colliders=[],sector=EXPANDED_SECTORS.find(s=>s.id==='silent-district');const map=createExpandedMapBlockout(T,{sector,root,materials:{concrete:material,floor:material},assets:{urban:kit},colliders});
 assert.ok(map.group.children.some(o=>o.isInstancedMesh&&o.geometry===sourceGeometry));assert.ok(colliders.length>=sector.layout.length+sector.props.length);map.dispose();assert.equal(disposed,false);assert.equal(root.children.length,0);sourceGeometry.dispose();sourceMaterial.dispose();material.dispose();
});
test('each new sector keeps shelter doors solid and low hatches passable to Hounds',()=>{
 const material=new T.MeshBasicMaterial();
 for(const sector of EXPANDED_SECTORS){const root=new T.Group(),colliders=[],map=createExpandedMapBlockout(T,{sector,root,materials:{concrete:material,floor:material},colliders});for(const c of colliders)c.disabled=false;const world=new CollisionWorld(EXPANDED_BOUNDS,colliders);assert.equal(map.doors.length,4);assert.equal(map.shelters.length,4);
  for(const shelter of map.shelters){assert.equal(world.free(shelter.door.position.x,shelter.door.position.z,.3,1.78),false,sector.id+' closed door');assert.equal(world.free(shelter.hatch.x,shelter.hatch.z,.3,.8),true,sector.id+' hound hatch');assert.equal(world.free(shelter.hatch.x,shelter.hatch.z,.3,1.78),false,sector.id+' hatch blocks standing survivor');const outside={x:shelter.hatch.x-shelter.direction*.9,z:shelter.hatch.z},inside={x:shelter.hatch.x+shelter.direction*.9,z:shelter.hatch.z};assert.equal(world.routeClear(outside,inside,.3,.8),true,sector.id+' Hound hatch crossing');assert.equal(world.free(shelter.approach.x,shelter.approach.z,.3,1.78),true,sector.id+' door approach');assert.equal(world.free(shelter.entry.x,shelter.entry.z,.3,1.78),true,sector.id+' shelter entry');}
  map.dispose();
 }material.dispose();
});
test('sector dressing uses bounded lights, preserves caller materials and releases its geometry',()=>{
 const material=new T.MeshBasicMaterial(),root=new T.Group();let materialDisposed=false;material.addEventListener('dispose',()=>materialDisposed=true);
 for(const sector of EXPANDED_SECTORS){const colliders=[],map=createExpandedMapBlockout(T,{sector,root,materials:{concrete:material,floor:material},colliders});assert.ok(map.diagnostics.lights<=2,sector.id+' dressing light budget');let ownedGeometry;map.group.traverse(o=>{if(o.isInstancedMesh&&o.material!==material&&!ownedGeometry)ownedGeometry=o.geometry;});let disposed=false;ownedGeometry?.addEventListener('dispose',()=>disposed=true);map.update(.016);map.dispose();assert.equal(root.children.length,0);if(ownedGeometry)assert.equal(disposed,true,sector.id+' owned geometry released');assert.equal(materialDisposed,false);}
 material.dispose();
});
