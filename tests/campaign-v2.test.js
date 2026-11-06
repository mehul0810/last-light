import test from 'node:test';
import assert from 'node:assert/strict';
import {ACTS,CHAPTERS_V2,ROUNDS_V2,TOTAL_KILLS_V2} from '../campaign-v2.js';
import {ROUNDS} from '../chapter.js';

test('expanded campaign specifies four acts and twelve ordered chapters without changing the live season',()=>{
 assert.deepEqual(ACTS.map(a=>a.chapters.length),[3,3,3,3]);
 assert.deepEqual(CHAPTERS_V2.map(c=>c.title),['Mercer Lab','Blackwater Streets','Containment','Silent District','Underground','Floodline','Dead Station','Ashfall','Outskirts','Signal Nine','Siege','Last Light']);
 assert.equal(ROUNDS_V2.length,60);assert.equal(ROUNDS.length,15);
 for(let i=0;i<15;i++)assert.deepEqual(ROUNDS_V2[i].composition,ROUNDS[i].composition);
 assert.equal(TOTAL_KILLS_V2,ROUNDS_V2.reduce((s,w)=>s+w.total,0));
});
test('each chapter uses five bounded waves, increasing hounds and its chapter number of Wardens',()=>{
 for(let chapter=0;chapter<12;chapter++)for(let wave=0;wave<5;wave++){
  const round=ROUNDS_V2[chapter*5+wave];assert.equal(round.chapterIndex,chapter);assert.equal(round.waveIndex,wave);
  assert.equal(round.composition.boss||0,wave===4?chapter+1:0);
  assert.equal(round.composition.animal||0,wave===2?2*(chapter+1):wave===3?2*(chapter+2):0);
  assert.ok(round.cap<=18&&round.touchCap<=14&&round.interval>=.55);
  assert.equal(round.total,Object.values(round.composition).reduce((a,b)=>a+b,0));
 }
});

test('expanded campaign runs all 60 queues and gates each chapter without changing v1',async()=>{
 const {createExpandedCampaign}=await import('../campaign-v2.js');
 const campaign=createExpandedCampaign({seed:7});
 assert.equal(campaign.begin(),true);let id=0;
 for(let round=0;round<60;round++){
  assert.equal(campaign.round,round);const expected=ROUNDS_V2[round],observed={};let wardenPositions=[];
  while(campaign.queue.length){const type=campaign.tick(99);assert.ok(type);observed[type]=(observed[type]||0)+1;if(type==='boss')wardenPositions.push(id);assert.ok(campaign.spawnedEnemy(++id));assert.ok(campaign.killedEnemy(id));}
  assert.deepEqual(observed,expected.composition);assert.equal(campaign.completed,round+1);
  for(let i=1;i<wardenPositions.length;i++)assert.ok(wardenPositions[i]-wardenPositions[i-1]>1,'Wardens are staggered among other enemies');
  if(round===59){assert.equal(campaign.phase,'complete');break;}
  if((round+1)%5===0){assert.equal(campaign.phase,'chapter-clear');assert.equal(campaign.begin(),false);assert.equal(campaign.nextChapter(),true);campaign.tick(3);}else{assert.equal(campaign.phase,'clear');assert.equal(campaign.begin(),true);}
 }
 assert.equal(campaign.chaptersCompleted,12);
});

test('v2 scores are separately validated and preserve the v1 scoring season',async()=>{
 const {V2_SEASON,validateV2Result}=await import('../campaign-v2-scoring.js');
 const {SEASON,validateResult}=await import('../scoring.js');
 assert.notEqual(V2_SEASON,SEASON);
 const result={kills:TOTAL_KILLS_V2,rounds:60,won:true,health:50,seconds:TOTAL_KILLS_V2};
 assert.equal(validateV2Result(result,TOTAL_KILLS_V2).score,TOTAL_KILLS_V2*100+60*500+2250);assert.equal(validateV2Result(result,86400*3).score,TOTAL_KILLS_V2*100+60*500+2250);
 assert.throws(()=>validateResult(result,TOTAL_KILLS_V2));
 assert.throws(()=>validateV2Result({...result,kills:TOTAL_KILLS_V2-1},TOTAL_KILLS_V2));
 assert.throws(()=>validateV2Result({...result,seconds:1},TOTAL_KILLS_V2));
 assert.throws(()=>validateV2Result({...result,seconds:TOTAL_KILLS_V2},1));
});

test('checkpoint storage accepts only cleared chapter boundaries and resumes without repeat rewards',async()=>{
 const {createExpandedCampaign}=await import('../campaign-v2.js');
 const {createV2Checkpoints,V2_CHECKPOINT_KEY}=await import('../campaign-v2-checkpoints.js');
 const values=new Map(),storage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};
 const validateSurvivor=s=>{if(!s||!Number.isInteger(s.health)||s.health<1||s.health>100)throw Error();return {health:s.health};};
 const checkpoints=createV2Checkpoints({storage,validateSurvivor}),campaign=createExpandedCampaign({seed:23});
 campaign.begin();assert.equal(checkpoints.save(campaign,{kills:0,seconds:0,survivor:{health:90}}).ok,false);
 let id=0,kills=0;for(let round=0;round<5;round++){while(campaign.queue.length){campaign.tick(99);campaign.spawnedEnemy(++id);campaign.killedEnemy(id);kills++;}campaign.claimReward();if(round<4)campaign.begin();}
 assert.equal(checkpoints.save(campaign,{kills,seconds:kills,survivor:{health:70}}).ok,true);
 const saved=values.get(V2_CHECKPOINT_KEY);assert.equal(checkpoints.save(campaign,{kills:kills+1,seconds:kills,survivor:{health:70}}).ok,false);assert.equal(values.get(V2_CHECKPOINT_KEY),saved);
 const restored=checkpoints.restore();assert.equal(restored.checkpoint.survivor.health,70);assert.equal(restored.campaign.phase,'chapter-clear');assert.equal(restored.campaign.claimReward(),false);assert.equal(restored.campaign.nextChapter(),true);assert.equal(restored.campaign.round,5);assert.equal(restored.campaign.seed,23);assert.equal(checkpoints.restore({touch:true}).campaign.touch,true);
 values.set(V2_CHECKPOINT_KEY,'invalid');assert.ok(checkpoints.read().error);assert.equal(values.get(V2_CHECKPOINT_KEY),'invalid');
 assert.throws(()=>createV2Checkpoints({storage}));
});

test('planned expanded armory starts small and introduces weapons in later chapters',async()=>{
 const {ARMORY_V2,STARTER_EQUIPMENT,discoveredByChapter}=await import('../campaign-v2-armory.js');
 assert.deepEqual(STARTER_EQUIPMENT,['pistol','melee']);
 assert.deepEqual(discoveredByChapter(1).map(w=>w.id).sort(),['melee','pistol','rifle']);
 assert.ok(ARMORY_V2.filter(w=>w.type==='automatic').length>=2);
 assert.ok(ARMORY_V2.filter(w=>w.type==='pistol').length>=2);
 assert.ok(ARMORY_V2.some(w=>w.type==='grenade'&&w.chapter>1));
 assert.equal(new Set(ARMORY_V2.map(w=>w.id)).size,ARMORY_V2.length);
 assert.ok(ARMORY_V2.every(w=>w.chapter>=1&&w.chapter<=12&&w.capacity>=0&&w.reserve>=0));
});

test('checkpoint storage handles blocked and corrupt device storage without deleting it',async()=>{
 const {createV2Checkpoints,V2_CHECKPOINT_KEY}=await import('../campaign-v2-checkpoints.js');
 let raw='{bad json';const storage={getItem:()=>raw,setItem:()=>{throw Error('storage full');}};
 const cp=createV2Checkpoints({storage,validateSurvivor:s=>s});
 assert.ok(cp.read().error);assert.equal(raw,'{bad json');
 const {createExpandedCampaign}=await import('../campaign-v2.js');const campaign=createExpandedCampaign({seed:1});
 campaign.round=4;campaign.completed=5;campaign.rewarded=5;campaign.phase='chapter-clear';const kills=ROUNDS_V2.slice(0,5).reduce((s,w)=>s+w.total,0);
 assert.equal(cp.save(campaign,{kills,seconds:kills,survivor:{health:80}}).ok,false);assert.equal(raw,'{bad json');assert.match(V2_CHECKPOINT_KEY,/campaign-v2/);
});

test('expanded survivor checkpoint validates and copies equipment, ammunition and survival state',async()=>{
 const {validateV2Survivor}=await import('../campaign-v2-survivor.js');
 const state={health:80,maxHealth:100,stamina:50,level:2,xp:12,skillPoints:1,damageBonus:1,staminaBonus:.8,noiseBonus:1,throwingKnives:3,grenades:1,equipped:{primary:'rifle',secondary:'pistol',tertiary:'melee'},carried:['service-pistol'],weapons:[{id:'pistol',ammo:4,reserve:12},{id:'service-pistol',ammo:9,reserve:12},{id:'rifle',ammo:20,reserve:40}]};
 const saved=validateV2Survivor(state);state.carried.push('smg');assert.deepEqual(saved.carried,['service-pistol']);
 assert.throws(()=>validateV2Survivor({...saved,health:0}));
 assert.throws(()=>validateV2Survivor({...saved,carried:['pistol']}));
 assert.throws(()=>validateV2Survivor({...saved,equipped:{...saved.equipped,primary:'pistol'}}));
 assert.throws(()=>validateV2Survivor({...saved,weapons:[{id:'pistol',ammo:100,reserve:0}]}));
});

test('checkpoint round-trip preserves a usable survivor loadout',async()=>{
 const {createV2Checkpoints}=await import('../campaign-v2-checkpoints.js');
 const {validateV2Survivor}=await import('../campaign-v2-survivor.js');
 const {createExpandedCampaign}=await import('../campaign-v2.js');
 let raw=null;const storage={getItem:()=>raw,setItem:(_key,value)=>{raw=value;}};
 const checkpoints=createV2Checkpoints({storage,validateSurvivor:validateV2Survivor}),campaign=createExpandedCampaign({seed:23});
 campaign.round=9;campaign.completed=10;campaign.rewarded=10;campaign.phase='chapter-clear';
 const kills=ROUNDS_V2.slice(0,10).reduce((s,w)=>s+w.total,0);
 const survivor={health:90,maxHealth:120,stamina:80,level:4,xp:8,skillPoints:2,damageBonus:1.15,staminaBonus:.8,noiseBonus:1,throwingKnives:2,grenades:0,equipped:{primary:null,secondary:'service-pistol',tertiary:'melee'},carried:['pistol'],weapons:[{id:'pistol',ammo:2,reserve:14},{id:'service-pistol',ammo:8,reserve:17}]};
 const run={deviceId:'device-123',startedAt:100000,siteRunId:'site-run-123'};assert.equal(checkpoints.save(campaign,{kills,seconds:kills,survivor,run}).ok,true);
 const restored=checkpoints.restore();assert.deepEqual(restored.checkpoint.survivor,survivor);assert.deepEqual(restored.checkpoint.run,run);assert.equal(restored.campaign.nextChapter(),true);assert.equal(restored.campaign.current.chapterIndex,2);
});

test('HUD can draw twelve compact chapter marks without affecting the legacy default',async()=>{
 const {CombatHUD}=await import('../combat-hud.js');function marks(totalChapters){let start;const lines=[],context=new Proxy({moveTo:(x,y)=>{start={x,y};},lineTo:(x,y)=>{if(start?.y===88&&y===88)lines.push([start.x,x]);}},{get:(o,k)=>o[k]||(()=>{}),set:()=>true});const canvas={width:0,height:0,getContext:()=>context};new CombatHUD(canvas).draw({width:900,height:600,ratio:1,touch:false,health:100,maxHealth:100,stamina:100,stance:'WALK',pack:0,weapon:'PISTOL',ammo:'6',ammoValue:6,reserve:24,capacity:6,action:'READY',chapter:1,chapterTitle:'Mercer Lab',totalChapters,wave:1,phase:'active',kills:0,alive:1,inbound:9});return lines;}
 assert.equal(marks(undefined).length,3);assert.equal(marks(12).length,12);
});
