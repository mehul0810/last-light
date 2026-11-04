import test from 'node:test';import assert from 'node:assert/strict';import * as T from '../vendor/three.module.js';import {createServicePistol,createCompactSMG} from '../campaign-v2-weapons.js';
test('new original armory prototypes have distinct plausible dimensions and bounded geometry',()=>{
 const pistol=createServicePistol(T).scene,smg=createCompactSMG(T).scene;
 for(const [model,min,max] of [[pistol,.16,.3],[smg,.45,.8]]){const size=new T.Box3().setFromObject(model).getSize(new T.Vector3());assert.ok(size.z>min&&size.z<max);let triangles=0;model.traverse(o=>{if(o.isMesh)triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});assert.ok(triangles<2000);}
 assert.ok(new T.Box3().setFromObject(smg).getSize(new T.Vector3()).z>2*new T.Box3().setFromObject(pistol).getSize(new T.Vector3()).z);
});
