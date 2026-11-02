import{ROUNDS,TOTAL_KILLS}from'./chapter.js';
export const SEASON='three-chapter-campaign-v1';
export function validateResult(value,elapsedSeconds){if(!value||typeof value!=='object')throw new Error('Invalid result');const{kills,rounds,won,health,seconds}=value;
 if(!Number.isInteger(kills)||kills<0||kills>TOTAL_KILLS||!Number.isInteger(rounds)||rounds<0||rounds>ROUNDS.length||typeof won!=='boolean'||!Number.isInteger(health)||health<0||health>200||!Number.isFinite(seconds)||seconds<0||seconds>86400)throw new Error('Invalid result');
 const cleared=ROUNDS.slice(0,rounds).reduce((n,w)=>n+w.total,0),next=ROUNDS[rounds]?.total||0;
 if(kills<cleared||(!won&&kills>=cleared+next)||(won&&kills!==TOTAL_KILLS)||won!==(rounds===ROUNDS.length)||(!won&&health!==0)||seconds>elapsedSeconds+5||seconds<rounds*3||kills>seconds*2+4||elapsedSeconds>86400)throw new Error('Result does not match this run');
 return{kills,rounds,won,health,seconds:Math.floor(seconds),score:kills*100+rounds*500+(won?2000+health*5:0)};
}
export function validDisplayName(value){return typeof value==='string'&&/^[\p{L}\p{M}\p{N} ._'’-]{3,24}$/u.test(value.trim());}
