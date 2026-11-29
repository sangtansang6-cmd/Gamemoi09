import http from 'node:http';
import {randomBytes} from 'node:crypto';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,extname,sep} from 'node:path';
import {createRooms} from './online-rooms.mjs';
const root=fileURLToPath(new URL('./',import.meta.url));
const rooms=createRooms({randomCode:()=>randomBytes(4).toString('hex').toUpperCase(),randomToken:()=>randomBytes(24).toString('hex')});
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.bin':'application/octet-stream','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg','.woff2':'font/woff2','.ico':'image/x-icon'};
const send=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
const limit=new Map();
function rate(req){const key=req.socket.remoteAddress||'unknown',now=Date.now();let v=limit.get(key);if(!v||now-v.start>=10000){v={start:now,count:0};limit.set(key,v);}return ++v.count<=160;}
setInterval(()=>{rooms.sweep();const now=Date.now();for(const [key,v] of limit)if(now-v.start>60000)limit.delete(key);},15000).unref();
async function body(req){let size=0,chunks=[];for await(const c of req){size+=c.length;if(size>4096)throw Error('Request too large');chunks.push(c);}const p=JSON.parse(Buffer.concat(chunks).toString('utf8'));if(!p||typeof p!=='object'||Array.isArray(p))throw Error('Invalid request');return p;}
const server=http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://localhost');
 if(url.pathname==='/api/online/health'&&req.method==='GET')return send(res,200,{online:true,protocol:1});
 if(url.pathname.startsWith('/api/online/')){
  if(req.method!=='POST')return send(res,405,{error:'Method not allowed'});
  if(req.headers['sec-fetch-site']==='cross-site')return send(res,403,{error:'Origin not allowed'});
  if(!rate(req))return send(res,429,{error:'Thử lại sau'});
  let p;try{p=await body(req);}catch{return send(res,400,{error:'Dữ liệu không hợp lệ'});}
  const action=url.pathname.slice('/api/online/'.length);
  let result;
  if(action==='create')result=rooms.create();
  else{
   if(typeof p.room!=='string'||!(/^[0-9A-F]{8}$/).test(p.room))return send(res,400,{error:'Mã phòng không hợp lệ'});
   if(action==='join')result=rooms.join(p.room);
   else if(action==='sync'||action==='leave'){
    if(typeof p.token!=='string'||!(/^[0-9a-f]{48}$/).test(p.token))return send(res,403,{error:'Phiên không hợp lệ'});
    result=action==='sync'?rooms.sync(p.room,p.token,p.pose):rooms.leave(p.room,p.token);
   }else return send(res,404,{error:'Không tìm thấy'});
  }
  return send(res,result.error?400:200,result);
 }
 if(!['GET','HEAD'].includes(req.method))return send(res,405,{error:'Method not allowed'});
 const path=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname);
 const pieces=path.split('/').filter(Boolean);
 if(pieces.some(x=>x.startsWith('.')||x==='..'||x.includes('\\'))||!pieces.length||(['tests','scripts','node_modules'].includes(pieces[0])))return send(res,404,{error:'Not found'});
 const ext=extname(path).toLowerCase(),file=resolve(root,'.'+path);
 if(!mime[ext]||!file.startsWith(resolve(root)+sep)||!(pieces.length===1||['assets','addons'].includes(pieces[0])))return send(res,404,{error:'Not found'});
 const info=await stat(file);if(!info.isFile())return send(res,404,{error:'Not found'});
 res.writeHead(200,{'Content-Type':mime[ext],'Content-Length':info.size,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
 if(req.method==='HEAD')return res.end();
 const stream=createReadStream(file);stream.on('error',()=>res.destroy());stream.pipe(res);
 }catch{if(!res.headersSent)send(res,404,{error:'Not found'});else res.destroy();}
});
server.listen(Number(process.env.PORT)||8080,'0.0.0.0',()=>console.log('Tuyen Quang City online server listening'));
