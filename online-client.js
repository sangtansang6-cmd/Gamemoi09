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
// Lightweight independent avatars and vehicle silhouettes; no gameplay collisions.
export function createPeerDisplay(T,scene){
 const peers=new Map(),box=new T.BoxGeometry(1,1,1),sphere=new T.SphereGeometry(1,10,8),colors=[0x6ac9ee,0xf0bd70,0xaeb3fd,0x8bdcb3,0xed97b4,0xf2db92,0x92cfdd,0xb6d3ee];
 const materials=colors.map(color=>new T.MeshStandardMaterial({color,roughness:.75}));
 const dark=new T.MeshStandardMaterial({color:0x263342,roughness:.9}),glass=new T.MeshStandardMaterial({color:0x7095ac,roughness:.6});
 function add(g,geo,mat,x,y,z,w,h,d){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m;}
 function make(id){
  const group=new T.Group(),walk=new T.Group(),bike=new T.Group(),car=new T.Group(),mat=materials[id%materials.length];group.add(walk,bike,car);
  add(walk,box,mat,0,1.05,0,.42,.60,.24);add(walk,sphere,mat,0,1.52,0,.15,.18,.15);
  for(const side of [-1,1]){add(walk,box,dark,side*.12,.43,0,.17,.63,.19);add(walk,box,mat,side*.30,.96,0,.12,.48,.14);}
  add(car,box,mat,0,.55,0,1.55,.52,3.1);add(car,box,glass,0,1.02,.12,1.26,.48,1.6);
  for(const x of [-.73,.73])for(const z of [-1.04,1.04])add(car,box,dark,x,.26,z,.24,.44,.56);
  for(const z of [-.7,.7])add(bike,sphere,dark,0,.23,z,.12,.23,.23);
  add(bike,box,mat,0,.55,0,.44,.40,1.3);add(bike,box,dark,0,.84,.23,.32,.12,.56);add(bike,box,mat,0,1.1,.15,.30,.50,.22);add(bike,sphere,mat,0,1.5,.12,.14,.15,.14);
  const marker=add(group,sphere,mat,0,2.05,0,.085,.085,.085);marker.material=mat;
  group.name='OnlinePeer_'+id;scene.add(group);return {group,walk,bike,car,fresh:true};
 }
 function update(players,zone,dt){
  const keep=new Set();for(const p of players){if(p.zone!==zone||zone==='hidden')continue;keep.add(p.id);let entry=peers.get(p.id);if(!entry){entry=make(p.id);peers.set(p.id,entry);}
   const g=entry.group,k=entry.fresh?1:1-Math.exp(-Math.min(.1,dt)*7);
   g.position.x+=(p.x-g.position.x)*k;g.position.y+=(p.y-g.position.y)*k;g.position.z+=(p.z-g.position.z)*k;g.rotation.y+=Math.atan2(Math.sin(p.yaw-g.rotation.y),Math.cos(p.yaw-g.rotation.y))*k;
   entry.fresh=false;entry.walk.visible=p.mode==='walk';entry.bike.visible=p.mode==='bike';entry.car.visible=p.mode==='car';
  }
  for(const [id,entry] of peers)if(!keep.has(id)){scene.remove(entry.group);peers.delete(id);}
 }
 return {update,clear:()=>update([],'hidden',0)};
}
