// Encoding/resizing only. Original generated PNGs remain in output/imagegen/menu.
// No model/API call, artwork retouching or runtime dependency installation.
import sharp from 'sharp';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const source=process.argv[2]||'output/imagegen/menu';
await mkdir('assets/menu',{recursive:true});
const entries=[];
for(const[name,width,quality]of[['city',1672,86],['infected',512,88],['title',780,92],['plates',1086,88]]){
 const input=await readFile(join(source,name+'.png'));
 const output=await sharp(input).resize({width,withoutEnlargement:true}).webp({quality,alphaQuality:100}).toBuffer();
 const meta=await sharp(output).metadata();
 await writeFile('assets/menu/'+name+'.webp',output);
 entries.push({file:name+'.webp',width:meta.width,height:meta.height,alpha:!!meta.hasAlpha,bytes:output.length,sha256:createHash('sha256').update(output).digest('hex'),sourcePngSha256:createHash('sha256').update(input).digest('hex')});
}
await writeFile('assets/menu/manifest.json',JSON.stringify({artwork:'Original generated menu layers; native UI remains interactive',entries},null,2)+'\n');
console.log(entries.map(e=>e.file+': '+e.width+'×'+e.height+' / '+e.bytes+' bytes').join('\n'));
