export const CONVERSION_SECONDS = 15;
export class Outbreak {
  constructor(){this.people=[];this.avatarInfection=0;this.conversions=0;this.rescued=0;}
  add(kind,x,z){const person={kind,x,z,infection:0,alive:true};this.people.push(person);return person;}
  bite(person){if(!person?.alive||person.infection>0)return false;person.infection=CONVERSION_SECONDS;return true;}
  biteAvatar(){if(this.avatarInfection>0)return false;this.avatarInfection=CONVERSION_SECONDS;return true;}
  cure(person){if(!person?.alive||person.infection<=0)return false;person.infection=0;this.rescued++;return true;}
  cureAvatar(){if(this.avatarInfection<=0)return false;this.avatarInfection=0;return true;}
  tick(dt){const converted=[];for(const person of this.people){if(!person.alive||person.infection<=0)continue;person.infection=Math.max(0,person.infection-dt);if(person.infection===0){person.alive=false;converted.push(person);this.conversions++;}}let avatarConverted=false;if(this.avatarInfection>0){this.avatarInfection=Math.max(0,this.avatarInfection-dt);avatarConverted=this.avatarInfection===0;}return {converted,avatarConverted};}
}
