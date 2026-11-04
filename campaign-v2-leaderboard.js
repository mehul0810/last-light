// Internal v2 helpers only. No route calls these until checkpoint/session UX is ready.
// Existing D1 schema is reused; all reads and writes are scoped to the v2 season.
import {V2_SEASON,validateV2Result} from './campaign-v2-scoring.js';
const fail=(message,status)=>{throw Object.assign(new Error(message),{status});};
export async function startV2ScoreRun(db,userId,version,now=Date.now(),id=crypto.randomUUID()){
 const profile=await db.prepare('SELECT user_id FROM profiles WHERE user_id=?').bind(userId).first();if(!profile)fail('No existing private Site profile; this run will be kept on this device.',409);
 const latest=await db.prepare('SELECT started_at FROM runs WHERE user_id=? ORDER BY started_at DESC LIMIT 1').bind(userId).first();if(latest&&now-latest.started_at<3000)fail('Please wait before starting another private Site run.',429);
 await db.prepare('INSERT INTO runs(id,user_id,season,build_version,started_at) VALUES(?,?,?,?,?)').bind(id,userId,V2_SEASON,version,now).run();return {runId:id};
}
export async function finishV2ScoreRun(db,userId,runId,result,now=Date.now()){
 if(typeof runId!=='string'||runId.length>100)fail('Invalid run.',400);
 const run=await db.prepare('SELECT started_at,score FROM runs WHERE id=? AND user_id=? AND season=?').bind(runId,userId,V2_SEASON).first();if(!run)fail('Run not found for this account and campaign.',404);if(run.score!==null)return {score:run.score,alreadySaved:true};
 let checked;try{checked=validateV2Result(result,(now-run.started_at)/1000);}catch(e){fail(e.message,400);}
 const saved=await db.prepare('UPDATE runs SET finished_at=?,score=?,kills=?,rounds=?,won=?,health=?,seconds=? WHERE id=? AND user_id=? AND season=? AND score IS NULL RETURNING score').bind(now,checked.score,checked.kills,checked.rounds,checked.won?1:0,checked.health,checked.seconds,runId,userId,V2_SEASON).first();if(saved)return saved;
 const prior=await db.prepare('SELECT score FROM runs WHERE id=? AND user_id=? AND season=?').bind(runId,userId,V2_SEASON).first();return prior?{score:prior.score,alreadySaved:true}:fail('Run no longer available.',404);
}
