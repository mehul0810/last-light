// Original single-pass height-aware haze. No post-processing/render targets.
export function heightFogFactor(depth,height,near=26,far=110){const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};return 1-(1-smooth(near,far,depth))*(1-smooth(14,80,depth)*.24*Math.exp(-Math.max(0,height)*1.3));}
const patched=new WeakSet();
export function applyHeightFog(material){
 if(!material||!material.isMeshStandardMaterial||patched.has(material))return;
 material.userData.lastLightHeightFog=true;patched.add(material);
 const previous=material.onBeforeCompile,previousKey=material.customProgramCacheKey();
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  shader.vertexShader=shader.vertexShader.replace('#include <fog_pars_vertex>','#include <fog_pars_vertex>\n#ifdef USE_FOG\nvarying float vLastLightHeight;\n#endif').replace('#include <fog_vertex>',`#include <fog_vertex>
#ifdef USE_FOG
 vec4 lastLightWorld = vec4(transformed, 1.0);
 #ifdef USE_INSTANCING
  lastLightWorld = instanceMatrix * lastLightWorld;
 #endif
 vLastLightHeight = (modelMatrix * lastLightWorld).y;
#endif`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n#ifdef USE_FOG\nvarying float vLastLightHeight;\n#endif').replace('#include <fog_fragment>',`#ifdef USE_FOG
 #ifdef FOG_EXP2
  float lastLightFar = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
 #else
  float lastLightFar = smoothstep(fogNear, fogFar, vFogDepth);
 #endif
 // Cool the shadow toe and warm sunlit midtones after tone mapping.
 float llValue = dot(gl_FragColor.rgb, vec3(.2126,.7152,.0722));
 vec3 llGrade = mix(vec3(.88,.98,1.08),vec3(1.07,1.01,.93),smoothstep(.10,.68,llValue));
 float llContact = smoothstep(0.01,0.6,vLastLightHeight);
 float llWall = 1.0 - abs((vec4(normal,0.0) * viewMatrix).y);
 gl_FragColor.rgb *= llGrade * (1.0 - .28 * llWall * (1.0 - llContact));
 float lastLightLow = smoothstep(14.0, 80.0, vFogDepth) * 0.24 * exp(-max(0.0, vLastLightHeight) * 1.3);
 gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, 1.0 - (1.0 - lastLightFar) * (1.0 - lastLightLow));
#endif`);
 };
 material.customProgramCacheKey=()=>previousKey+'|last-light-height-haze-v1';material.needsUpdate=true;
}
