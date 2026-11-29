// Local, opt-in assets. Separate from the game's saved progress.
export const SLOTS=['vehicle-comet-hatch','vehicle-vinh-xanh-suv','vehicle-hoang-hon-sport','character-mui-gio-citizen','bike-ab','bike-wave','bike-vision','gallery-katana'];
export const MAX_BYTES=12*1024*1024;
export function inspectGLB(buffer){
 const v=new DataView(buffer);if(v.byteLength<20||v.byteLength>MAX_BYTES||v.getUint32(0,true)!==0x46546c67||v.getUint32(4,true)!==2||v.getUint32(8,true)!==v.byteLength)throw Error('GLB 2.0 không hợp lệ hoặc vượt 12 MB');
 const n=v.getUint32(12,true);if(n>v.byteLength-20||n%4||v.getUint32(16,true)!==0x4e4f534a)throw Error('Thiếu dữ liệu JSON GLB');
 const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,n)));if(doc.asset?.version!=='2.0'||!doc.meshes?.length)throw Error('Không có mô hình mesh GLB 2.0');
 let bin=0;for(let off=20+n;off<v.byteLength;){if(off+8>v.byteLength)throw Error('Chunk GLB bị cắt');const len=v.getUint32(off,true),kind=v.getUint32(off+4,true);if(len%4||off+8+len>v.byteLength)throw Error('Chunk GLB sai kích thước');if(kind===0x004e4942){if(bin)throw Error('Nhiều BIN chunk');bin=len;}off+=8+len;}
 if([...(doc.buffers||[]),...(doc.images||[])].some(x=>x.uri&&!x.uri.startsWith('data:')))throw Error('GLB phải chứa tài nguyên bên trong, không gọi URL ngoài');
 if((doc.extensionsRequired||[]).some(x=>['KHR_draco_mesh_compression','EXT_meshopt_compression','KHR_texture_basisu'].includes(x)))throw Error('Bản game chưa có decoder Draco/Meshopt/KTX2');
 const uint=x=>Number.isSafeInteger(x)&&x>=0;
 for(const [i,b] of (doc.buffers||[]).entries()){if(!uint(b.byteLength)||(!b.uri&&(i!==0||b.byteLength>bin)))throw Error('Buffer GLB không hợp lệ');}
 for(const bv of doc.bufferViews||[]){const b=doc.buffers?.[bv.buffer];if(!b||!uint(bv.byteOffset??0)||!uint(bv.byteLength)||(bv.byteOffset??0)+bv.byteLength>b.byteLength)throw Error('BufferView vượt giới hạn');}
 for(const a of doc.accessors||[]){if(!uint(a.count)||a.count>2000000||(a.bufferView!==undefined&&!doc.bufferViews?.[a.bufferView]))throw Error('Accessor không hợp lệ');}
 const nodes=doc.nodes||[],seen=new Set(),visiting=new Set(),parent=new Map();
 if(nodes.length>10000)throw Error('Quá nhiều node');
 for(const [i,node] of nodes.entries())for(const child of node.children||[]){if(!uint(child)||!nodes[child]||parent.has(child))throw Error('Cấu trúc node không hợp lệ');parent.set(child,i);}
 function visit(i){if(visiting.has(i))throw Error('Node tạo vòng lặp');if(seen.has(i))return;visiting.add(i);for(const c of nodes[i].children||[])visit(c);visiting.delete(i);seen.add(i);}
 for(let i=0;i<nodes.length;i++)visit(i);
 let triangles=0;for(const node of nodes){if(node.mesh===undefined)continue;const mesh=doc.meshes[node.mesh];if(!mesh)throw Error('Node tham chiếu mesh không tồn tại');for(const p of mesh.primitives||[]){const count=doc.accessors?.[p.indices??p.attributes?.POSITION]?.count;if(!uint(count)||!doc.accessors?.[p.attributes?.POSITION])throw Error('Mesh thiếu accessor');const mode=p.mode??4;if(mode===4)triangles+=count/3;else if(mode===5||mode===6)triangles+=Math.max(0,count-2);}}
 if(!triangles)throw Error('Không có bề mặt tam giác');
 return {doc,triangles:Math.ceil(triangles),nodes:(doc.nodes||[]).map(x=>x.name||''),materials:(doc.materials||[]).map(x=>x.name||''),clips:(doc.animations||[]).map(x=>x.name||''),skins:doc.skins?.length||0};
}
// Resolve common humanoid naming conventions without renaming nodes or breaking animation tracks.
const humanoidAliases={Spine:['Spine'],Head:['Head'],LowerArm_R:['LowerArm_R','RightForeArm','RightLowerArm'],Thigh_L:['Thigh_L','UpperLeg_L','LeftUpLeg','LeftUpperLeg'],Thigh_R:['Thigh_R','UpperLeg_R','RightUpLeg','RightUpperLeg'],Shin_L:['Shin_L','LowerLeg_L','LeftLeg','LeftLowerLeg'],Shin_R:['Shin_R','LowerLeg_R','RightLeg','RightLowerLeg'],UpperArm_L:['UpperArm_L','LeftArm','LeftUpperArm'],UpperArm_R:['UpperArm_R','RightArm','RightUpperArm'],LowerArm_L:['LowerArm_L','LeftForeArm','LeftLowerArm']};
const normName=name=>String(name||'').toLowerCase().replace(/^.*[:|]/,'').replace(/^mixamorig\d*/,'').replace(/[^a-z0-9]/g,'');
export function humanoidBoneNames(names){const map={};for(const [key,aliases] of Object.entries(humanoidAliases)){const normalized=aliases.map(normName);const candidates=names.filter(n=>normalized.includes(normName(n)));if(candidates.length===1)map[key]=candidates[0];else if(candidates.includes(key)&&candidates.filter(n=>n===key).length===1)map[key]=key;}return map;}
export function humanoidClipNames(names){const map={};for(const action of ['Idle','Walk','Run','Sit','Enter','Photo','Lantern','Shop','Jump']){const key=action.toLowerCase();const aliases={idle:['idle','standingidle','idle1'],walk:['walk','walking','walkforward'],run:['run','running','jog','jogging','runforward'],sit:['sit','sitting','driving','drive'],enter:['enter','entervehicle'],photo:['photo'],lantern:['lantern'],shop:['shop'],jump:['jump','jumping']}[key];const exact=names.find(n=>n===action);if(exact){map[action]=exact;continue;}const matches=names.filter(n=>aliases.includes(normName(n)));if(matches.length===1)map[action]=matches[0];}return map;}
export function compatibility(info,slot){
 const errors=[];if(!SLOTS.includes(slot))return ['Vị trí không hợp lệ'];if(info.triangles>180000)errors.push('Quá 180.000 tam giác; cần giảm mesh để thử trên iPhone');
 if(slot==='gallery-katana'){if(info.triangles>30000)errors.push('Bộ trưng bày cần dưới 30.000 tam giác');if(info.skins||info.clips.length)errors.push('Chỉ dùng mô hình trưng bày tĩnh');}
 else if(slot.startsWith('bike-')){for(const n of ['Wheel_Front','Wheel_Rear','SteeringAssembly','Grip_-1','Grip_1'])if(info.nodes.filter(x=>x===n).length!==1)errors.push('Cần đúng một node '+n);if(info.triangles>60000)errors.push('Xe máy cần dưới 60.000 tam giác');if(!info.materials.some(n=>/^Paint(?:\.\d+)?$/.test(n)))errors.push('Thiếu vật liệu Paint');if(info.skins)errors.push('Xe máy không dùng skin');}
 else if(slot.startsWith('vehicle')){for(const n of ['Door_L','Door_R'])if(!info.nodes.includes(n))errors.push('Thiếu '+n);if(info.nodes.filter(n=>n.startsWith('Wheel_')).length!==4)errors.push('Cần đúng 4 node Wheel_*');if(!info.materials.some(n=>/^Paint(?:\.\d+)?$/.test(n)))errors.push('Thiếu vật liệu Paint');}
 else {const joints=info.doc?.skins?.flatMap(s=>(s.joints||[]).map(i=>info.doc.nodes?.[i]?.name||''));const bones=humanoidBoneNames(joints?.length?[...new Set(joints)]:info.nodes);const clips=humanoidClipNames(info.clips);for(const n of Object.keys(humanoidAliases))if(!bones[n])errors.push('Thiếu xương '+n);for(const n of ['Idle','Walk','Run'])if(!clips[n])errors.push('Thiếu animation '+n);if(!info.skins)errors.push('Thiếu rig/skin');}
 return errors;
}
function db(){return new Promise((resolve,reject)=>{if(!globalThis.indexedDB)return reject(Error('Không có IndexedDB'));const r=indexedDB.open('tq-city-custom-models',1);r.onupgradeneeded=()=>r.result.createObjectStore('models');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Cơ sở dữ liệu mô hình đang bị khóa'));});}
async function transaction(mode,fn){const d=await db();return new Promise((resolve,reject)=>{const tx=d.transaction('models',mode);const req=fn(tx.objectStore('models'));tx.oncomplete=()=>{d.close();resolve(req.result);};tx.onerror=tx.onabort=()=>{d.close();reject(tx.error||req.error);};});}
export async function readCustomModel(id){try{return await transaction('readonly',s=>s.get(id));}catch{return null;}}
export function saveCustomModel(id,buffer,meta){const errors=compatibility(inspectGLB(buffer),id);if(errors.length)throw Error(errors.join('; '));return transaction('readwrite',s=>s.put({buffer,meta},id));}
export function removeCustomModel(id){return transaction('readwrite',s=>s.delete(id));}
