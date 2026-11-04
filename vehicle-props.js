// Original reusable low-poly abandoned sedan. Geometry is shared and instanced;
// collision stays in the owning map so visual detail never changes navigation.
export function createAbandonedCar(T){
 const geometry=(vertices,indices,colors,uvs)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));if(uvs)g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;};
 // A tapered hood, shoulders and rear replace the old rectangular body.
 const rings=[[-1.85,.62,.38,.53],[-1.55,.80,.27,.68],[-.82,.86,.26,.78],[.70,.85,.26,.76],[1.55,.76,.27,.62],[1.83,.60,.39,.48]],vertices=[],colors=[],uvs=[],indices=[];
 for(let i=0;i<rings.length;i++){const [z,w,lo,hi]=rings[i];for(const [x,y] of [[-w,lo],[w,lo],[-w,hi],[w,hi]]){vertices.push(x,y+(i===2&&x<0&&y===hi?.07:0),z);uvs.push(i/(rings.length-1),y===hi?1:0);const rust=(i===1||i===4)?1:0;colors.push(.80+rust*.15,.82-rust*.04,.78-rust*.09);}}
 for(let i=0;i<rings.length-1;i++){const a=i*4,b=(i+1)*4;indices.push(a,a+1,b+1,a,b+1,b,a+2,b+2,b+3,a+2,b+3,a+3,a,b,b+2,a,b+2,a+2,a+1,a+3,b+3,a+1,b+3,b+1);}
 indices.push(0,2,3,0,3,1);const end=(rings.length-1)*4;indices.push(end,end+1,end+3,end,end+3,end+2);
 const body=geometry(vertices,indices,colors,uvs);
 // Opaque smoked windows, raked windshields and separate roof/pillars create a
 // recognizable cabin without transparency sorting or extra realtime lights.
 const cabin=geometry([-.72,.70,-.85,.72,.70,-.85,-.72,.70,.82,.72,.70,.82,-.58,1.27,-.47,.58,1.27,-.47,-.58,1.27,.43,.58,1.27,.43],[0,4,5,0,5,1,2,3,7,2,7,6,0,2,6,0,6,4,1,5,7,1,7,3]);
 const roof=geometry([-.60,1.28,-.49,.60,1.28,-.49,-.60,1.28,.45,.60,1.28,.45],[0,2,3,0,3,1]);
 const wheel=new T.CylinderGeometry(.31,.31,.19,16),hub=new T.CylinderGeometry(.17,.17,.20,12),cube=new T.BoxGeometry(1,1,1);
 let paintMap=null;const canvas=globalThis.document?.createElement?.('canvas');if(canvas){canvas.width=canvas.height=256;const ctx=canvas.getContext('2d');if(ctx){const image=ctx.createImageData(256,256);let seed=27183;for(let y=0;y<256;y++)for(let x=0;x<256;x++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=((seed>>>24)-128)*.11,weather=Math.sin(x*.071)*Math.sin(y*.052)+.7*Math.sin(x*.13+y*.09),rust=Math.max(0,(weather-.75))*35,i=(y*256+x)*4;image.data[i]=126+noise+rust;image.data[i+1]=132+noise-rust*.45;image.data[i+2]=123+noise-rust*.55;image.data[i+3]=255;}ctx.putImageData(image,0,0);ctx.strokeStyle='rgba(38,40,33,.32)';ctx.lineWidth=1;for(let i=0;i<35;i++){const x=(i*67)%256,y=(i*97)%256;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+4+(i%5)*3,y-1);ctx.stroke();}paintMap=new T.CanvasTexture(canvas);paintMap.colorSpace=T.SRGBColorSpace;paintMap.anisotropy=4;}}
 const materials={paint:new T.MeshStandardMaterial({name:'Weathered car paint',color:0x9b9e91,map:paintMap,roughness:.94,metalness:.12,vertexColors:true}),glass:new T.MeshStandardMaterial({color:0x26383a,roughness:.42,metalness:.25,side:T.DoubleSide}),roof:new T.MeshStandardMaterial({color:0x3d4744,roughness:.9,metalness:.15,side:T.DoubleSide}),rubber:new T.MeshStandardMaterial({color:0x202522,roughness:1}),metal:new T.MeshStandardMaterial({color:0x575d56,roughness:.86,metalness:.35}),head:new T.MeshStandardMaterial({color:0x9a9c86,roughness:.7}),rear:new T.MeshStandardMaterial({color:0x633a32,roughness:.85})};
 const parts=[];const add=(mesh,material,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>parts.push({geometry:mesh,material:materials[material],matrix:new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz))});
 add(body,'paint');add(cabin,'glass');add(roof,'roof');
 for(const x of [-.79,.79])for(const z of [-1.1,1.08]){add(wheel,'rubber',x,.30,z,1,1,1,0,0,Math.PI/2);add(hub,'metal',x+(x<0?-.102:.102),.30,z,1,1,1,0,0,Math.PI/2);}
 for(const x of [-.59,.59]){add(cube,'head',x,.51,-1.78,.28,.11,.06);add(cube,'rear',x,.51,1.76,.26,.11,.06);for(const z of [-.67,.64])add(cube,'roof',x,.99,z,.065,.68,.065,z<0?-.42:.42);}
 for(const z of [-1.84,1.81])add(cube,'metal',0,.39,z,1.40,.10,.08);
 return {parts,materials};
}
