import test from 'node:test';
import assert from 'node:assert/strict';
import {PlayerPace,PLAYER_PACE,movementFov} from '../player-motion.js';
const dt=1/60;
const tick=(p,input={},stamina=100,blocked=false)=>{p.plan(dt,{...input,stamina});return p.commit(dt,{distance:blocked?0:Math.hypot(p.x,p.z)*dt,stamina});};
test('sprint reaches 7.2 m/s in 120 ms; turns immediately and stops without sliding',()=>{
 const p=new PlayerPace();for(let i=0;i<8;i++)tick(p,{z:-1,run:true});assert.equal(p.speed,7.2);assert.equal(p.z,-7.2);
 tick(p,{z:1,run:true});assert.equal(p.z,7.2);tick(p);assert.equal(p.z,0);assert.equal(p.actualSpeed,0);
});
test('diagonal movement has no speed advantage and analogue walking remains proportional',()=>{
 const p=new PlayerPace();for(let i=0;i<10;i++)tick(p,{x:1,z:1,run:true});assert.ok(Math.abs(Math.hypot(p.x,p.z)-7.2)<1e-9);
 for(let i=0;i<10;i++)tick(p,{z:.5});assert.equal(p.speed,PLAYER_PACE.walk*.5);tick(p,{z:.02});assert.equal(p.speed,0);
});
test('aim, crouch, reload and firing each override sprint; a brief tap has a recovery window',()=>{
 for(const control of [{aim:true},{crouched:true},{ready:false},{fire:true}]){const p=new PlayerPace();for(let i=0;i<12;i++)tick(p,{z:-1,run:true,...control});assert.equal(p.sprinting,false);assert.ok(p.speed<=PLAYER_PACE.walk);}
 const p=new PlayerPace();tick(p,{z:-1,run:true,fire:true});for(let i=0;i<8;i++)tick(p,{z:-1,run:true});assert.equal(p.wantSprint,false);for(let i=0;i<10;i++)tick(p,{z:-1,run:true});assert.equal(p.sprinting,true);
});
test('sprint lasts about 6.25 seconds; exhaustion recovers to 24% before restarting',()=>{
 const p=new PlayerPace();let stamina=100,frames=0;while(!p.exhausted&&frames<500){stamina=tick(p,{z:-1,run:true},stamina);frames++;}assert.ok(frames>=374&&frames<=377);assert.ok(stamina<1e-8);
 let rest=0;while(stamina<24){stamina=tick(p,{z:-1,run:true},stamina);assert.equal(p.sprinting,false);assert.ok(++rest<180);}
 stamina=tick(p,{z:-1,run:true},stamina);assert.equal(p.sprinting,true);assert.equal(p.exhausted,false);
});
test('blocked movement consumes no sprint stamina and makes no walking footsteps',()=>{
 const p=new PlayerPace();let stamina=70;for(let i=0;i<180;i++){stamina=tick(p,{z:-1,run:true},stamina,true);assert.equal(p.sprinting,false);assert.equal(p.footstep,false);}assert.equal(stamina,100);assert.equal(p.phase,0);assert.equal(p.runBlend,0);
});
test('sprint FOV is bounded and the camera-motion setting retains fixed walk/aim views',()=>{
 assert.equal(movementFov(0,1),81);assert.equal(movementFov(1,1),54);assert.equal(movementFov(0,1,false),75);assert.equal(movementFov(1,1,false),54);
 const p=new PlayerPace();for(let i=0;i<60;i++)tick(p,{z:-1,run:true});assert.ok(p.runBlend>.99);p.reset();assert.equal(p.runBlend,0);assert.equal(p.actualSpeed,0);
});
