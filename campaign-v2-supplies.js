// Planned discoveries for the expanded campaign. Call only after the sector's
// collision has been activated. The active v1 run plan is intentionally unchanged.
import {ARMORY_V2} from './campaign-v2-armory.js';
const LOCATIONS=Object.freeze([[-5,5],[5,18],[-5,-30],[5,-30],[-5,-8],[5,-8],[-5,18],[5,5]].map(Object.freeze));
export function expandedChapterSupplies(chapter,{isFree=()=>true}={}){
 if(!Number.isInteger(chapter)||chapter<1||chapter>12||typeof isFree!=='function')throw new TypeError('Invalid chapter or collision check');
 const kinds=[];for(const item of ARMORY_V2)if(item.chapter===chapter&&!['pistol','melee','grenade'].includes(item.id))kinds.push(item.id);
 if(chapter>=5)kinds.push('grenade');kinds.push('ammo');if(chapter%2===0)kinds.push('knives');
 const available=LOCATIONS.filter(([x,z])=>isFree(x,z,.3));if(available.length<kinds.length)throw new Error('No reachable supply locations for this sector');
 return kinds.map((kind,i)=>({kind,x:available[i][0],z:available[i][1]}));
}
