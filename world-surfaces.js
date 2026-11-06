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
