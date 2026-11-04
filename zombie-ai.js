// Perception/search tactics use observed or heard positions only.
const TIERS=[
 {name:'DIRECT',hint:'Keep your distance. They follow sight and sound.',memory:4,search:0,hearing:1,range:16,fov:.1,repath:1.2,turn:5,flank:0,share:0,lead:0},
 {name:'HUNTERS',hint:'Break sight, then move. They search your last position.',memory:6,search:3,hearing:1.1,range:17,fov:.05,repath:1.05,turn:6,flank:0,share:0,lead:0},
 {name:'FLANKERS',hint:'Runners and hounds take side approaches. Watch both exits.',memory:8,search:5,hearing:1.15,range:18,fov:0,repath:.9,turn:7,flank:2.6,share:0,lead:0},
 {name:'PACK HUNT',hint:'Nearby packs share sightings. Change cover after being seen.',memory:10,search:7,hearing:1.25,range:19,fov:-.05,repath:.8,turn:7.5,flank:3.2,share:18,lead:0},
 {name:'COORDINATED',hint:'The pack anticipates visible movement. Sidestep the boss charge.',memory:12,search:9,hearing:1.35,range:20,fov:-.1,repath:.7,turn:8,flank:3.6,share:24,lead:.2}
].map(Object.freeze);
export function intelligenceForWave(index){index=Math.max(0,Math.min(14,index));if(index<5)return TIERS[index];const chapter=Math.floor(index/5),step=index%5;return Object.freeze({...TIERS[4],name:chapter===1?'ENCIRCLEMENT':'SIEGE PACK',hint:chapter===1?'The pack splits around cover. Hounds can enter through low hatches.':'They spread out and lead visible movement. Break sight before changing direction.',memory:12+chapter+step*.35,search:9+chapter+step*.4,hearing:1.35+index*.012,range:20+chapter,fov:-.1,repath:Math.max(.5,.7-(index-4)*.018),turn:8+chapter*.4,flank:3.6+step*.1,share:24+chapter,lead:.2+chapter*.035,encircle:2+chapter*.2});}
export function pursuitPoint(position,target,{policy,type,id=0,velocity={x:0,z:0},visible=false,free=()=>true}={}){
 let x=target.x,z=target.z,tactic='pursue';
 if(!visible)return {x,z,tactic:'last-known'};
 const dx=x-position.x,dz=z-position.z,d=Math.hypot(dx,dz);
 if(policy.lead&&d>3){let vx=velocity.x*policy.lead,vz=velocity.z*policy.lead,len=Math.hypot(vx,vz);if(len>1.2){vx*=1.2/len;vz*=1.2/len;}if(free(x+vx,z+vz)){x+=vx;z+=vz;tactic='intercept';}}
 if(policy.encircle&&['drifter','brute'].includes(type)&&d>3.5&&d<13){const a=(id%6)*Math.PI/3,fx=x+Math.cos(a)*policy.encircle,fz=z+Math.sin(a)*policy.encircle;if(free(fx,fz)){x=fx;z=fz;tactic='encircle';}}
 if(policy.flank&&['runner','stalker','animal'].includes(type)&&d>5&&d<18){const side=id%2?1:-1,nx=dx/d,nz=dz/d,fx=x-nx*2-nz*policy.flank*side,fz=z-nz*2+nx*policy.flank*side;if(free(fx,fz)){x=fx;z=fz;tactic='flank';}}
 return {x,z,tactic};
}
export function searchPoint(anchor,id,step,free=()=>true){for(let i=0;i<6;i++){const angle=(id*.83+(step+i)*2.4),r=1.4+(i%3)*.7,x=anchor.x+Math.cos(angle)*r,z=anchor.z+Math.sin(angle)*r;if(free(x,z))return {x,z};}return {x:anchor.x,z:anchor.z};}
function segmentDistance(p,a,b){const dx=b.x-a.x,dz=b.z-a.z,length=dx*dx+dz*dz,t=length?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/length)):0;return Math.hypot(p.x-a.x-dx*t,p.z-a.z-dz*t);}
export class BossCharge {
 constructor(){this.phase='ready';this.cooldown=5;this.timer=0;this.direction={x:0,z:0};this.hit=false;}
 step(dt,{position,target,visible=false,clear=false,healthRatio=1,move=()=>{}}){
  const enraged=healthRatio<=.5;let contact=false;
  if(this.phase==='ready'){this.cooldown=Math.max(0,this.cooldown-dt);const d=Math.hypot(target.x-position.x,target.z-position.z);if(this.cooldown===0&&visible&&clear&&d>=4&&d<=13){this.direction={x:(target.x-position.x)/d,z:(target.z-position.z)/d};this.phase='windup';this.timer=enraged?.95:1.15;this.hit=false;}return {phase:this.phase,contact};}
  this.timer-=dt;
  if(this.phase==='windup'){if(this.timer<=0){this.phase='dash';this.timer=.85;}return {phase:this.phase,contact};}
  if(this.phase==='dash'){
   const before={x:position.x,z:position.z},speed=enraged?10:9;move(this.direction.x*speed*dt,this.direction.z*speed*dt);const travelled=Math.hypot(position.x-before.x,position.z-before.z);
   if(!this.hit&&segmentDistance(target,before,position)<1.25){contact=true;this.hit=true;}
   if(this.timer<=0||travelled<speed*dt*.25){this.phase='recover';this.timer=1.1;}
   return {phase:this.phase,contact};
  }
  if(this.timer<=0){this.phase='ready';this.cooldown=enraged?8:12;}
  return {phase:this.phase,contact};
 }
}
