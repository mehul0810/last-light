import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const files=['index.html','style.css','opening-menu.css','opening-menu.js','game.js','revolver.js','signal-nine.js','chapter-route-layouts.js','route-landmarks.js','dead-station-art.js','signal-nine-visuals.js','weather.js','weather-audio.js','weapon-view.js','environment.js','expanded-chapter-world.js','expanded-map-blockouts.js','sector-dressing.js','architectural-detail.js','world-surfaces.js','pickup-geometry.js','campaign-v2.js','campaign-v2-environments.js','campaign-v2-scoring.js','campaign-v2-weapons.js','campaign-v2-armory.js','campaign-v2-supplies.js','campaign-v2-checkpoints.js','campaign-v2-survivor.js','grenade-model.js','grenade-sim.js','vehicle-props.js','characters.js','survival-sim.js','run-director.js','zombie-combat.js','zombie-ai.js','zombie-presentation.js','infected-materials.js','player-motion.js','district-atmosphere.js','cinematic-lighting.js','combat-hud.js','inventory.js','chapter.js','chapter-environments.js','chapter-maps.js','survival-features.js','online.js','run-records.js','player-settings.js','scoring.js','release.json'];
for(const path of files){const source=await readFile(path),built=await readFile('dist/client/play/'+path);assert.ok(source.equals(built),path+' in the deployment must match source');}
const html=await readFile('dist/client/play/index.html','utf8');for(const id of ['touchJump','touchMelee','touchThrow','touchGrenade','touchDuck','touchFire','throwAction','throwCount','throwHint','killCount','tacticsReadout','bossReadout','bossHealth','bossPhase','waveReadout','waveProgress','knifeReadout','knifeCooldown','stanceReadout','staminaReadout','enemyReadout','enemyReadoutLabel','enemyHealthFill','combatFeedback','damageDirection'])assert.ok(html.includes('id="'+id+'"'));
console.log('Verified '+files.length+' source/build byte matches and all new HUD/touch controls.');

for(const file of ['assets/zombies/pixelhouse/zombie.glb','assets/textures/standard/pixelhouse-albedo.jpg','assets/textures/low/pixelhouse-normal.jpg','assets/fonts/BebasNeue-Regular.ttf','assets/fonts/Barlow-Regular.ttf','assets/fonts/Barlow-SemiBold.ttf'])assert.ok((await readFile(file)).equals(await readFile('dist/client/play/'+file)),file+' asset bytes must match');
for(const id of ['serviceView','hudCanvas','countdownStatus','bossName','slotRifle','slotPistol','slotKnife','slotShotgun'])assert.ok(html.includes('id="'+id+'"'));
for(const id of ['touchCure','touchHeal','patientReadout','infection'])assert.ok(!html.includes('id="'+id+'"'),'Retired control '+id+' must not ship');

await assert.rejects(readFile('dist/client/play/leaderboard-data.js'),{code:'ENOENT'},'Backend database helpers must not ship as playable static modules');

const menu=JSON.parse(await readFile('assets/menu/manifest.json','utf8'));
assert.ok(menu.entries.reduce((n,e)=>n+e.bytes,0)<600000,'Opening artwork budget is 600 KB');
for(const e of menu.entries)assert.ok((await readFile('assets/menu/'+e.file)).equals(await readFile('dist/client/play/assets/menu/'+e.file)),e.file+' menu asset bytes must match');
for(const id of ['openingCanvas','openingTitle','openingActions','openingVersion','deploy','briefingOpen','arsenalOpen','profilesOpen','settingsOpen','sound'])assert.ok(html.includes('id="'+id+'"'));
console.log('Verified four menu artwork files, 600 KB budget and native opening controls.');

assert.ok((await readFile('assets/zombies/armored/vest.webp')).equals(await readFile('dist/client/play/assets/zombies/armored/vest.webp')),'Armored surface must match source');
console.log('Verified original armor texture bytes.');

assert.ok((await readFile('assets/zombies/hound/hide.webp')).equals(await readFile('dist/client/play/assets/zombies/hound/hide.webp')),'Hound hide must match source');

const hound=await readFile('assets/zombies/hound/infected-hound.glb');assert.ok(hound.length<4100000,'Animated Hound asset budget is 4.1 MB');assert.ok(hound.equals(await readFile('dist/client/play/assets/zombies/hound/infected-hound.glb')),'Animated Hound asset must match source');
console.log('Verified animated Hound bytes and 4.1 MB budget.');
assert.ok((await readFile('ASSET_CREDITS.md')).equals(await readFile('dist/client/play/ASSET_CREDITS.md')),'Asset credits must match source');
console.log('Verified packaged asset credits.');

for(const name of ['revolver-view.png','service-view.png','smg-view.png']){const file='assets/weapons/'+name,art=await readFile(file);assert.ok(art.length<1700000,name+' budget is 1.7 MB');assert.ok(art.equals(await readFile('dist/client/play/'+file)),name+' must match source');}
for(const name of ['pause-metal.png','field-archive.png']){const file='assets/ui/'+name,art=await readFile(file);assert.ok(art.length<3000000,name+' budget is 3 MB');assert.ok(art.equals(await readFile('dist/client/play/'+file)),name+' must match source');}
console.log('Verified pause panel artwork and 3 MB per-image budget.');

for(const [file,budget] of [['assets/zombies/surfaces/scarred-skin.webp',400000],['assets/sky/storm-dusk.webp',75000]]){const bytes=await readFile(file);assert.ok(bytes.length<budget,file+' download budget');assert.ok(bytes.equals(await readFile('dist/client/play/'+file)),file+' deployed bytes match');}
console.log('Verified infected surface and storm sky assets under 475 KB combined budget.');

for(const name of ['play-fill.svg','gear-fill.svg','box-arrow-right.svg','LICENSE','provenance.json']){const file='assets/ui/icons/'+name;assert.ok((await readFile(file)).equals(await readFile('dist/client/play/'+file)),file+' exact icon/license bytes');}
console.log('Verified official MIT icon assets and license.');

let stationBytes=0;
for(const file of ['diff','nor_gl','arm','enamel']){
 const path='assets/environment/metal_plate/'+file+'.webp',source=await readFile(path);
 assert.ok(source.equals(await readFile('dist/client/play/'+path)),path+' must match the shipped asset');
 stationBytes+=source.length;
}
assert.ok(stationBytes<380000,'Dead Station incremental material budget is 380 KB');
console.log('Verified four Dead Station maps and their 380 KB combined budget.');
