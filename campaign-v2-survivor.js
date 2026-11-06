// Canonical checkpoint payload for expanded-campaign survivor state. No score
// is stored here; cumulative kills and elapsed play time are validated separately.
import {ARMORY_V2} from './campaign-v2-armory.js';
import {ITEMS,KNIFE_CAPACITY} from './inventory.js';
const weapons=new Map(ARMORY_V2.filter(w=>!['grenade','melee'].includes(w.type)).map(w=>[w.id,w]));
const integer=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
const finite=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
export function validateV2Survivor(s){
 if(!s||!finite(s.health,1,200)||!finite(s.maxHealth,1,200)||s.health>s.maxHealth||!finite(s.stamina,0,200)||!integer(s.level,1,200)||!integer(s.xp,0,100000)||!integer(s.skillPoints,0,200)||!finite(s.damageBonus,1,31)||!finite(s.staminaBonus,.00000000000000000001,1)||!finite(s.noiseBonus,.1,1)||!integer(s.throwingKnives,0,KNIFE_CAPACITY)||!integer(s.grenades,0,6))throw new Error('Invalid survivor');
 if(!s.equipped||s.equipped.tertiary!=='melee'||!Array.isArray(s.carried)||s.carried.length>6||!Array.isArray(s.weapons)||s.weapons.length>weapons.size)throw new Error('Invalid equipment');
 const selected=[s.equipped.primary,s.equipped.secondary].filter(x=>x!==null),all=[...selected,...s.carried];
 if(s.carried.reduce((sum,id)=>sum+(ITEMS[id]?.weight??100),0)>12||s.skillPoints>s.level-1||s.xp>=60+s.level*20||all.some(id=>typeof id!=='string'||!weapons.has(id))||new Set(all).size!==all.length)throw new Error('Invalid equipment');
 if(s.equipped.primary!==null&&!['automatic','shotgun'].includes(weapons.get(s.equipped.primary)?.type))throw new Error('Invalid primary');
 if(s.equipped.secondary!==null&&weapons.get(s.equipped.secondary)?.type!=='pistol')throw new Error('Invalid secondary');
 const states=new Map();for(const w of s.weapons){const def=weapons.get(w?.id);if(!def||states.has(w.id)||!integer(w.ammo,0,def.capacity)||!integer(w.reserve,0,10000))throw new Error('Invalid ammunition');states.set(w.id,{id:w.id,ammo:w.ammo,reserve:w.reserve});}
 if(all.some(id=>!states.has(id)))throw new Error('Missing ammunition state');
 return {health:s.health,maxHealth:s.maxHealth,stamina:s.stamina,level:s.level,xp:s.xp,skillPoints:s.skillPoints,damageBonus:s.damageBonus,staminaBonus:s.staminaBonus,noiseBonus:s.noiseBonus,throwingKnives:s.throwingKnives,grenades:s.grenades,equipped:{primary:s.equipped.primary,secondary:s.equipped.secondary,tertiary:'melee'},carried:[...s.carried],weapons:[...states.values()]};
}
