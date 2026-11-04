const KEY='last-light-preferences-v1';
const boolean=(v,f)=>typeof v==='boolean'?v:f;
const number=(v,min,max,f)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):f;
export function loadPreferences({touch=false,reducedMotion=false,storage}={}){let value={};try{storage??=globalThis.localStorage;value=JSON.parse(storage?.getItem(KEY)||'{}')||{};}catch{}return{sensitivity:number(value.sensitivity,.4,2,1),invert:boolean(value.invert,false),bob:boolean(value.bob,!reducedMotion),brightness:number(value.brightness,.75,1.5,1.1),quality:['low','medium','high'].includes(value.quality)?value.quality:touch?'low':'medium',sound:boolean(value.sound,true),windowedControls:boolean(value.windowedControls,false)};}
export function savePreferences(settings,storage){try{storage??=globalThis.localStorage;if(!storage)return false;const clean=loadPreferences({storage:{getItem:()=>JSON.stringify(settings)}});storage.setItem(KEY,JSON.stringify(clean));return true;}catch{return false;}}
