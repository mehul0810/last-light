// Actual production Canvas layer, offline only. Not a browser/DOM screenshot.
// Usage: node tools/render-opening-study.mjs /absolute/path/to/@napi-rs/canvas/index.js
import{mkdir,writeFile}from'node:fs/promises';import{pathToFileURL}from'node:url';
import{openingLayout,paintOpening,MENU_ASSETS}from'../opening-menu.js';
if(!process.argv[2])throw new Error('Supply an isolated native Canvas module. It is not a runtime dependency.');
const{createCanvas,loadImage,GlobalFonts}=await import(pathToFileURL(process.argv[2]));
GlobalFonts.registerFromPath('assets/fonts/Barlow-Regular.ttf','Barlow');
if(process.platform==='darwin')GlobalFonts.registerFromPath('/System/Library/Fonts/Supplemental/Georgia.ttf','Georgia');
const images=Object.fromEntries(await Promise.all(Object.entries(MENU_ASSETS).map(async([id,src])=>[id,await loadImage(src)])));
const sizes=[['reference',1672,941],['desktop',1280,720],['portrait',390,844],['narrow',320,568],['short-portrait',320,480],['landscape',844,390],['short-landscape',640,360]];
await mkdir('output/qa/opening-study',{recursive:true});
for(const[name,width,height]of sizes){const canvas=createCanvas(width,height);paintOpening(canvas.getContext('2d'),images,{ready:true,status:'BLACKWATER READY / 3 CHAPTERS · 15 WAVES',sound:false,version:'0.15.0-candidate.1',motion:true},openingLayout(width,height),3.2);await writeFile('output/qa/opening-study/'+name+'.png',canvas.toBuffer('image/png'));}
const errorCanvas=createCanvas(640,360);paintOpening(errorCanvas.getContext('2d'),images,{ready:false,status:'The district could not load. Use Retry Loading.',labels:{deploy:'UNABLE TO LOAD'},retry:true,motion:false,version:'0.15.0-candidate.1'},openingLayout(640,360));await writeFile('output/qa/opening-study/error.png',errorCanvas.toBuffer('image/png'));
const focused=createCanvas(1280,720);paintOpening(focused.getContext('2d'),images,{ready:true,motion:false,focus:'briefingOpen',status:'BLACKWATER READY / 3 CHAPTERS · 15 WAVES'},openingLayout(1280,720));await writeFile('output/qa/opening-study/focus.png',focused.toBuffer('image/png'));
const reference=await loadImage('output/reference/menu-approved/last-light-opening-scene.png'),comparison=createCanvas(3344,991),ctx=comparison.getContext('2d');ctx.fillStyle='#080f16';ctx.fillRect(0,0,3344,991);ctx.font='20px Barlow';ctx.fillStyle='#ddd';ctx.fillText('APPROVED CONCEPT',30,32);ctx.fillText('OFFLINE PRODUCTION CANVAS / NOT A BROWSER SCREENSHOT',1702,32);ctx.drawImage(reference,0,50,1672,941);const produced=await loadImage('output/qa/opening-study/reference.png');ctx.drawImage(produced,1672,50);await writeFile('output/qa/opening-study/comparison.png',comparison.toBuffer('image/png'));
console.log('Rendered seven production title layouts, error/retry, keyboard focus and a labeled reference comparison. No browser used.');
