// Rendering-independent movement, perception and navigation. Units are metres/seconds.
export const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const overlap = (p,c,r) => p.x+r>c.minX&&p.x-r<c.maxX&&p.z+r>c.minZ&&p.z-r<c.maxZ;
export class CollisionWorld {
  constructor(bounds,colliders){this.bounds=bounds;this.colliders=colliders;}
  free(x,z,r=.3,height=1.78,feet=0){
    const b=this.bounds;if(x-r<b.minX||x+r>b.maxX||z-r<b.minZ||z+r>b.maxZ)return false;
    return !this.colliders.some(c=>!c.disabled&&c.maxY>.18&&feet<c.maxY-.015&&feet+height>c.minY+.015&&overlap({x,z},c,r));
  }
  move(p,dx,dz,r=.3,height=1.78){
    const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.10));
    for(let i=0;i<n;i++){if(this.free(p.x+dx/n,p.z,r,height,p.y||0))p.x+=dx/n;if(this.free(p.x,p.z+dz/n,r,height,p.y||0))p.z+=dz/n;}
  }
  routeClear(a,b,r=.32,height=1.78){const n=Math.max(1,Math.ceil(distance(a,b)/.2));for(let i=1;i<=n;i++)if(!this.free(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,r,height))return false;return true;}
  // Segment/AABB slabs; returns the first fraction of travel, 1 for an unobstructed segment.
  trace(a,b,skip=null){let nearest=1;
    for(const c of this.colliders){if(c.disabled||c===skip)continue;let lo=0,hi=1;
      for(const axis of ['X','Y','Z']){const k=axis.toLowerCase(),d=b[k]-a[k],min=c['min'+axis],max=c['max'+axis];
        if(Math.abs(d)<1e-8){if(a[k]<min||a[k]>max){hi=-1;break;}}else{const t1=(min-a[k])/d,t2=(max-a[k])/d;lo=Math.max(lo,Math.min(t1,t2));hi=Math.min(hi,Math.max(t1,t2));}}
      if(lo<=hi&&hi>=0)nearest=Math.min(nearest,Math.max(0,lo));
    }return nearest;
  }
  visible(a,b){return this.trace(a,b)>.995;}
}
export class CharacterMotor {
  constructor(position,world){this.position=position;this.world=world;this.crouched=false;this.velocity=0;this.grounded=true;}
  get height(){return this.crouched?1.05:1.78;}
  setCrouch(want){if(want||this.world.free(this.position.x,this.position.z,.3,1.78,this.position.y))this.crouched=want;return this.crouched;}
  jump(){if(!this.grounded||this.crouched)return false;this.velocity=5.8;this.grounded=false;return true;}
  step(dx,dz,dt){const p=this.position,oldY=p.y;this.velocity-=16*dt;let nextY=oldY+this.velocity*dt;
    // Land on low props and stop at ceilings. Horizontal movement uses the actual feet height.
    let floor=0;for(const c of this.world.colliders){if(c.disabled||!overlap(p,c,.29))continue;
      if(this.velocity<=0&&oldY>=c.maxY-.025&&nextY<=c.maxY)floor=Math.max(floor,c.maxY);
      if(this.velocity>0&&oldY+this.height<=c.minY+.025&&nextY+this.height>=c.minY){nextY=c.minY-this.height;this.velocity=0;}}
    this.grounded=nextY<=floor;p.y=Math.max(floor,nextY);if(this.grounded)this.velocity=0;
    this.world.move(p,dx,dz,.3,this.height);
  }
}
export class GridNavigation {
  constructor(bounds,free){this.bounds=bounds;this.free=free;this.cell=.6;this.w=Math.ceil((bounds.maxX-bounds.minX)/this.cell)+1;this.h=Math.ceil((bounds.maxZ-bounds.minZ)/this.cell)+1;this.walk=new Uint8Array(this.w*this.h);this.rebuild();this.searches=0;}
  rebuild(){for(let i=0;i<this.walk.length;i++){const p=this.point(i);this.walk[i]=this.free(p.x,p.z,.32)?1:0;}}
  point(i){return {x:this.bounds.minX+(i%this.w)*this.cell,y:0,z:this.bounds.minZ+Math.floor(i/this.w)*this.cell};}
  index(p){const x=Math.max(0,Math.min(this.w-1,Math.round((p.x-this.bounds.minX)/this.cell))),z=Math.max(0,Math.min(this.h-1,Math.round((p.z-this.bounds.minZ)/this.cell)));return z*this.w+x;}
  nearest(p){const n=this.index(p);if(this.walk[n])return n;let best=-1,d=Infinity;for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){const x=n%this.w+dx,z=Math.floor(n/this.w)+dz,i=z*this.w+x;if(x<0||z<0||x>=this.w||z>=this.h||!this.walk[i])continue;const dd=distance(this.point(i),p);if(dd<d){d=dd;best=i;}}return best;}
  path(from,to){this.searches++;const start=this.nearest(from),goal=this.nearest(to);if(start<0||goal<0)return [];const came=new Int32Array(this.walk.length).fill(-1),queue=new Int32Array(this.walk.length);let head=0,tail=1;queue[0]=start;came[start]=start;
    while(head<tail){const a=queue[head++];if(a===goal)break;const x=a%this.w,z=Math.floor(a/this.w);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz,i=nz*this.w+nx;if(nx<0||nz<0||nx>=this.w||nz>=this.h||!this.walk[i]||came[i]>=0)continue;came[i]=a;queue[tail++]=i;}}
    if(came[goal]<0)return [];const result=[];for(let end=goal;end!==start;end=came[end])result.push(this.point(end));return result.reverse();
  }
}
export function canSee(world,observer,target,{range=15,fov=.05,crouched=false,forward=null}={}){
  const d=distance(observer,target);if(d>(crouched?range*.55:range))return false;
  if(forward&&d>2.4&&((target.x-observer.x)*forward.x+(target.z-observer.z)*forward.z)/d<fov)return false;
  return world.visible(observer,target);
}
export function chooseVictim(world,origin,people,player,forward){
  let best=null,score=Infinity;
  for(const target of [...people,player]){if(!target||target.alive===false||target.infection>0)continue;const d=distance(origin,target);
    if(d>=score||!canSee(world,origin,{x:target.x,y:target.eye??1.35,z:target.z},{forward,crouched:target.crouched,range:target.isPlayer?16:13}))continue;
    best=target;score=d;
  }return best;
}
export function biteInReach(world,attacker,target,range=1.55,attackHeight=1.05){return distance(attacker,target)<range&&Math.abs((attacker.y||0)-(target.y||0))<1.0&&world.visible({x:attacker.x,y:(attacker.y||0)+attackHeight,z:attacker.z},{x:target.x,y:(target.y||0)+.9,z:target.z});}

// Civilians commit to an escape route, look back, enter a room and crouch behind cover.
// Decisions run at 4 Hz; movement and pose remain smooth at the simulation rate.
export function updateSurvivor(a,dt,{world,nav,shelters,threats,actors,operateDoor}){
  const p=a.position;a.think=(a.think||0)-dt;a.fear=Math.max(0,(a.fear||0)-dt);
  if(a.think<=0){a.think=.25;let closest=null,best=11;
    for(const t of threats){if(t.dead)continue;const pos=t.position||t.root.position,d=distance(p,pos);if(d<best&&world.visible({x:p.x,y:1.35,z:p.z},{x:pos.x,y:1.1,z:pos.z})){best=d;closest=pos;}}
    if(closest){a.fear=7;a.threat={x:closest.x,z:closest.z};if(a.stage==='hide'&&best<4){a.stage='exit';a.avoidShelter=a.shelter;}}
    if(!a.shelter){const ranked=shelters.filter(s=>!s.door.jammed).map(s=>({s,cost:distance(p,s.approach)+actors.filter(o=>o!==a&&o.person.alive&&o.shelter===s).length*7+(actors.filter(o=>o!==a&&o.person.alive&&o.shelter===s).length>=(s.capacity||4)?100:0)+(a.avoidShelter===s?75:0)+(a.threat&&distance(s.approach,a.threat)<3?25:0)})).sort((a,b)=>a.cost-b.cost);a.shelter=ranked[0]?.s;const taken=new Set(actors.filter(o=>o!==a&&o.shelter===a.shelter).map(o=>o.hideSlot));a.hideSlot=Array.from({length:a.shelter?.capacity||4},(_,i)=>(a.shelter?.capacity||4)-1-i).find(i=>!taken.has(i))??a.index%4;a.stage='approach';}
  }
  const s=a.shelter;if(!s)return;
  let target=s.approach;
  const inside=p.x>s.minX&&p.x<s.maxX&&p.z>s.minZ&&p.z<s.maxZ;
  if(inside&&a.stage==='approach')a.stage='hide';
  if(a.stage==='approach'&&distance(p,s.approach)<.8){if(!s.door.open)operateDoor(s.door,true);a.stage='enter';}
  if(a.stage==='enter'){target=s.entry;if(!s.door.open&&distance(p,s.door.position)<2.4)operateDoor(s.door,true);if(distance(p,s.entry)<.65)a.stage='hide';}
  if(a.stage==='exit'){target=s.entry;if(distance(p,s.entry)<.75){operateDoor(s.door,true);a.stage='exitDoor';}}
  if(a.stage==='exitDoor'){target=s.approach;if(!s.door.open&&distance(p,s.door.position)<2.4)operateDoor(s.door,true);if(distance(p,s.approach)<.65){a.shelter=null;a.path=[];return;}}
  let waiting=false;
  if(a.stage==='hide'){target={x:s.entry.x+s.direction*(.35+a.hideSlot*.68),y:0,z:s.hide.z};if(!s.door.open&&!inside){a.stage='approach';a.path=[];return;}
    if(inside&&s.door.open)operateDoor(s.door,false);
    // Fill the deepest assigned spots first so resting people never seal the narrow nook entrance.
    waiting=actors.some(o=>o!==a&&o.person.alive&&o.shelter===s&&o.hideSlot>a.hideSlot&&o.state!=='hide');
    if(waiting)target={x:s.entry.x+s.direction*(1.5+(a.hideSlot%3)*.75),y:0,z:s.entry.z-1+(a.hideSlot%2)*.7};
    if(waiting&&distance(p,target)<.3){a.state='waiting';a.speed=0;return;}
    if(!waiting&&distance(p,target)<.24){a.state=a.person.infection>0?'wounded':'hide';a.speed=0;return;}}
  a.state=a.fear>0?'flee':a.person.infection>0?'wounded':'walk';a.speed=a.person.kind==='animal'?(a.fear?3.6:1.8):(a.fear?3.15:1.65);if(a.person.infection>0)a.speed*=.7;
  a.pathTimer=(a.pathTimer||0)-dt;const blocked=!world.routeClear(p,target,.26);
  if(blocked){if(a.pathTimer<=0){a.path=nav.path(p,target);a.pathTimer=.9;}while(a.path?.length&&distance(p,a.path[0])<.35)a.path.shift();if(!a.path?.length){a.speed=0;return;}target=a.path[0];}
  let dx=target.x-p.x,dz=target.z-p.z,len=Math.hypot(dx,dz);if(len<.05){a.speed=0;return;}dx/=len;dz/=len;
  for(const other of actors){if(other===a||!other.person.alive)continue;const ox=p.x-other.position.x,oz=p.z-other.position.z,d2=ox*ox+oz*oz;if(d2>.001&&d2<.48){dx+=ox/d2*.12;dz+=oz/d2*.12;}}
  len=Math.hypot(dx,dz);world.move(p,dx/len*a.speed*dt,dz/len*a.speed*dt,.25,1.7);a.angle=Math.atan2(dx,dz);
}
