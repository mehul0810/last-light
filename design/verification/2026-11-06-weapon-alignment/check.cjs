const {chromium}=require('/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await browser.newPage({viewport:{width:960,height:600}}),errors=[],out='output/qa/weapon-alignment/';
 p.setDefaultTimeout(120000);p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('last-light-preferences-v1',JSON.stringify({quality:'low',sound:false,bob:false,windowedControls:true})));
 await p.route('**/api/**',r=>r.fulfill({status:503,contentType:'application/json',body:'{"error":"Offline visual QA"}'}));
 await p.route('**/play/game.js',async r=>{const response=await r.fetch();await r.fulfill({response,body:await response.text()+`
window.__weaponQA={stop(){cancelAnimationFrame(frameId);openingMenu?.stop();},pose(index,aim){this.stop();if(index>0)collect(weapons[index].id);chooseGun(index);updateWeapons(1,0,false);updateWeapons(1,0,false);input.aim=aim;for(let n=0;n<80;n++)updateWeapons(.1,0,false);chapter.phase='active';weaponRoot.visible=true;updateHUD(true);renderer.render(scene,camera);return {id:weapons[activeIndex].id,ammo:weapons[activeIndex].ammo};},refresh(){updateWeapons(0,0,false);renderer.render(scene,camera);updateHUD(true);},fire(){const before=weapons[activeIndex].ammo;fire();updateWeapons(0,0,false);return {before,after:weapons[activeIndex].ammo};}};`});});
 await p.goto('http://127.0.0.1:4180/play/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!document.querySelector('#deploy').disabled);await p.evaluate(()=>window.__weaponQA.stop());
 await p.locator('#deploy').click();await p.getByRole('button',{name:'START STORY CAMPAIGN',exact:true}).click();await p.evaluate(()=>window.__weaponQA.stop());await p.getByRole('button',{name:'START CHAPTER 1',exact:true}).click();await p.evaluate(()=>window.__weaponQA.stop());
 const results=[];
 for(const [width,height]of [[960,600],[390,844]]){
  await p.setViewportSize({width,height});
  for(const index of [0,4,5,1,2])for(const aim of [false,true]){
   const result=await p.evaluate(([index,aim])=>window.__weaponQA.pose(index,aim),[index,aim]);
   if([0,4,5].includes(index)){await p.waitForFunction(()=>document.querySelector('#serviceView').complete&&document.querySelector('#serviceView').naturalWidth>0);await p.evaluate(()=>window.__weaponQA.refresh());}
   const name=`${width}-${result.id}-${aim?'aim':'hip'}`;await p.screenshot({path:out+name+'.png'});
   const layout=await p.locator('#serviceView').evaluate(e=>({hidden:e.hidden,transform:e.style.transform,naturalWidth:e.naturalWidth}));
   results.push({name,...result,...layout});console.log(name,JSON.stringify(layout));
  }
 }
 const shot=await p.evaluate(()=>window.__weaponQA.fire());if(shot.after!==shot.before-1)throw Error('Shot did not consume a round');
 fs.writeFileSync(out+'report.json',JSON.stringify({results,shot,errors},null,2));await browser.close();if(errors.length)throw Error(errors.join('\n'));
})().catch(e=>{console.error(e);process.exit(1)});
