// Frame-rate-independent grenade physics and cover-aware blast calculation.
// This module is not yet wired to the active campaign's controls or HUD.
const GRAVITY=12,STEP=1/60,BOUNCE=.38,DRAG=.76;
const xyz=p=>p&&['x','y','z'].every(k=>Number.isFinite(p[k]));
export function createGrenade({position,velocity,fuse=2.5}={}){
 if(!xyz(position)||!xyz(velocity)||!Number.isFinite(fuse)||fuse<=0||fuse>10)throw new TypeError('Invalid grenade launch');
 return {position:{...position},velocity:{...velocity},fuse,detonated:false};
}
export function advanceGrenade(grenade,dt,trace=()=>null){
 if(!grenade||grenade.detonated||!Number.isFinite(dt)||dt<=0)return null;
 let remaining=Math.min(dt,grenade.fuse);
 while(remaining>1e-8){
  const step=Math.min(STEP,remaining),start={...grenade.position},end={x:start.x+grenade.velocity.x*step,y:start.y+grenade.velocity.y*step-GRAVITY*step*step/2,z:start.z+grenade.velocity.z*step};
  grenade.velocity.y-=GRAVITY*step;
  const ground=end.y<.12?{point:{x:end.x,y:.12,z:end.z},normal:{x:0,y:1,z:0}}:null;
  const hit=trace(start,end)||ground;
  if(hit&&xyz(hit.point)&&xyz(hit.normal)){
   const n=hit.normal,l=Math.hypot(n.x,n.y,n.z);if(l>1e-6){const nx=n.x/l,ny=n.y/l,nz=n.z/l,v=grenade.velocity,dot=v.x*nx+v.y*ny+v.z*nz;grenade.position={x:hit.point.x+nx*.01,y:Math.max(.12,hit.point.y+ny*.01),z:hit.point.z+nz*.01};if(dot<0){v.x=(v.x-(1+BOUNCE)*dot*nx)*DRAG;v.y=(v.y-(1+BOUNCE)*dot*ny)*DRAG;v.z=(v.z-(1+BOUNCE)*dot*nz)*DRAG;}}else grenade.position=end;
  }else grenade.position=end;
  remaining-=step;grenade.fuse-=step;
 }
 if(grenade.fuse<=1e-7){grenade.fuse=0;grenade.detonated=true;return {...grenade.position};}
 return null;
}
export function grenadeBlast(origin,targets,{radius=6,damage=100,clearLine=()=>true}={}){
 if(!xyz(origin)||!Array.isArray(targets)||!Number.isFinite(radius)||radius<=0||!Number.isFinite(damage)||damage<=0)throw new TypeError('Invalid grenade blast');
 return targets.flatMap(target=>{if(!xyz(target?.position))return [];const p=target.position,d=Math.hypot(p.x-origin.x,p.y-origin.y,p.z-origin.z);if(d>=radius||!clearLine(origin,p,target))return [];return [{target,damage:damage*(1-d/radius)}];});
}
