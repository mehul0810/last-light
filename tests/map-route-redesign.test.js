import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {EXPANDED_BOUNDS,EXPANDED_SECTORS,createExpandedMapBlockout} from '../expanded-map-blockouts.js';
import {ROUTE_LAYOUTS} from '../chapter-route-layouts.js';
import {RELAYS} from '../signal-nine.js';
import {expandedChapterSupplies} from '../campaign-v2-supplies.js';
import {CollisionWorld,GridNavigation} from '../survival-sim.js';

function fixture(id){
 const sector=EXPANDED_SECTORS.find(s=>s.id===id),material=new T.MeshBasicMaterial(),colliders=[];
 const map=createExpandedMapBlockout(T,{sector,root:new T.Group(),materials:{concrete:material,floor:material},colliders});
 for(const c of colliders)c.disabled=false;
 const world=new CollisionWorld(EXPANDED_BOUNDS,colliders);
 return {sector,map,world,dispose(){map.dispose();material.dispose();}};
}
// GridNavigation snaps blocked endpoints and checks nodes rather than edges.
// Verify the actual continuous route, including its exact start and finish.
function assertRoute(world,nav,from,to,radius,height,label){
 for(const p of [from,to])assert.ok(world.free(p.x,p.z,radius,height),label+' endpoint '+JSON.stringify(p));
 const path=nav.path(from,to);assert.ok(path.length||nav.nearest(from)===nav.nearest(to),label+' connected grid '+JSON.stringify(to));
 const points=[from,nav.point(nav.nearest(from)),...path,to];
 for(let i=1;i<points.length;i++)assert.ok(world.routeClear(points[i-1],points[i],radius,height),label+' segment '+JSON.stringify([points[i-1],points[i]]));
 return points;
}
for(const id of Object.keys(ROUTE_LAYOUTS)){
 test(id+' has continuously traversable survivor and full-size Warden routes',()=>{
  const f=fixture(id),{world,sector,map}=f,arrival={x:0,z:-36};
  try{
   for(const [radius,height,kind] of [[.32,1.78,'survivor'],[.46,2.5,'Warden']]){
    const nav=new GridNavigation(EXPANDED_BOUNDS,(x,z)=>world.free(x,z,radius,height));
    for(const p of [...sector.anchors,...sector.spawns,...map.shelters.map(s=>s.approach)])assertRoute(world,nav,arrival,p,radius,height,id+' '+kind);
   }
   const nav=new GridNavigation(EXPANDED_BOUNDS,(x,z)=>world.free(x,z,.32,1.78));
   const supplies=expandedChapterSupplies(sector.chapter,{isFree:(x,z,r)=>world.free(x,z,r,1.78),hasWeapon:()=>false});
   assert.ok(supplies.some(s=>s.kind==='ammo'));
   assert.equal(supplies.some(s=>s.kind==='grenade'),sector.chapter>=5,'grenade pickups unlock in chapter five');
   for(const p of supplies)assertRoute(world,nav,arrival,p,.32,1.78,id+' supply '+p.kind);
   for(const s of map.shelters){
    const a={x:s.hatch.x-s.direction*.9,z:s.hatch.z},b={x:s.hatch.x+s.direction*.9,z:s.hatch.z};
    for(const p of [a,b])assert.ok(world.free(p.x,p.z,.3,.8),id+' hatch endpoint');
    assert.ok(world.routeClear(a,b,.3,.8),id+' hound crossing');
    assert.equal(world.free(s.hatch.x,s.hatch.z,.3,1.78),false,id+' standing hatch');
    assert.equal(world.free(s.door.position.x,s.door.position.z,.3,1.78),false,id+' closed door');
    s.door.blocker.disabled=true;
    assert.ok(world.routeClear(s.approach,s.entry,.3,1.78),id+' opened door crossing');
    s.door.blocker.disabled=false;
   }
  }finally{f.dispose();}
 });
}
test('Underground requires bends and connects both branches instead of retaining a straight avenue',()=>{
 const f=fixture('underground');try{const {world}=f,nav=new GridNavigation(EXPANDED_BOUNDS,(x,z)=>world.free(x,z,.46,2.5));
 assert.equal(world.routeClear({x:0,z:-36},{x:0,z:22},.46,2.5),false);
 assert.equal(world.free(0,-20,.46,2.5),false);
 for(const x of [-17,17])assertRoute(world,nav,{x:0,z:-36},{x,z:22},.46,2.5,'Underground branch '+x);
 assert.ok(world.routeClear({x:-5,z:-1},{x:17,z:-1},.46,2.5),'middle cross-link');
 }finally{f.dispose();}
});
test('Dead Station train bodies require the three authored cross-platform passages',()=>{
 const f=fixture('dead-station');try{const {world}=f;
 for(const z of [-36,-8,23])assert.ok(world.routeClear({x:-20,z},{x:20,z},.46,2.5),'crossing '+z);
 for(const z of [-22,7])assert.equal(world.routeClear({x:-20,z},{x:20,z},.46,2.5),false,'train body '+z);
 for(const x of [-20,0,20])assert.ok(world.routeClear({x,z:-36},{x,z:23},.46,2.5),'parallel platform '+x);
 }finally{f.dispose();}
});
test('Signal Nine has two continuous ring routes and three reachable relay zones with clear panel rays',()=>{
 const f=fixture('signal-nine');try{const {world}=f,nav=new GridNavigation(EXPANDED_BOUNDS,(x,z)=>world.free(x,z,.46,2.5));
 assert.equal(world.routeClear({x:0,z:-36},{x:0,z:15},.46,2.5),false,'transmitter core blocks straight shortcut');
 for(const x of [-12,12])for(const [a,b] of [[{x:0,z:-24},{x,z:-24}],[{x,z:-24},{x,z:15}],[{x,z:15},{x:0,z:15}]])assert.ok(world.routeClear(a,b,.46,2.5),'ring segment '+JSON.stringify([a,b]));
 assert.ok(RELAYS[0].x<0&&RELAYS[1].x>0&&RELAYS[2].z>15,'three separate relay yards');
 for(const r of RELAYS){const approach={x:r.x,z:r.z-1.4};assertRoute(world,nav,{x:0,z:-36},approach,.46,2.5,'relay '+r.id);assert.ok(world.visible({...approach,y:1.68},{x:r.x,y:1.25,z:r.z}),'panel ray '+r.id);}
 }finally{f.dispose();}
});
