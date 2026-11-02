import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './runtime-harness.mjs';
const start=async(options)=>{const h=await harness(options);h.api.start();h.api.resume();h.api.fixture({clearEnemies:true,position:[0,0,-44]});return h;};
const finish=h=>{assert.deepEqual(h.errors,[]);h.api.stop();};
test('actual runtime covers about seven metres in one second and fires immediately while Run is held',async()=>{
 const h=await start(),a=h.api,g=a.get();g.keys.KeyW=true;g.keys.ShiftLeft=true;a.step(60);const moved=g.player.position.z+44;assert.ok(moved>6.7&&moved<7.3);assert.equal(g.pace.sprinting,true);assert.ok(g.camera.fov>80);const ammo=g.weapons[2].ammo;
 g.input.firePressed=true;a.step();assert.equal(g.weapons[2].ammo,ammo-1);assert.equal(g.pace.sprinting,false);assert.ok(g.pace.actualSpeed<=3.81);a.step(30);assert.equal(g.pace.sprinting,true);finish(h);
});
test('touch joystick maximum travel runs and the touch fire button interrupts that run',async()=>{
 const h=await start({touch:true}),a=h.api,g=a.get();
 h.elements.get('stick').onpointerdown({pointerId:1,clientX:50,clientY:19,preventDefault(){}});a.step(60);assert.ok(g.player.position.z+44>6.7);assert.equal(g.pace.sprinting,true);const ammo=g.weapons[2].ammo;
 h.elements.get('touchFire').onpointerdown({pointerId:2,preventDefault(){},stopPropagation(){}});a.step();assert.equal(g.weapons[2].ammo,ammo-1);assert.equal(g.pace.sprinting,false);finish(h);
});
test('running into a closed door stays blocked without phantom footsteps or stamina drain',async()=>{
 const h=await start(),a=h.api,g=a.get();a.fixture({position:[-7.2,0,-1]});a.aim(new h.THREE.Vector3(-10,1.68,-1));g.keys.KeyW=true;g.keys.ShiftLeft=true;a.step(60);assert.ok(g.player.position.x>-7.6);assert.ok(g.pace.actualSpeed<.01);const stamina=a.get().stamina;a.step(60);assert.ok(a.get().stamina>=stamina);assert.equal(g.pace.sprinting,false);assert.equal(g.pace.footstep,false);assert.ok(a.diagnostics().noise.every(n=>n.radius!==13));finish(h);
});
test('camera-motion off removes sprint FOV and lean while retaining faster movement and ADS',async()=>{
 const h=await start(),a=h.api,g=a.get();g.settings.bob=false;g.keys.KeyW=true;g.keys.ShiftLeft=true;a.step(60);assert.ok(g.pace.actualSpeed>7);assert.equal(g.camera.fov,75);assert.equal(g.camera.rotation.z,0);g.input.aim=true;a.step(50);assert.equal(g.pace.sprinting,false);assert.ok(Math.abs(g.camera.fov-54)<.03);finish(h);
});
test('layered dusk and original street dressing retain bounded geometry and seven practical lights',async()=>{
 const h=await start(),g=h.api.get();assert.equal(g.scene.background.isTexture,true);assert.deepEqual(g.district.diagnostics.atmosphere,{batches:5,triangles:1152,puddles:24,markers:6,weeds:64,papers:20,addedLights:0});assert.equal(g.district.lights.length,7);
 const puddles=g.district.root.getObjectByName('Rain-darkened street patches'),lenses=g.district.root.getObjectByName('Amber evacuation lenses');assert.equal(puddles.count,24);assert.equal(puddles.castShadow,false);assert.equal(puddles.material.transparent,false);const before=g.district.root.children.length,geometry=lenses.geometry.uuid;
 for(let i=0;i<600;i++)g.district.update(1/60);assert.equal(g.district.root.children.length,before);assert.equal(lenses.geometry.uuid,geometry);assert.ok(lenses.material.emissiveIntensity>=1.15&&lenses.material.emissiveIntensity<=1.55);finish(h);
});
