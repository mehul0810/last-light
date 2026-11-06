import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './runtime-harness.mjs';

test('chapter-twelve Warden wardrobe keeps all hoses and growths inside bounded shared batches',async()=>{
 const h=await harness(),a=h.api;a.startExpanded();a.resume();a.fixture({clearEnemies:true});
 for(let i=0;i<12;i++)a.spawn({x:(i%4)*3-5,z:-30-Math.floor(i/4)*4},'boss');
 for(let i=0;i<13;i++)a.spawn({x:(i%4)*3-5,z:-10-Math.floor(i/4)*4},'brute');
 const g=a.get();g.zombieWardrobe.update(g.enemies);const d=g.zombieWardrobe.diagnostics();
 assert.equal(d.skinnedActors,25);assert.equal(d.hoseParts,24);assert.equal(d.growthParts,72);assert.equal(d.badgeParts,25);assert.equal(d.overflow,0);assert.ok(d.calls<=6);
 for(const e of g.enemies){let triangles=0;e.visual.traverse(m=>{if(m.isSkinnedMesh)triangles+=m.geometry.index.count/3;});assert.ok(triangles<4000,'base actor mesh budget is unchanged');}
 assert.ok([...h.assetPaths].some(p=>p.endsWith('/assets/zombies/surfaces/scarred-skin.webp')));assert.ok([...h.assetPaths].some(p=>p.endsWith('/assets/sky/storm-dusk.webp')));a.stop();
});

test('all six variants keep finite animated anatomy and readable hit regions after the visual changes',async()=>{
 const h=await harness(),a=h.api,T=h.THREE;a.start();a.resume();a.fixture({clearEnemies:true,position:[0,0,-40]});
 for(const type of ['drifter','runner','brute','stalker','animal','boss']){
  const e=a.spawn({x:3,z:-34},type,true);e.root.rotation.y=Math.PI;
  for(const clip of ['idle','walk','run','attack1_l','hurt','dead1']){
   a.playAnimation(e,clip,false,0);for(const t of [.05,.2,.45]){e.mixer.update(t);a.updateEnemy(e,.001);e.root.updateMatrixWorld(true);e.visual.traverse(m=>{if(m.isSkinnedMesh)assert.ok(m.matrixWorld.elements.every(Number.isFinite));});}
  }
  assert.ok(a.enemyBodyBounds(e).getSize(new T.Vector3()).length()>0);assert.ok(a.headPosition(e).toArray().every(Number.isFinite));
 }
 assert.deepEqual(h.errors,[]);a.stop();
});
