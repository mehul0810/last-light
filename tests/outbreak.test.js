import test from 'node:test';
import assert from 'node:assert/strict';
import {Outbreak,CONVERSION_SECONDS} from '../outbreak.js';
test('bite converts a civilian exactly at 15 seconds and only once',()=>{const o=new Outbreak(),p=o.add('person',0,0);assert.equal(o.bite(p),true);assert.equal(o.bite(p),false);assert.deepEqual(o.tick(CONVERSION_SECONDS-.001).converted,[]);assert.equal(p.alive,true);assert.deepEqual(o.tick(.001).converted,[p]);assert.equal(o.conversions,1);assert.deepEqual(o.tick(1).converted,[]);});
test('serum before the deadline saves a person and avatar',()=>{const o=new Outbreak(),p=o.add('animal',0,0);o.bite(p);o.biteAvatar();o.tick(14.999);assert.equal(o.cure(p),true);assert.equal(o.cureAvatar(),true);assert.equal(o.tick(1).avatarConverted,false);assert.equal(p.alive,true);assert.equal(o.rescued,1);});
test('avatar conversion is immediate at the boundary',()=>{const o=new Outbreak();o.biteAvatar();assert.equal(o.tick(14.9).avatarConverted,false);assert.equal(o.tick(.1).avatarConverted,true);assert.equal(o.cureAvatar(),false);});
