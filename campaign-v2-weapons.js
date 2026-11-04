// Original procedural prototypes for the expanded armory. The live game does
// not yet use these models; reload animation and grip fitting remain unfinished.
function material(T,color,metalness=.6,roughness=.55){return new T.MeshStandardMaterial({color,metalness,roughness});}
function chamfered(T,w,h,d){const r=Math.min(w,h)*.14,shape=new T.Shape();shape.moveTo(-w/2+r,-h/2);shape.lineTo(w/2-r,-h/2);shape.lineTo(w/2,-h/2+r);shape.lineTo(w/2,h/2-r);shape.lineTo(w/2-r,h/2);shape.lineTo(-w/2+r,h/2);shape.lineTo(-w/2,h/2-r);shape.lineTo(-w/2,-h/2+r);shape.closePath();const geometry=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false,steps:1});geometry.translate(0,0,-d/2);return geometry;}
function add(T,root,geometry,mat,x,y,z,rotation={}){const mesh=new T.Mesh(geometry,mat);mesh.position.set(x,y,z);mesh.rotation.set(rotation.x||0,rotation.y||0,rotation.z||0);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);return mesh;}
export function createServicePistol(T){
 const scene=new T.Group(),steel=material(T,0x495356,.72,.5),slide=material(T,0x687272,.7,.42),grip=material(T,0x282e2b,.15,.95),detail=material(T,0x222729,.7,.55);
 const box=(w,h,d,m,x,y,z,r)=>add(T,scene,new T.BoxGeometry(w,h,d),m,x,y,z,r);
 add(T,scene,chamfered(T,.032,.036,.18),slide,0,.09,-.02);add(T,scene,chamfered(T,.03,.025,.15),steel,0,.061,-.01);add(T,scene,chamfered(T,.032,.095,.038),grip,0,.011,.043,{x:-.16});box(.032,.01,.049,detail,0,-.037,.05);
 const barrel=add(T,scene,new T.CylinderGeometry(.006,.006,.195,10),detail,0,.083,-.035,{x:Math.PI/2});barrel.name='barrel';
 box(.013,.009,.01,detail,0,.113,-.099);box(.02,.008,.012,detail,0,.113,.055);
 const trigger=add(T,scene,new T.TorusGeometry(.018,.0025,6,14,Math.PI),detail,0,.035,.012,{y:Math.PI/2,z:Math.PI});trigger.name='trigger guard';
 for(let i=0;i<5;i++)for(const side of [-1,1])box(.001,.022,.002,detail,side*.0165,.09,.026+i*.005);
 scene.name='Original service pistol prototype';return {scene,animations:[]};
}
export function createCompactSMG(T){
 const scene=new T.Group(),metal=material(T,0x535e5a,.7,.54),dark=material(T,0x333c38,.6,.7),grip=material(T,0x292e2b,.18,.93),accent=material(T,0x74756a,.65,.54);
 const box=(w,h,d,m,x,y,z,r)=>add(T,scene,new T.BoxGeometry(w,h,d),m,x,y,z,r);
 add(T,scene,chamfered(T,.048,.065,.29),metal,0,.12,-.04);box(.038,.02,.22,dark,0,.16,-.055);add(T,scene,chamfered(T,.038,.105,.045),grip,0,.04,.055,{x:-.12});add(T,scene,chamfered(T,.038,.14,.04),dark,0,.025,-.09,{x:.09});
 add(T,scene,new T.CylinderGeometry(.009,.009,.13,12),dark,0,.12,-.24,{x:Math.PI/2});box(.055,.045,.10,dark,0,.12,-.17);
 for(const x of [-.022,.022]){box(.006,.008,.17,metal,x,.11,.18,{x:.02});box(.006,.008,.17,metal,x,.15,.18,{x:-.03});}box(.05,.08,.012,grip,0,.13,.27);
 box(.018,.018,.018,accent,0,.177,-.17);box(.02,.015,.02,accent,0,.177,.04);
 for(let i=0;i<5;i++)box(.051,.003,.005,dark,0,.15,-.13+i*.015);
 scene.name='Original compact SMG prototype';return {scene,animations:[]};
}
