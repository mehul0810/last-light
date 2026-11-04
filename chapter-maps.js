// Separate playable containment and river-gate districts. Geometry and collision
// are authored together; all positions use the same bounded navigation grid.
export function createChapterMaps(T,{root,colliders,asphalt,concrete,steel,timber,assets}){
 const cube=new T.BoxGeometry(1,1,1),palette={wall:concrete,steel,timber,roof:new T.MeshStandardMaterial({color:0x303a3d,roughness:.93}),warm:new T.MeshStandardMaterial({color:0xc7a876,emissive:0x9e6c31,emissiveIntensity:.35}),red:new T.MeshStandardMaterial({color:0x74392a,roughness:.9}),hazard:new T.MeshStandardMaterial({color:0x9d8138,roughness:1}),mark:new T.MeshStandardMaterial({color:0x9d9b81,roughness:1}),distant:new T.MeshStandardMaterial({color:0x33444a,roughness:1}),road:asphalt};
 const maps=[];
 function make(index){
  const group=new T.Group();group.name=index===1?'Containment / Motor Works map':'Dawn / River Gate map';root.add(group);
  const buckets=new Map(),prefabs=new Map(),own=[],doors=[],shelters=[],fires=[];let time=0;
  function box(x,y,z,w,h,d,mat='wall',solid=false,name='map cover'){
   let b=buckets.get(mat);if(!b){b=[];buckets.set(mat,b);}b.push(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(w,h,d)));
   if(solid){const c={minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,minY:y-h/2,maxY:y+h/2,name,mapIndex:index,disabled:true};colliders.push(c);own.push(c);}
  }
  function beam(a,b,width=.15){const pa=new T.Vector3(...a),pb=new T.Vector3(...b),delta=pb.clone().sub(pa),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize());let bucket=buckets.get('steel');if(!bucket){bucket=[];buckets.set('steel',bucket);}bucket.push(new T.Matrix4().compose(pa.add(pb).multiplyScalar(.5),q,new T.Vector3(width,delta.length(),width)));}
  function wall(x,z,w,d,h=2.6,name='perimeter wall'){box(x,h/2,z,w,h,d,'wall',true,name);}
  function prefab(kit,name,x,y,z,yaw){
   const source=assets[kit].getObjectByName(name);if(!source)throw new Error('Missing map facade '+kit+'/'+name);source.updateWorldMatrix(true,true);const inv=source.matrixWorld.clone().invert(),world=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),yaw),new T.Vector3(1,1,1));
   source.traverse(mesh=>{if(!mesh.isMesh)return;const key=mesh.geometry.uuid+'/'+mesh.material.uuid;let b=prefabs.get(key);if(!b){b={geometry:mesh.geometry,material:mesh.material,matrices:[]};prefabs.set(key,b);}b.matrices.push(world.clone().multiply(inv).multiply(mesh.matrixWorld));});
  }
  function building(x,z,w,d,h,name){
   // A solid collision shell is faced with the same licensed brick and urban
   // architecture used in the original district; authored layouts are new.
   box(x,h/2,z,w,h,d,'wall',true,name);box(x,h+.1,z,w+.25,.22,d+.25,'roof');
   const kit=index===1?'factory':name.includes('apartments')||name.includes('market')?'urban':'factory',pair=kit==='urban'?'centered_large_02':'centered_large_01',cornice=kit==='urban'?'cornice_standard_standard_01':'cornice01_standard_standard_01';
   const x0=x-w/2,z0=z-d/2,x1=x+w/2,z1=z+d/2;
   const sides=[{n:Math.floor(w/3),yaw:Math.PI,point:i=>[x0+i*3,z0-.06]},{n:Math.floor(w/3),yaw:0,point:i=>[x0+(i+1)*3,z1+.06]},{n:Math.floor(d/3),yaw:Math.PI/2,point:i=>[x1+.06,z0+i*3]},{n:Math.floor(d/3),yaw:-Math.PI/2,point:i=>[x0-.06,z0+(i+1)*3]}];
   for(const side of sides)for(let i=0;i<side.n;i++){const [px,pz]=side.point(i);for(let y=0;y<h;y+=3){prefab(kit,'wall_window_'+pair,px,y,pz,side.yaw);prefab(kit,'window_'+pair,px,y,pz,side.yaw);if(y)prefab(kit,cornice,px,y,pz,side.yaw);}prefab(kit,'crown_standard_standard_01',px,h,pz,side.yaw);}
  }
  function shelter(x,z,side,name){
   // Inner face has a 2.95 m operating doorway and a low escape hatch.
   const face=x+side*4,inner=x-side*4,start=z-4,dir=-side;
   wall(x,z-4,8,.25,3,name+' rear side');wall(x,z+4,8,.25,3,name+' front side');wall(inner,z,.25,8,3,name+' back');
   wall(face,start+.725,.28,1.45,3,name+' jamb');wall(face,start+4.685,.28,.27,3,name+' jamb');wall(face,start+7.86,.28,.28,3,name+' jamb');
   wall(face,start+6.79,.28,2.14,3,name+' wall');box(face,2.08,start+5.27,.28,1.84,.9,'wall',true,name+' hatch lintel');
   box(x,3.1,z,8.25,.2,8.25,'roof');box(x,.02,z,7.8,.04,7.8,'wall');
   const hinge=new T.Group();hinge.position.set(face,0,start+1.5);group.add(hinge);
   const leaf=new T.Mesh(new T.BoxGeometry(.16,2.65,2.95),new T.MeshStandardMaterial({color:0x5e6259,metalness:.5,roughness:.76}));leaf.position.set(0,1.325,1.475);leaf.castShadow=true;hinge.add(leaf);
   const blocker={minX:face-.16,maxX:face+.16,minZ:start+1.5,maxZ:start+4.45,minY:0,maxY:2.65,name:name+' door',door:true,mapIndex:index,disabled:true};colliders.push(blocker);own.push(blocker);
   const door={name,hinge,leaf,blocker,open:false,angle:0,target:0,direction:side===1?-1:1,position:{x:face,z:start+3},integrity:3.8,mapIndex:index};doors.push(door);
   box(x-side*2.5,.55,z+2.5,1.6,1.1,.65,'timber',true,name+' counter');
   shelters.push({name,door,capacity:4,direction:dir,hatch:{x:face,z:start+5.27},minX:Math.min(inner,face)+.25,maxX:Math.max(inner,face)-.25,minZ:start+.25,maxZ:start+7.75,approach:{x:face-dir*1.2,y:0,z:start+3},entry:{x:face+dir*1.15,y:0,z:start+3},hide:{x:face+dir*3,y:0,z:start+5.8}});
  }
  function sign(title,subtitle,z){
   const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle='#273034';ctx.fillRect(0,0,1024,256);ctx.strokeStyle='#cfaa6d';ctx.lineWidth=8;ctx.strokeRect(8,8,1008,240);ctx.fillStyle='#eae3ca';ctx.textAlign='center';ctx.font='bold 72px sans-serif';ctx.fillText(title,512,105,960);ctx.font='30px sans-serif';ctx.fillStyle='#c5b78e';ctx.fillText(subtitle,512,177,960);const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(7,1.75),new T.MeshStandardMaterial({map:tex,roughness:.8,side:T.DoubleSide}));mesh.position.set(0,4.8,z);mesh.rotation.y=Math.PI;group.add(mesh);for(const x of [-3.6,3.6])box(x,2.9,z,.12,5.8,.12,'steel');
  }
  box(0,-.07,-9,67,.1,81,'road');
  // Road markings, pavement, wall boundaries and low street fixtures make the
  // silhouettes and routes readable without blocking the central approach.
  for(let z=-44;z<24;z+=6)box(0,.002,z,.12,.025,2.5,'mark');
  // Faded crosswalks connect the streets and give players an easy landmark.
  for(const z of [-22,5])for(let x=-5;x<=5;x+=1.25)box(x,.004,z,.65,.025,2.3,'mark');
  for(const x of [-8.3,8.3])box(x,.025,-8,1.8,.08,77,'wall');
  for(const x of [-33,33]){wall(x,-9,.45,80,2.4,'district boundary');for(const z of [-42,-10,21]){box(x,2.3,z,1.3,4.6,1.3,'steel');box(x,4.7,z,2,.18,2,'roof');}}
  for(const [x,z] of [[-6,-28],[6,-5],[-6,16]]){box(x,3,z,.12,6,.12,'steel',true,'street lamp');box(x+.5,5.95,z,1,.1,.12,'steel');box(x+1,5.87,z,.35,.1,.3,'warm');}
  const fireCanvas=document.createElement('canvas');fireCanvas.width=64;fireCanvas.height=128;const fireCtx=fireCanvas.getContext('2d'),gradient=fireCtx.createRadialGradient(32,92,2,32,76,54);gradient.addColorStop(0,'#fff4c6');gradient.addColorStop(.22,'#ffc45b');gradient.addColorStop(.52,'#e7661ab0');gradient.addColorStop(1,'#cf371000');fireCtx.fillStyle=gradient;fireCtx.fillRect(0,0,64,128);const fireTex=new T.CanvasTexture(fireCanvas);fireTex.colorSpace=T.SRGBColorSpace;const fireMaterial=new T.SpriteMaterial({map:fireTex,color:0xffc07b,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  function barrel(x,z){box(x,.42,z,.5,.84,.5,'steel',true,'burn barrel');const flame=new T.Sprite(fireMaterial);flame.position.set(x,1.13,z);flame.scale.set(.72,1.35,1);group.add(flame);const light=new T.PointLight(0xffa153,13,10,2);light.position.set(x,1.2,z);group.add(light);fires.push({flame,light,phase:x+z});}
  function wreck(x,z){
   box(x,.52,z,1.8,.55,3.8,'steel',true,'wrecked vehicle');box(x,1.05,z-.12,1.55,.65,1.75,'roof');box(x,1.12,z+.78,1.4,.42,.08,'distant');
   box(x,.82,z+1.84,1.4,.13,.08,'mark');box(x,.82,z-1.84,1.4,.13,.08,'red');
   for(const dx of [-.72,.72]){box(x+dx,1.05,z-.12,.08,.55,1.55,'distant');box(x+dx,.78,z, .05,.08,3.5,'steel');}
   const wheels=new T.CylinderGeometry(.31,.31,.19,12),mat=palette.roof;for(const dx of [-.89,.89])for(const dz of [-1.18,1.18]){const wheel=new T.Mesh(wheels,mat);wheel.rotation.z=Math.PI/2;wheel.position.set(x+dx,.3,z+dz);group.add(wheel);}
  }
  function skyline(count,z0,spacing){
   // Varied roof lines and sparse warm windows add depth beyond the playable
   // boundary without inserting additional collision or per-building meshes.
   for(let i=0;i<count;i++){const x=-(count-1)*spacing/2+i*spacing,h=7+(i*7%13),z=z0+(i%3)*4;box(x,h/2,z,spacing*.82,h,7,'distant');box(x,h+.12,z,spacing*.88,.24,7.3,'roof');if(i%3===0)box(x+1,h+.85,z,1.1,1.7,1.1,'distant');for(let row=0;row<2;row++)for(let col=-1;col<=1;col++)if((i+row+col)%3===0)box(x+col*1.4,2.2+row*2.5,z-3.53,.45,.55,.04,'warm');}
  }
  for(const [x,z] of [[-5.7,-18],[5.7,13]])barrel(x,z);
  for(const [x,z,side] of [[-25,-25,1],[25,-25,-1],[-25,15,1],[25,15,-1]])shelter(x,z,side,(index===1?'Containment shelter ':'Gate shelter ')+(doors.length+1));
  if(index===1){
   // A factory compound, perimeter gates and offset workshop lanes.
   sign('CONTAINMENT','MOTOR WORKS / QUARANTINE PERIMETER',-12);
   // A real checkpoint has a clear center lane, cover and collision on both flanks.
   for(const x of [-6.1,6.1]){box(x,1.1,-12,3.4,2.2,.8,'wall',true,'checkpoint barrier');box(x,2.5,-12,.24,5,.24,'steel',true,'checkpoint pillar');for(const dx of [-1,0,1])box(x+dx,1.16,-12.43,.65,.16,.07,'red');}
   for(const x of [-4.1,4.1]){box(x,2.55,-12,.18,5.1,.18,'steel');}box(0,4.25,-12,8.3,.16,.2,'steel');
   building(-13,-42,14,10,9,'south factory');building(14,-42,14,10,6,'loading depot');
   building(-13,-4,12,16,9,'west workshop');building(13,0,12,18,6,'motor works');
   building(-13,28,12,6,6,'north workshop');building(13,28,12,6,9,'east factory');
   // Rooftop ventilation and chimneys give the industrial blocks their own skyline.
   for(const [x,z,h] of [[-16,-44,9],[-10,-5,9],[16,27,9]]){box(x,h+.55,z,2.2,1.1,1.8,'steel');box(x,h+1.6,z,.5,2.2,.5,'roof');box(x,h+2.72,z,.8,.15,.8,'steel');}
   for(const [x,z] of [[-8,-8],[8,2]]){box(x,2.75,z,1.8,.14,4.4,'roof');for(const dz of [-1.9,1.9])box(x+.75,1.4,z+dz,.12,2.8,.12,'steel');box(x,2.85,z,1.9,.08,4.5,'red');}
   for(const x of [-7,7])for(const z of [-31,-13,9,22])box(x,.46,z,2.2,.92,.75,'timber',true,'supply barricade');
   wreck(-4,14);wreck(4,-30);skyline(11,64,10);
   // Raised watch platforms and wire-topped walls make this a fortified
   // industrial perimeter rather than another residential street.
   for(const x of [-30,30])for(const z of [-45,-5,25]){box(x,2,z,1,4,1,'steel',true,'watch post');box(x,4.15,z,3.2,.3,3.2,'steel');box(x,6.6,z,3.5,.2,3.5,'roof');for(const dx of [-1.35,1.35])for(const dz of [-1.35,1.35])box(x+dx,5.4,z+dz,.12,2.5,.12,'steel');beam([x-1.2,4.2,z-1.4],[x+1.2,6.4,z-1.4],.08);beam([x+1.2,4.2,z-1.4],[x-1.2,6.4,z-1.4],.08);box(x,5.65,z-1.5,.55,.3,.12,'warm');}
   for(const x of [-33,33]){for(let z=-48;z<=30;z+=4)box(x,3,z,.12,1.3,.12,'steel');for(const y of [2.65,3,3.35])box(x,y,-9,.05,.05,78,'steel');}
   wall(-18,-49,29,.5,3,'containment fence');wall(18,-49,29,.5,3,'containment fence');
   for(const x of [-3,3])box(x,2,-48.7,.7,4,.7,'steel',true,'compound gate post');
   for(const x of [-1.5,1.5]){box(x,2,-48.8,2.8,3.7,.18,'hazard');for(const dx of [-1.2,0,1.2])box(x+dx,2,-48.65,.09,3.5,.08,'steel');box(x,3.35,-48.64,2.7,.12,.08,'steel');}box(0,4.1,-48.7,6.8,.3,.4,'steel');
   wall(0,31,66,.6,2.4,'northern compound wall');
  }else{
   // A cross-street leading to a river gate, radio tower and broken bridge.
   sign('SIGNAL NINE','RIVER GATE / HOLD UNTIL DAWN',19);
   building(-14,-40,12,14,9,'south apartments');building(14,-40,12,14,6,'south shops');
   building(-13,-2,14,12,6,'dawn market');building(13,-2,14,12,9,'burned block');
   // Low storefront awnings and sandbag-like defensive stacks frame the road.
   for(const [x,z] of [[-6,-3],[6,-3]]){box(x,2.65,z,1.5,.13,5.1,'red');box(x,2.48,z,1.5,.08,5.1,'roof');for(const dz of [-2.2,2.2])box(x,1.3,z+dz,.10,2.6,.10,'steel');}
   for(const x of [-5.6,5.6])for(const z of [-27,13])for(let y=0;y<3;y++)for(let dz=-1;dz<=1;dz++)box(x,.18+y*.25,z+dz*.5+(y%2)*.2,.55,.23,.5,'wall');
   for(const x of [-7,7])for(const z of [-30,-17,8,18])box(x,.42,z,2.5,.84,.8,'timber',true,'gate defense');
   wall(-22,28,20,.7,3.6,'river gate wall');wall(22,28,20,.7,3.6,'river gate wall');box(0,.55,30,14,1.1,.8,'wall',true,'river gate barricade');wall(0,-49,66,.5,2.5,'south district wall');
   for(const x of [-9,9]){box(x,3,28,2,6,2,'wall',true,'river watchtower');box(x,6.1,28,3,.25,3,'roof');}
   for(const x of [10,12])for(const z of [21,23])box(x,7.5,z,.25,15,.25,'red');
   for(let y=3;y<15;y+=2){box(11,y,22,2.2,.12,.12,'red');box(11,y,22,.12,.12,2.2,'red');}
   for(let y=1;y<14;y+=3){beam([10,y,21],[12,y+3,21],.09);beam([12,y,21],[10,y+3,21],.09);beam([12,y,23],[10,y+3,23],.09);}
   box(11,15.2,22,.6,.6,.6,'warm');
   // River and bridge are visible beyond the navigable gate.
   wreck(-4,-22);wreck(4,-8);skyline(12,94,10);
   const sun=new T.Mesh(new T.CircleGeometry(3.5,32),new T.MeshBasicMaterial({color:0xffc598,fog:false}));sun.position.set(-12,19,100);sun.rotation.y=Math.PI;group.add(sun);
   box(0,-.7,60,110,.15,60,'steel');for(let i=0;i<16;i++)box(-27+(i*19%55),-.61,57+i*1.8,2+(i%4),.02,.06,'warm');for(const [z0,z1] of [[30,42],[49,56]]){box(0,-.1,(z0+z1)/2,8,.5,z1-z0,'wall');for(const x of [-4,4]){box(x,.3,(z0+z1)/2,.4,.6,z1-z0,'steel');beam([x,.5,z0],[x,4.8,z0]);beam([x,.5,z1],[x,4.8,z1]);beam([x,4.8,z0],[x,4.8,z1]);for(let z=z0;z<z1;z+=4){const end=Math.min(z+4,z1);beam([x,.5,z],[x,4.8,end],.12);beam([x,4.8,z],[x,.5,end],.12);}}}
  }
  for(const [mat,matrices] of buckets){const mesh=new T.InstancedMesh(cube,palette[mat],matrices.length);mesh.name=group.name+' / '+mat;matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=mat!=='road';mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);}
  for(const b of prefabs.values()){const mesh=new T.InstancedMesh(b.geometry,b.material,b.matrices.length);mesh.name=group.name+' / facade';b.matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);}
  group.visible=false;maps.push({group,colliders:own,doors,shelters,update(dt){time+=dt;for(const f of fires){const flicker=.88+Math.sin(time*11+f.phase)*.09+Math.sin(time*17+f.phase)*.03;f.light.intensity=13*flicker;f.flame.scale.y=1.35*flicker;}}});
 }
 make(1);make(2);return maps;
}
