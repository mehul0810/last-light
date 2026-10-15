import test from 'node:test';
import assert from 'node:assert/strict';
import {CollisionWorld,CharacterMotor,GridNavigation,chooseVictim,biteInReach} from '../survival-sim.js';
const bounds={minX:-10,maxX:10,minZ:-10,maxZ:10};
const box=(x0,x1,z0,z1,y0=0,y1=3)=>({minX:x0,maxX:x1,minZ:z0,maxZ:z1,minY:y0,maxY:y1});
test('sight and bites respect closed doors; crouching reduces detection',()=>{
 const door=box(-1,1,1,1.2),w=new CollisionWorld(bounds,[door]),origin={x:0,y:1.5,z:0},person={x:0,z:2,eye:1.5,alive:true},player={x:5,z:0,eye:1.68,isPlayer:true};
 assert.equal(chooseVictim(w,origin,[person],player),player);assert.equal(biteInReach(w,{x:0,y:0,z:.5},{x:0,y:0,z:1.5}),false);
 door.disabled=true;assert.equal(chooseVictim(w,origin,[person],player),person);assert.equal(biteInReach(w,{x:0,y:0,z:.5},{x:0,y:0,z:1.5}),true);
 assert.equal(chooseVictim(w,origin,[],{...player,x:10,crouched:true}),null);assert.ok(chooseVictim(w,origin,[],{...player,x:10}));
});
test('jump clears a low road barrier, lands, and cannot pass a full wall',()=>{
 const w=new CollisionWorld(bounds,[box(-2,2,1,1.5,0,.7)]),p={x:0,y:0,z:0},m=new CharacterMotor(p,w);
 for(let i=0;i<30;i++)m.step(0,.06,1/60);assert.ok(p.z<.71);p.z=0;assert.equal(m.jump(),true);assert.equal(m.jump(),false);
 for(let i=0;i<90;i++)m.step(0,.06,1/60);assert.ok(p.z>2);assert.equal(p.y,0);assert.equal(m.grounded,true);
 const wall=new CollisionWorld(bounds,[box(-2,2,1,1.5)]),q={x:0,y:0,z:0},n=new CharacterMotor(q,wall);n.jump();for(let i=0;i<60;i++)n.step(0,.06,1/60);assert.ok(q.z<.71);
});
test('duck fits under cover, standing waits for headroom, ceilings stop jump',()=>{
 const w=new CollisionWorld(bounds,[box(-1,1,1,3,1.2,2.5)]),p={x:0,y:0,z:0},m=new CharacterMotor(p,w);m.setCrouch(true);for(let i=0;i<35;i++)m.step(0,.06,1/60);assert.ok(p.z>1.5);assert.equal(m.setCrouch(false),true);assert.equal(m.jump(),false);for(let i=0;i<40;i++)m.step(0,.06,1/60);assert.equal(m.setCrouch(false),false);
});
test('navigation routes around obstacles, updates closed doors, respects map bounds',()=>{
 const door=box(-1,1,-.2,.2),w=new CollisionWorld(bounds,[box(-10,-1,-.2,.2),box(1,10,-.2,.2),door]),nav=new GridNavigation(bounds,(x,z,r)=>w.free(x,z,r));
 assert.equal(nav.path({x:0,z:-2},{x:0,z:2}).length,0);door.disabled=true;nav.rebuild();assert.ok(nav.path({x:0,z:-2},{x:0,z:2}).length>0);assert.equal(w.free(9.9,0,.3),false);
});
