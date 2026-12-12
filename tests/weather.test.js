import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {weatherAt,createRainCover,createDynamicWeather,WEATHER_BUDGET} from '../weather.js';
import {CHAPTER_ENVIRONMENTS} from '../chapter-environments.js';
import {V2_ENVIRONMENTS} from '../campaign-v2-environments.js';
import {loadPreferences,savePreferences} from '../player-settings.js';
import {createWeatherAudio} from '../weather-audio.js';
import {harness} from './runtime-harness.mjs';
const bounds={minX:-34,maxX:34,minZ:-51,maxZ:32};

test('weather fronts vary smoothly, repeat deterministically and keep Underground dry',()=>{
 assert.deepEqual(weatherAt(87,'breach',42),weatherAt(87,'breach',42));
 assert.ok(weatherAt(70).rain>.9);assert.ok(weatherAt(178).rain<.05);
 for(const p of V2_ENVIRONMENTS)for(let t=0;t<420;t+=.25){const s=weatherAt(t,p.id,42),next=weatherAt(t+.25,p.id,42);assert.ok(s.rain>=0&&s.rain<=1);assert.ok(s.wind>=0&&s.wind<=1);assert.ok(Math.abs(s.rain-next.rain)<.015);if(p.id==='underground')assert.equal(s.rain+s.wind+s.flash,0);}
 for(const t of [0,120,3600,36000]){const a=weatherAt(t,'breach',42),b=weatherAt(t+.02,'breach',42);assert.ok(Math.hypot(b.driftX-a.driftX,b.driftZ-a.driftZ)<.06,'rain drift stays bounded in long sessions');}
 const start=weatherAt(0).thunderAt-2.4;
 assert.ok(weatherAt(start+.425).flash>.99);assert.equal(weatherAt(start+1).flash,0);
 assert.ok(Math.abs(weatherAt(start+1).thunderAt-weatherAt(start+1).time-1.4)<1e-8);
});

test('roof mask covers real shelters and solid roofs, ignoring disabled-map and door colliders',()=>{
 const roof={minX:-4,maxX:4,minZ:-4,maxZ:4,maxY:4},off={minX:8,maxX:12,minZ:8,maxZ:12,maxY:6,disabled:true};
 const cover=createRainCover(bounds,[roof,off,{minX:20,maxX:21,minZ:0,maxZ:1,maxY:3,door:true}],[{minX:14,maxX:19,minZ:2,maxZ:8}]);
 assert.equal(cover.heightAt(0,0),4);assert.equal(cover.heightAt(10,10),0);assert.ok(Math.abs(cover.heightAt(16,5)-3.2)<1e-6);assert.equal(cover.heightAt(20.5,.5),0);assert.equal(cover.heightAt(99,0),0);assert.ok(cover.cells<11000);
});

test('weather renderer respects particle budgets, shelter roofs, flash control and exact lighting restore',()=>{
 const scene=new T.Scene();scene.fog=new T.Fog(0x555555,26,110);scene.environmentIntensity=.72;scene.add(new T.DirectionalLight(),new T.HemisphereLight());
 const camera=new T.PerspectiveCamera();camera.position.set(0,1.68,0);const weather=createDynamicWeather(T,scene),profile=CHAPTER_ENVIRONMENTS[0];
 weather.setChapter(profile,{bounds,colliders:[],shelters:[]});const first=scene.getObjectByName('Wind-driven rain').geometry.attributes.position.array;
 for(const quality of ['low','medium','high']){const s=weather.update(70,camera,{quality});assert.ok(s.particles>0&&s.particles<=WEATHER_BUDGET[quality]);assert.equal(scene.getObjectByName('Wind-driven rain').geometry.attributes.position.array,first);assert.ok(first.every(Number.isFinite));if(quality==='low')assert.equal(s.splashes,0);}
 const points=()=>{const n=weather.state.particles,a=scene.getObjectByName('Wind-driven rain').geometry.attributes.position.array;return new Set(Array.from({length:n},(_,i)=>[a[i*6],a[i*6+1],a[i*6+2]].map(x=>x.toFixed(4)).join(',')));};
 weather.update(70,camera);const before=points();assert.equal(scene.environmentRotation.y,scene.backgroundRotation.y);assert.notEqual(scene.environmentRotation.y,0);camera.position.x+=.5;weather.update(70,camera);const after=points();assert.ok([...before].filter(p=>after.has(p)).length>before.size*.9,'rain is world anchored while the camera moves');camera.position.x=0;
 const strike=weatherAt(0).thunderAt-2.4;assert.ok(weather.update(strike+.425,camera).flash>.99);assert.equal(weather.update(strike+.425,camera,{lightning:false}).flash,0);
 const shelter={minX:-4,maxX:4,minZ:-4,maxZ:4};weather.setChapter(profile,{bounds,colliders:[],shelters:[shelter]});const s=weather.update(70,camera);assert.equal(s.sheltered,true);assert.equal(s.flash,0);
 const positions=scene.getObjectByName('Wind-driven rain').geometry.attributes.position.array;
 for(let i=0;i<s.particles*6;i+=6)if(Math.abs(positions[i])<4&&Math.abs(positions[i+2])<4)assert.ok(positions[i+1]>3.2);
 const off=weather.update(70,camera,{weather:false});assert.equal(off.particles+off.splashes+off.rain+off.wind+off.flash,0);assert.equal(scene.fog.far,profile.far);assert.equal(scene.environmentIntensity,.72);assert.equal(scene.environmentRotation.y,0);assert.equal(scene.children.find(o=>o.isDirectionalLight).intensity,profile.keyPower);
 weather.dispose();weather.dispose();assert.equal(scene.getObjectByName('Dynamic weather'),undefined);
});

test('thunder fires once after the cloud flash and never catches up skipped time',()=>{
 const scene=new T.Scene();scene.fog=new T.Fog(0,26,110);const w=createDynamicWeather(T,scene),cam=new T.PerspectiveCamera();cam.position.y=1.7;
 w.setChapter(CHAPTER_ENVIRONMENTS[0],{bounds,colliders:[],shelters:[]});const at=weatherAt(0).thunderAt;
 w.update(at-.1,cam);assert.equal(w.update(at+.01,cam).thunder,true);assert.equal(w.update(at+.01,cam).thunder,false);assert.equal(w.update(at+210,cam).thunder,false);w.dispose();
});

test('lightning defaults off for reduced motion; weather and flash choices survive reload',()=>{
 let data=null;const storage={getItem:()=>data,setItem:(_,v)=>data=v};assert.equal(loadPreferences({storage,reducedMotion:true}).lightning,false);assert.equal(loadPreferences({storage}).weather,true);
 savePreferences({weather:false,lightning:false},storage);const saved=loadPreferences({storage});assert.equal(saved.weather,false);assert.equal(saved.lightning,false);
});

test('actual game freezes weather on pause, handles all sectors and preserves campaign state when toggled',async()=>{
 const h=await harness(),a=h.api;a.startExpanded();a.resume();a.step(12);a.frame(performance.now());let g=a.get();assert.ok(g.weatherSystem.state.rain>0);const seconds=g.weatherSystem.state.time;
 a.pause();a.frame(performance.now()+1000);assert.equal(g.weatherSystem.state.time,seconds);a.showSettings();const before=JSON.stringify(a.get().chapter.snapshot());h.elements.get('weatherEffects').onchange({target:{checked:false}});assert.equal(a.get().weatherSystem.state.particles,0);assert.equal(JSON.stringify(a.get().chapter.snapshot()),before);a.resume();
 for(let i=0;i<12;i++){assert.equal(a.stageChapterEnvironment(i,true),true);g=a.get();g.settings.weather=true;const s=g.weatherSystem.update(70,g.camera,g.settings);if(i===4)assert.equal(s.rain+s.wind+s.particles,0);else assert.ok(s.rain>0);const room=g.district.shelters[0];g.camera.position.set((room.minX+room.maxX)/2,1.7,(room.minZ+room.maxZ)/2);assert.equal(g.weatherSystem.update(70,g.camera,g.settings).sheltered,true);}
 assert.deepEqual(h.errors,[]);a.stop();assert.equal(g.scene.getObjectByName('Dynamic weather'),undefined);
});

test('weather audio has two bounded loops, one thunder source, immediate mute and complete disposal',()=>{
 const nodes=[];const param=()=>({value:0,setValueAtTime(v){this.value=v;},setTargetAtTime(v){this.value=v;},cancelScheduledValues(){},exponentialRampToValueAtTime(v){this.value=v;}});
 const node=()=>{const n={gain:param(),frequency:param(),connect(){},disconnect(){this.disconnected=true;},start(){this.started=true;},stop(){this.stopped=true;}};nodes.push(n);return n;};
 const c={currentTime:0,sampleRate:1000,createGain:node,createBufferSource:node,createBiquadFilter:node,createBuffer:(_,len)=>({getChannelData:()=>new Float32Array(len)})};const sound=createWeatherAudio(c,{});
 assert.equal(nodes.filter(n=>n.started).length,2);sound.update({rain:1,wind:.7,sheltered:false},true);const outdoor=nodes[3].gain.value;sound.thunder();sound.thunder();assert.equal(nodes.filter(n=>n.started).length,3);sound.update({rain:1,wind:.7,sheltered:true},true);assert.ok(nodes[3].gain.value<outdoor);sound.update({},false);assert.equal(nodes[0].gain.value,0);sound.thunder();assert.equal(nodes.filter(n=>n.started).length,3);sound.dispose();sound.dispose();assert.ok(nodes.every(n=>n.disconnected));assert.ok(nodes.filter(n=>n.started).every(n=>n.stopped));
});
