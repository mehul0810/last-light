import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {applyWorldSurface,weatherSurface} from '../world-surfaces.js';
import {applyHeightFog} from '../cinematic-lighting.js';
import {harness} from './runtime-harness.mjs';

test('world texture scale and fog compose in either order without discarding existing shaders',()=>{
 for(const fogFirst of [false,true]){
  const material=new T.MeshStandardMaterial({map:new T.Texture()});let called=0;
  material.onBeforeCompile=()=>called++;material.customProgramCacheKey=()=> 'original';
  if(fogFirst)applyHeightFog(material);applyWorldSurface(material,{tileMeters:3});if(!fogFirst)applyHeightFog(material);
  const shader={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};material.onBeforeCompile(shader);
  assert.equal(called,1);assert.match(shader.vertexShader,/llSurfaceUv \/= 3\.0000/);assert.match(shader.vertexShader,/instanceMatrix \* llSurfacePosition/);assert.match(shader.fragmentShader,/vLastLightHeight/);
  const key=material.customProgramCacheKey(),compile=material.onBeforeCompile;applyWorldSurface(material);applyHeightFog(material);assert.equal(material.customProgramCacheKey(),key);assert.equal(material.onBeforeCompile,compile);assert.match(key,/original/);
 }
});
test('weathered finishes reuse existing maps without allocating or changing owner textures',()=>{
 const texture=new T.Texture();texture.repeat.set(28,28);const owner=new T.MeshStandardMaterial({map:texture,roughnessMap:new T.Texture()}),metal=new T.MeshStandardMaterial({color:0x454b48,metalness:.7});weatherSurface(metal,owner);
 assert.equal(metal.bumpMap,texture);assert.equal(metal.roughnessMap,owner.roughnessMap);assert.equal(metal.map,null);assert.deepEqual(texture.repeat.toArray(),[28,28]);assert.equal(metal.metalness,.7);
});
test('all twelve playable sectors retain scaled surface detail and haze across transitions',async()=>{
 const h=await harness(),a=h.api;a.startExpanded();a.resume();const reports=[];
 for(let i=0;i<12;i++){
  assert.equal(a.stageChapterEnvironment(i,true),true);let surfaces=0;
  a.get().district.root.traverseVisible(o=>{if(o.isMesh&&o.material?.userData.lastLightWorldSurface){surfaces++;assert.equal(o.material.userData.lastLightHeightFog,true);}});
  assert.ok(surfaces>=3,'chapter '+(i+1)+' has shared surface detail');reports.push(surfaces);
 }
 assert.deepEqual(h.errors,[]);a.stop();
});
