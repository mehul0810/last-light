import test from 'node:test';
import assert from 'node:assert/strict';
import {WEAPON_VIEWS,weaponViewLayout} from '../weapon-view.js';
import {harness} from './runtime-harness.mjs';

const point=(m,p)=>[m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]];
test('visible firearm sights converge on the central target throughout aiming and resizing',()=>{
 for(const [width,height] of [[1280,720],[960,600],[640,400],[390,844],[844,390]]){
  for(const [id,view] of Object.entries(WEAPON_VIEWS))for(const aim of [0,.25,.5,.75,1]){
   const {matrix:m}=weaponViewLayout(id,{width,height,aim});
   const front=point(m,view.front),rear=point(m,view.rear),dx=rear[0]-front[0],dy=rear[1]-front[1];
   const miss=Math.abs(dx*(height/2-front[1])-dy*(width/2-front[0]))/Math.hypot(dx,dy);
   assert.ok(miss<.001,`${id} ${width}x${height}, aim ${aim}: sight line misses target by ${miss}px`);
   assert.ok(front[0]>width/2&&front[0]<width&&front[1]>height/2&&front[1]<height,'sight stays in view, below/right of the target');
   assert.equal(Math.hypot(m[0],m[1]),Math.hypot(m[2],m[3]),'artwork must not stretch');
   assert.ok(point(m,[1536,1024])[1]>=height+11,'cut-off wrists must stay below the viewport');
   if(aim===1)assert.ok(Math.hypot(front[0]-width/2,front[1]-height/2)<10,'aimed front sight approaches target');
  }
 }
});
test('recoil kicks up and reload lowers the view without changing its proportions',()=>{
 const config={width:1280,height:720,aim:1},view=WEAPON_VIEWS['service-pistol'];
 const at=extra=>point(weaponViewLayout('service-pistol',{...config,...extra}).matrix,view.front);
 assert.ok(at({recoil:.045})[1]<at({})[1]);assert.ok(at({reload:1})[1]>at({})[1]+100);
 assert.equal(weaponViewLayout('rifle',config),null,'existing animated 3D weapons keep their own presentation');
});
test('runtime applies calibrated transforms for all artwork weapons and restores after firing/reloading',async()=>{
 const h=await harness(),a=h.api;a.startExpanded();a.resume();
 for(const [id,index] of [['service-pistol',4],['smg',5]]){
  if(index)a.collect(id);a.chooseGun(index);a.updateWeapons(1,0,false);a.updateWeapons(1,0,false);
  const g=a.get(),sprite=h.elements.get('serviceView');g.input.aim=true;
  for(let n=0;n<100;n++)a.updateWeapons(.1,0,false);
  assert.equal(sprite.hidden,false);assert.equal(sprite.style.transform,weaponViewLayout(id,{width:1280,height:720,aim:1}).transform);
  a.fixture({simSeconds:g.simTime+1});const ammo=g.weapons[index].ammo;a.fire();assert.equal(g.weapons[index].ammo,ammo-1);
  a.reload();for(let n=0;n<100;n++)a.updateWeapons(.1,0,false);
  g.input.aim=true;for(let n=0;n<100;n++)a.updateWeapons(.1,0,false);
  assert.equal(sprite.style.transform,weaponViewLayout(id,{width:1280,height:720,aim:1}).transform);
  g.input.aim=false;
 }
 assert.deepEqual(h.errors,[]);a.stop();
});
