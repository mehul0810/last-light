import {ROUTE_LAYOUTS} from './chapter-route-layouts.js';
import {CHAPTERS_V2} from './campaign-v2.js';
// Story discoveries are placed after the sector collision has been activated.
// Classic Survival keeps its separate run plan.
import {ARMORY_V2} from './campaign-v2-armory.js';
const LOCATIONS=Object.freeze([[-3,-34],[3,-34],[-5,5],[5,18],[-5,-30],[5,-30],[-5,-8],[5,-8],[-5,18],[5,5]].map(Object.freeze));
export function expandedChapterSupplies(chapter,{isFree=()=>true,hasWeapon=null}={}){
 if(!Number.isInteger(chapter)||chapter<1||chapter>12||typeof isFree!=='function'||(hasWeapon!==null&&typeof hasWeapon!=='function'))throw new TypeError('Invalid chapter or collision check');
 const kinds=[];for(const item of ARMORY_V2)if(item.chapter===chapter&&!['pistol','melee','grenade'].includes(item.id))kinds.push(item.id);
 if(chapter>=5)kinds.push('grenade');kinds.push('ammo');if(chapter%2===0)kinds.push('knives');
 const sector=CHAPTERS_V2[chapter-1].title.toLowerCase().replaceAll(' ','-');
 const locations=ROUTE_LAYOUTS[sector]?.supplies??LOCATIONS;
 const available=locations.filter(([x,z])=>isFree(x,z,.3));if(available.length<kinds.length)throw new Error('No reachable supply locations for this sector');
 // Give a missed discovery another chance later without replacing core supplies
 // or granting it automatically. Only one extra weapon appears per sector.
 if(chapter>=2&&hasWeapon&&available.length>kinds.length){const missed=[...ARMORY_V2].sort((a,b)=>a.chapter-b.chapter).find(item=>item.chapter>=1&&item.chapter<chapter&&item.id!=='pistol'&&['pistol','automatic','shotgun'].includes(item.type)&&!hasWeapon(item.id));if(missed)kinds.push(missed.id);}
 return kinds.map((kind,i)=>({kind,x:available[i][0],z:available[i][1],unlockWave:chapter===1?(ARMORY_V2.find(w=>w.id===kind)?.unlockWave||0):0}));
}
