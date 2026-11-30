import {SAVE_KEY,BACKUP_KEY,CORRUPT_KEY,SCHEMA_VERSION,migrateSave,serializeSave} from './save.js';
export const MAX_SAVE_BYTES=512*1024;
export function readStorage(storage,key){try{return storage.getItem(key);}catch{return null;}}
function classify(raw,carCount,outfitCount){
 const result=migrateSave(raw,carCount,outfitCount);if(result.status==='repaired'){try{const data=JSON.parse(raw);if(!['cash','owned','car','completed','outfits','outfit','life','settings','story'].some(k=>Object.prototype.hasOwnProperty.call(data,k)))return {profile:result.profile,status:'corrupt'};}catch{}}return result;
}
export function recoverSave(storage,carCount,outfitCount){
 const main=classify(readStorage(storage,SAVE_KEY),carCount,outfitCount);
 if(main.status==='new'||main.status==='corrupt'){
  const backup=classify(readStorage(storage,BACKUP_KEY),carCount,outfitCount);
  if(backup.status==='ok'||backup.status==='repaired')return {...backup,status:'backup'};
 }
 return main;
}
export function persistSave(storage,profile,carCount,outfitCount){
 try{const next=serializeSave(profile);const previous=storage.getItem(SAVE_KEY);if(previous===next)return {ok:true,unchanged:true};
 if(previous!==null){const kind=classify(previous,carCount,outfitCount).status==='corrupt'?CORRUPT_KEY:BACKUP_KEY;storage.setItem(kind,previous);}
 storage.setItem(SAVE_KEY,next);if(storage.getItem(SAVE_KEY)!==next)throw Error('Không đọc lại được dữ liệu vừa lưu.');return {ok:true};
 }catch{return {ok:false,message:'Không lưu được game. Kiểm tra dung lượng trình duyệt; hãy xuất bản sao trước khi thoát.'};}
}
export function readBackup(storage,carCount,outfitCount){return classify(readStorage(storage,BACKUP_KEY),carCount,outfitCount);}
export function parseImport(raw,carCount,outfitCount){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).byteLength>MAX_SAVE_BYTES)throw Error('Tệp lưu quá lớn hoặc không hợp lệ.');
 let v;try{v=JSON.parse(raw);}catch{throw Error('Tệp không phải JSON hợp lệ.');}
 if(!v||typeof v!=='object'||Array.isArray(v)||!Number.isSafeInteger(v.cash)||v.cash<0||!Array.isArray(v.owned)||!v.owned.includes(0)||!Number.isInteger(v.car)||!v.owned.includes(v.car)||!Array.isArray(v.outfits)||!v.outfits.includes(0)||!Number.isInteger(v.outfit)||!v.outfits.includes(v.outfit)||!Number.isSafeInteger(v.completed)||v.completed<0)throw Error('Tệp không có đủ dữ liệu lưu Tuyên Quang City.');
 if(v.schema!==undefined&&(!Number.isInteger(v.schema)||v.schema<1||v.schema>SCHEMA_VERSION))throw Error('Phiên bản dữ liệu chưa được hỗ trợ.');
 if(v.owned.some(i=>!Number.isInteger(i)||i<0||i>=carCount)||v.outfits.some(i=>!Number.isInteger(i)||i<0||i>=outfitCount))throw Error('Tệp chứa xe hoặc trang phục không có trong phiên bản này.');
 const result=migrateSave(raw,carCount,outfitCount);if(result.status==='corrupt'||result.status==='new')throw Error('Dữ liệu không hợp lệ.');return result;
}
