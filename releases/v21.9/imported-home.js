// V19.4: user-supplied GLB exterior, fit to the existing property lot without changing ownership.
export const HOME_ASSET='building-family-house';
export const HOME_MODEL_PATH='assets/buildings/concept_modern_family_house_with_pool.glb';
export const HOME_FIT=15.8;
export function homeExteriorTransform(T,source,place){
 const wrapper=new T.Group();wrapper.add(source);source.updateMatrixWorld(true);const box=new T.Box3().setFromObject(source),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
 if(![size.x,size.y,size.z,center.x,center.y,center.z].every(Number.isFinite)||Math.min(size.x,size.y,size.z)<=0)throw Error('Invalid house bounds');
 const scale=HOME_FIT/Math.max(size.x,size.z);source.position.set(-center.x,-box.min.y,-center.z);wrapper.scale.setScalar(scale);wrapper.position.set(place.bx+.4,.25,place.bz);wrapper.updateMatrixWorld(true);
 source.traverse(m=>{if(m.isMesh){m.castShadow=false;m.receiveShadow=true;}});return wrapper;
}
export function homeExteriorCollider(p){return [p.bx+.4,p.bz,HOME_FIT/2,HOME_FIT/2];}
export function createHomeExteriorLoader(T,group,fallback,place,load){let status='idle',root=null,wasNear=false;return {get status(){return status;},update(body,indoors,safe=false){const near=!indoors&&Math.hypot(body.x-place.bx,body.z-place.bz)<48;if(!near&&wasNear&&status==='fallback')status='idle';wasNear=near;if(root){root.visible=near&&!safe;fallback.visible=!root.visible;}if(!near||safe||status!=='idle')return;status='loading';Promise.resolve().then(()=>load(HOME_ASSET)).then(source=>{root=homeExteriorTransform(T,source.clone(true),place);group.add(root);root.visible=false;status='ready';}).catch(e=>{status=wasNear?'fallback':'idle';console.warn('House GLB fallback:',e.message);});}};}
