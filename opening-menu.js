// Original layered title scene. Artwork and native controls share this layout.
export const MENU_ASSETS={city:'./assets/menu/city.webp',infected:'./assets/menu/infected.webp',title:'./assets/menu/title.webp',plates:'./assets/menu/plates.webp'};
export const MENU_ACTIONS=['deploy','briefingOpen','arsenalOpen','profilesOpen','settingsOpen'];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function openingLayout(width,height){
 const compact=height<560&&width>height,portrait=width<900&&!compact;
 let x,top,w,logoW,logoH,startY,buttonH,gap,firstY,optionW,font,boxes={};
 if(compact){x=20;top=12;w=226;logoW=180;logoH=116;startY=138;buttonH=44;gap=8;firstY=194;optionW=190;font=17;
  if(height<380){logoW=150;logoH=97;startY=116;firstY=170;optionW=176;}
 }else if(portrait){x=22;top=height<560?10:height<650?20:36;w=Math.min(326,width-44);logoW=height<560?150:height<650?178:Math.min(224,w*.66);logoH=logoW*504/780;startY=height<560?top+logoH+10:Math.min(height-(height<650?394:434),top+logoH+(height<650?38:Math.min(156,height*.16)));buttonH=height<650?44:50;gap=8;firstY=startY+(height<560?44:height<650?50:60)+(height<560?20:28);optionW=w;font=height<650?18:21;
 }else{const s=Math.min(width/1672,height/941);x=106*s;top=58*s;w=420*s;logoW=410*s;logoH=265*s;startY=352*s;buttonH=Math.max(44,58*s);gap=12*s;firstY=468*s;optionW=w;font=clamp(29*s,18,31);}
 boxes.deploy={x,y:startY,w,h:compact||height<560?44:portrait?(height<650?50:60):Math.max(54,86*Math.min(width/1672,height/941))};
 for(let i=1;i<MENU_ACTIONS.length;i++)boxes[MENU_ACTIONS[i]]={x:compact?x+((i-1)%2)*(optionW+10):x,y:firstY+(compact?Math.floor((i-1)/2):i-1)*(buttonH+gap),w:optionW,h:buttonH};
 const soundY=height-58;boxes.sound={x,y:soundY,w:130,h:44};boxes.creditsOpen={x:width-126,y:soundY,w:106,h:44};
 const status=compact?{x:x+w+16,y:startY-21,w:width-x-w-36,h:18}:{x,y:boxes.deploy.y+boxes.deploy.h+5,w:Math.max(w,260),h:18};
 boxes.retry=compact?{x:x+w+16,y:startY,w:190,h:44}:height<560?{x:width-166,y:top,w:144,h:44}:{x,y:Math.min(height-112,boxes.settingsOpen.y+boxes.settingsOpen.h+8),w:190,h:44};
 return{width,height,boxes,title:{x,y:top,w:logoW,h:logoH},status,font,compact,portrait,footer:{x:width-22,y:height-8},character:portrait?{x:width*.64,y:height*.62,w:width*.37,h:height*.3}:null};
}

// Shared with Canvas, including cover crop/anchor coordinates for effect placement.
export function coverFrame(width,height,imageWidth=1672,imageHeight=941){const scale=Math.max(width/imageWidth,height/imageHeight);return{x:(width-imageWidth*scale)*.53,y:(height-imageHeight*scale)*.5,w:imageWidth*scale,h:imageHeight*scale};}
const position=(r,x,y)=>({x:r.x+r.w*x,y:r.y+r.h*y});
export function paintOpening(ctx,images,state,layout,time=0){
 const{width:w,height:h,boxes}=layout,frame=coverFrame(w,h),motion=state.motion!==false,t=motion?time:0;
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#080f16';ctx.fillRect(0,0,w,h);
 if(layout.portrait)frame.x=(w-frame.w)*.79;
 else if(w/h<1.7)frame.x=(w-frame.w)*.72;
 if(images.city)ctx.drawImage(images.city,frame.x,frame.y,frame.w,frame.h);
 const wash=(x,y,rx,ry,color,alpha)=>{ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color);g.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();};
 // Bounded atmospheric light/fog passes, not a second WebGL scene.
 for(const[x,y,r]of[[.473,.54,.075],[.616,.517,.025],[.527,.506,.033]]){const p=position(frame,x,y),f=.77+Math.sin(t*8+x*23)*.12+Math.sin(t*13+y)*.07;wash(p.x,p.y,frame.w*r,frame.h*r*1.4,'rgba(244,123,43,.34)',f);}
 for(let i=0;i<5;i++){const x=frame.x+frame.w*(.34+i*.145+Math.sin(t*.05+i*1.9)*.018),y=frame.y+frame.h*(.58+i*.037);wash(x,y,frame.w*.19,frame.h*.06,'rgba(156,181,196,.16)',.33);}
 const beacon=position(frame,.585,.115);wash(beacon.x,beacon.y,frame.w*.012,frame.h*.012,'rgba(255,55,48,.85)',motion?.2+Math.pow(Math.max(0,Math.sin(t*1.6)),12)*.8:.6);
 if(motion){ctx.fillStyle='#f4b46d';for(let i=0;i<18;i++){const age=(t*.19+i*.193)%1,p=position(frame,.465+(Math.sin(i*41.3+t*.4)*.018),.54-age*.14);ctx.globalAlpha=(1-age)*.35;ctx.fillRect(p.x,p.y,1.2,1.8);}ctx.globalAlpha=1;
  ctx.strokeStyle='#a9c7d7';ctx.lineWidth=.7;for(let i=0;i<18;i++){const p=position(frame,.48+(i%6)*.027,.76+Math.floor(i/6)*.039);ctx.globalAlpha=.07+Math.max(0,Math.sin(t*1.8+i*3.4))*.09;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+frame.w*(.004+i%3*.003),p.y);ctx.stroke();}ctx.globalAlpha=1;
 }
 if(layout.portrait||layout.compact){
   // Keep the radio operator visible above the controls on narrow screens.
   ctx.fillStyle='rgba(4,9,13,.18)';ctx.fillRect(0,0,w,h);
   if(ctx.createLinearGradient && typeof CanvasGradient!=='undefined'){
     const shade=ctx.createLinearGradient(0,boxes.deploy.y-96,0,h);
     shade.addColorStop(0,'rgba(4,9,13,0)');shade.addColorStop(.42,'rgba(4,9,13,.74)');
     shade.addColorStop(1,'rgba(4,9,13,.97)');
     ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
   }else for(let i=0;i<64;i++){
     ctx.fillStyle='rgba(4,9,13,'+Math.min(.89,.14+i*.018)+')';
     const y=boxes.deploy.y-75;
     ctx.fillRect(0,y+(h-y)*i/64,w,Math.ceil((h-y)/64));
   }
 }
 if(images.title)ctx.drawImage(images.title,layout.title.x,layout.title.y,layout.title.w,layout.title.h);
 const label=(text,x,y,size,align='left',color='#e1dece',font='Georgia')=>{ctx.font=`${size}px ${font}, serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.shadowColor='#000';ctx.shadowBlur=4;ctx.fillText(text,x,y);ctx.shadowBlur=0;};
 for(const id of MENU_ACTIONS){const r=boxes[id],active=state.focus===id||state.hover===id,disabled=id==='deploy'&&!state.ready;ctx.save();ctx.globalAlpha=disabled?.58:1;
  const primary=id==='deploy';
  if(primary||active){
    ctx.fillStyle=primary?(active?'#ffd391':'#e4aa60'):'#d5b68f24';
    ctx.beginPath();ctx.moveTo(r.x,r.y);ctx.lineTo(r.x+r.w,r.y);
    ctx.lineTo(r.x+r.w,r.y+r.h-10);ctx.lineTo(r.x+r.w-10,r.y+r.h);
    ctx.lineTo(r.x,r.y+r.h);ctx.fill();
    ctx.fillStyle=primary?'#312114':'#f5be7d';
    ctx.fillRect(r.x+5,r.y+5,2,r.h-10);
  }else{
    ctx.fillStyle='#e4c7a330';ctx.fillRect(r.x,r.y+r.h-1,r.w,1);
  }
  if(state.focus===id){ctx.strokeStyle='#fff1cf';ctx.lineWidth=1.5;ctx.strokeRect(r.x-3,r.y-3,r.w+6,r.h+6);}
  const caption=state.labels?.[id]||{deploy:'START GAME',briefingOpen:'MISSION BRIEFING',arsenalOpen:'ARSENAL',profilesOpen:'STORY RECORDS',settingsOpen:'SETTINGS'}[id];
  const ink=primary?'#231b14':active?'#ffce81':'#e5e1d4';
  let size=Math.min(r.h*.65,layout.font*(primary?1.55:1.14));
  ctx.font=size+'px Bebas, sans-serif';
  while(size>13&&ctx.measureText(caption).width>r.w-52){size--;ctx.font=size+'px Bebas, sans-serif';}
  ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle=ink;
  ctx.fillText(caption,r.x+19,r.y+r.h*.54);
  if(primary||active){
   ctx.beginPath();const x=r.x+r.w-25,y=r.y+r.h*.5;
   ctx.moveTo(x-4,y-6);ctx.lineTo(x+3,y);ctx.lineTo(x-4,y+6);ctx.lineWidth=2;ctx.strokeStyle=ink;ctx.stroke();
  }
  ctx.restore();
 }
 let status=state.status||'';const statusSize=layout.compact?11:12;ctx.font=`${statusSize}px Barlow, sans-serif`;if(ctx.measureText(status).width>layout.status.w-8){while(status.length&&ctx.measureText(status+'…').width>layout.status.w-8)status=status.slice(0,-1);status+='…';}label(status,layout.status.x+3,layout.status.y+8,statusSize,'left','#b8c4cb','Barlow');
 if(state.retry){const r=boxes.retry;ctx.fillStyle='#17212a';ctx.fillRect(r.x,r.y,r.w,r.h);label('RETRY LOADING',r.x+14,r.y+r.h/2,15);}
 label(state.sound?'SOUND ON':'SOUND OFF',boxes.sound.x+7,boxes.sound.y+22,12,'left',state.focus==='sound'?'#fff0d2':'#c4c8c7','Barlow');label('CREDITS',boxes.creditsOpen.x+15,boxes.creditsOpen.y+22,10,'left','#c4c8c7','Barlow');
 label(state.version||'',layout.footer.x,layout.footer.y,9,'right','#b9c1c5','Barlow');
}

export class OpeningMenu{
 constructor({canvas,menu,doc=document,state,raf=callback=>globalThis.requestAnimationFrame(callback),caf=handle=>globalThis.cancelAnimationFrame(handle),loadImage=src=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Menu artwork could not load: '+src));image.src=src;})}){
  this.canvas=canvas;this.menu=menu;this.doc=doc;this.state=state;this.raf=raf;this.caf=caf;this.ctx=canvas.getContext('2d');this.images={};this.listeners=[];this.running=true;this.focus='';this.hover='';this.lastPaint=-Infinity;this.lastSignature='';this.startedAt=null;this.error=null;
  const listen=(el,event,fn)=>{el?.addEventListener(event,fn);this.listeners.push([el,event,fn]);};
  for(const id of [...MENU_ACTIONS,'sound','creditsOpen']){const el=doc.getElementById(id);listen(el,'pointerenter',()=>{this.hover=id;});listen(el,'pointerleave',()=>{this.hover='';});listen(el,'focus',()=>{this.focus=id;});listen(el,'blur',()=>{this.focus='';});}
  listen(doc.getElementById('openingActions'),'keydown',event=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(event.code)||menu.inert)return;const available=MENU_ACTIONS.map(id=>doc.getElementById(id)).filter(el=>el&&!el.disabled),current=available.indexOf(doc.activeElement);let index=event.code==='Home'?0:event.code==='End'?available.length-1:((current<0?event.code==='ArrowDown'?-1:0:current)+(event.code==='ArrowDown'?1:-1)+available.length)%available.length;if(available[index]){event.preventDefault();available[index].focus();}});
  if(this.ctx){this.loaded=Promise.all(Object.entries(MENU_ASSETS).filter(([key])=>key==="city"||key==="title").map(async([key,src])=>{const image=await loadImage(src);if(this.running&&!this.error)this.images[key]=image;})).then(()=>{if(this.running)this.ready=true;}).catch(error=>{if(!this.running)return;this.error=error;this.images={};this.caf(this.frame);this.frame=null;menu.classList.add('opening-art-error');});}
  else this.loaded=Promise.resolve();
  doc.fonts?.ready.then(()=>{if(this.running)this.lastSignature='';});
  this.tick=this.tick.bind(this);this.frame=this.ctx?this.raf(this.tick):null;
 }
 tick(now){if(!this.running||this.error)return;this.frame=this.raf(this.tick);if(!this.ctx||!this.ready||this.doc.hidden||this.menu.hidden)return;const state={...this.state(),focus:this.focus,hover:this.hover};state.motion=state.motion&&!this.menu.inert;const w=globalThis.innerWidth||this.canvas.clientWidth||1280,h=globalThis.innerHeight||this.canvas.clientHeight||720,ratio=Math.min(globalThis.devicePixelRatio||1,state.touch?1:1.5),signature=JSON.stringify([state,w,h,ratio]);if(now-this.lastPaint<1000/(state.touch?15:30))return;if(!state.motion&&signature===this.lastSignature)return;this.startedAt??=now;this.lastSignature=signature;this.lastPaint=now;
  if(this.canvas.width!==Math.round(w*ratio)||this.canvas.height!==Math.round(h*ratio)){this.canvas.width=Math.round(w*ratio);this.canvas.height=Math.round(h*ratio);}this.ctx.setTransform(ratio,0,0,ratio,0,0);
  if(this.layout?.width!==w||this.layout?.height!==h){this.layout=openingLayout(w,h);const layout=this.layout;
   for(const[id,rect]of Object.entries(layout.boxes)){const el=this.doc.getElementById(id);if(el)Object.assign(el.style,{position:'absolute',left:rect.x+'px',top:rect.y+'px',width:rect.w+'px',height:rect.h+'px'});}
   const title=this.doc.getElementById('openingTitle');if(title)Object.assign(title.style,{left:layout.title.x+'px',top:layout.title.y+'px',width:layout.title.w+'px',height:layout.title.h+'px'});
   const status=this.doc.getElementById('loadStatus');if(status)Object.assign(status.style,{left:layout.status.x+'px',top:layout.status.y+'px',width:layout.status.w+'px'});
  }
  const layout=this.layout;
  paintOpening(this.ctx,this.images,state,layout,(now-this.startedAt)/1000);
  this.menu.classList.add('opening-canvas');
 }
 stop(){if(!this.running)return;this.running=false;this.caf(this.frame);for(const[el,event,fn]of this.listeners)el?.removeEventListener?.(event,fn);this.listeners=[];this.images={};this.canvas.width=1;this.canvas.height=1;this.menu.classList.remove('opening-canvas');}
}
