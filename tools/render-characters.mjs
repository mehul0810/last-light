// CPU geometry inspection, not a browser screenshot or WebGL performance test.
import * as T from '../vendor/three.module.js';
import {createCharacterFactory} from '../characters.js';
import {mkdir,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
const factory=createCharacterFactory(T),rigs=[factory.human(0),factory.human(1),factory.human(2),factory.human(3),factory.dog(4)];
const camera=new T.PerspectiveCamera(32,2.3,.1,100);camera.position.set(0,2.5,10);camera.lookAt(0,1,0);camera.updateMatrixWorld();
async function render(time,filename){
const triangles=[];for(let j=0;j<rigs.length;j++){const rig=rigs[j];rig.root.position.set((j-2)*1.6,0,0);rig.root.rotation.y=-.3;factory.animate(rig,{time,speed:j===0?0:j===3?0:3.1,state:j===3?'hide':'flee',angle:-.3,dt:1});rig.root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,pos=g.attributes.position,idx=g.index;for(let i=0;i<(idx?.count||pos.count);i+=3){const vertices=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(pos,idx?idx.getX(i+k):i+k).applyMatrix4(o.matrixWorld));const normal=new T.Vector3().subVectors(vertices[1],vertices[0]).cross(new T.Vector3().subVectors(vertices[2],vertices[0])).normalize();if(normal.dot(new T.Vector3().subVectors(camera.position,vertices[0]))<0)continue;const depth=vertices.reduce((s,p)=>s+p.distanceTo(camera.position),0)/3;const shade=.48+.52*Math.max(0,normal.dot(new T.Vector3(-.5,1,1).normalize()));const color=o.userData.tint.clone().multiplyScalar(shade);triangles.push({depth,color:'#'+color.getHexString(),points:vertices.map(p=>{p.project(camera);return `${((p.x*.5+.5)*1380).toFixed(1)},${((-p.y*.5+.5)*600).toFixed(1)}`;}).join(' ')});}});}
triangles.sort((a,b)=>b.depth-a.depth);const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1380" height="600"><rect width="1380" height="600" fill="#23323a"/><text x="35" y="40" fill="#e4dec7" font-family="sans-serif" font-size="20">LAST LIGHT · Character geometry / pose inspection · v0.10.0</text><text x="35" y="70" fill="#aeb8bc" font-family="sans-serif" font-size="14">Original articulated civilians and dogs — CPU projection, not in-game rendering</text>${triangles.map(t=>`<polygon points="${t.points}" fill="${t.color}" stroke="${t.color}" stroke-width=".3"/>`).join('')}</svg>`;
await mkdir('output/qa',{recursive:true});if(time===1.2)await writeFile('output/qa/characters.svg',svg);await sharp(Buffer.from(svg)).png().toFile(filename);}
await render(1.2,'output/qa/characters.png');
if(process.argv.includes('--motion')){await mkdir('output/qa/motion',{recursive:true});for(let i=0;i<36;i++)await render(i/12,`output/qa/motion/${String(i).padStart(3,'0')}.png`);}
console.log('Character geometry inspection generated.');
