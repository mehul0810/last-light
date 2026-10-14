// Select texture quality before asset loading; High preserves original images.
export const TIERS=['low','standard','high'];
export function preferredTextureTier(touch,storage){try{storage??=globalThis.localStorage;const value=storage?.getItem('last-light-textures');if(TIERS.includes(value))return value;}catch{}return touch?'low':'standard';}
export function saveTextureTier(value,storage){if(!TIERS.includes(value))return false;try{storage??=globalThis.localStorage;storage?.setItem('last-light-textures',value);return !!storage;}catch{return false;}}
export function configureTextures(THREE,manifest,tier,base=new URL('./',import.meta.url),releaseTexture=t=>t.dispose()){
 if(!TIERS.includes(tier)||!manifest.entries?.length)throw new Error('Texture quality manifest is invalid.');
 const aliases=new Map(Object.entries(manifest.aliases||{}).map(([from,to])=>[new URL(from,base).href,new URL(to,base).href]));
 const imageKeys=new Map();for(const e of manifest.entries)for(const path of Object.values(e.paths))imageKeys.set(new URL(path,base).href,e.key);
 const resolve=url=>{if(/^(data:|blob:)/.test(url))return url;let absolute=new URL(url,base).href;absolute=aliases.get(absolute)||absolute;return absolute.replace('/textures/high/','/textures/'+tier+'/');};
 let disposed=false;const ownedTextures=new Set(),bitmaps=new Set(),closed=new WeakSet();
 const close=image=>{if(image?.close&&!closed.has(image)){closed.add(image);image.close();}};
 const cacheAdd=THREE.Cache.add,textureLoad=THREE.TextureLoader.prototype.load;
 const observe=image=>{if(image?.close){bitmaps.add(image);if(disposed)close(image);}};
 const wrappedAdd=function(key,value){if(value?.then)value.then(observe,()=>{});else observe(value);if(!disposed)return cacheAdd.call(this,key,value);};
 const wrappedLoad=function(...args){const texture=textureLoad.apply(this,args);ownedTextures.add(texture);if(disposed)releaseTexture(texture);return texture;};
 THREE.Cache.add=wrappedAdd;THREE.TextureLoader.prototype.load=wrappedLoad;
 THREE.Cache.enabled=true;THREE.DefaultLoadingManager.setURLModifier(resolve);
 function keyOf(t){return t.userData?.lastLightTextureKey||imageKeys.get(t.image?.currentSrc||t.image?.src);}
 function signature(t){t.updateMatrix();return JSON.stringify([t.colorSpace,t.mapping,t.channel,t.wrapS,t.wrapT,t.minFilter,t.magFilter,t.anisotropy,t.format,t.type,t.flipY,t.premultiplyAlpha,t.generateMipmaps,t.unpackAlignment,t.matrix.elements]);}
 function deduplicate(roots){const canonical=new Map(),duplicates=new Set(),seen=new Set();let assignments=0;for(const root of roots)root?.traverse(o=>{for(const m of o.material?(Array.isArray(o.material)?o.material:[o.material]):[]){if(seen.has(m))continue;seen.add(m);for(const [slot,t]of Object.entries(m)){if(!t?.isTexture)continue;const imageKey=keyOf(t);if(!imageKey)continue;const key=imageKey+'|'+signature(t),existing=canonical.get(key);if(existing&&existing!==t){m[slot]=existing;duplicates.add(t);assignments++;}else canonical.set(key,t);}}});duplicates.forEach(releaseTexture);return {assignments,disposedDuplicateTextures:duplicates.size,uniqueCompatibleTextures:canonical.size,tier};}
 return {tier,resolve,deduplicate,closeImage:close,dispose(){if(disposed)return;disposed=true;ownedTextures.forEach(releaseTexture);bitmaps.forEach(close);THREE.Cache.clear();if(THREE.Cache.add===wrappedAdd)THREE.Cache.add=cacheAdd;if(THREE.TextureLoader.prototype.load===wrappedLoad)THREE.TextureLoader.prototype.load=textureLoad;THREE.DefaultLoadingManager.setURLModifier(undefined);}};
}
