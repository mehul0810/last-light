import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../chatgpt-auth';
import {validateResult,SEASON} from '../../../scoring.js';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request:Request){
 const user=await getChatGPTUser();if(!user)return json({error:'Sign in required'},401);
 if(request.headers.get('origin')!==new URL(request.url).origin)return json({error:'Invalid origin'},403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'JSON required'},415);
 let body;try{body=await request.json();}catch{return json({error:'Invalid JSON'},400);}
 if(body?.action==='start'){
  const profile=await env.DB.prepare('SELECT user_id FROM profiles WHERE user_id=?').bind(user.userId).first();if(!profile)return json({error:'Create a profile before a ranked run'},409);
  const latest=await env.DB.prepare('SELECT started_at FROM runs WHERE user_id=? ORDER BY started_at DESC LIMIT 1').bind(user.userId).first<{started_at:number}>();
  if(latest&&Date.now()-latest.started_at<3000)return json({error:'Please wait before starting another run'},429);
  const id=crypto.randomUUID();await env.DB.prepare('INSERT INTO runs(id,user_id,season,build_version,started_at) VALUES(?,?,?,?,?)').bind(id,user.userId,SEASON,'0.14.0-candidate.1',Date.now()).run();return json({runId:id});
 }
 if(body?.action!=='finish'||typeof body.runId!=='string')return json({error:'Invalid action'},400);
 const run=await env.DB.prepare('SELECT started_at,score FROM runs WHERE id=? AND user_id=? AND season=?').bind(body.runId,user.userId,SEASON).first<{started_at:number,score:number|null}>();if(!run)return json({error:'Run not found'},404);if(run.score!==null)return json({score:run.score,alreadySaved:true});
 let result;try{result=validateResult(body.result,(Date.now()-run.started_at)/1000);}catch(e){return json({error:(e as Error).message},400);}
 const saved=await env.DB.prepare('UPDATE runs SET finished_at=?,score=?,kills=?,rounds=?,won=?,health=?,seconds=? WHERE id=? AND user_id=? AND score IS NULL RETURNING score').bind(Date.now(),result.score,result.kills,result.rounds,result.won?1:0,result.health,result.seconds,body.runId,user.userId).first();
 if(!saved){const prior=await env.DB.prepare('SELECT score FROM runs WHERE id=? AND user_id=?').bind(body.runId,user.userId).first();return json(prior??{error:'Run no longer available'},prior?200:404);}
 return json(saved);
}
