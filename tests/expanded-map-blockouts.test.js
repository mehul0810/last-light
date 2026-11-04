import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../vendor/three.module.js';
import {EXPANDED_BOUNDS,EXPANDED_SECTORS,createExpandedMapBlockout} from '../expanded-map-blockouts.js';
import {CollisionWorld,GridNavigation} from '../survival-sim.js';
test('nine new sector blockouts have distinct colliders and a clear connected route',()=>{
 assert.equal(EXPANDED_SECTORS.length,9);assert.equal(new Set(EXPANDED_SECTORS.map(s=>s.id)).size,9);assert.equal(new Set(EXPANDED_SECTORS.map(s=>JSON.stringify(s.layout))).size,9);
 const mat=new T.MeshBasicMaterial(),root=new T.Group();
 for(const sector of EXPANDED_SECTORS){const colliders=[],map=createExpandedMapBlockout(T,{sector,root,materials:{concrete:mat,floor:mat},colliders});assert.equal(map.group.visible,false);for(const c of colliders)c.disabled=false;const world=new CollisionWorld(EXPANDED_BOUNDS,colliders);for(const [x,z]of [[0,-36],[0,-10],[0,20]])assert.equal(world.free(x,z,.46,2.5),true,sector.id+' approach must fit a Warden');const nav=new GridNavigation(EXPANDED_BOUNDS,(x,z,r)=>world.free(x,z,r,2.5));assert.ok(nav.path({x:0,z:-36},{x:0,z:20}).length,sector.id+' northbound path');map.dispose();}
 mat.dispose();
});
