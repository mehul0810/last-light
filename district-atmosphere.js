// Original, deterministic street accents. Three instanced batches, no added lights,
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
  let time=0;
  const triangles=(puddleGeometry.index.count*24+(bodyGeometry.index.count+lensGeometry.index.count)*positions.length)/3;
  return {diagnostics:{batches:3,triangles,puddles:24,markers:positions.length,addedLights:0},update(dt){time+=dt;lensMaterial.emissiveIntensity=1.35+Math.sin(time*1.6)*.2;}};
}
