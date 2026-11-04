// Original, low-cost grenade model for the expanded armory.
export function createGrenadeModel(T){
 const group=new T.Group(),metal=new T.MeshStandardMaterial({color:0x454c3c,metalness:.55,roughness:.67}),dark=new T.MeshStandardMaterial({color:0x272e29,metalness:.65,roughness:.58}),band=new T.MeshStandardMaterial({color:0x9c8760,metalness:.25,roughness:.8});
 const add=(geometry,material,x,y,z)=>{const mesh=new T.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;};
 add(new T.CapsuleGeometry(.07,.14,4,10),metal,0,.15,0);
 add(new T.CylinderGeometry(.048,.055,.045,10),dark,0,.29,0);
 add(new T.CylinderGeometry(.073,.073,.012,10),band,0,.15,0);
 const lever=add(new T.BoxGeometry(.022,.16,.032),dark,.07,.25,0);lever.rotation.z=-.18;
 const ring=add(new T.TorusGeometry(.027,.005,6,12),dark,-.045,.31,0);ring.rotation.y=Math.PI/2;
 group.name='Original grenade';return group;
}
