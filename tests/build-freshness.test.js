import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,copyFileSync,writeFileSync,readFileSync,readdirSync,rmSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

test('build refreshes a stale playable copy and stops before the framework if preparation fails',()=>{
  const root=fileURLToPath(new URL('../',import.meta.url));
  const fixture=mkdtempSync(join(tmpdir(),'last-light-build-'));
  try{
    for(const dir of ['scripts','tools','assets','vendor','public/play','node_modules/vinext/dist'])mkdirSync(join(fixture,dir),{recursive:true});
    for(const name of readdirSync(root).filter(n=>/\.(js|json|css|html)$/.test(n)||n==='ASSET_CREDITS.md'))copyFileSync(join(root,name),join(fixture,name));
    for(const name of ['scripts/run-framework.mjs','scripts/execution-profile.mjs','tools/prepare-game.mjs'])copyFileSync(join(root,name),join(fixture,name));
    writeFileSync(join(fixture,'assets/fixture.txt'),'asset');
    writeFileSync(join(fixture,'vendor/fixture.txt'),'vendor');
    writeFileSync(join(fixture,'game.js'),'fresh game module');
    writeFileSync(join(fixture,'public/play/game.js'),'stale game module');
    writeFileSync(join(fixture,'node_modules/vinext/package.json'),'{"type":"module"}');
    writeFileSync(join(fixture,'node_modules/vinext/dist/cli.js'),"import{readFileSync,writeFileSync}from'node:fs';writeFileSync('build-marker.txt',readFileSync('public/play/game.js'));");
    const run=()=>spawnSync(process.execPath,['scripts/run-framework.mjs','build'],{cwd:fixture,encoding:'utf8',timeout:10000});
    const built=run();
    assert.equal(built.status,0,built.stderr);
    assert.equal(readFileSync(join(fixture,'build-marker.txt'),'utf8'),'fresh game module');
    rmSync(join(fixture,'game.js'));
    rmSync(join(fixture,'build-marker.txt'));
    const failed=run();
    assert.notEqual(failed.status,0);
    assert.equal(existsSync(join(fixture,'build-marker.txt')),false,'framework must not run against incomplete source');
  }finally{rmSync(fixture,{recursive:true,force:true});}
});
