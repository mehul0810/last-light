import {mkdir,copyFile,cp,rm} from 'node:fs/promises';
await rm('public/play',{recursive:true,force:true}); await mkdir('public/play',{recursive:true});
for(const name of ['index.html','style.css','opening-menu.css','opening-menu.js','game.js','online.js','run-records.js','player-settings.js','scoring.js','survival-features.js','environment.js','texture-policy.js','inventory.js','chapter.js','chapter-environments.js','survival-sim.js','characters.js','run-director.js','zombie-combat.js','zombie-ai.js','zombie-presentation.js','player-motion.js','district-atmosphere.js','cinematic-lighting.js','combat-hud.js','release.json','ASSET_CREDITS.md']) await copyFile(name,`public/play/${name}`);
for(const name of ['assets','vendor'])await cp(name,`public/play/${name}`,{recursive:true});
