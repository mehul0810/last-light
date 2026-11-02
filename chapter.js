export const ROUNDS=Object.freeze([
 {title:'Breach',composition:{drifter:10},interval:1.6,cap:6,touchCap:5,health:1,speed:1},
 {title:'Street rush',composition:{drifter:12,runner:4},interval:1.25,cap:10,touchCap:8,health:1.02,speed:1.02},
 {title:'The hunting pack',composition:{drifter:10,runner:6,animal:4},interval:1.05,cap:12,touchCap:10,health:1.06,speed:1.04},
 {title:'Heavy front',composition:{drifter:12,runner:8,brute:4},interval:.85,cap:16,touchCap:12,health:1.1,speed:1.06},
 {title:'Last stand',composition:{drifter:9,runner:12,animal:4,brute:4,boss:1},interval:.7,cap:18,touchCap:14,health:1.15,speed:1.08}
].map(w=>Object.freeze({...w,composition:Object.freeze(w.composition),total:Object.values(w.composition).reduce((a,b)=>a+b,0)})));
export const TYPE_NAMES=Object.freeze({drifter:'shamblers',runner:'runners',animal:'infected hounds',brute:'brutes',boss:'Patient Zero boss'});
export const waveComposition=wave=>Object.entries(wave.composition).map(([type,count])=>`${count} ${TYPE_NAMES[type]}`).join(' · ');
export class ChapterOne {
 constructor({seed=0,touch=false}={}){this.seed=seed>>>0;this.touch=touch;this.round=0;this.completed=0;this.complete=false;this.phase='ready';this.live=new Set();this.queue=[];this.spawned=0;this.killed=0;this.delay=0;}
 get current(){return ROUNDS[this.round];}
 get alive(){return this.live.size;}
 get remaining(){return this.queue.length+this.alive;}
 get cap(){return this.touch?this.current.touchCap:this.current.cap;}
 begin(){if(!['ready','clear'].includes(this.phase)||this.complete)return false;if(this.phase==='clear')this.round++;
  this.queue=Object.entries(this.current.composition).flatMap(([type,count])=>Array(count).fill(type));
  let state=(this.seed+this.round*104729)>>>0;for(let i=this.queue.length-1;i>0;i--){state=(Math.imul(state,1664525)+1013904223)>>>0;const j=state%(i+1);[this.queue[i],this.queue[j]]=[this.queue[j],this.queue[i]];}
  if(this.queue.includes('boss')){this.queue.splice(this.queue.indexOf('boss'),1);this.queue.unshift('boss');}
  this.live.clear();this.spawned=0;this.killed=0;this.delay=1.5;this.phase='active';return true;
 }
 tick(dt){if(this.phase!=='active')return null;this.delay=Math.max(0,this.delay-dt);if(this.delay<1e-8)this.delay=0;return this.delay===0&&this.queue.length&&this.alive<this.cap?this.queue[0]:null;}
 spawnedEnemy(id){if(this.phase!=='active'||!this.queue.length||this.live.has(id)||this.alive>=this.cap)return false;this.queue.shift();this.live.add(id);this.spawned++;this.delay=this.current.interval;return true;}
 retry(){this.delay=.5;}
 killedEnemy(id){if(!this.live.delete(id))return false;this.killed++;if(!this.queue.length&&!this.alive){this.completed++;this.complete=this.completed===ROUNDS.length;this.phase=this.complete?'complete':'clear';}return true;}
 snapshot(){return {wave:this.round+1,phase:this.phase,completed:this.completed,total:this.current.total,alive:this.alive,inbound:this.queue.length,remaining:this.remaining,spawned:this.spawned,killed:this.killed,cap:this.cap};}
}
