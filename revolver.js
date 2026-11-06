import {createMergedPickup} from './pickup-geometry.js';
// Original six-chamber revolver. Live rounds, spent cases and reload order are
// separate from the authoritative ammo counter; no extra damage or ammunition.
export class RevolverMechanism {
 constructor(ammo=6){this.sync(ammo);}
 sync(ammo){this.chambers=Array.from({length:6},(_,i)=>i<ammo?'live':'empty');this.cursor=0;this.angle=0;this.fromAngle=0;this.targetAngle=0;this.shotAge=1;this.plan=null;}
 fire(){let slot=this.cursor,skipped=0;while(skipped<6&&this.chambers[slot]!=='live'){slot=(slot+1)%6;skipped++;}if(skipped===6)return false;this.chambers[slot]='spent';this.cursor=(slot+1)%6;this.fromAngle=this.angle;this.targetAngle+=(skipped+1)*Math.PI/3;this.shotAge=0;return true;}
 reload(reserve){this.plan=this.chambers.map((state,i)=>state!=='live'?i:-1).filter(i=>i>=0).slice(0,reserve);}
 cancelReload(){this.plan=null;}
 finishReload(){if(!this.plan)return;this.chambers=this.chambers.map((state,i)=>state==='live'||this.plan.includes(i)?'live':'empty');this.plan=null;}
 tick(dt){this.shotAge+=dt;const t=Math.min(1,this.shotAge/.16),smooth=t*t*(3-2*t);this.angle=this.fromAngle+(this.targetAngle-this.fromAngle)*smooth;}
}
export function animateRevolver(root,state,{reload=0}={}){
 const cylinder=root.getObjectByName('six-round cylinder'),crane=root.getObjectByName('swing-out crane'),hammer=root.getObjectByName('revolver hammer');if(!cylinder)return;
 const open=reload>0?Math.min(1,reload/.18,(1-reload)/.16):0;
 crane.rotation.z=-open*.8;crane.position.x=-.043*open;cylinder.rotation.z=state.angle;
 hammer.rotation.x=-.48*Math.sin(Math.min(1,state.shotAge/.15)*Math.PI);
 for(let i=0;i<6;i++){const cartridge=root.getObjectByName('cartridge '+i),primer=root.getObjectByName('primer '+i);let status=state.chambers[i];cartridge.position.z=0;
  if(reload>.25&&status==='spent'){const eject=Math.min(1,(reload-.25)/.18);cartridge.position.z=eject*.13;if(eject===1)status='empty';}
  if(reload>.45&&status!=='live'){status='empty';const order=state.plan?.indexOf(i)??-1;if(order>=0&&reload>.5+order*.055)status='live';}
  cartridge.visible=status!=='empty';primer.material.color.setHex(status==='spent'?0x362b25:0xc9b28a);
 }
}
export function createDetailedRevolver(T){
 const root=new T.Group();root.name='Warden six-shot revolver';
 const steel=new T.MeshStandardMaterial({color:0x777e80,metalness:.72,roughness:.42}),dark=new T.MeshStandardMaterial({color:0x202625,metalness:.7,roughness:.45}),brass=new T.MeshStandardMaterial({color:0xc8a56c,metalness:.74,roughness:.3}),wood=new T.MeshStandardMaterial({color:0x3f281e,roughness:.72});
 const texture=(brown=false)=>{const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d'),im=ctx.createImageData(256,256);let seed=217;for(let y=0;y<256;y++)for(let x=0;x<256;x++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const grain=brown?Math.sin(y*.4+Math.sin(x*.04)*4)*16:((seed>>>24)-128)*.15;for(let k=0;k<3;k++)im.data[(y*256+x)*4+k]=Math.max(0,Math.min(255,(brown?[105,72,49]:[166,170,169])[k]+grain));im.data[(y*256+x)*4+3]=255;}ctx.putImageData(im,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t;};steel.map=texture();wood.map=texture(true);
 function box(parent,w,h,d,x,y,z,mat=steel){const s=new T.Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:Math.min(w,h,d)*.12,bevelThickness:Math.min(w,h,d)*.12,bevelSegments:2,steps:1});g.translate(0,0,-d/2);const m=new T.Mesh(g,mat);m.position.set(x,y,z);parent.add(m);return m;}
 function tube(parent,outer,inner,length,x,y,z,mat=steel){const s=new T.Shape();s.absarc(0,0,outer,0,Math.PI*2,false);if(inner){const hole=new T.Path();hole.absarc(0,0,inner,0,Math.PI*2,true);s.holes.push(hole);}const g=new T.ExtrudeGeometry(s,{depth:length,bevelEnabled:true,bevelSize:.0007,bevelThickness:.0007,bevelSegments:1,steps:1,curveSegments:24});g.translate(0,0,-length/2);const m=new T.Mesh(g,mat);m.position.set(x,y,z);parent.add(m);return m;}
 // Open frame around the cylinder, a bored barrel and two actual sight posts.
 box(root,.039,.014,.15,0,.080,-.025);box(root,.039,.016,.11,0,-.012,.022);const shield=tube(root,.038,0,.012,0,.03,.057);shield.scale.x=.88;box(root,.031,.065,.023,0,.016,.078);
 tube(root,.018,.008,.19,0,.053,-.108);tube(root,.013,.008,.006,0,.053,-.205,dark);box(root,.017,.008,.18,0,.075,-.11);box(root,.011,.021,.013,0,.091,-.187,dark);
 box(root,.007,.009,.01,-.009,.089,.06,dark);box(root,.007,.009,.01,.009,.089,.06,dark);
 tube(root,.006,0,.105,0,.017,-.095,dark);
 const handle=box(root,.049,.117,.049,0,-.063,.083,wood);handle.rotation.x=-.23;for(const side of [-1,1]){const screw=tube(root,.004,0,.004,side*.026,-.048,.082,dark);screw.rotation.y=Math.PI/2;}
 const guard=new T.Mesh(new T.TorusGeometry(.025,.0035,8,28),steel);guard.rotation.y=Math.PI/2;guard.position.set(0,-.034,.016);root.add(guard);const trigger=box(root,.008,.025,.009,0,-.024,.028,dark);trigger.rotation.x=-.2;
 const hammer=new T.Group();hammer.name='revolver hammer';hammer.position.set(0,.059,.095);root.add(hammer);box(hammer,.009,.022,.011,0,.008,0,dark);box(hammer,.016,.006,.016,0,.018,.005,steel);
 const crane=new T.Group();crane.name='swing-out crane';crane.position.y=.03;root.add(crane);const cylinder=new T.Group();cylinder.name='six-round cylinder';cylinder.position.z=.018;crane.add(cylinder);
 const shape=new T.Shape();for(let n=0;n<=144;n++){const a=n/144*Math.PI*2,r=.038-.0035*Math.pow(Math.max(0,Math.cos(a*6)),8),x=Math.cos(a)*r,y=Math.sin(a)*r;n?shape.lineTo(x,y):shape.moveTo(x,y);}shape.closePath();
 for(let i=0;i<6;i++){const a=i*Math.PI/3,hole=new T.Path();hole.absarc(Math.sin(a)*.023,Math.cos(a)*.023,.0083,0,Math.PI*2,true);shape.holes.push(hole);}
 const g=new T.ExtrudeGeometry(shape,{depth:.06,bevelEnabled:true,bevelSize:.0007,bevelThickness:.0007,bevelSegments:2,steps:1,curveSegments:12});g.translate(0,0,-.03);cylinder.add(new T.Mesh(g,steel));tube(cylinder,.004,0,.07,0,0,0,dark);
 for(let i=0;i<6;i++){const a=i*Math.PI/3,round=new T.Group();round.name='cartridge '+i;cylinder.add(round);tube(round,.0077,0,.052,Math.sin(a)*.023,Math.cos(a)*.023,0,brass);const primer=tube(round,.0026,0,.002,Math.sin(a)*.023,Math.cos(a)*.023,.029,brass.clone());primer.name='primer '+i;}
 const staticRoot=new T.Group();for(const o of [...root.children])if(o.isMesh)staticRoot.add(o);const merged=createMergedPickup(T,staticRoot);root.add(merged.scene);staticRoot.traverse(o=>o.geometry?.dispose());
 return {scene:root,animations:[]};
}
