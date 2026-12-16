import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './runtime-harness.mjs';

test('only the authored cache sends the sector SOS and heals once',async()=>{
  const {api,elements}=await harness();
  api.startExpanded();
  api.resume();
  const {interactions,input}=api.get();
  const cache=interactions.find(item=>item.kind==='ammo'&&!item.dropped);
  const {x,z}=cache.position;
  api.fixture({position:[x,0,z-1],hp:55});
  api.collect('ammo');
  assert.equal(api.get().health,55);
  api.aim(cache.object.position);
  input.usePressed=true;
  api.updateInteraction(1/60);
  assert.equal(cache.done,true);
  assert.equal(api.get().health,75);
  assert.match(elements.get('notice').textContent,/SOS SENT/);
  input.usePressed=true;
  api.updateInteraction(1/60);
  assert.equal(api.get().health,75);
  api.stop();
});

test('per-weapon choices change actual game timing without granting locked items',async()=>{
  const {api,elements}=await harness();
  elements.get('arsenalOpen').onclick();
  const select=elements.get('kit-pistol');
  select.value='focus';
  select.onchange();
  api.startExpanded();
  api.resume();
  const {weapons}=api.get();
  api.fixture({simSeconds:1});
  api.fire();
  api.fixture({simSeconds:1.35});
  api.fire();
  assert.equal(weapons[0].ammo,5);
  api.fixture({simSeconds:1.4});
  api.fire();
  assert.equal(weapons[0].ammo,4);
  assert.equal(weapons[2].owned,false);
  assert.equal(api.get().scene.getObjectsByProperty('name','Impact streaks').length,1);
  api.stop();
});

for (const order of [['breaker','ammo'],['ammo','breaker']]) {
  test('Mercer rescue awards one bonus with '+order[0]+' first',async()=>{
    const {api,elements}=await harness();
    api.startExpanded();
    api.resume();
    const g=api.get();
    const reserve=g.weapons[0].reserve;
    for(const kind of order){
      const item=g.interactions.find(i=>i.kind===kind&&!i.dropped);
      const {x,z}=item.position;
      const approach={x,z:z+(kind==='breaker'?1:-1)};
      assert.ok(g.nav.path(g.player.position,approach).length);
      api.fixture({position:[x,0,approach.z]});
      api.aim(item.object.position);
      g.input.usePressed=true;
      api.updateInteraction(1/60);
    }
    assert.match(elements.get('notice').textContent,/LAB TEAM SAFE/);
    assert.equal(g.weapons[0].reserve,reserve+30);
    g.input.usePressed=true;
    api.updateInteraction(1/60);
    assert.equal(g.weapons[0].reserve,reserve+30);
    api.stageChapterEnvironment(1,true);
    assert.equal(g.scene.getObjectByName('Mercer / isolation wing').visible,false);
    api.stop();
  });
}

test('dispatch tasks use live caches, respect pause, pay once and clear on transition',async()=>{
  const {api:a}=await harness();
  a.startExpanded();a.resume();
  for(const index of [1,2,3,4,5,6,7,8,9,10,11]){
    assert.equal(a.stageChapterEnvironment(index,true),true);
    assert.equal(a.fieldTask(),null);
    if(index===9)continue;
    const g=a.get(),cache=g.interactions.find(i=>i.mapIndex===index&&i.kind==='ammo'&&!i.dropped);
    const {x,z}=cache.position;
    a.fixture({position:[x,0,z-1],hp:30});
    assert.equal(cache.action(),true);
    cache.done=true;
    assert.equal(a.get().health,50);
    a.pause();a.tickAssignment(30);a.resume();
    assert.ok(a.fieldTask());
    if([1,5,7,11].includes(index)){
      a.tickAssignment(30);assert.ok(a.fieldTask());
      a.fixture({position:[x,0,z+19]});
    }else if([3,6].includes(index)){
      a.tickAssignment(12);assert.ok(a.fieldTask());
      a.toggleCrouch();a.tickAssignment(4);a.emitNoise(g.player.position,5);
      a.tickAssignment(1);a.tickAssignment(4);assert.ok(a.fieldTask());
    }else{
      a.fixture({position:[x,0,z+8]});a.tickAssignment(11);assert.ok(a.fieldTask());
      a.fixture({position:[x,0,z]});
    }
    a.tickAssignment(12);assert.equal(a.fieldTask(),null);
    a.tickAssignment(12);assert.equal(a.get().health,65);
  }
  a.stop();
});
test('paused world stops redrawing and resumes cleanly',async()=>{
 const {api:a}=await harness();a.startExpanded();a.resume();
 const {renderer}=a.get();
 a.frame(500);a.pause();a.frame(520);
 const count=renderer.renderCalls;
 for(let i=1;i<=60;i++)a.frame(520+i*17);
 assert.equal(renderer.renderCalls,count);
 a.resume();a.frame(1560);assert.equal(renderer.renderCalls,count+1);
 a.stop();
});
