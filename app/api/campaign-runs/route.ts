import{env}from'cloudflare:workers';
import{getChatGPTUser}from'../../chatgpt-auth';
import{startV2ScoreRun,finishV2ScoreRun}from'../../../campaign-v2-leaderboard.js';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function POST(request:Request){const user=await getChatGPTUser();if(!user)return json({error:'Sign in required'},401);if(request.headers.get('origin')!==new URL(request.url).origin)return json({error:'Invalid origin'},403);if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'JSON required'},415);let body;try{body=await request.json();}catch{return json({error:'Invalid JSON'},400);}try{if(body?.action==='start')return json(await startV2ScoreRun(env.DB,user.userId,'0.16.10-candidate.1'));if(body?.action==='finish')return json(await finishV2ScoreRun(env.DB,user.userId,body.runId,body.result));return json({error:'Invalid action'},400);}catch(e:any){return json({error:e.status?e.message:'Private Site save unavailable. Device record retained.'},e.status||503);}}
