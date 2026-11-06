export const KNIFE_CAPACITY=10;
export const ITEMS=Object.freeze({
 pistol:{name:'Warden six-shot revolver',weight:2,slot:'secondary',weapon:0},
 'service-pistol':{name:'Service pistol',weight:2,slot:'secondary',weapon:4},
 smg:{name:'Compact SMG',weight:4,slot:'primary',weapon:5},
 grenade:{name:'Fragmentation grenade',weight:1},
 pump:{name:'Breacher drum shotgun',weight:5,slot:'primary',weapon:1},
 rifle:{name:'Signal-30 carbine',weight:5,slot:'primary',weapon:2},
 melee:{name:'Field knife',weight:2,slot:'tertiary',weapon:3},
 ammo:{name:'Mixed ammunition',weight:2},
 knives:{name:'Throwing knife',weight:1}
});
export class Backpack {
 constructor(capacity=12,{starterLoadout=true}={}){this.capacity=capacity;this.items=[];this.equipped={primary:starterLoadout?'rifle':null,secondary:'pistol',tertiary:'melee'};this.sequence=0;if(starterLoadout){this.take('pump');this.take('ammo');}}
 get weight(){return this.items.reduce((n,i)=>n+ITEMS[i.kind].weight,0);}
 hasWeapon(kind){return Object.values(this.equipped).includes(kind)||this.items.some(i=>i.kind===kind);}
 equipDiscovery(kind){const def=ITEMS[kind];if(!def?.slot||this.hasWeapon(kind))return {ok:false,reason:'Weapon already carried'};const old=this.equipped[def.slot];if(this.weight+(old?ITEMS[old].weight:0)>this.capacity)return {ok:false,reason:'Pack full. Open Tab / PACK and drop a stored weapon to make room.'};if(old)this.items.push({id:++this.sequence,kind:old});this.equipped[def.slot]=kind;return {ok:true,old,kind,slot:def.slot};}
 equipPickup(kind){const def=ITEMS[kind];if(!def?.slot||this.equipped[def.slot]||this.hasWeapon(kind))return {ok:false,reason:'Equipment slot unavailable'};this.equipped[def.slot]=kind;return {ok:true,kind,slot:def.slot};}
 take(kind){const def=ITEMS[kind];if(!def)return {ok:false,reason:'Unknown item'};if(def.slot&&this.hasWeapon(kind))return {ok:false,reason:'You already carry this weapon'};if(this.weight+def.weight>this.capacity)return {ok:false,reason:'Backpack full. Use or drop an item first.'};const item={id:++this.sequence,kind};this.items.push(item);return {ok:true,item};}
 equip(id){const index=this.items.findIndex(i=>i.id===id),item=this.items[index],def=ITEMS[item?.kind];if(!def?.slot)return {ok:false,reason:'This item cannot be equipped'};const old=this.equipped[def.slot];if(this.weight-def.weight+(old?ITEMS[old].weight:0)>this.capacity)return {ok:false,reason:'No room to store the equipped weapon'};this.items.splice(index,1);if(old)this.items.push({id:++this.sequence,kind:old});this.equipped[def.slot]=item.kind;return {ok:true,slot:def.slot,kind:item.kind};}
 stow(slot){if(slot==='tertiary')return {ok:false,reason:'The field knife stays on your belt'};if(!Object.hasOwn(this.equipped,slot))return {ok:false};const kind=this.equipped[slot];if(!kind)return {ok:false,reason:'Slot empty'};if(this.weight+ITEMS[kind].weight>this.capacity)return {ok:false,reason:'Backpack full'};this.items.push({id:++this.sequence,kind});this.equipped[slot]=null;return {ok:true,kind};}
 drop(id){const index=this.items.findIndex(i=>i.id===id);if(index<0)return {ok:false};return {ok:true,kind:this.items.splice(index,1)[0].kind};}
 dropEquipped(slot){if(slot==='tertiary')return {ok:false,reason:'The field knife stays on your belt'};if(!Object.hasOwn(this.equipped,slot)||!this.equipped[slot])return {ok:false};const kind=this.equipped[slot];this.equipped[slot]=null;return {ok:true,kind};}
 consume(id){const item=this.items.find(i=>i.id===id);if(!item||ITEMS[item.kind].slot)return {ok:false,reason:'Equip weapons instead'};return this.drop(id);}
 snapshot(){return {capacity:this.capacity,weight:this.weight,items:this.items.map(i=>({...i})),equipped:{...this.equipped}};}
}
