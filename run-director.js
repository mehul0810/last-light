// Small, replayable variations around the authored route. Quest locations never move.
export function chooseRunSeed(search=''){
  const value=new URLSearchParams(search).get('seed');
  return value&&/^[0-9a-f]{1,8}$/i.test(value)?parseInt(value,16)>>>0:Math.floor(Math.random()*0x100000000)>>>0;
}
function randomFor(seed){let value=seed>>>0;return ()=>{value=(Math.imul(value,1664525)+1013904223)>>>0;return value/0x100000000;};}
const CIVILIANS=[[-2,-44],[-2.6,-41],[2.7,-40],[0,-37],[5,-35],[5,-23],[-3,-12],[4,-8],[-3,5],[3,11],[-7,16],[6,20],[-2,-48],[2,-48]];
const ENTRANCES=[null,'Service garage','Mercer market','Northside clinic'];
export function createRunPlan(seed){
  seed=seed>>>0;const random=randomFor(seed),offset=()=>Math.round((random()-.5)*1.1*100)/100;
  return {seed:seed>>>0,code:(seed>>>0).toString(16).padStart(8,'0'),blockedEntrance:ENTRANCES[seed%ENTRANCES.length],
    civilians:CIVILIANS.map(([x,z],i)=>({x:i===0?x:x+offset(),z:i===0?z:z+offset(),fallback:{x,z}})),
    supplies:Array.from({length:5},()=>{const flip=random()<.5?-1:1,shift=(random()-.5)*.5;return [{kind:'ammo',x:-flip,z:1+shift},{kind:'food',x:flip,z:-1+shift},{kind:'medkit',x:flip*1.4,z:1+shift}];})};
}
export const ROUND_PRESSURES=Object.freeze([
  {name:'OUTBREAK ESCAPE',hint:'Leave the lab. A nearby bitten survivor has only 15 seconds.'},
  {name:'CROWDED CROSSING',hint:'A street surge follows the clinic signal. Keep an escape route.'},
  {name:'RESCUE OR RESUPPLY',hint:'Check nearby patients before spending your serum. Supplies use backpack space.'},
  {name:'BLOCKED APPROACH',hint:'The yard gate has fallen. Use the open north lane to reach the transmitter.'},
  {name:'LAST ESCAPE',hint:'The river gate is open. Leave the radio and keep moving.'}
]);
export class RunDirector {
  constructor(plan){this.plan=plan;this.round=-1;this.surgeRemaining=0;this.surgeDelay=0;this.refuges=new Map();this.refuge=null;this.refugeRemaining=0;this.suppliesCollected=0;}
  enter(round){if(round===this.round)return false;this.round=round;if(round===1){this.surgeRemaining=2;this.surgeDelay=3;}return true;}
  // Refuges delay only new ambient spawns. Existing enemies and infection keep ticking.
  tick(dt,{round,shelter=null,concealed=false}={}){
    this.enter(round);let surge=false;
    if(this.surgeRemaining>0&&round===1){this.surgeDelay-=dt;if(this.surgeDelay<=0){surge=true;this.surgeRemaining--;this.surgeDelay=4;}}
    if(round!==1)this.surgeRemaining=0;
    this.refuge=null;this.refugeRemaining=0;
    if(shelter&&concealed&&round<3){const used=this.refuges.get(shelter)||0,remaining=Math.max(0,8-used);if(remaining>0){this.refuge=shelter;this.refugeRemaining=Math.max(0,remaining-dt);this.refuges.set(shelter,Math.min(8,used+dt));}}
    return {surge,delayAmbient:!!this.refuge&&round<3,refugeRemaining:this.refugeRemaining};
  }
  snapshot(){return {code:this.plan.code,blockedEntrance:this.plan.blockedEntrance,pressure:ROUND_PRESSURES[this.round]?.name,refuge:this.refuge,refugeRemaining:this.refugeRemaining,refugesVisited:this.refuges.size,suppliesCollected:this.suppliesCollected};}
}
