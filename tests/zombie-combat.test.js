import test from 'node:test';
import assert from 'node:assert/strict';
import {ZOMBIES,zombieProfile,BiteSequence,withinBiteArc,hitReaction,locomotionRate,relativeBearing} from '../zombie-combat.js';
test('bite windup is harmless, contact occurs once, then a committed follow-through ends',()=>{
 for(const type of ['drifter','runner','animal']){const p=zombieProfile(type),attack=new BiteSequence(p);assert.equal(attack.tick(p.windup-.001).contact,false);assert.equal(attack.phase,'windup');assert.equal(attack.tick(.002).contact,true);assert.equal(attack.tick(p.strike).contact,false);assert.equal(attack.tick(p.followThrough+1).finished,true);assert.equal(attack.tick(2).contact,false);}
});
test('stepping behind the committed attack avoids its forward bite arc',()=>{
 assert.equal(withinBiteArc({x:0,z:0},{x:0,z:1},0),true);assert.equal(withinBiteArc({x:0,z:0},{x:0,z:-1},0),false);assert.equal(withinBiteArc({x:0,z:0},{x:1,z:0},Math.PI/2),true);
});
test('hit reactions interrupt strong first hits but do not allow automatic-fire stagger locking',()=>{
 assert.equal(hitReaction(ZOMBIES.drifter,29,false,0).stagger,true);assert.equal(hitReaction(ZOMBIES.drifter,29,false,.3).stagger,false);assert.equal(hitReaction(ZOMBIES.runner,29,false,0).stagger,false);assert.equal(hitReaction(ZOMBIES.runner,29,true,0).stagger,true);assert.ok(hitReaction(ZOMBIES.drifter,80,false,0).impulse<=2.6);
});
test('gait playback uses actual movement and damage bearing stays relative to view direction',()=>{
 assert.equal(locomotionRate(ZOMBIES.drifter,0),0);assert.equal(locomotionRate(ZOMBIES.drifter,1.25),1);assert.equal(locomotionRate(ZOMBIES.runner,2.65,'run'),1);assert.equal(locomotionRate(ZOMBIES.runner,2.5,'walk'),1.65);assert.ok(relativeBearing({x:0,z:0},{x:1,z:0},0)<0);
});
