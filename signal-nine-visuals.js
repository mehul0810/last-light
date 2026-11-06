// Original Signal Nine art. Decoration follows existing building/cover shells;
// collision, relays, saves and scores are owned by the unchanged gameplay code.
import {createMergedPickup} from './pickup-geometry.js';
import {applyWorldSurface} from './world-surfaces.js';

export function createSignalCompound(T,{group,sector}){
 const geometry=[],materials=[],textures=[],batches=new Map(),replacements=new Map();
 const root=new T.Group();root.name='Signal Nine / rainy dusk transmitter compound';
 // Clone all finishes locally: other chapters retain their materials and maps.
 group.traverse(o=>{if(!o.isMesh)return;const finish=m=>{if(!m.isMeshStandardMaterial||m.emissive?.getHex())return m;if(replacements.has(m))return replacements.get(m);const c=m.clone();delete c.userData.lastLightHeightFog;delete c.userData.lastLightWorldSurface;if(m.userData.lastLightWorldSurface)applyWorldSurface(c,m.userData.lastLightWorldSurface);const previous=c.onBeforeCompile,key=c.customProgramCacheKey();c.onBeforeCompile=function(shader,renderer){previous.call(this,shader,renderer);shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float signalLuma = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
 diffuseColor.rgb = mix(diffuseColor.rgb, vec3(signalLuma), 0.78) * vec3(0.79, 0.90, 1.0);`);};c.customProgramCacheKey=()=>key+'|signal-dusk-v1';c.roughness=Math.min(c.roughness,.66);c.needsUpdate=true;replacements.set(m,c);materials.push(c);return c;};o.material=Array.isArray(o.material)?o.material.map(finish):finish(o.material);});
 const material=(color,metalness,roughness,extra={})=>{const m=new T.MeshStandardMaterial({color,metalness,roughness,...extra});materials.push(m);return m;};
 const steel=material(0x657984,.75,.5),edge=material(0x8e9c9f,.65,.4),dark=material(0x202e35,.4,.7),rust=material(0x695547,.5,.85),amber=material(0xc19652,.3,.64),bulb=material(0xe6c086,.1,.35,{emissive:0xffb957,emissiveIntensity:1.25});
 if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');if(ctx){ctx.fillStyle='#7d8c91';ctx.fillRect(0,0,256,256);let seed=901;for(let i=0;i<2400;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed%256,y=(seed>>>8)%256;ctx.fillStyle=i%7===0?'#67504288':'#22333b22';ctx.fillRect(x,y,1+(i%3),2+i%21);}for(const x of [3,125,253]){ctx.fillStyle='#152c3a66';ctx.fillRect(x,0,2,256);}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;textures.push(t);steel.map=t;steel.bumpMap=t;steel.bumpScale=.009;}}
 const cube=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(.5,.5,1,12);geometry.push(cube,cylinder);
 const place=(g,m,x,y,z,sx,sy,sz,q=new T.Quaternion())=>{const k=g.uuid+'/'+m.uuid;let b=batches.get(k);if(!b){b={g,m,matrices:[]};batches.set(k,b);}b.matrices.push(new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(sx,sy,sz)));};
 const box=(m,x,y,z,w,h,d,q)=>place(cube,m,x,y,z,w,h,d,q);
 const beam=(m,a,b,width=.06)=>{const p=new T.Vector3(...a),end=new T.Vector3(...b),delta=end.clone().sub(p),mid=p.add(end).multiplyScalar(.5);box(m,mid.x,mid.y,mid.z,width,delta.length(),width,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize()));};
 // Equipment bays: cladding, seams, raised edges and closed service panels on
 // the six existing solid shells. Door/hatch shelters remain untouched.
 for(const [index,[x,z,w,d,h]]of sector.layout.entries()){
  const face=x<0?x+w/2+.09:x-w/2-.09,side=x<0?1:-1;
  box(steel,face,1.48,z,.06,2.9,d-.24);box(edge,face+side*.04,2.96,z,.08,.07,d);box(rust,face+side*.04,.15,z,.08,.22,d-.1);
  for(let dz=-d/2+.3;dz<d/2;dz+=.5)box(edge,face+side*.055,1.48,z+dz,.035,2.76,.035);
  box(dark,face+side*.08,1.4,z,.08,1.8,2.5);for(const dz of [-1.28,1.28])box(edge,face+side*.12,1.4,z+dz,.06,1.95,.055);
  for(let dz=-.9;dz<1;dz+=.18)box(steel,face+side*.13,1.57,z+dz,.08,.75,.085);
  box(dark,face+side*.42,3.14,z,.92,.12,3.2);box(bulb,face+side*.50,3.08,z,.72,.045,.75);
  // The yellow identification bands mark machinery, not additional objectives.
  box(amber,face+side*.14,.67,z,.045,.10,2.3);
 }
 // Cover now visibly fills its original 2×2×2 metre collider: steel generator
 // cases with inset vents, weather lips and lifting handles.
 for(const [x,z,w,h,d] of sector.props){
  box(dark,x,.15,z,w*.94,.3,d*.94);box(steel,x,1.02,z,w*.96,1.7,d*.96);box(edge,x,1.96,z,w,.08,d);
  for(const side of [-1,1]){box(dark,x+side*(w/2+.005),1.1,z,.035,1.1,d*.75);for(let y=.7;y<1.6;y+=.12)box(steel,x+side*(w/2+.03),y,z,.04,.045,d*.7);box(edge,x+side*w*.37,1.94,z,.08,.15,.6);}
  for(const dx of [-w*.4,w*.4])for(const dz of [-d*.4,d*.4])place(cylinder,rust,x+dx,1.99,z+dz,.055,.025,.055);
 }
 // Braced masts and a dish give the horizon a distinct radio-station silhouette.
 for(const [cx,cz,start,end,spread]of [[20.5,20.5,2,14,1.5],[-10.5,21.5,8,18,1.5]]){
  for(let y=start;y<end-1;y+=2)for(const side of [-1,1]){beam(edge,[cx-spread,y,cz+side*spread],[cx+spread,y+2,cz+side*spread]);beam(edge,[cx+side*spread,y,cz-spread],[cx+side*spread,y+2,cz+spread]);}
  box(steel,cx,end+.6,cz,.11,1.2,.11);box(bulb,cx,end+1.23,cz,.15,.12,.15);
 }
 const dishGeometry=new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.25,.03),new T.Vector2(.6,.16),new T.Vector2(1,.45)],20);geometry.push(dishGeometry);const dishMaterial=material(0x9dabb0,.6,.48,{side:T.DoubleSide});place(dishGeometry,dishMaterial,19,12.5,19,1.3,1.3,1.3,new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,.25,0)));beam(dark,[19,12.5,19],[19,12.5,17.7],.07);
 // Thin surface raceways and overhead spans never become new cover/colliders.
 for(const [x,z]of sector.props){const side=x<0?-1:1;box(dark,(x+side*10.5)/2,.025,z,.01+Math.abs(side*10.5-x),.04,.16);for(const dz of [-.07,.07])box(edge,(x+side*10.5)/2,.047,z+dz,Math.abs(side*10.5-x),.02,.018);}
 for(const z of [-25,1])for(const dz of [0,.18]){for(let i=0;i<12;i++){const x=-10.9+i*21.8/12,x2=x+21.8/12,y=6.2-.8*Math.sin(i/12*Math.PI),y2=6.2-.8*Math.sin((i+1)/12*Math.PI);beam(dark,[x,y,z+dz],[x2,y2,z+dz],.027);}}
 // Irregular shallow wet patches use normal PBR environment reflection. No
 // screen-space reflection pass, depth layer or change to movement friction.
 const shape=new T.Shape();for(let i=0;i<12;i++){const a=i/12*Math.PI*2,r=.78+(i*7%5)*.045;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?shape.lineTo(x,y):shape.moveTo(x,y);}shape.closePath();const patch=new T.ShapeGeometry(shape);geometry.push(patch);const water=material(0x172c36,.12,.25);for(const [i,[x,z]] of [[-6,-28],[5,-16],[-6,-2],[6,13],[-8,23]].entries())place(patch,water,x,.014,z,1.1+i*.08,2.3+i*.16,1,new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,i*.7)));
 // Restrained local work light: two shadow-free fixtures illuminate the first
 // relay approach, without changing the global accessibility brightness setting.
 for(const [x,z]of [[-7.5,-32],[7.5,-10]]){box(dark,x,5.82,z,.65,.18,.42);box(bulb,x,5.71,z,.48,.035,.30);const light=new T.PointLight(0xffc180,7,13,2);light.position.set(x,5.5,z);root.add(light);}
 for(const b of batches.values()){const mesh=new T.InstancedMesh(b.g,b.m,b.matrices.length);b.matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=b.m!==water&&b.m!==bulb;mesh.receiveShadow=true;root.add(mesh);}
 group.add(root);return {diagnostics:{batches:batches.size,instances:[...batches.values()].reduce((n,b)=>n+b.matrices.length,0),lights:2,localFinishes:replacements.size},dispose(){root.removeFromParent();root.traverse(o=>{if(o.isInstancedMesh)o.dispose();});for(const g of geometry)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();}};
}

export function createRelayPanel(T,id){
 const group=new T.Group();group.name='Signal relay '+id;const fixed=new T.Group();
 const steel=new T.MeshStandardMaterial({color:0x6d7b80,metalness:.7,roughness:.52}),dark=new T.MeshStandardMaterial({color:0x18272f,metalness:.4,roughness:.72}),brass=new T.MeshStandardMaterial({color:0xbda578,metalness:.7,roughness:.6}),status=new T.MeshBasicMaterial({color:0xe4b66b});
 function box(parent,mat,w,h,d,x,y,z){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);parent.add(m);return m;}
 box(fixed,steel,.86,1.02,.14,0,0,0);box(fixed,dark,.74,.90,.025,0,0,-.085);box(fixed,steel,.95,.065,.28,0,.54,-.045);
 for(const x of [-.38,.38])for(const y of [-.44,.44]){const m=new T.Mesh(new T.CylinderGeometry(.023,.023,.018,8),brass);m.rotation.x=Math.PI/2;m.position.set(x,y,-.10);fixed.add(m);}
 for(const x of [-.32,.32])box(fixed,brass,.045,.23,.035,x,-.29,-.115);
 const merged=createMergedPickup(T,fixed);group.add(merged.scene);fixed.traverse(o=>o.geometry?.dispose());
 const strip=box(group,status,.63,.035,.015,0,.40,-.115),track=box(group,dark,.63,.045,.015,0,-.22,-.12),progress=box(group,status,.63,.035,.017,0,-.22,-.13);
 const lever=new T.Group();lever.position.set(.24,-.37,-.15);box(lever,steel,.04,.16,.04,0,.045,0);box(lever,brass,.12,.04,.05,0,.12,0);group.add(lever);
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;const label=new T.Mesh(new T.PlaneGeometry(.68,.50),new T.MeshBasicMaterial({map:texture}));label.rotation.y=Math.PI;label.position.set(0,.07,-.115);group.add(label);
 group.userData={status,signalPanel:{id,canvas,texture,progress,lever,labelKey:null}};updateRelayPanel(group,{});return group;
}
export function updateRelayPanel(panel,{available=true,powered=false,linking=false,progress=0,cooldown=0}={}){
 const data=panel.userData.signalPanel;if(!data)return;const percent=Math.max(0,Math.min(100,Math.round(progress*100))),label=!available?'WAIT FOR NEXT WAVE':linking?'LINKING  '+percent+'%':cooldown>0?'RECHARGING  '+Math.ceil(cooldown)+'s':powered?'ONLINE  /  E OVERLOAD':'READY  /  E TO LINK';
 panel.userData.status.color.setHex(!available?0x77848c:cooldown>0?0xb59d7c:powered?0xa7d5be:0xe4b66b);data.lever.rotation.x=powered?-.7:.7;data.progress.scale.x=powered?1:linking?Math.max(.01,progress):.01;data.progress.position.x=.315*(1-data.progress.scale.x);
 if(label===data.labelKey)return;data.labelKey=label;const c=data.canvas.getContext('2d');c.fillStyle='#10232d';c.fillRect(0,0,512,256);c.strokeStyle='#74858e';c.lineWidth=3;c.strokeRect(6,6,500,244);c.fillStyle='#d8c69e';c.textAlign='center';c.font='bold 25px sans-serif';c.fillText('SIGNAL NINE  /  UPLINK CONTROL',256,42);c.font='bold 84px sans-serif';c.fillStyle='#f0e9d9';c.fillText('RELAY '+data.id,256,139);c.font='bold 26px sans-serif';c.fillText(label,256,207);data.texture.needsUpdate=true;
}
