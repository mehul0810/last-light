import {createArchitectureDetail} from './architectural-detail.js';
import {applyWorldSurface,weatherSurface,createRainFilm} from './world-surfaces.js';
import {createExpandedChapterWorld} from './expanded-chapter-world.js';
import {createChapterEnvironment,CHAPTER_ENVIRONMENTS} from './chapter-environments.js';
import {createChapterMaps} from './chapter-maps.js';
import {createAbandonedCar} from './vehicle-props.js';
import {createDistrictAtmosphere} from './district-atmosphere.js';
/* Signal Nine district. Poly Haven CC0 modular architecture, assembled at metre scale.
 * No source contact-sheet offsets are retained. Render geometry and collision are authored together.
 * See assets/environment/architecture-manifest.json for the licensed source assets and processing.
 */
export async function buildDistrict({ THREE, scene, loader, onProgress = () => {} }) {
  const root = new THREE.Group(); root.name = 'Signal Nine / Mercer district';
  const shelters = [], doors = [], colliders = [], lights = [], batches = new Map(), placements = [], authoredBlocks = [], architectureBuildings = [];
  const base = 'assets/environment/';
  const assets = {};
  const paths = {
    factory: 'modular_factory_facade/modules.glb',
    urban: 'modular_urban_apartments_facade/modules.glb',
    escape: 'modular_fire_escape/modules.glb',
    fence: 'modular_chainlink_fence/modules.glb',
    barrier: 'concrete_road_barrier/barrier.glb'
  };
  const facades = Promise.all(Object.entries(paths).map(async ([key, path]) => {
    onProgress(`Loading ${key === 'urban' ? 'apartment facades' : key === 'factory' ? 'brick workshops' : key === 'escape' ? 'fire escapes' : key === 'fence' ? 'yard fencing' : 'road barriers'}`);
    const gltf = await loader.loadAsync(new URL(base + path, import.meta.url).href);
    assets[key] = gltf.scene;
    const preparedMaterials = new Set();
    gltf.scene.traverse(o => {
      if (!o.isMesh) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (preparedMaterials.has(m)) continue; preparedMaterials.add(m);
        // Opaque dusty glass closes the unlit shells and avoids transparency-sorting artefacts.
        if (/glass/i.test(m.name)) { m.transparent = false; m.opacity = 1; m.color.multiplyScalar(.39); m.roughness = .44; m.depthWrite = true; }
        m.envMapIntensity = .48;
        for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) if (m[k]) m[k].anisotropy = 4;
      }
    });
  }));
  const tloader = new THREE.TextureLoader();
  // Optional station surface: preserve a playable build if a texture fails.
  const stationMaterial = Promise.allSettled(['diff','nor_gl','arm','enamel'].map(name=>
    tloader.loadAsync(new URL(base+'metal_plate/'+name+'.webp',import.meta.url).href)
  )).then(results=>{
    if(results.some(result=>result.status==='rejected')){
      for(const result of results)if(result.status==='fulfilled')result.value.dispose();
      return null;
    }
    const [map,normalMap,arm,enamel]=results.map(result=>result.value);
    for(const texture of [map,normalMap,arm,enamel]){texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.anisotropy=4;}
    map.colorSpace=enamel.colorSpace=THREE.SRGBColorSpace;
    return {tread:{map,normalMap,roughnessMap:arm,metalnessMap:arm,aoMap:arm},enamel};
  });
  async function groundMaterial(folder, names, repeats, color = 0xffffff) {
    const [map, normalMap, arm] = await Promise.all(names.map(p => tloader.loadAsync(new URL(base + folder + '/' + p, import.meta.url).href)));
    for (const t of [map, normalMap, arm]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeats); t.anisotropy = 8; }
    map.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap: arm, metalnessMap: arm, aoMap: arm, color, roughness: 1, metalness: 0, normalScale: new THREE.Vector2(.6, .6) });
  }
  onProgress('Laying asphalt and footpaths');
  // Start both PBR sets while facade meshes decode. Observe failures together.
  const [asphalt, concrete, station] = await Promise.all([
    groundMaterial('asphalt_02', ['asphalt_02_Diffuse_1k.jpg', 'asphalt_02_nor_gl_1k.jpg', 'asphalt_02_arm_1k.jpg'], [28, 28], 0x9caaa9),
    groundMaterial('concrete_floor_02', ['concrete_floor_02_Diffuse_1k.jpg', 'concrete_floor_02_nor_gl_1k.jpg', 'concrete_floor_02_arm_1k.jpg'], [1, 1], 0xa0aaa2),
    stationMaterial, facades
  ]);
  asphalt.roughness=.72;asphalt.metalness=.04;
  assets.stationMetal=station;
  const steel = new THREE.MeshStandardMaterial({ color: 0x424b49, roughness: .75, metalness: .68 });
  const fadedPaint = new THREE.MeshStandardMaterial({ color: 0xb3ad92, roughness: .92 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x343b3c, roughness: .95 });
  const timber = new THREE.MeshStandardMaterial({ color: 0x625347, roughness: .94 });
  const warm = new THREE.MeshStandardMaterial({ color: 0xa89d78, emissive: 0xe8b875, emissiveIntensity: 2 });
  const apron=concrete.clone(); // outdoors only; do not wet the sheltered room material
  const rainFilm=createRainFilm(THREE);
  rainFilm.apply(applyWorldSurface(asphalt,{tileMeters:3}));
  applyWorldSurface(concrete);
  rainFilm.apply(applyWorldSurface(apron,{tileMeters:2.6}));
  for(const material of [steel,fadedPaint,roofMat,timber])weatherSurface(material,concrete,{colorDetail:true});
  const unitCube = new THREE.BoxGeometry(1, 1, 1);
  const v = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), matrix = new THREE.Matrix4(), axis = new THREE.Vector3(0, 1, 0);
  function collider(x0, x1, z0, z1, y0 = 0, y1 = 20, name = 'world') {
    if (x1 - x0 < .001 || z1 - z0 < .001) return;
    colliders.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1, minY: y0, maxY: y1, name });
  }
  function addInstance(geometry, material, m, tint = null, shadow = true) {
    const key = geometry.uuid + '/' + material.uuid + '/' + shadow;
    let b = batches.get(key); if (!b) { b = { geometry, material, matrices: [], colors: [], shadow }; batches.set(key, b); }
    b.matrices.push(m.clone()); b.colors.push(tint);
  }
  function transform(x, y, z, yaw = 0, sx = 1, sy = 1, sz = 1) {
    return matrix.compose(v.set(x, y, z), q.setFromAxisAngle(axis, yaw), s.set(sx, sy, sz)).clone();
  }
  function block(x, y, z, w, h, d, material = concrete, solid = false, yaw = 0, name = 'prop') {
    authoredBlocks.push({x,y,z,w,h,d,yaw,color:material.color.getHex()});
    if ((material === concrete || material.userData.worldUV) && (w > 2 || d > 2)) {
      const geo = new THREE.BoxGeometry(w,h,d);
      const pos=geo.attributes.position, nor=geo.attributes.normal, uv=geo.attributes.uv;
      for(let i=0;i<pos.count;i++) {
        if(Math.abs(nor.getY(i))>.5) uv.setXY(i,pos.getX(i)/2,pos.getZ(i)/2);
        else if(Math.abs(nor.getX(i))>.5) uv.setXY(i,pos.getZ(i)/2,pos.getY(i)/2);
        else uv.setXY(i,pos.getX(i)/2,pos.getY(i)/2);
      }
      addInstance(geo,material,transform(x,y,z,yaw));
    } else addInstance(unitCube, material, transform(x, y, z, yaw, w, h, d));
    if (solid) {
      const dx = Math.abs(Math.cos(yaw)) * w / 2 + Math.abs(Math.sin(yaw)) * d / 2;
      const dz = Math.abs(Math.sin(yaw)) * w / 2 + Math.abs(Math.cos(yaw)) * d / 2;
      collider(x - dx, x + dx, z - dz, z + dz, y - h / 2, y + h / 2, name);
    }
  }
  function module(kit, name, x, y, z, yaw = 0, tint = null, scale = 1, lean = 0, solid = false) {
    const source = assets[kit].getObjectByName(name);
    if (!source) throw new Error(`Missing district module ${kit}/${name}`);
    source.updateWorldMatrix(true, true);
    const inverse = new THREE.Matrix4().copy(source.matrixWorld).invert();
    const world = transform(x, y, z, yaw, scale, scale, scale);
    if (lean) world.multiply(new THREE.Matrix4().makeRotationX(lean));
    const placedBounds = solid ? new THREE.Box3() : null;
    source.traverse(mesh => {
      if (!mesh.isMesh) return;
      const relative = new THREE.Matrix4().multiplyMatrices(inverse, mesh.matrixWorld);
      const result = new THREE.Matrix4().multiplyMatrices(world, relative);
      addInstance(mesh.geometry, mesh.material, result, tint);
      if (placedBounds) {
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        placedBounds.union(mesh.geometry.boundingBox.clone().applyMatrix4(result));
      }
    });
    if (placedBounds && !placedBounds.isEmpty()) {
      const a=placedBounds.min,b=placedBounds.max;
      collider(a.x-.035,b.x+.035,a.z-.035,b.z+.035,a.y,b.y,'salvaged '+name);
    }
    placements.push({ kit, name, x, y, z, yaw, scale, lean });
  }
  function floor(x, z, w, d, mat, y = .018) {
    const geo=new THREE.PlaneGeometry(w,d); if(mat===concrete){const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/2,uv.getY(i)*d/2);} const mesh = new THREE.Mesh(geo, mat); mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, y, z); mesh.receiveShadow = true; root.add(mesh); return mesh;
  }
  floor(0, -8, 84, 100, asphalt, -.025);
  floor(0,-42,12,27,apron,-.018);
  // Flush, traversable paving with a low visual curb; no fictitious collision across entrances.
  for (const [x, z, w, d] of [[-6.5,-12,3,42],[6.5,-12,3,42],[-19,8,22,2],[19,8,22,2],[0,17,64,2],[19,25,26,14],[-31.5,-1,5,62]]) {
    block(x, .015, z, w, .09, d, concrete);
  }
  // Painted edge marks and short broken centre lines have real road proportions.
  for (let z = -29; z < 7; z += 6) floor(0, z, .11, 2.8, fadedPaint, -.018);
  for (const x of [-4.8, 4.8]) floor(x, -13, .08, 37, fadedPaint, -.015);
  for (let x = -4; x <= 4; x += 1.25) floor(x, 8.4, .55, 2.5, fadedPaint, -.01);

  const H = Math.PI / 2;
  function building({ name, kit, x0, x1, z0, z1, floors = 2, tint = 0xffffff, room = null }) {
    const h = floors * 3, color = new THREE.Color(tint);
    architectureBuildings.push({x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,h,openings:room?[{minZ:room.start,maxZ:room.start+6}]:[]});
    const cornice = kit === 'urban' ? 'cornice_standard_standard_01' : 'cornice01_standard_standard_01';
    const winTypes = kit === 'urban' ? ['centered_large_02','centered_double_03'] : ['centered_large_01','centered_medium_01'];
    const sideDefs = [
      { side:'south', count:(x1-x0)/3, yaw:Math.PI, point:i=>[x0+i*3,z0] },
      { side:'north', count:(x1-x0)/3, yaw:0, point:i=>[x0+(i+1)*3,z1] },
      { side:'east', count:(z1-z0)/3, yaw:H, point:i=>[x1,z0+i*3] },
      { side:'west', count:(z1-z0)/3, yaw:-H, point:i=>[x0,z0+(i+1)*3] }
    ];
    for (const sd of sideDefs) for (let i=0;i<sd.count;i++) {
      const [x,z] = sd.point(i);
      const isRoom = room && sd.side === room.side && z0+i*3 >= room.start-.01 && z0+i*3 < room.start+6-.01;
      for (let level=0;level<floors;level++) {
        if (level===0 && isRoom) {
          if (Math.abs(z0+i*3-room.start)<.01) {
            const rz = room.side === 'east' ? room.start : room.start+6;
            // The ground-level entrance and low escape hatch are authored below with matching collision.
          }
          continue;
        }
        const isDoor = level === 0 && i === Math.floor(sd.count/2) && (sd.side === 'east' || sd.side === 'west');
        const type = winTypes[(level + (i%3===0?1:0))%winTypes.length];
        const pair = isDoor ? 'door_centered_small_01' : 'window_'+type;
        module(kit,'wall_'+pair,x,level*3,z,sd.yaw,color);
        module(kit,pair,x,level*3,z,sd.yaw,color);
      }
      module(kit,'crown_standard_standard_01',x,h,z,sd.yaw,color);
      for(let level=1;level<floors;level++) module(kit,cornice,x,level*3,z,sd.yaw,color);
      if (!isRoom) module(kit,'dado_standard_standard_01',x,.015,z,sd.yaw,color);
      if (i % 2 === 0) for(let level=0;level<floors;level++) module(kit,'wall_pier_standard_01',x,level*3,z,sd.yaw,color);
    }
    // Complete roof caps, wall thickness and enclosed backs. There are no floating facade sheets.
    block((x0+x1)/2,h-.07,(z0+z1)/2,x1-x0,.2,z1-z0,roofMat);
    if (!room) collider(x0,x1,z0,z1,0,h+.8,name);
    else {
      const east=room.side==='east', inner=east?x1-6:x0+6;
      collider(east?x0:inner,east?inner:x1,z0,z1,0,h+.8,name+' rear');
      collider(east?inner:x0,east?x1:inner,z0,room.start,0,h+.8,name+' south wing');
      collider(east?inner:x0,east?x1:inner,room.start+6,z1,0,h+.8,name+' north wing');
      collider(east?inner:x0,east?x1:inner,room.start,room.start+6,2.82,h+.8,name+' upper floor');
      const face=east?x1:x0;
      collider(face-.22,face+.22,room.start,room.start+1.45,0,3,name+' doorway jamb');
      collider(face-.22,face+.22,room.start+4.55,room.start+4.82,0,3,name+' doorway jamb');
      collider(face-.22,face+.22,room.start+5.72,room.start+6,0,3,name+' hatch jamb');
      collider(face-.22,face+.22,room.start+4.82,room.start+5.72,1.16,3,name+' escape hatch lintel');
      block(face,1.35,room.start+.725,.32,2.7,1.45,concrete);
      block(face,1.35,room.start+4.685,.32,2.7,.27,concrete);
      block(face,1.35,room.start+5.86,.32,2.7,.28,concrete);
      block(face,1.93,room.start+5.27,.32,1.54,.9,concrete);
      block(face,2.78,room.start+3,.32,.24,6,concrete);
      block(face,1.18,room.start+5.27,.38,.04,.82,warm);
      sign('DUCK / EXIT','X',face+(east?.25:-.25),1.5,room.start+5.27,east?H:-H,.8,.3);
      const hinge=new THREE.Group();hinge.position.set(face,0,room.start+1.5);root.add(hinge);
      const leaf=new THREE.Mesh(new THREE.BoxGeometry(.16,2.65,2.95),new THREE.MeshStandardMaterial({color:0x5e6259,metalness:.5,roughness:.76}));leaf.position.set(0,1.325,1.475);leaf.castShadow=true;leaf.receiveShadow=true;hinge.add(leaf);
      for(const sign of [-1,1]){const handle=new THREE.Mesh(new THREE.BoxGeometry(.09,.08,.22),new THREE.MeshStandardMaterial({color:0xb4ac8d,metalness:.7,roughness:.35}));handle.position.set(sign*.12,1.15,2.65);hinge.add(handle);}
      const blocker={minX:face-.16,maxX:face+.16,minZ:room.start+1.5,maxZ:room.start+4.45,minY:0,maxY:2.65,name:name+' door',door:true,disabled:false};colliders.push(blocker);
      doors.push({name,hinge,leaf,blocker,open:false,angle:0,target:0,direction:east?-1:1,position:{x:face,z:room.start+3}});
      // The interior is a 6x6 m room, open to the street. Wall panels face into the room.
      for(let i=0;i<2;i++) {
        module('factory','wall_standard_standard_01',inner,0,east?room.start+i*3:room.start+(i+1)*3,east?H:-H,color);
        const ax=east?inner+(i+1)*3:x0+(i+1)*3;
        module('factory','wall_standard_standard_01',ax,0,room.start,0,color);
        module('factory','wall_standard_standard_01',ax-3,0,room.start+6,Math.PI,color);
      }
      block(east?x1-3:x0+3,2.9,room.start+3,6,.2,6,concrete);
      floor(east?x1-3:x0+3,room.start+3,5.9,5.9,concrete,.061);
      block(face,.12,room.start+3,.34,.14,3.1,concrete);
      // A separate rear treatment/storage room with a clear 1.7 m passage.
      const dir=east?-1:1,cx=face+dir*3.9;
      block(cx,1.34,room.start+4.15,4.2,2.68,.14,concrete,true,0,name+' inner partition');
      block(face+dir*4.8,.53,room.start+5.65,1.7,1.06,.46,timber,true,0,name+' hiding counter');
      block(face+dir*4.9,1.8,room.start+5.86,.9,.5,.025,fadedPaint);
      const door=doors[doors.length-1];door.integrity=3.8;
      shelters.push({name,door,capacity:name==='North watch storage'?4:5,direction:dir,hatch:{x:face,z:room.start+5.27},minX:Math.min(inner,face)+.25,maxX:Math.max(inner,face)-.25,minZ:room.start+.25,maxZ:room.start+5.75,
        approach:{x:face-dir*1.2,y:0,z:room.start+3},entry:{x:face+dir*1.15,y:0,z:room.start+3},hide:{x:face+dir*3.5,y:0,z:room.start+4.95}});

    }
  }
  onProgress('Assembling Mercer Street');
  building({name:'Mercer Lab block',kit:'factory',x0:8,x1:26,z0:-50,z1:-38,floors:3,tint:0xb6c0bc});
  building({name:'Mercer apartments',kit:'urban',x0:-29,x1:-8,z0:-31,z1:-10,floors:3,tint:0xc8c5b4});
  building({name:'Northside clinic',kit:'factory',x0:-23,x1:-8,z0:-7,z1:8,floors:2,tint:0xc0c9bc,room:{side:'east',start:-4}});
  building({name:'Mercer market',kit:'factory',x0:8,x1:29,z0:-14,z1:7,floors:2,tint:0xc6b8a4,room:{side:'west',start:-2}});
  building({name:'Service garage',kit:'factory',x0:8,x1:26,z0:-32,z1:-20,floors:2,tint:0xacaeaa,room:{side:'west',start:-29}});
  building({name:'North watch storage',kit:'factory',x0:-29,x1:-8,z0:18,z1:30,floors:2,tint:0xb6c0bc,room:{side:'east',start:21}});
  building({name:'Signal Nine outbuilding',kit:'factory',x0:23,x1:32,z0:20,z1:29,floors:1,tint:0xa5acaa});

  // Street signs are authored text on painted enamel, never a fake facade/road texture.
  function sign(text, sub, x,y,z,yaw,w=4,h=.75,bg='#173432',fg='#d8ddc9') {
    const canvas=document.createElement('canvas'); canvas.width=1024;canvas.height=Math.round(1024*h/w);
    const c=canvas.getContext('2d'); c.fillStyle=bg;c.fillRect(0,0,canvas.width,canvas.height);
    c.strokeStyle='#859386';c.lineWidth=4;c.strokeRect(8,8,canvas.width-16,canvas.height-16);
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;c.font=`600 ${sub?68:82}px Arial`;
    c.fillText(text,512,sub?canvas.height*.38:canvas.height*.5,960);
    if(sub){c.font='26px Arial';c.fillStyle='#9faea7';c.fillText(sub,512,canvas.height*.76,930);}
    const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,roughness:.77,metalness:.12}));
    mesh.position.set(x,y,z);mesh.rotation.y=yaw;root.add(mesh);
    block(x-Math.sin(yaw)*.08,y,z-Math.cos(yaw)*.08,w,h,.09,steel,false,yaw);
  }
  // Mercer Lab's street-facing research wing is pale institutional cladding,
  // distinct from the older brick workshops. The existing shell supplies collision.
  const labCladding=concrete.clone();labCladding.color.setHex(0xb5bdb5);labCladding.roughness=.9;labCladding.metalness=0;labCladding.normalScale.set(.45,.45);labCladding.userData.worldUV=true;const labGlass=new THREE.MeshStandardMaterial({color:0x384f57,roughness:.37,metalness:.3}),labLitGlass=new THREE.MeshStandardMaterial({color:0x897955,emissive:0xbc884b,emissiveIntensity:.82,roughness:.65});
  // Split the cladding around the sealed entry so the darker door sits back
  // behind the wall plane; the original building shell remains the collider.
  block(7.88,1.4,-47.51,.16,2.8,4.83,labCladding);block(7.88,1.4,-40.49,.16,2.8,4.83,labCladding);block(7.88,5.9,-44,.16,6.2,11.85,labCladding);
  for(const z of [-48.5,-45.5,-42.5,-39.5])for(const y of [1.7,4.7,7.7]){block(7.77,y,z,.05,1.35,2.2,((Math.round((z+48.5)/3)+2*Math.round((y-1.7)/3))%4===0)?labLitGlass:labGlass);block(7.72,y-.52,z,.04,.09,2.25,steel);block(7.70,y,z,.04,1.35,.045,steel);block(7.70,y+.15,z,.04,.045,2.2,steel);}
  for(const z of [-49.8,-46.9,-44,-41.1,-38.2])block(7.72,4.5,z,.05,9,.08,steel);
  // The lab is sealed, not an interactable door; trim makes the closed entry legible.
  const warningPaint=new THREE.MeshStandardMaterial({color:0xb89e4b,roughness:.88});
  block(7.95,1.38,-44,.08,2.76,2.12,steel);block(7.89,1.4,-44,.04,2.55,.07,labCladding);
  for(const z of [-45.1,-42.9]){block(7.71,1.4,z,.46,2.8,.11,steel);block(7.47,1.4,z,.06,2.8,.11,warningPaint);}
  block(7.71,2.8,-44,.46,.12,2.3,warningPaint);
  block(7.05,3.02,-44,1.7,.16,3.2,roofMat);for(const z of [-45.45,-42.55]){block(6.24,1.5,z,.09,3,.09,steel);block(6.65,2.82,z,.9,.08,.08,steel);}
  const grime=new THREE.MeshStandardMaterial({color:0x4b554f,roughness:1,transparent:true,opacity:.28,depthWrite:false});
  for(let i=0;i<26;i++){const z=-49.4+(i*2.17%10.8),y=1.0+(i*1.37%7.4);if(z>-45.25&&z<-42.75&&y<3.1)continue;block(7.65,y,z,.025,.25+(i%5)*.21,.035+(i%3)*.03,grime);}
  sign('MERCER LAB','RESEARCH WING / CONTAINMENT',7.68,3.42,-44,-H,6,.95,'#4a5456','#e6dfc9');
  sign('BIOHAZARD','CONTAINMENT LEVEL 4',7.68,4.25,-48.1,-H,2.1,.9,'#b49a4d','#1e2926');
  sign('NORTHSIDE CLINIC','URGENT CARE  •  ENTRANCE',-7.74,3.42,-1,H,5.6,.95,'#d4d7c8','#254d44');
  sign('MERCER MARKET','GROCERIES  /  DELIVERY BAY',7.74,3.42,1,-H,5.6,.95,'#4c392e','#dfd4b5');
  sign('MERCER MOTOR WORKS','SERVICE  •  PARTS  •  REPAIRS',7.73,3.37,-26,-H,5.8,.9);
  sign('NORTH WATCH','EQUIPMENT STORAGE',-7.74,3.4,24,H,5.4,.9,'#343e48','#dbdcd2');
  sign('MERCER ST.','DISTRICT 09',-7.7,2.6,6.4,H,2.4,.6);
  sign('SIGNAL NINE','EMERGENCY ASSEMBLY POINT',19.8,2.2,30.82,Math.PI,5.3,.95,'#214842','#d9e1cc');
  sign('EVACUATION →','KEEP THIS ROUTE CLEAR',7.7,1.75,7,-H,2.8,.65,'#a39a73','#202c29');
  sign('QUARANTINE','NO THROUGH ROAD',7.74,3.5,-31,-H,3.5,.8,'#9c8c61','#242a26');

  // Lab roof plant and the yellow containment banner give the outbreak site
  // the industrial silhouette and warning colors in the approved concept.
  for(const [x,z,w,d] of [[11,-47,3.1,2.2],[17,-42,3.7,2.6],[22,-47,2.4,2]]){block(x,9.7,z,w,1.4,d,roofMat);block(x,10.45,z,w+.2,.12,d+.2,steel);for(const dx of [-.6,.6])block(x+dx,10.9,z,.34,.9,.34,steel);}
  const hazardCanvas=document.createElement('canvas');hazardCanvas.width=256;hazardCanvas.height=512;const hazardCtx=hazardCanvas.getContext('2d');hazardCtx.fillStyle='#b49a4d';hazardCtx.fillRect(0,0,256,512);hazardCtx.strokeStyle='#504b35';hazardCtx.lineWidth=8;hazardCtx.strokeRect(5,5,246,502);hazardCtx.fillStyle='#222b28';hazardCtx.textAlign='center';hazardCtx.font='bold 190px sans-serif';hazardCtx.fillText('☣',128,285);hazardCtx.font='bold 25px sans-serif';hazardCtx.fillText('CONTAINMENT',128,385,220);const hazardTex=new THREE.CanvasTexture(hazardCanvas);hazardTex.colorSpace=THREE.SRGBColorSpace;const hazardBanner=new THREE.Mesh(new THREE.PlaneGeometry(1.3,2.6),new THREE.MeshStandardMaterial({map:hazardTex,roughness:.94,side:THREE.DoubleSide}));hazardBanner.position.set(7.66,2.15,-39.45);hazardBanner.rotation.y=-H;root.add(hazardBanner);
  for(const z of [-48,-41]){block(7.57,4.9,z,.18,.14,.75,warm);block(7.48,4.68,z,.12,.25,.14,steel);}



  // Fire escapes are assembled as actual platforms and rails against the apartment facade.
  for(const z of [-24,-15]) for(const y of [3.9,6.9]) {
    module('escape','modular_fire_escape_platform_middle',-7.4,y,z,H,null,.83);
    module('escape','modular_fire_escape_railing_middle',-7.4,y+.74,z,H,null,.83);
  }
  module('escape','modular_fire_escape_stairs',-7.45,5.45,-23.7,H,null,.74);
  module('escape','modular_fire_escape_ladder_bottom',-7.35,5.1,-14.7,H,null,.72);
  // Anything below head height on the escape is represented by collision.
  collider(-8,-6.85,-15.05,-14.35,1.8,7.3,'raised fire escape ladder');

  function fenceLine(x0,z0,x1,z1) {
    const length=Math.hypot(x1-x0,z1-z0),count=Math.round(length/2),dx=(x1-x0)/count,dz=(z1-z0)/count;
    const yaw=Math.atan2(-dz,dx); // local -X points from the segment end back to the start
    for(let i=1;i<=count;i++) module('fence','modular_chainlink_fence_double',x0+dx*i,0,z0+dz*i,yaw);
    for(let i=0;i<=count;i++) module('fence','modular_chainlink_fence_post',x0+dx*i,0,z0+dz*i,0);
    collider(Math.min(x0,x1)-.09,Math.max(x0,x1)+.09,Math.min(z0,z1)-.09,Math.max(z0,z1)+.09,0,2.53,'chainlink fence');
  }
  fenceLine(8,31,32,31); fenceLine(33,17,33,31); fenceLine(8,18,8,27);
  // The court has an obvious 3 m entrance at its southwest corner and an open northern extraction lane.
  fenceLine(11,17,21,17);
  // Beyond the district buildings, low masonry closes the map; no redundant high-cost fence layers.

  function barrier(x,z,yaw=0,scale=1,lift=0) {
    const name=assets.barrier.children[0].name;
    module('barrier',name,x,.015+lift,z,yaw,null,scale);
    const dx=(Math.abs(Math.cos(yaw))*.78+Math.abs(Math.sin(yaw))*.35)*scale;
    const dz=(Math.abs(Math.sin(yaw))*.78+Math.abs(Math.cos(yaw))*.35)*scale;
    collider(x-dx,x+dx,z-dz,z+dz,lift,lift+.85*scale,'concrete road barrier');
  }
  for(const [x,z,r] of [[-2.7,-15,.05],[1.2,-10,-.18],[-1.8,5,.07],[1.8,12,-.1],[11.6,18.2,.08],[15.5,22.4,.14],[20.6,18.4,1.57],[-11,13,-.1],[-3,-31.8,0],[3,-31.8,0]]) barrier(x,z,r);

  const postGeom=new THREE.CylinderGeometry(.047,.075,1,10),boltGeom=new THREE.CylinderGeometry(.012,.012,1,6);
  function pole(x,z,y=6) {
    addInstance(postGeom,steel,transform(x,y/2,z,0,1,y,1));collider(x-.09,x+.09,z-.09,z+.09,0,y,'street lamp');
    block(x+.55,y-.1,z,1.15,.065,.09,steel);block(x+1.08,y-.15,z,.46,.13,.3,steel);
    block(x+1.08,y-.223,z,.37,.025,.23,warm);
  }
  for(const [x,z]of[[-5.8,-23],[5.8,-5],[-5.8,12],[23,17.8]]) pole(x,z);
  function practical(x,y,z,color,intensity,distance) { const l=new THREE.PointLight(color,intensity,distance,2);l.position.set(x,y,z);root.add(l);lights.push(l); }
  practical(-7.15,2.65,-1,0xffd393,17,11);practical(-4.72,5.72,-23,0xffc98c,42,17);practical(20.8,4.7,25,0xffd6a0,36,18);practical(6.88,5.72,-5,0xffd89b,34,16);
  // Warm working fixtures lead the eye from the clinic entrance to the radio assembly point.
  block(-7.77,2.8,-1,.15,.14,1.15,steel);
  block(-7.67,2.77,-1,.03,.07,.94,warm);
  pole(20.8,25,4.9);
  // Three deliberate traces of interrupted work, made from the actual licensed kit meshes.
  // Clinic staff removed a damaged door; a window frame lies beside the temporary entrance.
  module('factory','door_centered_small_01',-7.16,.11,-7.1,H,null,1,-.22,true);
  module('factory','window_centered_medium_01',-5.3,.15,5.4,0,null,1,-1.4,true);
  // A spare roller shutter is staged against the garage, clear of its open service bay.
  module('factory','door_garage_centered_01',7.08,.15,-27.2,-H,null,1,-.15,true);
  // The evacuation crew stacked barriers and moved one fence section against the radio building.
  barrier(18.8,20.3,.05);barrier(18.84,20.32,.03,1,.79);
  module('fence','modular_chainlink_fence_double',21.7,.04,26.1,H,null,1,.43,true);
  module('fence','modular_chainlink_fence_post',21.7,.04,26.1,H,null,1,.43,true);
  module('fence','modular_chainlink_fence_post',21.7,.04,28.1,H,null,1,.43,true);
  // Compact room dressing: open-sided shelving and benches have matching simple collision.
  function shelf(x,z,yaw=0) {
    for(const yy of[.18,.85,1.5]) block(x,yy,z,1.7,.055,.5,steel,false,yaw);
    for(const xx of[-.78,.78])for(const zz of[-.21,.21]) {
      const px=x+Math.cos(yaw)*xx+Math.sin(yaw)*zz,pz=z-Math.sin(yaw)*xx+Math.cos(yaw)*zz;
      addInstance(boltGeom,steel,transform(px,.8,pz,0,1,1.6,1));
    }
    const dx=Math.abs(Math.cos(yaw))*.88+Math.abs(Math.sin(yaw))*.3,dz=Math.abs(Math.sin(yaw))*.88+Math.abs(Math.cos(yaw))*.3;
    collider(x-dx,x+dx,z-dz,z+dz,0,1.55,'metal storage shelf');
  }
  shelf(-13.2,-2.7,H);shelf(13.1,2.5,H);shelf(13.1,-27.7,H);shelf(-13.1,25.6,H);
  function pallet(x,z,yaw=0) {
    for(let i=0;i<5;i++) block(x+(i-2)*.22,.11,z,.18,.07,.95,timber,false,yaw);
    for(const zz of[-.36,.36])block(x,.06,z+zz,1.08,.08,.11,timber,false,yaw);
    // Low pallet is still an obstacle because the controller does not have a step-up animation.
    collider(x-.58,x+.58,z-.53,z+.53,0,.16,'wood pallet');
  }
  pallet(29.8,-9);pallet(28.8,9.5);pallet(17,29);pallet(-25.2,-8.5);
  // Dark drain grates follow gutters. Their shallow surface cannot trap the player.
  for(const [x,z]of[[-4.9,-20],[4.9,-8],[-4.9,4],[5.4,14]]) {
    block(x,-.004,z,.35,.03,.66,steel);
    for(let i=0;i<6;i++)block(x,.014,z-.26+i*.105,.28,.012,.022,roofMat);
  }
  // Deliberate playable limits are visible fences, masonry backs or low industrial retaining walls.
  for(const [x,z,w,d]of[[-34,-8,.6,82],[34,-8,.6,82],[0,32,68,.6]]) block(x,.65,z,w,1.3,d,concrete,true,0,'district retaining wall');
  block(0,.65,-51,68,1.3,.4,concrete,true,0,'south lab retaining wall');
  // Behind the south checkpoint, stacks visually close the road without blocking the forward starting view.
  for(const x of[-1.55,0,1.55])barrier(x,-50,0,1.15);
  block(0,.15,-46,10,.3,7,concrete,false);
  block(-4,1.3,-46,.22,2.6,7,steel,true,0,'lab west wall');
  block(4,1.3,-46,.22,2.6,7,steel,true,0,'lab east wall');
  block(0,2.6,-46,8,.3,7,steel,false);
  // Recessed lighting, steel lintel and cladding follow the original checkpoint.
  block(0,2.68,-42.43,8.44,.40,.28,labCladding);
  block(0,2.91,-42.43,8.54,.08,.34,fadedPaint);
  block(0,2.45,-42.38,8.44,.07,.30,roofMat);
  for (const side of [-1,1]) {
    const x=side*4;
    block(x,1.3,-42.46,.34,2.58,.29,labCladding);
    block(x,.52,-42.45,.42,.52,.36,roofMat);
    for (const y of [.85,1.08,1.31,1.54]) block(x,y,-42.30,.32,.09,.04,fadedPaint);
    block(side*2.45,2.63,-42.27,2.36,.21,.09,roofMat);
    block(side*2.45,2.63,-42.21,2.16,.095,.05,warm);
    for (let z=-43;z>-49.5;z-=1.45) {
      block(side*3.86,1.32,z,.085,2.34,.085,labCladding);
      block(side*2,2.4,z,3.8,.08,.085,labCladding);
      block(side*3.54,.31,z,.1,.025,1.1,fadedPaint);
    }
    for(const z of [-44,-47]) block(side*2,2.34,z,1.6,.045,.15,warm);
  }
  for(const x of [-.78,.78]) block(x,2.48,-42.10,.055,.58,.055,steel);
  emergencySign('MERCER LAB','BIOHAZARD / OUTBREAK',0,2.1,-42,0);

  // Original outbreak wayfinding and warm emergency fires. Existing licensed facade
  // meshes and PBR surfaces remain the architectural foundation.
  const animatedFires=[];
  function emergencySign(text,sub,x,y,z,yaw=0){
    const c=document.createElement('canvas');c.width=512;c.height=192;const ctx=c.getContext('2d');
    ctx.fillStyle='#202e33';ctx.fillRect(0,0,512,192);ctx.strokeStyle='#cf9d63';ctx.lineWidth=7;ctx.strokeRect(8,8,496,176);
    ctx.fillStyle='#eee2c7';ctx.font='bold 34px sans-serif';ctx.fillText(text,24,78);ctx.font='19px sans-serif';ctx.fillStyle='#d2b488';ctx.fillText(sub,24,132);
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
    const board=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.72),new THREE.MeshStandardMaterial({map,roughness:.9,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.17,side:THREE.DoubleSide}));board.position.set(x,y,z);board.rotation.y=yaw;root.add(board);
  }
  emergencySign('NORTHSIDE CLINIC','TAKE COVER / LOW HATCH →',-7.7,2.3,-3.9,H);
  emergencySign('MERCER MARKET','NO ENTRY AFTER CURFEW',7.7,2.4,3.6,-H);
  emergencySign('SIGNAL NINE','RIVER GATE / NORTH',22.8,2.3,22.5,-H);
  // Abandoned evacuation cars provide physical cover and an unmistakable
  // street-level reminder of the breach. The collision follows the body.
  const abandonedCar=createAbandonedCar(THREE);
  for(const [x,z] of [[-4.25,-20],[4.25,13]]){
    collider(x-.85,x+.85,z-1.725,z+1.725,.24,.80,'abandoned car');
    const placement=new THREE.Matrix4().makeTranslation(x,0,z);
    for(const part of abandonedCar.parts)addInstance(part.geometry,part.material,placement.clone().multiply(part.matrix));
  }
  function emergencyFire(x,z){
    const bin=new THREE.Mesh(new THREE.CylinderGeometry(.24,.28,.62,14),steel);bin.position.set(x,.31,z);bin.castShadow=true;root.add(bin);collider(x-.29,x+.29,z-.29,z+.29,0,.65,'burn barrel');
    const c=document.createElement('canvas');c.width=64;c.height=128;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,92,2,32,76,54);g.addColorStop(0,'#fff4c6');g.addColorStop(.22,'#ffc45b');g.addColorStop(.52,'#e7661ab0');g.addColorStop(1,'#cf371000');ctx.fillStyle=g;ctx.fillRect(0,0,64,128);
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map,color:0xffcc82,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));sprite.position.set(x,1,z);sprite.scale.set(.7,1.15,1);root.add(sprite);
    const light=new THREE.PointLight(0xff923d,16,12,2);light.position.set(x,1.15,z);root.add(light);lights.push(light);animatedFires.push({sprite,light,phase:x+z});
  }
  emergencyFire(-5.7,-17);emergencyFire(5.8,5);emergencyFire(17.7,25.6);
  // Small irregular masonry fragments use the retained concrete PBR maps. They
  // stay beneath the foot plane and never form invisible blocking volumes.
  const rubbleGeometry=new THREE.DodecahedronGeometry(1,0);
  for(let i=0;i<52;i++){const side=i%2?-1:1,x=side*(5.15+(i%5)*.12),z=-22+(i*7%43),size=.08+(i%4)*.025;addInstance(rubbleGeometry,concrete,transform(x,.035,z,i*.79,size,size*.5,size*1.3));}
  const noiseZones=[{x:5,z:4.8,radius:1.35},{x:6,z:-25,radius:1.2}];
  const glass=new THREE.MeshStandardMaterial({color:0x88adb1,metalness:.45,roughness:.21});
  for(const zone of noiseZones)for(let i=0;i<18;i++){const a=i*2.4,r=(i%5)*.24;block(zone.x+Math.cos(a)*r,.022,zone.z+Math.sin(a)*r,.12+(i%3)*.04,.015,.05,glass,false,a);}
  // A toppled yard gate creates a visible round-four detour. The north lane stays open.
  const routeGate=new THREE.Group();routeGate.name='Fallen radio-yard gate';routeGate.position.set(9.5,0,17.65);routeGate.visible=false;
  for(const y of [.18,.65,1.12]){const beam=new THREE.Mesh(new THREE.BoxGeometry(3.2,.16,.7),timber);beam.position.y=y;beam.castShadow=true;routeGate.add(beam);}
  for(const x of [-1.5,1.5]){const post=new THREE.Mesh(new THREE.BoxGeometry(.16,1.25,.7),steel);post.position.set(x,.625,0);post.castShadow=true;routeGate.add(post);}root.add(routeGate);
  const routeBlocker={minX:7.9,maxX:11.1,minZ:17.3,maxZ:18,minY:0,maxY:1.25,name:'fallen radio-yard gate',disabled:true};colliders.push(routeBlocker);
  function setPressureRound(round){const active=round>=3;if(active===routeGate.visible)return false;routeGate.visible=active;routeBlocker.disabled=!active;return true;}
  const oldChapterWorld=createChapterEnvironment(THREE,{root,colliders,barrierSource:assets.barrier,concrete,steel,timber,fires:animatedFires});oldChapterWorld.set(0);
  const atmosphere=createDistrictAtmosphere(THREE,root);
  let ambienceTime=0;
  function update(dt){oldChapterWorld.update(dt);if(expandedWorld){if(expandedWorld.index!==0)expandedWorld.update(dt);}else if(chapterWorld.index)chapterMaps[chapterWorld.index-1].update(dt);for(const d of expandedWorld?(expandedWorld.index?expandedWorld.map.doors:[]):chapterWorld.index?chapterMaps[chapterWorld.index-1].doors:[]){d.angle+=(d.target-d.angle)*Math.min(1,dt*8);d.hinge.rotation.y=d.angle;}if(!baseGroup.visible)return;atmosphere.update(dt);for(const d of doors){d.angle+=(d.target-d.angle)*Math.min(1,dt*8);d.hinge.rotation.y=d.angle;}ambienceTime+=dt;for(const f of animatedFires){const flicker=.83+Math.sin(ambienceTime*11+f.phase)*.09+Math.sin(ambienceTime*17+f.phase)*.06;f.light.intensity=(f.baseIntensity||16)*flicker;f.sprite.scale.y=1.1*flicker;}}
  onProgress('Finishing district geometry');
  let instanceCount=0,triangleCount=0;
  // Keep tiny props in one draw. Split expensive city-wide batches into
  // street cells so camera and shadow frusta independently discard whole blocks.
  let drawBatches=0;
  function* cells(batch){
    const g=batch.geometry, vertices=g.index?.count??g.attributes.position.count;
    if(vertices*batch.matrices.length<54000 || batch.matrices.length<5){yield batch;return;}
    g.computeBoundingBox();
    const center=g.boundingBox.getCenter(new THREE.Vector3()), point=center.clone(), grid=new Map();
    batch.matrices.forEach((matrix,i)=>{
      point.copy(center).applyMatrix4(matrix);
      const id=Math.floor(point.x/22)+','+Math.floor(point.z/18);
      if(!grid.has(id))grid.set(id,{...batch,matrices:[],colors:[]});
      const cell=grid.get(id);
      cell.matrices.push(matrix);cell.colors.push(batch.colors[i]);
    });
    yield* grid.values();
  }
  for(const batch of batches.values()) for(const b of cells(batch)) {
    drawBatches++;
    const mesh=new THREE.InstancedMesh(b.geometry,b.material,b.matrices.length);
    mesh.name='District / '+(b.material.name||'authored street detail');
    b.matrices.forEach((m,i)=>{mesh.setMatrixAt(i,m);if(b.colors.some(Boolean))mesh.setColorAt(i,b.colors[i]||new THREE.Color(0xffffff));});
    mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    mesh.castShadow=b.shadow;mesh.receiveShadow=true;mesh.computeBoundingSphere();mesh.matrixAutoUpdate=false;root.add(mesh);
    instanceCount+=b.matrices.length;triangleCount+=(b.geometry.index?b.geometry.index.count:b.geometry.attributes.position.count)/3*b.matrices.length;
  }
  // Keep the original district as chapter one; two separately authored worlds
  // have independent geometry, collision, shelters and navigation routes.
  const architecture=createArchitectureDetail(THREE,{group:root,buildings:architectureBuildings,concrete,theme:'lab'});
  const baseGroup=new THREE.Group();baseGroup.name='Breach / Mercer Lab map';while(root.children.length)baseGroup.add(root.children[0]);root.add(baseGroup);
  const baseColliders=colliders.slice(),baseDoors=doors.slice(),baseShelters=shelters.slice();for(const d of baseDoors)d.mapIndex=0;
  const chapterMaps=createChapterMaps(THREE,{root,colliders,asphalt,concrete,steel,timber,assets,abandonedCar});
  const groups=[baseGroup,...chapterMaps.map(m=>m.group)],sets=[baseColliders,...chapterMaps.map(m=>m.colliders)],saved=sets.map((set,i)=>set.map(c=>i===0?!!c.disabled:false));let active=0;
  const chapterWorld={get index(){return active;},get current(){return CHAPTER_ENVIRONMENTS[active];},phases:groups,diagnostics:oldChapterWorld.diagnostics,set(index){
    if(!CHAPTER_ENVIRONMENTS[index])throw new RangeError('Invalid chapter environment');if(index===active)return false;
    saved[active]=sets[active].map(c=>!!c.disabled);for(const c of sets[active])c.disabled=true;groups[active].visible=false;
    active=index;sets[active].forEach((c,i)=>{c.disabled=saved[active][i];});groups[active].visible=true;return true;
  }};
  let expandedWorld=null;
  function enableExpanded(onMapCreated=()=>{}){
    if(expandedWorld)return expandedWorld;
    if(chapterWorld.index!==0)throw new Error('Expanded campaign must start from the lab');
    for(const d of chapterMaps[0].doors)d.mapIndex=2;for(const d of chapterMaps[1].doors)d.mapIndex=11;
    for(const c of chapterMaps[0].colliders)c.mapIndex=2;for(const c of chapterMaps[1].colliders)c.mapIndex=11;
    expandedWorld=createExpandedChapterWorld(THREE,{root,colliders,materials:{concrete,floor:asphalt},assets,abandonedCar,existingMaps:{lab:{group:baseGroup,colliders:baseColliders,doors:baseDoors,shelters:baseShelters,update(){}},containment:chapterMaps[0],dawn:chapterMaps[1]},onMapCreated});return expandedWorld;
  }
  scene.add(root);
  const bounds={minX:-33.5,maxX:33.5,minZ:-50.5,maxZ:31.5};
  const landmarks={lab:{x:0,z:-43},garage:{x:11,z:-26},northGate:{x:0,z:31},clinic:{x:-11,z:-1},market:{x:11,z:1},radio:{x:20,z:24},extraction:{x:14,z:28},shotgun:{x:11,z:-26},rifle:{x:-11,z:24}};
  const spawnPoints=[{x:0,z:-40},{x:-31,z:-5},{x:31,z:-17},{x:1,z:28},{x:-30,z:12},{x:29,z:15},{x:31,z:9},{x:0,z:19},{x:-5,z:-10}];
  return {root,get doors(){return expandedWorld?expandedWorld.map.doors:chapterWorld.index?chapterMaps[chapterWorld.index-1].doors:baseDoors;},allDoors:[...baseDoors,...chapterMaps.flatMap(m=>m.doors)],get shelters(){return expandedWorld?expandedWorld.map.shelters:chapterWorld.index?chapterMaps[chapterWorld.index-1].shelters:baseShelters;},get noiseZones(){return (expandedWorld?expandedWorld.index:chapterWorld.index)?[]:noiseZones;},get chapterWorld(){return expandedWorld||chapterWorld;},enableExpanded,routeGate,routeBlocker,setPressureRound,colliders,spawnPoints,playerStart:{x:0,z:-36,yaw:Math.PI},landmarks,bounds,lights,update,bakeLighting(){rainFilm.bake(root,colliders);},updateRainFilm(weather,quality){rainFilm.update(expandedWorld?.current.id==='dead-station'?{indoor:true}:weather,quality);},
    diagnostics:{chapters:chapterWorld.diagnostics,instanceCount,triangleCount,drawBatches,atmosphere:atmosphere.diagnostics,placements,authoredBlocks,architecture:architecture.diagnostics},
    dispose(){scene.remove(root);rainFilm.dispose();if(assets.stationMetal)for(const texture of new Set([assets.stationMetal.enamel,...Object.values(assets.stationMetal.tread)]))texture.dispose();}
  };
}
