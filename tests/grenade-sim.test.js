import test from 'node:test';
import assert from 'node:assert/strict';
import {createGrenade,advanceGrenade,grenadeBlast} from '../grenade-sim.js';

test('grenade falls, bounces and detonates exactly once at the end of its fuse',()=>{
 const grenade=createGrenade({position:{x:0,y:1.6,z:0},velocity:{x:4,y:2,z:0},fuse:2});
 assert.equal(advanceGrenade(grenade,1),null);assert.ok(grenade.position.y>=.12);assert.ok(grenade.position.x>0);
 const blast=advanceGrenade(grenade,1);assert.ok(blast);assert.equal(grenade.detonated,true);assert.equal(advanceGrenade(grenade,5),null);
});
test('short simulation steps detect cover and a closed wall blocks blast damage',()=>{
 const grenade=createGrenade({position:{x:0,y:1,z:0},velocity:{x:20,y:0,z:0},fuse:1});let checks=0;
 const wall=(a,b)=>{checks++;if(a.x<1&&b.x>=1)return {point:{x:1,y:b.y,z:b.z},normal:{x:-1,y:0,z:0}};return null;};
 advanceGrenade(grenade,.5,wall);assert.ok(checks>1);assert.ok(grenade.position.x<1);
 const targets=[{id:'near',position:{x:.5,y:0,z:0}},{id:'covered',position:{x:2,y:0,z:0}},{id:'far',position:{x:8,y:0,z:0}}];
 const hits=grenadeBlast({x:0,y:0,z:0},targets,{clearLine:(_a,_b,t)=>t.id!=='covered'});assert.equal(hits.length,1);assert.equal(hits[0].target.id,'near');assert.ok(hits[0].damage>0&&hits[0].damage<100);
});
test('invalid launches and explosions fail closed',()=>{
 assert.throws(()=>createGrenade({position:{x:0,y:NaN,z:0},velocity:{x:0,y:0,z:0}}));
 assert.throws(()=>grenadeBlast({x:0,y:0,z:0},[],{radius:0}));
});
test('original grenade geometry is bounded for a real-time scene',async()=>{
 const T=await import('../vendor/three.module.js');const {createGrenadeModel}=await import('../grenade-model.js');const model=createGrenadeModel(T);let triangles=0;model.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});assert.ok(triangles>0&&triangles<1500);const size=new T.Box3().setFromObject(model).getSize(new T.Vector3());assert.ok(size.y>.25&&size.y<.5&&size.x<.25);
});
test('fuse and trajectory agree across different frame rates',()=>{
 const options={position:{x:0,y:1.6,z:0},velocity:{x:3,y:3,z:1},fuse:1.5},a=createGrenade(options),b=createGrenade(options);const hitA=advanceGrenade(a,1.5);let hitB=null;for(let i=0;i<90;i++)hitB=advanceGrenade(b,1/60)||hitB;for(const key of ['x','y','z'])assert.ok(Math.abs(hitA[key]-hitB[key])<1e-6);
});
