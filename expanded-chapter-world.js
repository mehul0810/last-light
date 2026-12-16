// Playable Story campaign map adapter. Existing authored maps occupy chapters
// 1, 3 and 12; other sectors are created
// on demand and remain isolated until the player enters them.
import {EXPANDED_SECTORS,createExpandedMapBlockout} from './expanded-map-blockouts.js';
import {CHAPTERS_V2} from './campaign-v2.js';
import {V2_ENVIRONMENTS} from './campaign-v2-environments.js';
export function createExpandedChapterWorld(T,{root,colliders,materials,assets={},abandonedCar=null,existingMaps,onMapCreated=()=>{}}){
 if(!root||!Array.isArray(colliders)||!materials||!existingMaps?.lab||!existingMaps?.containment||!existingMaps?.dawn)throw new TypeError('Expanded maps require the three existing maps');
 const maps=new Map([[0,existingMaps.lab],[2,existingMaps.containment],[11,existingMaps.dawn]]),snapshots=new Map();let active=0;
 for(const map of maps.values())if(!map.group||!Array.isArray(map.colliders)||!Array.isArray(map.doors)||!Array.isArray(map.shelters))throw new TypeError('Invalid existing map');
 // Three normally updates all descendants, including hidden previous chapters.
 // Suspend only the root traversal. Direct world queries still update their chain.
 function suspendInactive(group){
   const update=group.updateMatrixWorld;
   if(!update)return;
   group.updateMatrixWorld=function(force){if(this.visible)update.call(this,force);};
 }
 for(const [index,map] of maps){suspendInactive(map.group);const flags=map.colliders.map(c=>index===0?!!c.disabled:false);snapshots.set(index,flags);map.group.visible=index===0;if(index!==0)for(const c of map.colliders)c.disabled=true;}
 function getOrCreate(index){let map=maps.get(index);if(map)return map;const sector=EXPANDED_SECTORS.find(s=>s.chapter===index+1);if(!sector)throw new RangeError('Invalid expanded chapter');const start=colliders.length;try{map=createExpandedMapBlockout(T,{sector,root,materials,assets,abandonedCar,colliders});onMapCreated(map,index);}catch(error){map?.dispose?.();colliders.splice(start);throw error;}suspendInactive(map.group);maps.set(index,map);snapshots.set(index,map.colliders.map(()=>false));return map;}
 function set(index){if(!Number.isInteger(index)||index<0||index>=CHAPTERS_V2.length)throw new RangeError('Invalid expanded chapter');if(index===active)return false;const next=getOrCreate(index),previous=maps.get(active);snapshots.set(active,previous.colliders.map(c=>!!c.disabled));for(const c of previous.colliders)c.disabled=true;previous.group.visible=false;active=index;next.colliders.forEach((c,i)=>{c.disabled=snapshots.get(index)[i];});next.group.visible=true;return true;}
 return {get index(){return active;},get current(){return V2_ENVIRONMENTS[active];},get map(){return maps.get(active);},get loadedCount(){return maps.size;},set,update(dt){maps.get(active).update?.(dt);},dispose(){for(const [index,map]of maps)if(index!==0&&index!==2&&index!==11)map.dispose?.();}};
}
