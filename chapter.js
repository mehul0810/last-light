const wave=(title,composition,interval,cap,touchCap,health=1,speed=1)=>({title,composition,interval,cap,touchCap,health,speed});
export const CHAPTERS=Object.freeze([
 {title:'Blackwater',subtitle:'The breach',story:'Mercer Lab is lost. Hold the district and learn how the infected hunt.',boss:'WARDEN'},
 {title:'Containment',subtitle:'The pack adapts',story:'The perimeter has failed. Hunting packs spread through the streets and the hounds find low entrances.',boss:'WARDENS'},
 {title:'Last Light',subtitle:'Hold until dawn',story:'Signal Nine is transmitting. Survive the final coordinated assault and break the siege.',boss:'WARDENS'}
].map(Object.freeze));
const chapters=[
 [wave('Breach',{drifter:10},1.6,6,5),wave('Street rush',{drifter:12,runner:3,stalker:1},1.25,10,8,1.02,1.02),wave('Hunting pack',{drifter:10,runner:6,stalker:2,animal:2},1.05,12,10,1.06,1.04),wave('Heavy front',{drifter:10,runner:4,stalker:2,animal:4,brute:4},.85,16,12,1.1,1.06),wave('The Warden',{drifter:13,runner:9,stalker:3,brute:4,boss:1},.7,18,14,1.15,1.08)],
 [wave('Perimeter lost',{drifter:12,runner:6,stalker:2},1.0,12,10,1.16,1.08),wave('Split approach',{drifter:10,runner:5,stalker:3,brute:6},.9,14,11,1.18,1.1),wave('Low ground',{drifter:12,runner:5,stalker:3,animal:4,brute:4},.8,16,12,1.2,1.12),wave('The breach line',{drifter:10,runner:6,stalker:4,animal:6,brute:6},.75,18,14,1.22,1.14),wave('Warden pair',{drifter:14,runner:10,stalker:4,brute:6,boss:2},.7,18,14,1.25,1.16)],
 [wave('Night hunters',{drifter:10,runner:7,stalker:3,brute:6},.85,16,12,1.26,1.16),wave('Closing circle',{drifter:12,runner:6,stalker:4,brute:8},.8,18,14,1.28,1.18),wave('No safe corner',{drifter:10,runner:8,stalker:4,animal:6,brute:6},.75,18,14,1.3,1.2),wave('Signal Nine',{drifter:10,runner:7,stalker:5,animal:8,brute:8},.7,18,14,1.32,1.22),wave('Final Wardens',{drifter:15,runner:11,stalker:5,brute:8,boss:3},.65,18,14,1.35,1.24)]
];
export const ROUNDS=Object.freeze(chapters.flatMap((waves,chapterIndex)=>waves.map((w,waveIndex)=>Object.freeze({...w,chapterIndex,waveIndex,bossName:CHAPTERS[chapterIndex].boss,composition:Object.freeze(w.composition),total:Object.values(w.composition).reduce((a,b)=>a+b,0)}))));
export const TOTAL_KILLS=ROUNDS.reduce((n,w)=>n+w.total,0);
export const TYPE_NAMES=Object.freeze({drifter:'shamblers',runner:'runners',stalker:'stalkers',animal:'infected hounds',brute:'armored zombies',boss:'Wardens'});
export const waveComposition=w=>Object.entries(w.composition).map(([type,count])=>`${count} ${type==='boss'?w.bossName:TYPE_NAMES[type]}`).join(' · ');
export class Campaign {
 constructor({seed=0,touch=false,rounds=ROUNDS,chapters=CHAPTERS}={}){if(!Array.isArray(rounds)||!rounds.length||!Array.isArray(chapters)||chapters.length*5!==rounds.length)throw new TypeError('Invalid campaign configuration');Object.assign(this,{seed:seed>>>0,touch,rounds,chapters,round:0,completed:0,complete:false,phase:'ready',live:new Set(),queue:[],spawned:0,killed:0,delay:0,countdown:0,rewarded:0});}
 get current(){return this.rounds[this.round];}get chapterIndex(){return Math.floor(this.round/5);}get currentChapter(){return this.chapters[this.chapterIndex];}get waveIndex(){return this.round%5;}get chaptersCompleted(){return Math.floor(this.completed/5);}get alive(){return this.live.size;}get remaining(){return this.queue.length+this.alive;}get cap(){return this.touch?this.current.touchCap:this.current.cap;}
 begin({countdown=false}={}){if(!['ready','clear'].includes(this.phase)||this.complete)return false;if(this.phase==='clear')this.round++;return this.prepare(countdown);}
 prepare(countdown){this.queue=Object.entries(this.current.composition).flatMap(([type,n])=>Array(n).fill(type));let state=(this.seed+this.round*104729)>>>0;for(let i=this.queue.length-1;i>0;i--){state=(Math.imul(state,1664525)+1013904223)>>>0;const j=state%(i+1);[this.queue[i],this.queue[j]]=[this.queue[j],this.queue[i]];}const total=this.queue.length,wardens=this.queue.filter(t=>t==='boss').length;this.queue=this.queue.filter(t=>t!=='boss');for(let i=0;i<wardens;i++)this.queue.splice(Math.floor(i*total/wardens),0,'boss');this.live.clear();this.spawned=0;this.killed=0;this.countdown=countdown?3:0;this.delay=countdown?0:1.5;this.phase=countdown?'countdown':'active';return true;}
 nextChapter(){if(this.phase!=='chapter-clear'||this.complete)return false;this.round++;return this.prepare(true);}
 tick(dt){if(this.phase==='countdown'){this.countdown=Math.max(0,this.countdown-Math.max(0,dt));if(this.countdown<1e-8){this.countdown=0;this.phase='active';}else return null;}if(this.phase!=='active')return null;this.delay=Math.max(0,this.delay-dt);if(this.delay<1e-8)this.delay=0;return this.delay===0&&this.queue.length&&this.alive<this.cap?this.queue[0]:null;}
 spawnedEnemy(id){if(this.phase!=='active'||!this.queue.length||this.live.has(id)||this.alive>=this.cap)return false;this.queue.shift();this.live.add(id);this.spawned++;this.delay=this.current.interval;return true;}
 retry(){this.delay=.5;}
 killedEnemy(id){if(!this.live.delete(id))return false;this.killed++;if(!this.queue.length&&!this.alive){this.completed++;this.complete=this.completed===this.rounds.length;this.phase=this.complete?'complete':this.completed%5===0?'chapter-clear':'clear';}return true;}
 claimReward(){if(!['clear','chapter-clear'].includes(this.phase)||this.rewarded>=this.completed)return false;this.rewarded=this.completed;return true;}
 snapshot(){return {chapter:this.chapterIndex+1,chapterTitle:this.currentChapter.title,wave:this.waveIndex+1,globalWave:this.round+1,phase:this.phase,completed:this.completed,chaptersCompleted:this.chaptersCompleted,countdown:this.countdown,total:this.current.total,alive:this.alive,inbound:this.queue.length,remaining:this.remaining,spawned:this.spawned,killed:this.killed,cap:this.cap};}
}
// Retain the module boundary used by existing systems and fixtures.
export {Campaign as ChapterOne};
