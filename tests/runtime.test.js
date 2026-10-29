import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './runtime-harness.mjs';
const start=async(options)=>{const h=await harness(options);h.api.start();h.api.resume();h.api.fixture({clearEnemies:true});return h;};
const finish=h=>{assert.deepEqual(h.errors,[]);h.api.stop();};
test('actual assets and runtime boot with four enterable partitioned rooms and batched crowd',async()=>{
 const h=await harness(),g=h.api.get();assert.equal(g.mode,'menu');assert.equal(g.district.shelters.length,4);assert.equal(g.crowd.length,14);assert.equal(g.weapons[3].name,'FIELD KNIFE');assert.ok(h.assetPaths.size>=18);assert.ok(g.crowdBatch.calls<=4);
 for(const s of g.district.shelters){assert.ok(g.spatialWorld.free(s.hide.x,s.hide.z,.25));assert.equal(g.spatialWorld.visible({x:s.approach.x,y:1.5,z:s.approach.z},{x:s.hide.x,y:.8,z:s.hide.z}),false);}
 finish(h);
});
test('fourteen civilians run, route through doors, spread into four rooms and hide without overlap',async()=>{
 const h=await start(),a=h.api;a.get().outbreak.cure(a.get().crowd[0].person);const before=a.get().crowd.map(c=>c.position.clone());
 for(let i=0;i<120;i++)a.updateCrowd(1/60);assert.ok(a.get().crowd.every((c,i)=>c.position.distanceTo(before[i])>2));
 for(let i=0;i<3600;i++)a.updateCrowd(1/60);const g=a.get();assert.equal(g.crowd.filter(c=>c.state==='hide').length,14);assert.equal(new Set(g.crowd.map(c=>c.shelter.name)).size,4);assert.ok(g.district.doors.every(d=>!d.open));
 for(let i=0;i<g.crowd.length;i++)for(let j=i+1;j<g.crowd.length;j++)assert.ok(g.crowd[i].position.distanceTo(g.crowd[j].position)>.4,'survivors have separate hiding positions');assert.ok(g.nav.searches<200);finish(h);
});
test('infected cannot see or bite through a door, then follow last sight and break it down',async()=>{
 const h=await start(),a=h.api,g=a.get();g.outbreak.people.forEach(p=>p.alive=false);const victim=g.outbreak.add('person',-10,-1);const e=a.spawn({x:-6,z:-1});e.root.rotation.y=-Math.PI/2;
 a.updateEnemy(e,.1);assert.equal(e.state,'idle');assert.equal(victim.infection,0);const door=g.district.doors[0];a.operateDoor(door,true);a.updateEnemy(e,.1);assert.equal(e.state,'pursue');a.operateDoor(door,false);
 for(let i=0;i<260;i++)a.updateEnemy(e,1/60);assert.equal(door.open,true);assert.equal(door.broken,true);
 for(let i=0;i<420;i++)a.updateEnemy(e,1/60);assert.ok(e.root.position.x<-8);assert.equal(victim.infection,15);finish(h);
});
test('melee and thrown knife damage real enemies, obey walls, use a finite recoverable supply',async()=>{
 const h=await start(),a=h.api,g=a.get();a.fixture({position:[0,0,-40]});let e=a.spawn({x:0,z:-38.8});a.aim(e.root.position.clone().add(new h.THREE.Vector3(0,1,0)));const hp=e.hp;a.meleeStrike();assert.ok(e.hp<hp);a.fixture({clearEnemies:true});
 e=a.spawn({x:0,z:-34});a.aim(e.root.position.clone().add(new h.THREE.Vector3(0,1.25,0)));a.throwKnife();assert.equal(a.get().throwingKnives,2);for(let i=0;i<150;i++)a.updateProjectiles(1/60);assert.ok(e.hp<105);assert.equal(g.projectiles.length,0);const dropped=g.interactions.find(i=>i.kind==='knives'&&i.dropped);assert.ok(dropped);assert.equal(dropped.action(),true);const stored=g.bag.items.find(i=>i.kind==='knives');assert.ok(stored);const load=g.bag.weight;a.useStored(stored.id);assert.equal(a.get().throwingKnives,3);assert.equal(g.bag.weight,load-1);
 a.fixture({position:[-7.1,0,-1],clearEnemies:true});e=a.spawn({x:-8.6,z:-1});a.aim(e.root.position.clone().add(new h.THREE.Vector3(0,1,0)));a.meleeStrike();assert.equal(e.hp,105);finish(h);
});
test('knife thrown point-blank into a closed door cannot tunnel into the victim',async()=>{
 const h=await start(),a=h.api;a.fixture({position:[-7.75,0,-1]});const e=a.spawn({x:-9,z:-1});a.aim(e.root.position.clone().add(new h.THREE.Vector3(0,1.1,0)));a.throwKnife();for(let i=0;i<120;i++)a.updateProjectiles(1/60);assert.equal(e.hp,105);assert.equal(a.get().projectiles.length,0);finish(h);
});
test('cure respects line of sight, rescues at the deadline, and player conversion ends the run',async()=>{
 const h=await start(),a=h.api,g=a.get(),person=g.crowd[0];person.position.set(-9.3,0,-1);person.person.x=-9.3;person.person.z=-1;a.fixture({position:[-7.2,0,-1]});a.useCure();assert.equal(person.person.infection,15);
 a.operateDoor(g.district.doors[0],true);g.outbreak.tick(14.99);a.useCure();assert.equal(person.person.infection,0);assert.equal(g.outbreak.rescued,1);g.outbreak.biteAvatar();g.outbreak.tick(14.99);a.useCure();assert.equal(g.outbreak.avatarInfection,0);
 g.outbreak.biteAvatar();a.updateCrowd(15.01);assert.equal(a.get().mode,'dead');finish(h);
});
test('bitten dogs convert into quadruped infected, and civilians convert only once',async()=>{
 const h=await start(),a=h.api,g=a.get(),dog=g.crowd.find(c=>c.person.kind==='animal');g.outbreak.bite(dog.person);a.updateCrowd(15.01);const animal=g.enemies.find(e=>e.type==='animal');assert.ok(animal?.animalRig);assert.equal(animal.animalRig.legs.length,4);assert.equal(g.outbreak.conversions,2);const count=g.enemies.length;a.updateCrowd(.1);assert.equal(g.enemies.length,count);finish(h);
});
test('actual mission interaction dispatch completes all five rounds in sequence',async()=>{
 const h=await start(),a=h.api,g=a.get();for(const d of g.district.doors)a.operateDoor(d,true);
 const interact=kind=>{const i=g.interactions.find(i=>i.kind===kind&&!i.done&&i.priority===1&&i.condition());assert.ok(i,kind);a.fixture({position:[i.position.x+.8,0,i.position.z]});g.scene.updateMatrixWorld(true);a.aim(i.object.getWorldPosition(new h.THREE.Vector3()));g.input.usePressed=true;a.updateInteraction(1/60);assert.equal(g.input.usePressed,false);};
 interact('fuse');assert.equal(g.chapter.round,1);interact('battery');assert.equal(g.chapter.round,2);interact('fuse');assert.equal(g.chapter.round,3);interact('battery');assert.equal(g.chapter.phase,'defend');
 g.chapter.tick(35,true);interact('fuse');assert.equal(g.chapter.complete,true);assert.equal(a.get().mode,'victory');assert.ok(h.elements.get('dialogContent').innerHTML.includes('Run 00000000'));assert.ok(h.elements.get('dialogContent').innerHTML.includes('5/5 rounds completed'));finish(h);
});
test('keyboard and touch handlers invoke jump, duck, throw and pause without simulation while paused',async()=>{
 for(const touch of [false,true]){const h=await start({touch}),a=h.api,g=a.get();
 if(touch){h.elements.get('touchJump').onclick();h.elements.get('touchThrow').onclick();h.elements.get('touchDuck').onclick();}else{for(const code of ['Space','KeyG','KeyX'])h.listeners.keydown({code,repeat:false,preventDefault(){}});}
 assert.ok(g.motor.velocity>0);assert.equal(g.motor.crouched,true);assert.equal(a.get().throwingKnives,2);a.step(10);const time=a.get().simTime;h.listeners.blur();a.step(10);assert.equal(a.get().mode,'paused');assert.equal(a.get().simTime,time);a.resume();if(touch){h.elements.get('touchPack').onclick();assert.equal(a.get().mode,'notes');h.elements.get('closeNotes').onclick();assert.equal(a.get().mode,'playing');}finish(h);}
});
test('lost line of sight expires pursuit at the last known location instead of tracking through walls',async()=>{
 const h=await start(),a=h.api,g=a.get();g.outbreak.people.forEach(p=>p.alive=false);a.fixture({position:[-5,0,-1]});const e=a.spawn({x:-6,z:-1});e.root.rotation.y=Math.PI/2;a.updateEnemy(e,.1);assert.equal(e.seesPlayer,true);const target=e.target.clone();a.fixture({position:[-11,0,.9]});for(let i=0;i<480;i++)a.updateEnemy(e,1/60);assert.equal(e.seesPlayer,false);assert.equal(e.state,'idle');assert.ok(e.target.distanceTo(target)<.01);finish(h);
});
test('a discovered civilian leaves the compromised hiding room and chooses another shelter',async()=>{
 const h=await start(),a=h.api,g=a.get();g.outbreak.cure(g.crowd[0].person);for(let i=0;i<3600;i++)a.updateCrowd(1/60);const actor=g.crowd[0],old=actor.shelter;a.spawn({x:actor.position.x+.3,z:actor.position.z});
 for(let i=0;i<1800;i++)a.updateCrowd(1/60);assert.notEqual(actor.shelter,old);assert.ok(g.spatialWorld.free(actor.position.x,actor.position.z,.24));finish(h);
});
test('every refuge has a physical duck-through alternative exit while its main door stays closed',async()=>{
 const h=await start(),a=h.api,g=a.get();
 for(const s of g.district.shelters){a.fixture({position:[s.hatch.x+s.direction,0,s.hatch.z]});g.motor.setCrouch(false);for(let i=0;i<50;i++)g.motor.step(-s.direction*.05,0,1/60);assert.ok((g.player.position.x-s.hatch.x)*s.direction>0,'standing body must stop at low hatch');g.motor.setCrouch(true);for(let i=0;i<70;i++)g.motor.step(-s.direction*.05,0,1/60);assert.ok((g.player.position.x-s.hatch.x)*s.direction<-.5,'ducking body can exit');assert.equal(s.door.open,false);}
 finish(h);
});
test('door bracing spends stamina once, delays attackers, and opening removes the temporary brace',async()=>{
 const h=await start(),a=h.api,g=a.get(),d=g.district.doors[0];a.fixture({position:[-9.2,0,-1]});const before=a.get().stamina;a.braceDoor();assert.equal(d.braced,true);assert.equal(d.integrity,6.8);assert.equal(a.get().stamina,before-25);a.braceDoor();assert.equal(d.integrity,6.8);assert.equal(a.get().stamina,before-25);a.operateDoor(d,true);assert.equal(d.braced,false);assert.equal(d.brace.visible,false);a.operateDoor(d,false);a.braceDoor();assert.ok(d.integrity<=3.8);finish(h);
});
test('a missed knife produces an impact distraction at its landing point',async()=>{
 const h=await start(),a=h.api,g=a.get();a.fixture({position:[0,0,-40]});a.aim(new h.THREE.Vector3(0,.1,-35));a.throwKnife();for(let i=0;i<150;i++)a.updateProjectiles(1/60);const noise=a.diagnostics().noise;assert.ok(noise.some(n=>n.radius===12&&Math.hypot(n.position[0],n.position[2]+40)>2));finish(h);
});
test('every seeded blocked entrance preserves a cureable opening and a traversable hatch release',async()=>{
 for(const seed of [1,2,3]){const h=await start({seed}),a=h.api,g=a.get(),d=g.district.doors.find(d=>d.jammed),s=g.district.shelters.find(s=>s.door===d);assert.ok(d);assert.equal(g.crowd[0].person.infection,15);assert.equal(a.operateDoor(d,true),false);
 a.fixture({position:[s.hatch.x-s.direction,0,s.hatch.z]});g.motor.setCrouch(true);for(let i=0;i<60;i++)g.motor.step(s.direction*.05,0,1/60);assert.ok((g.player.position.x-s.hatch.x)*s.direction>.6);
 a.fixture({position:[s.entry.x,0,s.entry.z]});const interaction=g.interactions.find(i=>i.id==='door-'+d.name);assert.equal(interaction.action(),true);assert.equal(d.jammed,false);assert.equal(d.open,true);assert.equal(d.jamBar.visible,false);finish(h);}
});
test('seeded evacuation avoids jammed rooms and preserves separate hiding space for fourteen actors',async()=>{
 for(const seed of [1,2,3]){const h=await start({seed}),a=h.api,g=a.get();g.outbreak.cure(g.crowd[0].person);for(let i=0;i<4200;i++)a.updateCrowd(1/60);assert.equal(g.crowd.filter(c=>c.state==='hide').length,14,'all actors hide for seed '+seed);assert.ok(g.crowd.every(c=>!c.shelter.door.jammed));for(let i=0;i<g.crowd.length;i++)for(let j=i+1;j<g.crowd.length;j++)assert.ok(g.crowd[i].position.distanceTo(g.crowd[j].position)>.38);finish(h);}
});
test('the radio-round gate blocks the direct entrance while a north detour reaches both final tasks',async()=>{
 const h=await start(),a=h.api,g=a.get();assert.equal(g.district.routeGate.visible,false);assert.ok(g.spatialWorld.routeClear({x:9.5,z:16},{x:9.5,z:18}));g.chapter.round=3;a.updateDirector(1/60);assert.equal(g.district.routeGate.visible,true);assert.equal(g.district.routeBlocker.disabled,false);assert.equal(g.spatialWorld.routeClear({x:9.5,z:16},{x:9.5,z:18}),false);
 for(const target of [g.district.landmarks.radio,g.district.landmarks.extraction]){const path=g.nav.path({x:5,z:14},target);assert.ok(path.length>0);const north=g.nav.path({x:5,z:14},{x:6,z:28}).concat(g.nav.path({x:6,z:28},target));assert.ok(north.length>0&&north.some(p=>p.z>=27),'north detour remains traversable');for(const p of path)assert.ok(g.spatialWorld.free(p.x,p.z,.3));}finish(h);
});
test('refuge breathing room never stops infection or an existing pursuer',async()=>{
 const h=await start(),a=h.api,g=a.get(),s=g.district.shelters[0];a.fixture({position:[s.hide.x,0,s.hide.z]});a.toggleCrouch();g.outbreak.biteAvatar();const e=a.spawn({x:-5,z:-1},'drifter',true),before=e.root.position.clone(),integrity=g.district.doors.reduce((n,d)=>n+d.integrity,0);a.step(120);assert.ok(g.outbreak.avatarInfection<14);assert.ok(e.root.position.distanceTo(before)>.2||g.district.doors.reduce((n,d)=>n+d.integrity,0)<integrity||e.bite?.elapsed>0,'the existing infected moves, attacks or works the closed door');assert.ok(g.director.refuges.size>0);finish(h);
});
