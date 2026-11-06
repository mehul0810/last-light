// Original abandoned sedan prefab. Every map borrows these shared parts for
// instancing; collision and navigation remain the owning map's responsibility.
export function createAbandonedCar(T){
 const geometry=(vertices,indices,colors,uvs)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));if(uvs)g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;};
 // The bottom edge rises around each tire: these are open wheel arches rather
 // than wheels attached to a solid rectangular slab. The narrower lower sill,
 // shoulder bevel and mildly buckled hood retain a convincing metal shell.
 const stations=[[-1.85,.62,.38,.53],[-1.49,.79,.29,.68],[-1.34,.82,.55,.73],[-1.10,.84,.66,.76],[-.86,.85,.55,.78],[-.71,.85,.27,.78],[.69,.85,.27,.76],[.84,.84,.55,.74],[1.08,.83,.66,.72],[1.32,.80,.55,.67],[1.49,.77,.29,.63],[1.83,.60,.39,.48]];
 const vertices=[],colors=[],uvs=[],indices=[];
 for(let i=0;i<stations.length;i++){
  const [z,w,lo,hi]=stations[i];
  for(const [x,y]of [[-w+.045,lo],[w-.045,lo],[-w,hi-.035],[w,hi-.035],[-w+.045,hi],[w-.045,hi]]){
   const dent=i===4&&x<0&&y>=hi-.035?.032:0;vertices.push(x,y-dent,z);uvs.push((z+1.85)/3.68,Math.max(0,(y-.25)/.55));
   const worn=i===1||i===10;colors.push(worn?.89:1,worn?.83:.99,worn?.74:.96);
  }
 }
 for(let i=0;i<stations.length-1;i++){
  const a=i*6,b=(i+1)*6;
  for(const [l,r]of [[0,1],[2,0],[1,3],[4,2],[3,5],[5,4]])indices.push(a+l,a+r,b+r,a+l,b+r,b+l);
 }
 indices.push(0,2,4,0,4,5,0,5,1,1,5,3);const end=(stations.length-1)*6;
 indices.push(end,end+4,end+2,end,end+5,end+4,end,end+1,end+5,end+1,end+3,end+5);
 const shell=geometry(vertices,indices,colors,uvs),body=shell.toNonIndexed();shell.dispose();
 // Separate planar UVs per face keep rust patches coherent on hood/roof and
 // doors instead of stretching a single horizontal texture row into stripes.
 const bp=body.attributes.position,bu=body.attributes.uv;
 for(let i=0;i<bp.count;i+=3){const a=new T.Vector3().fromBufferAttribute(bp,i),b=new T.Vector3().fromBufferAttribute(bp,i+1),c=new T.Vector3().fromBufferAttribute(bp,i+2),n=b.sub(a).cross(c.sub(a)).normalize();for(let j=0;j<3;j++){const k=i+j,x=bp.getX(k),y=bp.getY(k),z=bp.getZ(k);if(Math.abs(n.y)>.55)bu.setXY(k,(x+1)/2,(z+1.85)/3.68);else if(Math.abs(n.x)>.55)bu.setXY(k,(z+1.85)/3.68,y/1.3);else bu.setXY(k,(x+1)/2,y/1.3);}}

 const glassVertices=[],glassIndices=[],glassUV=[];
 const pane=points=>{const n=glassVertices.length/3;for(const p of points)glassVertices.push(...p);glassUV.push(0,0,1,0,1,1,0,1);glassIndices.push(n,n+1,n+2,n,n+2,n+3);};
 // Inset individual panes leave room for solid A/B/C pillars, window seals and
 // a small quarter light. Opaque glass avoids transparency sorting across cars.
 pane([[-.68,.77,-.82],[.68,.77,-.82],[.55,1.235,-.44],[-.55,1.235,-.44]]);
 pane([[.66,.75,.80],[-.66,.75,.80],[-.55,1.235,.40],[.55,1.235,.40]]);
 for(const side of [-1,1]){
  pane([[side*.715,.76,-.75],[side*.715,.76,-.04],[side*.575,1.23,-.04],[side*.575,1.23,-.43]]);
  pane([[side*.715,.76,.025],[side*.715,.76,.69],[side*.575,1.23,.39],[side*.575,1.23,.025]]);
 }
 const cabin=geometry(glassVertices,glassIndices,null,glassUV),roof=geometry([-.59,1.245,-.47,.59,1.245,-.47,-.59,1.245,.43,.59,1.245,.43,-.54,1.295,-.40,.54,1.295,-.40,-.54,1.295,.36,.54,1.295,.36],[0,4,5,0,5,1,1,5,7,1,7,3,3,7,6,3,6,2,2,6,4,2,4,0,4,6,7,4,7,5]);
 const roofUV=[];for(let i=0;i<roof.attributes.position.count;i++)roofUV.push((roof.attributes.position.getX(i)+1)/2,(roof.attributes.position.getZ(i)+1.85)/3.68);roof.setAttribute('uv',new T.Float32BufferAttribute(roofUV,2));
 const wheel=new T.LatheGeometry([[0,-.095],[.27,-.095],[.31,-.065],[.31,.065],[.27,.095],[0,.095]].map(([x,y])=>new T.Vector2(x,y)),16),hub=new T.CylinderGeometry(.17,.17,.20,8),cube=new T.BoxGeometry(1,1,1);
 let paintMap=null,glassMap=null;const canvas=globalThis.document?.createElement?.('canvas');
 if(canvas){canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');if(ctx){
  const image=ctx.createImageData(256,256);let seed=27183;
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=((seed>>>24)-128)*.10;
   const weather=Math.sin(x*.071)*Math.sin(y*.052)+.7*Math.sin(x*.13+y*.09),rust=Math.max(0,weather-.80)*43,sill=(1-y/256)*13,i=(y*256+x)*4;
   image.data[i]=168+noise+rust-sill;image.data[i+1]=174+noise-rust*.60-sill;image.data[i+2]=162+noise-rust*.85-sill;image.data[i+3]=255;
  }
  ctx.putImageData(image,0,0);ctx.strokeStyle='rgba(39,38,31,.40)';ctx.lineWidth=1;
  for(let i=0;i<42;i++){const x=(i*67)%256,y=(i*97)%256;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+4+(i%5)*3,y-1);ctx.stroke();}
  paintMap=new T.CanvasTexture(canvas);paintMap.colorSpace=T.SRGBColorSpace;paintMap.anisotropy=4;
  const glassCanvas=document.createElement('canvas');glassCanvas.width=glassCanvas.height=128;const g=glassCanvas.getContext('2d');
  g.fillStyle='#748080';g.fillRect(0,0,128,128);const grime=g.createLinearGradient(0,0,0,128);grime.addColorStop(0,'#27302f');grime.addColorStop(.15,'#667372');grime.addColorStop(.68,'#87928b');grime.addColorStop(1,'#39453e');g.fillStyle=grime;g.fillRect(0,0,128,128);g.strokeStyle='rgba(184,191,173,.42)';g.lineWidth=.7;
  for(const points of [[[89,31],[72,53],[81,69],[63,87]],[[72,53],[47,48],[33,61]],[[81,69],[102,80],[115,78]]]){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}
  glassMap=new T.CanvasTexture(glassCanvas);glassMap.colorSpace=T.SRGBColorSpace;glassMap.anisotropy=4;
 }}
 const materials={paint:new T.MeshStandardMaterial({name:'Weathered car paint',color:0xc2c4b9,map:paintMap,roughness:.86,metalness:.28,vertexColors:true}),glass:new T.MeshStandardMaterial({name:'Dirty cracked vehicle glass',color:0xa4b3b2,map:glassMap,roughness:.31,metalness:.18,side:T.DoubleSide}),roof:new T.MeshStandardMaterial({name:'Sedan roof and window frames',color:0x525b54,map:paintMap,roughness:.87,metalness:.22,side:T.DoubleSide}),rubber:new T.MeshStandardMaterial({color:0x171c19,roughness:.98}),metal:new T.MeshStandardMaterial({color:0x70776d,roughness:.72,metalness:.52}),head:new T.MeshStandardMaterial({color:0xc7c8b1,roughness:.46,metalness:.15}),rear:new T.MeshStandardMaterial({color:0x763e30,roughness:.62})};
 // A soft local contact patch anchors parked cars on all quality levels,
 // including mobile configurations that disable dynamic shadows. No light or
 // screen-space pass is added, and the patch stays within the car's footprint.
 const contactPixels=new Uint8Array(64*128*4);
 for(let y=0;y<128;y++)for(let x=0;x<64;x++){
  const edge=Math.max(0,1-Math.pow(Math.abs((x-31.5)/31.5),4))*Math.max(0,1-Math.pow(Math.abs((y-63.5)/63.5),6)),i=(y*64+x)*4;
  contactPixels[i]=8;contactPixels[i+1]=10;contactPixels[i+2]=9;contactPixels[i+3]=Math.round(edge*130);
 }
 const contactMap=new T.DataTexture(contactPixels,64,128,T.RGBAFormat);contactMap.needsUpdate=true;
 materials.contact=new T.MeshBasicMaterial({name:'Vehicle contact shade',map:contactMap,transparent:true,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});
 const contact=new T.PlaneGeometry(1,1);
 const parts=[];const add=(mesh,material,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>parts.push({geometry:mesh,material:materials[material],matrix:new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz))});
 const beam=(a,b,width,depth,material='roof')=>{const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());parts.push({geometry:cube,material:materials[material],matrix:new T.Matrix4().compose(start.add(end).multiplyScalar(.5),q,new T.Vector3(width,v.length(),depth))});};
 add(body,'paint');add(cabin,'glass');add(roof,'roof');add(contact,'contact',0,.012,0,1.65,3.5,1,-Math.PI/2);
 for(const x of [-.79,.79])for(const z of [-1.1,1.08]){
  add(wheel,'rubber',x,.30,z,1,1,1,0,0,Math.PI/2);add(hub,'metal',x+(x<0?-.105:.105),.30,z,1,.10,1,0,0,Math.PI/2);
  add(hub,'rubber',x+(x<0?-.11:.11),.30,z,.65,.105,.65,0,0,Math.PI/2);
  for(const angle of [Math.PI/4,-Math.PI/4])add(cube,'metal',x+(x<0?-.124:.124),.30,z,.018,.025,.26,angle);
 }
 for(const side of [-1,1]){
  // Raked corner pillars, upright B pillar and lower window seal.
  beam([side*.73,.73,-.83],[side*.58,1.27,-.46],.045,.055);
  beam([side*.73,.73,.82],[side*.58,1.27,.43],.060,.055);
  beam([side*.73,.73,0],[side*.58,1.27,0],.045,.050);
  add(cube,'rubber',side*.735,.735,0,.028,.035,1.65);
  add(cube,'roof',side*.88,.80,-.62,.18,.085,.13,0,side*.12); // folded mirrors
  // The rear door gap and handles read at encounter distance without tiny meshes.
  add(cube,'rubber',side*.855,.51,.12,.009,.43,.014);
  add(cube,'metal',side*.858,.665,-.15,.022,.035,.13);
  add(cube,'metal',side*.853,.655,.52,.022,.035,.13);
 }
 // Recessed grille is surrounded by a body-colored nose and interrupted bumper.
 add(cube,'rubber',0,.515,-1.841,.65,.12,.025);
 add(cube,'metal',0,.515,-1.86,.59,.018,.020);
 for(const x of [-.49,.49]){add(cube,'head',x,.525,-1.789,.25,.12,.045);add(cube,'rear',x,.515,1.766,.24,.10,.045);}
 for(const z of [-1.84,1.81])add(cube,'metal',0,.39,z,1.36,.085,.075);
 add(cube,'rubber',0,.37,1.855,.30,.13,.022);
 return {parts,materials};
}
