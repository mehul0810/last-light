import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {harness} from './runtime-harness.mjs';
import {V2_CHECKPOINT_KEY} from '../campaign-v2-checkpoints.js';

const labels=h=>h.elements.get('dialogActions').children.map(button=>button.textContent);
const open=h=>h.elements.get('deploy').onclick();
const choose=(h,text)=>h.elements.get('dialogActions').children.find(b=>b.textContent===text).onclick();

test('only Story launches are exposed, including where the title and briefing link',async()=>{
 const h=await harness(),{api:a}=h;
 assert.equal(h.elements.get('deploy').textContent,'PLAY STORY');
 h.elements.get('profilesOpen').onclick();
 assert.equal(h.onlinePanels[0].playerPath,'/api/campaign-player');
 assert.equal(h.onlinePanels[0].totalChapters,12);
 h.elements.get('briefingOpen').onclick();
 assert.doesNotMatch(h.elements.get('dialogContent').innerHTML,/Classic Survival|trial|Choose your mode/i);
 choose(h,'BACK TO MAIN MENU');
 open(h);assert.deepEqual(labels(h),['START STORY CAMPAIGN','STORY RECORDS','BACK']);
 choose(h,'STORY RECORDS');assert.equal(h.onlinePanels[1].playerPath,'/api/campaign-player');
 choose(h,'START STORY CAMPAIGN');
 assert.equal(a.get().mode,'paused');assert.equal(a.get().chapter.chapters.length,12);
 choose(h,'START CHAPTER 1');
 assert.equal(a.get().mode,'playing');assert.equal(a.get().chapter.phase,'countdown');
 a.pause();assert.equal(a.get().mode,'paused');choose(h,'RESUME');assert.equal(a.get().mode,'playing');
 assert.deepEqual(h.errors,[]);a.stop();
});

test('a corrupt Story checkpoint is disclosed, not overwritten by the title flow',async()=>{
 const storage=new Map([[V2_CHECKPOINT_KEY,'{broken']]);
 const h=await harness({checkpointStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}});
 open(h);assert.deepEqual(labels(h),['START STORY CAMPAIGN','STORY RECORDS','BACK']);
 assert.match(h.elements.get('dialogContent').innerHTML,/Existing device data was left untouched/);
 choose(h,'BACK');assert.equal(storage.get(V2_CHECKPOINT_KEY),'{broken');
 assert.equal(h.api.get().mode,'menu');h.api.stop();
});

test('the published HTML entry names Story without creating a mode route',async()=>{
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.match(html,/<title>Last Light · Story Campaign<\/title>/);
 assert.match(html,/id="profilesOpen">STORY RECORDS<\/button>/);
 assert.doesNotMatch(html,/classic survival|signal nine trial/i);
});
