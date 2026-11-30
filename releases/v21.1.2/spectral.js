import {inspectGLB,MAX_BYTES} from './model-studio-core.js';
export const SPECTRAL_SPEC=Object.freeze({name:'Spectral GT RS · GLB online',spectral:true,supercar:'spectral',color:0x376f9c,paintIndex:3,price:0,max:320/3.6,acceleration:10,brake:15.2,grip:.93,mass:1480});
export const SPECTRAL_URLS=Object.freeze(['https://jaronkbragg7337.github.io/spectral-gt-rs/spectral_gt_rs_game_ready.glb','https://raw.githubusercontent.com/JaronKBragg7337/spectral-gt-rs/main/spectral_gt_rs_game_ready.glb']);
export const SPECTRAL_CREDIT='Spectral GT RS — JaronKBragg7337, CC0 1.0, https://github.com/JaronKBragg7337/spectral-gt-rs';
export async function fetchSpectral({fetcher=globalThis.fetch,urls=SPECTRAL_URLS,timeout=20000}={}){
 let last;
 for(const url of urls){const c=new AbortController(),timer=setTimeout(()=>c.abort(),timeout);try{
  const response=await fetcher(url,{signal:c.signal,mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('HTTP '+response.status);
  if(Number(response.headers?.get('content-length')||0)>MAX_BYTES)throw Error('GLB quá 12 MB');
  let bytes;if(response.body?.getReader){const reader=response.body.getReader(),chunks=[];let total=0;try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BYTES)throw Error('GLB quá 12 MB');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}const data=new Uint8Array(total);let off=0;for(const chunk of chunks){data.set(chunk,off);off+=chunk.byteLength;}bytes=data.buffer;}else bytes=await response.arrayBuffer();
  const info=inspectGLB(bytes);if(info.triangles>250000||info.skins)throw Error('Mô hình vượt ngân sách hình học hoặc không phải xe');
  if(info.nodes.filter(n=>/^(front|rear)_(left|right)_tire$/i.test(n)).length!==4)throw Error('Thiếu 4 bánh xe Spectral');
  return {bytes,info,url};
 }catch(e){last=e;}finally{clearTimeout(timer);}}
 throw Error('Không tải được Spectral GT RS: '+(last?.message||'lỗi mạng'));
}
let sourcePromise;
export function loadSpectralSource(){if(!sourcePromise)sourcePromise=(async()=>{const {bytes,info,url}=await fetchSpectral();const {GLTFLoader}=await import('./addons/loaders/GLTFLoader.js');const gltf=await new GLTFLoader().parseAsync(bytes,'');return {scene:gltf.scene,info,url,animations:gltf.animations};})().catch(e=>{sourcePromise=null;throw e;});return sourcePromise;}
export function prepareSpectral(T,source){
 const root=new T.Group(),model=source.scene.clone(true);root.name='Spectral_GT_RS';root.add(model);model.rotation.y+=Math.PI/2; // original +X -> game forward -Z
 model.updateMatrixWorld(true);let b=new T.Box3().setFromObject(model),s=b.getSize(new T.Vector3());if(!Number.isFinite(s.z)||s.z<.1||s.y<.1||s.x<.1)throw Error('Kích thước Spectral không hợp lệ');
 const k=4.6/s.z;model.scale.multiplyScalar(k);model.updateMatrixWorld(true);b=new T.Box3().setFromObject(model);const center=b.getCenter(new T.Vector3());model.position.add(new T.Vector3(-center.x,-b.min.y,-center.z));root.updateMatrixWorld(true);
 const parts=[];model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();for(const m of (Array.isArray(o.material)?o.material:[o.material])){if(/Spectral Blue/i.test(m.name))m.name='Paint';if(/Midnight Blue/i.test(m.name))m.name='PaintDark';}parts.push(o);}});
 const wheels=[],steering=[];let radius=0;
 for(const axle of ['Front','Rear'])for(const side of ['Left','Right']){const prefix=`${axle}_${side}_`;const tire=parts.find(o=>o.name.toLowerCase()===(prefix+'Tire').toLowerCase());if(!tire)throw Error('Thiếu hình học '+prefix+'Tire');const box=new T.Box3().setFromObject(tire),p=box.getCenter(new T.Vector3());radius+=box.getSize(new T.Vector3()).y/8;
  const turn=new T.Group(),spin=new T.Group();turn.name='Steering_'+axle+'_'+side;spin.name='Wheel_'+axle+'_'+side;turn.position.copy(p);root.add(turn);turn.add(spin);root.updateMatrixWorld(true);
  for(const mesh of parts.filter(o=>o.name.toLowerCase().startsWith(prefix.toLowerCase()))){if(/Brake_Caliper/i.test(mesh.name))turn.attach(mesh);else spin.attach(mesh);}wheels.push(spin);if(axle==='Front')steering.push(turn);
 }
 root.userData={supercar:'spectral',professionalAsset:true,source:SPECTRAL_CREDIT,wheelRadius:radius||.4,steering};return {root,wheels};
}
