import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {applyWorldSurface,weatherSurface,buildRainMask,createRainFilm,rainfallSurfaceStrength} from '../world-surfaces.js';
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


test('rain film uses a bounded deterministic data map, keeps dry pockets and costs one sample',()=>{
 const pixels=buildRainMask();
 assert.deepEqual(buildRainMask(),pixels);
 assert.equal(pixels.byteLength,16384);
 assert.ok(pixels.filter(x=>x===0).length>pixels.length/3);
 assert.ok(pixels.filter(x=>x>170).length>pixels.length/10);
 const film=createRainFilm(T),material=new T.MeshStandardMaterial({map:new T.Texture()});
 applyHeightFog(film.apply(applyWorldSurface(material,{tileMeters:3})));
 const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
 material.onBeforeCompile(shader);
 const {llWetness,llWetMask}=shader.uniforms;
 assert.equal(llWetMask.value.colorSpace,T.NoColorSpace);
 assert.equal(llWetMask.value.wrapS,T.RepeatWrapping);
 assert.equal(llWetMask.value.minFilter,T.LinearMipmapLinearFilter);
 assert.match(shader.vertexShader,/instanceMatrix \* llRainWorld/);
 assert.match(shader.vertexShader,/llSurfaceUv \/= 3\.0000/);
 assert.match(shader.fragmentShader,/vLastLightHeight/);
 assert.match(shader.fragmentShader,/normal, nonPerturbedNormal/);
 assert.equal(shader.fragmentShader.match(/texture2D\(llWetMask/g).length,1);
 assert.match(shader.fragmentShader,/if \(llWetness > 0\.0\)/);
 assert.match(material.customProgramCacheKey(),/world-surface.*rain-film.*height-haze/);
 const compile=material.onBeforeCompile;film.apply(material);assert.equal(material.onBeforeCompile,compile);
 film.update({rain:.25},'medium');assert.equal(llWetness.value,.5);
 film.update({rain:1},'low');assert.equal(llWetness.value,0);
 film.update({rain:1,indoor:true},'high');assert.equal(llWetness.value,0);
 film.update({rain:1,sheltered:true},'high');assert.equal(llWetness.value,1,'seeing outside from shelter must not dry the street');
 assert.equal(rainfallSurfaceStrength({rain:Infinity}),0);
 assert.equal(rainfallSurfaceStrength({rain:-1}),0);
 let disposals=0;llWetMask.value.addEventListener('dispose',()=>disposals++);
 film.dispose();assert.equal(disposals,1);
});

test('canonical player frame updates only outdoor materials and keeps chapter sky reflection aligned',async()=>{
 const h=await harness(),a=h.api,g=a.get();
 assert.equal(g.scene.environment,g.scene.background);
 assert.equal(g.scene.background.mapping,T.EquirectangularReflectionMapping);
 a.startExpanded();a.resume();a.frame(1100);
 const surfaces=new Set();
 g.district.root.traverseVisible(o=>{
  if(o.isMesh&&o.material?.customProgramCacheKey().includes('rain-film'))surfaces.add(o.material);
 });
 assert.equal(surfaces.size,2,'shared asphalt and exterior apron only');
 const uniforms=[];
 for(const mat of surfaces){
  const s={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
  mat.onBeforeCompile(s);uniforms.push(s.uniforms);
 }
 assert.equal(uniforms[0].llWetMask,uniforms[1].llWetMask);
 assert.ok(uniforms[0].llWetness.value>0);
 const initialVersion=g.scene.environment.version;
 assert.equal(a.stageChapterEnvironment(6,true),true);
 assert.ok(g.scene.environment.version>initialVersion,'entering Dead Station invalidates the old sky');
 assert.equal(g.scene.environment,g.scene.background);
 a.frame(1150);assert.equal(uniforms[0].llWetness.value,0,'indoors do not adopt outdoor rain');
 assert.deepEqual(h.errors,[]);a.stop();
});
