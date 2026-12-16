import sharp from 'sharp';
// Original seamless enamel. Metal reads as paint at eye level; directional
// grime, fine scratches and chipped spots avoid reusing masonry on rolling stock.
const width=256,height=256,texels=Buffer.alloc(width*height*3);
let state=41251;
const unit=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
const grain=Array.from({length:width},()=>unit()),tau=Math.PI*2;
for(let y=0;y<height;y++)for(let x=0;x<width;x++){
 const u=x/width,v=y/height,noise=unit();
 const streak=Math.sin(tau*(13*u+Math.sin(tau*v)*.12))*.08+Math.sin(tau*37*u)*.028;
 const waterline=(Math.sin(tau*v-.58)+1)*.5,grime=waterline**8;
 const chip=noise>.994&&(grain[x]>.65||grime>.61);
 const base=219-38*grime+streak*130+(grain[x]-.5)*13+(noise-.5)*17-(chip?67:0);
 for(let c=0;c<3;c++)texels[(y*width+x)*3+c]=Math.max(0,Math.min(255,base-[0,2,6][c]));
}
await sharp(texels,{raw:{width,height,channels:3}}).webp({quality:78}).toFile('assets/environment/metal_plate/enamel.webp');
