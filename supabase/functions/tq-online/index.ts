// TQ City private-room beta. No identity, location, chat, wallet or combat data.
const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
const validCode=(s:unknown)=>typeof s==='string'&&/^[0-9A-F]{8}$/.test(s);
const validToken=(s:unknown)=>typeof s==='string'&&/^[a-f0-9]{48}$/.test(s);
Deno.serve(async(req)=>{
 const action=new URL(req.url).pathname.split('/').filter(Boolean).at(-1);
 if(action==='health'&&req.method==='GET')return reply({online:true,protocol:4,course:'straight10000',distance:10000});
 if(req.method!=='POST')return reply({error:'Method not allowed'},405);
 if(req.headers.get('sec-fetch-site')==='cross-site')return reply({error:'Origin not allowed'},403);
 if(!action||!['create','join','sync','leave','race-start'].includes(action))return reply({error:'Không tìm thấy'},404);
 if(!(req.headers.get('content-type')||'').includes('application/json'))return reply({error:'Dữ liệu không hợp lệ'},400);
 try{
   if(Number(req.headers.get('content-length')||0)>4096)return reply({error:'Dữ liệu quá lớn'},413);
   const reader=req.body?.getReader();if(!reader)return reply({error:'Dữ liệu trống'},400);
   const chunks:Uint8Array[]=[];let total=0;
   while(true){const {value,done}=await reader.read();if(done)break;total+=value.byteLength;if(total>4096){await reader.cancel();return reply({error:'Dữ liệu quá lớn'},413);}chunks.push(value);}
   const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length;}
   let p;try{p=JSON.parse(new TextDecoder().decode(bytes));}catch{return reply({error:'Dữ liệu không hợp lệ'},400);}
   if(!p||typeof p!=='object'||Array.isArray(p))return reply({error:'Dữ liệu không hợp lệ'},400);
   if(action!=='create'&&!validCode(p.room))return reply({error:'Mã phòng không hợp lệ'},400);
   if(['sync','leave','race-start'].includes(action)&&!validToken(p.token))return reply({error:'Phiên không hợp lệ'},403);
   let pose=null;
   if(action==='sync'||action==='race-start'){
     const q=p.pose;
     if(!q||!['city','race','race10','hidden'].includes(q.zone)||!['walk','bike','car'].includes(q.mode)||![q.x,q.y,q.z,q.yaw].every(Number.isFinite)||Math.abs(q.x)>3000||Math.abs(q.z)>(q.zone==='race10'?5200:3000)||Math.abs(q.y)>100||Math.abs(q.yaw)>1e6)return reply({error:'Trạng thái không hợp lệ'},400);
     pose={zone:q.zone,mode:q.mode,x:q.zone==='hidden'?0:q.x,y:q.zone==='hidden'?0:q.y,z:q.zone==='hidden'?0:q.z,yaw:q.zone==='hidden'?0:Math.atan2(Math.sin(q.yaw),Math.cos(q.yaw))};
     if(q.zone!=='hidden'){const safe=(v:unknown,max=9)=>typeof v==='number'&&Number.isInteger(v)&&v>=0&&v<=max?v:0;pose=Object.assign(pose,{bike:['ab','wave','vision','exciter','winner','sh','vario'].includes(q.bike)?q.bike:null,outfit:safe(q.outfit,14),appearance:Object.fromEntries(['skin','hair','hairStyle','eyes','accessory'].map(k=>[k,safe(q.appearance?.[k])]))});}
   }
   // Internal service credential never sent to a player or logged.
   const base=Deno.env.get('SUPABASE_URL');
   const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
   if(!base||!key)return reply({error:'Backend chưa cấu hình'},503);
   const racing=action==='sync'||action==='race-start';
   const args={p_action:action,p_room:action==='create'?null:p.room,p_token:['sync','leave','race-start'].includes(action)?p.token:null,p_pose:pose,...(racing?{p_round:typeof p.round==='string'&&/^[0-9a-f-]{36}$/.test(p.round)?p.round:null,p_finished:p.finished===true}:{})};
   const r=await fetch(base+'/rest/v1/rpc/'+(racing?'tq_online_race_request':'tq_online_request'),{method:'POST',headers:{'Content-Type':'application/json','apikey':key,'Authorization':'Bearer '+key},body:JSON.stringify(args)});
   if(!r.ok)return reply({error:'Máy chủ dữ liệu chưa khả dụng'},503);
   const result=await r.json();return reply(result,result?.error?400:200);
 }catch{return reply({error:'Không thể xử lý yêu cầu'},503);}
});
