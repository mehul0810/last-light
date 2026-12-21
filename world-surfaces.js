// Metre-scaled surface detail shared by Classic and all Story sectors.
// Reuses the licensed maps already in the game; no extra texture downloads.
export function applyWorldSurface(material, {tileMeters=2}={}) {
  if(!material?.isMeshStandardMaterial||material.userData.lastLightWorldSurface)return material;
  if(!Number.isFinite(tileMeters)||tileMeters<=0)throw new RangeError('Surface tile size must be positive');
  const previous=material.onBeforeCompile,previousKey=material.customProgramCacheKey.bind(material);
  const cacheKey=previousKey();
  material.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 vec4 llSurfacePosition = vec4(position, 1.0);
 vec3 llSurfaceNormal = normal;
 #ifdef USE_INSTANCING
 llSurfacePosition = instanceMatrix * llSurfacePosition;
 // Only direction is needed to select the dominant planar face.
 llSurfaceNormal = mat3(instanceMatrix) * llSurfaceNormal;
 #endif
 llSurfacePosition = modelMatrix * llSurfacePosition;
 llSurfaceNormal = abs(normalize(mat3(modelMatrix) * llSurfaceNormal));
 vec2 llSurfaceUv = llSurfaceNormal.y > 0.5 ? llSurfacePosition.xz : (llSurfaceNormal.x > llSurfaceNormal.z ? llSurfacePosition.zy : llSurfacePosition.xy);
 llSurfaceUv /= ${Number(tileMeters).toFixed(4)};
 #ifdef USE_MAP
 vMapUv = llSurfaceUv;
 #endif
 #ifdef USE_NORMALMAP
 vNormalMapUv = llSurfaceUv;
 #endif
 #ifdef USE_ROUGHNESSMAP
 vRoughnessMapUv = llSurfaceUv;
 #endif
 #ifdef USE_METALNESSMAP
 vMetalnessMapUv = llSurfaceUv;
 #endif
 #ifdef USE_BUMPMAP
 vBumpMapUv = llSurfaceUv;
 #endif
 #ifdef USE_AOMAP
 vAoMapUv = llSurfaceUv;
 #endif`);
  };
  material.customProgramCacheKey=()=>cacheKey+'|world-surface-v1:'+tileMeters;
  material.userData.lastLightWorldSurface={tileMeters};material.needsUpdate=true;return material;
}

export function weatherSurface(material, reference, {tileMeters=2, colorDetail=false}={}) {
  if(!material?.isMeshStandardMaterial||!reference?.map)return material;
  // Borrow maps, retaining the owner and the original finish. Use diffuse grain
  // for shallow bump only; architectural normals do not suit small metal parts.
  material.roughnessMap ||= reference.roughnessMap;
  material.bumpMap ||= reference.map;material.bumpScale=.018;
  if(colorDetail)material.map ||= reference.map;
  return applyWorldSurface(material,{tileMeters});
}

// A small, deterministic depression field, not a painted reflection. The
// seamless map is sampled in world metres, independently of aggregate UVs.
export function buildRainMask(size=128){
 const values=new Uint8Array(size*size);
 const smooth=t=>t*t*(3-2*t);
 const lerp=(a,b,t)=>a+(b-a)*t;
 const hash=(x,z,salt)=>{let n=Math.imul(x+salt,1597334677)^Math.imul(z+79,3812015801);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967295;};
 const noise=(x,z,cells,salt)=>{
  const ax=Math.floor(x*cells),az=Math.floor(z*cells),u=smooth(x*cells-ax),v=smooth(z*cells-az);
  const a=ax%cells,b=az%cells,c=(a+1)%cells,d=(b+1)%cells;
  return lerp(lerp(hash(a,b,salt),hash(c,b,salt),u),lerp(hash(a,d,salt),hash(c,d,salt),u),v);
 };
 for(let z=0;z<size;z++)for(let x=0;x<size;x++){
  const u=(x+.5)/size,v=(z+.5)/size;
  const depressions=.68*noise(u,v,8,21)+.23*noise(u,v,21,73)+.09*noise(u,v,47,59);
  values[x+z*size]=Math.round(255*smooth(Math.max(0,Math.min(1,(depressions-.48)/.32))));
 }
 return values;
}

export function rainfallSurfaceStrength({rain=0,indoor=false}={},quality='medium'){
 // Low retains the original material and skips the wet-mask sample.
 if(indoor||quality==='low'||!Number.isFinite(rain))return 0;
 // The surface remains wet during drizzle, not only at peak rainfall.
 return Math.sqrt(Math.max(0,Math.min(1,rain)));
}

import {createGroundLight} from "./ground-light.js";
export function createRainFilm(T){
 const ground=createGroundLight(T);
 const size=128;
 const mask=new T.DataTexture(buildRainMask(size),size,size,T.RedFormat,T.UnsignedByteType);
 mask.name='Last Light / original rain depressions';
 mask.wrapS=mask.wrapT=T.RepeatWrapping;
 mask.minFilter=T.LinearMipmapLinearFilter;mask.magFilter=T.LinearFilter;
 mask.generateMipmaps=true;mask.needsUpdate=true;
 const wetness={value:0},wetMap={value:mask};
 const applied=new WeakSet();
 return {
  apply(material){
   if(!material?.isMeshStandardMaterial||applied.has(material))return material;
   applied.add(material);
   const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
   material.onBeforeCompile=function(shader,renderer){
    previous.call(this,shader,renderer);
    shader.uniforms.llWetness=wetness;shader.uniforms.llWetMask=wetMap;
    shader.vertexShader=shader.vertexShader
     .replace('#include <common>','#include <common>\nvarying vec2 vLlRainXZ;')
     .replace('#include <project_vertex>',`#include <project_vertex>
 vec4 llRainWorld = vec4(transformed, 1.0);
 #ifdef USE_INSTANCING
  llRainWorld = instanceMatrix * llRainWorld;
 #endif
 vLlRainXZ = (modelMatrix * llRainWorld).xz;`);
    shader.fragmentShader=shader.fragmentShader
     .replace('#include <common>','#include <common>\nvarying vec2 vLlRainXZ;\nuniform float llWetness;\nuniform sampler2D llWetMask;')
     .replace('#include <map_fragment>',`#include <map_fragment>
 float llWetFilm = 0.0;
 if (llWetness > 0.0) {
  float llDepression = texture2D(llWetMask, vLlRainXZ / vec2(29.0, 41.0)).r;
  llWetFilm = smoothstep(0.14, 0.79, llDepression + llWetness * 0.23) * llWetness;
 }
 diffuseColor.rgb *= mix(vec3(1.0), vec3(0.57, 0.62, 0.65), llWetFilm);`)
     .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor = mix(roughnessFactor, min(roughnessFactor, 0.20), llWetFilm);`)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 if (llWetFilm > 0.0) normal = normalize(mix(normal, nonPerturbedNormal, llWetFilm * 0.78));`);
    ground.patch(shader);
   };
   material.customProgramCacheKey=()=>key+'|rain-film-v1';
   material.needsUpdate=true;return material;
  },
  update(weather,quality){wetness.value=rainfallSurfaceStrength(weather,quality);},
  bake:ground.bake,
  dispose(){mask.dispose();ground.dispose();}
 };
}
