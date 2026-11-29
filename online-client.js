import {OUTFITS,buildCharacter,dressCharacter,customizeCharacter,poseCharacter,poseBikeRider,locomotionPose,advanceGaitPhase,POSES} from './character.js';
import {BIKE_SPECS,NEW_BIKE_SPECS,buildVietnamBike,prepareImportedBike,poseVietnamBike} from './vietnam-bikes.js';
import {loadSharedAB160Bytes} from './asset-system.js';
// Same-origin room client. No account, public chat, location data or saved-progress transfer.
export function createOnlineClient({fetcher=globalThis.fetch,onChange=()=>{}}={}){
 let session=null,players=[],count=0,status='offline',busy=false,requesting=false,lastPoll=-Infinity,epoch=0,failures=0,race=null;
 const snapshot=()=>({room:session?.room??null,id:session?.id??null,players,count,status,busy,race});
 const emit=()=>onChange(snapshot());
 async function request(action,payload){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),6500);
  try{
   const response=await fetcher('/api/online/'+action,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(payload),signal:ctrl.signal});
   if(!(response.headers.get('content-type')||'').includes('application/json'))throw Error('Website chưa có máy chủ Online.');
   const result=await response.json();if(!response.ok||result.error){const e=Error(result.error||'Máy chủ không khả dụng');e.status=response.status;throw e;}return result;
  }finally{clearTimeout(timer);}
 }
 async function enter(code=null){
  if(busy||session)throw Error('Đang ở trong phòng hoặc đang kết nối');
  if(code!==null&&!/^[0-9A-F]{8}$/.test(code))throw Error('Mã phòng gồm 8 ký tự hex');
  busy=true;status='connecting';emit();
  try{const result=await request(code===null?'create':'join',code===null?{}:{room:code});
   if(!/^[0-9A-F]{8}$/.test(result.room)||!/^[0-9a-f]{48}$/.test(result.token)||!Number.isSafeInteger(result.id))throw Error('Máy chủ trả dữ liệu không hợp lệ');
   session={room:result.room,token:result.token,id:result.id};epoch++;count=1;players=[];failures=0;lastPoll=-Infinity;status='connected';return snapshot();
  }catch(e){status='offline';throw e;}finally{busy=false;emit();}
 }
 function reset(){epoch++;session=null;players=[];race=null;count=0;status='offline';requesting=false;emit();}
 async function leave(){const old=session;reset();if(old)try{await request('leave',{room:old.room,token:old.token});}catch{}}
 function acceptRace(raw){
  if(!raw||raw.course!=='straight10000'||typeof raw.id!=='string'||!Number.isFinite(raw.startMs)||!Number.isFinite(raw.serverMs)||!Array.isArray(raw.participants)||!Array.isArray(raw.results)){race=null;return;}
  const localStartMs=race?.id===raw.id?race.localStartMs:Date.now()+raw.startMs-raw.serverMs;
  race={id:raw.id,localStartMs,participants:raw.participants.filter(Number.isSafeInteger).slice(0,8),results:raw.results.filter(x=>Number.isSafeInteger(x.id)&&Number.isFinite(x.ms)&&x.ms>=0&&x.ms<=1800000).slice(0,8)};
 }
 async function startRace(pose){
  if(!session||busy||requesting)throw Error('Đang đồng bộ, hãy thử lại.');
  const current=session,generation=epoch;requesting=true;
  try{const result=await request('race-start',{room:current.room,token:current.token,pose});if(generation===epoch){acceptRace(result.race);emit();}return snapshot();}
  finally{if(generation===epoch)requesting=false;}
 }
 function tick(time,pose,report={}){
  if(!session||requesting||time-lastPoll<750)return;
  const current=session,generation=epoch;requesting=true;lastPoll=time;
  request('sync',{room:current.room,token:current.token,pose,round:report.round??null,finished:report.finished===true}).then(result=>{
   if(generation!==epoch)return;
   players=Array.isArray(result.players)?result.players.filter(p=>Number.isSafeInteger(p.id)&&p.id!==current.id&&['city','race','race10','hidden'].includes(p.zone)&&[p.x,p.y,p.z,p.yaw].every(Number.isFinite)).slice(0,7):[];
   count=Math.max(1,Math.min(8,Number(result.count)||1));acceptRace(result.race);status='connected';failures=0;emit();
  }).catch(e=>{if(generation!==epoch)return;if(e.status===400||e.status===403){reset();return;}status='reconnecting';players=[];if(++failures>=6)reset();else emit();}).finally(()=>{if(generation===epoch)requesting=false;});
 }
 return {enter,leave,tick,snapshot,startRace};
}
// Full game character rig; nearby peers only. Shared AB GLB geometry is reused, not re-parsed for each player.
export function createPeerDisplay(T,scene){
 const peers=new Map(),specs=[...BIKE_SPECS,...NEW_BIKE_SPECS],box=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,12,8),colors=[0x6ac9ee,0xf0bd70,0xaeb3fd,0x8bdcb3,0xed97b4,0xf2db92,0x92cfdd,0xb6d3ee];
 const materials=colors.map(color=>new T.MeshStandardMaterial({color,roughness:.65}));
 const dark=new T.MeshStandardMaterial({color:0x263342,roughness:.9}),glass=new T.MeshStandardMaterial({color:0x7095ac,roughness:.6});
 const sharedMaterials=new Set([...materials,dark,glass]);let sharedAB=null,abPromise=null,retryAB=0;
 async function getAB(){
  if(sharedAB)return sharedAB;
  if(abPromise)return abPromise;
  if(Date.now()<retryAB)return null;
  abPromise=(async()=>{try{const bytes=await loadSharedAB160Bytes();if(!bytes)return null;const {GLTFLoader}=await import('./addons/loaders/GLTFLoader.js');sharedAB=(await new GLTFLoader().parseAsync(bytes,'')).scene;return sharedAB;}catch{return null;}finally{retryAB=Date.now()+30000;abPromise=null;}})();return abPromise;
 }
 function add(g,geo,mat,x,y,z,w,h,d){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;}
 function dispose(root,imported=false){if(!root)return;const gs=new Set(),ms=new Set(),ts=new Set();root.traverse(o=>{if(!o.isMesh)return;if(!imported&&o.geometry!==box&&o.geometry!==sphere)gs.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m&&!sharedMaterials.has(m)){ms.add(m);if(!imported&&m.map?.isDataTexture)ts.add(m.map);}});gs.forEach(x=>x?.dispose());ms.forEach(x=>x.dispose());ts.forEach(x=>x.dispose());}
 function make(id){
  const group=new T.Group(),actor=new T.Group(),car=new T.Group(),mat=materials[id%materials.length];
  group.name='OnlinePeer_'+id;actor.name='OnlineActor_'+id;group.add(car);scene.add(group,actor);
  const rig=buildCharacter(T,actor,OUTFITS[0],true);customizeCharacter(rig,{skin:0,hair:0,hairStyle:0,accessory:0,eyes:0});
  // Car silhouettes remain for the later exact car-model synchronization phase.
  add(car,box,mat,0,.55,0,1.55,.52,3.1);add(car,box,glass,0,1.02,.12,1.26,.48,1.6);
  for(const x of [-.73,.73])for(const z of [-1.04,1.04])add(car,sphere,dark,x,.27,z,.20,.25,.25);
  const marker=add(group,sphere,mat,0,2.13,0,.065,.065,.065);marker.material=mat;
  return {group,actor,rig,car,bike:null,bikeKind:null,bikePending:false,fresh:true,phase:0,mode:null,outfit:0,appearance:null,alive:true};
 }
 function remove(e){e.alive=false;scene.remove(e.group,e.actor);dispose(e.actor);if(e.bike){e.group.remove(e.bike.root);dispose(e.bike.root,e.bike.root.userData.imported===true);}dispose(e.group);}
 function ensureBike(e,p){
  const spec=specs.find(b=>b.kind===p.bike)||BIKE_SPECS[0];
  if(e.bikeKind!==spec.kind){if(e.bike){e.group.remove(e.bike.root);dispose(e.bike.root,e.bike.root.userData.imported===true);}e.bike=buildVietnamBike(T,spec);e.bikeKind=spec.kind;e.bikePending=false;e.group.add(e.bike.root);}
  if(spec.kind==='ab'&&!e.bike.root.userData.imported&&!e.bikePending){
   e.bikePending=true;const current=e.bike;
   getAB().then(source=>{if(!e.alive||e.bike!==current||!source)return;try{const loaded=prepareImportedBike(T,source,spec);e.group.remove(current.root);dispose(current.root);e.bike=loaded;e.group.add(loaded.root);loaded.root.visible=e.mode==='bike';}catch{}}).finally(()=>{if(e.bikeKind===spec.kind)e.bikePending=false;});
  }
 }
 function update(players,zone,dt,observer=null){
  const keep=new Set(),delta=Math.min(.1,Math.max(0,dt||0)),clock=Date.now()/1000;
  for(const p of players){
   if(p.zone!==zone||zone==='hidden')continue;
   const distance=observer?Math.hypot(p.x-observer.x,p.z-observer.z):0;
   if(distance>100)continue;
   let e=peers.get(p.id);if(!e&&distance>75)continue;if(!e){e=make(p.id);peers.set(p.id,e);}keep.add(p.id);
   const g=e.group,k=e.fresh?1:1-Math.exp(-delta*7),ox=g.position.x,oz=g.position.z;
   g.position.x+=(p.x-g.position.x)*k;g.position.y+=(p.y-g.position.y)*k;g.position.z+=(p.z-g.position.z)*k;
   g.rotation.y+=Math.atan2(Math.sin(p.yaw-g.rotation.y),Math.cos(p.yaw-g.rotation.y))*k;
   const walked=e.fresh?0:Math.hypot(g.position.x-ox,g.position.z-oz);e.fresh=false;
   const mode=['walk','bike','car'].includes(p.mode)?p.mode:'walk';
   const outfit=Number.isInteger(p.outfit)&&OUTFITS[p.outfit]?p.outfit:0;
   if(e.outfit!==outfit){dressCharacter(e.rig,OUTFITS[outfit]);e.outfit=outfit;}
   const look={skin:0,hair:0,hairStyle:0,eyes:0,accessory:0,...p.appearance},lookKey=JSON.stringify(look);
   if(e.appearance!==lookKey||e.mode!==mode){customizeCharacter(e.rig,look);e.appearance=lookKey;if(e.rig.helmet)e.rig.helmet.visible=mode==='bike';}
   e.mode=mode;g.visible=distance<85;e.car.visible=mode==='car';e.actor.visible=g.visible&&mode!=='car';
   if(mode==='bike')ensureBike(e,p);
   if(e.bike)e.bike.root.visible=mode==='bike';
   if(!g.visible)continue;
   if(mode==='walk'){e.actor.position.copy(g.position);e.actor.rotation.set(0,g.rotation.y,0);const running=delta>0&&walked/delta>4.5;e.phase=advanceGaitPhase(e.phase,walked,running);poseCharacter(e.rig,locomotionPose(walked,delta,running),delta,e.phase,clock);}
   else if(mode==='bike'&&e.bike){g.updateWorldMatrix(true,true);poseBikeRider(T,e.actor,e.rig,e.bike.root,delta,clock,{steer:0,pitch:0});for(const w of e.bike.wheels||[])w.rotation.x-=walked/(e.bike.root.userData.wheelRadius||.3);}
  }
  for(const [id,e] of peers)if(!keep.has(id)){remove(e);peers.delete(id);}
 }
 return {update,clear:()=>update([],'hidden',0)};
}
