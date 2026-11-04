import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
// Original modest-poly articulated people and dogs. No external character download.
// Civilian parts are instanced across the crowd (four draw calls), not 20+ calls per person.
export function createCharacterFactory(T,{houndTexture=null}={}){
  const geometry={round:new T.SphereGeometry(1,10,8),limb:new T.CylinderGeometry(.85,1,1,8),box:new T.BoxGeometry(1,1,1),cone:new T.ConeGeometry(1,1,8)};
  const material=new T.MeshStandardMaterial({color:0xffffff,roughness:.83});
  function part(parent,shape,color,scale,position){const mesh=new T.Mesh(geometry[shape],material);mesh.scale.set(...scale);mesh.position.set(...position);mesh.userData.tint=new T.Color(color);mesh.castShadow=true;parent.add(mesh);return mesh;}
  const pivot=(parent,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
  function human(index=0){
    const root=new T.Group(),body=pivot(root,0,0,0),skin=[0xc78c69,0x8b5a3e,0xdfb694,0xa76f4e,0xe2c1a0][index%5],coat=[0x526873,0x8e7253,0x51634b,0x6b4e55,0xb6b3a1,0x394759][index%6],pants=[0x303c47,0x45443a,0x4a3d35][index%3],hair=[0x251d18,0x594331,0x9a8a72,0x16191b][index%4];
    const height=.93+(index%5)*.035;root.scale.set(height*(index%3===0?1.08:.98),height,height);
    part(body,'round',coat,[.255,.34,.145],[0,1.15,0]);part(body,'round',pants,[.22,.17,.14],[0,.86,0]);
    part(body,'box',0x30332c,[.39,.035,.255],[0,.89,0]);part(body,'box',0xaaa69c,[.035,.038,.018],[0,.89,.14]);
    part(body,'limb',skin,[.072,.13,.072],[0,1.48,0]);
    const head=pivot(body,0,1.66,0);part(head,'round',skin,[.135,.19,.135],[0,0,0]);
    part(head,'round',skin,[.034,.044,.055],[0,-.014,.127]); // nose and jaw
    part(head,'round',skin,[.097,.071,.10],[0,-.12,.032]);
    part(head,'round',hair,[.14,.095,.14],[0,.13,-.01]);
    if(index%3===0)part(head,'round',hair,[.12,.14,.075],[0,.025,-.105]);
    for(const side of [-1,1]){part(head,'round',skin,[.025,.048,.025],[side*.133,-.016,-.01]);part(head,'round',0xc9c3af,[.031,.013,.013],[side*.052,.024,.124]);part(head,'round',0x292924,[.010,.011,.009],[side*.052,.023,.136]);part(head,'box',hair,[.058,.012,.016],[side*.052,.049,.128]);}
    part(head,'round',0x794c41,[.038,.009,.012],[0,-.079,.121]);
    // Jacket front, collars, breast pockets and seams make silhouettes readable at street distance.
    part(body,'box',0xaaa391,[.013,.49,.016],[0,1.16,.148]);
    for(const side of [-1,1]){const collar=part(body,'box',coat,[.09,.10,.023],[side*.062,1.414,.12]);collar.rotation.z=side*.35;part(body,'box',coat,[.09,.10,.018],[side*.13,1.24,.146]);}
    const arms=[],legs=[],feet=[];
    for(const side of [-1,1]){
      const shoulder=pivot(body,side*.255,1.38,0),elbow=pivot(shoulder,0,-.285,0),hand=pivot(elbow,0,-.26,0);
      part(shoulder,'limb',coat,[.082,.29,.078],[0,-.145,0]);part(elbow,'limb',coat,[.062,.26,.06],[0,-.13,0]);part(hand,'round',skin,[.052,.075,.034],[0,-.025,0]);part(hand,'round',skin,[.021,.04,.027],[-side*.04,-.01,.022]);arms.push({shoulder,elbow});
      const hip=pivot(body,side*.115,.84,0),knee=pivot(hip,0,-.39,0);
      part(hip,'limb',pants,[.105,.39,.10],[0,-.195,0]);part(knee,'limb',pants,[.075,.34,.073],[0,-.17,0]);feet.push(part(knee,'round',0x292b28,[.088,.068,.15],[0,-.33,.055]));legs.push({hip,knee});
    }
    if(index%4===1){part(body,'box',0x796f48,[.31,.37,.15],[0,1.20,-.19]);for(const side of [-1,1])part(body,'box',0x6a6040,[.036,.4,.028],[side*.16,1.22,.139]);}
    return {root,body,head,arms,legs,feet,kind:'person',index,phase:index*1.71};
  }
  function dog(index=0,infected=false){
    if(infected)return infectedDog(index);
    const root=new T.Group(),body=pivot(root,0,0,0),fur=infected?0x716b4b:[0x94724c,0x48413a,0xb5a58a][index%3],dark=0x292a25;
    part(body,'round',fur,[.20,.23,.42],[0,.56,0]);part(body,'round',fur,[.17,.23,.18],[0,.65,.31]);
    const head=pivot(body,0,.78,.39);part(head,'round',fur,[.14,.16,.17],[0,0,0]);part(head,'round',fur,[.09,.078,.15],[0,-.044,.16]);part(head,'round',dark,[.07,.04,.04],[0,-.025,.28]);
    for(const side of [-1,1]){const ear=part(head,'cone',dark,[.07,.19,.07],[side*.105,.145,-.02]);ear.rotation.z=-side*.23;part(head,'round',infected?0x9d6339:dark,[.018,.018,.014],[side*.107,.018,.107]);}
    const legs=[];for(const side of [-1,1])for(const z of [-.27,.27]){const hip=pivot(body,side*.14,.51,z),knee=pivot(hip,0,-.21,0);part(hip,'limb',fur,[.056,.22,.053],[0,-.11,0]);part(knee,'limb',fur,[.033,.22,.033],[0,-.11,0]);part(knee,'round',dark,[.047,.034,.075],[0,-.23,.035]);legs.push({hip,knee});}
    const tail=pivot(body,0,.65,-.37);const tip=part(tail,'limb',fur,[.04,.36,.04],[0,.10,-.12]);tip.rotation.x=-.7;
    const rig={root,body,head,legs,tail,arms:[],kind:'animal',index,phase:index*1.71};root.userData.rig=rig;return rig;
  }
  // Shared vertex-coloured meshes give infected hounds a lean canine profile.
  // One mesh per moving section keeps animated packs bounded in draw calls.
  let infectedParts=null;const furCanvas=document.createElement('canvas');furCanvas.width=furCanvas.height=256;const furContext=furCanvas.getContext('2d'),furPixels=furContext.createImageData(256,256);let furSeed=71213;for(let y=0;y<256;y++)for(let x=0;x<256;x++){furSeed=(Math.imul(furSeed,1664525)+1013904223)>>>0;const grain=((furSeed>>>24)-128)*.17+Math.sin(y*1.4+x*.13)*5,value=Math.max(125,Math.min(230,190+grain)),i=(y*256+x)*4;furPixels.data[i]=value;furPixels.data[i+1]=value;furPixels.data[i+2]=value;furPixels.data[i+3]=255;}furContext.putImageData(furPixels,0,0);const furTexture=new T.CanvasTexture(furCanvas);furTexture.colorSpace=T.SRGBColorSpace;const infectedMaterial=new T.MeshStandardMaterial({color:0xffffff,map:houndTexture||furTexture,vertexColors:true,roughness:.96});
  // Broken patches and fine streaks remain visible at gameplay distance; they
  // share one map across the whole pack rather than allocating per animal.
  furContext.fillStyle='#b77b72';for(const [x,y,rx,ry] of [[42,65,24,38],[159,115,35,22],[232,43,18,28],[83,216,29,15]]){furContext.beginPath();furContext.ellipse(x,y,rx,ry,-.45,0,Math.PI*2);furContext.fill();furContext.strokeStyle='#694640';furContext.lineWidth=2;for(let i=-2;i<=2;i++){furContext.beginPath();furContext.moveTo(x-rx*.7,y+i*5);furContext.lineTo(x+rx*.7,y+i*5-7);furContext.stroke();}}furTexture.needsUpdate=true;
  function infectedDog(index){
    if(!infectedParts){
      const make=(pieces)=>{const parts=pieces.map(({shape='sphere',scale,position,rotation=[0,0,0],color,patch=false})=>{
        let g;if(shape==='body'){const rings=[[-1,.13,.20],[-.88,.48,.54],[-.7,.68,.72],[-.48,.72,.76],[-.25,.61,.68],[0,.61,.70],[.25,.78,.84],[.5,.9,.96],[.72,.8,.88],[.9,.52,.64],[1,.17,.3]],n=24,vertices=[],uv=[],indices=[];for(let r=0;r<rings.length;r++){const [z,rx,ry]=rings[r];for(let j=0;j<=n;j++){const a=j/n*Math.PI*2;const dorsal=Math.sin(a)>0?1.04:.9,belly=(r>2&&r<6&&Math.sin(a)<0)?-.08:0;vertices.push(Math.cos(a)*rx,Math.sin(a)*ry*dorsal+belly,z);uv.push(j/n,r/(rings.length-1));}}for(let r=0;r<rings.length-1;r++)for(let j=0;j<n;j++){const a=r*(n+1)+j,b=a+n+1;indices.push(a,a+1,b,b,a+1,b+1);}g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();}else g=shape==='cone'?new T.ConeGeometry(1,1,8):shape==='cylinder'?new T.CylinderGeometry(.72,1,1,10):new T.SphereGeometry(1,12,8);
        g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...position),new T.Quaternion().setFromEuler(new T.Euler(...rotation)),new T.Vector3(...scale)));
        const pos=g.getAttribute('position'),colors=new Float32Array(pos.count*3),base=new T.Color(color),dark=new T.Color(0x272c2a),wound=new T.Color(0x753b34),c=new T.Color();
        for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),noise=Math.sin(x*31+y*17+z*23)*Math.sin(x*13-z*19);c.copy(base);if(patch&&noise>.75)c.lerp(wound,.58);else if(patch&&noise<-.35)c.lerp(dark,.55);colors[i*3]=c.r;colors[i*3+1]=c.g;colors[i*3+2]=c.b;}
        g.setAttribute('color',new T.BufferAttribute(colors,3));return g;});const merged=mergeGeometries(parts);for(const part of parts)part.dispose();merged.computeBoundingSphere();return merged;};
      infectedParts={
        torso:make([{shape:'body',scale:[.18,.20,.46],position:[0,.60,-.015],color:0xc0beb0,patch:true}]),
        head:make([{scale:[.11,.12,.20],position:[0,-.07,-.11],rotation:[-.3,0,0],color:0x55574f,patch:true},{scale:[.10,.115,.145],position:[0,0,0],color:0x9b9c8d,patch:true},{shape:'cylinder',scale:[.078,.25,.075],position:[0,-.025,.16],rotation:[Math.PI/2,0,0],color:0xb0afa0,patch:true},{scale:[.073,.025,.13],position:[0,-.085,.17],rotation:[.12,0,0],color:0x302d2a},{scale:[.025,.018,.027],position:[0,-.012,.285],color:0x1c211f},...[-1,1].flatMap(side=>[{shape:'cone',scale:[.042,.14,.05],position:[side*.071,.125,-.035],rotation:[0,0,-side*.18],color:0x373b37},{scale:[.008,.007,.009],position:[side*.084,.018,.085],color:0x897964},...[-1,0,1].map(i=>({shape:'cone',scale:[.006,.024,.006],position:[side*.052,-.071,.17+i*.035],rotation:[Math.PI,0,0],color:0xb6ad96}))])]),
        upperFront:make([{shape:'cylinder',scale:[.052,.24,.05],position:[0,-.12,0],color:0xa3a497,patch:true}]),
        upperRear:make([{scale:[.075,.13,.09],position:[0,-.075,0],rotation:[-.23,0,0],color:0xa3a497,patch:true},{shape:'cylinder',scale:[.043,.19,.045],position:[0,-.145,-.025],rotation:[-.28,0,0],color:0xa3a497,patch:true}]),
        lower:make([{shape:'cylinder',scale:[.027,.23,.028],position:[0,-.115,0],color:0x9b9e90,patch:true},{scale:[.048,.027,.082],position:[0,-.225,.035],color:0x292e2a}]),
        tail:make([{shape:'cylinder',scale:[.027,.30,.028],position:[0,-.13,-.07],rotation:[-.40,0,0],color:0x42453f,patch:true}])
      };
    }
    const root=new T.Group(),body=pivot(root,0,0,0);root.name='Infected hound';
    function mesh(parent,part){const m=new T.Mesh(infectedParts[part],infectedMaterial);m.castShadow=true;parent.add(m);return m;}
    mesh(body,'torso');const head=pivot(body,0,.72,.36);mesh(head,'head');
    const legs=[];for(const side of [-1,1])for(const z of [-.28,.24]){const hip=pivot(body,side*.135,.49,z),knee=pivot(hip,0,-.23,0);mesh(hip,z<0?'upperRear':'upperFront');mesh(knee,'lower');legs.push({hip,knee,phaseSign:side*(z>0?-1:1)});}
    const tail=pivot(body,0,.67,-.38);mesh(tail,'tail');const rig={root,body,head,legs,tail,arms:[],kind:'animal',infected:true,index,phase:index*1.71};root.userData.rig=rig;return rig;
  }
  function animate(rig,{speed=0,state='walk',infection=0,time=0,angle=0,dt=1/60}={}){
    const hide=state==='hide'||state==='wounded'&&speed===0,run=speed>2.2,cycle=time*(run?11:6.5)+rig.phase,stride=Math.sin(cycle)*(speed>.1?(run?.85:.46):.015),lift=Math.abs(Math.cos(cycle));
    const turn=Math.atan2(Math.sin(angle-rig.root.rotation.y),Math.cos(angle-rig.root.rotation.y));rig.root.rotation.y+=turn*Math.min(1,dt*9);
    rig.body.position.y=hide?(rig.kind==='animal'?-.15:-.46):(speed>.1?lift*(run?.055:.025):Math.sin(time*2+rig.phase)*.006);
    rig.body.rotation.x=hide?.24:infection>.0?.15:run?.13:0;
    rig.head.rotation.y=state==='flee'?Math.sin(time*1.4+rig.phase)*.65:Math.sin(time*.6+rig.phase)*.12;
    rig.head.rotation.x=infection>0?.13:hide?-.15:0;
    rig.legs.forEach(({hip,knee,phaseSign},i)=>{const side=phaseSign??(i%2?1:-1);hip.rotation.x=hide?-1.0:stride*side*(rig.infected?.72:1);knee.rotation.x=hide?1.65:Math.max(0,-stride*side)*(rig.infected?.8:run?1.3:.8);});
    rig.arms.forEach(({shoulder,elbow},i)=>{shoulder.rotation.x=hide?-.8:-stride*(i?1:-1);shoulder.rotation.z=(i?1:-1)*.08;elbow.rotation.x=hide?-1.1:run?-1.15:-.25;});
    if(rig.tail)rig.tail.rotation.z=Math.sin(time*(run?8:3)+rig.phase)*(rig.infected?.05:.2);
    rig.root.updateMatrixWorld(true);
    if(rig.feet){let lowest=Infinity;for(const foot of rig.feet)lowest=Math.min(lowest,new T.Box3().setFromObject(foot).min.y);if(lowest<rig.root.position.y){rig.body.position.y+=(rig.root.position.y-lowest)/rig.root.scale.y;rig.root.updateMatrixWorld(true);}}
    if(rig.kind==='animal'&&state==='attack'){rig.head.rotation.x=-.25;rig.body.position.z=.08*Math.sin(time*15);}
    if(rig.kind==='animal'&&state==='dead'){rig.body.rotation.z=1.4;rig.body.position.y=-.25;}
  }
  function batch(rigs,scene){
    const groups=new Map();for(const rig of rigs)rig.root.traverse(o=>{if(!o.isMesh)return;const key=o.geometry.uuid;if(!groups.has(key))groups.set(key,[]);groups.get(key).push({rig,part:o});});
    const batches=[];for(const entries of groups.values()){const mesh=new T.InstancedMesh(entries[0].part.geometry,material,entries.length);mesh.name='Instanced civilian anatomy';mesh.castShadow=true;mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);entries.forEach((e,i)=>mesh.setColorAt(i,e.part.userData.tint));scene.add(mesh);batches.push({mesh,entries});}
    const hidden=new T.Matrix4().makeScale(0,0,0);
    return {calls:batches.length,update(){for(const {mesh,entries} of batches){entries.forEach(({rig,part},i)=>mesh.setMatrixAt(i,rig.root.visible?part.matrixWorld:hidden));mesh.instanceMatrix.needsUpdate=true;}},dispose(){for(const {mesh}of batches){scene.remove(mesh);mesh.dispose();}}};
  }
  function dispose(release=asset=>asset?.dispose?.()){for(const g of Object.values(geometry))release(g);for(const g of Object.values(infectedParts||{}))release(g);release(material);release(infectedMaterial);release(furTexture);}
  return {human,dog,animate,batch,material,geometry,dispose};
}

export function createKnife(T){
  const root=new T.Group(),steel=new T.MeshStandardMaterial({color:0xc3c8c7,metalness:.86,roughness:.27}),grip=new T.MeshStandardMaterial({color:0x383e38,roughness:.95});
  const shape=new T.Shape();shape.moveTo(-.022,0);shape.lineTo(.022,0);shape.lineTo(.024,.15);shape.lineTo(0,.25);shape.lineTo(-.021,.17);shape.closePath();
  const blade=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.005,bevelEnabled:true,bevelSize:.003,bevelThickness:.002,bevelSegments:1,steps:1}),steel);blade.position.y=.035;root.add(blade);
  const handle=new T.Mesh(new T.CylinderGeometry(.022,.025,.14,8),grip);handle.position.y=-.045;root.add(handle);
  for(let i=0;i<5;i++){const ring=new T.Mesh(new T.TorusGeometry(.024,.0025,4,8),steel);ring.rotation.x=Math.PI/2;ring.position.y=-.09+i*.024;root.add(ring);}
  const guard=new T.Mesh(new T.BoxGeometry(.09,.015,.025),steel);guard.position.y=.025;root.add(guard);return {scene:root,animations:[]};
}
