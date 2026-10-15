import test from 'node:test';
import assert from 'node:assert/strict';
import {chooseRunSeed,createRunPlan,RunDirector,ROUND_PRESSURES} from '../run-director.js';
test('run codes repeat civilian/supply placement and choose bounded entrance variants',()=>{
 for(const seed of [0,1,2,3,0xdeadbeef]){const plan=createRunPlan(seed);assert.deepEqual(plan,createRunPlan(chooseRunSeed('?seed='+plan.code)));assert.equal(plan.civilians.length,14);assert.equal(plan.supplies.length,5);assert.deepEqual(plan.civilians[0],{x:-2,z:-44,fallback:{x:-2,z:-44}});for(const p of plan.civilians){assert.ok(Math.abs(p.x-p.fallback.x)<=.55);assert.ok(Math.abs(p.z-p.fallback.z)<=.55);}}
 assert.notDeepEqual(createRunPlan(1).civilians,createRunPlan(2).civilians);assert.notDeepEqual(createRunPlan(1).supplies,createRunPlan(2).supplies);assert.equal(new Set([0,1,2,3].map(s=>createRunPlan(s).blockedEntrance)).size,4);
});
test('round two adds exactly two spaced surges and later rounds discard unused surges',()=>{
 const d=new RunDirector(createRunPlan(0));assert.equal(ROUND_PRESSURES.length,5);assert.equal(new Set(ROUND_PRESSURES.map(r=>r.name)).size,5);assert.equal(d.tick(3,{round:0}).surge,false);assert.equal(d.tick(2.99,{round:1}).surge,false);assert.equal(d.tick(.01,{round:1}).surge,true);assert.equal(d.tick(3.99,{round:1}).surge,false);assert.equal(d.tick(.01,{round:1}).surge,true);assert.equal(d.tick(30,{round:1}).surge,false);d.enter(0);d.enter(1);d.tick(1,{round:2});assert.equal(d.surgeRemaining,0);
});
test('brief refuges use a finite shared eight-second budget and never delay radio/final pressure',()=>{
 const d=new RunDirector(createRunPlan(0));assert.equal(d.tick(3,{round:0,shelter:'clinic',concealed:true}).delayAmbient,true);assert.equal(d.tick(1,{round:0,shelter:'clinic',concealed:false}).delayAmbient,false);assert.equal(d.tick(5,{round:0,shelter:'clinic',concealed:true}).delayAmbient,true);assert.equal(d.tick(1,{round:0,shelter:'clinic',concealed:true}).delayAmbient,false);assert.equal(d.tick(2,{round:1,shelter:'market',concealed:true}).refugeRemaining,6);assert.equal(d.tick(9,{round:3,shelter:'watch',concealed:true}).delayAmbient,false);assert.equal(d.refuges.has('watch'),false);assert.equal(d.tick(9,{round:4,shelter:'watch',concealed:true}).delayAmbient,false);
});
