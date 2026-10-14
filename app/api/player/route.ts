import {env} from 'cloudflare:workers';
import {getChatGPTUser} from '../../chatgpt-auth';
import {validDisplayName,SEASON} from '../../../scoring.js';
export const dynamic='force-dynamic';
const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
export async function GET(){
 const user=await getChatGPTUser();if(!user)return json({error:'Sign in with ChatGPT to use online profiles.'},401);
 const profile=await env.DB.prepare('SELECT display_name AS displayName, created_at AS createdAt FROM profiles WHERE user_id = ?').bind(user.userId).first();
 const leaderboard=await env.DB.prepare('SELECT p.display_name AS displayName,r.score,r.total AS runs FROM (SELECT user_id,score,finished_at,COUNT(*) OVER(PARTITION BY user_id) AS total,ROW_NUMBER() OVER(PARTITION BY user_id ORDER BY score DESC,finished_at ASC) AS position FROM runs WHERE season=? AND score IS NOT NULL) r JOIN profiles p ON p.user_id=r.user_id WHERE r.position=1 ORDER BY r.score DESC,r.finished_at ASC,r.user_id ASC LIMIT 50').bind(SEASON).all();
 const stats=await env.DB.prepare('SELECT COUNT(score) AS runs, MAX(score) AS bestScore, COALESCE(SUM(won),0) AS victories FROM runs WHERE user_id=? AND season=?').bind(user.userId,SEASON).first();
 return json({profile,leaderboard:leaderboard.results,stats,season:SEASON});
}
function sameOrigin(request:Request){return request.headers.get('origin')===new URL(request.url).origin;}
export async function PUT(request:Request){
 const user=await getChatGPTUser();if(!user)return json({error:'Sign in required'},401);if(!sameOrigin(request))return json({error:'Invalid origin'},403);
 if(!request.headers.get('content-type')?.startsWith('application/json'))return json({error:'JSON required'},415);
 let body;try{body=await request.json();}catch{return json({error:'Invalid JSON'},400);}
 if(!validDisplayName(body?.displayName))return json({error:'Use 3–24 letters, numbers, spaces or simple punctuation.'},400);
 const now=Date.now();await env.DB.prepare('INSERT INTO profiles(user_id,display_name,created_at,updated_at) VALUES(?,?,?,?) ON CONFLICT(user_id) DO UPDATE SET display_name=excluded.display_name,updated_at=excluded.updated_at').bind(user.userId,body.displayName.trim(),now,now).run();return GET();
}
export async function DELETE(request:Request){
 const user=await getChatGPTUser();if(!user)return json({error:'Sign in required'},401);if(!sameOrigin(request))return json({error:'Invalid origin'},403);
 await env.DB.batch([env.DB.prepare('DELETE FROM runs WHERE user_id=?').bind(user.userId),env.DB.prepare('DELETE FROM profiles WHERE user_id=?').bind(user.userId)]);return json({deleted:true});
}
