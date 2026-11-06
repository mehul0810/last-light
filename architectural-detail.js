import {weatherSurface} from './world-surfaces.js';

// Original architectural service/detail kit. All geometry is batched, belongs to
// the caller's sector, and is decorative: authored collision/doorways stay intact.
export function createArchitectureDetail(T,{group,buildings,concrete,theme='city'}){
 const root=new T.Group();root.name='Architectural services and weathering';group.add(root);
 const geometry={box:new T.BoxGeometry(1,1,1),pipe:new T.CylinderGeometry(1,1,1,8),plane:new T.PlaneGeometry(1,1)};
 const materials={},batches=new Map(),textures=[];
 const material=(name,color,metalness=0,roughness=.9)=>materials[name]=new T.MeshStandardMaterial({name:'Architecture / '+name,color,metalness,roughness});
 material('coping',0x9a9b8d,.05,.94);material('metal',0x545b56,.55,.73);material('rust',0x75513d,.35,.88);
 material('shadow',0x171e1d,0,1);material('wood',0x726449,0,.97);material('glass',0x4f6465,.2,.36);
 material('warm',0xbda274,.05,.64).emissive.setHex(0xd59a50);materials.warm.emissiveIntensity=.44;
 for(const name of ['coping','metal','rust','wood'])weatherSurface(materials[name],concrete,{tileMeters:name==='wood'?1.2:2,colorDetail:true});

 // Non-repeating drip silhouette, made locally as original material art. It is
 // only placed beneath roof outlets / window ledges, not sprayed over every wall.
 const data=new Uint8Array(64*128*4);let seed=48271;
 for(let y=0;y<128;y++)for(let x=0;x<64;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const fall=Math.pow(1-y/128,.55),edge=Math.max(0,1-Math.abs(x-32)/32),vein=.48+.28*Math.sin(x*.63)+.24*Math.sin(x*1.31);
  const alpha=Math.max(0,Math.min(155,edge*fall*vein*150+(seed>>>24)*.07-10)),i=((127-y)*64+x)*4;
  data[i]=31;data[i+1]=35;data[i+2]=28;data[i+3]=alpha;
 }
 const drip=new T.DataTexture(data,64,128,T.RGBAFormat);drip.needsUpdate=true;drip.colorSpace=T.SRGBColorSpace;textures.push(drip);
 materials.stain=new T.MeshStandardMaterial({name:'Architecture / damp runoff',map:drip,transparent:true,alphaTest:.035,depthWrite:false,roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1});

 // A cheap interior/glass atlas gives surviving windows depth and irregular
 // transmission. There are no extra room meshes, lights or transparent panes.
 const roomData=new Uint8Array(128*128*4);
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  let light=112+Math.max(0,1-Math.hypot((x-66)/80,(y-38)/105))*80;
  if(x<13||x>116||y<10)light*=.36;
  if(x<28||x>99)light*=.52+.15*Math.sin(x*.8); // folded curtains
  if(y>82&&y<90&&x>25&&x<104)light*=.34; // table edge
  if(y>=90&&((x>33&&x<38)||(x>92&&x<97)))light*=.36;
  if(x>69&&x<91&&y>57&&y<83)light*=.43; // crate on the sill / table
  if(y<24&&y>19&&x>48&&x<87)light=225;
  light+=(seed>>>24)*.07-9;const i=((127-y)*128+x)*4;
  roomData[i]=light;roomData[i+1]=light*.91;roomData[i+2]=light*.75;roomData[i+3]=255;
 }
 const roomTexture=new T.DataTexture(roomData,128,128,T.RGBAFormat);roomTexture.needsUpdate=true;roomTexture.colorSpace=T.SRGBColorSpace;textures.push(roomTexture);
 materials.warm.map=roomTexture;materials.warm.emissiveMap=roomTexture;materials.glass.map=roomTexture;

 const add=(kind,name,x,y,z,sx,sy,sz,q=new T.Quaternion())=>{
  const key=kind+'/'+name;let b=batches.get(key);if(!b){b={geometry:geometry[kind],material:materials[name],matrices:[]};batches.set(key,b);}
  b.matrices.push(new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(sx,sy,sz)));
 };
 const box=(name,x,y,z,w,h,d,q)=>add('box',name,x,y,z,w,h,d,q);
 const pipe=(name,x,y,z,r,h,axis='y')=>add('pipe',name,x,y,z,r,h,r,new T.Quaternion().setFromEuler(new T.Euler(axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0)));
 let facadeCount=0,windowCount=0,roofCount=0;
 for(const [index,b] of buildings.entries()){
  const {x,z,w,d,h}=b,side=x<0?1:-1,face=x+side*w/2;
  const underground=theme==='underground',rural=theme==='outskirts';
  const solidAt=(zz,yy)=>!(b.openings||[]).some(o=>yy<3.15&&zz>o.minZ-.7&&zz<o.maxZ+.7);
  // The gutters, wall plinth and coping add thickness at readable human scale.
  for(const dz of [-d/2+.25,d/2-.25]){
   const zz=z+dz;if(!solidAt(zz,1.4))continue;
   pipe('rust',face+side*.15,h*.48,zz,.055,h*.96);
   for(let yy=.5;yy<h;yy+=2.1)box('metal',face+side*.17,yy,zz,.11,.055,.20);
   pipe('rust',face+side*.25,.15,zz,.06,.25,'x');
   add('plane','stain',face+side*.11,h*.55,zz+.17,1.05,h*.88,1,new T.Quaternion().setFromEuler(new T.Euler(0,side*Math.PI/2,0)));
  }
  for(const zz of [z-d*.34,z+d*.31])if(solidAt(zz,.22))box('coping',face+side*.06,.18,zz,.18,.32,Math.min(3.0,d*.24));
  if(!underground&&!rural){
   // Varied but physically supported rooftop plant, with curb, ducts and vents.
   const top=h+.18;
   box('coping',x,top,z-d/2,w+.16,.23,.28);box('coping',x,top,z+d/2,w+.16,.23,.28);
   box('coping',x-w/2,top,z,.28,.23,d);box('coping',x+w/2,top,z,.28,.23,d);
   const hx=x-side*w*.27,hz=z-d*.15;
   box('shadow',hx,h+.15,hz,2.0,.3,1.65);box('metal',hx,h+.65,hz,1.75,.88,1.42);
   box('metal',hx,h+1.12,hz,1.9,.09,1.56);
   for(let n=0;n<6;n++)box('shadow',hx+side*.89,h+.40+n*.10,hz,.022,.045,1.20);
   pipe('metal',hx-side*1.2,h+.42,hz,.18,1.4,'x');pipe('metal',hx-side*1.8,h+.7,hz,.18,.7);
   box('rust',x+side*w*.2,h+.66,z+d*.28,.7,1.32,.65);box('coping',x+side*w*.2,h+1.37,z+d*.28,.88,.14,.82);
   for(const dz of [-.19,.19])pipe('shadow',x+side*w*.2,h+1.55,z+d*.28+dz,.085,.28);
   roofCount++;
  }
  if(underground){
   // Service corridors need credible cabinets rather than apartment windows.
   for(const dz of [-d*.25,d*.25]){
    const zz=z+dz;if(!solidAt(zz,1.3))continue;
    box('shadow',face+side*.04,1.3,zz,.1,1.85,1.35);box('metal',face+side*.15,1.3,zz,.15,1.68,1.20);
    for(let n=0;n<5;n++)box('shadow',face+side*.235,1.05+n*.12,zz,.02,.035,.95);
    box('warm',face+side*.25,1.95,zz+.38,.02,.065,.12);
   }
  }else{
   const columns=Math.max(1,Math.floor(d/3));
   for(let floor=0;floor<Math.floor(h/3);floor++)for(let col=0;col<columns;col++){
    const zz=z-d/2+1.5+col*3,yy=1.5+floor*3,choice=(index*7+col*3+floor*5)%11;
    if(!solidAt(zz,yy))continue;
    // Sparse repairs, warm panes and broken glazing interrupt the facade repeat.
    // They sit on sealed walls; no playable doorway is painted over.
    if(choice>4)continue;
    const paneW=rural?.84:1.20,paneH=rural?1.05:1.38;
    box('shadow',face+side*.11,yy,zz,.04,paneH+.16,paneW+.16);
    box(choice<2?'warm':'glass',face+side*.145,yy,zz,.03,paneH,paneW);
    box('coping',face+side*.17,yy-paneH/2-.08,zz,.3,.13,paneW+.32);
    box('metal',face+side*.172,yy,zz,.05,paneH,.042);
    box('metal',face+side*.172,yy+.04,zz,.05,.045,paneW);
    if(choice===2||choice===4){
     box('shadow',face+side*.173,yy+.14,zz-.16,.02,paneH*.48,paneW*.42,new T.Quaternion().setFromEuler(new T.Euler(.18,0,0)));
     box('wood',face+side*.21,yy-.14,zz,.07,.16,paneW+.21,new T.Quaternion().setFromEuler(new T.Euler(choice===2?.22:-.18,0,0)));
     if(choice===4)box('wood',face+side*.23,yy+.31,zz,.065,.13,paneW+.16,new T.Quaternion().setFromEuler(new T.Euler(-.23,0,0)));
    }
    if(choice===1||choice===4)add('plane','stain',face+side*.115,yy-paneH*.64,zz,paneW*.9,paneH*.9,1,new T.Quaternion().setFromEuler(new T.Euler(0,side*Math.PI/2,0)));
    windowCount++;
   }
  }
  // Utility inlet / louvres and cable trunk are fitted to a solid service bay.
  const utilityZ=z+d*.24;
  if(solidAt(utilityZ,1.1)){
   box('shadow',face+side*.12,.95,utilityZ,.05,.74,1.0);
   for(let n=0;n<6;n++)box('metal',face+side*.17,.67+n*.1,utilityZ,.13,.04,.92);
   pipe('metal',face+side*.12,2.0,utilityZ+.7,.026,3.0);
  }
  facadeCount++;
 }
 // Flat drain covers and short gutters break the road edge at sensible outlets.
 // They stay flush with the floor and cannot become invisible collision hazards.
 if(theme!=='outskirts')for(const x of [-6.65,6.65])for(const z of [-31,-9,14]){
  box('shadow',x,.013,z,.65,.018,1.05);
  for(let n=0;n<7;n++)box('metal',x,.028,z-.43+n*.14,.56,.017,.035);
 }
 let triangles=0,instances=0;
 for(const b of batches.values()){
  const mesh=new T.InstancedMesh(b.geometry,b.material,b.matrices.length);mesh.name=b.material.name;
  b.matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;
  mesh.castShadow=b.material!==materials.stain&&b.material!==materials.warm;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);
  instances+=mesh.count;triangles+=(b.geometry.index?.count||b.geometry.attributes.position.count)/3*mesh.count;
 }
 let disposed=false;
 return {root,diagnostics:{buildings:facadeCount,windows:windowCount,roofPlant:roofCount,batches:batches.size,instances,triangles},dispose(){if(disposed)return;disposed=true;group.remove(root);for(const m of root.children)m.dispose();for(const g of Object.values(geometry))g.dispose();for(const m of Object.values(materials))m.dispose();for(const t of textures)t.dispose();}};
}
