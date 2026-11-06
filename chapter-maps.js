import {weatherSurface} from './world-surfaces.js';
// Separate playable containment and river-gate districts. Geometry and collision
// are authored together; all positions use the same bounded navigation grid.
export function createChapterMaps(T,{root,colliders,asphalt,concrete,steel,timber,assets,abandonedCar}){
 const cube=new T.BoxGeometry(1,1,1),palette={wall:concrete,steel,timber,roof:new T.MeshStandardMaterial({color:0x303a3d,roughness:.93}),warm:new T.MeshStandardMaterial({color:0xc7a876,emissive:0x9e6c31,emissiveIntensity:.35}),red:new T.MeshStandardMaterial({color:0x74392a,roughness:.9}),hazard:new T.MeshStandardMaterial({color:0x9d8138,roughness:1}),mark:new T.MeshStandardMaterial({color:0x9d9b81,roughness:1}),distant:new T.MeshStandardMaterial({color:0x33444a,roughness:1}),road:asphalt};
 for(const key of ['roof','red','hazard','mark'])weatherSurface(palette[key],concrete,{colorDetail:true});
 const crateCanvas=document.createElement('canvas');crateCanvas.width=128;crateCanvas.height=128;const crateCtx=crateCanvas.getContext('2d');crateCtx.fillStyle='#8a735c';crateCtx.fillRect(0,0,128,128);crateCtx.strokeStyle='#51463c';crateCtx.lineWidth=3;crateCtx.strokeRect(3,3,122,122);for(let y=24;y<128;y+=25){crateCtx.beginPath();crateCtx.moveTo(0,y);crateCtx.lineTo(128,y);crateCtx.stroke();}crateCtx.lineWidth=6;crateCtx.beginPath();crateCtx.moveTo(8,7);crateCtx.lineTo(120,121);crateCtx.moveTo(120,7);crateCtx.lineTo(8,121);crateCtx.stroke();const crateTex=new T.CanvasTexture(crateCanvas);crateTex.colorSpace=T.SRGBColorSpace;palette.crate=new T.MeshStandardMaterial({map:crateTex,roughness:.97});
 // A small authored atlas gives the sealed workshop bay a readable, warm
 // interior instead of a flat bright rectangle. It is a backdrop on the
 // existing solid shell, with visible bars across the opening.
 const bayCanvas=document.createElement('canvas');bayCanvas.width=512;bayCanvas.height=256;const bc=bayCanvas.getContext('2d'),bg=bc.createLinearGradient(0,0,0,256);bg.addColorStop(0,'#242724');bg.addColorStop(.58,'#594531');bg.addColorStop(1,'#846348');bc.fillStyle=bg;bc.fillRect(0,0,512,256);bc.fillStyle='#30332c';bc.beginPath();bc.moveTo(0,0);bc.lineTo(90,38);bc.lineTo(90,165);bc.lineTo(0,256);bc.closePath();bc.fill();bc.beginPath();bc.moveTo(512,0);bc.lineTo(422,38);bc.lineTo(422,165);bc.lineTo(512,256);bc.closePath();bc.fill();bc.fillStyle='#302c25';bc.fillRect(95,157,320,15);bc.fillRect(110,169,12,55);bc.fillRect(386,169,12,55);for(const [x,y,w,h] of [[130,111,48,43],[193,122,62,34],[280,99,36,56],[332,124,56,31]]){bc.fillStyle='#403a2d';bc.fillRect(x,y,w,h);bc.strokeStyle='#a58a60';bc.lineWidth=2;bc.strokeRect(x,y,w,h);}bc.strokeStyle='#3f352a';for(let i=0;i<7;i++){bc.beginPath();bc.moveTo(256,165);bc.lineTo(i*90-20,256);bc.stroke();}for(const x of [145,265,375]){bc.fillStyle='#e8c07d';bc.fillRect(x,35,25,5);bc.fillStyle='rgba(228,168,87,.14)';bc.fillRect(x-10,40,45,23);}const bayTex=new T.CanvasTexture(bayCanvas);bayTex.colorSpace=T.SRGBColorSpace;palette.bay=new T.MeshStandardMaterial({map:bayTex,emissiveMap:bayTex,emissive:0xffffff,emissiveIntensity:.14,roughness:.96});
 const maps=[];
 function make(index){
  const group=new T.Group();group.name=index===1?'Containment / Motor Works map':'Dawn / River Gate map';root.add(group);
  const buckets=new Map(),prefabs=new Map(),own=[],doors=[],shelters=[],fires=[],smoke=[];let time=0;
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
   const leaf=new T.Mesh(new T.BoxGeometry(.16,2.65,2.95),new T.MeshStandardMaterial({color:0x5e6259,metalness:.5,roughness:.76}));weatherSurface(leaf.material,concrete,{colorDetail:true});leaf.position.set(0,1.325,1.475);leaf.castShadow=true;hinge.add(leaf);
   const blocker={minX:face-.16,maxX:face+.16,minZ:start+1.5,maxZ:start+4.45,minY:0,maxY:2.65,name:name+' door',door:true,mapIndex:index,disabled:true};colliders.push(blocker);own.push(blocker);
   const door={name,hinge,leaf,blocker,open:false,angle:0,target:0,direction:side===1?-1:1,position:{x:face,z:start+3},integrity:3.8,mapIndex:index};doors.push(door);
   box(x-side*2.5,.55,z+2.5,1.6,1.1,.65,'timber',true,name+' counter');
   shelters.push({name,door,capacity:4,direction:dir,hatch:{x:face,z:start+5.27},minX:Math.min(inner,face)+.25,maxX:Math.max(inner,face)-.25,minZ:start+.25,maxZ:start+7.75,approach:{x:face-dir*1.2,y:0,z:start+3},entry:{x:face+dir*1.15,y:0,z:start+3},hide:{x:face+dir*3,y:0,z:start+5.8}});
  }
  function facadeSign(title,subtitle,x,y,z,yaw){
   const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#292e2c';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#ae9770';ctx.lineWidth=4;ctx.strokeRect(3,3,506,122);ctx.textAlign='center';ctx.fillStyle='#ddd6be';ctx.font='bold 42px sans-serif';ctx.fillText(title,256,53,480);ctx.font='19px sans-serif';ctx.fillStyle='#b7a97e';ctx.fillText(subtitle,256,97,480);const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const panel=new T.Mesh(new T.PlaneGeometry(4,.95),new T.MeshStandardMaterial({map:tex,roughness:.9,side:T.DoubleSide}));panel.position.set(x,y,z);panel.rotation.y=yaw;group.add(panel);
  }
  function mountainLine(z,color,phase){
   const shape=new T.Shape();shape.moveTo(-145,-3);for(let x=-145;x<=145;x+=10){const height=19+6*Math.sin(x*.037+phase)+3*Math.sin(x*.081-phase);shape.lineTo(x,height);}shape.lineTo(145,-3);shape.closePath();const mesh=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color,side:T.DoubleSide,fog:false}));mesh.position.z=z;group.add(mesh);
  }
  // The concepts place both districts against a wooded river valley. These
  // layers are distant silhouettes, never gameplay collision or a backdrop of
  // the approved artwork itself.
  mountainLine(139,index===1?0x344653:0x78858c,.4);mountainLine(132,index===1?0x293d49:0x65757c,2.1);
  if(index===2){const sky=document.createElement('canvas');sky.width=256;sky.height=256;const ctx=sky.getContext('2d'),gradient=ctx.createLinearGradient(0,0,0,256);gradient.addColorStop(0,'#465a70');gradient.addColorStop(.36,'#768796');gradient.addColorStop(.50,'#d6ada2');gradient.addColorStop(.68,'#87949a');gradient.addColorStop(1,'#465a66');ctx.fillStyle=gradient;ctx.fillRect(0,0,256,256);const map=new T.CanvasTexture(sky);map.colorSpace=T.SRGBColorSpace;const dawn=new T.Mesh(new T.SphereGeometry(100,32,16),new T.MeshBasicMaterial({map,side:T.BackSide,fog:false,toneMapped:false,depthWrite:false,depthTest:false}));dawn.position.set(0,0,-9);dawn.renderOrder=-100;group.add(dawn);}
  box(0,-.07,-9,67,.1,81,'road');
  // Shared glossy patches give the street a wet, broken-up surface without
  // screen-space reflections or collision changes.
  const puddleGeom=new T.CircleGeometry(1,20),puddlePos=puddleGeom.attributes.position;for(let i=1;i<puddlePos.count;i++){const k=1+.17*Math.sin(i*2.1)+.09*Math.cos(i*3.3);puddlePos.setXY(i,puddlePos.getX(i)*k,puddlePos.getY(i)*k);}const puddleMat=new T.MeshStandardMaterial({color:0x819298,roughness:.19,metalness:.25,transparent:true,opacity:.28,depthWrite:false}),puddles=new T.InstancedMesh(puddleGeom,puddleMat,6),puddleRot=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,0,0));
  for(const [i,[x,z,sx,sy]] of [[-4.5,-36,.55,1.1],[4.6,-26,.65,.8],[-4.7,-14,.5,1.4],[4.4,-3,.65,1],[-4.6,8,.5,.8],[4.5,20,.6,1.2]].entries())puddles.setMatrixAt(i,new T.Matrix4().compose(new T.Vector3(x,.015,z),puddleRot,new T.Vector3(sx,sy,1)));puddles.instanceMatrix.needsUpdate=true;puddles.receiveShadow=true;group.add(puddles);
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
  const smokeCanvas=document.createElement('canvas');smokeCanvas.width=128;smokeCanvas.height=256;const smokeCtx=smokeCanvas.getContext('2d');for(const [x,y,r,a] of [[54,210,39,.22],[67,165,48,.19],[50,116,49,.15],[72,67,48,.10]]){const grad=smokeCtx.createRadialGradient(x,y,2,x,y,r);grad.addColorStop(0,`rgba(24,29,30,${a})`);grad.addColorStop(1,'rgba(24,29,30,0)');smokeCtx.fillStyle=grad;smokeCtx.fillRect(x-r,y-r,r*2,r*2);}const smokeTex=new T.CanvasTexture(smokeCanvas);const smokeMat=new T.SpriteMaterial({map:smokeTex,transparent:true,depthWrite:false,opacity:.72});
  function plume(x,z){const sprite=new T.Sprite(smokeMat);sprite.position.set(x,8,z);sprite.scale.set(8,17,1);group.add(sprite);smoke.push({sprite,phase:x+z});}
  function wreck(x,z){
   const c={minX:x-.9,maxX:x+.9,minZ:z-1.9,maxZ:z+1.9,minY:.245,maxY:.795,name:'wrecked vehicle',mapIndex:index,disabled:true};colliders.push(c);own.push(c);
   const placement=new T.Matrix4().makeTranslation(x,0,z);
   for(const part of abandonedCar.parts){const key=part.geometry.uuid+'/'+part.material.uuid;let bucket=prefabs.get(key);if(!bucket){bucket={geometry:part.geometry,material:part.material,matrices:[]};prefabs.set(key,bucket);}bucket.matrices.push(placement.clone().multiply(part.matrix));}
  }
  function skyline(count,z0,spacing){
   // Varied roof lines and sparse warm windows add depth beyond the playable
   // boundary without inserting additional collision or per-building meshes.
   for(let i=0;i<count;i++){const x=-(count-1)*spacing/2+i*spacing+(i%2)*.8,h=7+(i*7%13),z=z0+(i%3)*4,w=spacing*(.56+(i%3)*.10);box(x,h/2,z,w,h,7,'distant');box(x,h+.12,z,w+.3,.24,7.3,'roof');if(i%3===0)box(x+1,h+.85,z,1.1,1.7,1.1,'distant');if(i%4===1){box(x-1,h+1.4,z,.45,2.8,.45,'roof');box(x-1,h+2.85,z,.7,.1,.7,'roof');}for(let row=0;row<2;row++)for(let col=-1;col<=1;col++)if((i+row+col)%3===0)box(x+col*1.4,2.2+row*2.5,z-3.53,.45,.55,.04,'warm');}
  }
  for(const [x,z] of [[-5.7,-18],[5.7,13]])barrel(x,z);
  for(const [x,z,stack] of [[-6.8,-22,2],[6.8,-10,1],[-6.8,11,1],[6.8,22,2]]){for(let y=0;y<stack;y++)box(x,.48+y*.96,z,.96,.96,.96,'crate',true,'supply crate');}
  for(const [x,z,side] of [[-25,-25,1],[25,-25,-1],[-25,15,1],[25,15,-1]])shelter(x,z,side,(index===1?'Containment shelter ':'Gate shelter ')+(doors.length+1));
  if(index===1){
   // A factory compound, perimeter gates and offset workshop lanes.
   // A real checkpoint has a clear center lane, cover and collision on both flanks.
   for(const x of [-6.1,6.1]){box(x,1.1,-12,3.4,2.2,.8,'wall',true,'checkpoint barrier');box(x,2.5,-12,.24,5,.24,'steel',true,'checkpoint pillar');for(const dx of [-1,0,1])box(x+dx,1.16,-12.43,.65,.16,.07,'red');}
   for(const x of [-4.1,4.1])box(x,2.55,-12,.18,5.1,.18,'steel');
   building(-13,-42,14,10,9,'south factory');building(14,-42,14,10,6,'loading depot');
   building(-13,-4,12,16,9,'west workshop');building(13,0,12,18,6,'motor works');
   building(-13,28,12,6,6,'north workshop');building(13,28,12,6,9,'east factory');
   // Broad service shutters and marked lintels are readable at street level;
   // the underlying factory shells remain solid.
   for(const [x,z,side] of [[-6.92,-4,1],[6.92,0,-1]]){box(x,1.6,z,.08,3.1,5.2,'roof');for(let y=.35;y<3;y+=.45)if(side===1||y>2.2)box(x+side*.07,y,z,.06,.04,5,'steel');for(const dz of [-2.65,2.65])box(x+side*.09,1.6,z+dz,.1,3.2,.16,'hazard');box(x+side*.09,3.2,z,.10,.16,5.45,'hazard');facadeSign('MOTOR WORKS','SERVICE BAY / QUARANTINED',x+side*.12,4,z,side*Math.PI/2);if(side<0){box(x+side*.075,1.08,z,.04,2.08,4.7,'bay');for(const dz of [-1.8,-.9,0,.9,1.8])box(x+side*.12,1.05,z+dz,.04,2.1,.045,'steel');box(x+side*.12,1.05,z,.04,.05,4.7,'steel');for(const [dz,height,width] of [[-2,.30,.65],[-1.2,.20,.7],[-.35,.40,.75],[.65,.25,.85],[1.55,.36,.6]]){box(x+side*.14,2.18-height/2,z+dz,.06,height,width,'roof');box(x+side*.17,2.18-height,z+dz,.03,.035,width*.8,'red');}for(const dz of [-2.4,-1.8,1.9,2.3])box(x+side*.13,.025,z+dz,.25,.05,.18,'wall');}}
   plume(-17,24);plume(19,-40);
   // Rooftop ventilation and chimneys give the industrial blocks their own skyline.
   for(const [x,z,h] of [[-16,-44,9],[-10,-5,9],[16,27,9]]){box(x,h+.55,z,2.2,1.1,1.8,'steel');box(x,h+1.6,z,.5,2.2,.5,'roof');box(x,h+2.72,z,.8,.15,.8,'steel');}
   for(const [x,z] of [[-8,-8],[8,2]]){box(x,2.75,z,1.8,.14,4.4,'roof');for(const dz of [-1.9,1.9])box(x+.75,1.4,z+dz,.12,2.8,.12,'steel');box(x,2.85,z,1.9,.08,4.5,'red');}
   for(const x of [-7,7])for(const z of [-31,-13,9,22])box(x,.46,z,2.2,.92,.75,'timber',true,'supply barricade');
   wreck(-4,14);wreck(4,-30);plume(-4,14);skyline(11,64,10);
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
   building(-14,-40,12,14,9,'south apartments');building(14,-40,12,14,6,'south shops');
   building(-13,-2,14,12,6,'dawn market');building(13,-2,14,12,9,'burned block');
   facadeSign('RIVER MARKET','SUPPLIES / EVACUATION ROUTE',-5.92,3.7,-2,Math.PI/2);facadeSign('SIGNAL NINE','CIVIL DEFENCE TRANSMITTER',20,3.6,25,Math.PI);
   plume(18,-3);plume(-18,25);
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
   const sunCanvas=document.createElement('canvas');sunCanvas.width=sunCanvas.height=128;const sunCtx=sunCanvas.getContext('2d'),sunGlow=sunCtx.createRadialGradient(64,64,2,64,64,64);sunGlow.addColorStop(0,'rgba(255,240,201,.96)');sunGlow.addColorStop(.24,'rgba(255,220,180,.82)');sunGlow.addColorStop(.46,'rgba(255,195,157,.28)');sunGlow.addColorStop(1,'rgba(255,190,150,0)');sunCtx.fillStyle=sunGlow;sunCtx.fillRect(0,0,128,128);const sunTex=new T.CanvasTexture(sunCanvas);sunTex.colorSpace=T.SRGBColorSpace;const sun=new T.Sprite(new T.SpriteMaterial({map:sunTex,transparent:true,depthWrite:false,fog:false,toneMapped:false}));sun.position.set(-12,19,100);sun.scale.set(12,12,1);group.add(sun);
   // A single repeating, softly streaked water surface replaces the flat metal
   // slab; it remains beyond the solid gate and adds no gameplay collision.
   const waterCanvas=document.createElement('canvas');waterCanvas.width=waterCanvas.height=256;const wc=waterCanvas.getContext('2d');wc.fillStyle='#71878c';wc.fillRect(0,0,256,256);for(let i=0;i<95;i++){const x=(i*79)%256,y=(i*43)%256;wc.strokeStyle=i%4?'rgba(194,207,202,.18)':'rgba(236,196,166,.24)';wc.lineWidth=i%7===0?2:1;wc.beginPath();wc.moveTo(x,y);wc.lineTo(Math.min(256,x+8+(i%6)*5),y+Math.sin(i)*1.2);wc.stroke();}const waterTex=new T.CanvasTexture(waterCanvas);waterTex.colorSpace=T.SRGBColorSpace;waterTex.wrapS=waterTex.wrapT=T.RepeatWrapping;waterTex.repeat.set(5,3);const water=new T.Mesh(new T.PlaneGeometry(110,60),new T.MeshStandardMaterial({map:waterTex,color:0x87989a,roughness:.38,metalness:.15}));water.rotation.x=-Math.PI/2;water.position.set(0,-.63,60);water.receiveShadow=true;group.add(water);
   box(0,-.15,87,110,.3,2,'distant');const treeGeometry=new T.ConeGeometry(1,1,7),treeMaterial=new T.MeshBasicMaterial({color:0xffffff}),trees=new T.InstancedMesh(treeGeometry,treeMaterial,96);for(let i=0;i<48;i++){const x=-54+i*2.3+Math.sin(i*2.3)*.75,z=82+(i%5)*1.5,h=3.8+(i*7%9)*.55,r=1.15+(i%3)*.22,color=new T.Color(i%3===0?0x405658:i%3===1?0x536966:0x4b5e60);trees.setMatrixAt(i*2,new T.Matrix4().compose(new T.Vector3(x,h*.38,z),new T.Quaternion(),new T.Vector3(r,h*.65,r)));trees.setColorAt(i*2,color);trees.setMatrixAt(i*2+1,new T.Matrix4().compose(new T.Vector3(x+.08,h*.70,z),new T.Quaternion(),new T.Vector3(r*.68,h*.60,r*.68)));trees.setColorAt(i*2+1,color);}trees.instanceMatrix.needsUpdate=true;trees.instanceColor.needsUpdate=true;trees.computeBoundingSphere();group.add(trees);
   for(const [z0,z1] of [[30,42],[49,56]]){box(0,-.1,(z0+z1)/2,8,.5,z1-z0,'wall');for(const x of [-4,4]){box(x,.3,(z0+z1)/2,.4,.6,z1-z0,'steel');beam([x,.5,z0],[x,4.8,z0]);beam([x,.5,z1],[x,4.8,z1]);beam([x,4.8,z0],[x,4.8,z1]);for(let z=z0;z<z1;z+=4){const end=Math.min(z+4,z1);beam([x,.5,z],[x,4.8,end],.12);beam([x,4.8,z],[x,.5,end],.12);}}}
  }
  for(const [mat,matrices] of buckets){const mesh=new T.InstancedMesh(cube,palette[mat],matrices.length);mesh.name=group.name+' / '+mat;matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=mat!=='road';mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);}
  for(const b of prefabs.values()){const mesh=new T.InstancedMesh(b.geometry,b.material,b.matrices.length);mesh.name=group.name+' / facade';b.matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();group.add(mesh);}
  group.visible=false;maps.push({group,colliders:own,doors,shelters,update(dt){time+=dt;for(const f of fires){const flicker=.88+Math.sin(time*11+f.phase)*.09+Math.sin(time*17+f.phase)*.03;f.light.intensity=13*flicker;f.flame.scale.y=1.35*flicker;}for(const p of smoke)p.sprite.position.x+=Math.sin(time*.35+p.phase)*dt*.035;}});
 }
 make(1);make(2);return maps;
}
