import {readCustomModel,inspectGLB,compatibility} from './model-studio-core.js';
const REQUIRED = ['id', 'type', 'format', 'path', 'license', 'author'];

export function validateAssetManifest(manifest) {
  const errors = [];
  if (!manifest || typeof manifest !== 'object') return {ok: false, errors: ['manifest must be an object']};
  if (!Array.isArray(manifest.assets)) return {ok: false, errors: ['assets must be an array']};
  const ids = new Set();
  for (const [index, asset] of manifest.assets.entries()) {
    if (!asset || typeof asset !== 'object') {
      errors.push(`asset ${index} must be an object`);
      continue;
    }
    for (const field of REQUIRED) if (typeof asset[field] !== 'string' || !asset[field].trim()) {
      errors.push(`asset ${index} is missing ${field}`);
    }
    if (ids.has(asset.id)) errors.push(`duplicate asset id: ${asset.id}`);
    ids.add(asset.id);
    if (asset.path?.startsWith('/') || asset.path?.includes('..')) errors.push(`unsafe asset path: ${asset.path}`);
    if (asset.format && !['glb', 'gltf', 'png', 'jpg', 'webp', 'ogg', 'mp3'].includes(asset.format)) {
      errors.push(`unsupported asset format: ${asset.format}`);
    }
  }
  return {ok: errors.length === 0, errors};
}

// AB160 V18: local Studio override takes priority; optional bundled file can be installed without changing code.
export const AB160_BUNDLE_PATH='assets/vehicles/ab160-v18-mobile.glb';
export const AB160_SHARED_URL='https://frbgtlonocghkkvgueko.supabase.co/storage/v1/object/public/tq-city-models/ab160-v18-mobile.glb';
const AB160_HASH='d5aed68c3695b272eff6c2ebab82f82d7b3bf49218d774410dc6e5fb68945c92';
export async function loadSharedAB160Bytes(){
 for(const url of [new URL(AB160_BUNDLE_PATH,import.meta.url),AB160_SHARED_URL])try{
  const res=await fetch(url);if(!res.ok||Number(res.headers.get('content-length')||0)>2838700)continue;
  const bytes=await res.arrayBuffer();if(bytes.byteLength!==2838700)continue;
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
  if(hash===AB160_HASH&&!compatibility(inspectGLB(bytes),'bike-ab').length)return bytes;
 }catch{}
 return null;
}
export async function loadAB160Bytes(){
 const local=await readCustomModel('bike-ab');
 if(local?.buffer){try{if(!compatibility(inspectGLB(local.buffer),'bike-ab').length)return local.buffer;}catch{}}
 return loadSharedAB160Bytes();
}

export function createAssetManager({manifestUrl = 'assets/manifest.json', onStatus = () => {}} = {}) {
  let manifestPromise;
  let loaderPromise;
  const cache = new Map();

  async function manifest() {
    if (!manifestPromise) manifestPromise = fetch(manifestUrl, {cache: 'no-cache'}).then(async response => {
      if (!response.ok) throw new Error(`manifest HTTP ${response.status}`);
      const value = await response.json();
      const validation = validateAssetManifest(value);
      if (!validation.ok) throw new Error(validation.errors.join('; '));
      onStatus('manifest-ready', value.assets.length);
      return value;
    }).catch(error => {
      manifestPromise = null;
      onStatus('manifest-error', error.message);
      throw error;
    });
    return manifestPromise;
  }

  async function loader() {
    if (!loaderPromise) loaderPromise = import('./addons/loaders/GLTFLoader.js').then(({GLTFLoader}) => new GLTFLoader()).catch(error=>{loaderPromise=null;throw error;});
    return loaderPromise;
  }

  async function load(id) {
    if (cache.has(id)) return cache.get(id);
    const promise = (async () => {
      // V17: saved local models are independent of the network manifest.
      onStatus('loading', id);
      let gltf, customLoaded=false, asset=null;
      const params=new URLSearchParams(globalThis.location?.search||'');
      if(params.get('safe')==='1')throw Error('Chế độ khôi phục: dùng mô hình nhẹ có sẵn');
      if(id==='bike-vision'&&params.get('vision')==='stock')throw Error('Đã tạm bỏ qua GLB Vision; tệp đã lưu không bị xóa');
      const custom=id==='bike-ab'?{buffer:await loadAB160Bytes()}:await readCustomModel(id);
      if(custom?.buffer){try{
        const info=inspectGLB(custom.buffer);
        if(compatibility(info,id).length)throw Error('Model incompatible');
        gltf=await (await loader()).parseAsync(custom.buffer,'');customLoaded=true;
      }catch(e){console.warn('Custom model rejected; bundled asset used:',e.message);}}
      if(!gltf){
        const list=(await manifest()).assets;asset=list.find(item=>item.id===id);
        if(!asset)throw Error(id.startsWith('bike-')?'Chưa có GLB thay thế':'asset not declared: '+id);
        if(!['glb','gltf'].includes(asset.format))throw Error('asset is not a model: '+id);
        const gltfLoader=await loader();
        gltf=await new Promise((resolve,reject)=>gltfLoader.load(asset.path,resolve,undefined,reject));
      }
      gltf.scene.userData.animations=gltf.animations;
      gltf.scene.userData.customAsset=customLoaded || Boolean(asset?.sha256);
      onStatus('ready', id);
      return gltf.scene;
    })().catch(error => {
      cache.delete(id);
      onStatus('error', `${id}: ${error.message}`);
      throw error;
    });
    cache.set(id, promise);
    return promise;
  }

  return {manifest, load, cached: id => cache.has(id)};
}

// Three.js Object3D.clone() shares SkinnedMesh skeletons unless explicitly rebound.
export function cloneRiggedScene(source){
 const clone=source.clone(true),map=new Map();
 function pair(a,b){map.set(a,b);a.children.forEach((child,i)=>pair(child,b.children[i]));}pair(source,clone);
 source.traverse(original=>{if(!original.isSkinnedMesh)return;const target=map.get(original);target.skeleton=original.skeleton.clone();target.skeleton.bones=original.skeleton.bones.map(bone=>map.get(bone)||bone);target.bind(target.skeleton,original.bindMatrix);});
 return clone;
}
