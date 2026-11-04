// Isolated storage for the expanded campaign. The caller must validate the
// eventual equipment/survivor snapshot before this is connected to gameplay.
import {CAMPAIGN_ID,ROUNDS_V2,createExpandedCampaign} from './campaign-v2.js';
export const V2_CHECKPOINT_KEY='last-light-checkpoint:'+CAMPAIGN_ID;
const uint=v=>Number.isInteger(v)&&v>=0&&v<=0xffffffff;
function normalize(value,validateSurvivor){
 if(typeof validateSurvivor!=='function')throw new TypeError('A survivor-state validator is required');
 if(!value||value.campaign!==CAMPAIGN_ID||!uint(value.seed)||!Number.isInteger(value.completed)||value.completed<5||value.completed>=ROUNDS_V2.length||value.completed%5!==0)throw new Error('Invalid checkpoint boundary');
 const kills=ROUNDS_V2.slice(0,value.completed).reduce((sum,wave)=>sum+wave.total,0);
 if(value.kills!==kills||!Number.isFinite(value.seconds)||value.seconds<value.completed*3||value.seconds>604800||value.kills>value.seconds*2+4)throw new Error('Invalid checkpoint progress');
 let run=null;if(value.run!==null&&value.run!==undefined){const r=value.run,validId=id=>typeof id==='string'&&/^[A-Za-z0-9-]{1,100}$/.test(id);if(!r||!validId(r.deviceId)||!Number.isSafeInteger(r.startedAt)||r.startedAt<0||(r.siteRunId!==null&&!validId(r.siteRunId)))throw new Error('Invalid run identity');run={deviceId:r.deviceId,startedAt:r.startedAt,siteRunId:r.siteRunId};}
 const survivor=validateSurvivor(value.survivor);
 if(!survivor||typeof survivor!=='object'||Array.isArray(survivor))throw new Error('Invalid survivor state');
 return {campaign:CAMPAIGN_ID,seed:value.seed,completed:value.completed,kills,seconds:value.seconds,run,survivor};
}
export function createV2Checkpoints({storage,validateSurvivor}={}){
 if(typeof validateSurvivor!=='function')throw new TypeError('A survivor-state validator is required');
 try{storage??=globalThis.localStorage;}catch{}
 function read(){try{const raw=storage?.getItem(V2_CHECKPOINT_KEY);if(!raw)return {checkpoint:null};if(raw.length>32768)throw new Error('Checkpoint is too large');return {checkpoint:normalize(JSON.parse(raw),validateSurvivor)};}catch{return {checkpoint:null,error:'Checkpoint could not be read; existing device data was left untouched.'};}}
 function save(campaign,{kills,seconds,run=null,survivor}){try{if(!storage)throw new Error('Storage unavailable');if(campaign?.phase!=='chapter-clear'||campaign.round!==campaign.completed-1||campaign.rewarded!==campaign.completed||campaign.remaining!==0||campaign.rounds!==ROUNDS_V2)throw new Error('Not at a checkpoint');const clean=normalize({campaign:CAMPAIGN_ID,seed:campaign.seed,completed:campaign.completed,kills,seconds,run,survivor},validateSurvivor);const raw=JSON.stringify(clean);if(raw.length>32768)throw new Error('Checkpoint is too large');storage.setItem(V2_CHECKPOINT_KEY,raw);return {ok:true,checkpoint:clean};}catch{return {ok:false,error:'Checkpoint could not be saved; the existing checkpoint was left untouched.'};}}
 function restore({touch=false}={}){const result=read();if(!result.checkpoint)return result;const cp=result.checkpoint,campaign=createExpandedCampaign({seed:cp.seed,touch});campaign.round=cp.completed-1;campaign.completed=cp.completed;campaign.rewarded=cp.completed;campaign.phase='chapter-clear';return {...result,campaign};}
 return {read,save,restore};
}
