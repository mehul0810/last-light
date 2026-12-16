// Original local weather: cosmetic only. No wall clock, network, gameplay RNG,
// collision changes, AI visibility changes or per-frame GPU allocations.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>t*t*(3-2*t);
const mod=(n,m)=>(n%m+m)%m;
const hash=s=>{let n=2166136261;for(const c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;};
export const WEATHER_BUDGET=Object.freeze({low:240,medium:640,high:1200});
const FRONTS=[[0,.24],[35,.58],[70,1],[104,.8],[145,.28],[178,.02],[210,.24]];

export function weatherAt(seconds,id='breach',seed=0){
 const time=Math.max(0,Number.isFinite(seconds)?seconds:0),h=hash(id+':'+seed),offset=id==='breach'?0:h%47;
 const t=time+offset,phase=mod(t,210),cycle=Math.floor(t/210);
 let i=0;while(i<FRONTS.length-2&&phase>=FRONTS[i+1][0])i++;
 const [a,r0]=FRONTS[i],[b,r1]=FRONTS[i+1],strength=mix(r0,r1,smooth((phase-a)/(b-a)));
 const indoor=id==='underground',dry=id==='ashfall',dawn=id==='dawn';
 const rain=indoor?0:id==='signal-nine'?.32+strength*.68:strength*(dry?.3:dawn?.55:1),gust=(Math.sin(time*.19+h)*.5+.5);
 const wind=indoor?0:.18+strength*.58+gust*.14,angle=h*.01+Math.sin(time*.009)*.45;
 // One soft cloud-light pulse, then distant thunder, per 210-second front.
 const strike=cycle*210+78+(h%12)-offset,age=time-strike;
 const flash=!indoor&&!dry&&!dawn&&age>=0&&age<.85?Math.sin(Math.PI*age/.85)**2:0;
 return {time,rain,wind,windX:Math.cos(angle)*wind,windZ:Math.sin(angle)*wind,
  // Integrate steady drift plus bounded gust displacement. Multiplying the
  // current gust/rain strength by elapsed time would accelerate old sessions.
  driftX:Math.cos(h*.01)*time*1.7-Math.cos(time*.31+h)*.8,
  driftZ:Math.sin(h*.01)*time*1.7+Math.sin(time*.23+h)*.8,
  flash,thunderAt:!indoor&&!dry&&!dawn?strike+2.4:Infinity,indoor,label:indoor?'UNDERGROUND':rain>.75?'STORM':rain>.38?'RAIN':rain>.10?'LIGHT RAIN':'CLEARING'};
}

// One metre roof grid, built only on chapter entry. Include room interiors as
// well as solid roofs so a doorway or low hatch never admits overhead rain.
export function createRainCover(bounds,colliders=[],shelters=[]){
 const step=.75,w=Math.ceil((bounds.maxX-bounds.minX)/step),d=Math.ceil((bounds.maxZ-bounds.minZ)/step),heights=new Float32Array(w*d);
 function fill(box,height){
  const x0=clamp(Math.floor((box.minX-bounds.minX)/step),0,w-1),x1=clamp(Math.floor((box.maxX-bounds.minX)/step),0,w-1);
  const z0=clamp(Math.floor((box.minZ-bounds.minZ)/step),0,d-1),z1=clamp(Math.floor((box.maxZ-bounds.minZ)/step),0,d-1);
  for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){const k=z*w+x;heights[k]=Math.max(heights[k],height);}
 }
 for(const c of colliders)if(!c.disabled&&!c.door&&!c.skyOpen&&c.maxY>.3)fill(c,c.maxY);
 for(const s of shelters)fill(s,3.2);
 return {heightAt(x,z){const ix=Math.floor((x-bounds.minX)/step),iz=Math.floor((z-bounds.minZ)/step);return ix<0||iz<0||ix>=w||iz>=d?0:heights[iz*w+ix];},cells:heights.length};
}

export function createDynamicWeather(T,scene){
 const root=new T.Group();root.name='Dynamic weather';scene.add(root);
 const max=WEATHER_BUDGET.high,positions=new Float32Array(max*6),splashPositions=new Float32Array(48*12);
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));geometry.setDrawRange(0,0);
 const material=new T.LineBasicMaterial({color:0xc2d2d8,transparent:true,opacity:.27,depthWrite:false});
 const rain=new T.LineSegments(geometry,material);rain.name='Wind-driven rain';rain.frustumCulled=false;root.add(rain);
 const splashGeometry=new T.BufferGeometry();splashGeometry.setAttribute('position',new T.BufferAttribute(splashPositions,3).setUsage(T.DynamicDrawUsage));splashGeometry.setDrawRange(0,0);
 const splashMaterial=new T.LineBasicMaterial({color:0xb1c6cc,transparent:true,opacity:.3,depthWrite:false});
 const splashes=new T.LineSegments(splashGeometry,splashMaterial);splashes.name='Road rain impacts';splashes.frustumCulled=false;root.add(splashes);
 const samples=new Float32Array(max*3);let rng=37691;for(let i=0;i<samples.length;i++){rng=(Math.imul(rng,1664525)+1013904223)>>>0;samples[i]=rng/4294967296;}
 const key=scene.children.find(o=>o.isDirectionalLight),sky=scene.children.find(o=>o.isHemisphereLight),fogColor=new T.Color();
 let profile=null,cover=null,seed=0,lastTime=0,closed=false,state={...weatherAt(0),rain:0,wind:0,flash:0,sheltered:false,thunder:false,particles:0};
 const base={background:scene.backgroundIntensity??1,environment:scene.environmentIntensity??1};
 function restore(){if(!profile)return;if(scene.fog){scene.fog.near=profile.near;scene.fog.far=profile.far;scene.fog.color.setHex(profile.fog);}if(key)key.intensity=profile.keyPower;if(sky)sky.intensity=profile.skyPower;scene.backgroundIntensity=base.background;scene.environmentIntensity=base.environment;if(scene.backgroundRotation)scene.backgroundRotation.y=0;if(scene.environmentRotation)scene.environmentRotation.y=0;}
 return {
  get state(){return state;},
  setChapter(p,{bounds,colliders,shelters,runSeed=0,time=0}){profile=p;seed=runSeed;lastTime=time;cover=createRainCover(bounds,colliders,shelters);restore();},
  update(time,camera,{quality='medium',weather=true,lightning=true}={}){
   if(closed||!profile)return state;
   const s=weatherAt(time,profile.id,seed),sheltered=s.indoor||cover.heightAt(camera.position.x,camera.position.z)>camera.position.y+.15;
   const enabled=weather&&!s.indoor,flash=enabled&&lightning&&!sheltered?s.flash:0;
   const thunder=enabled&&s.thunderAt>lastTime&&s.thunderAt<=s.time&&s.time-lastTime<2;
   lastTime=s.time;let count=0,splashCount=0;
   if(enabled){
    const limit=Math.floor((WEATHER_BUDGET[quality==='ultra'?'high':quality]||WEATHER_BUDGET.medium)*s.rain),radius=quality==='low'?13:19;
    for(let i=0;i<limit;i++){
     const x=camera.position.x+mod(samples[i*3]*radius*2+s.driftX-camera.position.x+radius,radius*2)-radius;
     const z=camera.position.z+mod(samples[i*3+1]*radius*2+s.driftZ-camera.position.z+radius,radius*2)-radius;
     const y=camera.position.y+mod(samples[i*3+2]*15-s.time*(11+samples[i*3]*2)-camera.position.y+2,15)-2;
     const roof=cover.heightAt(x,z),length=.14+s.rain*.2;
     if(y<Math.max(.07,roof+.1)||Math.hypot(x-camera.position.x,z-camera.position.z)<1.1)continue;
     const k=count++*6;positions[k]=x;positions[k+1]=y;positions[k+2]=z;
     positions[k+3]=x-s.windX*.09;positions[k+4]=y+length;positions[k+5]=z-s.windZ*.09;
    }
    if(quality!=='low')for(let i=0;i<Math.floor(48*s.rain);i++){
     const x=camera.position.x+mod(samples[i*3]*18-camera.position.x+9,18)-9,z=camera.position.z+mod(samples[i*3+1]*18-camera.position.z+9,18)-9;
     if(cover.heightAt(x,z)>.04)continue;const phase=mod(s.time*2.7+samples[i*3+2],1),r=.015+phase*.11,y=.035+Math.sin(phase*Math.PI)*.04,k=splashCount++*12;
     splashPositions.set([x-r,.025,z,x,y,z+r,x+r,.025,z,x,y,z-r],k);
    }
    const amount=s.rain,visibility=1-amount*.22;
    scene.fog.near=profile.near*(1-amount*.18);scene.fog.far=Math.max(54,profile.far*visibility);
    scene.fog.color.setHex(profile.fog).lerp(fogColor.setHex(0x667783),amount*.15);
    if(key)key.intensity=profile.keyPower*(1-amount*.24)+flash*.95;
    if(sky)sky.intensity=profile.skyPower*(1-amount*.10)+flash*.18;
    scene.backgroundIntensity=base.background*(1-amount*.20)+flash*.25;
    scene.environmentIntensity=base.environment*(1-amount*.12);
    if(scene.backgroundRotation)scene.backgroundRotation.y=scene.background?.userData?.horizon?0:s.time*.0012;
    if(scene.environmentRotation)scene.environmentRotation.y=s.time*.0012;
   }else restore();
   geometry.setDrawRange(0,count*2);geometry.attributes.position.needsUpdate=true;material.opacity=.18+s.rain*.19;
   splashGeometry.setDrawRange(0,splashCount*4);splashGeometry.attributes.position.needsUpdate=true;
   rain.visible=count>0;splashes.visible=splashCount>0;
   state={...s,rain:enabled?s.rain:0,wind:enabled?s.wind:0,flash,sheltered,thunder,particles:count,splashes:splashCount,coverCells:cover.cells,label:!weather?'WEATHER OFF':s.indoor?'UNDERGROUND':sheltered?'SHELTERED · '+s.label:s.label};
   return state;
  },
  dispose(){if(closed)return;closed=true;restore();scene.remove(root);geometry.dispose();material.dispose();splashGeometry.dispose();splashMaterial.dispose();}
 };
}
