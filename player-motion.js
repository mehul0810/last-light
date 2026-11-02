// Metres/seconds. Direction changes and stopping have no residual sliding.
export const PLAYER_PACE=Object.freeze({walk:3.8,sprint:7.2,aim:2.25,crouch:1.65,acceleration:60,drain:16,recovery:18,recoveryDelay:.65,restart:24});
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export class PlayerPace {
  constructor(){this.exhausted=false;this.recoveryDelay=0;this.reset();}
  reset(){this.speed=0;this.actualSpeed=0;this.x=0;this.z=0;this.wantSprint=false;this.sprinting=false;this.runBlend=0;this.fireHold=0;this.phase=0;this.stride=0;this.footstep=false;this.landing=0;}
  plan(dt,{x=0,z=0,run=false,aim=false,fire=false,crouched=false,ready=true,stamina=100}={}){
    if(stamina<=.1)this.exhausted=true;
    if(this.exhausted&&stamina>=PLAYER_PACE.restart)this.exhausted=false;
    this.fireHold=fire ? .2 : Math.max(0,this.fireHold-dt);
    const length=Math.hypot(x,z),amount=Math.min(1,length);
    this.wantSprint=run&&amount>.1&&!crouched&&!aim&&this.fireHold<=0&&ready&&!this.exhausted;
    const top=crouched?PLAYER_PACE.crouch:this.wantSprint?PLAYER_PACE.sprint:aim?PLAYER_PACE.aim:PLAYER_PACE.walk;
    const target=amount<.06?0:top*amount;
    this.speed=target<this.speed?target:Math.min(target,this.speed+PLAYER_PACE.acceleration*dt);
    this.x=length>0?x/length*this.speed:0;this.z=length>0?z/length*this.speed:0;
    return this;
  }
  commit(dt,{distance=0,grounded=true,landingSpeed=0,stamina=100,cost=1}={}){
    this.actualSpeed=distance/Math.max(dt,.0001);
    this.sprinting=this.wantSprint&&this.actualSpeed>.1;
    if(this.sprinting){stamina-=PLAYER_PACE.drain*cost*dt;this.recoveryDelay=PLAYER_PACE.recoveryDelay;}
    else {this.recoveryDelay=Math.max(0,this.recoveryDelay-dt);if(this.recoveryDelay===0)stamina+=PLAYER_PACE.recovery*dt;}
    stamina=clamp(stamina,0,100);if(stamina<=.1)this.exhausted=true;
    const run=this.sprinting?clamp(this.actualSpeed/PLAYER_PACE.sprint,0,1):0;
    this.runBlend=run+(this.runBlend-run)*Math.exp(-dt*(this.fireHold>0?18:10));
    this.phase+=distance*(this.sprinting?2.6:3.2);
    this.footstep=false;
    if(grounded&&this.actualSpeed>.1){this.stride+=distance;const length=this.sprinting?2.1:1.65;if(this.stride>=length){this.stride%=length;this.footstep=true;}}
    else this.stride=0;
    this.landing*=Math.exp(-dt*15);if(landingSpeed>2)this.landing=Math.min(.055,landingSpeed*.006);
    return stamina;
  }
}
export function movementFov(aimBlend,runBlend,motion=true){return (75+(motion?6*clamp(runBlend,0,1):0))*(1-aimBlend)+54*aimBlend;}
