import {CHAPTER_ENVIRONMENTS} from './chapter-environments.js';
import {CHAPTERS_V2} from './campaign-v2.js';
import {EXPANDED_SPAWNS} from './expanded-map-blockouts.js';
// Each location has its own world; these lighting presets supply only atmosphere.
export const V2_ENVIRONMENTS=Object.freeze(CHAPTERS_V2.map((chapter,index)=>{
 const existing=index===0?CHAPTER_ENVIRONMENTS[0]:index===2?CHAPTER_ENVIRONMENTS[1]:index===11?CHAPTER_ENVIRONMENTS[2]:null;
 const basis=existing||CHAPTER_ENVIRONMENTS[index>=8?2:1];
 return Object.freeze({...basis,title:chapter.title,id:existing?.id||chapter.title.toLowerCase().replaceAll(' ','-'),label:chapter.title.toUpperCase(),arrival:index===0?Object.freeze({x:0,z:-32,yaw:0}):existing?.arrival||Object.freeze({x:0,z:-36,yaw:Math.PI}),focus:existing?.focus||Object.freeze({x:0,z:20}),spawns:existing?.spawns||EXPANDED_SPAWNS});
}));
