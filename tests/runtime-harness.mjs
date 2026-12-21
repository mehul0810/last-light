import {FrameBudget,poseDelta} from '../frame-budget.js';
import {RevolverMechanism,animateRevolver} from '../revolver.js';
import {SignalMission,SignalWarden,createSignalTrial,createRelayPanel,updateRelayPanel,createWardenCue,LINK_SECONDS} from '../signal-nine.js';
import {createDynamicWeather} from '../weather.js';
import {createWeatherAudio} from '../weather-audio.js';
import {WEAPON_VIEWS,weaponViewLayout} from '../weapon-view.js';
import {createGrenadeModel} from '../grenade-model.js';
import {createGrenade,advanceGrenade,grenadeBlast} from '../grenade-sim.js';
import {createExpandedCampaign,ACTS,CHAPTERS_V2,ROUNDS_V2,TOTAL_KILLS_V2} from '../campaign-v2.js';
import {V2_ENVIRONMENTS} from '../campaign-v2-environments.js';
import {ARMORY_V2} from '../campaign-v2-armory.js';
import {expandedChapterSupplies} from '../campaign-v2-supplies.js';
import {createV2Checkpoints} from '../campaign-v2-checkpoints.js';
import {validateV2Survivor} from '../campaign-v2-survivor.js';
import {createServicePistol,createCompactSMG} from '../campaign-v2-weapons.js';
import {applyChapterLighting,CHAPTER_ENVIRONMENTS} from '../chapter-environments.js';
// Node-only integration fixture. Executes production gameplay and real GLB geometry,
// with DOM/audio/network/WebGL adapters. It is deliberately excluded from /play/.
import {MENU_ACTIONS} from '../opening-menu.js';
import {loadPreferences,savePreferences} from '../player-settings.js';
import {CombatHUD,applyHUDControlLayout} from '../combat-hud.js';
import {applyHeightFog} from '../cinematic-lighting.js';
import {readFile,access} from 'node:fs/promises';
import {register} from 'node:module';
import * as Three from '../vendor/three.module.js';
import {buildDistrict} from '../environment.js';
import {Backpack,ITEMS,KNIFE_CAPACITY} from '../inventory.js';
import {ChapterOne,ROUNDS,CHAPTERS,TOTAL_KILLS,waveComposition} from '../chapter.js';
import * as sim from '../survival-sim.js';
import {PlayerPace,movementFov} from '../player-motion.js';
import * as run from '../run-director.js';
import * as combat from '../zombie-combat.js';
import * as ai from '../zombie-ai.js';
import {createZombieWardrobe,animateZombiePresentation} from '../zombie-presentation.js';
import {createCharacterFactory,createKnife} from '../characters.js';
import {createRevolver,MissionMap} from '../survival-features.js';
import {createMergedPickup} from '../pickup-geometry.js';
register('./three-loader.mjs',import.meta.url);
const {GLTFLoader:RealLoader}=await import('../vendor/GLTFLoader.js');
const {clone:cloneSkeleton}=await import('../vendor/SkeletonUtils.js');
const root=new URL('../',import.meta.url),noop=()=>{};
export async function harness({touch=false,seed=0,preferencesStorage,checkpointStorage,openingMenuConstructor,AudioContext,missingHound=false,malformedHound=false}={}){
 const manifest=JSON.parse(await readFile(new URL('assets/texture-manifest.json',root),'utf8'));
 const savedResults=[];if(!checkpointStorage){const data=new Map();checkpointStorage={getItem:key=>data.get(key)||null,setItem:(key,value)=>data.set(key,value),removeItem:key=>data.delete(key)};}const expandedRunRecords={begin:noop,finish:async result=>{savedResults.push(result);return{score:0};},checkpoint:async()=>({deviceId:'test-run',startedAt:1,siteRunId:null}),checkpointNow:()=>({deviceId:'test-run',startedAt:1,siteRunId:null}),resume:()=>true,list:()=>[],status:()=>({})};const listeners={},elements=new Map(),errors=[],warnings=[],assetPaths=new Set();
 const canvasContext=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>k in o?o[k]:noop,set:(o,k,v)=>(o[k]=v,true)});
 function element(id=''){const e={id,hidden:false,disabled:false,complete:true,naturalWidth:1536,textContent:'',innerHTML:'',style:{},children:[],width:220,height:220,value:'',classList:{toggle:noop,add:noop,remove:noop},addEventListener:(type,fn)=>{listeners[id+':'+type]=fn;},setAttribute:noop,getContext:()=>canvasContext,querySelector:()=>element(),append(...args){this.children.push(...args);},replaceChildren(...args){this.children=args;},hasPointerCapture:()=>false,setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})};let html='';Object.defineProperty(e,'innerHTML',{get:()=>html,set:v=>{html=String(v);e.children=[];}});Object.defineProperty(e,'firstElementChild',{get:()=>e.children[0]||element()});return e;}
 const document={body:element('body'),hidden:false,pointerLockElement:null,getElementById(id){if(!elements.has(id))elements.set(id,element(id));return elements.get(id);},createElement:()=>element(),addEventListener:(type,fn)=>listeners['document:'+type]=fn};
 globalThis.document=document;globalThis.self=globalThis;
 const onlinePanels=[];
 const window={addEventListener:(type,fn)=>listeners[type]=fn,...(AudioContext?{AudioContext}: {})};
 class Loader {async loadAsync(url){const path=new URL(url,root);assetPaths.add(path.pathname);if(missingHound&&path.pathname.endsWith('/assets/zombies/hound/infected-hound.glb')){if(missingHound==='hang')return new Promise(()=>{});throw new Error('simulated optional Hound failure');}const data=await readFile(path);const loader=new RealLoader();loader.register(()=>({name:'NODE_TEST_TEXTURE_ADAPTER',loadTexture:async()=>new Three.Texture()}));const gltf=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),new URL('.',path).href);if(malformedHound&&path.pathname.endsWith('/assets/zombies/hound/infected-hound.glb'))gltf.animations=[];return gltf;}}
 class TextureLoader {async loadAsync(url){const original=new URL(url,root);const relative=original.href.slice(root.href.length);const resolved=new URL(manifest.aliases[relative]||relative,root);await access(resolved);assetPaths.add(resolved.pathname);return new Three.Texture();}}
 class WebGLRenderer {constructor(){this.shadowMap={};this.info={render:{calls:0,triangles:0}};}setPixelRatio(){}setSize(){}render(){this.renderCalls=(this.renderCalls||0)+1;}dispose(){}}
 class PMREMGenerator {fromEquirectangular(){return {texture:new Three.Texture(),dispose:noop};}dispose(){}}
 const THREE={...Three,TextureLoader,WebGLRenderer,PMREMGenerator};
 const imports={FrameBudget,poseDelta,RevolverMechanism,animateRevolver,KNIFE_CAPACITY,SignalMission,SignalWarden,createSignalTrial,createRelayPanel,updateRelayPanel,createWardenCue,LINK_SECONDS,createDynamicWeather,createWeatherAudio,WEAPON_VIEWS,weaponViewLayout,createMergedPickup,createGrenadeModel,createGrenade,advanceGrenade,grenadeBlast,createExpandedCampaign,ACTS,CHAPTERS_V2,ROUNDS_V2,TOTAL_KILLS_V2,V2_ENVIRONMENTS,ARMORY_V2,expandedChapterSupplies,createV2Checkpoints:options=>createV2Checkpoints({...options,storage:checkpointStorage}),validateV2Survivor,expandedRunRecords,createServicePistol,createCompactSMG,applyChapterLighting,CHAPTER_ENVIRONMENTS,MENU_ACTIONS,OpeningMenu:openingMenuConstructor||class{constructor(){this.running=true;}stop(){this.running=false;}},loadPreferences:options=>loadPreferences({...options,storage:preferencesStorage}),savePreferences:s=>savePreferences(s,preferencesStorage),describeRunSave:r=>r.error||String(r.score),CombatHUD,applyHUDControlLayout,applyHeightFog,THREE,GLTFLoader:Loader,cloneSkeleton,buildDistrict,Backpack,ITEMS,ChapterOne,ROUNDS,CHAPTERS,TOTAL_KILLS,waveComposition,PlayerPace,movementFov,...sim,...run,...combat,...ai,createZombieWardrobe,animateZombiePresentation,createCharacterFactory,createKnife,createRevolver,MissionMap,
 beginRankedRun:noop,saveRankedRun:async result=>{savedResults.push(result);return {score:0};},setupOnline:options=>{const show=()=>{onlinePanels.push(options);};document.getElementById('profilesOpen').onclick=show;return show;},preferredTextureTier:()=> 'standard',saveTextureTier:()=>true,configureTextures:()=>({deduplicate:()=>({testAdapter:true}),dispose:noop}),
 window,document,matchMedia:query=>({matches:query==='(pointer:coarse)'&&touch}),innerWidth:1280,innerHeight:720,devicePixelRatio:1,requestAnimationFrame:()=>1,cancelAnimationFrame:noop,location:{reload:noop,search:'?seed='+seed.toString(16)},fetch:async url=>({ok:true,json:async()=>JSON.parse(await readFile(new URL(url,root),'utf8'))}),console:{...console,error:(...args)=>errors.push(args.map(String).join(' ')),warn:(...args)=>warnings.push(args.map(String).join(' '))}};
 let source=await readFile(new URL('game.js',root),'utf8');source=source.replace(/^import .*;\n/gm,'').replaceAll('import.meta.url',JSON.stringify(new URL('game.js',root).href)).replace('\nloadGame();','');
 source+=`\nreturn {tickAssignment,fieldTask,emitNoise,startSignalTrial,updateSignalMission,damagePlayer,loadGame,loadOptionalHound,start,startExpanded,continueExpanded,chooseCampaign,resume,pause,showMap,stageChapterEnvironment,simulate,frame,showSettings,enemyBodyBounds,headPosition,fire,throwKnife,throwGrenade,updateGrenades,quickKnife,meleeStrike,updateEnemy,updateProjectiles,operateDoor,braceDoor,updateWaves,nextChapter,updateCombatReadout,updateHUD,hitEnemy,playAnimation,reload,spawnHidden,updateInteraction,supplyDrop,collect,useStored,chooseGun,updateWeapons,finish,
 get(){return {mode,expanded,practice,signalMission,audio,renderer,scene,weaponRoot,district,nav,spatialWorld,motor,player,camera,keys,input,enemies,bag,chapter,runPlan,projectiles,grenades,interactions,weapons,throwingKnives,grenadeCount,health,stamina,kills,simTime,characterFactory,zombieWardrobe,weatherSystem,openingMenu,pace,playerMotion,settings};},
 spawn:spawnEnemy,step(n=1){for(let i=0;i<n;i++)simulate(1/60);},
 fixture({position,hp,staminaValue,simSeconds,killsValue,clearEnemies=false}={}){if(simSeconds!==undefined)simTime=simSeconds;if(killsValue!==undefined)kills=killsValue;if(position){player.position.set(...position);camera.position.copy(player.position);camera.position.y+=player.eye;}if(hp!==undefined)health=hp;if(staminaValue!==undefined)stamina=staminaValue;if(clearEnemies){for(const e of enemies){scene.remove(e.root);disposeMixer(e.mixer);}enemies.length=0;}},
 aim(point){camera.lookAt(point);yaw=camera.rotation.y;pitch=camera.rotation.x;},jump,toggleCrouch,diagnostics:window.lastLightDiagnostics,stop:disposeGame};`;
 const api=Function(...Object.keys(imports),source)(...Object.values(imports));await api.loadGame();if(errors.length||api.get().mode!=='menu')throw new Error(errors.join('\n')||'Game did not reach menu');
 return {api,THREE,document,elements,listeners,errors,warnings,assetPaths,savedResults,checkpointStorage,onlinePanels,setHoundFailure:value=>{missingHound=value;}};
}
