import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
// Bake the static procedural pickup into one mesh per material. The in-hand
// weapon and its independently animated model are left untouched.
export function createMergedPickup(T,source){
 source.updateWorldMatrix(true,true);const inverse=source.matrixWorld.clone().invert(),buckets=new Map(),owned=[];
 source.traverse(node=>{if(!node.isMesh)return;if(node.isSkinnedMesh||Array.isArray(node.material))throw new Error('Pickup source must use static single-material meshes');const geometry=node.geometry.index?node.geometry.toNonIndexed():node.geometry.clone();geometry.applyMatrix4(new T.Matrix4().multiplyMatrices(inverse,node.matrixWorld));for(const name of Object.keys(geometry.attributes))if(!['position','normal','uv','llLivery','llBevel'].includes(name))geometry.deleteAttribute(name);let bucket=buckets.get(node.material);if(!bucket){bucket=[];buckets.set(node.material,bucket);}bucket.push(geometry);});
 const scene=new T.Group();try{for(const [material,parts] of buckets){const merged=mergeGeometries(parts);if(!merged)throw new Error('Pickup geometry could not be merged');owned.push(merged);const mesh=new T.Mesh(merged,material);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);}if(!scene.children.length)throw new Error('Pickup source has no meshes');return {scene,owned};}catch(error){for(const geometry of owned)geometry.dispose();throw error;}finally{for(const parts of buckets.values())for(const part of parts)part.dispose();}
}
