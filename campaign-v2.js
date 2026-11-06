// The playable Story campaign is separate from the Classic v1 scoring season.
import {Campaign,ROUNDS as LEGACY_ROUNDS} from './chapter.js';

export const CAMPAIGN_ID='blackwater-campaign-v2';
export const ACTS=Object.freeze([
  {title:'Act I · The Breach',chapters:['Mercer Lab','Blackwater Streets','Containment']},
  {title:'Act II · Below the City',chapters:['Silent District','Underground','Floodline']},
  {title:'Act III · The Signal',chapters:['Dead Station','Ashfall','Outskirts']},
  {title:'Act IV · Last Light',chapters:['Signal Nine','Siege','Last Light']}
].map(a=>Object.freeze({...a,chapters:Object.freeze(a.chapters)})));
const stories=[
 'Escape the failing Mercer facility and reach the streets before the perimeter closes.',
 'Cross the abandoned blocks and follow emergency signals toward the containment line.',
 'Break through the failed quarantine and find a route deeper into Blackwater.',
 'Move through the silent residential district toward an access tunnel.',
 'Descend beneath the city and reach the old service passages.',
 'Cross the flooded works before the rising water cuts off the route.',
 'Search the dead station for a way to restore the emergency signal.',
 'Survive the ash-covered industrial quarter and carry the signal equipment out.',
 'Reach the outskirts and find the remaining approach to the transmitter.',
 'Restore exposed relays A, B and C in waves 1–3: face each panel, tap E and stay close for 2.4 seconds. Wave five brings the Signal Warden: use a powered relay within 6.5 m to interrupt its windup or charge, then attack during recovery.',
 'Hold the transmitter against the infected drawn by the broadcast.',
 'Reach the last crossing and hold until the response arrives.'
];
export const CHAPTERS_V2=Object.freeze(ACTS.flatMap((act,actIndex)=>act.chapters.map((title,index)=>Object.freeze({title,actIndex,chapterInAct:index,story:stories[actIndex*3+index],boss:'WARDENS'}))));

function lateComposition(chapter,wave){
 const tier=chapter-2;
 const composition={drifter:Math.min(20,10+tier),runner:Math.min(14,6+Math.floor(tier/2))};
 if(wave>0)composition.stalker=Math.min(7,3+Math.floor(tier/3));
 if(wave>=1)composition.brute=Math.min(10,5+Math.floor(tier/2));
 if(wave===2||wave===3)composition.animal=2*(chapter+1+(wave===3?1:0));
 if(wave===4)composition.boss=chapter+1;
 return composition;
}
export const ROUNDS_V2=Object.freeze(CHAPTERS_V2.flatMap((chapter,chapterIndex)=>Array.from({length:5},(_,waveIndex)=>{
 const legacy=chapterIndex<3?LEGACY_ROUNDS[chapterIndex*5+waveIndex]:null;
 const composition=Object.freeze(legacy?{...legacy.composition}:lateComposition(chapterIndex,waveIndex));
 return Object.freeze({title:legacy?.title||['Approach','Contact','Hunting pack','Breach line','Wardens'][waveIndex],chapterIndex,waveIndex,bossName:chapter.boss,composition,total:Object.values(composition).reduce((a,b)=>a+b,0),interval:legacy?.interval??Math.max(.55,.8-(chapterIndex-3)*.025),cap:legacy?.cap??18,touchCap:legacy?.touchCap??14,health:legacy?.health??Math.min(1.6,1.26+(chapterIndex-3)*.04),speed:legacy?.speed??Math.min(1.3,1.16+(chapterIndex-3)*.018)});
})));
export const TOTAL_KILLS_V2=ROUNDS_V2.reduce((sum,wave)=>sum+wave.total,0);

export const createExpandedCampaign=options=>new Campaign({...options,rounds:ROUNDS_V2,chapters:CHAPTERS_V2});
