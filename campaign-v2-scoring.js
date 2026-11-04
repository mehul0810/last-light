// Separate version: v1 device records and the existing private board stay untouched.
import {ROUNDS_V2,TOTAL_KILLS_V2} from './campaign-v2.js';
export const V2_SEASON='blackwater-campaign-v2';
export function validateV2Result(value,elapsedSeconds){
 if(!value||typeof value!=='object')throw new Error('Invalid result');
 const {kills,rounds,won,health,seconds}=value;
 if(!Number.isInteger(kills)||kills<0||kills>TOTAL_KILLS_V2||!Number.isInteger(rounds)||rounds<0||rounds>ROUNDS_V2.length||typeof won!=='boolean'||!Number.isInteger(health)||health<0||health>200||!Number.isFinite(seconds)||seconds<0||seconds>604800||!Number.isFinite(elapsedSeconds)||elapsedSeconds<0)throw new Error('Invalid result');
 const cleared=ROUNDS_V2.slice(0,rounds).reduce((sum,wave)=>sum+wave.total,0),next=ROUNDS_V2[rounds]?.total||0;
 if(kills<cleared||(!won&&kills>=cleared+next)||(won&&kills!==TOTAL_KILLS_V2)||won!==(rounds===ROUNDS_V2.length)||(!won&&health!==0)||seconds>elapsedSeconds+5||seconds<rounds*3||kills>seconds*2+4)throw new Error('Result does not match this run');
 return {kills,rounds,won,health,seconds:Math.floor(seconds),score:kills*100+rounds*500+(won?2000+health*5:0)};
}
