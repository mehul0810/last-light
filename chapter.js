export const ROUNDS=Object.freeze([
 {title:'The clinic',objective:'Recover the clinic fuse. Mara is waiting at the river gate.',target:'clinic',pressure:28,runnerChance:0,health:1,speed:1},
 {title:'Dead market',objective:'Find the market battery. Watch for faster infected.',target:'market',pressure:23,runnerChance:.15,health:1.08,speed:1.06},
 {title:'The watch post',objective:'Recover the evacuation frequency from the north watch post.',target:'rifle',pressure:19,runnerChance:.25,health:1.16,speed:1.12},
 {title:'Signal Nine',objective:'Install the parts at the radio yard. Defend the signal for 35 seconds.',target:'radio',pressure:14,runnerChance:.35,health:1.24,speed:1.18},
 {title:'The last crossing',objective:'Mara heard you. Reach the north evacuation gate.',target:'extraction',pressure:5,runnerChance:.45,health:1.32,speed:1.24}
]);
export class ChapterOne {
 constructor(){this.round=0;this.phase='journey';this.holdout=0;this.complete=false;this.parts={fuse:false,battery:false,frequency:false};}
 get current(){return ROUNDS[this.round];}
 recover(kind){const expected=['fuse','battery','frequency'][this.round];if(kind!==expected||this.complete)return false;this.parts[kind]=true;this.round++;return true;}
 transmit(){if(this.round!==3||this.phase!=='journey'||!Object.values(this.parts).every(Boolean))return false;this.phase='defend';this.holdout=35;return true;}
 tick(dt,inYard){if(this.phase!=='defend'||!inYard)return false;this.holdout=Math.max(0,this.holdout-dt);if(this.holdout===0){this.phase='journey';this.round=4;return true;}return false;}
 extract(){if(this.round!==4||this.complete)return false;this.complete=true;return true;}
}
