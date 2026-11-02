import{env}from'cloudflare:workers';
import{getChatGPTUser}from'../../chatgpt-auth';
import{readPlayer,renamePlayer,deletePlayer}from'../../../leaderboard-data.js';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
const error=(e:any)=>json({error:e.status?e.message:'Private Site records are unavailable. Device records are unaffected.'},e.status||503);
export async function GET(){const user=await getChatGPTUser();if(!user)return json({error:'Sign in with the existing Site account to view private Site scores.'},401);try{return json(await readPlayer(env.DB,user.userId));}catch(e){return error(e);}}
export async function PUT(request:Request){const user=await getChatGPTUser();if(!user)return json({error:'Sign in required'},401);if(request.headers.get('origin')!==new URL(request.url).origin)return json({error:'Invalid origin'},403);if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'JSON required'},415);let body;try{body=await request.json();}catch{return json({error:'Invalid JSON'},400);}try{return json(await renamePlayer(env.DB,user.userId,body?.displayName));}catch(e){return error(e);}}
export async function DELETE(request:Request){const user=await getChatGPTUser();if(!user)return json({error:'Sign in required'},401);if(request.headers.get('origin')!==new URL(request.url).origin)return json({error:'Invalid origin'},403);try{return json(await deletePlayer(env.DB,user.userId));}catch(e){return error(e);}}
