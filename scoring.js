export const SEASON='chapter1-v1';
export function validateResult(value,elapsedSeconds){
 if(!value || typeof value!=='object')throw new Error('Invalid result');
 const {kills,rounds,won,health,seconds}=value;
 if(!Number.isInteger(kills)||kills<0||kills>2000||!Number.isInteger(rounds)||rounds<0||rounds>5||typeof won!=='boolean'||!Number.isInteger(health)||health<0||health>200||!Number.isFinite(seconds)||seconds<0||seconds>86400)throw new Error('Invalid result');
 if(won!== (rounds===5)||(!won&&health!==0)||seconds>elapsedSeconds+5||seconds<rounds*3||kills>seconds*2+4||elapsedSeconds>86400)throw new Error('Result does not match this run');
 return {kills,rounds,won,health,seconds:Math.floor(seconds),score:kills*100+rounds*500+(won?2000+health*5:0)};
}
export function validDisplayName(value){return typeof value==='string'&&/^[\p{L}\p{M}\p{N} ._'’-]{3,24}$/u.test(value.trim());}
