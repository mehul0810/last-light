// Original game-instrument HUD. Canvas visuals; native DOM controls/text remain accessible.
export class CombatHUD {
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');}
 draw(s){const{width:w,height:h,touch=false}=s,c=this.ctx,dpr=Math.min(1.5,s.ratio||1);if(!c)return;if(this.canvas.width!==Math.round(w*dpr)||this.canvas.height!==Math.round(h*dpr)){this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);}c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.lineCap='butt';const small=w<700,landscape=touch&&w>h&&h<520,pad=small?20:32,base=touch?(landscape?h-40:h-(w<360?314:310)):h-67,acid='#d6b278',white='#eee9db',muted='#bfb7a6',red='#e47e63';
 const line=(x,y,x2,y2,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();};const text=(t,x,y,size,color=white,align='left',font='Barlow')=>{c.font=`${size}px ${font}, sans-serif`;c.fillStyle=color;c.textAlign=align;c.shadowColor='#000c';c.shadowBlur=4;c.fillText(t,x,y);c.shadowBlur=0;};
 const arc=(x,y,r,from,to,color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,from,to);c.stroke();};
 const low=s.health<30,healthX=landscape?185:pad+37,healthY=base-29,healthRatio=Math.max(0,Math.min(1,s.health/s.maxHealth));
 drawControlInstruments(c,s,text,line,arc);
 if(!touch||h>=w){drawReferenceDesktop(c,s,text,line,arc);return;}
 // Open, offset arcs resemble worn field instrumentation; no rectangular stat cards.
 arc(healthX,healthY,35,Math.PI*.7,Math.PI*2.3,'#161715d9',9);arc(healthX,healthY,35,Math.PI*.7,Math.PI*.7+Math.PI*1.6*healthRatio,low?red:acid,5);arc(healthX,healthY,43,Math.PI*.7,Math.PI*.7+Math.PI*1.6*s.stamina/100,s.exhausted?red:'#c8a979',2);
 text(String(Math.ceil(s.health)),healthX,healthY+12,40,low?red:white,'center','Bebas');text('HP',healthX,healthY+25,9,muted,'center');if(w>=360){text('SURVIVOR',healthX+(small?53:58),base-46,10,muted);text(s.stance,healthX+(small?53:58),base-27,small?9:11,white);text('PACK '+s.pack+'/12',healthX+(small?53:58),base-10,9,muted);line(healthX+55,base+2,healthX+(small?121:151),base+2,'#d6b27855');}else text('PACK '+s.pack+'/12',healthX,base+20,9,muted,'center');
 const ammoX=landscape?w-245:w-pad; text(s.weapon,ammoX,base-65,small?22:27,white,'right','Bebas');text(s.ammo,ammoX-Math.max(44,30+String(s.reserve).length*10),base-13,small?54:66,s.reloading?'#c8a979':white,'right','Bebas');text('/ '+s.reserve,ammoX,base-15,23,muted,'right','Bebas');text(s.action,ammoX,base+4,9,s.reloading?'#f0ca8d':muted,'right');
 if(s.capacity){const ticks=Math.min(30,s.capacity),spacing=small?4:5;for(let i=0;i<ticks;i++){const x=ammoX-(ticks-i)*spacing;line(x,base-7,x+2,base-7,i<s.ammoValue?acid:'#9f8f733d',3);}}
 // Campaign strip: up to twelve chapter marks and five wave cartridges.
 const cx=w/2,top=small?26:30; text('CHAPTER '+String(s.chapter).padStart(2,'0')+' / '+s.chapterTitle.toUpperCase(),cx,top,small?19:23,white,'center','Bebas');
 const chapterCount=Math.max(1,Math.min(12,s.totalChapters||3)),markStep=chapterCount>3?10:20,markWidth=chapterCount>3?6:12,marksLeft=cx-(chapterCount*markStep-(markStep-markWidth))/2;for(let ch=0;ch<chapterCount;ch++)line(marksLeft+ch*markStep,top+8,marksLeft+ch*markStep+markWidth,top+8,ch<s.chapter?acid:'#d6b27835',2);
 const step=small?22:27;for(let i=0;i<5;i++){const x=cx-(step*5-5)/2+i*step;c.fillStyle=['chapter-clear','complete'].includes(s.phase)||i<s.wave-1?acid:i===s.wave-1?'#ebd39d':'#bdac9028';c.fillRect(x,top+20,step-5,4);}text('WAVE '+s.wave+' / 5',cx,top+41,10,muted,'center');if(s.phase!=='countdown')text(s.alive+' ACTIVE / '+s.inbound+' INBOUND',cx,top+57,small?9:10,acid,'center');
 if(s.missionText)text(s.missionText,w/2,top+75,10,acid,'center');
 // Small skull-like tally, kept away from the pause control.
 const kx=small?w-pad:w-94,ky=small?110:34;text(String(s.kills).padStart(3,'0'),kx,ky,small?28:35,white,'right','Bebas');text('ELIMINATED',kx,ky+13,8,muted,'right');
 if(!small&&!touch){text('BLACKWATER / SIGNAL NINE',pad,31,9,muted);text(s.tactic,pad,52,10,'#cdb991');}
 if(s.phase==='countdown'){const y=h*(landscape?.52:small?.39:.33),n=Math.max(1,Math.ceil(s.countdown));arc(cx,y,43,-Math.PI/2,Math.PI*1.5,'#171713df',7);arc(cx,y,43,-Math.PI/2,-Math.PI/2+Math.PI*2*s.countdown/3,acid,3);text(String(n),cx,y+18,58,white,'center','Bebas');text('WAVE '+s.wave+' INCOMING',cx,y-65,15,acid,'center','Bebas');if(!landscape)text('RELOAD / REPOSITION',cx,y+67,10,muted,'center');}
 }
}

// Desktop field HUD based on the supplied combat reference. Keep the native
// controls and touch layout separate so the interaction hit targets stay intact.
function drawReferenceDesktop(c,s,text,line,arc){
 const w=s.width,h=s.height,small=w<700,pad=small?16:32,white='#eee9dd',muted='#c3bbae',amber='#d9ad6d',red='#d34a3b',cx=w/2;
 const ratio=(a,b)=>Math.max(0,Math.min(1,(Number(a)||0)/(Number(b)||1)));
 // Current mission on the left; chapter progress stays available without
 // covering the crosshair or hiding the native accessible objective text.
 const missionY=small&&s.missionTitle?110:small?26:40;
 text(s.missionTitle||'HOLD THE LINE',pad+17,missionY,small?15:18,white,'left','Bebas');text(s.missionText||(w<500?'SURVIVE THE WAVE':'SURVIVE THE INFECTED · '+s.wave+'/5'),pad+17,missionY+(small?16:20),small?10:12,muted);line(pad,missionY-14,pad,missionY+25,amber,2);
 if(s.fieldProgress!=null){
   const y=missionY+(small?55:31),x=pad+17,width=small?138:192;
   line(x,y,x+width,y,'#201f1e',4);
   line(x,y,x+width*ratio(s.fieldProgress,1),y,amber,3);
 }
 text('L A S T   L I G H T',cx,small?21:27,small?12:16,white,'center','Georgia');text('WAVE  '+s.wave+' / 5',cx,small?43:53,small?19:24,white,'center','Bebas');
 const count=Math.max(1,Math.min(12,s.totalChapters||3)),step=count>3?10:20,bar=count>3?6:12,left=cx-(count*step-(step-bar))/2;for(let i=0;i<count;i++)line(left+i*step,88,left+i*step+bar,88,i<s.chapter?amber:'#d6b27835',2);
 text('CH '+String(s.chapter).padStart(2,'0')+' · '+s.chapterTitle.toUpperCase(),cx,small?65:72,small?9:10,muted,'center');
 const x=pad,y=s.touch?h-370:h-(w<600?180:small?74:104),width=s.touch?Math.min(125,Math.max(68,w-2*pad-152-44-10)):Math.min(small?175:260,Math.max(110,w*.23)),health=ratio(s.health,s.maxHealth),stamina=ratio(s.stamina,100);
 c.fillStyle='#0d1010db';c.fillRect(x,y,width+44,small?60:72);text(health<=.30?'LOW HEALTH':'HEALTH',x+10,y+15,10,health<=.30?'#ffad9d':muted);text(Math.ceil(s.health)+' / '+Math.ceil(s.maxHealth),x+width+32,y+15,small?12:14,white,'right','Bebas');c.fillStyle='#401c1a';c.fillRect(x+10,y+21,width,9);c.fillStyle=red;c.fillRect(x+10,y+21,width*health,9);c.strokeStyle='#cfb6a080';c.strokeRect(x+10,y+21,width,9);
 text(s.exhausted?'EXHAUSTED':'STAMINA',x+10,y+44,10,s.exhausted?'#ffad9d':muted);c.fillStyle='#31302b';c.fillRect(x+10,y+49,width,6);c.fillStyle=s.exhausted?red:'#d3c9b1';c.fillRect(x+10,y+49,width*stamina,6);
 const ax=w-pad,ay=s.touch?y:h-(w<600?177:small?70:96);c.fillStyle='#0d1010dc';c.fillRect(ax-(small?152:200),ay,small?152:200,small?55:70);text(s.weapon,ax-12,ay+16,small?13:16,muted,'right','Bebas');text(s.ammo,ax-65,ay+(small?47:55),small?36:45,white,'right','Bebas');text('/ '+s.reserve,ax-12,ay+(small?46:54),small?16:20,muted,'right','Bebas');
 if(s.revolverChambers){const x=ax-(small?128:164),y=ay+40;arc(x,y,19,0,Math.PI*2,'#a39277',1);s.revolverChambers.forEach((state,i)=>{const a=i*Math.PI/3+(s.revolverAngle||0)-Math.PI/2,px=x+Math.cos(a)*12,py=y+Math.sin(a)*12;c.fillStyle=state==='live'?amber:state==='spent'?'#53392d':'#181b1a';c.beginPath();c.arc(px,py,3.5,0,Math.PI*2);c.fill();});}
 if(s.profile && s.profile!=='Standard')text(s.profile.toUpperCase(),ax-(small?144:190),ay+16,10,amber,'left','Bebas');
 if(s.grenadeEnabled)text('GRENADE  '+(s.grenadeCount??0)+'   ·   H',ax-12,ay+(small?63:82),10,amber,'right','Bebas');
 if(s.phase==='countdown'){const y=h*(small?.39:.33),n=Math.max(1,Math.ceil(s.countdown));arc(cx,y,43,-Math.PI/2,Math.PI*1.5,'#171713df',7);arc(cx,y,43,-Math.PI/2,-Math.PI/2+Math.PI*2*s.countdown/3,amber,3);text(String(n),cx,y+18,58,white,'center','Bebas');text('WAVE '+s.wave+' INCOMING',cx,y-65,15,amber,'center','Bebas');}
}

export function hudControlLayout({width:w,height:h,touch=false}){
 const cx=w/2,loadout={x:cx-108,y:h-45,w:216,h:34},throwing={x:cx-100,y:h-95,w:200,h:30},actions={};
 if(touch){const spec=w<360?[['touchFire',46,48,64,'FIRE'],['touchAim',112,48,44,'AIM'],['touchMelee',112,104,44,'KNIFE'],['touchThrow',46,116,44,'THROW'],['touchReload',46,168,44,'LOAD'],['touchJump',112,160,44,'JUMP'],['touchDuck',112,216,44,'DUCK'],['touchPack',46,220,44,'PACK'],['touchBrace',112,268,44,'BRACE'],['touchSwap',46,272,44,'SWAP'],['touchGrenade',160,210,44,'GRENADE']]:[['touchFire',62,88,70,'FIRE'],['touchAim',143,66,48,'AIM'],['touchMelee',143,126,50,'KNIFE'],['touchThrow',62,167,48,'THROW'],['touchReload',115,218,44,'LOAD'],['touchJump',198,66,44,'JUMP'],['touchDuck',198,126,44,'DUCK'],['touchPack',198,186,44,'PACK'],['touchBrace',198,240,44,'BRACE'],['touchSwap',62,238,44,'SWAP'],['touchGrenade',198,294,44,'GRENADE']];for(const[id,right,bottom,size,label]of spec)actions[id]={x:w-right-size/2,y:h-bottom-size/2,w:size,h:size,label};}

 return{loadout,throwing,actions,pause:{x:touch?w-60:w-(w<700?165:210),y:10,w:44,h:44}};
}
const appliedLayouts=new WeakMap();
export function applyHUDControlLayout(doc,s){const key=[s.width,s.height,s.touch].join(':'),prior=appliedLayouts.get(doc);if(prior?.key===key)return prior.layout;const layout=hudControlLayout(s),set=(id,r)=>{const e=doc.getElementById(id);if(!e)return;Object.assign(e.style,{position:'absolute',left:r.x+'px',top:r.y+'px',right:'auto',bottom:'auto',width:r.w+'px',height:r.h+'px',transform:'none',minHeight:'0'});};set('pauseButton',layout.pause);if(s.touch){const parent=doc.getElementById('touchActions');if(parent)Object.assign(parent.style,{left:'0',top:'0',right:'auto',bottom:'auto',width:'100%',height:'100%',display:'block',pointerEvents:'none'});for(const[id,r]of Object.entries(layout.actions))set(id,r);}else{set('equipmentSlots',layout.loadout);set('throwControl',layout.throwing);}appliedLayouts.set(doc,{key,layout});return layout;}
function drawControlInstruments(c,s,text,line,arc){const layout=hudControlLayout(s),acid='#d6b278',muted='#bbb29d',white='#ece8d8';
 const plate=(x,y,w,h,active=false)=>{c.fillStyle=active?'#b4935b30':'#101310ba';c.strokeStyle=active?acid:'#b5a07a55';c.lineWidth=1;c.beginPath();c.moveTo(x+9,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h-8);c.lineTo(x+w-8,y+h);c.lineTo(x,y+h);c.lineTo(x,y+9);c.closePath();c.fill();c.stroke();};
 const icon=(kind,x,y,scale,color)=>{const paths={rifle:[[0,12],[12,12],[19,5],[41,5],[41,2],[47,2],[47,7],[70,7],[70,11],[44,11],[39,17],[27,17],[24,25],[18,25],[20,14],[12,14],[3,23],[0,23]],pistol:[[14,5],[57,5],[57,10],[40,10],[40,17],[29,17],[26,27],[15,27],[21,12],[14,12]],knife:[[3,23],[20,13],[25,15],[34,7],[70,1],[46,18],[31,20],[29,26],[23,20],[8,27]],pump:[[1,12],[13,12],[27,5],[71,5],[71,9],[43,9],[40,15],[28,15],[22,25],[10,25],[16,12]]};c.save();c.translate(x,y);c.scale(scale,scale);c.fillStyle=color;c.beginPath();paths[kind].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill();c.restore();};
 const p=layout.pause;arc(p.x+p.w/2,p.y+p.h/2,17,0,Math.PI*2,'#c8b59366',1);line(p.x+18,p.y+15,p.x+18,p.y+29,acid,2);line(p.x+26,p.y+15,p.x+26,p.y+29,acid,2);
 if(s.touch){for(const[id,r]of Object.entries(layout.actions)){if(id==='touchGrenade'&&!s.grenadeEnabled)continue;const active=id==='touchFire'&&s.fireHeld||id==='touchAim'&&s.aiming||id==='touchDuck'&&s.crouched||id==='touchMelee'&&s.knifeActive,centerX=r.x+r.w/2,centerY=r.y+r.h/2;c.fillStyle=active?'#c5a96d38':'#141713c4';c.beginPath();c.arc(centerX,centerY,r.w/2-1,0,Math.PI*2);c.fill();arc(centerX,centerY,r.w/2-2,0,Math.PI*2,id==='touchFire'?acid:active?acid:'#bba8807a',id==='touchFire'?2:1);if(id==='touchFire'){arc(centerX,centerY,10,0,Math.PI*2,white,1);line(centerX-15,centerY,centerX-7,centerY,white);line(centerX+7,centerY,centerX+15,centerY,white);text('FIRE',centerX,centerY+25,9,acid,'center');}else{text(r.label,centerX,centerY+3,Math.min(10,r.w/4.1),white,'center');if(id==='touchThrow')text(String(s.bladeCount??10),centerX,centerY+16,10,acid,'center');if(id==='touchGrenade')text(String(s.grenadeCount??0),centerX,centerY+16,10,acid,'center');}}return;}
 const kinds=['rifle','pistol','knife','pump'],keys=['1','2','3','4'];for(let i=0;i<4;i++){const x=layout.loadout.x+i*56,y=layout.loadout.y,selected=i===(s.selectedSlot??0),enabled=s.slotsEnabled?.[i]!==false;plate(x,y,48,34,selected);text(keys[i],x+7,y+10,9,enabled?acid:'#8c897c');icon(kinds[i],x+7,y+14,.50,enabled?selected?white:muted:'#716f64');if(selected){line(x+8,y+32,x+40,y+32,acid,2);}}
 const r=layout.throwing;plate(r.x,r.y,r.w,r.h,!!s.throwReady);text('G',r.x+14,r.y+20,15,s.throwReady?white:muted,'center','Bebas');line(r.x+27,r.y+6,r.x+27,r.y+r.h-6,'#c0b08c5c');icon('knife',r.x+34,r.y+6,.50,s.throwReady?acid:muted);text('THROW',r.x+77,r.y+19,10,white);text(String(s.bladeCount??10)+' / 10',r.x+r.w-9,r.y+21,17,s.throwReady?acid:muted,'right','Bebas');text(s.throwHint||(s.bladeCount===0?'E RECOVER BLADES':'AIM / G THROW / E RECOVER'),s.width/2,r.y+r.h+11,9,muted,'center');text(s.knifeLabel||'V QUICK KNIFE / 3 EQUIP',s.width/2,r.y-7,9,acid,'center');if(s.grenadeEnabled)text('H GRENADE / '+(s.grenadeCount??0),s.width/2,r.y-19,9,acid,'center');
}
