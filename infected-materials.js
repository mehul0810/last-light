// Original repeating surface swatches for the licensed skinned anatomy.
// Generated once at load; they add no downloads or per-frame work.
export function createInfectedPatterns(skinImage=null){
 const swatches=new Map();
 function swatch(kind){
  if(swatches.has(kind))return swatches.get(kind);
  if(kind==='skin'&&skinImage?.width){swatches.set(kind,skinImage);return skinImage;}
  const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');
  if(!ctx)return null;const pixels=ctx.createImageData(256,256);let seed=12891;
  const colors={denim:[51,70,84],workwear:[116,102,65],plaid:[104,78,65],plaidGreen:[78,89,80],hazmat:[157,137,79],skin:[139,132,113],tank:[57,62,58],pants:[68,71,65],armor:[62,68,62]};
  const base=colors[kind]||colors.tank;
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;const grain=((seed>>>24)/255-.5)*15;
   const broad=Math.sin(x*.049+Math.sin(y*.027)*2)*Math.sin(y*.041),wear=Math.sin(x*.19+y*.067)*Math.sin(y*.12-x*.051);
   const fibre=(x%3===0?-3:1)+(y%3===0?-2:1),fold=Math.sin(x*.073+Math.sin(y*.047))*5;
   let color=base.map(v=>v+grain+fibre+fold+broad*12);
   if(kind.startsWith('plaid')){const band=(x%64<18?.60:1)*(y%64<18?.62:1),line=(x%64===34||y%64===34)?28:0;color=color.map(v=>v*band+line);}
   if(kind==='denim'||kind==='workwear'){
     const seam=Math.min(x,255-x);
     const weave=kind==='denim'?((x+y*2)%5-2)*4:((x^y)&1)*7;
     const thread=seam===4&&y%8<5?49:seam<3?-20:0;
     const water=Math.max(0,Math.sin(x*.022+wear*.27)+Math.cos(y*.031+grain*.018)-.95);
     color=color.map((c,i)=>c+weave+thread-water*[17,29,34][i]);
   }
   if(kind==='skin'){const scar=Math.max(0,wear-.46)*35;color=[color[0]+scar,color[1]-scar*.7,color[2]-scar*.5];}
   else{const dirt=Math.max(0,broad+.4)*15,scuff=wear>.75?18:0;color=color.map(v=>v-dirt+scuff);}
   const i=(y*256+x)*4;for(let k=0;k<3;k++)pixels.data[i+k]=color[k];pixels.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  if(kind==='hazmat'||kind==='armor'){ctx.lineWidth=1;for(let i=0;i<24;i++){const x=i*73%256,y=i*137%256;ctx.strokeStyle=i%3?'rgba(35,34,27,.26)':'rgba(207,198,159,.24)';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+3+(i%7)*3,y+14+(i%4)*5);ctx.stroke();}}
  swatches.set(kind,canvas);return canvas;
 }
 return {pattern(ctx,kind){const canvas=swatch(kind);return canvas?ctx.createPattern(canvas,'repeat'):null;},clear(){swatches.clear();}};
}
