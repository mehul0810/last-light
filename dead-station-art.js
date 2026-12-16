import {applyWorldSurface} from './world-surfaces.js';

const EXTENT = {x0:-33.5,z0:-50,w:67,d:81};
const SIZE = 128;
// Static spill is baked into one small atlas, not evaluated by a light for
// every pixel. The pools correspond to visible fixtures over the crossovers.
const FIXTURES = [[-18,-36],[0,-36],[20,-36],[-20,-8],[0,-8],[20,-8],[-20,22],[0,22],[20,22]];
export function stationSpill(x,z) {
 let r=.13,g=.19,b=.24;
 for (const [cx,cz] of FIXTURES) {
  const warm=cx===0&&cz===-8;
  const reach=Math.max(0,1-Math.hypot((x-cx)/(warm?10:8),(z-cz)/(warm?8:6)))**2;
  r+=reach*(warm?.95:.25);g+=reach*(warm?.53:.41);b+=reach*(warm?.17:.60);
 }
 return [r,g,b];
}
function createAtlas(T) {
 const {x0,z0,w,d}=EXTENT,bytes=new Uint8Array(SIZE*SIZE*4);
 for(let j=0;j<SIZE;j++)for(let i=0;i<SIZE;i++) {
  const rgb=stationSpill(x0+w*(i+.5)/SIZE,z0+d*(j+.5)/SIZE),k=(j*SIZE+i)*4;
  for(let c=0;c<3;c++)bytes[k+c]=Math.round(Math.min(1,rgb[c])*255);
  bytes[k+3]=255;
 }
 const atlas=new T.DataTexture(bytes,SIZE,SIZE,T.RGBAFormat);
 atlas.name='Dead Station static practical light atlas';atlas.channel=1;
 atlas.minFilter=atlas.magFilter=T.LinearFilter;atlas.needsUpdate=true;
 return atlas;
}

export function createDeadStationArt(T,{group,sector,materials,metal}) {
 const art=new T.Group();art.name='Dead Station / rolling stock and practicals';group.add(art);
 const owned=new Set(),batches=new Map(),surfaces=[];
 const own=a=>(owned.add(a),a),atlas=own(createAtlas(T));
 const cube=own(new T.BoxGeometry(1,1,1)),wheel=own(new T.CylinderGeometry(.5,.5,1,14));
 const qWheel=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/2);
 const profile=new T.Shape();
 profile.moveTo(-.45,-.5);profile.lineTo(.45,-.5);profile.lineTo(.5,-.22);profile.lineTo(.5,.29);
 profile.quadraticCurveTo(.48,.48,.34,.5);profile.lineTo(-.34,.5);profile.quadraticCurveTo(-.48,.48,-.5,.29);profile.lineTo(-.5,-.22);profile.closePath();
 const hull=own(new T.ExtrudeGeometry(profile,{depth:1,bevelEnabled:false,curveSegments:6}));hull.translate(0,0,-.5);
 const mat=(color,roughness,metalness=0,extra={})=>own(new T.MeshStandardMaterial({color,roughness,metalness,...extra}));
 const concrete=materials.concrete,paintMaps=concrete?.map?{map:concrete.map,roughnessMap:concrete.roughnessMap,bumpMap:concrete.map,bumpScale:.028}:{};
 const enamelMaps=metal?.enamel?{map:metal.enamel,bumpMap:metal.enamel,bumpScale:.018}:paintMaps;
 const shell=applyWorldSurface(mat(0xb5b1a4,.67,.18,enamelMaps),{tileMeters:2.8});
 const flange=applyWorldSurface(mat(0x5b6669,.66,.42,paintMaps),{tileMeters:.9});
 const rubber=mat(0x202628,.87),glass=mat(0x3e545a,.25,.3,{envMapIntensity:1.15});
 const band=applyWorldSurface(mat(0x9a3e30,.77,.12,enamelMaps),{tileMeters:2.0}),cream=mat(0xc7ba9b,.81);
 const track=mat(0x292b2c,.98),sleepers=applyWorldSurface(mat(0x59524b,.99,0,paintMaps),{tileMeters:.7});
 const deck=applyWorldSurface(mat(0xa09f97,.95,0,{...paintMaps,normalMap:concrete?.normalMap||null,normalScale:new T.Vector2(.64,.64),lightMap:atlas,lightMapIntensity:2.25}),{tileMeters:2.6});
 const plate=applyWorldSurface(mat(metal?.tread?0xc3bca8:0x6c7471,.78,.4,{...(metal?.tread||paintMaps),lightMap:atlas,lightMapIntensity:2.5}),{tileMeters:.62});
 const tactile=mat(0xbba15b,.92,0,{emissive:0x62502a,emissiveIntensity:.23});
 const cold=mat(0xc8e0e4,.55,0,{emissive:0x94d1ec,emissiveIntensity:1.55});
 const amber=mat(0xf0c587,.55,0,{emissive:0xff8727,emissiveIntensity:2});
 const red=mat(0x8a4e47,.72,0,{emissive:0x8e291d,emissiveIntensity:.55});
 function instance(name,g,m,x,y,z,w,h,d,q=new T.Quaternion(),shadow=false,tint=null) {
  let batch=batches.get(name);
  if(!batch){batch={g,m,shadow,items:[]};batches.set(name,batch);}
  batch.items.push({matrix:new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d)),tint});
 }
 const box=(name,m,x,y,z,w,h,d)=>instance(name,cube,m,x,y,z,w,h,d);
 function surface(name,m,x,y,z,w,d) {
  const g=own(new T.PlaneGeometry(w,d));g.rotateX(-Math.PI/2);
  const pos=g.attributes.position,uv=new Float32Array(pos.count*2);
  for(let i=0;i<pos.count;i++){uv[i*2]=(x+pos.getX(i)-EXTENT.x0)/EXTENT.w;uv[i*2+1]=(z+pos.getZ(i)-EXTENT.z0)/EXTENT.d;}
  g.setAttribute('uv1',new T.BufferAttribute(uv,2));
  const mesh=new T.Mesh(g,m);mesh.name=name;mesh.position.set(x,y,z);mesh.receiveShadow=true;art.add(mesh);surfaces.push(mesh);
 }
 for(const x of [-20,0,20]) {
  surface('Concrete platform',deck,x,.014,-8,12,72);
  for(const side of [-1,1]) {
   const edge=x+side*5.67;
   box('Platform lips',flange,x+side*5.99,-.002,-8,.14,.042,72);
   box('Tactile edges',tactile,edge,.026,-8,.14,.012,72);
   for(let z=-42;z<28;z+=.72)box('Tactile edges',tactile,edge-side*.18,.026,z,.17,.012,.09);
  }
 }
 for(const x of [-10,10]) {
  box('Track bed',track,x,.006,-8,6,.018,72);
  for(const dx of [-1.5,1.5]) {
   box('Rail steel',flange,x+dx,.056,-8,.115,.067,72);
   box('Rail steel',flange,x+dx,.095,-8,.14,.018,72);
  }
  for(let z=-43;z<28;z+=.8)box('Sleepers',sleepers,x,.035,z,4,.038,.2);
 }
 for(const z of [-36,-8,22]) {
  surface('Diamond-plate crossover',plate,0,.116,z,49,4);
  for(const dz of [-1.77,1.77])for(let x=-23;x<24;x+=1.4)box('Tactile edges',tactile,x,.123,z+dz,.67,.012,.13);
  for(const x of [-21,0,21]) {
   const height=x===0?4.65:4.0;
   box('Canopy fascia',flange,x,height,z,8,.19,6.7);
   for(const dx of [-3.1,3.1])box('Canopy fascia',flange,x+dx,height-.18,z,.17,.24,6.65);
   for(const dz of [-2.35,0,2.35])box('Canopy fascia',flange,x,height-.15,z+dz,7.95,.13,.14);
   for(const dz of [-1.45,1.45])box('Recessed luminaires',rubber,x,height-.225,z+dz,2.5,.12,.24);
   for(const dz of [-1.45,1.45]) {
    const warm=x===0&&z===-8;
    box(warm?'Amber emergency lenses':'Cool fluorescent lenses',warm?amber:cold,x,height-.29,z+dz,2.14,.055,.135);
   }
  }
 }
 // Keep each car detail inside the original solid train footprint. Distinct
 // end caps, doors, glazing, bogies and roof vents read from player eye level.
 for(const [i,[x,z,w,,d]] of sector.props.entries()) {
  const bodyW=w*.91,side=bodyW*.5,end=d*.4725;
  instance('Rolled car shells',hull,shell,x,1.425,z,bodyW,1.88,d*.94,new T.Quaternion(),true,new T.Color(i===0?0xece6d9:i===1?0xc7d1cd:i===2?0xe1d9cf:0xd4d7d6));
  box('Underframe',rubber,x,.47,z,bodyW*.86,.29,d*.932);
  box('Rail steel',flange,x,2.334,z,bodyW*.70,.049,d*.78);
  for(const dz of [-d*.27,0,d*.27]) {
   box('Canopy fascia',flange,x,2.36,z+dz,1.65,.048,.82);
   for(let l=-3;l<=3;l++)box('Underframe',rubber,x+l*.193,2.385,z+dz,.105,.019,.56);
  }
  for(const s of [-1,1]) {
   const sx=x+s*side;
   box('Weathered transit stripe',band,sx,1.07,z,.07,.26,d*.93);
   box('Car data plates',cream,sx+s*.041,1.025,z+d*(i%2?.31:-.31),.014,.10,.53);
   for(const dz of [-.37,-.29,-.14,-.055,.055,.14,.29,.37]) {
    box('Window gaskets',rubber,sx+s*.019,1.62,z+d*dz,.08,.54,.99);
    box('Dusky safety glazing',glass,sx+s*.063,1.64,z+d*dz,.025,.421,.868);
    box('Rail steel',flange,sx+s*.077,1.856,z+d*dz,.035,.038,.934);
   }
   for(const dz of [-.217,.217]) {
    const cz=z+d*dz;
    box('Door recesses',rubber,sx+s*.025,1.31,cz,.09,1.51,1.45);
    for(const n of [-1,1]){
     box('Pressed door panels',shell,sx+s*.078,1.31,cz+n*.351,.033,1.4,.645);
     box('Window gaskets',rubber,sx+s*.10,1.65,cz+n*.351,.035,.52,.31);
     box('Dusky safety glazing',glass,sx+s*.122,1.65,cz+n*.351,.014,.425,.245);
     box('Rail steel',flange,sx+s*.114,1.25,cz+n*.13,.034,.12,.055);
    }
    box('Rail steel',flange,sx+s*.081,.556,cz,.18,.045,1.48);
   }
   for(const dz of [-.35,-.27,.27,.35]) {
    instance('Car wheelsets',wheel,rubber,x+s*bodyW*.35,.39,z+d*dz,.53,.19,.53,qWheel);
    instance('Wheel hubs',wheel,flange,x+s*bodyW*.39,.39,z+d*dz,.25,.095,.25,qWheel);
   }
   for(const dz of [-.32,.32])box('Underframe',rubber,x+s*bodyW*.27,.54,z+d*dz,.76,.43,2.23);
  }
  for(const sign of [-1,1]) {
   const ez=z+sign*end;
   box('Pressed door panels',shell,x,1.33,ez,2.9,1.59,.13);
   box('Window gaskets',rubber,x,1.70,ez+sign*.08,2.84,.57,.08);
   for(const dx of [-.72,.72])box('Dusky safety glazing',glass,x+dx,1.72,ez+sign*.128,1.25,.43,.038);
   box('Weathered transit stripe',band,x,1.07,ez+sign*.083,3.36,.26,.064);
   for(const dx of [-1.26,1.26]) {
    box('Window gaskets',rubber,x+dx,.86,ez+sign*.12,.34,.23,.13);
    box('Unpowered marker lenses',red,x+dx,.86,ez+sign*.189,.25,.148,.029);
   }
   box('Underframe',rubber,x,.46,ez+sign*.18,.65,.26,.38);
  }
 }
 for(const [name,batch] of batches) {
  const mesh=new T.InstancedMesh(batch.g,batch.m,batch.items.length);mesh.name=name;
  batch.items.forEach(({matrix,tint},i)=>{mesh.setMatrixAt(i,matrix);if(tint)mesh.setColorAt(i,tint);});
  mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=batch.shadow;mesh.receiveShadow=true;mesh.computeBoundingSphere();art.add(mesh);
 }
 return {diagnostics:{batches:batches.size,surfaces:surfaces.length,bakedTextureBytes:SIZE*SIZE*4,worldLights:0},dispose(){group.remove(art);art.traverse(o=>{if(o.isInstancedMesh)o.dispose();});for(const resource of owned)resource.dispose();}};
}
