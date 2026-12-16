import {UNDERGROUND_CORRIDORS} from './chapter-route-layouts.js';
// Route cues are height-safe surface markings or overhead fixtures. All solid
// walls, train bodies and generator cases still come from the sector data.
export function createRouteLandmarks(T,{group,sector}){
 const geometries=[],materials=[],batches=new Map(),cube=new T.BoxGeometry(1,1,1);geometries.push(cube);
 const make=(color,metalness=0,roughness=.88,extra={})=>{const m=new T.MeshStandardMaterial({color,metalness,roughness,...extra});materials.push(m);return m;};
 const steel=make(0x35444b,.65),platform=make(0x707a76),track=make(0x253035),paint=make(0xb7ae8c),lamp=make(0xd6ba7c,.1,.5,{emissive:0x9a692c,emissiveIntensity:.7});
 function box(mat,x,y,z,w,h,d){let b=batches.get(mat);if(!b){b=[];batches.set(mat,b);}b.push(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(w,h,d)));}
 if(sector.id==='blackwater-streets'){
  // Broken lane dashes follow the actual turns, not a dead centerline.
  // Crossing paint is interrupted near the curbs and stays below collision.
  for(const [x,z] of [[0,-37],[4,-33],[9,-28],[10.5,-23],[10.5,-17],[-11,3],[-11,9],[-8,14],[-3,18]]) {
   box(paint,x,.004,z,.11,.012,1.45);
  }
  for(const x of [7,3,-1,-5,-9])box(paint,x,.004,-11,1.4,.012,.10);
  for(const z of [-28,-8])for(let i=0;i<5;i++)box(paint,(z===-28?10.7:-10.8)+i*.48-1,.004,z,.22,.012,1.9);
 }
 if(sector.id==='silent-district'){
  // A planted quadrangle inside the facades. Inlaid edging and a service
  // path make the two entrances readable without fake walls or new lights.
  box(platform,0,-.012,-4,17,.045,13);
  for(const x of [-6.3,6.3]){
   box(track,x,.016,-4,3,.043,7.6);
   for(const edge of [-1.55,1.55])box(paint,x+edge,.046,-4,.10,.06,7.8);
   for(const z of [-7.85,-.15])box(paint,x,.046,z,3.1,.06,.10);
  }
  box(paint,0,.019,9.1,4.6,.022,.15);
  box(paint,15.8,.019,-3.0,.13,.022,4.7);
 }
 if(sector.id==='floodline'){
  for(const x of [-2.55,2.55])for(const z of [-14,7])box(paint,x,.006,z,.10,.018,15.0);
  for(const x of [-12,-8,-4,4,8,12])box(paint,x,.008,-5.9,1.6,.021,.1);
 }
 if(sector.id==='underground'){
  // Conduit runs turn with the tunnels rather than suggesting a false straight road.
  for(const [i,[x,z,w,d]] of UNDERGROUND_CORRIDORS.entries()){
   if(i>=14)continue;const horizontal=w>d;
   for(const offset of [-1.6,1.6])box(steel,x+(horizontal?0:offset),4.65,z+(horizontal?offset:0),horizontal?w:.13,.13,horizontal?.13:d);
   const length=horizontal?w:d;for(let n=-length/2+2;n<length/2;n+=6){box(steel,x+(horizontal?n:0),4.84,z+(horizontal?0:n),horizontal?.16:w,.16,horizontal?d:.16);box(lamp,x+(horizontal?n:0),4.72,z+(horizontal?0:n),horizontal?.25:1.1,.06,horizontal?1.1:.25);}
   // Thin painted edges remain traversable, including for crouching players.
   for(const offset of [-2.8,2.8])box(paint,x+(horizontal?0:offset),.008,z+(horizontal?offset:0),horizontal?w:.08,.012,horizontal?.08:d);
  }
 }
 if(sector.id==='ashfall'){
  for(const [x,z,w] of [[-9,-17,12],[7,-5,12],[-7,8,12]]){
   const east=x+w/2+.24,west=x-w/2-.24;
   for(const edge of [east,west])for(const dz of [-4,0,4])box(paint,edge,.008,z+dz,.13,.018,1.45);
  }
  box(platform,0,.005,1.5,7,.015,1.32); // transfer yard floor seam
 }
 if(sector.id==='outskirts'){
  for(const x of [-2.4,2.4])for(const z of [-36,-28,-20,-12,-4,4])box(track,x,.004,z,.14,.016,4.0);
  box(platform,8.8,.003,20.5,3.0,.018,12.0);
  for(const [x,z] of [[0,-31],[0,-23],[0,-15],[0,-7],[3,5],[6,9],[7,16],[9,23]])box(paint,x,.012,z,.10,.016,1.6);
 }
 if(sector.id==='siege'){
  for(const [x,z,w,d,h] of sector.defenses){
   // Visible caps and construction seams mark the barricades without adding
   // another collision volume or blocking the small aligned gate openings.
   box(steel,x,h+.036,z,w,.072,d*.82);
   for(let a=-w/2+1.3;a<w/2-1;a+=3.6)box(paint,x+a,h+.079,z,.55,.014,d*.48);
  }
 }
 if(sector.id==='signal-nine'){
  // Square transmitter core yields an unmistakable ring and two flank choices.
  for(const x of [-10.2,10.2])box(paint,x,.012,-6,.12,.018,31);
  for(const z of [-22,10])box(paint,0,.012,z,20.5,.018,.12);
  // Three different yard footprints: narrow loading pad, staggered power bay,
  // broad dish court. Labels/panel letters supplement shape, never replace it.
  box(platform,-16,.008,-21,8,.018,14);box(platform,17,.008,-2,11,.018,16);box(platform,0,.008,21,17,.018,11);
  for(const [x,z,w,d] of [[-16,-21,8,14],[17,-2,11,16],[0,21,17,11]]){for(const dx of [-w/2,w/2])box(paint,x+dx,.022,z,.09,.018,d);for(const dz of [-d/2,d/2])box(paint,x,.022,z+dz,w,.018,.09);}
  // Main antenna sits on the solid core, not in a walkable route.
  for(const x of [-1.5,1.5])for(const z of [-7.5,-4.5])box(steel,x,16,z,.24,16,.24);
  for(let y=9;y<24;y+=2){for(const z of [-7.5,-4.5])box(steel,0,y,z,3.2,.12,.12);for(const x of [-1.5,1.5])box(steel,x,y,-6,.12,.12,3.2);}
  box(lamp,0,24.3,-6,.3,.3,.3);
 }
 for(const [mat,matrices] of batches){const mesh=new T.InstancedMesh(cube,mat,matrices.length);matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);}
 return {dispose(){for(const g of geometries)g.dispose();for(const m of materials)m.dispose();}};
}
