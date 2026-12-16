import {CHAPTER_ENVIRONMENTS} from './chapter-environments.js';
import {CHAPTERS_V2} from './campaign-v2.js';
import {ROUTE_LAYOUTS} from './chapter-route-layouts.js';
import {EXPANDED_SPAWNS} from './expanded-map-blockouts.js';
// These original atmospheric palettes differentiate the nine expanded sectors;
// the three approved legacy environments keep their established lighting.
const ATMOSPHERES=Object.freeze({
 1:{fog:0x3b4a50,key:0xb0c6d0,sky:0xa3b6be,ground:0x41403b,stops:['#192a36','#40535e','#68767a','#85827a','#48585c','#293d42']},
 3:{fog:0x303e48,key:0xa5bccd,sky:0x93a8b5,ground:0x383b39,stops:['#151f2c','#344452','#59656c','#6f706d','#39494f','#202f37']},
 4:{fog:0x2d363a,near:19,far:78,key:0x9baeb0,keyPower:.8,sky:0x839a9d,skyPower:.78,ground:0x353632,stops:['#131b20','#27363b','#47585c','#596663','#344448','#1e2b30']},
 5:{fog:0x344c50,key:0xa3c4c4,sky:0x91b0b0,ground:0x38413d,stops:['#152b31','#345158','#5f7979','#8a9288','#496664','#293f40']},
 6:{fog:0x303d48,near:24,far:99,key:0xa8c1da,keyPower:1.32,sky:0x9ab6ce,skyPower:1.08,ground:0x41413d,stops:['#151f30','#344656','#626d73','#83817a','#45565b','#25343a']},
 7:{fog:0x594b45,key:0xd7ad91,sky:0xc0a497,ground:0x4c403a,stops:['#2b3036','#60554f','#9a7765','#bf8a69','#6a5a50','#3d3b39']},
 8:{fog:0x68777a,key:0xe1d1bb,sky:0xb8c9c9,ground:0x514d41,stops:['#344755','#72848a','#b1aaa0','#d2b4a1','#778780','#47595c']},
 9:{fog:0x536776,near:25,far:108,key:0xb8d0e4,keyPower:1.7,sky:0xadbdc9,skyPower:.95,ground:0x42515a,cloudSaturation:.20,stops:['#152336','#354c61','#637a8a','#82929a','#465d6c','#293e50']},
 10:{fog:0x766e64,key:0xf0c7a4,sky:0xc8c5bb,ground:0x595044,stops:['#3b4853','#7e8582','#bca99a','#e0b68f','#857f70','#515e5d']}
});
// Each location has its own world; these lighting presets supply only atmosphere.
export const V2_ENVIRONMENTS=Object.freeze(CHAPTERS_V2.map((chapter,index)=>{
 const existing=index===0?CHAPTER_ENVIRONMENTS[0]:index===2?CHAPTER_ENVIRONMENTS[1]:index===11?CHAPTER_ENVIRONMENTS[2]:null;
 const route=ROUTE_LAYOUTS[chapter.title.toLowerCase().replaceAll(' ','-')];
 const basis=existing||CHAPTER_ENVIRONMENTS[index>=8?2:1];
 // The Story adapters reuse the old world but place the two east-wall hints
 // outside the rail. Leave the preserved Classic environments untouched.
 const spawns=route?.spawns||(index===2||index===11
  ?Object.freeze(existing.spawns.map(p=>p.x===29&&p.z===15?Object.freeze({...p,x:30}):p))
  :existing?.spawns||EXPANDED_SPAWNS);
 return Object.freeze({...basis,...ATMOSPHERES[index],title:chapter.title,id:existing?.id||chapter.title.toLowerCase().replaceAll(' ','-'),label:chapter.title.toUpperCase(),arrival:index===0?Object.freeze({x:0,z:-32,yaw:0}):existing?.arrival||Object.freeze({x:0,z:-36,yaw:Math.PI}),description:route?.description,focus:route?.focus||existing?.focus||Object.freeze({x:0,z:20}),spawns});
}));
