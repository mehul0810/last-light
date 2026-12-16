import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {createDeadStationArt,stationSpill} from '../dead-station-art.js';
import {ROUTE_LAYOUTS} from '../chapter-route-layouts.js';
import {harness} from './runtime-harness.mjs';

test('the baked station cues distinguish the center crossing from cool platforms and unlit track',()=>{
 const unlit=stationSpill(10,-17),warm=stationSpill(0,-8),cool=stationSpill(20,-8);
 assert.ok(warm[0]>warm[2]*2);
 assert.ok(cool[2]>cool[0]*2);
 assert.ok(unlit[2]<cool[2]/2);
});

test('the production railcar silhouettes and lighting stay bounded by the visual budget',()=>{
 const group=new T.Group(),concrete=new T.MeshStandardMaterial();
 const station=createDeadStationArt(T,{group,sector:ROUTE_LAYOUTS['dead-station'],materials:{concrete}});
 const scene=group.children[0],shells=scene.getObjectByName('Rolled car shells');
 assert.equal(shells.count,4);
 assert.equal(station.diagnostics.surfaces,6);
 assert.equal(station.diagnostics.worldLights,0);
 assert.ok(station.diagnostics.batches<=20);
 assert.equal(scene.children.filter(x=>x.castShadow).length,1);
 const matrix=new T.Matrix4();shells.geometry.computeBoundingBox();
 for(const [i,[x,z,w,h,d]] of ROUTE_LAYOUTS['dead-station'].props.entries()){
  shells.getMatrixAt(i,matrix);
  const bounds=shells.geometry.boundingBox.clone().applyMatrix4(matrix);
  assert.ok(bounds.min.x>x-w/2&&bounds.max.x<x+w/2&&bounds.min.z>z-d/2&&bounds.max.z<z+d/2);
  assert.ok(bounds.min.y>=0&&bounds.max.y<=h);
 }
 const deck=scene.getObjectByName('Concrete platform'),atlas=deck.material.lightMap;
 assert.equal(atlas.channel,1);
 assert.equal(atlas.image.data.byteLength,65536);
 const uv=deck.geometry.attributes.uv1.array;
 assert.ok(uv.every(s=>s>=0&&s<=1));
 station.dispose();assert.equal(group.children.length,0);concrete.dispose();
});

test('the station headlamp and shambler presentation do not carry into other chapters',async()=>{
 const {api}=await harness();
 try {
  api.startExpanded();
  const g=api.get(),lamp=g.camera.getObjectByName('Dead Station headlamp');
  assert.equal(lamp.visible,false);
  g.settings.quality='medium';
  assert.equal(api.stageChapterEnvironment(6,true),true);
  assert.equal(lamp.visible,false);
  assert.ok(api.spawn({x:0,z:-31},'drifter').stationDrifter);
  assert.equal(api.spawn({x:0,z:-31},'runner').stationDrifter,false);
  g.settings.quality='high';
  api.stageChapterEnvironment(6);
  assert.equal(lamp.visible,true);
  assert.equal(lamp.shadow.mapSize.x,512);
  api.stageChapterEnvironment(7);
  assert.equal(lamp.visible,false);
  assert.equal(api.spawn({x:0,z:-31},'drifter').stationDrifter,false);
 }finally{api.stop();}
});
