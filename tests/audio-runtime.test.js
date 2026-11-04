import test from 'node:test';
import assert from 'node:assert/strict';
import {loadPreferences,savePreferences} from '../player-settings.js';
import {harness} from './runtime-harness.mjs';

function storage(){let value=null;return {getItem:()=>value,setItem:(_key,v)=>{value=v;}};}
function fakeAudio(){const events=[];const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}});const node=()=>({connect(){},disconnect(){},gain:param(),frequency:param(),pan:param(),start(){events.push('source');},stop(){}});class AudioContext{constructor(){this.state='suspended';this.sampleRate=44100;this.currentTime=0;this.destination={};}createGain(){return node();}createBuffer(){return{getChannelData:()=>new Float32Array(44100)};}createBufferSource(){return node();}createBiquadFilter(){return node();}createOscillator(){return node();}createStereoPanner(){return node();}resume(){events.push('resume');this.state='running';return Promise.resolve();}close(){this.state='closed';return Promise.resolve();}}return {AudioContext,events};}

test('new players hear sound by default and explicit mute stays muted',()=>{const s=storage();assert.equal(loadPreferences({storage:s}).sound,true);savePreferences({sound:false},s);assert.equal(loadPreferences({storage:s}).sound,false);});
test('start and a later user gesture unlock interrupted audio; effects honor mute',async()=>{const fake=fakeAudio(),h=await harness({AudioContext:fake.AudioContext}),a=h.api;a.start();assert.equal(fake.events.filter(e=>e==='resume').length,1);a.resume();for(const type of ['rifle','pistol','pump','zombie','hound-warning','foot'])a.get().audio.play(type);assert.ok(fake.events.filter(e=>e==='source').length>=6);a.get().audio.ctx.state='interrupted';h.listeners['document:pointerdown']();assert.equal(a.get().audio.ctx.state,'running');const count=fake.events.length;h.elements.get('sound').onclick();a.get().audio.play('rifle');assert.equal(fake.events.length,count);a.stop();});
