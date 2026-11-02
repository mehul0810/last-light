import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const files=['index.html','style.css','game.js','environment.js','characters.js','survival-sim.js','run-director.js','zombie-combat.js','zombie-ai.js','zombie-presentation.js','player-motion.js','district-atmosphere.js','inventory.js','chapter.js','survival-features.js','online.js','scoring.js','release.json'];
for(const path of files){const source=await readFile(path),built=await readFile('dist/client/play/'+path);assert.ok(source.equals(built),path+' in the deployment must match source');}
const html=await readFile('dist/client/play/index.html','utf8');for(const id of ['touchJump','touchMelee','touchThrow','touchDuck','touchFire','throwAction','throwCount','throwHint','killCount','tacticsReadout','bossReadout','bossHealth','bossPhase','waveReadout','waveProgress','knifeReadout','knifeCooldown','stanceReadout','staminaReadout','enemyReadout','enemyReadoutLabel','enemyHealthFill','combatFeedback','damageDirection'])assert.ok(html.includes('id="'+id+'"'));
console.log('Verified '+files.length+' source/build byte matches and all new HUD/touch controls.');

for(const id of ['touchCure','touchHeal','patientReadout','infection'])assert.ok(!html.includes('id="'+id+'"'),'Retired control '+id+' must not ship');
