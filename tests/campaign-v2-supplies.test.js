import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../vendor/three.module.js';import {EXPANDED_BOUNDS,EXPANDED_SECTORS,createExpandedMapBlockout} from '../expanded-map-blockouts.js';import {CollisionWorld,GridNavigation} from '../survival-sim.js';import {expandedChapterSupplies} from '../campaign-v2-supplies.js';
test('later chapters introduce the planned weapons and a finite grenade supply',()=>{
 assert.deepEqual(expandedChapterSupplies(2).map(x=>x.kind),['service-pistol','ammo','knives']);assert.ok(expandedChapterSupplies(1).some(x=>x.kind==='rifle'&&x.unlockWave===1));assert.ok(expandedChapterSupplies(4).some(x=>x.kind==='pump'));assert.ok(expandedChapterSupplies(5).some(x=>x.kind==='grenade'));assert.ok(expandedChapterSupplies(6).some(x=>x.kind==='smg'));assert.throws(()=>expandedChapterSupplies(13));assert.throws(()=>expandedChapterSupplies(2,{isFree:()=>false}));
});
test('blockout-sector supply positions are free and reachable for a survivor',()=>{
 const mat=new T.MeshBasicMaterial();for(const sector of EXPANDED_SECTORS){const colliders=[],map=createExpandedMapBlockout(T,{sector,root:new T.Group(),materials:{concrete:mat,floor:mat},colliders});for(const c of colliders)c.disabled=false;const world=new CollisionWorld(EXPANDED_BOUNDS,colliders),nav=new GridNavigation(EXPANDED_BOUNDS,(x,z)=>world.free(x,z,.3,1.78)),items=expandedChapterSupplies(sector.chapter,{isFree:(x,z,r)=>world.free(x,z,r,1.78)});assert.equal(new Set(items.map(i=>i.x+','+i.z)).size,items.length);for(const item of items)assert.ok(nav.path({x:0,z:-36},item).length,sector.id+' '+item.kind);map.dispose();}mat.dispose();
});
test('missed Story firearms can be found later without replacing required supplies',()=>{
 const missing=new Set(['service-pistol','rifle','pump','smg']),hasWeapon=id=>!missing.has(id);
 const first=expandedChapterSupplies(4,{hasWeapon});assert.deepEqual(first.map(x=>x.kind),['pump','ammo','knives','rifle']);
 missing.delete('rifle');const second=expandedChapterSupplies(5,{hasWeapon});assert.deepEqual(second.map(x=>x.kind),['grenade','ammo','service-pistol']);
 missing.delete('service-pistol');missing.delete('pump');missing.delete('smg');assert.deepEqual(expandedChapterSupplies(8,{hasWeapon}).map(x=>x.kind),['grenade','ammo','knives']);
 let free=0;const limited=expandedChapterSupplies(4,{hasWeapon:()=>false,isFree:()=>free++<3});assert.deepEqual(limited.map(x=>x.kind),['pump','ammo','knives']);
});
