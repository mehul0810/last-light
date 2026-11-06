import test from 'node:test';import assert from 'node:assert/strict';
import {Backpack,KNIFE_CAPACITY} from '../inventory.js';
import {validateV2Survivor} from '../campaign-v2-survivor.js';
import {harness} from './runtime-harness.mjs';
test('discovered firearms equip atomically, retain the previous gun, and fail without losing equipment',()=>{
 const bag=new Backpack(12,{starterLoadout:false});assert.equal(bag.equipDiscovery('rifle').ok,true);assert.equal(bag.equipped.primary,'rifle');assert.equal(bag.equipDiscovery('service-pistol').ok,true);assert.equal(bag.equipped.secondary,'service-pistol');assert.ok(bag.items.some(i=>i.kind==='pistol'));for(let i=0;i<4;i++)bag.take('ammo');const snapshot=bag.snapshot();assert.equal(bag.equipDiscovery('pump').ok,false);assert.deepEqual(bag.snapshot(),snapshot);assert.equal(bag.equipDiscovery('rifle').ok,false);
});
test('chapter one cache waits for wave one, is reachable, and E equips the carbine',async()=>{
 const h=await harness(),a=h.api;a.startExpanded();a.resume();const g=a.get(),cache=g.interactions.find(i=>i.kind==='rifle'&&i.mapIndex===0);assert.ok(cache);assert.ok(g.nav.path({x:0,z:-36},cache.position).length);assert.equal(cache.unlocked(),false);assert.equal(cache.action(),false);assert.equal(cache.done,false);assert.equal(g.bag.hasWeapon('rifle'),false);
 g.chapter.round=1;a.fixture({position:[cache.position.x,0,cache.position.z-1.2]});a.aim(cache.position.clone().setY(.3));h.listeners.keydown({code:'KeyE',repeat:false});a.updateInteraction(0);assert.equal(cache.done,true);assert.equal(g.bag.equipped.primary,'rifle');assert.equal(a.diagnostics().activeWeapon,'rifle');assert.match(h.elements.get('notice').textContent,/EQUIPPED/);assert.equal(a.collect('service-pistol'),true);assert.equal(a.diagnostics().activeWeapon,'service-pistol');assert.ok(g.bag.items.some(i=>i.kind==='pistol'));a.chooseGun(0);a.updateWeapons(1,0,false);assert.equal(a.diagnostics().activeWeapon,'pistol');assert.equal(g.bag.equipped.secondary,'pistol');assert.ok(g.bag.hasWeapon('service-pistol'));assert.deepEqual(h.errors,[]);a.stop();
});
test('wave rewards supply reserve ammo without hiding the consumed round and chapter recovery floors health',async()=>{
 const h=await harness(),a=h.api;a.startExpanded();a.resume();const g=a.get(),w=g.weapons[0];a.fire();g.chapter.queue=[];g.chapter.phase='clear';g.chapter.completed=1;a.fixture({hp:30});a.updateWaves(0);assert.equal(w.ammo,5);assert.equal(w.revolver.chambers.filter(c=>c==='live').length,5);assert.equal(w.reserve,60);assert.equal(a.get().health,55);g.chapter.round=4;g.chapter.phase='chapter-clear';g.chapter.completed=5;a.fixture({hp:5});a.updateWaves(0);assert.equal(a.get().health,75);assert.equal(w.ammo,5);assert.equal(a.get().throwingKnives,KNIFE_CAPACITY);a.stop();
});
test('old knife saves remain valid and the new ten-knife belt has a hard capacity',()=>{
 const s={health:80,maxHealth:100,stamina:50,level:1,xp:0,skillPoints:0,damageBonus:1,staminaBonus:1,noiseBonus:1,throwingKnives:3,grenades:0,equipped:{primary:null,secondary:'pistol',tertiary:'melee'},carried:[],weapons:[{id:'pistol',ammo:4,reserve:12}]};assert.equal(validateV2Survivor(s).throwingKnives,3);assert.equal(validateV2Survivor({...s,throwingKnives:10}).throwingKnives,10);assert.throws(()=>validateV2Survivor({...s,throwingKnives:11}));
});
