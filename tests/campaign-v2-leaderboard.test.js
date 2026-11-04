import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';
import {startV2ScoreRun,finishV2ScoreRun} from '../campaign-v2-leaderboard.js';import {startScoreRun,finishScoreRun,readPlayer,readPlayerForSeason} from '../leaderboard-data.js';
function fixture(){const sqlite=new DatabaseSync(':memory:');sqlite.exec(readFileSync(new URL('../drizzle/0000_concerned_living_mummy.sql',import.meta.url),'utf8'));const db={prepare(sql){return{args:[],bind(...args){this.args=args;return this;},async first(){return sqlite.prepare(sql).get(...this.args)||null;},async all(){return{results:sqlite.prepare(sql).all(...this.args)};},async run(){return sqlite.prepare(sql).run(...this.args);}};}};sqlite.prepare('INSERT INTO profiles VALUES(?,?,0,0)').run('owner','Mara');return{sqlite,db};}
test('v2 score sessions are account-bound, isolated from v1 and support multi-day checkpoints',async()=>{
 const {sqlite,db}=fixture();const result={kills:10,rounds:1,won:false,health:0,seconds:20};
 await startScoreRun(db,'owner','v1',100000,'old');await finishScoreRun(db,'owner','old',result,130000);
 await startV2ScoreRun(db,'owner','v2',200000,'new');await assert.rejects(finishV2ScoreRun(db,'other','new',result,300000),e=>e.status===404);await assert.rejects(finishV2ScoreRun(db,'owner','old',result,300000),e=>e.status===404);
 const finished=await finishV2ScoreRun(db,'owner','new',result,200000+3*86400*1000);assert.equal(finished.score,1500);assert.equal((await finishV2ScoreRun(db,'owner','new',result,200000+4*86400*1000)).alreadySaved,true);
 const old=await readPlayer(db,'owner');assert.equal(old.stats.runs,1);const story=await readPlayerForSeason(db,'owner','blackwater-campaign-v2');assert.equal(story.stats.runs,1);assert.equal(story.leaderboard[0].score,1500);assert.equal(sqlite.prepare('SELECT COUNT(*) n FROM runs WHERE score IS NOT NULL').get().n,2);sqlite.close();
});
test('v2 rejects results inconsistent with the original owned run time',async()=>{
 const {sqlite,db}=fixture();await startV2ScoreRun(db,'owner','v2',100000,'new');await assert.rejects(finishV2ScoreRun(db,'owner','new',{kills:10,rounds:1,won:false,health:0,seconds:20},102000),e=>e.status===400);sqlite.close();
});
