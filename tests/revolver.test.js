import test from 'node:test';
import assert from 'node:assert/strict';
import {RevolverMechanism} from '../revolver.js';
import {harness} from './runtime-harness.mjs';

test('six shots consume six individual chambers and rotate the cylinder once',()=>{
 const r=new RevolverMechanism();for(let i=1;i<=6;i++){assert.equal(r.fire(),true);r.tick(.08);assert.ok(r.angle<r.targetAngle);r.tick(.08);assert.ok(Math.abs(r.angle-i*Math.PI/3)<1e-10);assert.equal(r.chambers.filter(c=>c==='live').length,6-i);assert.equal(r.chambers.filter(c=>c==='spent').length,i);}
 const angle=r.angle;assert.equal(r.fire(),false);assert.equal(r.angle,angle);
});
test('partial reload preserves chamber order and cancellation does not invent cartridges',()=>{
 const r=new RevolverMechanism();for(let i=0;i<3;i++){r.fire();r.tick(.2);}r.reload(1);r.cancelReload();assert.equal(r.chambers.filter(c=>c==='live').length,3);r.reload(1);r.finishReload();assert.deepEqual(r.chambers,['live','empty','empty','live','live','live']);assert.equal(r.cursor,3);
 for(let i=0;i<4;i++){assert.equal(r.fire(),true);r.tick(.2);}assert.equal(r.fire(),false);const sparse=new RevolverMechanism(1);sparse.fire();sparse.tick(.2);sparse.reload(1);sparse.finishReload();const before=sparse.targetAngle;assert.equal(sparse.fire(),true);assert.ok(Math.abs(sparse.targetAngle-before-2*Math.PI)<1e-10,'skip five non-live positions to reach loaded chamber');assert.equal(sparse.chambers.filter(c=>c==='live').length,0);
});
test('runtime visibly consumes one round, freezes a reload on pause, and ejects spent cases before replacing them',async()=>{
 const h=await harness(),a=h.api;a.startExpanded();a.resume();const w=a.get().weapons[0];a.fire();assert.equal(w.ammo,5);assert.equal(w.reserve,42);a.updateWeapons(.16,0,false);const cylinder=w.gunModel.getObjectByName('six-round cylinder');assert.ok(Math.abs(cylinder.rotation.z-Math.PI/3)<1e-10);assert.equal(w.model.visible,true);assert.equal(h.elements.get('serviceView').hidden,true);
 a.reload();a.updateWeapons(.55,0,false);assert.ok(w.gunModel.getObjectByName('swing-out crane').position.x<0);assert.ok(w.gunModel.getObjectByName('cartridge 0').position.z>0);a.pause();a.step(120);assert.equal(w.ammo,5);assert.equal(w.reserve,42);a.resume();a.updateWeapons(2,0,false);assert.equal(w.ammo,6);assert.equal(w.reserve,41);assert.deepEqual(w.revolver.chambers,Array(6).fill('live'));assert.ok(Math.abs(w.gunModel.getObjectByName('swing-out crane').position.x)<1e-10);
 a.fixture({simSeconds:3});a.fire();a.reload();a.quickKnife();a.updateWeapons(.6,0,false);assert.equal(w.ammo,5);assert.equal(w.reserve,41);assert.equal(w.revolver.plan,null);a.stop();
});

test('animated revolver fits the viewmodel geometry budget',async()=>{const h=await harness(),root=h.api.get().weapons[0].gunModel;let meshes=0,triangles=0;root.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});assert.ok(meshes<=20);assert.ok(triangles<13000);h.api.stop();});
