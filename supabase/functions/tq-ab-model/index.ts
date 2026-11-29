// One immutable, approved AB160 game asset; no arbitrary file hosting.
const BUCKET='tq-city-models', FILE='ab160-v18-mobile.glb';
const HASH='d5aed68c3695b272eff6c2ebab82f82d7b3bf49218d774410dc6e5fb68945c92', SIZE=2838700;
const ORIGIN='https://gamemo97882.vercel.app';
const json=(v:unknown,status=200)=>new Response(JSON.stringify(v),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
Deno.serve(async(req)=>{
 const url=Deno.env.get('SUPABASE_URL'),key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 if(!url||!key)return json({error:'Storage chưa cấu hình'},503);
 const endpoint=url+'/storage/v1', publicUrl=endpoint+'/object/public/'+BUCKET+'/'+FILE;
 const headers={'Authorization':'Bearer '+key,apikey:key};
 const action=new URL(req.url).pathname.split('/').at(-1);
 try{
  if(action==='status'&&req.method==='GET'){
   const response=await fetch(publicUrl,{method:'HEAD'});
   return json({available:response.ok,size:SIZE,sha256:HASH});
  }
  if(action!=='publish'||req.method!=='POST')return json({error:'Yêu cầu không hợp lệ'},405);
  if(req.headers.get('origin')!==ORIGIN||req.headers.get('sec-fetch-site')==='cross-site')return json({error:'Chỉ hỗ trợ trên website game chính thức'},403);
  if((await fetch(publicUrl,{method:'HEAD'})).ok)return json({available:true,already:true});
  if(req.headers.get('content-type')?.split(';')[0]!=='application/octet-stream'||Number(req.headers.get('content-length')||SIZE)!==SIZE)return json({error:'Chỉ nhận đúng tệp AB160 Premium 2,84 MB'},400);
  const reader=req.body?.getReader();if(!reader)return json({error:'Tệp trống'},400);
  const data=new Uint8Array(SIZE);let used=0;
  for(;;){const {value,done}=await reader.read();if(done)break;if(used+value.length>SIZE){await reader.cancel();return json({error:'Tệp sai kích thước'},413);}data.set(value,used);used+=value.length;}
  if(used!==SIZE)return json({error:'Tệp chưa đầy đủ'},400);
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),n=>n.toString(16).padStart(2,'0')).join('');
  if(digest!==HASH)return json({error:'Chỉ mô hình AB160 V18 Premium đã kiểm định được đăng công khai'},400);
  const bucket=await fetch(endpoint+'/bucket/'+BUCKET,{headers});
  if(!bucket.ok){
   if(bucket.status!==404&&bucket.status!==400)return json({error:'Chưa truy cập được kho tài nguyên'},503);
   const created=await fetch(endpoint+'/bucket',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({id:BUCKET,name:BUCKET,public:true,file_size_limit:SIZE,allowed_mime_types:['model/gltf-binary','application/octet-stream']})});
   if(!created.ok&&!(await fetch(endpoint+'/bucket/'+BUCKET,{headers})).ok)return json({error:'Chưa tạo được kho tài nguyên'},503);
  }
  const uploaded=await fetch(endpoint+'/object/'+BUCKET+'/'+FILE,{method:'POST',headers:{...headers,'Content-Type':'model/gltf-binary','Cache-Control':'max-age=31536000','x-upsert':'false'},body:data});
  if(!uploaded.ok&&!(await fetch(publicUrl,{method:'HEAD'})).ok)return json({error:'Tải mô hình chưa thành công'},503);
  const verify=await fetch(publicUrl,{method:'HEAD'});if(!verify.ok)return json({error:'Tệp chưa đọc được từ kho chung'},503);
  return json({available:true,sha256:HASH,size:SIZE});
 }catch{return json({error:'Không kết nối được kho tài nguyên'},503);}
});
