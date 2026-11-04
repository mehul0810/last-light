import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../vendor/three.module.js';
import {applyChapterLighting,CHAPTER_ENVIRONMENTS} from '../chapter-environments.js';import {V2_ENVIRONMENTS} from '../campaign-v2-environments.js';
test('changing a chapter invalidates the cached sky texture and updates its atmosphere',()=>{
 let fills=0,disposals=0;const context={createLinearGradient(){return {addColorStop(){}};},fillRect(){fills++;}};const texture=new T.Texture({width:16,height:8,getContext:()=>context});texture.addEventListener('dispose',()=>disposals++);const scene=new T.Scene();scene.fog=new T.Fog(0,1,100);scene.add(new T.DirectionalLight(),new T.HemisphereLight());
 applyChapterLighting(scene,texture,7,V2_ENVIRONMENTS);assert.equal(fills,1);assert.equal(disposals,1);assert.equal(texture.version,1);assert.equal(scene.fog.color.getHex(),V2_ENVIRONMENTS[7].fog);
 applyChapterLighting(scene,texture,8,V2_ENVIRONMENTS);assert.equal(fills,2);assert.equal(disposals,2);assert.equal(texture.version,2);assert.notEqual(V2_ENVIRONMENTS[7].fog,V2_ENVIRONMENTS[8].fog);assert.equal(V2_ENVIRONMENTS[0].fog,CHAPTER_ENVIRONMENTS[0].fog);assert.equal(V2_ENVIRONMENTS[2].fog,CHAPTER_ENVIRONMENTS[1].fog);assert.equal(V2_ENVIRONMENTS[11].fog,CHAPTER_ENVIRONMENTS[2].fog);
});
