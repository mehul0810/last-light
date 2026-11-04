// Weapon progression specification. These entries are not playable assets yet;
// the current v1 inventory remains unchanged until models and controls are integrated.
export const STARTER_EQUIPMENT=Object.freeze(['pistol','melee']);
export const ARMORY_V2=Object.freeze([
 {id:'pistol',name:'Warden-6 revolver',type:'pistol',chapter:1,capacity:6,reserve:24,damage:43,automatic:false},
 {id:'service-pistol',name:'Service pistol',type:'pistol',chapter:2,capacity:12,reserve:24,damage:28,automatic:false},
 {id:'rifle',name:'Signal-30 carbine',type:'automatic',chapter:3,capacity:30,reserve:60,damage:29,automatic:true},
 {id:'pump',name:'Breacher shotgun',type:'shotgun',chapter:4,capacity:8,reserve:16,damage:15,pellets:8,automatic:false},
 {id:'smg',name:'Compact submachine gun',type:'automatic',chapter:6,capacity:24,reserve:48,damage:19,automatic:true},
 {id:'grenade',name:'Fragmentation grenade',type:'grenade',chapter:5,capacity:1,reserve:2,damage:100,automatic:false},
 {id:'melee',name:'Field knife',type:'melee',chapter:1,capacity:0,reserve:0,damage:68,automatic:false}
].map(Object.freeze));
export const discoveredByChapter=chapter=>ARMORY_V2.filter(item=>item.chapter<=chapter);
