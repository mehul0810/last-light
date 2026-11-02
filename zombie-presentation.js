// Pixelhouse textured anatomy replaces the former primitive clothing overlay.
// Kept behind the same presentation boundary so AI/combat remain independent.
export function createZombieWardrobe(T,scene){
 const palettes={drifter:[0xf1ece0,0xd9e2d3,0xe2d8cb,0xd3dce0],runner:[0xe3cbb7,0xd9d3be],brute:[0xbec5b5],boss:[0xc9bca7]};
 let count=0;function dress(e){e.wardrobeParts=[];if(e.type==='animal')return;const colors=palettes[e.type]||palettes.drifter,tint=new T.Color(colors[e.appearanceIndex%colors.length]);for(const m of e.skinMaterials){m.color.copy(tint);m.roughness=e.type==='boss'?.76:.88;m.metalness=0;if(m.normalMap)m.normalScale.setScalar(e.type==='boss'?.85:.65);}
 // Different silhouettes use the actual skinned anatomy, with no floating eyes/teeth or garment primitives.
 const neck=e.visual.getObjectByName('neck'),head=e.visual.getObjectByName('head');if(e.type==='boss'&&neck)neck.scale.multiplyScalar(1.10);if(e.type==='brute'&&head)head.scale.multiplyScalar(1.06);}
 return {dress,update(enemies){count=enemies.filter(e=>!e.remove&&e.type!=='animal').length;},diagnostics:()=>({calls:0,parts:0,overflow:0,skinnedActors:count}),dispose(){}};
}
export function animateZombiePresentation(e,dt){
 e.hitFlash=Math.max(0,(e.hitFlash||0)-dt);e.staggerCooldown=Math.max(0,(e.staggerCooldown||0)-dt);
 if(e.type!=='animal'){const moving=e.motionSpeed>.08&&!e.dead;e.visual.rotation.z=moving?Math.sin(e.travelled*5+e.phase)*(e.type==='drifter'?.035:.015):0;e.visual.rotation.x=e.type==='runner'&&moving?.10:(e.type==='brute'||e.type==='boss'?.035:0);if(e.state==='charge-windup')e.visual.rotation.x=-.12;else if(e.state==='charge-dash')e.visual.rotation.x=.22;if(e.head&&!e.dead)e.head.rotation.z+=Math.sin(e.phase+e.travelled*.8)*(e.type==='drifter'?.08:.035);}
 for(const material of e.skinMaterials||[])if(material.emissive){material.emissive.setHex(0x431910);material.emissiveIntensity=e.hitFlash*.7;}
}
