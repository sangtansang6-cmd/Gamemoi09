import {FREE_CHARACTER,fetchFreeCharacter} from './free-models.js';
import * as T from './three.module.js';import {GLTFLoader} from './addons/loaders/GLTFLoader.js';import {inspectGLB,compatibility,readCustomModel,saveCustomModel,removeCustomModel,MAX_BYTES} from './model-studio-core.js';
const $=id=>document.getElementById(id);let buffer=null,info=null,ready=false,name='',renderer,scene,camera,model,mixer,angle=.55,last=0,version=0;
function dispose(){if(!model)return;scene.remove(model);const mats=new Set(),tex=new Set();model.traverse(o=>{o.geometry?.dispose();for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m){mats.add(m);for(const t of Object.values(m))if(t?.isTexture)tex.add(t);}});mats.forEach(m=>m.dispose());tex.forEach(t=>t.dispose());model=null;mixer=null;}
function start(){if(renderer)return;renderer=new T.WebGLRenderer({canvas:$('preview'),antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));scene=new T.Scene();scene.background=new T.Color(0x263238);scene.add(new T.HemisphereLight(0xfff4e6,0x526575,2.6));const light=new T.DirectionalLight(0xffe8cb,3);light.position.set(3,5,4);scene.add(light);camera=new T.PerspectiveCamera(40,1,.05,100);const draw=t=>{requestAnimationFrame(draw);if(document.hidden)return;const w=$('preview').clientWidth,h=$('preview').clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}mixer?.update(Math.min((t-last)/1000,.05));last=t;camera.position.set(Math.sin(angle)*4,2,Math.cos(angle)*4);camera.lookAt(0,.5,0);renderer.render(scene,camera);};requestAnimationFrame(draw);}
function update(){const e=info?compatibility(info,$('slot').value):[];$('apply').disabled=!ready||!!e.length||!$('credit').value.trim();if(info)$('report').textContent=`${name}\n${info.triangles.toLocaleString('vi-VN')} tam giác · ${info.skins} skin · ${info.clips.join(', ')||'không có animation'}\n${e.length?'Chưa tương thích game: '+e.join('; '):($('slot').value==='gallery-katana'?'Đạt kiểm tra bộ trưng bày tĩnh. Không gắn vào tay nhân vật.':'Đạt kiểm tra cấu trúc rig/animation hoặc node xe. Cần thử gameplay để xác minh hướng và chuyển động.')}`;}
async function stored(){const slot=$('slot').value,x=await readCustomModel(slot);if($('slot').value!==slot)return;$('stored').textContent=x?'Đã lưu: '+x.meta.name+' · '+x.meta.credit:'Chưa nhập mô hình tùy chỉnh';if(slot==='gallery-katana'&&x&&!buffer&&version===0){$('credit').value=x.meta.credit;await loadCandidate({name:x.meta.name,size:x.buffer.byteLength,arrayBuffer:async()=>x.buffer});}}
$('slot').onchange=()=>{update();stored();};$('credit').oninput=update;
async function loadCandidate(f,token=++version){buffer=info=null;ready=false;$('apply').disabled=true;dispose();if(!f)return;try{if(f.size>MAX_BYTES)throw Error('Tệp quá 12 MB');const bytes=await f.arrayBuffer();const data=inspectGLB(bytes);if(token!==version)return;buffer=bytes;info=data;name=f.name;const gltf=await new GLTFLoader().parseAsync(bytes,'');if(token!==version)return;ready=true;update();try{start();model=gltf.scene;const b=new T.Box3().setFromObject(model),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());const scale=2.4/Math.max(size.x,size.y,size.z,.01);model.scale.multiplyScalar(scale);model.position.sub(center.multiplyScalar(scale));model.position.y+=.5;scene.add(model);if(gltf.animations.length){mixer=new T.AnimationMixer(model);mixer.clipAction(gltf.animations.find(x=>/walk/i.test(x.name))||gltf.animations[0]).play();}}catch(e){$('report').textContent+='\nKhông xem được WebGL: '+e.message;}}catch(e){if(token===version)$('report').textContent=e.message;}}
$('file').onchange=()=>loadCandidate($('file').files[0]);
$('free-character').onclick=async()=>{const token=++version,button=$('free-character');button.disabled=true;ready=false;buffer=info=null;dispose();$('apply').disabled=true;$('slot').value=FREE_CHARACTER.slot;$('credit').value=FREE_CHARACTER.credit;$('report').textContent='Đang tải GLB từ nguồn miễn phí…';stored();const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),25000);try{const bytes=await fetchFreeCharacter({signal:controller.signal});if(token!==version)return;await loadCandidate({name:FREE_CHARACTER.name+'.glb',size:bytes.byteLength,arrayBuffer:async()=>bytes},token);}catch(e){if(token===version)$('report').textContent='Chưa nhập được: '+e.message+'. Hãy dùng liên kết tải GLB trực tiếp rồi chọn tệp từ thiết bị.';}finally{clearTimeout(timer);button.disabled=false;}};
let px=null;$('preview').onpointerdown=e=>{px=e.clientX;$('preview').setPointerCapture(e.pointerId);};$('preview').onpointermove=e=>{if(px!==null){angle+=(e.clientX-px)*.012;px=e.clientX;}};$('preview').onpointerup=$('preview').onpointercancel=()=>{px=null;};
$('apply').onclick=async()=>{try{await saveCustomModel($('slot').value,buffer,{name,credit:$('credit').value.trim()});await stored();$('report').textContent+='\nĐã lưu. Quay lại game để tải mô hình.';}catch(e){$('report').textContent=e.message;}};
$('reset').onclick=async()=>{try{await removeCustomModel($('slot').value);await stored();$('report').textContent='Đã khôi phục mô hình gốc; quay lại game.';}catch(e){$('report').textContent=e.message;}};stored();

// Direct AB import from the game settings, without changing any save data.
if(new URLSearchParams(location.search).get('slot')==='gallery-katana'){$('slot').value='gallery-katana';update();void stored();}
if(new URLSearchParams(location.search).get('slot')==='bike-ab'){$('slot').value='bike-ab';$('ab-import-help').hidden=false;$('credit').placeholder='Nguồn hoặc giấy phép của tệp AB160';update();void stored();}

const publishAB=$('publish-ab'),publishStatus=$('publish-ab-status');
const PREMIUM_HASH='d5aed68c3695b272eff6c2ebab82f82d7b3bf49218d774410dc6e5fb68945c92';
async function sharedStatus(){
 if(!publishAB)return;
 try{const response=await fetch('/api/ab-model/status',{cache:'no-store'});if(response.ok&&(await response.json()).available){publishStatus.textContent='AB160 Premium đã có trên máy chủ chung.';publishAB.disabled=true;return;}}catch{}
 const local=await readCustomModel('bike-ab');publishAB.disabled=!local?.buffer;publishStatus.textContent=local?.buffer?'Đã tìm thấy mô hình AB160 đã lưu trên iPhone. Bấm đồng bộ để chia sẻ bản Premium.':'Chưa có mô hình AB160 đã lưu trên thiết bị này.';
}
if(publishAB){publishAB.onclick=async()=>{publishAB.disabled=true;try{
 const local=await readCustomModel('bike-ab');if(!local?.buffer)throw Error('Hãy lưu mô hình AB160 trước.');
 const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',local.buffer)),x=>x.toString(16).padStart(2,'0')).join('');
 if(hash!==PREMIUM_HASH)throw Error('Không phải file AB160 Premium đã kiểm định.');
 publishStatus.textContent='Đang đồng bộ mô hình đã lưu...';
 const res=await fetch('/api/ab-model/publish',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:local.buffer});
 const result=await res.json();if(!res.ok||!result.available)throw Error(result.error||'Chưa tải lên được.');
 publishStatus.textContent='Thành công! AB160 Premium đã có trên máy chủ chung.';
 }catch(e){publishStatus.textContent=e.message;publishAB.disabled=false;}};
 if(new URLSearchParams(location.search).get('slot')==='bike-ab'){void sharedStatus();$('apply').addEventListener('click',()=>setTimeout(sharedStatus,800));}
}

const visionButton=$('vision-concept-load');
if(visionButton){
 visionButton.onclick=async()=>{
  const token=++version;visionButton.disabled=true;ready=false;buffer=info=null;dispose();$('apply').disabled=true;
  $('slot').value='bike-vision';$('credit').value='Tuyên Quang City — ảnh mẫu AI / Trellis 2 Pro';$('vision-concept-status').textContent='Đang tải GLB để kiểm tra…';
  const c=new AbortController(),timer=setTimeout(()=>c.abort(),20000);
  try{
   const res=await fetch('https://models.imageto3dapp.com/models/T3o2hDcK3QXztMYSmwNN2w.glb',{credentials:'omit',referrerPolicy:'no-referrer',signal:c.signal});
   if(!res.ok)throw Error('Không tải được GLB');
   if(Number(res.headers.get('content-length')||0)>MAX_BYTES)throw Error('GLB gốc vượt 12 MB');
   const reader=res.body?.getReader();if(!reader)throw Error('Safari chưa đọc được luồng GLB');
   let total=0;const chunks=[];
   for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>MAX_BYTES){await reader.cancel();throw Error('GLB gốc vượt 12 MB');}chunks.push(value);}
   const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
   if(token!==version)return;
   const data=inspectGLB(bytes.buffer),errors=compatibility(data,'bike-vision');
   if(data.triangles>180000)throw Error('GLB gốc quá nặng để xem trên iPhone ('+data.triangles+' tam giác)');
   await loadCandidate({name:'Vision-Red-Blue.glb',size:total,arrayBuffer:async()=>bytes.buffer},token);
   if(token===version)$('vision-concept-status').textContent=errors.length?'GLB gốc cần chuẩn hóa thêm: '+errors.join('; '):'Đạt kiểm tra cấu trúc; hãy xem trước và bấm Lưu nếu có quyền sử dụng.';
  }catch(e){if(token===version)$('vision-concept-status').textContent=e.message+' · Có thể tải tệp bằng liên kết bên trên. Mô hình cũ được giữ nguyên.';}
  finally{clearTimeout(timer);visionButton.disabled=false;}
 };
}
if(new URLSearchParams(location.search).get('slot')==='bike-vision'){$('slot').value='bike-vision';update();void stored();}
