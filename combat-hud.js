// Original game-instrument HUD. Canvas visuals; native DOM controls/text remain accessible.
export class CombatHUD {
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');}
 draw(s){const{width:w,height:h,touch=false}=s,c=this.ctx,dpr=Math.min(1.5,s.ratio||1);if(!c)return;if(this.canvas.width!==Math.round(w*dpr)||this.canvas.height!==Math.round(h*dpr)){this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);}c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);c.lineCap='butt';const small=w<700,landscape=touch&&h<520,pad=small?20:32,base=touch?(landscape?h-40:h-257):h-67,acid='#dce7bd',white='#f0efda',muted='#becbb2',red='#e47e63';
 const line=(x,y,x2,y2,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();};const text=(t,x,y,size,color=white,align='left',font='Barlow')=>{c.font=`${size}px ${font}, sans-serif`;c.fillStyle=color;c.textAlign=align;c.shadowColor='#000c';c.shadowBlur=4;c.fillText(t,x,y);c.shadowBlur=0;};
 const arc=(x,y,r,from,to,color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,from,to);c.stroke();};
 const low=s.health<30,healthX=landscape?185:pad+37,healthY=base-29,healthRatio=Math.max(0,Math.min(1,s.health/s.maxHealth));
 // Open, offset arcs resemble worn field instrumentation; no rectangular stat cards.
 arc(healthX,healthY,35,Math.PI*.7,Math.PI*2.3,'#111a16c9',9);arc(healthX,healthY,35,Math.PI*.7,Math.PI*.7+Math.PI*1.6*healthRatio,low?red:acid,5);arc(healthX,healthY,43,Math.PI*.7,Math.PI*.7+Math.PI*1.6*s.stamina/100,s.exhausted?red:'#d1ba88',2);
 text(String(Math.ceil(s.health)),healthX,healthY+12,40,low?red:white,'center','Bebas');text('HP',healthX,healthY+25,9,muted,'center');text('SURVIVOR',healthX+(small?53:58),base-46,10,muted);text(s.stance,healthX+(small?53:58),base-27,small?9:11,white);text('PACK '+s.pack+'/12',healthX+(small?53:58),base-10,9,muted);line(healthX+55,base+2,healthX+(small?121:151),base+2,'#dce7bd55');
 const ammoX=landscape?w-245:w-pad; text(s.weapon,ammoX,base-65,small?22:27,white,'right','Bebas');text(s.ammo,ammoX-Math.max(44,30+String(s.reserve).length*10),base-13,small?54:66,s.reloading?'#d1ba88':white,'right','Bebas');text('/ '+s.reserve,ammoX,base-15,23,muted,'right','Bebas');text(s.action,ammoX,base+4,9,s.reloading?'#f0ca8d':muted,'right');
 if(s.capacity){const ticks=Math.min(30,s.capacity),spacing=small?4:5;for(let i=0;i<ticks;i++){const x=ammoX-(ticks-i)*spacing;line(x,base-7,x+2,base-7,i<s.ammoValue?acid:'#8294773d',3);}}
 // Campaign strip: three chapter marks and five wave cartridges.
 const cx=w/2,top=small?26:30; text('CHAPTER '+String(s.chapter).padStart(2,'0')+' / '+s.chapterTitle.toUpperCase(),cx,top,small?19:23,white,'center','Bebas');
 for(let ch=0;ch<3;ch++)line(cx-25+ch*20,top+8,cx-13+ch*20,top+8,ch<s.chapter?acid:'#dce7bd35',2);
 const step=small?22:27;for(let i=0;i<5;i++){const x=cx-(step*5-5)/2+i*step;c.fillStyle=['chapter-clear','complete'].includes(s.phase)||i<s.wave-1?acid:i===s.wave-1?'#ebd39d':'#b8c9ad28';c.fillRect(x,top+20,step-5,4);}text('WAVE '+s.wave+' / 5',cx,top+41,10,muted,'center');text(s.phase==='countdown'?'INCOMING':s.alive+' ACTIVE / '+s.inbound+' INBOUND',cx,top+57,small?9:10,acid,'center');
 // Small skull-like tally, kept away from the pause control.
 const kx=small?w-pad:w-94,ky=small?110:34;text(String(s.kills).padStart(3,'0'),kx,ky,small?28:35,white,'right','Bebas');text('ELIMINATED',kx,ky+13,8,muted,'right');
 if(!small&&!touch){text('BLACKWATER / SIGNAL NINE',pad,31,9,muted);text(s.tactic,pad,52,10,'#d4c39e');}
 if(s.phase==='countdown'){const y=h*(landscape?.52:small?.39:.33),n=Math.max(1,Math.ceil(s.countdown));arc(cx,y,43,-Math.PI/2,Math.PI*1.5,'#101a13cf',7);arc(cx,y,43,-Math.PI/2,-Math.PI/2+Math.PI*2*s.countdown/3,acid,3);text(String(n),cx,y+18,58,white,'center','Bebas');text('WAVE '+s.wave+' INCOMING',cx,y-65,15,acid,'center','Bebas');if(!landscape)text('RELOAD / REPOSITION',cx,y+67,10,muted,'center');}
 }
}
