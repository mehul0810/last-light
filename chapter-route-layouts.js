// Authored route layouts. Units are metres.
// The corridor rectangles are also used to derive the Underground collision
// mass, so a visible tunnel cannot disagree with the navigable floor beneath it.
const freezeRows=rows=>Object.freeze(rows.map(row=>Object.freeze(row)));
const points=rows=>Object.freeze(rows.map(([x,z])=>Object.freeze({x,z})));
export const UNDERGROUND_CORRIDORS=freezeRows([
 [0,-38,8,20],[-1,-32,40,8],[-17,-23,8,26],[-11,-14,20,8],
 [-5,-4,8,28],[17,-16,8,40],[6,-1,30,8],[17,11,8,30],
 [0,22,42,8],[-17,13,8,26],[-11,5,20,8],
 [-23,-20,12,8],[23,-20,12,8],[-23,10,12,8],[23,12,12,8],
 [-29,-20,8.6,8.6],[29,-20,8.6,8.6],[-29,10,8.6,8.6],[29,12,8.6,8.6]
]);
function tunnelMass(corridors){
 const xs=[...new Set([-33.5,33.5,...corridors.flatMap(([x,,w])=>[x-w/2,x+w/2])])].sort((a,b)=>a-b);
 const zs=[...new Set([-50.5,31.5,...corridors.flatMap(([,z,,d])=>[z-d/2,z+d/2])])].sort((a,b)=>a-b);
 const boxes=[],active=new Map();
 for(let j=0;j<zs.length-1;j++){
  const runs=[];let start=null;
  for(let i=0;i<xs.length-1;i++){
   const x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2,solid=!corridors.some(([cx,cz,w,d])=>Math.abs(x-cx)<w/2&&Math.abs(z-cz)<d/2);
   if(solid&&start===null)start=xs[i];
   if(start!==null&&(!solid||i===xs.length-2)){runs.push([start,solid?xs[i+1]:xs[i]]);start=null;}
  }
  const next=new Map();
  for(const [a,b] of runs){const key=a+':'+b,prior=active.get(key);if(prior){prior[3]=zs[j+1];next.set(key,prior);}else{const rect=[a,b,zs[j],zs[j+1]];boxes.push(rect);next.set(key,rect);}}
  active.clear();for(const [key,rect] of next)active.set(key,rect);
 }
 return freezeRows(boxes.map(([a,b,c,d])=>[(a+b)/2,(c+d)/2,b-a,d-c,5]));
}
const undergroundMass=tunnelMass(UNDERGROUND_CORRIDORS);
const ashfallStructures=freezeRows([[-20,-34,14,11,9],[21,-34,12,11,9],[-9,-17,12,12,9],[7,-5,12,11,9],[-7,8,12,11,9],[13,18,13,14,9],[-24,23,9,9,6]]);
export const ROUTE_LAYOUTS=Object.freeze({
 'blackwater-streets':Object.freeze({
  topology:'offset-cross-streets',landmark:'collapsed avenue and opposing apartment fronts',
  description:'The old avenue has closed. Bear east around the first apartment front, take the short cross street west, then turn north past the second front. Narrow side alleys remain available as escape paths.',
  // The two full-height apartment fronts occlude the street; their visible
  // walls and solid shells are both generated from these metre dimensions.
  layout:freezeRows([[-15,-33,14,11,8],[20,-30,12,12,7],[-7.5,-21,29,5,6],[-19,-4,10,10,8],[7,4,30,5,6],[-17,23,13,10,6],[17,24,13,10,8]]),
  props:freezeRows([[-4,-15,2,1.3,3],[4,10,2,1.3,3]]),
  spawns:points([[0,-44],[-7,-32],[7,-32],[12,-15],[-11,-11],[-10,8],[0,21],[28,23]]),
  focus:Object.freeze({x:0,z:20}),anchors:points([[0,-36],[10.5,-27],[10.5,-12],[-11,-10],[-11,10],[0,20]])
 }),
 'silent-district':Object.freeze({
  topology:'residential-quadrangle',landmark:'enclosed apartment garden and narrow north gate',
  description:'Circle the south apartment block to a break in the east wall. The quiet garden opens behind the buildings; the narrow north gate leads to the corner shelters and tunnel approach.',
  layout:freezeRows([[0,-24,24,6,6],[-16,-9,8,26,6],[16,-14,8,16,6],[16,2,8,4,6],[-10,9,15,6,6],[10,9,15,6,6]]),
  props:freezeRows([[6,-14,2,1.2,4],[-6,15,2,1.2,4]]),
  spawns:points([[0,-44],[-15,-34],[16,-33],[22,-12],[-22,-6],[0,-10],[0,14],[22,22]]),
  focus:Object.freeze({x:0,z:20}),anchors:points([[0,-36],[22,-29],[22,-3],[8,-3],[0,4],[0,20]])
 }),
 underground:Object.freeze({
  topology:'branching-tunnels',landmark:'switchback service tunnels',
  description:'Follow the bending service tunnels. The first junction forks west and east; the middle cross-link reconnects both routes. Side rooms retain doors and low escape hatches.',
  layout:undergroundMass,architectureLayout:freezeRows(undergroundMass.filter(([,z,w,d])=>z>-28&&z<18&&w>=10&&d>=7).slice(0,6)),props:freezeRows([[-19,-28,1.2,1.2,1.2],[19,-8,1.2,1.2,1.2],[-19,18,1.2,1.2,1.2]]),
  spawns:points([[0,-45],[-17,-32],[17,-32],[-17,-14],[17,-1],[-5,5],[-17,22],[17,22]]),
  supplies:freezeRows([[0,-40],[2,-34],[-17,-25],[17,-15],[-5,-5],[17,10],[-17,14],[4,22]]),
  focus:Object.freeze({x:0,z:22}),anchors:points([[0,-36],[-17,-14],[17,-1],[-5,5],[0,22]])
 }),
 floodline:Object.freeze({
  topology:'pump-basin-causeway',landmark:'four settling basins and service crossways',
  description:'Stay on the central service causeway. The flooded basins cut off cross-country movement; use the open transfer yards between them to switch sides. Go around the north pump house.',
  layout:freezeRows([[-22,-35,10,8,6],[22,-35,10,8,6],[-24,22,10,10,6],[24,22,10,10,6],[0,20,5,4,6]]),
  props:freezeRows([[-19,-5,2,1.5,2],[19,18,2,1.5,3]]),
  basins:freezeRows([[-9.5,-17,13,18],[9.5,-17,13,18],[-9.5,7,13,19],[9.5,7,13,19]]),
  spawns:points([[0,-44],[-22,-29],[22,-29],[0,-18],[-21,-5],[21,-5],[0,12],[0,27]]),
  supplies:freezeRows([[-3,-34],[3,-34],[0,-15],[-9,-5],[9,-5],[0,9],[-5,19],[6,24]]),
  focus:Object.freeze({x:0,z:27}),anchors:points([[0,-36],[0,-25],[0,-6],[0,8],[0,17.25],[-5,17.25],[-5,24],[0,27]])
 }),
 'dead-station':Object.freeze({
  topology:'parallel-platforms',landmark:'parallel platforms and train crossings',
  description:'Three long platforms run beside two stranded trains. Cross the tracks at the north concourse, the central break or the south concourse; train bodies block shortcuts and sightlines.',
  layout:freezeRows([[-29,-38,8,12,5],[29,-38,8,12,5],[-29,-5,8,12,5],[29,-5,8,12,5],[-29,24,8,12,5],[29,24,8,12,5]]),
  props:freezeRows([[-10,-22,5,2.4,18],[10,-22,5,2.4,18],[-10,7,5,2.4,18],[10,7,5,2.4,18]]),
  spawns:points([[0,-44],[-20,-36],[20,-36],[-20,-8],[20,-8],[-20,23],[20,23],[0,27]]),
  focus:Object.freeze({x:0,z:22}),anchors:points([[0,-36],[-20,-8],[20,-8],[0,22]])
 }),
 ashfall:Object.freeze({
  topology:'foundry-work-bays',landmark:'three offset furnace sheds and transfer gaps',
  description:'The furnace sheds take turns cutting into the yard. Keep the hot work bays on whichever side is open, using the short, broad gaps between them to cross.',
  layout:ashfallStructures,
  // Concentrate secondary detail on the entrance and three working bays.
  // Peripheral shells retain their shared licensed facades and collision.
  architectureLayout:Object.freeze(ashfallStructures.filter((_,i)=>[0,2,3,4,5].includes(i))),
  props:freezeRows([[4,-24,1.8,1.8,1.8],[-16,0,1.8,1.8,1.8],[6,15,1.8,1.8,1.8]]),
  spawns:points([[0,-44],[-8,-33],[8,-30],[-19,-15],[18,-10],[-18,10],[4,14],[0,25]]),
  focus:Object.freeze({x:0,z:25}),anchors:points([[0,-36],[8,-26],[8,-13],[-1,-13],[-1,1.5],[2,1.5],[2,22],[0,25]])
 }),
 outskirts:Object.freeze({
  topology:'open-fields-and-turnout',landmark:'open farm fields and east evacuation turnout',
  description:'Leave the buildings behind and use the open road between fields. A stalled vehicle blocks the center near the north field; the road bends east toward a farmhouse turnout.',
  layout:freezeRows([[-23,-33,9,8,4],[22,-13,11,8,4],[-21,22,10,8,4],[15,23,10,7,4]]),
  props:freezeRows([[0,11,3.2,1.5,8],[-12,-8,2,1.1,4]]),
  spawns:points([[0,-44],[-9,-30],[9,-30],[-20,-8],[19,2],[-15,10],[5,23],[22,26]]),
  focus:Object.freeze({x:14,z:28}),anchors:points([[0,-36],[0,3],[6,6],[6,18],[9,28],[14,28]])
 }),
 'signal-nine':Object.freeze({
  topology:'transmitter-ring',landmark:'transmitter ring and three relay yards',
  description:'A solid transmitter core divides the compound into a ring. Relay A is in the west loading yard, B in the east power yard and C in the south dish court. Either side of the core reconnects at both ends.',
  layout:freezeRows([[0,-6,16,26,8],[-19,-38,13,10,6],[20,-36,11,14,6],[-20,0,8,12,7],[20,23,7,10,6],[-19,23,10,10,7]]),
  props:freezeRows([[-16,-19,2,2,2],[17,-1,2,2,2],[0,21,2,2,2],[20,-8,2,2,2],[-12,-27,3,2,2]]),
  spawns:points([[0,-44],[-11,-33],[11,-29],[-12,0],[12,-12],[-12,14],[12,14],[0,28]]),
  focus:Object.freeze({x:0,z:15}),anchors:points([[0,-36],[-12,-10],[12,-10],[0,15]])
 }),
 siege:Object.freeze({
  topology:'staggered-defensive-crosslines',landmark:'three barricade lines with offset breach slots',
  description:'Push through three low defensive lines. Take the first gap near the middle, the second gap east of center, and the final gap in the west yard.',
  layout:freezeRows([[-18,-34,12,9,6],[18,-34,12,9,6],[-25,23,10,8,6],[23,23,10,8,6]]),
  props:freezeRows([[-4,-26,2,1.3,3],[19,-13,2,1.3,3],[-22,10,2,1.3,3]]),
  defenses:freezeRows([[-18,-24,28,2,1.8],[14,-24,30,2,1.8],[-12,-5,37,2,1.8],[22,-5,20,2,1.8],[-26,14,12,2,1.8],[9,14,43,2,1.8]]),
  spawns:points([[0,-44],[-11,-33],[9,-33],[-2.5,-18],[9,-12],[9,3],[-16,8],[0,26]]),
  focus:Object.freeze({x:0,z:27}),anchors:points([[0,-36],[-2.5,-28],[-2.5,-17],[9,-13],[9,3],[-16,8],[-16,20],[0,27]])
 })
});
export const SIGNAL_RELAY_LOCATIONS=Object.freeze([
 {id:'A',x:-16,z:-20.16,wave:0},{id:'B',x:17,z:-2.16,wave:1},{id:'C',x:0,z:19.84,wave:2}
].map(Object.freeze));
