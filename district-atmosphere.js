// Original, deterministic street accents. Five instanced batches, no added lights,
// render targets, downloads or per-frame geometry allocation.
export function createDistrictAtmosphere(THREE,root){
  const matrix=new THREE.Matrix4(),position=new THREE.Vector3(),rotation=new THREE.Quaternion(),scale=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
  const puddleGeometry=new THREE.CircleGeometry(1,9);puddleGeometry.rotateX(-Math.PI/2);
  const puddleMaterial=new THREE.MeshStandardMaterial({color:0x34505b,roughness:.22,metalness:.32,envMapIntensity:1.25,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const puddles=new THREE.InstancedMesh(puddleGeometry,puddleMaterial,24);puddles.name='Rain-darkened street patches';puddles.receiveShadow=true;
  for(let i=0;i<24;i++){
    rotation.setFromAxisAngle(up,i*1.71);position.set((i%2?1:-1)*(2.6+(i%3)*.46),-.019,-25+Math.floor(i/2)*4.3);scale.set(.45+(i%4)*.17,1,.24+(i%3)*.13);
    puddles.setMatrixAt(i,matrix.compose(position,rotation,scale));
  }
  puddles.instanceMatrix.needsUpdate=true;puddles.computeBoundingSphere();root.add(puddles);
  const positions=[[-5.35,-28],[5.35,-11],[-5.35,6],[5.35,14],[12.5,27.8],[15.5,27.8]];
  const bodyGeometry=new THREE.CylinderGeometry(.095,.14,.16,8),bodyMaterial=new THREE.MeshStandardMaterial({color:0x455655,roughness:.73,metalness:.5});
  const lensGeometry=new THREE.CylinderGeometry(.074,.074,.05,8),lensMaterial=new THREE.MeshStandardMaterial({color:0xf5bc67,emissive:0xff9b38,emissiveIntensity:1.35,roughness:.4});
  const bodies=new THREE.InstancedMesh(bodyGeometry,bodyMaterial,positions.length),lenses=new THREE.InstancedMesh(lensGeometry,lensMaterial,positions.length);
  bodies.name='Evacuation curb markers';lenses.name='Amber evacuation lenses';rotation.identity();scale.set(1,1,1);
  positions.forEach(([x,z],i)=>{position.set(x,.055,z);bodies.setMatrixAt(i,matrix.compose(position,rotation,scale));position.y=.15;lenses.setMatrixAt(i,matrix.compose(position,rotation,scale));});
  for(const mesh of [bodies,lenses]){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();root.add(mesh);}
  // Low-poly original weeds occupy curb cracks and unused verges; never block a route.
  const blades=[];for(let i=0;i<8;i++){const angle=i*2.39996,x=Math.cos(angle)*.09,z=Math.sin(angle)*.09,h=.17+(i%4)*.045,w=.014,dx=Math.cos(angle)*w,dz=Math.sin(angle)*w,bendX=Math.sin(angle)*.06,bendZ=Math.cos(angle)*.04;blades.push(x-dx,0,z-dz,x+dx,0,z+dz,x+bendX,h,z+bendZ);}
  const weedGeometry=new THREE.BufferGeometry();weedGeometry.setAttribute('position',new THREE.Float32BufferAttribute(blades,3));weedGeometry.computeVertexNormals();
  const weedMaterial=new THREE.MeshStandardMaterial({color:0x6b7852,roughness:1,side:THREE.DoubleSide}),weeds=new THREE.InstancedMesh(weedGeometry,weedMaterial,64);weeds.name='Original verge weeds';weeds.receiveShadow=true;
  for(let i=0;i<64;i++){position.set((i%2?-1:1)*(5.25+(i%4)*.11),.012,-39+(i*13%68));rotation.setFromAxisAngle(up,i*1.79);const k=.75+(i%5)*.17;scale.set(k,k,k);weeds.setMatrixAt(i,matrix.compose(position,rotation,scale));weeds.setColorAt(i,new THREE.Color([0x8e9770,0x71826a,0x9a9670][i%3]));}weeds.instanceMatrix.needsUpdate=true;weeds.instanceColor.needsUpdate=true;weeds.computeBoundingSphere();root.add(weeds);
  // Curled scraps of evacuation notices: inexpensive, opaque, grounded geometry.
  const paperGeometry=new THREE.BufferGeometry();paperGeometry.setAttribute('position',new THREE.Float32BufferAttribute([-.11,0,-.08,.11,.003,-.08,.10,.022,.08,-.10,.005,.08],3));paperGeometry.setIndex([0,2,1,0,3,2]);paperGeometry.computeVertexNormals();const paperMaterial=new THREE.MeshStandardMaterial({color:0xa4a38a,roughness:1,side:THREE.DoubleSide}),papers=new THREE.InstancedMesh(paperGeometry,paperMaterial,20);papers.name='Original scattered notices';papers.receiveShadow=true;
  for(let i=0;i<20;i++){position.set((i%2?-1:1)*(3.3+(i%4)*.26),.014,-33+(i*11%58));rotation.setFromAxisAngle(up,i*2.17);scale.set(1+(i%3)*.2,1,1);papers.setMatrixAt(i,matrix.compose(position,rotation,scale));}papers.instanceMatrix.needsUpdate=true;papers.computeBoundingSphere();root.add(papers);
  let time=0;
  const triangles=(puddleGeometry.index.count*24+(bodyGeometry.index.count+lensGeometry.index.count)*positions.length)/3;
  return {diagnostics:{batches:5,triangles:triangles+64*8+20*2,puddles:24,markers:positions.length,weeds:64,papers:20,addedLights:0},update(dt){time+=dt;lensMaterial.emissiveIntensity=1.35+Math.sin(time*1.6)*.2;}};
}
