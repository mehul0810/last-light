import {RevolverMechanism,animateRevolver} from './revolver.js';
import {SignalMission,SignalWarden,createSignalTrial,createRelayPanel,updateRelayPanel,createWardenCue,LINK_SECONDS} from './signal-nine.js';
import {createDynamicWeather} from './weather.js';
import {createWeatherAudio} from './weather-audio.js';
import {WEAPON_VIEWS,weaponViewLayout} from './weapon-view.js';
import {createGrenadeModel} from './grenade-model.js';
import {createMergedPickup} from './pickup-geometry.js';
import {createGrenade,advanceGrenade,grenadeBlast} from './grenade-sim.js';
import {createExpandedCampaign,ACTS,CHAPTERS_V2,ROUNDS_V2,TOTAL_KILLS_V2} from './campaign-v2.js';
import {V2_ENVIRONMENTS} from './campaign-v2-environments.js';
import {ARMORY_V2} from './campaign-v2-armory.js';
import {expandedChapterSupplies} from './campaign-v2-supplies.js';
import {createV2Checkpoints} from './campaign-v2-checkpoints.js';
import {validateV2Survivor} from './campaign-v2-survivor.js';
import {createServicePistol,createCompactSMG} from './campaign-v2-weapons.js';
import {applyChapterLighting,CHAPTER_ENVIRONMENTS} from './chapter-environments.js';
import {OpeningMenu,MENU_ACTIONS} from './opening-menu.js';
import {loadPreferences,savePreferences} from './player-settings.js';
import {CombatHUD,applyHUDControlLayout} from './combat-hud.js';
import {applyHeightFog} from './cinematic-lighting.js';
import {createRevolver,MissionMap} from './survival-features.js';
import {beginRankedRun,saveRankedRun,setupOnline,describeRunSave,expandedRunRecords} from './online.js';
import * as THREE from 'three';
import {GLTFLoader} from './vendor/GLTFLoader.js';
import {clone as cloneSkeleton} from './vendor/SkeletonUtils.js';
import {Backpack,ITEMS,KNIFE_CAPACITY} from './inventory.js';
import {ChapterOne,ROUNDS,CHAPTERS,TOTAL_KILLS,waveComposition} from './chapter.js';
import {buildDistrict} from './environment.js';
import {zombieProfile,HoundRush,BiteSequence,withinBiteArc,hitReaction,locomotionRate,relativeBearing} from './zombie-combat.js';
import {createZombieWardrobe,animateZombiePresentation} from './zombie-presentation.js';
import {chooseRunSeed,createRunPlan} from './run-director.js';
import {CollisionWorld,CharacterMotor,GridNavigation,canSee,biteInReach,distance} from './survival-sim.js';
import {createCharacterFactory,createKnife} from './characters.js';
import {PlayerPace,movementFov} from './player-motion.js';
import {intelligenceForWave,pursuitPoint,searchPoint,BossCharge} from './zombie-ai.js';
import {preferredTextureTier,saveTextureTier,configureTextures} from './texture-policy.js';

const $=id=>document.getElementById(id);
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const rand=(a,b)=>a+Math.random()*(b-a);
const TAU=Math.PI*2;
const canvas=$('world'),combatHUD=new CombatHUD($('hudCanvas'));
document.body.classList.toggle('canvas-hud',!!combatHUD.ctx);
const touch=matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('touch',touch);
const settings={...loadPreferences({touch,reducedMotion:matchMedia('(prefers-reduced-motion: reduce)').matches}),textureTier:preferredTextureTier(touch)};
const pace=new PlayerPace(),playerMotion={x:0,z:0};
let spatialWorld,motor,characterFactory,zombieWardrobe,openingMenu;
let hurtBearing=0,feedbackTime=0,feedbackText='';
let throwingKnives=KNIFE_CAPACITY,lastThrow=-10,crouchRequested=false;const projectiles=[];
// Bound the 3D pixel budget separately from the full-resolution HUD.
let frozenFrame=null, sunShadow,shadowAt=-Infinity;
let renderRatio=1, maxRatio=1, frameSum=0, frameCount=0;
function resetResolution(){
 frozenFrame=null;
 const quality=settings.quality;
 const pixels=quality==='ultra'?3840*2160:quality==='high'?4000000:quality==='medium'?2100000:1200000;
 const ceiling=quality==='ultra'?3:quality==='high'?1.75:quality==='medium'?1.5:1;
 maxRatio=Math.min(ceiling,devicePixelRatio,Math.sqrt(pixels/(innerWidth*innerHeight)));
 renderRatio=maxRatio;
 frameCount=frameSum=0;
 renderer.setPixelRatio(renderRatio);
}
function adaptResolution(ms){
 if(ms<=0||ms>150||mode!=='playing')return;
 frameSum+=ms;
 if(++frameCount<36)return;
 const average=frameSum/frameCount;
 frameCount=frameSum=0;
 const next=average>21?Math.max(maxRatio*.65,renderRatio*Math.max(.78,Math.sqrt(17/average))):
   average<17.2?Math.min(maxRatio,renderRatio+maxRatio*.04):renderRatio;
 if(Math.abs(next-renderRatio)<.001)return;
 renderRatio=next;
 renderer.setPixelRatio(next);
}
let renderer,scene,camera,district,nav,bossNav,houndNav,stalkerNav,skyTexture,gunLight,texturePolicy,textureDiagnostics;
const MAX_DROPPED_LOOT=12,REQUIRED_ASSET_TIMEOUT=120000,HUD_INTERVAL=100;
let disposed=false,frameId=0,assetTimeout=0,itemSequence=0,hudDirty=true,lastHUDAt=-Infinity;
const pickupLabels=new Map();const pickupPrefabs=new Map(),loadedAssetRoots=new Set(),activeMixers=new Map(),disposedResources=new WeakSet(),buttonOwners=new Map();
function disposeOnce(resource){if(!resource||disposedResources.has(resource))return;disposedResources.add(resource);resource.dispose?.();}
function disposeTexture(texture){if(!texture?.isTexture)return;const image=texture.source?.data||texture.image;for(const bitmap of Array.isArray(image)?image:[image]){if(bitmap?.close&&!disposedResources.has(bitmap)){disposedResources.add(bitmap);if(texturePolicy)texturePolicy.closeImage(bitmap);else bitmap.close();}}disposeOnce(texture);}
function disposeMaterial(material,{textures=true,shared=true}={}){if(!material||(!shared&&material===itemMaterial))return;if(textures)for(const value of Object.values(material))if(value?.isTexture)disposeTexture(value);disposeOnce(material);}
function disposeObject(root,{textures=true,shared=true}={}){root?.traverse(o=>{if(o.geometry)disposeOnce(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])disposeMaterial(m,{textures,shared});if(o.skeleton)disposeOnce(o.skeleton);if(o.isLight&&o.shadow)disposeOnce(o.shadow);if(o.isInstancedMesh)disposeOnce(o);});}
function trackMixer(mixer,root){activeMixers.set(mixer,root);return mixer;}
function disposeMixer(mixer){if(!mixer||!activeMixers.has(mixer))return;mixer.stopAllAction();mixer.uncacheRoot(activeMixers.get(mixer));activeMixers.delete(mixer);}
function disposeResources(){weatherSystem?.dispose();disposeTexture(armorTexture);disposeTexture(houndTexture);disposeTexture(infectedTexture);zombieWardrobe?.dispose();for(const mixer of [...activeMixers.keys()]){disposeObject(activeMixers.get(mixer));disposeMixer(mixer);}disposeObject(scene);for(const root of loadedAssetRoots)disposeObject(root);for(const w of weapons)disposeObject(w.gltf?.scene);disposeObject(zombieAsset);for(const prefab of pickupPrefabs.values())for(const geometry of prefab.owned)disposeOnce(geometry);pickupPrefabs.clear();for(const m of pickupLabels.values())disposeMaterial(m);pickupLabels.clear();characterFactory?.dispose(disposeOnce);disposeMaterial(itemMaterial);disposeTexture(skyTexture);if(scene){scene.environment=null;scene.background=null;}district?.dispose?.();texturePolicy?.dispose();}
function disposeGame(){if(disposed)return;disposed=true;if(mode==='playing'||mode==='paused'||mode==='notes')mode='closed';cancelAnimationFrame(frameId);openingMenu?.stop();clearTimeout(assetTimeout);release();disposeResources();audio.dispose();renderer?.renderLists?.dispose();disposeOnce(renderer);}
function assertLive(){if(disposed)throw new Error('The game has stopped. Reload to start a new run.');}
function withAssetTimeout(task){return new Promise((resolve,reject)=>{assetTimeout=setTimeout(()=>reject(new Error('Required assets did not finish loading within 120 seconds. Please reload to retry.')),REQUIRED_ASSET_TIMEOUT);Promise.resolve(task).then(resolve,reject).finally(()=>{clearTimeout(assetTimeout);if(disposed)disposeResources();});});}
let mode='loading',resumeMode='menu',simTime=0,accumulator=0,lastFrame=performance.now(),yaw=0,pitch=0;
let health=100,maxHealth=100,stamina=100,kills=0,xp=0,level=1,skillPoints=0;
let damageBonus=1,staminaBonus=1,noiseBonus=1,jumpHeight=0,jumpVelocity=0;
let runPlan=createRunPlan(chooseRunSeed(location.search));
let bag=new Backpack(12),chapter=new ChapterOne({seed:runPlan.seed,touch}),expanded=false,practice=false,signalMission=null;
const v2Checkpoints=createV2Checkpoints({validateSurvivor:validateV2Survivor});let checkpointGeneration=0,grenadeCount=0,lastGrenade=-10;const grenades=[];
let suppliesCollected=0,enemySequence=0,knifeReturnIndex=null,lastKnife=-10;
let muzzleFlashTime=0;const frameSamples=[];let frameSampleAt=0;
let toastTime=0,hurtTime=0,hitTime=0,walkTime=0,ambientTime=0,spawnTime=0;
let lookId=null,stickId=null,mouseId=null,lookLast={x:0,y:0},dragLook=false,wasLocked=false,lookFallback=false,hudCursorMode=false;
const keys={};const input={x:0,y:0,fire:false,aim:false,use:false,firePressed:false,usePressed:false};
const player={position:new THREE.Vector3(),radius:.3,eye:1.68};
const enemies=[],effects=[],loot=[],interactions=[],dead=[],mapSupplies=new Set([0]);
const worldBoxes=[];let noiseEvents=[],noiseSequence=0,pickupTime=0,pickupAnimations=[],missionMap=null,rifleMode='auto',currentNear=null;
const clock=new THREE.Clock();
const weaponDefinitions=[
  {id:'pistol',handsFile:'./assets/hands/derringer-arms-r5.glb',handsADS:[0,-.06036600518483665,-.28],name:'WARDEN-6',label:'SIX-SHOT REVOLVER',key:'1',file:'./assets/weapons/derringer.glb',length:.32,forward:-1,capacity:6,reserve:60,damage:43,interval:.33,reload:1.65,range:36,spread:.012,pellets:1,noise:16,automatic:false,owned:true,offset:[.15,-.20,-.46],ads:[0,-.105,-.48]},
  {id:'pump',handsFile:'./assets/hands/shotgun-arms-r5.glb',handsADS:[0,-.09196430466862629,-.58],name:'BREACHER-30',label:'30 SHELL DRUM / CLOSE RANGE',key:'2',file:'./assets/weapons/shotgun.glb',length:.94,forward:-1,capacity:30,reserve:60,damage:15,interval:.9,reload:2.8,range:22,spread:.085,pellets:8,noise:28,automatic:false,owned:false,offset:[.20,-.20,-.60],ads:[0,-.105,-.4]},
  {id:'rifle',handsFile:'./assets/hands/akm-arms-r5.glb',handsADS:[0,-.1163217,-.38],name:'SIGNAL-30',label:'30 ROUND CARBINE',key:'3',file:'./assets/weapons/akm-2k.glb',length:.89,forward:-1,capacity:30,reserve:90,damage:29,interval:.145,reload:2.15,range:52,spread:.02,pellets:1,noise:35,automatic:true,owned:true,offset:[.18,-.20,-.60],ads:[0,-.115,-.38]},
  {id:'melee',handsFile:'./assets/hands/crowbar-arms-r5.glb',handsADS:[.22,-.14,-.65],name:'FIELD KNIFE',label:'QUIET MELEE / G THROW',key:'4',file:'./assets/weapons/crowbar_01/crowbar_01_1k.gltf',length:.38,forward:1,capacity:0,reserve:0,damage:68,interval:.55,reload:0,range:1.65,noise:4,automatic:false,owned:true,offset:[.22,-.14,-.65],ads:[.34,-.26,-.46]},
  {id:'service-pistol',handsFile:'./assets/hands/derringer-arms-r5.glb',handsADS:[0,-.06036600518483665,-.28],name:'SERVICE PISTOL',label:'12 ROUND PISTOL',key:'5',length:.23,forward:-1,capacity:12,reserve:24,damage:28,interval:.22,reload:1.55,range:36,spread:.015,pellets:1,noise:17,automatic:false,owned:false,offset:[.15,-.20,-.46],ads:[0,-.105,-.28]},
  {id:'smg',handsFile:'./assets/hands/akm-arms-r5.glb',handsADS:[0,-.1163217,-.38],name:'COMPACT SMG',label:'24 ROUND AUTOMATIC',key:'6',length:.65,forward:-1,capacity:24,reserve:48,damage:19,interval:.105,reload:1.9,range:36,spread:.03,pellets:1,noise:28,automatic:true,owned:false,offset:[.18,-.20,-.60],ads:[0,-.115,-.38]}
];
let weapons=[],activeIndex=0,weaponState='ready',stateTime=0,lastFire=-10,recoil=0,aimBlend=0,swapTarget=0,meleeHit=false;
let weatherSystem=null;
let weaponRoot=new THREE.Group(),weaponAssetRoot=new THREE.Group(),zombieAsset,zombieScale=1,zombieOffset=0,zombieClips={},armorTexture,houndTexture,infectedTexture,houndAsset=null,houndClips={},houndHeadFit=null;

class SoundSystem {
  init(){if(this.ctx)return;try{this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.master=this.ctx.createGain();this.master.gain.value=.4;this.master.connect(this.ctx.destination);this.noise=this.ctx.createBuffer(1,this.ctx.sampleRate,this.ctx.sampleRate);const a=this.noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}catch{}}
  resume(){if(disposed||!settings.sound)return;this.init();try{if(this.ctx&&this.ctx.state!=='running')this.ctx.resume()?.catch?.(()=>{});}catch{}}
  weather(state,active){const enabled=!!(active&&settings.sound&&settings.weather&&!state?.indoor&&!disposed&&this.ctx?.state==='running');if(!this.weatherBed&&enabled)this.weatherBed=createWeatherAudio(this.ctx,this.master);this.weatherBed?.update(state,enabled);if(enabled&&state?.thunder)this.weatherBed?.thunder();}
  dispose(){this.weatherBed?.dispose();this.weatherBed=null;this.master?.disconnect();this.ctx?.close()?.catch?.(()=>{});this.noise=null;this.master=null;this.ctx=null;}
  play(type,position){if(disposed||!settings.sound)return;if(type==='service-pistol')type='pistol';if(type==='smg')type='rifle';this.init();if(!this.ctx)return;const c=this.ctx,t=c.currentTime;let dur=.12,vol=.15,filter=1800;if(type==='rifle'){dur=.18;vol=.4;filter=2300;}if(type==='pump'){dur=.26;vol=.5;filter=1500;}if(type==='pistol'){dur=.13;vol=.3;filter=2700;}if(type==='foot'){dur=.065;vol=.09;filter=600;}if(type==='hit'){dur=.11;vol=.15;filter=430;}if(type==='metal'){dur=.16;vol=.09;filter=3800;}if(type==='zombie'){dur=.4;vol=.15;filter=400;}if(type==='hound-warning'){dur=.56;vol=.27;filter=640;}if(type==='explosion'){dur=.75;vol=.6;filter=850;}
    let distance=position?position.distanceTo(player.position):0;vol*=clamp(1-distance/24,.05,1);
    const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=this.noise;f.type='lowpass';f.frequency.value=filter;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);if(type==='hound-warning'){g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(Math.max(.002,vol),t+.05);g.gain.exponentialRampToValueAtTime(.002,t+.20);g.gain.exponentialRampToValueAtTime(Math.max(.002,vol),t+.30);g.gain.exponentialRampToValueAtTime(.001,t+.56);}n.connect(f);f.connect(g);
    if(position&&c.createStereoPanner){const pan=c.createStereoPanner(),dx=position.x-player.position.x,dz=position.z-player.position.z;pan.pan.value=clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/12,-1,1);g.connect(pan);pan.connect(this.master);}else g.connect(this.master);n.start(t,Math.random()*.4,dur);
    if(['pistol','pump','rifle','explosion'].includes(type)){const o=c.createOscillator(),og=c.createGain();o.type='triangle';o.frequency.setValueAtTime(type==='explosion'?65:type==='pump'?95:155,t);o.frequency.exponentialRampToValueAtTime(36,t+.14);og.gain.setValueAtTime(.22,t);og.gain.exponentialRampToValueAtTime(.001,t+.16);o.connect(og);og.connect(this.master);o.start(t);o.stop(t+.17);}
  }
}
function syncSoundUI(){$('sound').textContent=settings.sound?'SOUND ON':'SOUND OFF';$('sound').setAttribute('aria-pressed',String(settings.sound));audio.weather(weatherSystem?.state,false);}
const audio=new SoundSystem();syncSoundUI();
// A fresh gesture can unlock audio after iOS interruptions or returning from the background.
for(const type of ['pointerdown','keydown'])document.addEventListener(type,()=>{if(settings.sound&&audio.ctx?.state!=='running')audio.resume();},{passive:true});
function notify(text,seconds=3){if(mode==='notes')$('inventoryFeedback').textContent=text;$('notice').textContent=text;$('notice').classList.add('visible');toastTime=seconds;}
function initRenderer(){
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
  resetResolution();renderer.setSize(innerWidth,innerHeight);
  renderer.shadowMap.enabled=settings.quality!=='low';renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=settings.brightness;renderer.outputColorSpace=THREE.SRGBColorSpace;
  scene=new THREE.Scene();scene.background=new THREE.Color(0x6b7e8c);scene.fog=new THREE.Fog(0x3d5359,26,110);
  camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.055,170);camera.rotation.order='YXZ';scene.add(camera);
  scene.add(new THREE.HemisphereLight(0xabc6cb,0x41453b,1.0));
  const sun=new THREE.DirectionalLight(0xb4cddd,1.05);sun.position.set(-28,25,-22);sun.castShadow=true;sunShadow=sun.shadow;sunShadow.autoUpdate=false;sunShadow.needsUpdate=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:.5,far:100});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;scene.add(sun);scene.add(sun.target);
  const c=document.createElement('canvas');c.width=2048;c.height=1024;const ctx=c.getContext('2d'),g=ctx.createLinearGradient(0,0,0,512);g.addColorStop(0,'#152e3c');g.addColorStop(.32,'#365667');g.addColorStop(.49,'#71817f');g.addColorStop(.54,'#a29a80');g.addColorStop(.65,'#465f63');g.addColorStop(1,'#263c43');ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);for(let i=0;i<65;i++){ctx.fillStyle=`rgba(212,215,197,${rand(.025,.11)})`;ctx.beginPath();ctx.ellipse(rand(0,1024),rand(20,230),rand(35,140),rand(4,20),0,0,TAU);ctx.fill();}skyTexture=new THREE.CanvasTexture(c);skyTexture.mapping=THREE.EquirectangularReflectionMapping;skyTexture.colorSpace=THREE.SRGBColorSpace;scene.background=skyTexture;// Use the chapter sky for both the visible backdrop and the renderer's
  // prefiltered reflections. The chapter lighting code invalidates both caches.
  scene.environment=skyTexture;scene.environmentIntensity=.72;
  camera.add(weaponRoot);weaponRoot.add(weaponAssetRoot);weaponRoot.traverse(o=>o.layers.set(1));camera.layers.enable(1);
  gunLight=new THREE.PointLight(0xe2dbca,.35,2);camera.add(gunLight);
  const flash=new THREE.SpotLight(0xffbd70,0,15,.48,.65,1.5);flash.name="muzzle light";flash.position.set(.18,-.15,-.1);camera.add(flash);const target=new THREE.Object3D();target.position.set(0,-.3,-20);camera.add(target);flash.target=target;
  const stationLamp=new THREE.SpotLight(0xffedc7,34,20,.32,.78,2);stationLamp.name='Dead Station headlamp';stationLamp.visible=false;
  stationLamp.position.set(.12,-.18,-.12);stationLamp.target=target;stationLamp.castShadow=true;
  stationLamp.shadow.mapSize.set(512,512);stationLamp.shadow.camera.near=.16;
  stationLamp.shadow.bias=-.001;stationLamp.shadow.normalBias=.036;
  camera.add(stationLamp);

}

function syncStationLamp(){
 const light=camera?.getObjectByName('Dead Station headlamp');
 if(light)light.visible=expanded&&district?.chapterWorld?.index===6&&['high','ultra'].includes(settings.quality);
}
function findMuzzle(model,bounds){const tip=new THREE.Box3(),p=new THREE.Vector3(),limit=bounds.min.z+.008;model.updateMatrixWorld(true);model.traverse(mesh=>{if(!mesh.isMesh)return;mesh.skeleton?.update();const positions=mesh.geometry.attributes.position;for(let i=0;i<positions.count;i++){mesh.getVertexPosition(i,p);mesh.localToWorld(p);if(p.z<=limit)tip.expandByPoint(p);}});return tip.isEmpty()?new THREE.Vector3(0,bounds.max.y-.02,bounds.min.z):tip.getCenter(new THREE.Vector3());}
function playHands(w,name,duration){if(!w.handMixer)return;const clip=w.hands.animations.find(c=>c.name===name);if(!clip)throw new Error('Missing hand animation '+name);if(name==='Ready'&&w.handClip==='Ready')return;w.handAction?.stop();const action=w.handMixer.clipAction(clip);action.reset().setLoop(name==='Ready'?THREE.LoopRepeat:THREE.LoopOnce,name==='Ready'?Infinity:1);action.clampWhenFinished=name!=='Ready';action.timeScale=duration?clip.duration/duration:1;action.play();w.handAction=action;w.handClip=name;}
// Paint in object space so the same worn livery follows each model through
// animation. No extra draws, lights, render targets or external texture files.
function fieldFinish(root,id){
 const designs={
   pistol:[0x617989,0xe6b267,.63],pump:[0x995442,0xf2d9a7,.33],
   rifle:[0x68755b,0xe2ab59,.72],melee:[0xa6bbbf,0xc7854c,.48],
   'service-pistol':[0x9caba7,0x9f4328,.42],smg:[0x425961,0xe69b48,.58]
 };
 const [paint,mark,band]=designs[id];
 const box=new THREE.Box3().setFromObject(root),size=box.getSize(new THREE.Vector3());
 const axis=size.x>size.z?'x':'z',span=Math.max(.001,size[axis]);
 const seen=new Set(),shaded=new Set(),v=new THREE.Vector3();
 root.traverse(o=>{
   if(!o.isMesh)return;
   const g=o.geometry,p=g.attributes.position;
   if(!seen.has(g)){
     seen.add(g);
     const coords=new Float32Array(p.count*3),edges=new Float32Array(p.count*3);
     g.computeBoundingBox();
     const localCenter=g.boundingBox.getCenter(new THREE.Vector3());
     const extent=g.boundingBox.getSize(new THREE.Vector3()).multiplyScalar(.5);
     const relative=new THREE.Vector3();
     for(let i=0;i<p.count;i++){
       relative.fromBufferAttribute(p,i).sub(localCenter);
       edges[3*i]=relative.x/Math.max(.00001,extent.x);
       edges[3*i+1]=relative.y/Math.max(.00001,extent.y);
       edges[3*i+2]=relative.z/Math.max(.00001,extent.z);
       v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).sub(box.min);
       coords[3*i]=(v[axis]+v.y*.18)/span;
       coords[3*i+2]=v[axis==='z'?'x':'z']/span;
       coords[3*i+1]=v.y/Math.max(.001,size.y);
     }
     g.setAttribute('llBevel',new THREE.BufferAttribute(edges,3));
     g.setAttribute('llLivery',new THREE.BufferAttribute(coords,3));
   }
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
     if(!m.isMeshStandardMaterial||shaded.has(m))continue;
     shaded.add(m);
     const old=m.onBeforeCompile,key=m.customProgramCacheKey();
     m.customProgramCacheKey=()=>key+'|field-finish-'+id;
     m.onBeforeCompile=function(shader,renderer){
       old.call(this,shader,renderer);
       shader.uniforms.llPaint={value:new THREE.Color(paint)};
       shader.uniforms.llMark={value:new THREE.Color(mark)};
       shader.vertexShader='attribute vec3 llLivery, llBevel; varying vec3 llWear, llEdge;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nllWear=llLivery;llEdge=llBevel;');
       shader.fragmentShader='varying vec3 llWear, llEdge; uniform vec3 llPaint, llMark;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         float grain=fract(52.982*fract(dot(floor(vec2(llWear.x+llWear.z,llWear.y+llWear.z)*vec2(682.,288.)),vec2(.06711,.00583))));
         float stripe=abs(llWear.x-${band});
         float pigment=(1.-smoothstep(.014,.017,stripe)+smoothstep(.024,.027,stripe)*(1.-smoothstep(.031,.034,stripe)))*smoothstep(.015,.12,grain);
         float glint=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
         vec3 coat=mix(llPaint,llMark,pigment);
         float light=.033+.27*max(0.,dot(normal,vec3(-.55,.82,.14)));
         float wear=mix(.38,1.28,clamp(dot(diffuseColor.rgb,vec3(.9,1.1,.8)),0.,1.));
         vec3 d=abs(llEdge);
         float corner=max(min(d.x,d.y),min(d.z,max(d.x,d.y)));
         float polished=smoothstep(.948,.997,corner);
         float scratch=smoothstep(.988,1.,grain)*smoothstep(.35,.94,llWear.y);
         outgoingLight=outgoingLight*1.16+coat*(light*wear+pigment*.14)*(.65+.35*grain)*(.17+.83*smoothstep(.22,.68,llWear.y))
            +vec3(.018,.019,.02)*scratch+vec3(.095,.096,.093)*polished*(.4+.6*grain)
            +vec3(.26,.29,.31)*glint*glint*.22;
         #include <opaque_fragment>`);
     };
     m.needsUpdate=true;
   }
 });
}
function finishShotgun(root){
 const texture=wood=>{const c=document.createElement('canvas');c.width=256;c.height=256;const ctx=c.getContext('2d'),pixels=ctx.createImageData(256,256);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const grain=Math.sin(y*.47+Math.sin(x*.032)*3)+Math.sin(y*1.7+x*.003)*.3;const base=wood?[66,36,19]:[43,47,49];for(let k=0;k<3;k++)pixels.data[(y*256+x)*4+k]=base[k]+grain*(wood?9:3);pixels.data[(y*256+x)*4+3]=255;}ctx.putImageData(pixels,0,0);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;};
 const wood=texture(true),steel=texture(false);const bb=new THREE.Box3().setFromObject(root),size=bb.getSize(new THREE.Vector3()),center=bb.getCenter(new THREE.Vector3()),length=Math.max(size.x,size.y,size.z),drum=new THREE.Mesh(new THREE.CylinderGeometry(length*.11,length*.11,length*.10,24),new THREE.MeshStandardMaterial({color:0x3c4140,metalness:.7,roughness:.42}));drum.position.copy(center);drum.position.y-=length*.105;if(size.x>size.z){drum.position.x-=length*.13;drum.rotation.x=Math.PI/2;}else{drum.position.z+=length*.13;drum.rotation.z=Math.PI/2;}drum.name='30-shell drum';root.add(drum);
 root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry;g.computeBoundingBox();if(!g.attributes.uv){const size=g.boundingBox.getSize(new THREE.Vector3()),longest=['x','y','z'].sort((a,b)=>size[b]-size[a])[0],across=longest==='y'?'z':'y',pos=g.attributes.position,uv=new Float32Array(pos.count*2);for(let i=0;i<pos.count;i++){const a=pos['get'+longest.toUpperCase()](i),b=pos['get'+across.toUpperCase()](i);uv[i*2]=(a-g.boundingBox.min[longest])/Math.max(.001,size[longest]);uv[i*2+1]=(b-g.boundingBox.min[across])/Math.max(.001,size[across]);}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));}
 for(const m of Array.isArray(o.material)?o.material:[o.material]){const isWood=/wood/i.test(m.name);m.map=isWood?wood:steel;m.color.setHex(0xffffff);m.roughness=isWood?.66:.44;m.metalness=isWood?0:.65;m.needsUpdate=true;}
 });
}
// Optional rig: a separate loading manager keeps a missing Hound from failing startup.
async function loadOptionalHound(timeoutMs=15000){
 const loader=new GLTFLoader(new THREE.LoadingManager());let expired=false,timer;
 const task=loader.loadAsync('./assets/zombies/hound/infected-hound.glb').then(gltf=>{if(expired||disposed){disposeObject(gltf.scene);return null;}return gltf;}).catch(()=>null);
 const timeout=new Promise(resolve=>{timer=setTimeout(()=>{expired=true;resolve(null);},timeoutMs);});
 const result=await Promise.race([task,timeout]);clearTimeout(timer);return result;
}
function prepareHound(gltf){
 const clips=Object.fromEntries(gltf.animations.map(c=>[c.name,c]));
 if(!['Idle','Walk','Gallop','Attack','Death','Idle_HitReact_Left'].every(name=>clips[name])||!gltf.scene.getObjectByName('Head'))throw new Error('Incomplete Hound rig');
 gltf.scene.updateMatrixWorld(true);let box=new THREE.Box3().setFromObject(gltf.scene),size=box.getSize(new THREE.Vector3());const length=Math.max(size.x,size.z);
 if(!Number.isFinite(length)||length<.01)throw new Error('Invalid Hound dimensions');
 // Muted exposed tissue catches the light at combat distance; colors are baked once per shared geometry.
 gltf.scene.traverse(mesh=>{if(!mesh.isSkinnedMesh||mesh.material.name!=='InfectedHide')return;const p=mesh.geometry.attributes.position,colors=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),side=Math.min(1,Math.abs(x)/.28);const spot=(cy,cz,sy,sz)=>Math.exp(-(((y-cy)/sy)**2)-(((z-cz)/sz)**2));let wound=Math.min(1,side*(spot(1.65,-.75,.36,.58)+.8*spot(1.45,.45,.25,.38)));wound*=.82+.18*Math.sin(z*15+y*12);colors[i*3]=1.16+3.45*wound;colors[i*3+1]=1.29-.56*wound;colors[i*3+2]=1.40-.73*wound;}mesh.geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));mesh.material.vertexColors=true;mesh.material.bumpMap=mesh.material.map;mesh.material.bumpScale=.012;mesh.material.needsUpdate=true;});
 gltf.scene.scale.setScalar(1.35/length);gltf.scene.updateMatrixWorld(true);box.setFromObject(gltf.scene);const center=box.getCenter(new THREE.Vector3());gltf.scene.position.set(-center.x,-box.min.y,-center.z);gltf.scene.updateMatrixWorld(true);
 houndAsset=gltf.scene;houndClips=clips;loadedAssetRoots.add(houndAsset);
}
async function loadGame(){
  try{
    initRenderer();assertLive();const missingAssets=[];THREE.DefaultLoadingManager.onError=url=>missingAssets.push(url);const loader=new GLTFLoader();
    const rawLoad=loader.loadAsync.bind(loader);loader.loadAsync=async(...args)=>{const gltf=await rawLoad(...args);loadedAssetRoots.add(gltf.scene);if(disposed){disposeObject(gltf.scene);assertLive();}return gltf;};
    await withAssetTimeout((async()=>{
    const response=await fetch('./assets/texture-manifest.json');if(!response.ok)throw new Error('Texture quality manifest could not load.');const manifest=await response.json();assertLive();texturePolicy=configureTextures(THREE,manifest,settings.textureTier,new URL('./',import.meta.url),disposeOnce);
    const progress=text=>$('loadStatus').textContent=text;
    const promises=weaponDefinitions.map(async def=>{const gltf=def.id==='melee'?createKnife(THREE):def.id==='pistol'?createRevolver(THREE):def.id==='service-pistol'?createServicePistol(THREE):def.id==='smg'?createCompactSMG(THREE):await loader.loadAsync(def.file);if(['pistol','melee','service-pistol','smg'].includes(def.id))loadedAssetRoots.add(gltf.scene);if(def.id==='pump')finishShotgun(gltf.scene);fieldFinish(gltf.scene,def.id);const model=cloneSkeleton(gltf.scene);model.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(model),size=bb.getSize(new THREE.Vector3()),center=bb.getCenter(new THREE.Vector3());const longest=Math.max(size.x,size.y,size.z);const holder=new THREE.Group();holder.add(model);model.position.sub(center);const scale=def.length/longest;holder.scale.setScalar(scale);
      if(def.id==='melee'){if(size.z>size.y)holder.rotation.x=Math.PI/2;if(size.x>size.y&&size.x>size.z)holder.rotation.z=Math.PI/2;holder.rotation.z+=-.25;}
      else {if(size.x>size.z)holder.rotation.y=Math.PI/2;else if(def.forward===1)holder.rotation.y=Math.PI;}
      holder.traverse(o=>{o.layers.set(1);if(o.isMesh){o.castShadow=false;o.frustumCulled=false;}});holder.visible=false;holder.updateMatrixWorld(true);const framed=new THREE.Box3().setFromObject(holder);const sightHeight=framed.max.y;const alignedADS=def.id==='melee'?def.ads:[def.ads[0],-sightHeight+.009,def.ads[2]];const muzzleLocal=findMuzzle(holder,framed),assembly=new THREE.Group();holder.visible=true;assembly.add(holder);const hands=await loader.loadAsync(def.handsFile),handModel=cloneSkeleton(hands.scene);if(def.handsRotation)handModel.rotation.set(...def.handsRotation);assembly.add(handModel);const handMixer=trackMixer(new THREE.AnimationMixer(handModel),handModel);for(const name of(def.id==='melee'?['Ready','Fire']:['Ready','Fire','Reload']))if(!hands.animations.some(c=>c.name===name))throw new Error(def.name+' hand animation '+name+' is missing.');assembly.traverse(o=>{o.layers.set(1);if(o.isMesh){o.castShadow=false;o.frustumCulled=false;}});assembly.visible=false;weaponAssetRoot.add(assembly);const result={...def,ads:def.id==='pistol'?alignedADS:def.handsADS||alignedADS,model:assembly,gunModel:holder,muzzleLocal,gltf,hands,handModel,handMixer,handAction:null,handClip:null,mixer:gltf.animations.length?trackMixer(new THREE.AnimationMixer(model),model):null,revolver:def.id==='pistol'?new RevolverMechanism(def.capacity):null,ammo:def.capacity,owned:def.owned};handMixer.addEventListener('finished',e=>{if(result.handAction===e.action&&result.handClip!=='Ready')playHands(result,'Ready');});playHands(result,'Ready');handMixer.update(0);return result;});
    progress('Loading the infected character and authored animation…');
    const [z,loadedWeapons,vest,hide,hound,skin,clouds,horizon]=await Promise.all([loader.loadAsync('./assets/zombies/pixelhouse/zombie.glb'),Promise.all(promises),new THREE.TextureLoader().loadAsync('./assets/zombies/armored/vest.webp'),new THREE.TextureLoader().loadAsync('./assets/zombies/hound/hide.webp'),loadOptionalHound(),new THREE.TextureLoader().loadAsync('./assets/zombies/surfaces/scarred-skin.webp'),new THREE.TextureLoader().loadAsync('./assets/sky/storm-dusk.webp'),new THREE.TextureLoader().loadAsync('./assets/sky/blackwater.jpg').catch(()=>null)]);skyTexture.userData.horizon=horizon?.image;horizon?.dispose();infectedTexture=skin;infectedTexture.colorSpace=THREE.SRGBColorSpace;infectedTexture.wrapS=infectedTexture.wrapT=THREE.RepeatWrapping;infectedTexture.anisotropy=4;skyTexture.userData.cloudImage=clouds.image;clouds.dispose();if(hound){try{prepareHound(hound);}catch(error){disposeObject(hound.scene);console.warn('Hound rig unavailable; using fallback.',error);}}armorTexture=vest;armorTexture.colorSpace=THREE.SRGBColorSpace;houndTexture=hide;houndTexture.colorSpace=THREE.SRGBColorSpace;houndTexture.anisotropy=4;assertLive();zombieAsset=z.scene;zombieAsset.updateMatrixWorld(true);const zb=new THREE.Box3().setFromObject(zombieAsset);zombieScale=1.82/(zb.max.y-zb.min.y);zombieOffset=-zb.min.y*zombieScale;
    for(const clip of z.animations)zombieClips[clip.name]=clip;
    for(const required of ['idle','walk','run','attack1_l','dead1','hurt'])if(!zombieClips[required])throw new Error('The character is missing its '+required+' animation.');
    weapons=loadedWeapons;progress('Assembling the district from its real facade modules…');
    district=await buildDistrict({THREE,scene,loader,onProgress:progress});assertLive();if(missingAssets.length){console.error('Required asset failures',missingAssets);throw new Error('Required models or surface textures could not be loaded. Please retry.');}
    for(const c of district.colliders){const box=new THREE.Box3(new THREE.Vector3(c.minX,c.minY??0,c.minZ),new THREE.Vector3(c.maxX,c.maxY??12,c.maxZ));box.collider=c;worldBoxes.push(box);}
    textureDiagnostics=texturePolicy.deduplicate([scene,...loadedAssetRoots]);
    weatherSystem=createDynamicWeather(THREE,scene);spatialWorld=new CollisionWorld(district.bounds,district.colliders);nav=new GridNavigation(district.bounds,(x,z,r)=>freeAt(x,z,r));motor=new CharacterMotor(player.position,spatialWorld);characterFactory=createCharacterFactory(THREE,{houndTexture});zombieWardrobe=createZombieWardrobe(THREE,scene,disposeOnce,{armorMap:armorTexture,skinMap:infectedTexture});zombieWardrobe.prepare(zombieAsset);buildMissionObjects();navigationFor('animal');navigationFor('boss');district.root.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])applyHeightFog(m);});missionMap=new MissionMap($('miniMap'),district,chapter,storyMapOptions());
    player.position.set(district.playerStart.x,0,district.playerStart.z);yaw=district.playerStart.yaw;pitch=-.015;camera.position.copy(player.position);camera.position.y=player.eye;camera.rotation.set(pitch,yaw,0,'YXZ');
    })());assertLive();setWeapon(2);syncEquipment();updateWeapons(0,0,false);scene.updateMatrixWorld(true);stageChapterEnvironment(0);mode='menu';camera.fov=50;camera.updateProjectionMatrix();$('deploy').disabled=false;$('deploy').textContent='PLAY STORY';$('loadStatus').textContent='BLACKWATER READY / STORY CAMPAIGN';updateHUD(true);frameId=requestAnimationFrame(frame);
  }catch(error){console.error(error);mode='error';disposeGame();$('deploy').disabled=true;$('deploy').textContent='UNABLE TO LOAD';$('loadStatus').textContent='Unable to load: '+(error?.message||'Unexpected startup error.')+' Use Retry Loading.';$('retry').hidden=false;}
}

function freeAt(x,z,r=player.radius){return spatialWorld?spatialWorld.free(x,z,r):!district.colliders.some(c=>!c.disabled&&c.maxY>.18&&c.minY<1.78&&x+r>c.minX&&x-r<c.maxX&&z+r>c.minZ&&z-r<c.maxZ);}
function moveActor(position,dx,dz,r=.3){spatialWorld.move(position,dx,dz,r);}
function blockerDistance(ray,max=80,skip=null){let best=max;const point=new THREE.Vector3();for(const box of worldBoxes){if(box.collider?.disabled||box.collider===skip)continue;const hit=ray.intersectBox(box,point);if(hit){const d=ray.origin.distanceTo(hit);if(d<best)best=d;}}return best;}
function clearLine(a,b,skip=null){const delta=new THREE.Vector3().subVectors(b,a),d=delta.length();if(d<.01)return true;return blockerDistance(new THREE.Ray(a.clone(),delta.divideScalar(d)),d,skip)>=d-.05;}

const itemMaterial=new THREE.MeshStandardMaterial({color:0x6b7055,metalness:.4,roughness:.62});
function itemMesh(kind){if(kind==='grenade')return createGrenadeModel(THREE);if(kind==='knives'){const knife=createKnife(THREE).scene;knife.rotation.x=Math.PI/2;return knife;}if(kind!=='ammo')throw new Error('Unsupported supply '+kind);const group=new THREE.Group(),box=new THREE.Mesh(new THREE.BoxGeometry(.28,.15,.19),itemMaterial);group.add(box);const brass=new THREE.MeshStandardMaterial({color:0xc1a564,metalness:.7,roughness:.4});for(let i=0;i<5;i++){const round=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.08,8),brass);round.rotation.z=Math.PI/2;round.position.set((i-2)*.044,.085,0);group.add(round);}group.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return group;}
function removeItem(item){
 // Shared marker materials live until the end of the run.
 item.object.userData.pickupMarker?.removeFromParent();
 scene.remove(item.object);if(item.ownedResources)disposeObject(item.object,{textures:false,shared:false});else item.object.traverse(o=>{if(o.skeleton)disposeOnce(o.skeleton);});const index=interactions.indexOf(item);if(index>=0)interactions.splice(index,1);const dropped=loot.indexOf(item);if(dropped>=0)loot.splice(dropped,1);if(currentNear===item)currentNear=null;}
function addItem(x,z,kind,label,action,opts={}){const object=opts.object||itemMesh(kind);object.position.set(x,opts.y??.65,z);scene.add(object);const i={id:'item-'+itemSequence++,position:new THREE.Vector3(x,0,z),object,kind,label,action,done:false,range:opts.range??1.8,condition:opts.condition||(()=>true),persistent:!!opts.persistent,priority:opts.priority||0,mapIndex:district.chapterWorld.index,ownedResources:!opts.object,dropped:!!opts.dropped};interactions.push(i);if(i.dropped){loot.push(i);while(loot.length>MAX_DROPPED_LOOT)removeItem(loot[0]);}return i;}
function syncEquipment(){for(const w of weapons)w.owned=Object.values(bag.equipped).includes(w.id);if(!weapons[activeIndex]?.owned)setWeapon(3);updateHUD();}
function collect(kind){const def=ITEMS[kind];if(!def)return false;if(kind==='ammo'){if(expanded){for(const w of weapons)if(w.capacity&&bag.hasWeapon(w.id))w.reserve+=w.id==='pump'?10:w.automatic?30:18;notify('AMMUNITION RECOVERED');}else{weapons[0].reserve+=18;weapons[1].reserve+=10;weapons[2].reserve+=30;notify('AMMO +30 carbine / +18 revolver / +10 shells');}}
 else if(kind==='grenade'){if(grenadeCount>=6){notify('Grenade belt full: 6 / 6.');return false;}grenadeCount++;notify('GRENADE RECOVERED · H TO THROW');}
 else if(kind==='knives'){if(throwingKnives>=KNIFE_CAPACITY){notify('Throwing belt full: 10 / 10.');return false;}throwingKnives++;notify('Throwing knife recovered · G to throw');}
 else if(def.slot&&bag.hasWeapon(kind)){const w=weapons[def.weapon];if(w.id==='melee')return false;w.reserve+=w.capacity;notify('Recovered '+w.capacity+' spare rounds for '+w.name);}
 else {const result=def.slot?bag.equipDiscovery(kind):bag.take(kind);if(!result.ok){notify(result.reason);return false;}syncEquipment();if(def.slot)setWeapon(def.weapon);notify(def.name+' EQUIPPED · '+(def.slot==='primary'?'1':def.slot==='secondary'?'2':'3')+' TO SELECT'+(result.old?' · PREVIOUS WEAPON IN TAB / PACK':''),5);}
 suppliesCollected++;updateHUD(true);return true;}
function weaponPickupObject(kind){const index=ITEMS[kind].weapon,source=weapons[index].gltf.scene;let gun;if(['service-pistol','smg'].includes(kind)){let prefab=pickupPrefabs.get(kind);if(!prefab){prefab=createMergedPickup(THREE,source);pickupPrefabs.set(kind,prefab);}gun=prefab.scene.clone();}else gun=cloneSkeleton(source);const box=new THREE.Box3().setFromObject(gun),size=box.getSize(new THREE.Vector3());gun.position.sub(box.getCenter(new THREE.Vector3()));const pivot=new THREE.Group();pivot.add(gun);pivot.scale.setScalar(.8/Math.max(size.x,size.y,size.z));pivot.rotation[size.x>size.z?'x':'z']=Math.PI/2;pivot.rotation.y=.5;return pivot;}
function supplyDrop(x,z,kind,dropped=false,{unlockWave=0}={}){const weapon=!!ITEMS[kind].slot;let object;if(weapon){object=new THREE.Group();object.add(weaponPickupObject(kind));let material=pickupLabels.get(kind);if(!material){const c=document.createElement('canvas');c.width=256;c.height=64;const ctx=c.getContext('2d');ctx.fillStyle='#101613e8';ctx.fillRect(0,0,256,64);ctx.strokeStyle='#dbb16d';ctx.lineWidth=3;ctx.strokeRect(2,2,252,60);ctx.fillStyle='#f3ddb2';ctx.font='bold 24px sans-serif';ctx.textAlign='center';ctx.fillText(({rifle:'CARBINE',pump:'SHOTGUN',smg:'SMG','service-pistol':'SERVICE PISTOL',pistol:'REVOLVER',melee:'KNIFE'}[kind]||kind)+' · E',128,40);material=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false});pickupLabels.set(kind,material);}const marker=new THREE.Sprite(material);marker.scale.set(1.32,.33,1);marker.position.y=1.1;object.add(marker);object.userData.pickupMarker=marker;}
 const unlocked=()=>!unlockWave||chapter.waveIndex>=unlockWave||['clear','chapter-clear'].includes(chapter.phase)&&chapter.waveIndex+1>=unlockWave;
 const item=addItem(x,z,kind,()=>!unlocked()?'CARBINE CACHE · CLEAR WAVE '+unlockWave:item===rescueTarget()?'Send SOS + collect ammo':weapon&&bag.hasWeapon(kind)?'Scavenge '+ITEMS[kind].name+' ammunition':(weapon?'Equip ':'Collect ')+ITEMS[kind].name,()=>{if(!unlocked()){notify('Carbine unlocks after wave '+unlockWave+'. Keep its marker in sight.',4);return false;}const ok = collect(kind);
 if (ok && item === rescueTarget()) relayCoordinates(item);
 return ok;},{y:weapon?.16:.12,dropped,...(object?{object}:{})});if (expanded && !practice && !dropped && kind==='ammo' && item.mapIndex!==9) {
   let material = pickupLabels.get('sos');
   if (!material) {
     const canvas=document.createElement('canvas');
     canvas.width=256;
     canvas.height=64;
     const ctx=canvas.getContext('2d');
     ctx.fillStyle='#111e23';
     ctx.fillRect(0,0,256,64);
     ctx.strokeStyle='#dfaf64';
     ctx.lineWidth=4;
     ctx.strokeRect(2,2,252,60);
     ctx.font='bold 28px sans-serif';
     ctx.textAlign='center';
     ctx.fillStyle='#f6cf8f';
     ctx.fillText('SOS  /  AMMO',128,42);
     material=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(canvas),depthWrite:false});
     pickupLabels.set('sos',material);
   }
   const marker=new THREE.Sprite(material);
   marker.scale.set(1.32,.33,1);
   marker.position.y=1.1;
   item.object.add(marker);
   item.object.userData.pickupMarker=marker;
 }
 item.unlockWave=unlockWave;item.unlocked=unlocked;return item;}
function discoveryTarget(){if(!expanded||signalMission)return null;return interactions.filter(i=>ITEMS[i.kind]?.slot&&!i.done&&i.mapIndex===district.chapterWorld.index&&!bag.hasWeapon(i.kind)).sort((a,b)=>distance(a.position,player.position)-distance(b.position,player.position))[0]||null;}
function discoveryHint(item){const d=Math.round(distance(item.position,player.position)),dx=item.position.x-player.position.x,dz=item.position.z-player.position.z,angle=Math.atan2(-dx,-dz)-yaw,turn=Math.atan2(Math.sin(angle),Math.cos(angle));return !item.unlocked()?'CARBINE UNLOCKS AFTER WAVE '+item.unlockWave:(weapons[ITEMS[item.kind].weapon].name+' · '+d+' M · '+(Math.abs(turn)<.3?'AHEAD':turn>0?'LEFT':'RIGHT'));}


function buildMissionObjects(){buildDoors();for(const item of runPlan.supplies)if(freeAt(item.x,item.z,.15))supplyDrop(item.x,item.z,item.kind,false,{unlockWave:item.unlockWave});}
function slotWeapon(slot,fallback){const kind=bag.equipped[slot]||bag.items.find(item=>ITEMS[item.kind]?.slot===slot)?.kind;return ITEMS[kind]?.weapon??fallback;}
function chooseGun(index){const w=weapons[index];if(!w||mode!=='playing')return;if(index===3){if(weaponState!=='melee')setWeapon(3);return;}if(!w.owned){const item=bag.items.find(i=>i.kind===w.id);if(!item){const unlock=expanded&&ARMORY_V2.find(item=>item.id===w.id);notify(unlock?'Find '+w.name+' in chapter '+unlock.chapter+(unlock.unlockWave?' after wave '+unlock.unlockWave:'')+' · M shows caches.':'Find this weapon in the district · M opens the map.',4);return;}const result=bag.equip(item.id);if(!result.ok){notify(result.reason);return;}syncEquipment();}switchWeapon(index);}
function operateDoor(d,open,force=false){if(d.open===open)return true;if(!open){if(d.broken)return false;const occupied=[player.position,...enemies.filter(e=>!e.dead).map(e=>e.root.position)];if(occupied.some(p=>Math.abs(p.x-d.position.x)<.6&&Math.abs(p.z-d.position.z)<1.85))return false;}if(open&&d.braced){d.braced=false;d.brace.visible=false;d.integrity=Math.min(d.integrity,3.8);}d.open=open;d.target=open?d.direction*Math.PI/2:0;d.blocker.disabled=open;if(force)d.broken=true;nav.rebuild();bossNav?.rebuild();houndNav?.rebuild();stalkerNav?.rebuild();for(const e of enemies){e.path=[];e.pathTimer=0;}emitNoise(new THREE.Vector3(d.position.x,0,d.position.z),force?18:7);return true;}
function buildDoors(doors=district.allDoors){for(const d of doors){d.jammed=d.name===runPlan.blockedEntrance;d.jamBar=new THREE.Mesh(new THREE.BoxGeometry(.28,.13,2.7),new THREE.MeshStandardMaterial({color:0x8f6949,roughness:.95}));d.jamBar.position.set(0,1.5,1.475);d.jamBar.rotation.x=.18;d.jamBar.visible=d.jammed;d.hinge.add(d.jamBar);d.brace=new THREE.Mesh(new THREE.BoxGeometry(.26,.12,2.8),new THREE.MeshStandardMaterial({color:0x94775a,roughness:.95}));d.brace.position.set(0,1.15,1.475);d.brace.visible=false;d.hinge.add(d.brace);interactions.push({id:'door-'+d.name,position:new THREE.Vector3(d.position.x,0,d.position.z),object:d.leaf,kind:'door',doorRef:d,mapIndex:d.mapIndex,label:()=>d.broken?'Broken door':d.jammed?((player.position.x-d.position.x)*d.direction>0?'Release the entrance bar':'Jammed entrance · low hatch / X'):`${d.open?'Close':'Open'} ${d.name} door`,done:false,range:2.5,condition:()=>!d.broken,persistent:true,repeatable:true,priority:-.3,skipCollider:d.blocker,action:()=>{if(d.jammed){if((player.position.x-d.position.x)*d.direction<=0){notify('Entrance jammed. Duck through the marked low hatch, then release the bar from inside.',4);return false;}d.jammed=false;d.jamBar.visible=false;notify('Released the jammed entrance from inside.',2);}const changed=operateDoor(d,!d.open);notify(changed?`${d.open?'Opened':'Closed'} ${d.name}`:'Step clear of the doorway before closing.',2);return changed;}});}}
function braceDoor(){if(mode!=='playing'||stamina<25)return;const d=district.doors.find(d=>!d.jammed&&!d.open&&!d.broken&&!d.braceUsed&&(player.position.x-d.position.x)*d.direction>0&&distance(d.position,player.position)<2.5&&clearLine(camera.position,new THREE.Vector3(d.position.x,1.2,d.position.z),d.blocker));if(!d){notify('Close an intact nearby door and brace it from inside. Each door can be braced once.');return;}d.braceUsed=true;d.braced=true;d.brace.visible=true;d.integrity+=3;stamina-=25;emitNoise(player.position,11);notify('Door braced. It buys time; the low hatch is your exit.',3);}
function storyMapOptions(){return {story:expanded,supplies:()=>interactions.filter(i=>i.kind!=='door'&&!i.dropped&&!i.done&&i.mapIndex===district.chapterWorld.index).map(i=>({x:i.position.x,z:i.position.z,relay:i.kind==='relay',relayId:i.relayId,name:i.kind==='relay'?'Relay '+i.relayId+(signalMission?.relays.find(r=>r.id===i.relayId)?.powered?' · powered':' · link with E'):ITEMS[i.kind]?.name||'Supply',weapon:!!ITEMS[i.kind]?.slot}))};}
function showMap(){if(!district)return;const running=mode==='playing',wasPaused=mode==='paused',options=storyMapOptions(),supplies=expanded?options.supplies():[];if(running){mode='paused';release();}const caches=expanded?'<p class="map-caches"><b>FIELD MARKERS</b>&nbsp;&nbsp;'+(supplies.length?supplies.map((item,index)=>(index+1)+' · '+item.name).join(' &nbsp; / &nbsp; '):'None remaining')+'</p>':'';openDialog('BLACKWATER / TACTICAL MAP','Know your escape routes.',caches+'<canvas id="largeMap" width="520" height="520" aria-label="District cover map"></canvas><p>Sector: '+district.chapterWorld.current.label+'</p>'+(district.chapterWorld.current.description?'<p>'+district.chapterWorld.current.description+'</p>':'')+'<p>Buildings offer cover. E operates doors; F braces once from inside. X ducks through low escape hatches. Clear every incoming zombie to finish a wave.'+(expanded?' Amber markers show supplies and weapon discoveries. Lettered diamonds mark Signal Nine relays.':'')+'</p>',[['CLOSE MAP',()=>{closeDialog();if(running)resume();else if(wasPaused){mode='playing';pause();}}]]);new MissionMap($('largeMap'),district,chapter,options).draw(player.position,yaw,true);}
function showBriefing(){const actions=[['BACK TO MAIN MENU',()=>{closeDialog();$('briefingOpen').focus?.();}]];openDialog('SIGNAL NINE / MISSION BRIEFING','Hold Blackwater.','<p>The Mercer Lab outbreak has reached the river. Follow the emergency signal across four acts and twelve chapters, with five waves per checkpoint. Hounds arrive in waves three and four; Wardens lead wave five.</p><p>Open the tactical map with M once in the field.</p><p><b>WASD move · Shift run · X duck · Space jump</b><br>V quick knife · 3 equips the knife · G throws a blade · H throws a grenade · E collects supplies.<br>'+(touch?'':'U releases the cursor to use HUD controls; combat continues. Press U or click the scene to aim again.<br>')+'Use doors and low hatches for cover. Equipment and health carry into the next chapter.</p>',actions);}
function showArsenal(){
 openDialog('ARMORY / STORY','Weapon profiles',kitPicker(false)+'<details class="field-intel"><summary>CONTROLS &amp; PACK</summary><p><b>V · QUICK KNIFE</b> — slash immediately, then return to your firearm.<br><b>3 + LEFT CLICK</b> — equip the field knife.<br><b>G</b> — throw a belt blade; E recovers it.<br><b>H</b> — throw a grenade in Story; take cover.<br>1 · Equipped primary · 2 · Equipped secondary<br>4 · Shotgun · 5 · Service pistol · 6 · Compact SMG when found<br>B · Automatic fire mode · R · Reload · E · Collect / operate doors</p><p>Story begins with a revolver and knife. Find more firearms and grenades as you progress. The backpack holds 12 load units; primary, secondary and the permanent knife have separate slots.</p></details>',[['BACK',closeDialog]]);
 bindKits();
}

function objectiveTarget(){const discovery=discoveryTarget();if(discovery?.unlocked()&&!bag.equipped.primary)return discovery.position;const relay=signalMission?.target(chapter.waveIndex);if(relay)return relay;const alive=enemies.filter(e=>!e.dead);if(!chapter.queue.length&&alive.length<=3&&alive.length)return alive.reduce((a,b)=>a.root.position.distanceToSquared(player.position)<b.root.position.distanceToSquared(player.position)?a:b).root.position;return district.chapterWorld?.current.focus||district.landmarks.radio;}
function updateHUD(force=false,now=performance.now()){hudDirty=true;if(!force&&now-lastHUDAt<HUD_INTERVAL)return;lastHUDAt=now;hudDirty=false;const w=weapons[activeIndex];if(!w)return;const aimedEnemy=updateCombatReadout();
 $('health').textContent=Math.ceil(health);$('healthBar').style.width=health/maxHealth*100+'%';$('healthBar').style.background=health<30?'#e66b58':'#c5d7ca';$('staminaBar').style.width=stamina+'%';$('staminaReadout').textContent='STAMINA '+Math.ceil(stamina)+'%';$('staminaBar').style.background=pace.exhausted?'#e6aa70':'#c6b58b';
 $('supplies').textContent=`PACK ${bag.weight}/${bag.capacity} · BLADES ${throwingKnives}/10 · G THROW`+(expanded?` · GRENADES ${grenadeCount}/6 · H THROW`:'');$('touchGrenade').hidden=!expanded;$('touchGrenade').setAttribute('aria-label','Throw grenade; '+grenadeCount+' remaining');
 $('stanceReadout').textContent=motor?.crouched?'CROUCHED':motor&&!motor.grounded?'AIRBORNE':pace.exhausted?'RECOVERING BREATH':pace.sprinting?'RUNNING':'WALK · SHIFT RUN';
 for(const [id,baseIndex] of [['slotRifle',2],['slotPistol',0],['slotKnife',3],['slotShotgun',1]]){const index=id==='slotRifle'?slotWeapon('primary',2):id==='slotPistol'?slotWeapon('secondary',0):baseIndex,el=$(id);el.setAttribute('aria-label','Equip '+weapons[index].name);el.classList.toggle('selected',activeIndex===index);el.disabled=!weapons[index].owned&&!bag.items.some(i=>i.kind===weapons[index].id);el.setAttribute('aria-pressed',String(activeIndex===index));}$('weaponName').textContent=w.name;$('ammo').textContent=w.id==='melee'?'—':String(w.ammo).padStart(2,'0');$('reserve').textContent=w.id==='melee'?'MELEE':'/ '+w.reserve;
 $('weaponStatus').textContent=weaponState==='melee'?'SLASHING':weaponState==='reload'?'RELOADING':weaponState==='swap'?'SWAPPING':w.id==='melee'?'CLICK SLASH · G THROW':(expanded&&w.id==='pump'?`${w.capacity} SHELLS / CLOSE RANGE`:w.label)+(w.automatic?' / '+rifleMode.toUpperCase():'');
 $('knifeReadout').textContent=weaponState==='melee'?'KNIFE · SLASHING':stamina<10?'KNIFE · LOW STAMINA':'V QUICK KNIFE · 3 EQUIP';$('knifeCooldown').style.width=(weaponState==='melee'?clamp(stateTime/.55,0,1)*100:0)+'%';
 $('chapter').textContent=`CH ${chapter.chapterIndex+1} / ${chapter.chapters.length} · WAVE ${chapter.waveIndex+1} / 5`;$('objectiveText').textContent=signalMission?signalObjective():discoveryTarget()?discoveryHint(discoveryTarget()):waveComposition(chapter.current);$('waveReadout').textContent=`${chapter.alive} ACTIVE   /   ${chapter.queue.length} INBOUND   /   ${chapter.killed} CLEARED`;$('waveProgress').style.width=(chapter.killed/chapter.current.total*100)+'%';$('killCount').textContent=String(kills).padStart(3,'0');$('tacticsReadout').textContent=intelligenceForWave(chapter.round).hint;
 const ready=mode==='playing'&&weaponState==='ready'&&throwingKnives>0&&stamina>=8&&simTime-lastThrow>=.7;$('throwAction').disabled=!ready;$('throwCount').textContent=throwingKnives+' / 10';$('touchThrow').textContent='THROW '+throwingKnives;$('throwHint').textContent=!throwingKnives?'NO BLADES · Recover with E':stamina<8?'NEED 8 STAMINA TO THROW':weaponState!=='ready'?'FINISH YOUR ACTION, THEN G TO THROW':'Aim at a target · G throws · E recovers';
 const wardens=enemies.filter(e=>e.type==='boss'&&!e.dead),inboundWardens=chapter.queue.filter(t=>t==='boss').length,remainingWardens=wardens.length+inboundWardens,totalWardens=chapter.current.composition.boss||wardens.length;
 const boss=aimedEnemy?.type==='boss'?aimedEnemy:wardens.find(e=>e.state==='charge-windup')||wardens[0];$('bossReadout').hidden=remainingWardens===0;document.body.classList.toggle('boss-active',remainingWardens>0);if(remainingWardens){const charging=wardens.some(e=>e.state==='charge-windup'),phase=boss?.charge?.signal?boss.charge.label:charging?'CHARGE — MOVE ASIDE':!boss?'NEXT WARDEN INBOUND':boss.state==='charge-dash'?'CHARGING':boss.state==='charge-recover'?'RECOVERING':boss.hp/boss.maxHP<=.5?'ENRAGED':'HOLD THE LINE';$('bossName').textContent=(boss?(boss.charge?.signal?'SIGNAL WARDEN':'WARDEN '+boss.wardenNumber):'WARDENS INBOUND')+' · '+remainingWardens+'/'+totalWardens+(innerWidth<700?'':' REMAIN');$('bossPhase').textContent=phase;$('bossHealth').style.width=(boss?clamp(boss.hp/boss.maxHP*100,0,100):0)+'%';$('bossHealthText').textContent=boss?Math.ceil(boss.hp)+' / '+Math.ceil(boss.maxHP)+' · '+wardens.length+' ACTIVE':inboundWardens+' STILL INBOUND';$('bossReadout').classList.toggle('charging',charging);}

 const countdownText=chapter.phase==='countdown'?'Wave '+(chapter.waveIndex+1)+' starts in '+Math.ceil(chapter.countdown):'';if($('countdownStatus').textContent!==countdownText)$('countdownStatus').textContent=countdownText;
 if(combatHUD.ctx)applyHUDControlLayout(document,{width:innerWidth,height:innerHeight,touch});
 const rescue=rescueTarget(), discovery=rescue && distance(rescue.position,player.position)<3 ? null : discoveryTarget();const task=fieldTask(),labTask=task||mercerTask(discovery,rescue);
 if(task)$('objectiveText').textContent=task.join(' · ');
 const hudSlots=[slotWeapon('primary',2),slotWeapon('secondary',0),3,1];combatHUD.draw({fieldProgress:task?assignment.progress/assignment.goal:null,missionTitle:labTask?labTask[0]:signalMission?'SIGNAL NINE · '+signalMission.powered+'/3 ONLINE':discovery?'WEAPON CACHE':rescue?'SEND SOS · OPTIONAL':expanded?'ESCORT THE CONVOY':null,missionText:labTask?labTask[1]:signalMission?signalObjective():discovery?discoveryHint(discovery):rescue?rescueDirection(rescue):assignment?.done?'TEAM SAFE · HOLD THE LINE':expanded?'SOS SENT · HOLD FOR EXTRACTION':null,selectedSlot:hudSlots.indexOf(activeIndex),slotsEnabled:hudSlots.map(i=>weapons[i].owned||bag.items.some(item=>item.kind===weapons[i].id)),bladeCount:throwingKnives,grenadeEnabled:expanded,grenadeCount,throwReady:ready,knifeLabel:$('knifeReadout').textContent,throwHint:$('throwHint').textContent,knifeActive:weaponState==='melee',fireHeld:input.fire,aiming:input.aim,crouched:motor?.crouched,width:innerWidth,height:innerHeight,ratio:devicePixelRatio,touch,health,maxHealth,stamina,exhausted:pace.exhausted,stance:$('stanceReadout').textContent,pack:bag.weight,weapon:w.name,profile:kitFor(w.id).name,ammo:w.id==='melee'?'—':String(w.ammo).padStart(2,'0'),ammoValue:w.ammo,revolverChambers:w.revolver?.chambers,revolverAngle:w.revolver?.angle,reserve:w.id==='melee'?'KNIFE':w.reserve,capacity:w.capacity,action:$('weaponStatus').textContent,reloading:weaponState==='reload',chapter:chapter.chapterIndex+1,chapterTitle:chapter.currentChapter.title,totalChapters:chapter.chapters.length,wave:chapter.waveIndex+1,phase:chapter.phase,alive:chapter.alive,inbound:chapter.queue.length,kills,countdown:chapter.countdown,tactic:intelligenceForWave(chapter.round).name});
 missionMap?.draw(player.position,yaw);
}
function updateCombatReadout(){
 if(!camera)return;const direction=camera.getWorldDirection(new THREE.Vector3());let focused=null,best=Infinity;
 for(const e of enemies){if(e.dead||e.root.position.distanceToSquared(camera.position)>24*24)continue;const point=headPosition(e),delta=point.clone().sub(camera.position),distance=delta.length(),dot=delta.normalize().dot(direction);if(distance>20||dot<.94||!clearLine(camera.position,point))continue;const cost=distance+(1-dot)*20;if(cost<best){best=cost;focused=e;}}
 $('enemyReadout').hidden=!focused||focused.type==='boss';
 if(focused){const state=focused.forcingDoor?'FORCING DOOR':focused.state==='attack'?focused.bite?.phase==='windup'?'WINDING UP':'COMMITTED':({idle:'UNALERTED',pursue:'CLOSING',investigate:'SEARCHING',stagger:'STAGGERED',recover:'RECOVERING'}[focused.state]||focused.state.toUpperCase());$('enemyReadoutLabel').textContent=focused.profile.name+' · '+state;$('enemyHealthFill').style.width=clamp(focused.hp/focused.maxHP*100,0,100)+'%';$('enemyReadoutHealth').textContent=Math.max(0,Math.ceil(focused.hp))+' / '+Math.ceil(focused.maxHP);}
 $('combatFeedback').textContent=feedbackTime>0?feedbackText:'';return focused;
}
function setWeapon(index){if(!weapons[index]?.owned)return;weapons[activeIndex]?.revolver?.cancelReload();weapons.forEach((w,i)=>w.model.visible=i===index);activeIndex=index;playHands(weapons[index],'Ready');weaponState='ready';stateTime=0;input.fire=false;input.firePressed=false;updateHUD();}
function switchWeapon(index){if(mode!=='playing'||!weapons[index]?.owned||index===activeIndex)return;if(weaponState==='melee')return;weapons[activeIndex]?.revolver?.cancelReload();swapTarget=index;weaponState='swap';stateTime=.38;input.fire=false;input.firePressed=false;audio.play('metal');updateHUD();}
function nextWeapon(dir=1){for(let i=1;i<=weapons.length;i++){const idx=(activeIndex+i*dir+weapons.length*2)%weapons.length;if(weapons[idx].owned){switchWeapon(idx);return;}}}
function reload(){const w=weapons[activeIndex];if(mode!=='playing'||!w.owned||weaponState!=='ready'||w.id==='melee'||w.ammo>=w.capacity)return;if(w.reserve<=0){notify('No reserve rounds. Scavenge supplies or use the knife.');return;}w.revolver?.reload(w.reserve);weaponState='reload';stateTime=w.reload;playHands(w,'Reload',stateTime);input.aim=false;audio.play('metal');updateHUD();}


function emitNoise(position,radius){noiseEvents.push({position:position.clone(),radius:radius*noiseBonus,time:simTime,sequence:++noiseSequence});$('noiseReadout').textContent=radius>=25?'LOUD · INFECTED CAN HEAR':radius>=10?'NOISY · '+Math.round(radius)+' M':'QUIET';noiseEvents=noiseEvents.slice(-6);}
const distressCalls = [
  'Mercer staff are trapped in the east stairwell. The street crew has their position.',
  'A bus shelter answered. Dispatch is routing the convoy around the wrecks.',
  'The quarantine team opened a corridor for the evacuation buses.',
  'Three families in the flats heard the all-clear. They are moving underground.',
  'Maintenance has the tunnel coordinates. The last train is on standby.',
  'The pump crew got your warning and moved to high ground.',
  'Station control has the passenger list. The platform is clear.',
  'A fire crew is escorting the convoy through the ash.',
  'The convoy reached the transmitter road. Signal Nine is still silent.',
  'Signal Nine is on the air.',
  'The relief column has a fix on the transmitter. Hold the perimeter.',
  'The last boat has the survivors’ coordinates. Keep the crossing clear.'
];

const kits = {
  standard: {name:'Standard', spread:1, interval:1, noise:1, damage:1},
  focus: {name:'Focus', spread:.62, interval:1.18, noise:1, damage:1},
  ghost: {name:'Ghost', spread:1, interval:1, noise:.6, damage:.86},
  rush: {name:'Rush', spread:1.32, interval:.86, noise:1, damage:1}
};
const preferences = new Map();
try {
  const saved = JSON.parse(localStorage.getItem('ll-kits-v1') || '{}');
  for (const spec of ARMORY_V2) {
    if (Object.hasOwn(kits, saved?.[spec.id])) preferences.set(spec.id, saved[spec.id]);
  }
} catch { /* In-memory selections still work with blocked storage. */ }

function kitFor(id) {
  return kits[preferences.get(id) || 'standard'];
}

function kitPicker(inRun) {
  const choices = Object.entries(kits);
  const rows = ARMORY_V2.filter(spec => spec.reserve && spec.id !== 'grenade').map(spec => {
    const options = choices.map(([id,kit]) =>
      `<option value="${id}" ${kit === kitFor(spec.id) ? 'selected' : ''}>${kit.name}</option>`
    ).join('');
    const acquired = inRun && bag.hasWeapon(spec.id);
    const availability = acquired ? 'PACKED' : 'CH ' + spec.chapter + (spec.unlockWave ? ' · AFTER WAVE 1' : '');
    return `<label class="kit-row"><span><b>${spec.name}</b><small>${availability} · ${spec.capacity} ROUNDS</small></span>
      <select aria-label="${spec.name} profile" id="kit-${spec.id}">${options}</select></label>`;
  }).join('');
  return `<section class="field-kits"><p>Pick a profile for each discovery. Standard keeps the original stats.</p>
    <dl><dt>Focus</dt><dd>38% tighter spread · 18% longer between shots</dd>
    <dt>Ghost</dt><dd>40% smaller noise radius · 14% less damage</dd>
    <dt>Rush</dt><dd>14% shorter shot interval · 32% wider spread</dd></dl>
    ${rows}<p id="kit-feedback" role="status">Profiles apply when equipped.</p></section>`;
}

function bindKits() {
  for (const {id} of ARMORY_V2) {
    const select = $('kit-' + id);
    if (!select) continue;
    select.onchange = () => {
      if (!Object.hasOwn(kits, select.value)) return;
      preferences.set(id, select.value);
      try {
        localStorage.setItem('ll-kits-v1', JSON.stringify(Object.fromEntries(preferences)));
        $('kit-feedback').textContent = kitFor(id).name + ' saved on this device.';
      } catch {
        $('kit-feedback').textContent = 'Applied for this session. Storage unavailable.';
      }
      if (mode === 'paused') updateHUD(true);
    };
  }
}

// Chapter-local power and evacuation sequence. Either objective can be done first.
let mercer;
function createMercerWing() {
  const group = new THREE.Group();
  group.name = 'Mercer / isolation wing';
  scene.add(group);
  const steel = new THREE.MeshStandardMaterial({color:0x39444a, roughness:.57, metalness:.51});
  const trim = new THREE.MeshStandardMaterial({color:0xb68b4a, roughness:.68});
  const beacon = new THREE.MeshBasicMaterial({color:0xff5327});
  const cube = new THREE.BoxGeometry();
  const batches=new Map();
  function box(parent, material, x,y,z, w,h,d) {
    if (parent===group) {
      if (!batches.has(material)) batches.set(material,[]);
      batches.get(material).push(new THREE.Matrix4().makeScale(w,h,d).setPosition(x,y,z));
      return;
    }
    const mesh = new THREE.Mesh(cube,material);
    mesh.scale.set(w,h,d);
    mesh.position.set(x,y,z);
    parent.add(mesh);
  }
  const facade = new THREE.MeshStandardMaterial({color:0x414748,roughness:.77});
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(17,8.5), facade);
  wall.position.set(0,4.25,-51.44);
  group.add(wall);
  // Stream the optional wing texture after the player chooses Story.
  new THREE.TextureLoader().loadAsync('./assets/sky/mercer-b04.jpg').then(map=>{
    if (disposed) {map.dispose();return;}
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    facade.map = facade.emissiveMap = map;
    facade.emissive.setHex(0xffffff);
    facade.emissiveIntensity = .58;
    facade.color.setHex(0xd4d8db);
    facade.needsUpdate = true;
  }).catch(()=>{ /* Keep the physical housing and signal during offline play. */ });
  box(group,steel,0,4.25,-54,17,8.5,5);
  box(group,steel,0,8.57,-53.6,17.4,.18,5.4);
  box(group,steel,0,5.56,-51.27,17.1,.14,.39);
  for (const side of [-1,1]) {
    box(group,steel,side*8.47,4.3,-51.2,.25,8.6,.42);
    box(group,steel,side*3.27,2.07,-51.28,.13,4.14,.22);
    box(group,steel,side*5.85,8.94,-53,3.4,.84,2.7);
    box(group,steel,side*7.54,9.83,-53,.07,3.1,.07);
    box(group,beacon,side*7.54,11.39,-53,.12,.15,.12);
  }
  for (const [material,matrices] of batches) {
    const mesh = new THREE.InstancedMesh(cube,material,matrices.length);
    matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));
    group.add(mesh);
  }
  const light = new THREE.PointLight(0xff5829,22,10,2);
  light.position.set(-2.35,2.2,-41.56);
  group.add(light);
  const consoleRoot = new THREE.Group();
  box(consoleRoot,steel,0,0,0,.83,1.15,.21);
  box(consoleRoot,trim,0,.58,.05,.94,.07,.36);
  box(consoleRoot,beacon,0,.43,.12,.69,.045,.03);
  const screen = document.createElement('canvas');
  screen.width=512;
  screen.height=320;
  const texture = new THREE.CanvasTexture(screen);
  texture.colorSpace=THREE.SRGBColorSpace;
  const display = new THREE.Mesh(new THREE.PlaneGeometry(.74,.6),new THREE.MeshBasicMaterial({map:texture}));
  display.position.z=.116;
  consoleRoot.add(display);
  function refresh() {
    const ctx=screen.getContext('2d');
    ctx.fillStyle='#101a1b';
    ctx.fillRect(0,0,512,320);
    ctx.textAlign='center';
    ctx.fillStyle='#f2e7cf';
    ctx.font='bold 48px sans-serif';
    ctx.fillText('ISOLATION B-04',256,78);
    ctx.fillStyle=mercer.power?'#99ebce':'#ffb362';
    ctx.font='bold 55px sans-serif';
    ctx.fillText(mercer.power?'ONLINE':'POWER OUT',256,175);
    ctx.font='bold 32px sans-serif';
    ctx.fillText(mercer.power?'EVACUATION GRID':'INTERACT TO RESET',256,260);
    texture.needsUpdate=true;
  }
  const breaker=addItem(-3.94,-42.15,'breaker',()=>mercer.power?'Isolation power online':'Restore B-04 power',()=>{
    if (mercer.power) return false;
    mercer.power=true;
    beacon.color.setHex(0x98ffd0);
    light.color.setHex(0xffc079);
    light.intensity=26;
    refresh();
    audio.play('metal');
    if(!evacuateLab())notify('RHEA · POWER RESTORED · SEND THE SOS FROM THE AMMO CACHE',5);
    updateHUD(true);
    return false;
  },{object:consoleRoot,y:1.38,priority:1,range:2.3,persistent:true,condition:()=>!mercer.power});
  mercer={group,breaker,power:false,sos:false,rescued:false};
  refresh();
}

function evacuateLab(){
  if(!mercer?.power || !mercer.sos || mercer.rescued)return false;
  mercer.rescued=true;
  const bonus=Math.min(3,KNIFE_CAPACITY-throwingKnives);
  throwingKnives+=bonus;
  weapons[0].reserve+=12;
  notify('RHEA · LAB TEAM SAFE · +12 RESERVE' + (bonus?' / +'+bonus+' BLADES':''),6);
  return true;
}

function mercerTask(discovery,rescue){
  if(!mercer?.group.visible || mercer.rescued)return null;
  if(discovery?.unlocked() && !bag.equipped.primary && !mercer.power && !mercer.sos)return null;
  if(!mercer.power)return ['RESTORE B-04 · OPTIONAL',rescueDirection(mercer.breaker,'BREAKER')];
  return rescue ? ['EVACUATE LAB TEAM',rescueDirection(rescue)] : null;
}

function rescueTarget() {
  if (!expanded || signalMission || practice) return null;
  return interactions.find(item => !item.done && !item.dropped && item.kind === 'ammo'
    && item.mapIndex === district.chapterWorld.index);
}

function rescueDirection(item,label='AMMO CACHE') {
  const dx = item.position.x - player.position.x;
  const dz = item.position.z - player.position.z;
  const angle = Math.atan2(-dx,-dz) - yaw;
  const turn = Math.atan2(Math.sin(angle),Math.cos(angle));
  const bearing = Math.abs(turn)<.3 ? 'AHEAD' : turn>0 ? 'LEFT' : 'RIGHT';
  return label+' · ' + Math.round(Math.hypot(dx,dz)) + ' M ' + bearing;
}

// Optional dispatch work is scoped to the active chapter. It never gates
// wave completion and never changes the campaign score or checkpoint schema.
const assignments = [
  null,
  ['CLEAR THE BUS ROUTE','move',12,'The bus made it through Blackwater.'],
  ['HOLD THE CORRIDOR','hold',7,'The quarantine team got the last bus out.'],
  ['SILENT PASSAGE','quiet',6,'The families reached the tunnels undetected.'],
  ['POWER THE SWITCH','hold',6,'The service train is moving again.'],
  ['FLEE THE FLOOD','move',15,'The pump crew reached high ground.'],
  ['RADIO SILENCE','quiet',8,'Station control heard the evacuation code.'],
  ['OUTRUN THE ASH','move',16,'The fire crew cleared the industrial quarter.'],
  ['COVER THE CONVOY','hold',8,'The convoy reached the transmitter road.'],
  null,
  ['DEFEND THE SIGNAL','hold',10,'The relief column has a clean signal.'],
  ['REACH THE CROSSING','move',18,'The last boat pulled away with survivors.']
];
let assignment=null;
function fieldTask(){
  const a=assignment;
  if(!a||a.done)return null;
  const meters=distance(player.position,a.origin);
  const left=Math.ceil(a.goal-a.progress);
  const hint=a.type==='move'?'MOVE '+left+' M FARTHER FROM SOS':
    a.type==='quiet'?'CROUCH IN SILENCE · '+left+' S':
    meters>5?rescueDirection({position:a.origin},'RETURN'):'HOLD WITHIN 5 M · '+left+' S';
  return [a.title,hint];
}
function tickAssignment(dt){
  const a=assignment;
  if(!a||a.done||mode!=='playing')return;
  const meters=distance(player.position,a.origin);
  if(a.type==='move')a.progress=meters;
  else if(a.type==='hold'){if(meters<=5)a.progress+=dt;}
  else {
    if(!motor.crouched||noiseSequence!==a.noise)a.progress=0;
    else a.progress+=dt;
    a.noise=noiseSequence;
  }
  if(a.progress+1e-6<a.goal)return;
  a.done=true;
  health=Math.min(maxHealth,health+15);
  stamina=100;
  throwingKnives=Math.min(10,throwingKnives+2);
  notify(a.outcome+' · FIELD AID RECEIVED',5);
  updateHUD(true);
}
function relayCoordinates(item) {
  const recovered = Math.min(maxHealth - health,20);
  if (item.mapIndex===0 && mercer) {
    mercer.sos=true;
    health+=recovered;
    if (!evacuateLab()) notify('SOS SENT · RESET THE B-04 BREAKER TO FREE THE LAB TEAM',6);
    return;
  }
  health += recovered;
  const job=assignments[item.mapIndex];
  if(job){
    const [title,type,goal,outcome]=job;
    assignment={title,type,goal,outcome,progress:0,done:false,noise:noiseSequence,origin:item.position.clone()};
    notify('SOS SENT · OPTIONAL · '+title,4);
  }else notify('SOS SENT · ' + (recovered ? '+' + Math.ceil(recovered) + ' HP · ' : '') + distressCalls[item.mapIndex],6);
  updateHUD(true);
}

// A single dynamic batch carries every visible impact, including pellet bursts.
// Recycle the oldest sparks when a crowded scene reaches its budget.
function createImpactPool() {
  const limit = 128;
  const mesh = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1),
    new THREE.MeshBasicMaterial({vertexColors:false,depthWrite:false,blending:THREE.AdditiveBlending,transparent:true}),limit);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.frustumCulled = false;
  mesh.visible = false;
  mesh.name = 'Impact streaks';
  scene.add(mesh);
  const slots = Array.from({length:limit},()=>({
    p:new THREE.Vector3(),v:new THREE.Vector3(),color:new THREE.Color(),life:0
  }));
  const transform = new THREE.Object3D(), up = new THREE.Vector3(0,1,0);
  const direction = new THREE.Vector3(), fade = new THREE.Color();
  let cursor = 0;
  return {
    emit(position,color,count) {
      const blast = color === 0xffa94a;
      const speed = blast ? 6 : 1.6;
      for (let i=0;i<count;i++) {
        const s = slots[cursor];
        cursor = (cursor+1)%limit;
        s.p.copy(position);
        s.v.set(rand(-1,1),rand(.1,1.6),rand(-1,1)).multiplyScalar(speed);
        s.color.setHex(color);
        s.life = s.duration = blast ? rand(.3,.62) : rand(.12,.29);
        s.radius = rand(.005,.014);
      }
    },
    clear() {
      for (const s of slots) s.life = 0;
      mesh.visible = false;
    },
    step(dt) {
      let count = 0;
      for (const s of slots) {
        if (s.life<=0) continue;
        s.life -= dt;
        if (s.life<=0) continue;
        s.p.addScaledVector(s.v,dt);
        s.v.y -= 8*dt;
        const t = s.life/s.duration;
        transform.position.copy(s.p);
        transform.quaternion.setFromUnitVectors(up,direction.copy(s.v).normalize());
        transform.scale.set(s.radius*t,s.v.length()*.014*t,s.radius*t);
        transform.updateMatrix();
        mesh.setMatrixAt(count,transform.matrix);
        mesh.setColorAt(count++,fade.copy(s.color).multiplyScalar(t*t*2));
      }
      mesh.visible = count>0;
      mesh.count = count;
      if (count) {
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor.needsUpdate = true;
      }
    }
  };
}

let impactPool;
const markerView = new THREE.Vector3();
function fitPickupMarker(item) {
  const marker = item.object.userData.pickupMarker;
  if (!marker) return;
  marker.visible = false;
  if (item.done || item.mapIndex !== district.chapterWorld.index) return;
  marker.getWorldPosition(markerView);
  markerView.applyMatrix4(camera.matrixWorldInverse);
  const depth = -markerView.z;
  if (depth < .4 || depth > 22) return;
  const projection = camera.projectionMatrix.elements;
  const width = Math.min(1.8, depth * .29 / projection[0], depth * .32 / projection[5]);
  if ((Math.abs(markerView.x) + width / 2) * projection[0] > depth * .96) return;
  if ((Math.abs(markerView.y) + width / 8) * projection[5] > depth * .96) return;
  marker.scale.set(width,width*.25,1);
  marker.visible = true;
}
function particles(position,color,count=5) {
  impactPool ??= createImpactPool();
  impactPool.emit(position,color,count);
}

function headPosition(enemy){if(enemy.type==='animal'&&enemy.animalRig?.head)return enemy.animalRig.head.localToWorld(new THREE.Vector3(0,-.025,.12));const p=new THREE.Vector3();if(enemy.head){if(enemy.headLocal)return enemy.head.localToWorld(enemy.headLocal.clone());enemy.head.getWorldPosition(p);return p;}return enemy.root.position.clone().add(new THREE.Vector3(0,1.6,0));}
function hitEnemy(enemy,amount,headshot=false,origin=player.position){if(enemy.dead)return;const armored=enemy.type==='brute'&&!headshot,actualDamage=amount*damageBonus*(armored?enemy.profile.armor:1)*(enemy.charge?.signal&&enemy.charge.vulnerable?1.3:1);if(armored)audio.play('metal',enemy.root.position);enemy.hp-=actualDamage;enemy.hitFlash=.16;feedbackTime=.6;feedbackText=(headshot?'HEAD HIT':armored?'ARMOR HIT':'HIT')+' · '+Math.round(actualDamage);particles(headshot?headPosition(enemy):enemy.root.position.clone().add(new THREE.Vector3(0,1.1,0)),0xd7c2ad,7);hitTime=.12;if(enemy.hp<=0){enemy.dead=true;enemy.state='dead';enemy.deathTime=4;feedbackText='INFECTED DOWN';feedbackTime=.9;playAnimation(enemy,Math.random()<.5?'dead1':'dead2',false,.12);kills++;chapter.killedEnemy(enemy.id);xp+=enemy.type==='boss'?180:enemy.type==='brute'?55:enemy.type==='runner'?35:25;audio.play('hit',enemy.root.position);while(xp>=60+level*20){xp-=60+level*20;level++;skillPoints++;notify('Survivor level '+level+' · Spend a skill point in Tab field notes.',4);}if(Math.random()<.6){const p=enemy.root.position;supplyDrop(p.x,p.z,Math.random()<.2?'knives':'ammo',true);}}
 else {if(headshot&&enemy.charge?.signal&&enemy.charge.headHit(actualDamage)){feedbackText='WARDEN INTERRUPTED · EXPOSED';feedbackTime=2.8;}enemy.target.copy(origin);enemy.lastKnown.copy(origin);enemy.memory=Math.max(enemy.memory,enemy.policy.memory);enemy.searchDone=false;if(enemy.state==='idle'||enemy.state==='search')enemy.state='investigate';const reaction=hitReaction(enemy.profile,actualDamage,headshot,enemy.staggerCooldown||0),away=enemy.root.position.clone().sub(player.position);away.y=0;if(away.lengthSq()>.001)enemy.impulse.addScaledVector(away.normalize(),reaction.impulse).clampLength(0,3);if(reaction.stagger){enemy.state='stagger';enemy.motionSpeed=0;enemy.bite=null;enemy.timer=reaction.duration;enemy.staggerCooldown=.65;playAnimation(enemy,headshot?'hurt_head':'hurt',false,.08);}}}
function fire(){const w=weapons[activeIndex];if(mode!=='playing'||!w.owned||weaponState!=='ready'||(w.id==='melee'?simTime-lastKnife<.55:simTime-lastFire<w.interval*kitFor(w.id).interval))return;
 if(w.id==='melee'){if(stamina<10){notify('Catch your breath before swinging again.',1.5);return;}cancelSignalLink('Keep hands on the relay to link');stamina-=10;lastKnife=simTime;weaponState='melee';stateTime=.55;playHands(w,'Fire',.55);meleeHit=false;lastFire=simTime;audio.play('metal');return;}
 if(w.ammo<=0){reload();return;}cancelSignalLink('Shot fired · reconnect the relay');lastFire=simTime;w.ammo--;w.revolver?.fire();playHands(w,'Fire',Math.min(.2,w.interval));recoil=Math.min(.13,recoil+(w.id==='pump'?.1:.045));audio.play(w.id);emitNoise(player.position,w.noise*kitFor(w.id).noise);
 camera.updateMatrixWorld(true);weaponRoot.updateMatrixWorld(true);const origin=camera.position.clone(),base=camera.getWorldDirection(new THREE.Vector3()),muzzle=weaponRoot.localToWorld(w.muzzleLocal.clone());if(!clearLine(origin,muzzle)){particles(muzzle,0x9c967e,3);updateHUD(true);return;}
 for(let pellet=0;pellet<w.pellets;pellet++){const spread=w.spread*kitFor(w.id).spread*(aimBlend>.7?.28:1);const direction=base.clone().add(new THREE.Vector3(rand(-spread,spread),rand(-spread,spread),rand(-spread,spread))).normalize();const ray=new THREE.Ray(origin,direction);let nearest=blockerDistance(ray,w.range),target=null,head=false;const p=new THREE.Vector3();
   for(const e of enemies){if(e.dead)continue;let headPoint=headPosition(e);const hitHead=ray.intersectSphere(new THREE.Sphere(headPoint,e.headRadius||.17),p);if(hitHead){const d=p.distanceTo(origin);if(d<nearest){nearest=d;target=e;head=true;}}
     const ep=e.root.position,body=enemyBodyBounds(e);const hitBody=ray.intersectBox(body,p);if(hitBody){const d=p.distanceTo(origin);if(d<nearest){nearest=d;target=e;head=false;}}}
   const impact=origin.clone().addScaledVector(direction,nearest);if(!clearLine(muzzle,impact)){particles(muzzle,0x9c967e,2);continue;}
   if(target)hitEnemy(target,w.damage*kitFor(w.id).damage*(head?1.9:1),head);else if(nearest<w.range)particles(origin.clone().addScaledVector(direction,nearest),0xfcb374,7);
 }
 muzzleFlashTime=.065;const flashPos=muzzle.clone();muzzleBurst(flashPos,w.id==='pump'?.2:.12);particles(flashPos,0xffb653,6);if(w.mixer){const clip=w.gltf.animations.find(a=>a.name==='Fire');if(clip){const action=w.mixer.clipAction(clip);action.reset().setLoop(THREE.LoopOnce,1);action.clampWhenFinished=true;action.play();}}
 updateHUD(true);}
function meleeStrike(){emitNoise(player.position,4);const facing=camera.getWorldDirection(new THREE.Vector3());let best=null,dist=2;for(const e of enemies){if(e.dead)continue;const delta=e.root.position.clone().sub(player.position),d=delta.length();delta.normalize();if(d<dist&&delta.dot(facing)>.35&&clearLine(camera.position,e.root.position.clone().add(new THREE.Vector3(0,1,0)))){best=e;dist=d;}}if(best){const before=best.hp;hitEnemy(best,weapons[3].damage,false);feedbackText=best.dead?'ZOMBIE DOWN · KNIFE':(best.type==='brute'?'KNIFE / ARMOR HIT · ':'KNIFE HIT · ')+Math.round(before-best.hp);feedbackTime=.8;audio.play('hit',best.root.position);}else{feedbackText='KNIFE MISSED · CLOSE TO 2 m';feedbackTime=.8;audio.play('foot');}updateHUD(true);}
function quickKnife(){if(mode!=='playing'||weaponState==='melee'||simTime-lastKnife<.55)return;if(stamina<10){notify('Knife needs 10 stamina.');return;}knifeReturnIndex=activeIndex===3?null:activeIndex;setWeapon(3);input.aim=false;fire();}
function playAnimation(e,name,loop=true,fade=.2,duration=null){if(e.type==='animal'&&!e.houndRigged){e.clip=name;return;}if(e.clip===name)return;const map={idle:'Idle',walk:'Walk',run:'Gallop',attack1_l:'Attack',dead1:'Death',dead2:'Death',hurt:'Idle_HitReact_Left',hurt_head:'Idle_HitReact_Left'};const clip=e.houndRigged?houndClips[map[name]||'Idle']:(zombieClips[name]||zombieClips.idle);const action=e.mixer.clipAction(clip);action.reset().setLoop(loop?THREE.LoopRepeat:THREE.LoopOnce,loop?Infinity:1);action.clampWhenFinished=!loop;action.timeScale=duration?clip.duration/duration:1;action.play();if(e.action)action.crossFadeFrom(e.action,fade,true);e.action=action;e.clip=name;}
function spawnEnemy(position,type='drifter',awake=false,preview=false){if(!preview&&enemies.filter(e=>!e.dead).length>=(touch?15:25))return null;const root=new THREE.Group(),visual=type==='animal'?(houndAsset?new THREE.Group():characterFactory.dog(enemies.length,true).root):cloneSkeleton(zombieAsset);if(type==='animal'&&houndAsset)visual.add(cloneSkeleton(houndAsset));visual.scale.setScalar(type==='animal'?1:zombieScale*zombieProfile(type).size*(type==='drifter'?rand(.94,1.06):1));if(type==='brute'||type==='boss')visual.scale.x*=type==='boss'?1.3:1.18;visual.position.y=type==='animal'?0:type==='stalker'?.08:zombieOffset*(visual.scale.y/zombieScale);if(type==='stalker')visual.rotation.x=1.1;root.add(visual);root.position.set(position.x,0,position.z);root.rotation.y=rand(0,TAU);scene.add(root);visual.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;o.material=o.material.clone();if(o.userData.tint)o.material.color.copy(o.userData.tint);o.material.roughness=.88;o.material.metalness=0;applyHeightFog(o.material);o.material.userData.lastlightOwned=true;}});const profile=zombieProfile(type),skinMaterials=[];visual.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])skinMaterials.push(m);});const e={id:preview?0:++enemySequence,appearanceIndex:preview?0:enemySequence,profile,policy:intelligenceForWave(chapter.round),charge:type==='boss'?new BossCharge():null,houndRush:type==='animal'?new HoundRush():null,wardenNumber:1,searchDone:false,searchLeft:0,searchNext:0,searchStep:0,lastKnown:player.position.clone(),shareTimer:0,tactic:'pursue',skinMaterials,bodyScale:type==='animal'?1:visual.scale.y/zombieScale,phase:rand(0,TAU),travelled:0,motionSpeed:0,hitFlash:0,staggerCooldown:0,impulse:new THREE.Vector3(),root,visual,animalRig:type==='animal'?visual.userData.rig:null,houndRigged:type==='animal'&&!!houndAsset,head:visual.getObjectByName(type==='animal'&&houndAsset?'Head':'head'),mixer:trackMixer(new THREE.AnimationMixer(visual),visual),action:null,clip:'',hp:profile.health*chapter.current.health,maxHP:profile.health*chapter.current.health,type,speed:(type==='drifter'?rand(.95,1.45):profile.speed)*chapter.current.speed,state:awake?'pursue':'idle',target:player.position.clone(),memory:awake?25:0,timer:0,path:[],pathTimer:rand(0,.8),attackHit:false,dead:false,deathTime:0,heard:-1,vocal:rand(1,8)};playAnimation(e,awake?(type==='runner'?'run':'walk'):'idle');e.mixer.update(0);root.updateMatrixWorld(true);zombieWardrobe.dress(e);if(e.houndRigged&&houndHeadFit){e.headLocal=houndHeadFit.local.clone();e.headRadius=houndHeadFit.radius;}else{fitHeadVolume(e);if(e.houndRigged&&e.headLocal)houndHeadFit={local:e.headLocal.clone(),radius:e.headRadius};}e.stationDrifter=!preview&&type==='drifter'&&expanded&&district?.chapterWorld?.index===6;if(!preview)enemies.push(e);return e;}
function fitHeadVolume(e){if(!e.head)return;const box=new THREE.Box3(),p=new THREE.Vector3();let count=0;e.visual.traverse(mesh=>{if(!mesh.isSkinnedMesh)return;const bone=mesh.skeleton.bones.indexOf(e.head);if(bone<0)return;const index=mesh.geometry.getAttribute('skinIndex'),weight=mesh.geometry.getAttribute('skinWeight'),positions=mesh.geometry.getAttribute('position');if(!index||!weight)return;mesh.skeleton.update();for(let i=0;i<positions.count;i++){let belongs=false;for(let j=0;j<4;j++)if(index.array[i*index.itemSize+j]===bone&&weight.array[i*weight.itemSize+j]>.45)belongs=true;if(!belongs)continue;mesh.getVertexPosition(i,p);mesh.localToWorld(p);e.head.worldToLocal(p);box.expandByPoint(p);count++;}});if(count){e.headLocal=box.getCenter(new THREE.Vector3());const size=box.getSize(new THREE.Vector3()),scale=e.head.getWorldScale(new THREE.Vector3());e.headRadius=clamp(Math.max(size.x*scale.x,size.y*scale.y,size.z*scale.z)*.43,.12,e.type==='boss'?.32:.22);}}
function navigationFor(type){if(type==='stalker'){if(!stalkerNav)stalkerNav=new GridNavigation(district.bounds,(x,z)=>spatialWorld.free(x,z,.3,1.05));return stalkerNav;}if(type==='animal'){if(!houndNav)houndNav=new GridNavigation(district.bounds,(x,z)=>spatialWorld.free(x,z,.3,.8));return houndNav;}if(type!=='boss')return nav;if(!bossNav)bossNav=new GridNavigation(district.bounds,(x,z)=>spatialWorld.free(x,z,.46,2.5));return bossNav;}

function spawnHidden(type='drifter',awake=true){const radius=zombieProfile(type).radius||.35,height=type==='boss'?2.5:type==='animal'?.8:type==='stalker'?1.05:1.78,navigation=navigationFor(type),candidates=[...(district.chapterWorld?.current.spawns||[]),...district.spawnPoints];for(let i=0;i<16;i++){const a=i/16*TAU,r=14+(i%3)*4;candidates.push({x:player.position.x+Math.cos(a)*r,z:player.position.z+Math.sin(a)*r});}
 const room=district.shelters.find(s=>player.position.x>s.minX&&player.position.x<s.maxX&&player.position.z>s.minZ&&player.position.z<s.maxZ),routeTarget=room&&!room.door.open?room.approach:player.position;
 const possible=candidates.filter(p=>distance(p,player.position)>=12&&distance(p,player.position)<=28&&spatialWorld.free(p.x,p.z,radius,height)&&!enemies.some(e=>!e.dead&&distance(e.root.position,p)<2.5)&&(spatialWorld.routeClear(p,routeTarget,radius,height)||navigation.path(p,routeTarget).length));
 if(!possible.length)return null;const direction=camera.getWorldDirection(new THREE.Vector3());possible.sort((a,b)=>{const score=p=>{const point=new THREE.Vector3(p.x,1.2,p.z),visible=direction.dot(point.clone().sub(camera.position).normalize())>.35&&clearLine(camera.position,point);const preferred=district.chapterWorld?.current.spawns.some(s=>s.x===p.x&&s.z===p.z);return (visible?40:0)+(preferred?0:7)+Math.abs(distance(p,player.position)-18);};return score(a)-score(b);});
 return spawnEnemy(possible[Math.floor(rand(0,Math.min(3,possible.length)))],type,awake);}
function removeDeadEnemy(e){scene.remove(e.root);disposeMixer(e.mixer);e.visual.traverse(o=>{if(o.skeleton)disposeOnce(o.skeleton);for(const m of Array.isArray(o.material)?o.material:[o.material])if(m?.userData.lastlightOwned)disposeMaterial(m,{textures:false});});e.remove=true;}
// Presentation only. Existing damage, contact and travel remain authoritative.
function poseStationDrifter(e,dt){
 const attack=e.state==='attack'&&e.bite,walk=e.clip==='walk'&&!e.dead&&!attack;
 if(e.dead){e.stationTilt=0;return;}
 const windup=attack?e.bite.profile.windup:1,elapsed=attack?e.bite.elapsed:0;
 const charge=Math.max(0,Math.min(1,elapsed/windup));
 const strike=attack?Math.exp(-((elapsed-windup)**2)/.014):0;
 const lean=attack?-.10*Math.sin(charge*Math.PI)+.20*strike:walk?-.032+.034*Math.sin(e.travelled*3.1+e.phase):0;
 e.stationTilt=THREE.MathUtils.damp(e.stationTilt||0,lean,13,dt);
 e.visual.rotation.x+=e.stationTilt;
 if(walk)e.visual.rotation.z+=.023*Math.sin(e.travelled*2.4+e.phase);
}
function updateEnemy(e,dt){e.forcingDoor=false;const radius=e.profile.radius||.3,height=e.type==='boss'?2.5:e.type==='animal'?.8:e.type==='stalker'?1.05:1.78;if(e.impulse.lengthSq()>.001){spatialWorld.move(e.root.position,e.impulse.x*dt,e.impulse.z*dt,radius,height);e.impulse.multiplyScalar(Math.exp(-dt*9));}if(e.animalRig)characterFactory.animate(e.animalRig,{speed:e.motionSpeed||0,state:e.state,time:simTime,dt});e.mixer.update(dt);animateZombiePresentation(e,dt);if(e.stationDrifter)poseStationDrifter(e,dt);
 if(e.signalCue)e.signalCue.visible=!e.dead&&e.charge.phase==='windup';if(e.dead){e.deathTime-=dt;if(e.deathTime<=0&&(e.root.position.distanceTo(player.position)>9||enemies.filter(x=>x.dead).length>5))removeDeadEnemy(e);return;}
 const p=e.root.position,policy=e.policy,eye=p.clone().add(new THREE.Vector3(0,e.type==='animal'?.7:e.type==='stalker'?.65:1.5*e.bodyScale,0)),direction={x:Math.sin(e.root.rotation.y),z:Math.cos(e.root.rotation.y)};
 const sees=canSee(spatialWorld,eye,{x:player.position.x,y:camera.position.y,z:player.position.z},{forward:direction,crouched:motor.crouched,range:policy.range,fov:policy.fov});e.seesPlayer=sees;e.vocal-=dt;e.shareTimer-=dt;
 if(e.vocal<0&&distance(p,player.position)<12){audio.play('zombie',p);e.vocal=rand(4,9);}
 if(e.charge&&(e.charge.phase!=='ready'||!['attack','recover','stagger'].includes(e.state))){const before=p.clone(),event=e.charge.step(dt,{position:p,target:player.position,visible:sees,clear:spatialWorld.routeClear(p,player.position,radius,height),healthRatio:e.hp/e.maxHP,move:(dx,dz)=>spatialWorld.move(p,dx,dz,radius,height)});if(e.signalCue){e.signalCue.visible=event.phase==='windup';e.signalCue.userData.ring.visible=e.charge.attack==='slam';e.signalCue.userData.lane.visible=e.charge.attack==='charge';}if(event.cue){audio.play('zombie',p);notify(e.charge.label,2);}if(event.slam&&player.position.y<.55&&biteInReach(spatialWorld,p,player.position,5))damagePlayer(24,p);if(event.phase!=='ready'){
   e.state='charge-'+event.phase;e.motionSpeed=p.distanceTo(before)/dt;e.travelled+=p.distanceTo(before);e.root.rotation.y=Math.atan2(e.charge.direction.x,e.charge.direction.z);playAnimation(e,event.phase==='dash'?'run':'idle');if(e.action&&event.phase==='dash')e.action.timeScale=1.65;
   if(event.contact&&biteInReach(spatialWorld,p,player.position,1.6)){damagePlayer(26,p);spatialWorld.move(player.position,e.charge.direction.x*.8,e.charge.direction.z*.8,.3,motor.height);}return;
  }if(e.state.startsWith('charge-'))e.state='pursue';}
 if(e.state==='attack'){const event=e.bite.tick(dt);e.timer=Math.max(0,e.bite.duration-e.bite.elapsed);if(event.contact&&withinBiteArc(p,player.position,e.root.rotation.y)&&biteInReach(spatialWorld,p,player.position,e.profile.range,e.type==='animal'||e.type==='stalker'?.65:1.05))damagePlayer(e.profile.damage,p);if(event.finished){e.state='recover';e.timer=e.profile.recovery;playAnimation(e,'idle');}return;}
 if(e.state==='recover'||e.state==='stagger'){e.motionSpeed=0;e.timer-=dt;if(e.timer<=0)e.state='pursue';return;}
 if(sees){e.lastKnown.copy(player.position);const target=pursuitPoint(p,player.position,{policy,type:e.type,id:e.id,velocity:playerMotion,visible:true,free:(x,z)=>freeAt(x,z,radius)});e.target.set(target.x,0,target.z);e.tactic=target.tactic;e.memory=policy.memory;e.searchDone=false;e.state='pursue';
  if(policy.share&&e.shareTimer<=0){e.shareTimer=1.2;for(const peer of enemies){if(peer===e||peer.dead||peer.seesPlayer||distance(peer.root.position,p)>policy.share||['attack','recover','stagger'].includes(peer.state)||peer.state.startsWith('charge-'))continue;peer.target.copy(e.lastKnown);peer.lastKnown.copy(e.lastKnown);peer.memory=Math.max(peer.memory,policy.memory*.6);peer.state='investigate';peer.searchDone=false;peer.tactic='shared-sighting';}}
 }else{if(e.hadSight)e.target.copy(e.lastKnown);e.memory-=dt;
  for(const noise of noiseEvents){if(noise.sequence>e.heard&&noise.position.distanceTo(p)<noise.radius*policy.hearing){e.target.copy(noise.position);e.lastKnown.copy(noise.position);e.memory=policy.memory*.8;e.state='investigate';e.searchDone=false;e.heard=noise.sequence;}}
  if(e.memory<=0&&e.state!=='idle'){
   if(policy.search&&!e.searchDone){e.state='search';e.searchDone=true;e.searchLeft=policy.search;e.searchNext=0;e.searchAnchor=e.lastKnown.clone();}
   if(e.state==='search'){e.searchLeft-=dt;e.searchNext-=dt;if(e.searchLeft<=0)e.state='idle';else if(e.searchNext<=0){const point=searchPoint(e.searchAnchor,e.id,e.searchStep++,(x,z)=>freeAt(x,z,radius));e.target.set(point.x,0,point.z);e.searchNext=1.4;e.pathTimer=0;}}
   else e.state='idle';
  }
 }
 e.houndSpeed=1;if(e.houndRush){const rush=e.houndRush.step(dt,{visible:sees,distance:distance(p,player.position),allowed:!['attack','recover','stagger'].includes(e.state)});e.houndSpeed=rush.speed;if(rush.cue){audio.play('hound-warning',p);feedbackText='HOUND RUSH · LISTEN / MOVE';feedbackTime=1.1;}if(rush.phase!=='warning'&&e.state==='hound-warning')e.state=sees?'pursue':'investigate';if(rush.phase==='warning'){e.motionSpeed=0;e.state='hound-warning';playAnimation(e,'idle');return;}}
 e.hadSight=sees;
 if(e.state==='idle'){e.motionSpeed=0;playAnimation(e,'idle');return;}
 if(sees&&biteInReach(spatialWorld,p,player.position,e.type==='boss'?2:1.35,e.type==='animal'||e.type==='stalker'?.65:1.05)){e.state='attack';e.bite=new BiteSequence(e.profile);e.timer=e.bite.duration;e.motionSpeed=0;e.root.rotation.y=Math.atan2(player.position.x-p.x,player.position.z-p.z);playAnimation(e,'attack1_l',false,.1,e.bite.duration);audio.play('zombie',p);return;}
 const door=district.doors.find(d=>!d.open&&distance(p,d.position)<2.3&&distance(e.target,d.position)<9);
 if(door&&e.type!=='animal'&&e.memory>0&&!spatialWorld.routeClear(p,e.target)){e.forcingDoor=true;e.motionSpeed=0;door.integrity-=dt*(e.type==='boss'?2.2:e.type==='brute'?1.6:1);e.memory=Math.max(e.memory,1);playAnimation(e,'attack1_l');if(door.integrity<=0){operateDoor(door,true,true);notify('A door gave way. Keep moving.',2);}return;}
 const room=district.shelters.find(s=>e.target.x>s.minX&&e.target.x<s.maxX&&e.target.z>s.minZ&&e.target.z<s.maxZ);let target=room&&!room.door.open&&e.type!=='animal'?new THREE.Vector3(room.approach.x,0,room.approach.z):e.target;
 if(room&&e.type==='animal'&&!room.door.open&&(p.x-room.hatch.x)*room.direction<.65){const outside=new THREE.Vector3(room.hatch.x-room.direction*.9,0,room.hatch.z),entry=new THREE.Vector3(room.hatch.x+room.direction*.9,0,room.hatch.z);if(e.hatchRoom!==room){e.hatchRoom=room;e.hatchStage=(p.x-room.hatch.x)*room.direction>0?1:0;e.path=[];}if(p.distanceTo(outside)<.35)e.hatchStage=1;target=e.hatchStage?entry:outside;e.tactic='hatch-entry';}else{e.hatchRoom=null;e.hatchStage=0;}e.pathTimer-=dt;
 if(!spatialWorld.routeClear(p,target,radius,height)){if(e.pathTimer<=0){e.path=navigationFor(e.type).path(p,target);e.pathTimer=policy.repath+(e.id%3)*.1;}while(e.path.length&&p.distanceTo(e.path[0])<.5)e.path.shift();if(e.path.length)target=new THREE.Vector3(e.path[0].x,0,e.path[0].z);else{e.motionSpeed=0;playAnimation(e,'idle');return;}}
 const move=target.clone().sub(p);move.y=0;const len=move.length();if(len<.3){e.motionSpeed=0;e.root.rotation.y+=dt*.9;playAnimation(e,'idle');return;}move.divideScalar(len);
 let sx=0,sz=0;for(const other of enemies){if(other===e||other.dead)continue;const dx=p.x-other.root.position.x,dz=p.z-other.root.position.z,dd=dx*dx+dz*dz;if(dd>0&&dd<.7){sx+=dx/dd*.15;sz+=dz/dd*.15;}}move.x+=sx;move.z+=sz;move.normalize();
 const base=e.type==='boss'&&e.hp/e.maxHP<=.5?2.1*chapter.current.speed:e.speed,speed=base*(e.houndSpeed||1)*(e.state==='search'?.65:e.state==='investigate'?.8:1),before=p.clone();spatialWorld.move(p,move.x*speed*dt,move.z*speed*dt,radius,height);e.motionSpeed=p.distanceTo(before)/dt;e.travelled+=p.distanceTo(before);const desired=Math.atan2(move.x,move.z),diff=Math.atan2(Math.sin(desired-e.root.rotation.y),Math.cos(desired-e.root.rotation.y));e.root.rotation.y+=diff*Math.min(1,dt*policy.turn);playAnimation(e,e.motionSpeed<.05?'idle':(e.type==='runner'&&e.state==='pursue')||(e.houndRigged&&e.motionSpeed>2.4)?'run':'walk');if(e.action&&e.motionSpeed>.05)e.action.timeScale=locomotionRate(e.profile,e.motionSpeed,e.clip);
}
function damagePlayer(amount,origin){cancelSignalLink('Hit taken · reconnect the relay');health=Math.max(0,health-amount);hurtTime=.5;hurtBearing=relativeBearing(player.position,origin,yaw);audio.play('hit');if(health<=0)finish(false);}
function enemyBodyBounds(e){if(e.houndRigged){e.root.updateWorldMatrix(true,false);return new THREE.Box3(new THREE.Vector3(-.24,.08,-.48),new THREE.Vector3(.24,.69,.32)).applyMatrix4(e.root.matrixWorld);}if(e.type==='animal'&&e.animalRig?.body){const body=e.animalRig.body;body.updateWorldMatrix(true,false);return new THREE.Box3(new THREE.Vector3(-.21,.06,-.51),new THREE.Vector3(.21,.85,.45)).applyMatrix4(body.matrixWorld);}if(e.type==='stalker'){const yaw=e.root.rotation.y,x=e.root.position.x+Math.sin(yaw)*.48,z=e.root.position.z+Math.cos(yaw)*.48,dx=Math.abs(Math.sin(yaw))*.72+Math.abs(Math.cos(yaw))*.26,dz=Math.abs(Math.cos(yaw))*.72+Math.abs(Math.sin(yaw))*.26;return new THREE.Box3(new THREE.Vector3(x-dx,e.root.position.y+.10,z-dz),new THREE.Vector3(x+dx,e.root.position.y+1.05,z+dz));}const p=e.root.position,scale=e.type==='animal'?1:e.bodyScale,width=e.type==='boss'?.38*scale:.23*scale;return new THREE.Box3(new THREE.Vector3(p.x-width,p.y+.3,p.z-width),new THREE.Vector3(p.x+width,p.y+(e.type==='animal'?.8:1.45*scale),p.z+width));}
function throwGrenade(){if(!expanded||mode!=='playing'||weaponState!=='ready'||simTime-lastGrenade<.7)return;if(grenadeCount<1){notify('No grenades. Search later sectors.');return;}if(stamina<8){notify('Catch your breath before throwing.');return;}cancelSignalLink('Keep hands on the relay to link');grenadeCount--;stamina-=8;lastGrenade=simTime;camera.updateMatrixWorld(true);const direction=camera.getWorldDirection(new THREE.Vector3()),velocity=direction.clone().multiplyScalar(14);velocity.y+=3;const mesh=createGrenadeModel(THREE),position=camera.position.clone();mesh.position.copy(position);scene.add(mesh);grenades.push({mesh,state:createGrenade({position,velocity,fuse:2.5})});notify('GRENADE THROWN · TAKE COVER',2);updateHUD(true);}
function grenadeTrace(start,end){const a=new THREE.Vector3(start.x,start.y,start.z),b=new THREE.Vector3(end.x,end.y,end.z),delta=b.clone().sub(a),length=delta.length();if(length<1e-8)return null;const ray=new THREE.Ray(a,delta.multiplyScalar(1/length)),point=new THREE.Vector3();let nearest=length,hit=null;for(const box of worldBoxes){if(box.collider?.disabled)continue;const p=ray.intersectBox(box,point);if(!p)continue;const d=a.distanceTo(p);if(d>=nearest)continue;nearest=d;const faces=[[Math.abs(p.x-box.min.x),[-1,0,0]],[Math.abs(p.x-box.max.x),[1,0,0]],[Math.abs(p.y-box.min.y),[0,-1,0]],[Math.abs(p.y-box.max.y),[0,1,0]],[Math.abs(p.z-box.min.z),[0,0,-1]],[Math.abs(p.z-box.max.z),[0,0,1]]].sort((x,y)=>x[0]-y[0]);hit={point:{x:p.x,y:p.y,z:p.z},normal:{x:faces[0][1][0],y:faces[0][1][1],z:faces[0][1][2]}};}return hit;}
function updateGrenades(dt){for(let i=grenades.length-1;i>=0;i--){const g=grenades[i],blast=advanceGrenade(g.state,dt,grenadeTrace);g.mesh.position.set(g.state.position.x,g.state.position.y,g.state.position.z);g.mesh.rotateX(dt*9);if(!blast)continue;const origin=new THREE.Vector3(blast.x,blast.y,blast.z),targets=enemies.filter(e=>!e.dead).map(enemy=>({enemy,position:enemyBodyBounds(enemy).getCenter(new THREE.Vector3())}));targets.push({player:true,position:player.position.clone().add(new THREE.Vector3(0,.85,0))});for(const hit of grenadeBlast(origin,targets,{clearLine:(a,b)=>clearLine(new THREE.Vector3(a.x,a.y,a.z),new THREE.Vector3(b.x,b.y,b.z))})){if(hit.target.player)damagePlayer(hit.damage*.35,origin);else hitEnemy(hit.target.enemy,hit.damage,false,player.position);}audio.play('explosion',origin);emitNoise(origin,36);particles(origin,0xffa94a,48);scene.remove(g.mesh);disposeObject(g.mesh);grenades.splice(i,1);updateHUD(true);}}
function jump(){if(mode==='playing'&&stamina>=12&&motor.jump()){stamina-=12;emitNoise(player.position,5);}}
function toggleCrouch(){if(mode!=='playing')return;crouchRequested=!crouchRequested;motor.setCrouch(crouchRequested);}
function throwKnife(){if(mode!=='playing'||weaponState!=='ready'||simTime-lastThrow<.7)return;if(throwingKnives<1){notify('No throwing knives. Recover blades or search supplies.');return;}if(stamina<8){notify('Catch your breath.');return;}cancelSignalLink('Keep hands on the relay to link');throwingKnives--;stamina-=8;lastThrow=simTime;camera.updateMatrixWorld(true);const direction=camera.getWorldDirection(new THREE.Vector3()),mesh=createKnife(THREE).scene;mesh.position.copy(camera.position);mesh.rotation.copy(camera.rotation);mesh.scale.setScalar(.8);scene.add(mesh);projectiles.push({mesh,origin:player.position.clone(),velocity:direction.multiplyScalar(21),life:2.4});recoil=.025;feedbackText='KNIFE THROWN · '+throwingKnives+'/10 BLADES';feedbackTime=.8;emitNoise(player.position,3);updateHUD(true);}
function updateProjectiles(dt){for(let i=projectiles.length-1;i>=0;i--){const shot=projectiles[i],start=shot.mesh.position.clone(),end=start.clone().addScaledVector(shot.velocity,dt),segment=end.clone().sub(start),length=segment.length(),ray=new THREE.Ray(start,segment.normalize());let nearest=blockerDistance(ray,length),target=null,head=false,hitPoint=new THREE.Vector3();
 for(const e of enemies){if(e.dead)continue;const p=e.root.position,hit=ray.intersectSphere(new THREE.Sphere(headPosition(e),e.headRadius||.18),hitPoint);if(hit&&start.distanceTo(hit)<nearest){nearest=start.distanceTo(hit);target=e;head=true;}const body=enemyBodyBounds(e);const bodyHit=ray.intersectBox(body,hitPoint);if(bodyHit&&start.distanceTo(bodyHit)<nearest){nearest=start.distanceTo(bodyHit);target=e;head=false;}}
 shot.life-=dt;shot.velocity.y-=7*dt;shot.mesh.position.copy(end);shot.mesh.rotateX(dt*24);
 if(nearest<length||end.y<=.12||shot.life<=0){const impact=start.clone().addScaledVector(ray.direction,Math.max(0,nearest-.08));if(target)hitEnemy(target,head?140:82,head,shot.origin);else emitNoise(impact,12);particles(impact,target?0xbd9e80:0xbec3b4,3);let recovery=impact;for(let j=0;j<10&&!freeAt(recovery.x,recovery.z,.1);j++)recovery.addScaledVector(ray.direction,-.15);if(freeAt(recovery.x,recovery.z,.1))supplyDrop(recovery.x,recovery.z,'knives',true);scene.remove(shot.mesh);disposeObject(shot.mesh);projectiles.splice(i,1);}
 }}
function lock(){if(touch||mode!=='playing'||lookFallback||settings.windowedControls)return;try{if(!canvas.requestPointerLock){lookFallback=true;notify('Drag to look. Click to fire. Arrow keys turn.',5);return;}const result=canvas.requestPointerLock();result?.catch?.(()=>{lookFallback=true;notify('Mouse lock unavailable. Drag to look or use arrow keys.',5);});}catch{lookFallback=true;notify('Drag to look. Arrow keys also turn.',4);}}
function release(){hudCursorMode=false;if(document.pointerLockElement===canvas)document.exitPointerLock?.();resetInput();}
function resetInput(){pace.reset();Object.keys(keys).forEach(k=>keys[k]=false);Object.assign(input,{x:0,y:0,fire:false,aim:false,use:false,firePressed:false,usePressed:false});const captures=[[canvas,lookId],[canvas,mouseId],[$('stick'),stickId],...[...buttonOwners].map(([id,pointerId])=>[$(id),pointerId])];dragLook=false;lookId=null;stickId=null;mouseId=null;buttonOwners.clear();for(const [element,id]of captures)if(id!==null&&element.hasPointerCapture?.(id)){try{element.releasePointerCapture(id);}catch{}}$('stick').firstElementChild.style.transform='';}
function look(dx,dy){if(mode!=='playing')return;yaw-=dx*.0022*settings.sensitivity;pitch=clamp(pitch-dy*.002*settings.sensitivity*(settings.invert?-1:1),-1.15,1.1);}
function survivorCheckpoint(){return {health,maxHealth,stamina,level,xp,skillPoints,damageBonus,staminaBonus,noiseBonus,throwingKnives,grenades:grenadeCount,equipped:{...bag.equipped},carried:bag.items.filter(i=>ITEMS[i.kind]?.slot).map(i=>i.kind),weapons:weapons.filter(w=>w.capacity).map(w=>({id:w.id,ammo:w.ammo,reserve:w.reserve}))};}
function saveExpandedCheckpoint(){if(!expanded||practice)return;const generation=++checkpointGeneration,data={kills,seconds:simTime,survivor:survivorCheckpoint()},result=v2Checkpoints.save(chapter,{...data,run:expandedRunRecords.checkpointNow()});if(!result.ok){notify('Checkpoint could not be saved on this device.',5);return;}expandedRunRecords.checkpoint().then(run=>{if(generation===checkpointGeneration&&chapter.phase==='chapter-clear')v2Checkpoints.save(chapter,{...data,run});}).catch(()=>{});}
function registerExpandedMap(map){const boxes=worldBoxes.length,items=interactions.length;try{for(const c of map.colliders){const box=new THREE.Box3(new THREE.Vector3(c.minX,c.minY??0,c.minZ),new THREE.Vector3(c.maxX,c.maxY??12,c.maxZ));box.collider=c;worldBoxes.push(box);}buildDoors(map.doors);map.group.traverse(o=>{if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material])applyHeightFog(m);});}catch(error){worldBoxes.length=boxes;interactions.length=items;throw error;}}
function prepareExpanded(){expanded=true;district.enableExpanded(registerExpandedMap);for(const i of interactions)if(i.kind==='door'&&i.doorRef)i.mapIndex=i.doorRef.mapIndex;for(const i of [...interactions])if(i.kind!=='door')removeItem(i);mapSupplies.clear();bag=new Backpack(12,{starterLoadout:false});for(const w of weapons){const spec=ARMORY_V2.find(a=>a.id===w.id);if(spec&&w.capacity){w.capacity=spec.capacity;w.ammo=spec.capacity;w.reserve=spec.reserve;w.damage=spec.damage;}}syncEquipment();showOnline=setupOnline({open:openDialog,close:closeDialog,records:expandedRunRecords,playerPath:'/api/campaign-player',totalChapters:12});}
function startSignalTrial(){if(disposed||mode!=='menu')return;practice=true;try{prepareExpanded();}catch(error){console.error('Trial setup failed',error);expandedSetupFailure();return;}chapter=createSignalTrial({seed:runPlan.seed,touch});bag.equipped.primary='rifle';syncEquipment();weapons[2].reserve=90;grenadeCount=2;missionMap=new MissionMap($('miniMap'),district,chapter,storyMapOptions());setWeapon(2);if(!stageChapterEnvironment(9,true)){expandedSetupFailure();return;}openingMenu?.stop();camera.fov=75;camera.updateProjectionMatrix();chapter.begin({countdown:true});mode='paused';$('menu').hidden=true;$('hud').hidden=false;audio.resume();openDialog('UNRANKED / ONE-CHAPTER TRIAL','Bring Signal Nine online.','<p>Link relays A, B and C in waves 1, 2 and 3. Approach the marked generator, face its panel and tap E or INTERACT. Stay close for 2.4 seconds; firing, taking damage or infected within 2 m interrupts the link. Each relay must be linked before the next wave.</p><p>Wave 5: lure the Signal Warden within 6.5 m of a powered relay. Tap E during its windup or charge to overload it. Each relay recharges in 18 seconds. Head hits during windup also interrupt. Leave the slam ring or sidestep the charge, then punish its exposed recovery (+30% damage).</p><p>Five short waves. Rifle, revolver, knife and two grenades. This trial never saves scores or overwrites Story checkpoints. M shows relays and supplies.</p>',[['BEGIN SIGNAL NINE TRIAL',resume]]);updateHUD(true);}
function signalObjective(){if(signalMission.linking)return 'LINK '+signalMission.linking+' · '+Math.round(signalMission.elapsed/LINK_SECONDS*100)+'% · STAY CLOSE';const target=signalMission.target(chapter.waveIndex);const d=target?Math.round(Math.hypot(target.x-player.position.x,target.z-player.position.z)):0,angle=target?Math.atan2(-(target.x-player.position.x),-(target.z-player.position.z))-yaw:0,turn=Math.atan2(Math.sin(angle),Math.cos(angle));return target?'RELAY '+target.id+' · '+d+' M · '+(Math.abs(turn)<.3?'AHEAD':turn>0?'LEFT':'RIGHT'):signalMission.powered<3?'RELAY ONLINE · SURVIVE THIS WAVE':'3/3 ONLINE · '+(chapter.waveIndex===4?'LURE / INTERRUPT WARDEN':'HOLD THE UPLINK');}
function cancelSignalLink(reason){if(signalMission?.cancel(reason))notify(reason,2);}
function setupSignalMission(){signalMission=new SignalMission();for(const r of signalMission.relays){let item=interactions.find(i=>i.kind==='relay'&&i.relayId===r.id);if(!item){const panel=createRelayPanel(THREE,r.id);item=addItem(r.x,r.z,'relay',()=>relayLabel(r.id),()=>{useRelay(r.id);return false;},{object:panel,y:1.25,range:2.5,persistent:true,priority:1});item.relayId=r.id;item.repeatable=true;}item.object.visible=true;updateRelayPanel(item.object,{available:r.wave<=chapter.waveIndex,powered:r.powered});}notify('SIGNAL NINE · LINK A, B, C IN WAVES 1–3 · M FOR RELAYS',6);}
function relayLabel(id){const r=signalMission?.relays.find(r=>r.id===id);if(!r)return 'Relay offline';if(r.wave>chapter.waveIndex)return 'RELAY '+id+' · AVAILABLE IN WAVE '+(r.wave+1);if(!r.powered)return signalMission.linking===id?'LINKING '+id+' · STAY CLOSE':'LINK RELAY '+id+' · E / INTERACT';return r.cooldown>0?'RELAY '+id+' · RECHARGE '+Math.ceil(r.cooldown)+'s':'RELAY '+id+' · E OVERLOAD / WARDEN WITHIN 6.5 M';}
function useRelay(id){if(!signalMission)return;const r=signalMission.relays.find(r=>r.id===id);if(!r.powered){if(signalMission.linking===id)return;if(signalMission.start(id,chapter.waveIndex)){audio.play('metal');notify('LINKING '+id+' · STAY CLOSE / KEEP HANDS FREE',2.4);}else notify('This relay unlocks in wave '+(r.wave+1),2);return;}const boss=enemies.find(e=>!e.dead&&e.charge?.signal),position=boss?.root.position,clear=!!boss&&clearLine(new THREE.Vector3(r.x,1.25,r.z),position.clone().add(new THREE.Vector3(0,1,0)));if(signalMission.overload(id,boss?{position,controller:boss.charge}:null,{clear})){emitNoise(new THREE.Vector3(r.x,1,r.z),25);audio.play('metal');notify('WARDEN INTERRUPTED · EXPOSED FOR 2.8 SECONDS',2.8);}else notify(r.cooldown>0?'Relay recharging · '+Math.ceil(r.cooldown)+'s':'Lure the Signal Warden close, then interrupt its windup or charge',3);}
function updateSignalMission(dt){if(!signalMission)return;const r=signalMission.relays.find(r=>r.id===signalMission.linking);const event=signalMission.tick(dt,{position:player.position,visible:!r||clearLine(camera.position,new THREE.Vector3(r.x,1.25,r.z)),contested:enemies.some(e=>!e.dead&&biteInReach(spatialWorld,e.root.position,player.position,2))});if(event==='cancelled')notify(signalMission.cancelReason,2);else if(event){audio.play('metal');notify('RELAY '+event+' ONLINE · '+signalMission.powered+'/3',3);}for(const r of signalMission.relays){const item=interactions.find(i=>i.kind==='relay'&&i.relayId===r.id);updateRelayPanel(item.object,{available:r.wave<=chapter.waveIndex,powered:r.powered,linking:signalMission.linking===r.id,progress:signalMission.elapsed/LINK_SECONDS,cooldown:r.cooldown});}if(signalMission.linking){$('prompt').hidden=false;$('prompt').querySelector('span').textContent=signalObjective();$('prompt').querySelector('i').style.width=signalMission.elapsed/LINK_SECONDS*100+'%';}}
function expandedSetupFailure(){mode='error';openDialog('STORY UNAVAILABLE','The campaign could not start.','<p>Your saved checkpoint and records were kept. Reload to try again.</p>',[['RELOAD',()=>location.reload()]]);}
function startExpanded(){if(disposed||mode!=='menu')return;const sprite=$('serviceView');sprite._weaponView='revolver-view.png';sprite.src='./assets/weapons/revolver-view.png';try{prepareExpanded();}catch(error){console.error('Story setup failed',error);expandedSetupFailure();return;}chapter=createExpandedCampaign({seed:runPlan.seed,touch});missionMap=new MissionMap($('miniMap'),district,chapter,storyMapOptions());setWeapon(0);syncEquipment();if(!stageChapterEnvironment(0,true)){expandedSetupFailure();return;}openingMenu?.stop();camera.fov=75;camera.updateProjectionMatrix();expandedRunRecords.begin();chapter.begin({countdown:true});mode='paused';$('menu').hidden=true;$('hud').hidden=false;audio.resume();openDialog('ACT I / MERCER LAB','The breach begins.','<p>Escape the lab and follow the emergency signal across twelve chapters. Clear five waves to reach each checkpoint. Hounds hunt in waves three and four; wave five brings Wardens.</p><p><b>RHEA / EMERGENCY CHANNEL</b><br>“The east stairwell is locked. We have people inside. Can you get the power back?”</p><p>Reset the breaker on the left pillar of B-04 and send the SOS at the ammo cache in either order. Rescue the lab team for reserve rounds and spare blades, or hold out through five waves to leave without them.</p><p> You start with a revolver, field knife and ten throwing knives. The marked carbine cache opens after wave one; collect it with E before the Hounds arrive. New firearms equip immediately and store the previous weapon in Tab / PACK. Find more ammunition and grenades as you travel; open M for their locations. V quick-slashes, G throws a blade, H throws a grenade, and E collects supplies or opens doors.</p><p>Progress is saved on this device at chapter checkpoints. Resumed runs keep their score on this device; uninterrupted runs can also reach the private leaderboard.</p><p>Wave 1: '+waveComposition(ROUNDS_V2[0])+'</p>'+(settings.sound?'':'<p>Sound is muted. Turn it on in the main menu or Controls &amp; Settings.</p>'),[['START CHAPTER 1',resume]]);updateHUD(true);}
function continueExpanded(){if(disposed||mode!=='menu')return;const restored=v2Checkpoints.restore({touch});if(!restored.checkpoint){notify(restored.error||'No checkpoint found.');return;}const cp=restored.checkpoint;try{prepareExpanded();}catch(error){console.error('Story setup failed',error);expandedSetupFailure();return;}chapter=restored.campaign;runPlan=createRunPlan(cp.seed);const v=cp.survivor;({health,maxHealth,stamina,level,xp,skillPoints,damageBonus,staminaBonus,noiseBonus,throwingKnives,grenades:grenadeCount}=v);kills=cp.kills;simTime=cp.seconds;bag.equipped={...v.equipped};bag.items=v.carried.map(kind=>({id:++bag.sequence,kind}));for(const state of v.weapons){const w=weapons.find(x=>x.id===state.id);if(w){w.ammo=state.ammo;w.reserve=state.reserve;w.revolver?.sync(w.ammo);}}syncEquipment();setWeapon(ITEMS[bag.equipped.primary]?.weapon??ITEMS[bag.equipped.secondary]?.weapon??3);missionMap=new MissionMap($('miniMap'),district,chapter,storyMapOptions());const localId=globalThis.crypto?.randomUUID?.()||('resume-'+Date.now().toString(36));expandedRunRecords.resume({deviceId:localId,startedAt:Math.max(0,Date.now()-Math.ceil(simTime*1000)),siteRunId:null});openingMenu?.stop();camera.fov=75;camera.updateProjectionMatrix();$('menu').hidden=true;$('hud').hidden=false;audio.resume();if(!stageChapterEnvironment(chapter.chapterIndex+1,true)||!chapter.nextChapter()){mode='error';openDialog('CHECKPOINT UNAVAILABLE','Could not enter the next sector.','<p>Your saved checkpoint was kept. Reload to try again.</p>',[['RELOAD',()=>location.reload()]]);return;}mode='paused';openDialog('CHECKPOINT RESTORED',chapter.currentChapter.title,'<p>Your equipment, health and completed waves were restored. This continuation is scored on this device.</p>'+(settings.sound?'':'<p>Sound is muted. Turn it on in Controls &amp; Settings.</p>'),[['CONTINUE',resume]]);updateHUD(true);}
function storyRecordsPanel(){return setupOnline({open:openDialog,close:closeDialog,records:expandedRunRecords,playerPath:'/api/campaign-player',totalChapters:CHAPTERS_V2.length});}
function chooseCampaign(){if(disposed||mode!=='menu')return;const saved=v2Checkpoints.read(),actions=[];if(saved.checkpoint)actions.push(['CONTINUE STORY CHECKPOINT',continueExpanded]);actions.push(['START STORY CAMPAIGN',startExpanded],['STORY RECORDS',()=>showOnline()],['BACK',closeDialog]);openDialog('STORY CAMPAIGN','Follow the emergency signal.','<p>A convoy is trapped in Blackwater. Carry the evacuation signal from Mercer Lab to the last crossing.</p><p>Survive five waves per sector. At marked ammo caches, send survivor coordinates for up to 20 health. Signal Nine requires three relay links.</p><p>Four acts · twelve chapters · automatic chapter checkpoints.</p>'+(saved.error?'<p>Saved Story checkpoint could not be read. Existing device data was left untouched.</p>':''),actions);}
function start(){if(disposed||mode!=='menu')return;showOnline=setupOnline({open:openDialog,close:closeDialog});openingMenu?.stop();camera.fov=75;camera.updateProjectionMatrix();beginRankedRun();chapter.begin({countdown:true});mode='paused';$('menu').hidden=true;$('hud').hidden=false;audio.resume();openDialog('MERCER LAB / THREE CHAPTER CAMPAIGN','Hold until last light.','<p>The lab outbreak has overrun the district. You are the only living survivor in this mode. Survive three chapters of five waves in Blackwater. Each cleared wave gives you a visible three-second breather before the next arrives. After wave five, choose when to start the next chapter. Wave five brings one, then two, then three Wardens. Hounds arrive in waves three and four.</p><p><b>V quick-slashes and returns to your gun. 3 equips the knife; click to slash. G throws a separate blade; E recovers it.</b> '+(touch?'':settings.windowedControls?'Windowed controls: tap or hold arrows to look, WASD moves, left click fires, right-drag aims. ':'Press U for the HUD cursor; combat continues. Press U or click the scene to aim again. ')+'Use buildings, doors and low hatches for cover. Between cleared waves: +25 health, firearm ammunition and one belt blade. No food, medicine or quest-item pickups.</p><p>Wave 1: '+waveComposition(ROUNDS[0])+'</p>'+(settings.sound?'':'<p>Sound is muted. Turn it on in the main menu or Controls &amp; Settings.</p>'),[['START CHAPTER 1',resume]]);updateHUD(true);}
function confirmQuit(){openDialog('LEAVE THIS RUN','Return to the main menu?', '<p>'+(practice?'This unranked trial will end.':expanded?'Progress since the last Story checkpoint will be lost. Your saved checkpoint will be kept.':'This Classic run will end.')+' Your existing records will be kept.</p>', [['KEEP PLAYING',resume],['QUIT TO MENU',()=>location.reload()]]);}
function pause(){if(mode==='playing'){mode='paused';audio.weather(weatherSystem?.state,false);release();const current=chapter.currentChapter,story=expanded?current.story:'Survive each wave and reach the next chapter.';openDialog('RUN PAUSED','PAUSED',`<div class="pause-mission"><span>CURRENT MISSION</span><h3>${current.title.toUpperCase()}</h3><p>${story}</p><div class="pause-wave">WAVE ${chapter.waveIndex+1} / 5 <span> · CHAPTER ${chapter.chapterIndex+1} / ${chapter.chapters.length}</span></div><img class="pause-photo" src="./assets/ui/field-archive.png" alt="" aria-hidden="true"><p class="pause-note">ESC resumes the game. ${practice?'Unranked trial. No checkpoints or records are saved.':expanded?'Your next checkpoint saves after five waves.':'Finish five waves to reach the next chapter.'}</p></div>`,[['RESUME',resume],['SETTINGS',showSettings],['QUIT TO MENU',confirmQuit]]);$('dialog').classList.add('pause-screen');}else if(mode==='paused')resume();}
function resume(){if(disposed||(mode!=='paused'&&mode!=='notes'))return;audio.resume();resetInput();closeDialog();$('fieldNotes').hidden=true;mode='playing';lastFrame=performance.now();accumulator=0;lock();clock.getDelta();}
function openDialog(label,title,html,actions=[]){$('dialog').classList.remove('pause-screen');$('dialogLabel').textContent=label;$('dialogTitle').textContent=title;$('dialogContent').innerHTML=html;$('dialogActions').innerHTML='';for(const [text,fn]of actions){const b=document.createElement('button');b.textContent=text;b.setAttribute('data-action-icon',/SETTINGS/.test(text)?'settings':/QUIT|BACK|MENU/.test(text)?'exit':'play');b.onclick=fn;$('dialogActions').append(b);}$('dialog').hidden=false;$('menu').inert=true;$('hud').inert=true;$('dialogTitle').tabIndex=-1;$('dialogTitle').focus?.({preventScroll:true});$('dialogContent').scrollTop=0;}
function closeDialog(){$('dialog').classList.remove('pause-screen');$('dialog').hidden=true;$('menu').inert=false;$('hud').inert=false;}
function finish(won,reason=''){if(mode==='dead'||mode==='victory')return;if(practice){mode=won?'victory':'dead';release();document.body.classList.add('run-ended');openDialog(won?'SIGNAL RESTORED':'TRIAL ENDED',won?'Signal Nine is online.':'Regroup and reconnect.',`<p>${signalMission?.powered||0} / 3 relays linked · ${kills} infected eliminated · ${chapter.completed} / 5 waves.</p><p>Unranked practice. No campaign checkpoint or leaderboard record was changed.</p><p>Use a powered relay when the Signal Warden is within 6.5 m and winding up or charging. Head hits during windup also interrupt. Attack during its exposed recovery.</p>`,[['RETURN TO MAIN MENU',()=>location.reload()]]);updateHUD(true);return;}mode=won?'victory':'dead';checkpointGeneration++;document.body.classList.add('run-ended');release();const total=expanded?TOTAL_KILLS_V2:TOTAL_KILLS,chapters=chapter.chapters.length,waves=chapter.rounds.length;openDialog(won?'ALL '+chapters+' CHAPTERS CLEARED':'RUN ENDED',won?'Blackwater holds.':'Overrun.',`<p>${reason||(won&&assignment?.done?assignment.outcome:won?'The last Warden is down. The signal reaches the perimeter as dawn breaks.':'Use cover, keep an exit and quick-slash with V when a zombie closes.')}</p><p>${kills} / ${total} zombies eliminated · ${chapter.completed}/${waves} waves · ${chapter.chaptersCompleted}/${chapters} chapters cleared<br>Run ${runPlan.code} · ${Math.floor(simTime/60)}m ${Math.floor(simTime%60)}s</p>${expanded&&!won&&v2Checkpoints.read().checkpoint?'<p>Your last Story checkpoint is available from the main menu under START GAME.</p>':''}`, [['LEADERBOARD & RECORDS',showOnline],[expanded?'RETURN TO MAIN MENU':'START A NEW RUN',()=>location.reload()]]);const status=document.createElement('p');status.setAttribute('role','status');status.textContent='Saving this run on your device…';$('dialogContent').append(status);const save=expanded?(result,onUpdate)=>expandedRunRecords.finish(result,onUpdate):saveRankedRun;save({kills,rounds:chapter.completed,won,health:won?Math.round(health):0,seconds:simTime},r=>status.textContent=describeRunSave(r)).then(r=>status.textContent=describeRunSave(r));updateHUD(true);}
function useStored(id){const item=bag.items.find(i=>i.id===id);if(!item)return;if(item.kind==='knives'&&throwingKnives>=KNIFE_CAPACITY){notify('Throwing belt full (10).');return;}const result=bag.consume(id);if(!result.ok)return;if(result.kind==='knives')throwingKnives=Math.min(KNIFE_CAPACITY,throwingKnives+1);if(result.kind==='ammo'){weapons[0].reserve+=18;weapons[1].reserve+=10;weapons[2].reserve+=30;}syncEquipment();renderNotes();}
function dropStored(id,slot){const target=player.position.clone().addScaledVector(camera.getWorldDirection(new THREE.Vector3()),.8);if(!freeAt(target.x,target.z,.15)||!clearLine(camera.position,new THREE.Vector3(target.x,.5,target.z))){notify('Move away from cover to drop supplies.');return;}if(slot&&Object.values(bag.equipped).filter(Boolean).length<=1){notify('Keep at least one equipped weapon.');return;}const result=slot?bag.dropEquipped(slot):bag.drop(id);if(!result.ok)return;supplyDrop(target.x,target.z,result.kind,true);syncEquipment();renderNotes();}
function renderNotes(){const list=$('missionList');list.replaceChildren();chapter.rounds.forEach((r,i)=>{const li=document.createElement('li');li.textContent=`Chapter ${r.chapterIndex+1} / Wave ${r.waveIndex+1}: ${r.title} — ${waveComposition(r)}`;li.classList.toggle('done',i<chapter.round);li.classList.toggle('active',i===chapter.round);list.append(li);});const root=$('inventoryList');root.replaceChildren();const heading=document.createElement('p');heading.textContent=`BACKPACK ${bag.weight} / ${bag.capacity} LOAD UNITS · equipment uses separate slots`;root.append(heading);
 const button=(parent,text,fn)=>{const b=document.createElement('button');b.textContent=text;b.setAttribute('data-action-icon',/SETTINGS/.test(text)?'settings':/QUIT|BACK|MENU/.test(text)?'exit':'play');b.onclick=fn;parent.append(b);};
 for(const [slot,kind]of Object.entries(bag.equipped)){const row=document.createElement('div');row.className='inventory-row';const name=document.createElement('span');name.textContent=slot.toUpperCase()+': '+(kind?ITEMS[kind].name:'empty');row.append(name);if(kind&&slot!=='tertiary'){button(row,'STOW',()=>{const r=bag.stow(slot);if(!r.ok)notify(r.reason);syncEquipment();renderNotes();});button(row,'DROP',()=>dropStored(null,slot));}root.append(row);}
 for(const item of bag.items){const row=document.createElement('div');row.className='inventory-row';const name=document.createElement('span');name.textContent=`${ITEMS[item.kind].name} · ${ITEMS[item.kind].weight} units`;row.append(name);button(row,ITEMS[item.kind].slot?'EQUIP':'USE',()=>{if(ITEMS[item.kind].slot){const r=bag.equip(item.id);if(!r.ok)notify(r.reason);syncEquipment();if(r.ok)setWeapon(ITEMS[r.kind].weapon);renderNotes();}else useStored(item.id);});button(row,'DROP',()=>dropStored(item.id));root.append(row);}
 $('skillHeading').textContent=`SURVIVOR · LEVEL ${level} · ${skillPoints} SKILL POINTS`;$('perks').replaceChildren();for(const [name,fn]of [['STEADY HANDS +15% DAMAGE',()=>damageBonus+=.15],['SECOND WIND −20% STAMINA USE',()=>staminaBonus*=.8],['HARDENED +20 MAX HEALTH',()=>{maxHealth=Math.min(200,maxHealth+20);health=maxHealth;}]]){const b=document.createElement('button');b.textContent=name;b.disabled=skillPoints<1||(name.startsWith('HARDENED')&&maxHealth>=200);b.onclick=()=>{fn();skillPoints--;updateHUD();renderNotes();};$('perks').append(b);}}
function showNotes(){if(mode!=='playing'&&mode!=='notes')return;if(mode==='notes'){resume();return;}mode='notes';release();$('fieldNotes').hidden=false;$('hud').inert=true;$('closeNotes').focus?.();$('inventoryFeedback').textContent='';renderNotes();}

function showSettings(){if(disposed||!renderer)return;resumeMode=mode==='menu'?'menu':'paused';if(mode==='playing'){mode='paused';release();}openDialog('CONTROLS & SETTINGS','Field settings',`${resumeMode==='paused'?'<details class="field-intel"><summary>WEAPON PROFILES</summary>'+kitPicker(true)+'</details>':''}<details class="field-intel"><summary>CONTROL REFERENCE</summary><p>WASD walk · Shift run · X duck · Space jump<br>V quick knife · G throw · F brace door · Mouse look<br>Left click fire · Right click aim · R reload<br>1 primary · 2 secondary · 3 knife (click slash) · Tap E interact · M map · 4 shotgun · B rifle fire mode<br>Tab field notes · Escape pause${touch?'':' · U HUD cursor'}<br>Windowed controls: WASD moves, tap or hold arrows to look, left click fires, right-drag aims. The cursor stays available.<br>Story: H grenade · 5 service pistol · 6 SMG after discovery.</p></details><label class="setting">Windowed controls · arrow keys look <input id="windowedControls" type="checkbox" ${settings.windowedControls?'checked':''}></label><label class="setting">Mouse sensitivity <input id="sensitivity" type="range" min="0.4" max="2" step="0.1" value="${settings.sensitivity}"></label><label class="setting">Invert look <input id="invert" type="checkbox" ${settings.invert?'checked':''}></label><label class="setting">Sound <input id="audioSetting" type="checkbox" ${settings.sound?'checked':''}></label><label class="setting">Camera motion · bob, lean & sprint view <input id="bob" type="checkbox" ${settings.bob?'checked':''}></label><label class="setting">Dynamic weather <input id="weatherEffects" type="checkbox" ${settings.weather?'checked':''}></label><label class="setting">Lightning flashes <input id="lightningEffects" type="checkbox" ${settings.lightning?'checked':''}></label><label class="setting">Scene brightness <input id="brightness" type="range" min="0.75" max="1.5" step="0.05" value="${settings.brightness}" aria-label="Scene brightness"></label><label class="setting">Render quality <select id="quality"><option value="low">LOW</option><option value="medium">STANDARD</option><option value="high">HIGH</option><option value="ultra">ULTRA · UP TO 4K</option></select></label><label class="setting">Textures (next load) <select id="textureTier"><option value="low">LOW · 512 px</option><option value="standard">STANDARD</option><option value="high">HIGH · ORIGINAL MAPS</option></select></label><p>Ultra uses up to 3840 × 2160 pixels on compatible displays. Scene resolution adapts to frame time. Settings are saved on this device.</p><p id="textureNote">Loaded: ${settings.textureTier.toUpperCase()}. Changes apply next reload. Reloading ends the current run.</p>`,[['BACK',()=>{closeDialog();if(resumeMode==='paused'){mode='playing';pause();}}]]);if(resumeMode==='paused')bindKits();$('weatherEffects').onchange=e=>{settings.weather=e.target.checked;savePreferences(settings);weatherSystem?.update(simTime,camera,settings);audio.weather(weatherSystem?.state,false);};$('lightningEffects').onchange=e=>{settings.lightning=e.target.checked;savePreferences(settings);};$('windowedControls').onchange=e=>{settings.windowedControls=e.target.checked;savePreferences(settings);};$('brightness').oninput=e=>{settings.brightness=clamp(+e.target.value,.75,1.5);renderer.toneMappingExposure=settings.brightness;savePreferences(settings);};$('quality').value=settings.quality;$('textureTier').value=preferredTextureTier(touch);$('textureTier').onchange=e=>{$('textureNote').textContent=saveTextureTier(e.target.value)?'Saved for next reload. Reloading ends the current run.':'Your browser blocked saving. Current textures are unchanged.';};$('audioSetting').onchange=e=>{settings.sound=e.target.checked;savePreferences(settings);syncSoundUI();if(settings.sound)audio.resume();};$('sensitivity').oninput=e=>{settings.sensitivity=+e.target.value;savePreferences(settings);};$('invert').onchange=e=>{settings.invert=e.target.checked;savePreferences(settings);};$('bob').onchange=e=>{settings.bob=e.target.checked;savePreferences(settings);};$('quality').onchange=e=>{settings.quality=e.target.value;savePreferences(settings);renderer.shadowMap.enabled=settings.quality!=='low';resetResolution();renderer.setSize(innerWidth,innerHeight);syncStationLamp();};}
async function showCredits(){if(disposed)return;let text='';try{text=await(await fetch('./ASSET_CREDITS.md')).text();}catch{text='Credits are included in the game package.';}if(disposed)return;openDialog('ASSET CREDITS','Built with shared craft.','', [['BACK',closeDialog]]);const pre=document.createElement('div');pre.style.whiteSpace='pre-wrap';pre.style.fontSize='11px';pre.style.lineHeight='1.8';pre.textContent=text;$('dialogContent').append(pre);}

function updateInteraction(dt){const pressed=input.usePressed;input.usePressed=false;let closest=null,best=Infinity;for(const i of interactions){if(i.done||i.mapIndex!==district.chapterWorld.index||!i.condition())continue;const d=Math.hypot(i.position.x-player.position.x,i.position.z-player.position.z),score=d-i.priority*3;if(d>i.range||score>=best)continue;const target=i.object.getWorldPosition(new THREE.Vector3());target.y=Math.max(.3,target.y);const dir=target.clone().sub(camera.position).normalize();if(camera.getWorldDirection(new THREE.Vector3()).dot(dir)<.28||!clearLine(camera.position,target,i.skipCollider))continue;closest=i;best=score;}currentNear=closest;if(closest)$('touchUse').textContent=closest===mercer?.breaker?'POWER':closest===rescueTarget()?'SEND SOS':ITEMS[closest.kind]?.slot?'EQUIP':closest.kind==='relay'?(signalMission.relays.find(r=>r.id===closest.relayId).powered?'OVERLOAD ':'LINK ')+closest.relayId:'COLLECT / OPEN';if(!closest){$('prompt').hidden=true;$('interactTouch').hidden=true;return;}$('prompt').hidden=false;$('prompt').querySelector('span').textContent=typeof closest.label==='function'?closest.label():closest.label;$('interactTouch').hidden=false;$('prompt').querySelector('i').style.width='0%';if(!pressed)return;const accepted=closest.action();if(accepted===false)return;audio.play('metal');pickupTime=.42;const held=weapons[activeIndex];if(held?.owned&&held.id!=='melee'&&!closest.repeatable)playHands(held,'Ready');if(closest.object.userData.status){closest.object.userData.status.color.setHex(0x98bf77);closest.object.userData.status.emissive.setHex(0x466d35);}if(!closest.repeatable){closest.done=true;if(!closest.persistent)pickupAnimations.push({item:closest,start:closest.object.position.clone(),time:0});}while(xp>=60+level*20){xp-=60+level*20;level++;skillPoints++;notify('Survivor level '+level+' · Tab to choose an upgrade.');}updateHUD();}
function updateWeapons(dt,moving,sprinting){const w=weapons[activeIndex];w.mixer?.update(dt);w.handMixer?.update(dt);recoil=Math.max(0,recoil-dt*.24);
 if(weaponState==='reload'){stateTime-=dt;if(stateTime<=0){const count=Math.min(w.capacity-w.ammo,w.reserve);w.ammo+=count;w.reserve-=count;w.revolver?.finishReload();audio.play('metal');weaponState='ready';playHands(w,'Ready');updateHUD();}}
 else if(weaponState==='swap'){stateTime-=dt;if(stateTime<=0)setWeapon(swapTarget);}
 else if(weaponState==='melee'){stateTime-=dt;if(stateTime<.39&&!meleeHit){meleeHit=true;meleeStrike();}if(stateTime<=0){weaponState='ready';if(knifeReturnIndex!==null){const index=knifeReturnIndex;knifeReturnIndex=null;if(weapons[index]?.owned)setWeapon(index);}updateHUD();}}
 if(w.revolver){w.revolver.tick(dt);animateRevolver(w.gunModel,w.revolver,{reload:weaponState==='reload'?1-stateTime/w.reload:0});}
 const aiming=w.owned&&input.aim&&weaponState==='ready'&&!sprinting&&w.id!=='melee';aimBlend=THREE.MathUtils.damp(aimBlend,aiming?1:0,12,dt);document.body.classList.toggle('aiming',aimBlend>.5);const nextFov=movementFov(aimBlend,pace.runBlend,settings.bob);if(Math.abs(camera.fov-nextFov)>.01){camera.fov=nextFov;camera.updateProjectionMatrix();}
 let bx=THREE.MathUtils.lerp(w.offset[0],w.ads[0],aimBlend),by=THREE.MathUtils.lerp(w.offset[1],w.ads[1],aimBlend),bz=THREE.MathUtils.lerp(w.offset[2],w.ads[2],aimBlend);
 bx*=Math.max(.32,Math.min(1,camera.aspect/(16/9)));
 let rx=0,ry=0,rz=0;const bob=settings.bob&&moving>0?1-aimBlend:0;bx+=Math.sin(walkTime*.5)*.01*bob;by+=Math.sin(walkTime)*.008*bob;bz+=recoil;rx+=recoil*.5;
 if(weaponState==='reload'){const arc=Math.sin((1-stateTime/w.reload)*Math.PI);if(w.revolver){bx-=arc*.10;by+=arc*.045;ry-=arc*.58;rz-=arc*.30;}else{by-=arc*.26;rz-=arc*.2;rx-=arc*.1;}}
 if(weaponState==='swap'){by-=.25;rz=-.5;}
 if(weaponState==='melee'){const t=1-stateTime/.55,arc=Math.sin(t*Math.PI);rx=-arc*.8;rz=-arc*.35;bx-=arc*.13;by+=arc*.02;}
 by-=.1*pace.runBlend;rz+=.2*pace.runBlend;by-=pace.landing*.8;
 if(pickupTime>0){by-=Math.sin((.42-pickupTime)/.42*Math.PI)*.22;rx-=.2;}
 const wall=blockerDistance(new THREE.Ray(camera.position.clone(),camera.getWorldDirection(new THREE.Vector3())),1.1);if(wall<.9&&w.id!=='melee'){rx-=Math.max(0,.9-wall);by-=Math.max(0,.9-wall)*.12;}
 weaponRoot.position.set(bx,by,bz);weaponRoot.rotation.set(rx,ry,rz);const sprite=$('serviceView'),view=WEAPON_VIEWS[w.id]?.file;if(view&&sprite._weaponView!==view){sprite._weaponView=view;sprite.src='./assets/weapons/'+view;}const useSprite=!!view&&sprite.complete&&sprite.naturalWidth>0;sprite.hidden=!useSprite;if(view&&weapons[activeIndex]===w)w.model.visible=!useSprite;if(useSprite){const reloadMotion=weaponState==='reload'?Math.sin((1-stateTime/w.reload)*Math.PI):weaponState==='swap'?1:0;sprite.style.transform=weaponViewLayout(w.id,{width:innerWidth,height:innerHeight,aim:aimBlend,recoil,reload:reloadMotion}).transform;}if(!sprinting){if(w.automatic&&rifleMode==='auto'&&input.fire)fire();else if(input.firePressed)fire();}input.firePressed=false;
}
function updateWaves(dt){if(mode!=='playing')return;const wasCountdown=chapter.phase==='countdown',type=chapter.tick(dt);if(wasCountdown&&chapter.phase==='active')notify(chapter.round===1?'STALKERS CRAWL LOW · AIM LOW AND KEEP MOVING':'WAVE '+(chapter.waveIndex+1)+' · '+chapter.current.title.toUpperCase(),chapter.round===1?4:2);if(type){const enemy=spawnHidden(type,true);if(enemy){if(!chapter.spawnedEnemy(enemy.id))throw new Error('Wave spawn accounting mismatch');if(type==='boss'){enemy.wardenNumber=(chapter.current.composition.boss||1)-chapter.queue.filter(t=>t==='boss').length;if(signalMission&&enemy.wardenNumber===1){enemy.charge=new SignalWarden();enemy.signalCue=createWardenCue(THREE);enemy.root.add(enemy.signalCue);notify('SIGNAL WARDEN · LURE TO A RELAY / INTERRUPT THE WINDUP',5);}}}else chapter.retry();}
 if(chapter.complete){finish(true);return;}if(!['clear','chapter-clear'].includes(chapter.phase))return;
 if(chapter.claimReward()){health=Math.min(maxHealth,Math.max(health+25,expanded&&chapter.phase==='chapter-clear'?maxHealth*.75:0));stamina=100;if(expanded){for(const w of weapons)if(w.capacity&&bag.hasWeapon(w.id))w.reserve+=w.id==='pump'?12:w.automatic?36:18;}else{weapons[0].reserve+=18;weapons[1].reserve+=12;weapons[2].reserve+=36;}throwingKnives=Math.min(KNIFE_CAPACITY,throwingKnives+1);notify('WAVE CLEAR · HEALTH / RESERVE AMMO / +1 BLADE · R RELOAD',3);}
 if(signalMission&&!signalMission.canAdvance(chapter.waveIndex))return;
 if(chapter.phase==='chapter-clear'){if(expanded)saveExpandedCheckpoint();mode='chapter-break';release();const next=chapter.chapters[chapter.chapterIndex+1];document.body.classList.add('chapter-break');openDialog('CHAPTER '+(chapter.chapterIndex+1)+' COMPLETE',chapter.currentChapter.title+' holds.',`<div class="debrief-stats"><span><b>${kills}</b> INFECTED DOWN</span><span><b>${chapter.completed}</b> WAVES CLEARED</span><span><b>${Math.ceil(health)}</b> HEALTH</span></div>${assignment?.done?'<p>'+assignment.outcome+'</p>':''}${mercer?.group.visible?'<p>'+ (mercer.rescued?'Rhea reports the lab team made it to the convoy.':'The stairwell went silent. The convoy had to leave without the lab team.')+'</p>':''}${expanded?'<p>'+ACTS[next.actIndex].title.toUpperCase()+'</p>':''}<p>Next: CHAPTER ${chapter.chapterIndex+2} / ${next.title.toUpperCase()}</p><p>${next.story}</p><p>Next sector: ${(expanded?V2_ENVIRONMENTS:CHAPTER_ENVIRONMENTS)[chapter.chapterIndex+1].label}. Your equipment and health carry over.</p><p>Take a breath. The next chapter waits for your command.</p>`,[['START CHAPTER '+(chapter.chapterIndex+2),nextChapter],['RESTART CAMPAIGN',()=>location.reload()]]);}
 else chapter.begin({countdown:true});updateHUD(true);
}
function stageChapterEnvironment(index,relocate=false){shadowAt=-Infinity;frozenFrame=null;const world=district.chapterWorld,previous=world.index;try{world.set(index);}catch(error){console.error('Sector setup failed',error);notify('The next sector could not load. Your checkpoint was kept.',5);return false;}const profiles=expanded?V2_ENVIRONMENTS:CHAPTER_ENVIRONMENTS,profile=profiles[index];let arrival;
 if(relocate){arrival=[[0,0],[-1,0],[1,0],[0,-1],[0,1],[-2,0],[2,0]].map(([x,z])=>({x:profile.arrival.x+x,z:profile.arrival.z+z})).find(p=>spatialWorld.free(p.x,p.z,.35,1.78));if(!arrival){world.set(previous);notify('The next sector is obstructed. Try the chapter command again.');return false;}}
 for(const i of interactions)if(i.kind!=='door')i.object.visible=i.mapIndex===index;if(!mapSupplies.has(index)){if(expanded){try{for(const item of expandedChapterSupplies(index+1,{isFree:(x,z,r)=>freeAt(x,z,r),hasWeapon:id=>bag.hasWeapon(id)}))supplyDrop(item.x,item.z,item.kind,false,{unlockWave:item.unlockWave});}catch{notify('Some supplies are inaccessible in this sector.',4);}}else if(index>0){for(const [x,z] of [[-4,-5],[4,5]])if(freeAt(x,z,.15))supplyDrop(x,z,'ammo');}mapSupplies.add(index);}applyChapterLighting(scene,skyTexture,index,profiles);syncStationLamp();weatherSystem?.setChapter(profile,{bounds:district.bounds,colliders:district.colliders,shelters:district.shelters,runSeed:runPlan.seed,time:simTime});nav?.rebuild();bossNav?.rebuild();houndNav?.rebuild();stalkerNav?.rebuild();for(const e of enemies){e.path=[];e.pathTimer=0;}
 if(index!==previous)assignment=null;
 if(expanded && index===0 && !mercer)createMercerWing();
 if(mercer)mercer.group.visible=index===0 && expanded;
 if(expanded&&index===9&&!signalMission)setupSignalMission();if(index!==9)signalMission=null;
 if(arrival){player.position.set(arrival.x,0,arrival.z);motor.velocity=0;motor.grounded=true;crouchRequested=false;motor.setCrouch(false);player.eye=1.68;yaw=profile.arrival.yaw;pitch=-.015;playerMotion.x=playerMotion.z=0;camera.position.copy(player.position);camera.position.y+=player.eye;camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld(true);notify(profile.label,4);}return true;}
function nextChapter(){if(mode!=='chapter-break'||chapter.phase!=='chapter-clear'||chapter.complete)return;if(!stageChapterEnvironment(chapter.chapterIndex+1,true)||!chapter.nextChapter())return;for(let i=enemies.length-1;i>=0;i--)if(enemies[i].dead){removeDeadEnemy(enemies[i]);enemies.splice(i,1);}for(const shot of projectiles){scene.remove(shot.mesh);disposeObject(shot.mesh);}projectiles.length=0;for(const grenade of grenades){scene.remove(grenade.mesh);disposeObject(grenade.mesh);}grenades.length=0;for(const effect of effects){scene.remove(effect.m);disposeObject(effect.m);}effects.length=0;impactPool?.clear();document.body.classList.remove('chapter-break');noiseEvents=[];closeDialog();mode='paused';resume();updateHUD(true);}

function simulate(dt){if(disposed||mode!=='playing')return;simTime+=dt;
 let x=(keys.KeyD?1:0)-(keys.KeyA?1:0)+input.x,z=(keys.KeyS||(!settings.windowedControls&&keys.ArrowDown)?1:0)-(keys.KeyW||(!settings.windowedControls&&keys.ArrowUp)?1:0)+input.y;const moving=Math.hypot(x,z);if(moving>1){x/=moving;z/=moving;}
 if(keys.ArrowLeft)yaw+=dt*1.65;if(keys.ArrowRight)yaw-=dt*1.65;if(settings.windowedControls){if(keys.ArrowUp)pitch=clamp(pitch+dt*1.1,-1.15,1.1);if(keys.ArrowDown)pitch=clamp(pitch-dt*1.1,-1.15,1.1);}
 motor.setCrouch(crouchRequested);pace.plan(dt,{x,z,run:!!(keys.ShiftLeft||keys.ShiftRight||(touch&&Math.hypot(input.x,input.y)>.92)),aim:input.aim,fire:input.fire||input.firePressed,crouched:motor.crouched,ready:weaponState==='ready',stamina});
 const beforeX=player.position.x,beforeZ=player.position.z,wasGrounded=motor.grounded,fallSpeed=-motor.velocity;
 motor.step((pace.x*Math.cos(yaw)+pace.z*Math.sin(yaw))*dt,(-pace.x*Math.sin(yaw)+pace.z*Math.cos(yaw))*dt,dt);
 const travelled=Math.hypot(player.position.x-beforeX,player.position.z-beforeZ);playerMotion.x=(player.position.x-beforeX)/dt;playerMotion.z=(player.position.z-beforeZ)/dt;
 stamina=pace.commit(dt,{distance:travelled,grounded:motor.grounded,landingSpeed:!wasGrounded&&motor.grounded?fallSpeed:0,stamina,cost:staminaBonus});
 const sprinting=pace.sprinting;walkTime=pace.phase;
 if(pace.footstep){audio.play('foot');emitNoise(player.position,district.noiseZones.some(g=>distance(player.position,g)<g.radius)?(sprinting?18:9):motor.crouched?1.4:sprinting?13:4);}
 for(const e of enemies){if(e.dead)continue;const dx=player.position.x-e.root.position.x,dz=player.position.z-e.root.position.z,d=Math.hypot(dx,dz);if(d>.01&&d<.49&&player.position.y<1)moveActor(player.position,dx/d*(.49-d),dz/d*(.49-d));}
 camera.position.copy(player.position);jumpHeight=player.position.y;jumpVelocity=motor.velocity;player.eye=THREE.MathUtils.damp(player.eye,motor.crouched?.92:1.68,14,dt);camera.position.y+=player.eye+(settings.bob?(pace.actualSpeed>.1&&motor.grounded?Math.sin(walkTime)*.014:0)-pace.landing:0);camera.rotation.set(pitch+recoil*.22,yaw,settings.bob?-x*Math.min(1,pace.actualSpeed/3.8)*.012:0,'YXZ');camera.updateMatrixWorld(true);
 updateProjectiles(dt);updateGrenades(dt);if(mode!=='playing')return;updateWeapons(dt,pace.actualSpeed,sprinting);if(mode!=='playing')return;updateInteraction(dt);if(mode!=='playing')return;
 for(const e of enemies){updateEnemy(e,dt);if(mode!=='playing')return;}for(let i=enemies.length-1;i>=0;i--)if(enemies[i].remove)enemies.splice(i,1);
 tickAssignment(dt);updateSignalMission(dt);updateWaves(dt);
 noiseEvents=noiseEvents.filter(n=>simTime-n.time<7);if(!noiseEvents.length && $('noiseReadout').textContent!=='QUIET')$('noiseReadout').textContent='QUIET';if(simTime>28)$('guide').style.opacity='0';hudDirty=true;}
function frame(now){if(disposed)return;frameId=requestAnimationFrame(frame);if(document.hidden){lastFrame=now;accumulator=0;return;}let delta=Math.min((now-lastFrame)/1000,.06);lastFrame=now;accumulator+=delta;if(mode==='playing'){let n=0;while(mode==='playing'&&accumulator>=1/60&&n++<4){simulate(1/60);accumulator-=1/60;}if(mode!=='playing')accumulator=0;}else accumulator=0;
 // Preserve the composited world under dialogs. Redraw on a mode change or resize.
 const frozen=mode!=='playing';
 if(frozen && frozenFrame===mode){frameSampleAt=now;return;}
 frozenFrame=frozen?mode:null;
 const weatherState=weatherSystem?.update(simTime,camera,settings);district?.updateRainFilm?.(weatherState,settings.quality);audio.weather(weatherState,mode==='playing');if(weatherState && $('weatherReadout').textContent!==weatherState.label)$('weatherReadout').textContent=weatherState.label;
 weaponRoot.visible=mode!=='menu';if(mode==='menu')return;
 pickupTime=Math.max(0,pickupTime-delta);for(let i=pickupAnimations.length-1;i>=0;i--){const a=pickupAnimations[i];a.time+=delta;const t=Math.min(1,a.time/.3),target=camera.position.clone().addScaledVector(camera.getWorldDirection(new THREE.Vector3()),.42).add(new THREE.Vector3(0,-.3,0));a.item.object.position.lerpVectors(a.start,target,t*t);a.item.object.scale.multiplyScalar(Math.max(.88,1-delta*2));if(t>=1){removeItem(a.item);pickupAnimations.splice(i,1);}}
 impactPool?.step(delta);
 for(let i=effects.length-1;i>=0;i--){const e=effects[i];e.time-=delta;if(e.time<=0){scene.remove(e.m);disposeObject(e.m);effects.splice(i,1);}else{e.m.position.addScaledVector(e.v,delta);e.v.y-=delta*4;e.m.material.opacity=e.time/.25;}}
 feedbackTime=Math.max(0,feedbackTime-delta);if(toastTime>0){toastTime-=delta;if(toastTime<=0)$('notice').classList.remove('visible');}hurtTime=Math.max(0,hurtTime-delta);$('hurt').style.opacity=Math.min(1,hurtTime*2);$('damageDirection').style.opacity=Math.min(1,hurtTime*2);$('damageDirection').style.transform='translate(-50%,-50%) rotate('+(-hurtBearing)+'rad)';hitTime=Math.max(0,hitTime-delta);$('crosshair').classList.toggle('hit',hitTime>0);
 if(mode==='playing'&&now-lastHUDAt>=HUD_INTERVAL){updateHUD(true,now);const target=objectiveTarget(),dx=target.x-player.position.x,dz=target.z-player.position.z,desired=Math.atan2(-dx,-dz),diff=Math.atan2(Math.sin(desired-yaw),Math.cos(desired-yaw));$('targetBearing').style.left=clamp(50-diff/Math.PI*100,0,100)+'%';const relayTarget=signalMission?.target(chapter.waveIndex),finalContacts=!!relayTarget||chapter.queue.length===0&&chapter.alive>0&&chapter.alive<=3;$('targetBearing').style.opacity=finalContacts?(Math.abs(diff)>Math.PI/2?.4:1):0;$('distance').textContent=finalContacts?(relayTarget?'RELAY '+relayTarget.id+' · ':'CONTACT ')+Math.round(Math.hypot(dx,dz))+' M':'';let bearing=((THREE.MathUtils.radToDeg(Math.PI-yaw)%360)+360)%360;const names=['N','NE','E','SE','S','SW','W','NW'];$('bearing').textContent=names[Math.round(bearing/45)%8]+'  '+Math.round(bearing)+'°';}
 district?.update?.(delta,simTime);muzzleFlashTime=Math.max(0,muzzleFlashTime-delta);const muzzleLight=camera.getObjectByName('muzzle light');if(muzzleLight)muzzleLight.intensity=18*Math.pow(muzzleFlashTime/.065,2);const frameMs=now-frameSampleAt;frameSampleAt=now;adaptResolution(frameMs);if(mode==='playing'&&frameMs>0&&frameMs<1000){frameSamples.push(frameMs);if(frameSamples.length>600)frameSamples.shift();}zombieWardrobe?.update(enemies);
 camera.updateMatrixWorld(true);
 for (const item of interactions) fitPickupMarker(item);
 // The directional light is fixed; the moving flashlight still refreshes each frame.
 if(sunShadow && (frozen || shadowAt<0 || now-shadowAt>=31)){
   sunShadow.needsUpdate=true;shadowAt=now;
 }
 renderer.render(scene,camera);
}

function muzzleBurst(position,size){const shape=new THREE.Shape();for(let i=0;i<16;i++){const angle=i/16*TAU,r=i%2?size*.22:size;if(i===0)shape.moveTo(Math.cos(angle)*r,Math.sin(angle)*r);else shape.lineTo(Math.cos(angle)*r,Math.sin(angle)*r);}shape.closePath();const mesh=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshBasicMaterial({color:0xffdd93,transparent:true,opacity:1,depthWrite:false,side:THREE.DoubleSide}));mesh.position.copy(position);mesh.quaternion.copy(camera.quaternion);scene.add(mesh);effects.push({m:mesh,v:new THREE.Vector3(),time:.06});}
// Read-only diagnostics for QA; no state mutation or hidden gameplay shortcuts.
window.lastLightDiagnostics=()=>({mode,run:runPlan.code,waves:chapter.snapshot(),health,stamina,kills,position:player.position.toArray(),yaw,pitch,activeWeapon:weapons[activeIndex]?.id,knife:{permanent:bag.equipped.tertiary==='melee',throwing:throwingKnives,state:weaponState},bag:bag.snapshot(),crowdCount:0,boss:enemies.find(e=>e.type==='boss'&&!e.dead)?{phase:enemies.find(e=>e.type==='boss'&&!e.dead).charge.phase}:null,environment:{index:district?.chapterWorld?.index,label:district?.chapterWorld?.current.label},noise:noiseEvents.map(n=>({position:n.position.toArray(),radius:n.radius})),movement:{speed:pace.actualSpeed,sprinting:pace.sprinting},enemies:enemies.filter(e=>!e.dead).map(e=>({id:e.id,type:e.type,hp:e.hp,state:e.state,position:e.root.position.toArray()})),zombieWardrobe:zombieWardrobe?.diagnostics(),settings:{...settings},weather:weatherSystem?{...weatherSystem.state}:null,render:renderer?{renderRatio,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}:null});
$('throwAction').onclick=throwKnife;$('mapOpen').onclick=showMap;$('briefingOpen').onclick=showBriefing;$('arsenalOpen').onclick=showArsenal;$('deploy').onclick=chooseCampaign;for(const [id,index] of [['slotRifle',2],['slotPistol',0],['slotKnife',3],['slotShotgun',1]])$(id).onclick=()=>{if(mode==='playing')chooseGun(id==='slotRifle'?slotWeapon('primary',2):id==='slotPistol'?slotWeapon('secondary',0):index);};$('retry').onclick=()=>location.reload();$('pauseButton').onclick=pause;$('closeNotes').onclick=()=>resume();$('creditsOpen').onclick=showCredits;$('settingsOpen').onclick=showSettings;$('sound').onclick=()=>{settings.sound=!settings.sound;savePreferences(settings);syncSoundUI();if(settings.sound){audio.resume();audio.play('metal');}};
window.addEventListener('keydown',e=>{if((mode==='playing'||mode==='notes')&&['Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();if(e.code==='Escape'){if(showOnline.closeIfOpen?.())return;if(mode==='notes')resume();else if(mode==='playing'||mode==='paused')pause();return;}if(e.code==='Tab'&&!e.repeat){showNotes();return;}if(mode!=='playing')return;keys[e.code]=true;if(e.repeat)return;if(settings.windowedControls&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)){const step=Math.PI/48;if(e.code==='ArrowLeft')yaw+=step;if(e.code==='ArrowRight')yaw-=step;if(e.code==='ArrowUp')pitch=clamp(pitch+step,-1.15,1.1);if(e.code==='ArrowDown')pitch=clamp(pitch-step,-1.15,1.1);camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld(true);}if(e.code==='KeyU'&&!touch){if(document.pointerLockElement===canvas&&document.exitPointerLock){hudCursorMode=true;document.exitPointerLock();notify('CURSOR MODE · COMBAT CONTINUES / U TO AIM',4);}else if(hudCursorMode){hudCursorMode=false;lock();}return;}if(e.code==='KeyE')input.usePressed=true;if(e.code==='KeyM'){showMap();return;}if(e.code==='KeyB'){rifleMode=rifleMode==='auto'?'single':'auto';notify('Automatic weapons: '+rifleMode.toUpperCase());}if(e.code==='Digit4')chooseGun(1);if(e.code==='KeyR')reload();if(e.code==='KeyV')quickKnife();if(e.code==='Space')jump();if(e.code==='KeyX')toggleCrouch();if(e.code==='KeyG')throwKnife();if(expanded&&e.code==='KeyH')throwGrenade();if(e.code==='KeyF')braceDoor();if(/^Digit[1-3]$/.test(e.code)){chooseGun([slotWeapon('primary',2),slotWeapon('secondary',0),3][Number(e.code.slice(-1))-1]);}if(expanded&&e.code==='Digit5')chooseGun(4);if(expanded&&e.code==='Digit6')chooseGun(5);});window.addEventListener('keyup',e=>keys[e.code]=false);
window.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;if(document.pointerLockElement===canvas)look(e.movementX,e.movementY);else if(dragLook&&e.pointerId===mouseId)look(e.clientX-lookLast.x,e.clientY-lookLast.y);if(e.pointerId===mouseId||document.pointerLockElement===canvas)lookLast={x:e.clientX,y:e.clientY};});
canvas.addEventListener('pointerdown',e=>{if(mode!=='playing'||disposed)return;if(e.pointerType==='touch'){if(lookId!==null)return;lookId=e.pointerId;lookLast={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);return;}if(hudCursorMode){if(e.button===0){hudCursorMode=false;lock();}return;}if(mouseId!==null&&mouseId!==e.pointerId)return;mouseId=e.pointerId;dragLook=!settings.windowedControls||e.button===2;lookLast={x:e.clientX,y:e.clientY};if(e.button===0){lock();input.fire=true;input.firePressed=true;if(settings.windowedControls&&!pace.sprinting){fire();input.firePressed=false;}}if(e.button===2)input.aim=true;});
canvas.addEventListener('pointermove',e=>{if(e.pointerType==='touch'&&e.pointerId===lookId){look((e.clientX-lookLast.x)*1.5,(e.clientY-lookLast.y)*1.5);lookLast={x:e.clientX,y:e.clientY};}});
function endCanvasPointer(e){if(e.pointerId===lookId){lookId=null;return;}if(e.pointerType==='touch'||e.pointerId!==mouseId)return;if(e.type==='pointerup'){if(e.button===0)input.fire=false;if(e.button===2)input.aim=false;if(e.buttons)return;}else{input.fire=false;input.aim=false;input.firePressed=false;}mouseId=null;dragLook=false;}
window.addEventListener('pointerup',endCanvasPointer);canvas.addEventListener('pointercancel',endCanvasPointer);canvas.addEventListener('lostpointercapture',endCanvasPointer);canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{if(mode==='playing'){e.preventDefault();nextWeapon(e.deltaY>0?1:-1);}},{passive:false});
document.addEventListener('pointerlockchange',()=>{const locked=document.pointerLockElement===canvas;if(!locked){resetInput();if(wasLocked&&mode==='playing'&&!hudCursorMode)pause();}else hudCursorMode=false;wasLocked=locked;});
window.addEventListener('blur',()=>{audio.weather(weatherSystem?.state,false);resetInput();if(mode==='playing')pause();});document.addEventListener('visibilitychange',()=>{lastFrame=performance.now();accumulator=0;if(document.hidden){audio.weather(weatherSystem?.state,false);resetInput();if(mode==='playing')pause();}});
window.addEventListener('pagehide',e=>{if(e.persisted){resetInput();if(mode==='playing')pause();audio.ctx?.suspend()?.catch?.(()=>{});}else disposeGame();});
window.addEventListener('pageshow',e=>{if(e.persisted&&!disposed){lastFrame=performance.now();accumulator=0;}});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();mode='error';disposeGame();openDialog('GRAPHICS INTERRUPTED','The graphics context was lost.','<p>Your browser stopped the graphics session. Reload to start a new run.</p>',[['RELOAD THE DISTRICT',()=>location.reload()]]);});
const stick=$('stick');function updateStick(e){const b=stick.getBoundingClientRect(),dx=e.clientX-b.left-b.width/2,dy=e.clientY-b.top-b.height/2,d=Math.hypot(dx,dy),s=Math.min(1,31/Math.max(1,d));input.x=dx*s/31;input.y=dy*s/31;stick.firstElementChild.style.transform=`translate(${dx*s}px,${dy*s}px)`;}
stick.onpointerdown=e=>{e.preventDefault();if(mode!=='playing'||stickId!==null)return;stickId=e.pointerId;stick.setPointerCapture(e.pointerId);updateStick(e);};stick.onpointermove=e=>{if(e.pointerId===stickId)updateStick(e);};stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId!==stickId)return;stickId=null;input.x=input.y=0;stick.firstElementChild.style.transform='';};
function holdButton(id,down,up){const b=$(id);b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(mode!=='playing'||buttonOwners.has(id))return;buttonOwners.set(id,e.pointerId);b.setPointerCapture(e.pointerId);down();};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{if(buttonOwners.get(id)!==e.pointerId)return;e.preventDefault();buttonOwners.delete(id);up(e);};}
holdButton('touchFire',()=>{input.fire=true;input.firePressed=true;},e=>{input.fire=false;if(e.type!=='pointerup')input.firePressed=false;});holdButton('touchAim',()=>input.aim=true,()=>input.aim=false);holdButton('touchUse',()=>input.usePressed=true,()=>{});$('touchReload').onclick=reload;$('touchMelee').onclick=quickKnife;$('touchJump').onclick=jump;$('touchDuck').onclick=toggleCrouch;$('touchThrow').onclick=throwKnife;$('touchGrenade').onclick=throwGrenade;$('touchSwap').onclick=()=>nextWeapon();$('touchPack').onclick=showNotes;$('touchBrace').onclick=braceDoor;
window.addEventListener('resize',()=>{if(disposed||!renderer||!camera)return;camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();resetResolution();renderer.setSize(innerWidth,innerHeight);});
let showOnline=storyRecordsPanel();
try{openingMenu=new OpeningMenu({canvas:$('openingCanvas'),menu:$('menu'),state:()=>({ready:!$('deploy').disabled,status:$('loadStatus').textContent,retry:!$('retry').hidden,labels:Object.fromEntries(MENU_ACTIONS.map(id=>[id,$(id).textContent])),sound:settings.sound,version:$('openingVersion').textContent,touch,motion:settings.bob&&!matchMedia('(prefers-reduced-motion: reduce)').matches})});}
catch(error){console.warn('Opening artwork unavailable; using native menu controls.',error);$('menu').classList.add('opening-art-error');}
loadGame();
