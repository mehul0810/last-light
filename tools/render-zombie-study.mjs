// Internal CPU projection of real licensed skin geometry + original bone-bound garments.
// It is not a browser screenshot, gameplay recording or GPU performance measurement.
import {harness} from '../tests/runtime-harness.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import sharp from 'sharp';
import {animateZombiePresentation} from '../zombie-presentation.js';
const {api:a,THREE:T}=await harness();a.start();a.resume();a.fixture({clearEnemies:true});
const skin=await sharp('assets/textures/high/9988caf7bb29fd811292d44f274558059dffc54781ea5f61823ce25108521073.png').resize(256,256).raw().toBuffer({resolveWithObject:true});
const actors=['drifter','runner','boss'].map((type,i)=>{const e=a.spawn({x:(i-1)*1.9,z:-38},type);e.root.rotation.y=-.15;e.phase=i*1.71;a.playAnimation(e,type==='runner'?'run':i===2?'attack1_l':'walk',i!==2,.01,i===2?e.profile.windup+.5:null);return e;});
const camera=new T.PerspectiveCamera(32,2.3,.1,100);camera.position.set(0,2.3,-29);camera.lookAt(0,1,-38);camera.updateMatrixWorld();
const sun=new T.Vector3(-.5,1,1).normalize();
async function render(time,path){const triangles=[];
 function geometry(g,matrix,tint,mesh=null){const positions=g.attributes.position,uv=g.attributes.uv,indices=g.index,points=[];for(let i=0;i<positions.count;i++){const p=mesh?.isSkinnedMesh?mesh.getVertexPosition(i,new T.Vector3()):new T.Vector3().fromBufferAttribute(positions,i);points.push(p.applyMatrix4(matrix));}
  for(let i=0;i<(indices?.count||positions.count);i+=3){const ids=[0,1,2].map(k=>indices?indices.getX(i+k):i+k),v=ids.map(i=>points[i]),normal=v[1].clone().sub(v[0]).cross(v[2].clone().sub(v[0])).normalize();if(normal.dot(camera.position.clone().sub(v[0]))<=0)continue;const color=new T.Color(tint);
   if(mesh?.isSkinnedMesh&&uv){const u=ids.reduce((s,i)=>s+uv.getX(i),0)/3,vv=ids.reduce((s,i)=>s+uv.getY(i),0)/3,x=Math.min(255,Math.max(0,Math.round(u*255))),y=Math.min(255,Math.max(0,Math.round(vv*255))),n=(y*256+x)*skin.info.channels;color.multiply(new T.Color(skin.data[n]/255,skin.data[n+1]/255,skin.data[n+2]/255));}
   color.multiplyScalar(.48+.52*Math.max(0,normal.dot(sun)));triangles.push({depth:v.reduce((s,p)=>s+p.distanceTo(camera.position),0)/3,color:'#'+color.getHexString(),points:v.map(p=>{const q=p.clone().project(camera);return `${((q.x*.5+.5)*1380).toFixed(1)},${((-q.y*.5+.5)*600).toFixed(1)}`;}).join(' ')});
  }
 }
 for(const e of actors){e.mixer.setTime(time);e.motionSpeed=e.speed;e.travelled=time*e.speed;animateZombiePresentation(e,0);e.root.updateMatrixWorld(true);e.visual.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.update();geometry(o.geometry,o.matrixWorld,o.material.color,o);}});for(const part of e.wardrobeParts)geometry(a.get().zombieWardrobe.geometry[part.kind],part.anchor.matrixWorld,part.tint);}
 triangles.sort((a,b)=>b.depth-a.depth);const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1380" height="600"><rect width="1380" height="600" fill="#23323a"/><text x="35" y="38" fill="#e4dec7" font-family="sans-serif" font-size="20">LAST LIGHT · Licensed zombie rig / original surface/decay detail and Patient Zero study</text><text x="35" y="67" fill="#b8c4c7" font-family="sans-serif" font-size="14">CPU geometry inspection · Shambler / Runner / Patient Zero attack · No browser or GPU gameplay capture</text>${triangles.map(t=>`<polygon points="${t.points}" fill="${t.color}" stroke="${t.color}" stroke-width=".25"/>`).join('')}</svg>`;
 await sharp(Buffer.from(svg)).png().toFile(path);
}
await mkdir('output/qa/zombie-study',{recursive:true});await render(.45,'output/qa/zombie-study/zombie-study.png');if(process.argv.includes('--motion'))for(let i=0;i<24;i++)await render(i/12,'output/qa/zombie-study/'+String(i).padStart(3,'0')+'.png');a.stop();console.log('Wrote offline zombie geometry study.');
