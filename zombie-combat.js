// Original contact timing and hit feedback rules. Metres/seconds; independent of rendering.
export const ZOMBIES=Object.freeze({
  drifter:{name:'SHAMBLER ZOMBIE',health:105,speed:1.25,damage:14,windup:.6,strike:.14,followThrough:.46,recovery:.35,range:1.55,staggerDamage:25,stagger:.3,walkReference:1.25,size:1,coat:0x53615c},
  runner:{name:'RUNNER ZOMBIE',health:80,speed:2.65,damage:11,windup:.6,strike:.12,followThrough:.48,recovery:.35,range:1.55,staggerDamage:35,stagger:.24,walkReference:2.65,size:.96,coat:0x9b783e},
  boss:{name:'PATIENT ZERO',health:1000,speed:1.55,damage:30,windup:.95,strike:.16,followThrough:.55,recovery:.75,range:2.2,staggerDamage:2000,stagger:0,walkReference:1.55,size:1.38,coat:0x595c55,radius:.46,mass:4,canStagger:false},
  brute:{name:'BRUTE ZOMBIE',health:245,speed:1.05,damage:24,windup:.8,strike:.16,followThrough:.5,recovery:.5,range:1.7,staggerDamage:65,stagger:.2,walkReference:1.05,size:1.18,coat:0x3f4441},
 animal:{name:'INFECTED HOUND',health:65,speed:3.1,damage:14,windup:.4,strike:.12,followThrough:.68,recovery:.35,range:1.55,staggerDamage:25,stagger:.25,walkReference:3.1,size:1}
});
export function zombieProfile(type){return ZOMBIES[type]||ZOMBIES.drifter;}
export class BiteSequence {
  constructor(profile){this.profile=profile;this.elapsed=0;this.contacted=false;}
  get duration(){return this.profile.windup+this.profile.strike+this.profile.followThrough;}
  get phase(){return this.elapsed<this.profile.windup?'windup':this.elapsed<this.profile.windup+this.profile.strike?'strike':this.elapsed<this.duration?'follow-through':'finished';}
  tick(dt){this.elapsed+=Math.max(0,dt);const contact=!this.contacted&&this.elapsed>=this.profile.windup;if(contact)this.contacted=true;return {contact,finished:this.elapsed>=this.duration,phase:this.phase};}
}
export function withinBiteArc(attacker,target,yaw,minDot=.45){const dx=target.x-attacker.x,dz=target.z-attacker.z,d=Math.hypot(dx,dz);return d<.001||(dx*Math.sin(yaw)+dz*Math.cos(yaw))/d>=minDot;}
export function hitReaction(profile,damage,headshot,cooldown){return {stagger:profile.canStagger!==false&&cooldown<=0&&(headshot||damage>=profile.staggerDamage),duration:profile.stagger,impulse:Math.min(2.6,damage/45)/(profile.mass||1),flash:.16};}
export function locomotionRate(profile,metresPerSecond,clip='walk'){const reference=clip==='run'?profile.walkReference:1.25;return Math.max(0,Math.min(1.65,metresPerSecond/reference));}
export function relativeBearing(player,attacker,yaw){const desired=Math.atan2(-(attacker.x-player.x),-(attacker.z-player.z));return Math.atan2(Math.sin(desired-yaw),Math.cos(desired-yaw));}
