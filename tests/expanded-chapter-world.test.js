import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../vendor/three.module.js';import {createExpandedChapterWorld} from '../expanded-chapter-world.js';
test('all twelve sectors switch collision, retain state and create new maps only when visited',()=>{
 const root=new T.Group(),colliders=[],material=new T.MeshBasicMaterial(),makeExisting=name=>{const group=new T.Group();group.name=name;root.add(group);const collider={name,minX:-1,maxX:1,minZ:-1,maxZ:1,minY:0,maxY:1,disabled:false};colliders.push(collider);return {group,colliders:[collider],doors:[],shelters:[]};};
 const lab=makeExisting('lab'),containment=makeExisting('containment'),dawn=makeExisting('dawn'),created=[];
 const world=createExpandedChapterWorld(T,{root,colliders,materials:{concrete:material,floor:material},existingMaps:{lab,containment,dawn},onMapCreated:(_map,index)=>created.push(index)});
 assert.equal(world.loadedCount,3);assert.equal(world.index,0);assert.equal(containment.colliders[0].disabled,true);assert.equal(world.set(0),false);
 for(let index=1;index<12;index++){assert.equal(world.set(index),true);assert.equal(world.index,index);assert.equal(world.map.group.visible,true);assert.ok(world.map.colliders.every(c=>!c.disabled));}
 assert.deepEqual(created,[1,3,4,5,6,7,8,9,10]);assert.equal(world.loadedCount,12);assert.equal(world.current.title,'Last Light');
 world.set(3);const door=world.map.doors[0];door.open=true;door.blocker.disabled=true;world.set(4);assert.equal(door.blocker.disabled,true);world.set(3);assert.equal(door.blocker.disabled,true);assert.equal(door.open,true);
 assert.throws(()=>world.set(12),RangeError);world.dispose();material.dispose();
});
test('a failed map setup keeps the current map active and removes its temporary colliders',()=>{
 const root=new T.Group(),colliders=[],material=new T.MeshBasicMaterial(),make=()=>{const group=new T.Group(),c={disabled:false};root.add(group);colliders.push(c);return {group,colliders:[c],doors:[],shelters:[]};};const lab=make(),containment=make(),dawn=make();
 const world=createExpandedChapterWorld(T,{root,colliders,materials:{concrete:material,floor:material},existingMaps:{lab,containment,dawn},onMapCreated:()=>{throw Error('setup failed');}});const count=colliders.length;assert.throws(()=>world.set(1),/setup failed/);assert.equal(world.index,0);assert.equal(lab.group.visible,true);assert.equal(lab.colliders[0].disabled,false);assert.equal(colliders.length,count);assert.equal(world.loadedCount,3);material.dispose();
});
test('actual district assets enable all expanded sector maps and preserve shelter collision',async()=>{
 const {harness}=await import('./runtime-harness.mjs'),h=await harness(),a=h.api,d=a.get().district,world=d.enableExpanded();assert.equal(world.index,0);assert.equal(world.current.title,'Mercer Lab');
 for(let chapter=1;chapter<12;chapter++){assert.equal(world.set(chapter),true);assert.equal(d.chapterWorld.index,chapter);assert.ok(d.shelters.length>=4);assert.ok(d.doors.length>=4);const {spatialWorld}=a.get(),door=d.doors[0];assert.equal(spatialWorld.free(door.position.x,door.position.z,.3,1.78),false,'closed door chapter '+(chapter+1));}
 assert.equal(world.current.title,'Last Light');a.stop();
});
