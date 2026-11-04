import{env}from'cloudflare:workers';
import{getChatGPTUser}from'../../chatgpt-auth';
import{readPlayerForSeason}from'../../../leaderboard-data.js';
import{V2_SEASON}from'../../../campaign-v2-scoring.js';
export const dynamic='force-dynamic';
export async function GET(){const user=await getChatGPTUser();if(!user)return Response.json({error:'Sign in required'},{status:401,headers:{'Cache-Control':'no-store'}});try{return Response.json(await readPlayerForSeason(env.DB,user.userId,V2_SEASON),{headers:{'Cache-Control':'no-store'}});}catch{return Response.json({error:'Private Site leaderboard unavailable.'},{status:503,headers:{'Cache-Control':'no-store'}});}}
