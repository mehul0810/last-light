import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './runtime-harness.mjs';
const start=async()=>{const h=await harness();h.api.start();h.api.resume();h.api.fixture({clearEnemies:true});return h;};
const stop=h=>{assert.deepEqual(h.errors,[]);h.api.stop();};
test('a committed bite has a dodge window and cannot hit a player who moves behind it',async()=>{
 const h=await start(),a=h.api;a.fixture({position:[0,0,-40]});const e=a.spawn({x:0,z:-39},'drifter',true);a.updateEnemy(e,.01);assert.equal(e.state,'attack');assert.equal(e.bite.phase,'windup');const hp=a.get().health;a.updateEnemy(e,.3);assert.equal(a.get().health,hp);a.fixture({position:[0,0,-37.8]});a.updateEnemy(e,.35);assert.equal(a.get().health,hp);stop(h);
});
test('an in-range frontal bite still damages once and enters its recovery state',async()=>{
 const h=await start(),a=h.api;a.fixture({position:[0,0,-40]});const e=a.spawn({x:0,z:-39},'drifter',true);a.updateEnemy(e,.01);a.updateEnemy(e,.61);assert.equal(a.get().health,86);a.updateEnemy(e,.05);assert.equal(a.get().health,86);a.updateEnemy(e,.8);assert.equal(e.state,'recover');stop(h);
});
test('aimed enemy health is readable, updates after a hit and stays hidden behind a closed door',async()=>{
 const h=await start(),a=h.api,g=a.get();a.fixture({position:[0,0,-40]});const e=a.spawn({x:0,z:-36});a.aim(e.head.getWorldPosition(new h.THREE.Vector3()));a.updateCombatReadout();assert.equal(h.elements.get('enemyReadout').hidden,false);assert.ok(h.elements.get('enemyReadoutLabel').textContent.includes('SHAMBLER'));a.hitEnemy(e,29);a.updateCombatReadout();assert.ok(h.elements.get('enemyReadoutHealth').textContent.includes('76'));assert.ok(h.elements.get('combatFeedback').textContent.includes('29'));a.fixture({clearEnemies:true,position:[-6.5,0,-1]});const hidden=a.spawn({x:-10,z:-1});a.aim(hidden.head.getWorldPosition(new h.THREE.Vector3()));a.updateCombatReadout();assert.equal(h.elements.get('enemyReadout').hidden,true);stop(h);
});
test('sculpted zombie geometry and shared PBR maps replace floating garment primitives',async()=>{
 const h=await start(),a=h.api,g=a.get();for(const [i,type]of ['drifter','runner','drifter'].entries())a.spawn({x:i*3,z:-38},type);g.zombieWardrobe.update(g.enemies);const diagnostics=g.zombieWardrobe.diagnostics();assert.equal(diagnostics.calls,0);assert.equal(diagnostics.parts,0);assert.equal(diagnostics.skinnedActors,3);const e=g.enemies[0];let mesh;e.visual.traverse(o=>{if(o.isSkinnedMesh)mesh=o;});assert.equal(mesh.geometry.index.count/3,3574);assert.ok(mesh.geometry.attributes.position.count<6000);assert.ok(mesh.material.map.isTexture);assert.ok(mesh.material.normalMap.isTexture);const other=g.enemies[1].skinMaterials[0];assert.equal(other.map,mesh.material.map);assert.equal(other.normalMap,mesh.material.normalMap);const before=e.head.getWorldPosition(new h.THREE.Vector3());a.hitEnemy(e,43);a.updateEnemy(e,.15);assert.ok(e.head.getWorldPosition(new h.THREE.Vector3()).distanceTo(before)>.01);assert.ok(e.hitFlash>0);stop(h);
});
test('stagger has a cooldown and hit impulse respects solid doors',async()=>{
 const h=await start(),a=h.api;a.fixture({position:[-6.2,0,-1]});const e=a.spawn({x:-7.2,z:-1});a.hitEnemy(e,29);assert.equal(e.state,'stagger');const duration=e.timer;a.hitEnemy(e,29);assert.equal(e.timer,duration);for(let i=0;i<30;i++)a.updateEnemy(e,1/60);assert.ok(e.root.position.x>-7.6);stop(h);
});
test('reload refills only missing ammunition and centered fire consumes and damages actual targets',async()=>{
 const h=await start(),a=h.api,g=a.get();a.fixture({position:[0,0,-40]});const e=a.spawn({x:0,z:-37});a.aim(e.root.position.clone().add(new h.THREE.Vector3(0,1.1,0)));const w=g.weapons.find(w=>w.id==='rifle'),ammo=w.ammo,reserve=w.reserve;a.fire();assert.equal(w.ammo,ammo-1);assert.ok(e.hp<e.maxHP);a.reload();a.updateWeapons(w.reload+.01,0,false);assert.equal(w.ammo,ammo);assert.equal(w.reserve,reserve-1);stop(h);
});

test('human attack contact aligns with the licensed animation strike rather than the raised-arm windup',async()=>{
 const h=await start(),a=h.api;a.fixture({position:[0,0,-40]});const e=a.spawn({x:0,z:-39},'drifter',true);a.updateEnemy(e,.01);e.mixer.setTime(.5);e.root.updateMatrixWorld(true);const hand=e.visual.getObjectByName('handL'),raised=hand.getWorldPosition(new h.THREE.Vector3());e.mixer.setTime(e.profile.windup);e.root.updateMatrixWorld(true);const contact=hand.getWorldPosition(new h.THREE.Vector3()),forward=new h.THREE.Vector3(Math.sin(e.root.rotation.y),0,Math.cos(e.root.rotation.y));assert.ok(raised.y>1.5);assert.ok(contact.y<1.5);assert.ok(contact.clone().sub(e.root.position).dot(forward)>.4);stop(h);
});
test('campaign population caps keep textured skins bounded with no accessory draw batches',async()=>{
 const h=await start(),a=h.api,g=a.get();let spawned=0;for(let i=0;i<30;i++)if(a.spawn({x:(i%5)-2,z:-36-Math.floor(i/5)}))spawned++;assert.equal(spawned,25);g.zombieWardrobe.update(g.enemies);assert.equal(g.zombieWardrobe.diagnostics().overflow,0);assert.equal(g.zombieWardrobe.diagnostics().calls,0);assert.equal(g.zombieWardrobe.diagnostics().skinnedActors,25);stop(h);
});
