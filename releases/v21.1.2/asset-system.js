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
    if (!loaderPromise) loaderPromise = import('./addons/loaders/GLTFLoader.js').then(({GLTFLoader}) => new GLTFLoader());
    return loaderPromise;
  }

  async function load(id) {
    if (cache.has(id)) return cache.get(id);
    const promise = (async () => {
      const list = (await manifest()).assets;
      const asset = list.find(item => item.id === id);
      const optionalBike=id.startsWith('bike-');
      if (!asset&&!optionalBike) throw new Error(`asset not declared: ${id}`);
      if (asset&&!['glb', 'gltf'].includes(asset.format)) throw new Error(`asset is not a model: ${id}`);
      onStatus('loading', id);
      const gltfLoader = await loader();
      let gltf, customLoaded=false;
      const custom=await readCustomModel(id);
      if(custom?.buffer){try{const info=inspectGLB(custom.buffer);if(compatibility(info,id).length)throw Error('Model incompatible');gltf=await gltfLoader.parseAsync(custom.buffer,'');customLoaded=true;}catch(e){console.warn('Custom model rejected; bundled asset used:',e.message);}}
      if(!gltf&&!asset)throw new Error('Chưa có GLB thay thế');
      if(!gltf)gltf=await new Promise((resolve, reject) => gltfLoader.load(asset.path, resolve, undefined, reject));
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
