// Deterministic collision-only comparison, not a 3D render or device playtest.
import * as T from '../vendor/three.module.js';
import {EXPANDED_SECTORS,createExpandedMapBlockout} from '../expanded-map-blockouts.js';
import {mkdir,writeFile} from 'node:fs/promises';
const destination=new URL('../design/verification/map-routes/',import.meta.url);
await mkdir(destination,{recursive:true});
const material=new T.MeshBasicMaterial(),panels=[],legend={};let index=0;
for(const sector of EXPANDED_SECTORS.filter(s=>s.topology)){
 const colliders=[],map=createExpandedMapBlockout(T,{sector,root:new T.Group(),materials:{concrete:material,floor:material},colliders});
 const scale=4.5,letter=String.fromCharCode(65+index);legend[letter]={id:sector.id,topology:sector.topology,colliders:colliders.length};
 const boxes=colliders.filter(c=>!c.door&&c.minY<1.8).map(c=>`<rect x="${40+(c.minX+33.5)*scale}" y="${55+(c.minZ+50.5)*scale}" width="${(c.maxX-c.minX)*scale}" height="${(c.maxZ-c.minZ)*scale}" fill="#30363a"/>`).join('');
 panels.push(`<g transform="translate(${index++*380},0)"><text x="40" y="28" font-family="Arial" font-size="18" fill="#111">${letter}</text><rect x="40" y="55" width="${67*scale}" height="${82*scale}" fill="#f3f1eb"/>${boxes}</g>`);map.dispose();
}
material.dispose();
await writeFile(new URL('blind-overhead.svg',destination),`<svg xmlns="http://www.w3.org/2000/svg" width="1140" height="450" viewBox="0 0 1140 450"><rect width="1140" height="450" fill="white"/>${panels.join('')}</svg>`);
await writeFile(new URL('legend.json',destination),JSON.stringify({type:'collision-only comparison; same scale and palette; roofs omitted; doors shown open',maps:legend},null,2)+'\n');
console.log('Generated name-free, same-scale overhead collision comparison.');
