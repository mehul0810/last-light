import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {createArchitectureDetail} from '../architectural-detail.js';
import {EXPANDED_SECTORS,createExpandedMapBlockout} from '../expanded-map-blockouts.js';

test('architectural dressing stays bounded, sector-owned and releases only its resources',()=>{
 const borrowedTexture=new T.Texture(),concrete=new T.MeshStandardMaterial({map:borrowedTexture});let borrowedDisposed=false;
 borrowedTexture.addEventListener('dispose',()=>borrowedDisposed=true);concrete.addEventListener('dispose',()=>borrowedDisposed=true);
 for(const sector of EXPANDED_SECTORS){
  const group=new T.Group(),buildings=Object.freeze((sector.architectureLayout||sector.layout).map(([x,z,w,d,h])=>Object.freeze({x,z,w,d,h}))),before=JSON.stringify(buildings);
  const layer=createArchitectureDetail(T,{group,buildings,concrete,theme:sector.id});
  assert.equal(JSON.stringify(buildings),before);assert.equal(layer.root.parent,group);
  assert.ok(layer.diagnostics.batches<=11,sector.id+' draw-call bound');assert.ok(layer.diagnostics.triangles<7000,sector.id+' geometry bound');
  assert.equal(layer.diagnostics.buildings,(sector.architectureLayout||sector.layout).length);assert.equal(layer.diagnostics.roofPlant,sector.id==='underground'||sector.id==='outskirts'?0:(sector.architectureLayout||sector.layout).length);
  for(const mesh of layer.root.children){assert.ok(mesh.isInstancedMesh);for(const number of mesh.instanceMatrix.array)assert.ok(Number.isFinite(number));assert.ok(mesh.boundingSphere.radius<100);}
  group.visible=false;let visible=0;group.traverseVisible(o=>{if(o.isMesh)visible++;});assert.equal(visible,0);
  let disposed=false;layer.root.children[0].geometry.addEventListener('dispose',()=>disposed=true);layer.dispose();layer.dispose();
  assert.equal(group.children.length,0);assert.equal(disposed,true);assert.equal(borrowedDisposed,false);
 }
 concrete.dispose();borrowedTexture.dispose();
});

test('every expanded sector includes architecture without changing its collider contract',()=>{
 const material=new T.MeshStandardMaterial();
 for(const sector of EXPANDED_SECTORS){
  const root=new T.Group(),colliders=[],map=createExpandedMapBlockout(T,{sector,root,materials:{concrete:material,floor:material},colliders});
  assert.equal(map.diagnostics.architecture.buildings,(sector.architectureLayout||sector.layout).length);
  assert.equal(map.group.getObjectByName('Architectural services and weathering').parent,map.group);
  assert.ok(colliders.every(c=>!c.name.startsWith('Architecture')),'visual additions are not gameplay solids');
  assert.equal(map.doors.length,4);assert.equal(map.shelters.length,4);map.dispose();
 }
 material.dispose();
});
