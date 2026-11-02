const VERSION='0.14.0-candidate.1';
let runPromise=null;
async function api(path,method='GET',body){
 const response=await fetch(path,{method,credentials:'same-origin',headers:body?{'Content-Type':'application/json'}:{},...(body?{body:JSON.stringify(body)}:{})});
 let data;try{data=await response.json();}catch{throw new Error('Online profiles are available on the hosted Site.');}
 if(!response.ok)throw new Error(data.error||'Online service unavailable.');return data;
}
export function beginRankedRun(){runPromise=api('/api/runs','POST',{action:'start'}).catch(error=>({error:error.message}));}
export async function saveRankedRun(result){
 const run=await runPromise;if(!run?.runId)return {error:run?.error||'Unranked run: create a profile before playing.'};
 try{return await api('/api/runs','POST',{action:'finish',runId:run.runId,result});}catch(error){return {error:error.message};}
}
export function setupOnline({open,close}){
 let prior=null;
 const restore=()=>{if(!prior){close();return;}for(const [id,nodes] of Object.entries(prior.nodes))document.getElementById(id).replaceChildren(...nodes);document.getElementById('dialog').hidden=prior.hidden;prior=null;};
 const show=async()=>{
  if(!document.getElementById('onlineContent'))prior={hidden:document.getElementById('dialog').hidden,nodes:Object.fromEntries(['dialogLabel','dialogTitle','dialogContent','dialogActions'].map(id=>[id,[...document.getElementById(id).childNodes]]))};
  open('SURVIVOR NETWORK / '+VERSION,'Your profile & leaderboard.','<div id="onlineContent"><p role="status">Connecting to the survivor network…</p></div>',[['CLOSE',restore]]);
  let data;try{data=await api('/api/player');}catch(error){const content=document.getElementById('onlineContent');if(!content)return;content.replaceChildren();const p=document.createElement('p');p.textContent=error.message;content.append(p);const a=document.createElement('a');a.href='/signin-with-chatgpt?return_to=%2Fplay%2Findex.html';a.target='_top';a.textContent='SIGN IN WITH CHATGPT';content.append(a);return;}
  const root=document.getElementById('onlineContent');if(!root)return;root.replaceChildren();
  const p=(text)=>{const el=document.createElement('p');el.textContent=text;root.append(el);return el;};
  p(data.profile?'One survivor profile per ChatGPT account. Your profile and scores sync across devices.':'Create your survivor profile to enter the leaderboard.');
  const form=document.createElement('form');form.className='profile-form';const label=document.createElement('label');label.textContent='Survivor name';const input=document.createElement('input');input.name='displayName';input.minLength=3;input.maxLength=24;input.required=true;input.autocomplete='nickname';input.value=data.profile?.displayName||'';label.append(input);form.append(label);const save=document.createElement('button');save.textContent=data.profile?'SAVE NAME':'CREATE PROFILE';save.type='submit';form.append(save);root.append(form);
  const status=p('');status.setAttribute('role','status');
  form.onsubmit=async(event)=>{event.preventDefault();save.disabled=true;status.textContent='Saving…';try{await api('/api/player','PUT',{displayName:input.value});await show();}catch(error){status.textContent=error.message;save.disabled=false;}};
  if(data.profile){p(`${data.stats.runs} scored runs · ${data.stats.victories} cleared runs · Best ${data.stats.bestScore??0} points`);const remove=document.createElement('button');remove.className='delete-profile';remove.textContent='DELETE PROFILE & SCORES';remove.onclick=()=>{remove.disabled=true;const confirm=document.createElement('button');confirm.textContent='CONFIRM PERMANENT DELETE';root.insertBefore(confirm,remove.nextSibling);confirm.onclick=async()=>{confirm.disabled=true;try{await api('/api/player','DELETE');runPromise=null;await show();}catch(error){status.textContent=error.message;confirm.disabled=false;}};};root.append(remove);}
  const heading=document.createElement('h3');heading.textContent='CAMPAIGN / UNVERIFIED SCORES';root.append(heading);
  p('100 points per kill + 500 per completed wave + 2,000 for clearing all three chapters / fifteen waves + 5 per remaining health point at victory. Best run per player; earlier achievement wins ties.');
  p('Only people with access to this private Site can participate. Prototype leaderboard: scores use client-reported gameplay. The server checks ownership and basic bounds; it cannot verify kills or wave completion.');
  if(!data.leaderboard.length)p('No scores yet. Create a profile, then finish a run.');
  else {const table=document.createElement('table');table.className='leaderboard';const caption=document.createElement('caption');caption.textContent='Zombie Rush survivor leaderboard';table.append(caption);const tr=document.createElement('tr');for(const text of ['Rank','Survivor','Points','Runs']){const th=document.createElement('th');th.scope='col';th.textContent=text;tr.append(th);}const head=document.createElement('thead');head.append(tr);table.append(head);const body=document.createElement('tbody');data.leaderboard.forEach((entry,i)=>{const row=document.createElement('tr');for(const value of [i+1,entry.displayName,entry.score,entry.runs]){const td=document.createElement('td');td.textContent=String(value);row.append(td);}body.append(row);});table.append(body);root.append(table);}
 };
 document.getElementById('profilesOpen').onclick=show;return show;
}
