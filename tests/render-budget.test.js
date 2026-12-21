import test from 'node:test';
import assert from 'node:assert/strict';
import {FrameBudget,poseDelta} from '../frame-budget.js';
import {bakeGround} from '../ground-light.js';
test('sustained pressure scales down, isolated hitches do not, recovery waits',()=>{
 const b=new FrameBudget(), frames=(n,t)=>{while(n--)b.sample(t)};
 b.reset(2);b.sample(200);frames(35,16);assert.equal(b.ratio,2);
 frames(180,33);assert.equal(b.ratio,1.2);assert.equal(b.shadowPeriod,80);
 frames(72,16);assert.equal(b.ratio,1.2);frames(36,16);assert.ok(b.ratio>1.2);
 frames(7*108,16);assert.equal(b.report().p95Ms,16);assert.equal(b.ratio,2);
});
test('distant poses catch up immediately at melee distance',()=>{
 const actor={};assert.equal(poseDelta(actor,1600,.016),0);
 assert.equal(poseDelta(actor,1,.016),.032);
 assert.equal(poseDelta({type:'boss'},1600,.016),.016);
});
test('ground bake clears old chapters and excludes moving doors',()=>{
 const data=new Uint8Array(144*144*4),k=(72*144+72)*4;
 const wall={minX:0,minZ:0,maxX:1,maxZ:1,maxY:3};
 bakeGround(data,144,[wall],[{x:0,y:1,z:0,r:1,g:.3,b:.1,power:10}]);
 assert.equal(data[k+3],255);assert.ok(data[k]>data[k+1]);assert.ok(data[k+1]>data[k+2]);
 assert.equal(data[k+40],0);
 bakeGround(data,144,[{...wall,door:true}],[]);assert.ok(data.every(v=>v===0));
});
