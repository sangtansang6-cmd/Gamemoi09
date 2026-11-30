export const CHUNK_SIZE=30;
export function chunkKey(x,z) {return `${Math.floor(x/CHUNK_SIZE)}:${Math.floor(z/CHUNK_SIZE)}`;}
export function activeChunksAround(x,z,radius=1) {
  const cx=Math.floor(x/CHUNK_SIZE),cz=Math.floor(z/CHUNK_SIZE),result=new Set();
  for(let dx=-radius;dx<=radius;dx++)for(let dz=-radius;dz<=radius;dz++)result.add(`${cx+dx}:${cz+dz}`);
  return result;
}
export function createChunkStreamer(radius=1) {
  let active=new Set(),keys=[],center=null;
  return {radius,update(x,z){const next=chunkKey(x,z);if(next!==center){center=next;active=activeChunksAround(x,z,radius);keys=[...active];}return active;},has(x,z){return active.has(chunkKey(x,z));},get count(){return active.size;},get keys(){return keys;}};
}

// Index built once after the static world has been assembled; only changed chunks are attached/detached.
export function createStaticChunkIndex(meshes,scene){
 const byKey=new Map();for(const m of meshes){const k=m.userData.staticChunk;if(!byKey.has(k))byKey.set(k,[]);byKey.get(k).push(m);}
 let active=new Set(),first=true,loaded=0;let lod=[];
 return {sync(keys){const next=new Set(keys);if(!first&&next.size===active.size&&[...next].every(k=>active.has(k)))return false;
  for(const [k,items] of (first?byKey:[...active].map(k=>[k,byKey.get(k)||[]]))){if(next.has(k))continue;for(const m of items)if(m.parent){scene.remove(m);if(m.isInstancedMesh)m.dispose();}}
  for(const k of next){if(!first&&active.has(k))continue;for(const m of byKey.get(k)||[])if(!m.parent)scene.add(m);}
  active=next;first=false;loaded=0;lod=[];for(const k of active){const items=byKey.get(k);if(!items?.length)continue;loaded++;const [cx,cz]=k.split(':').map(Number);const entries=items.filter(m=>m.userData.lodSphere);if(entries.length)lod.push({x:(cx+.5)*CHUNK_SIZE,z:(cz+.5)*CHUNK_SIZE,entries});}return true;},get loaded(){return loaded;},get lod(){return lod;},get total(){return byKey.size;}};
}
