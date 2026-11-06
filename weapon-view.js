// Sight anchors measured in the original transparent 1536 x 1024 artwork.
// The front/rear sight line, not the image bounds, must point at the camera ray.
export const WEAPON_VIEWS = Object.freeze({
 pistol: {file:'revolver-view.png',front:[952,309],rear:[1117,386],size:1},
 'service-pistol': {file:'service-view.png',front:[921,424],rear:[1038,494],size:1},
 smg: {file:'smg-view.png',front:[925,356],rear:[1224,443],size:.84},
});

export function weaponViewLayout(id,{width,height,aim=0,recoil=0,reload=0}){
 const view=WEAPON_VIEWS[id];if(!view)return null;
 const blend=Math.max(0,Math.min(1,aim));
 const dx=view.rear[0]-view.front[0],dy=view.rear[1]-view.front[1],length=Math.hypot(dx,dy);
 // Keep the target unobstructed: the front sight approaches the reticle on aim.
 // The extension through both sights meets the crosshair at every aspect ratio.
 const lead=120*(1-blend)+10*blend;
 // Crop at the viewport edge on tall screens instead of exposing the cut-off wrists.
 const fill=(height/2+12)/(1024-view.front[1]+dy/length*lead);
 const scale=Math.max(fill,Math.min(height/1024,width/900)*view.size*(1+.07*blend));
 const angle=reload*8*Math.PI/180,a=scale*Math.cos(angle),b=scale*Math.sin(angle);
 const x=width/2+(a*dx-b*dy)/length*lead;
 const y=height/2+(b*dx+a*dy)/length*lead+reload*height*.18-recoil*height*.18;
 const tx=x-a*view.front[0]+b*view.front[1],ty=y-b*view.front[0]-a*view.front[1];
 return {file:view.file,transform:`matrix(${a}, ${b}, ${-b}, ${a}, ${tx}, ${ty})`,matrix:[a,b,-b,a,tx,ty]};
}
