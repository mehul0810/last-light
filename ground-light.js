// Bake static contact and practical-light spill into a single linear RGBA tile.
// Coverage is world aligned across all instanced street and apron surfaces.
export const SPAN = 144;
export function bakeGround(data, size, boxes, lights) {
  data.fill(0);
  const step = SPAN / size;
  function stamp(x0,z0,x1,z1,r,paint) {
    const lo = n => Math.max(0, Math.floor((n-r)/step + size/2));
    const hi = n => Math.min(size, Math.ceil((n+r)/step + size/2));
    const right=hi(x1), bottom=hi(z1);
    for(let j=lo(z0);j<bottom;j++) {
      const z=(j+.5-size/2)*step, dz=Math.max(z0-z,0,z-z1);
      for(let i=lo(x0);i<right;i++) {
        const x=(i+.5-size/2)*step, dx=Math.max(x0-x,0,x-x1);
        const d2=dx*dx+dz*dz;
        if(d2<r*r) paint((j*size+i)*4,d2);
      }
    }
  }
  for(const b of boxes) {
    if(b.disabled || b.door || (b.minY??0)>.2 || b.maxY<.25) continue;
    const radius=Math.min(2.4,.65+(b.maxY??2)*.32);
    stamp(b.minX,b.minZ,b.maxX,b.maxZ,radius,(k,d2)=>{
      const falloff=1-Math.sqrt(d2)/radius;
      data[k+3]=Math.max(data[k+3],Math.round(255*falloff*falloff));
    });
  }
  for(const {x,y,z,r,g,b,power} of lights) {
    if(!(power>0)) continue;
    stamp(x,z,x,z,7,(k,d2)=>{
      const strength=Math.min(1,power*.21/(1+y*y+d2))*(1-d2/49)**2;
      data[k]=Math.min(255,data[k]+255*r*strength);
      data[k+1]=Math.min(255,data[k+1]+255*g*strength);
      data[k+2]=Math.min(255,data[k+2]+255*b*strength);
    });
  }
  return data;
}

export function createGroundLight(T) {
  const size=512, pixels=new Uint8Array(size*size*4);
  const texture=new T.DataTexture(pixels,size,size);
  texture.magFilter=texture.minFilter=T.LinearFilter;
  texture.needsUpdate=true;
  const uniform={value:texture}, position=new T.Vector3();
  return {
    bake(root,boxes) {
      const lights=[];
      root.traverseVisible(o=>{
        if(!o.isPointLight || o.intensity<=0) return;
        o.getWorldPosition(position);
        lights.push({x:position.x,y:position.y,z:position.z,r:o.color.r,g:o.color.g,b:o.color.b,power:o.intensity});
      });
      bakeGround(pixels,size,boxes,lights);
      texture.needsUpdate=true;
    },
    patch(shader) {
      shader.uniforms.llGround=uniform;
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D llGround;')
        .replace('#include <opaque_fragment>',`
          vec4 llBounce = texture2D(llGround, vLlRainXZ / ${SPAN.toFixed(1)} + 0.5);
          float llGrazing = 1.0 - clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);
          outgoingLight *= 1.0 - 0.46 * llBounce.a;
          outgoingLight += llBounce.rgb * (diffuseColor.rgb * 0.38
            + vec3(llWetFilm * (0.035 + 0.34 * llGrazing * llGrazing)));
          #include <opaque_fragment>`);
    },
    dispose(){texture.dispose();}
  };
}
