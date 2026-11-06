import {Campaign} from './chapter.js';

// One chapter prototype. State is local to this chapter; checkpoints remain at
// chapter boundaries. No score, storage or network access belongs in this module.
export const RELAYS=Object.freeze([
 {id:'A',x:-4,z:-22.16,wave:0}, {id:'B',x:4,z:-9.16,wave:1}, {id:'C',x:-4,z:6.84,wave:2}
].map(Object.freeze));
export const LINK_SECONDS=2.4;
export class SignalMission {
 constructor(){this.relays=RELAYS.map(r=>({...r,powered:false,cooldown:0}));this.linking=null;this.elapsed=0;this.cancelReason='';}
 get powered(){return this.relays.filter(r=>r.powered).length;}
 required(wave){return Math.min(3,wave+1);}
 canAdvance(wave){return this.powered>=this.required(wave);}
 target(wave){return this.relays.find(r=>!r.powered&&r.wave<=wave)||null;}
 start(id,wave){const r=this.relays.find(r=>r.id===id);if(!r||r.powered||r.wave>wave)return false;this.linking=id;this.elapsed=0;this.cancelReason='';return true;}
 cancel(reason='Link interrupted'){if(!this.linking)return false;this.linking=null;this.elapsed=0;this.cancelReason=reason;return true;}
 tick(dt,{position,visible=true,contested=false}={}){for(const r of this.relays)r.cooldown=Math.max(0,r.cooldown-dt);if(!this.linking)return null;const r=this.relays.find(r=>r.id===this.linking);if(!position||Math.hypot(position.x-r.x,position.z-r.z)>2.5||!visible||contested){this.cancel(contested?'Infected too close · clear the relay':'Link lost · stay beside the relay');return 'cancelled';}this.elapsed+=dt;if(this.elapsed+1e-8<LINK_SECONDS)return null;r.powered=true;this.linking=null;this.elapsed=0;return r.id;}
 overload(id,boss,{clear=false}={}){const r=this.relays.find(r=>r.id===id);if(!r?.powered||r.cooldown>0||!boss||!clear||Math.hypot(boss.position.x-r.x,boss.position.z-r.z)>6.5||!boss.controller.interrupt())return false;r.cooldown=18;return true;}
}
const segmentDistance=(p,a,b)=>{const x=b.x-a.x,z=b.z-a.z,d=x*x+z*z,t=d?Math.max(0,Math.min(1,((p.x-a.x)*x+(p.z-a.z)*z)/d)):0;return Math.hypot(p.x-a.x-x*t,p.z-a.z-z*t);};
export class SignalWarden {
 constructor(){this.signal=true;this.phase='ready';this.attack='charge';this.direction={x:0,z:1};this.cooldown=3.5;this.timer=0;this.headDamage=0;this.hit=false;}
 get vulnerable(){return this.phase==='recover';}
 get label(){return this.phase==='windup'?(this.attack==='slam'?'SLAM · LEAVE THE RING / INTERRUPT':'CHARGE · SIDESTEP / INTERRUPT'):this.phase==='recover'?'EXPOSED · +30% DAMAGE':this.phase==='dash'?'CHARGING':'LURE TO A POWERED RELAY';}
 interrupt(){if(!['windup','dash'].includes(this.phase))return false;this.phase='recover';this.timer=2.8;this.headDamage=0;return true;}
 headHit(damage){if(this.phase!=='windup')return false;this.headDamage+=Math.max(0,damage);return this.headDamage>=90&&this.interrupt();}
 step(dt,{position,target,visible=false,clear=false,move=()=>{}}){let contact=false,slam=false,cue=false;const d=Math.hypot(target.x-position.x,target.z-position.z);
  if(this.phase==='ready'){this.cooldown=Math.max(0,this.cooldown-dt);if(this.cooldown===0&&visible&&clear&&d<=14){this.attack=d<5.5?'slam':'charge';this.direction={x:d?(target.x-position.x)/d:0,z:d?(target.z-position.z)/d:1};this.phase='windup';this.timer=this.attack==='slam'?1.6:1.4;this.headDamage=0;this.hit=false;cue=true;}return {phase:this.phase,contact,slam,cue};}
  this.timer-=dt;
  if(this.phase==='windup'&&this.timer<=0){if(this.attack==='slam'){slam=true;this.phase='recover';this.timer=2.2;}else{this.phase='dash';this.timer=.8;}}
  else if(this.phase==='dash'){const before={x:position.x,z:position.z};move(this.direction.x*9*dt,this.direction.z*9*dt);if(!this.hit&&segmentDistance(target,before,position)<1.25){contact=true;this.hit=true;}if(this.timer<=0||Math.hypot(position.x-before.x,position.z-before.z)<9*dt*.25){this.phase='recover';this.timer=2.2;}}
  else if(this.phase==='recover'&&this.timer<=0){this.phase='ready';this.cooldown=4;}
  return {phase:this.phase,contact,slam,cue};
 }
}
const trialMixes=[{drifter:4},{drifter:4,runner:2},{drifter:3,runner:2,stalker:1,animal:2},{drifter:3,runner:2,brute:1,animal:3},{drifter:3,runner:2,brute:1,boss:1}];
export function createSignalTrial(options={}){return new Campaign({...options,chapters:[{title:'Signal Nine Trial',story:'Restore three relays, then use them to interrupt the Signal Warden.',boss:'Signal Warden',actIndex:3}],rounds:trialMixes.map((composition,waveIndex)=>({composition:{...composition},waveIndex,chapterIndex:0,title:['Relay A','Relay B','Relay C','Hold the uplink','Signal Warden'][waveIndex],bossName:'Signal Warden',total:Object.values(composition).reduce((a,b)=>a+b,0),interval:1.6,cap:6,touchCap:5,health:1,speed:1}))});}

// Panels sit on the existing solid generator boxes: no invisible new obstacle.
export function createRelayPanel(T,id){const group=new T.Group();group.name='Signal relay '+id;const metal=new T.MeshStandardMaterial({color:0x5c665f,roughness:.75,metalness:.65}),light=new T.MeshBasicMaterial({color:0xdfaa59});const back=new T.Mesh(new T.BoxGeometry(.82,.92,.09),metal);group.add(back);const screen=new T.Mesh(new T.PlaneGeometry(.62,.055),light);screen.position.set(0,.36,-.051);screen.rotation.y=Math.PI;group.add(screen);const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;const c=canvas.getContext('2d');c.fillStyle='#141e1c';c.fillRect(0,0,256,128);c.fillStyle='#efd7a2';c.strokeStyle='#65776e';c.lineWidth=3;c.strokeRect(5,5,246,118);c.font='bold 48px sans-serif';c.textAlign='center';c.fillText('RELAY '+id,128,59);c.font='19px sans-serif';c.fillText('SIGNAL / 09',128,85);c.font='15px sans-serif';c.fillText('E  ·  LINK / OVERLOAD',128,109);const label=new T.Mesh(new T.PlaneGeometry(.70,.62),new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas)}));label.position.set(0,-.035,-.055);label.rotation.y=Math.PI;group.add(label);group.userData.status=light;return group;}
export function createWardenCue(T){const group=new T.Group(),material=new T.MeshBasicMaterial({color:0xf3b66e,transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide});const ring=new T.Mesh(new T.RingGeometry(4.8,5,48),material);ring.rotation.x=-Math.PI/2;ring.position.y=.035;const lane=new T.Mesh(new T.PlaneGeometry(1.5,7.2),material);lane.rotation.x=-Math.PI/2;lane.position.set(0,.04,3.6);group.add(ring,lane);group.visible=false;group.userData={ring,lane};return group;}
