// Personal, fictional game save. No public leaderboard or trusted online economy.
import {SAVE_KEY,serializeSave} from './save.js';
import {parseImport,persistSave,recoverSave} from './save-center-core.js';
export const URL_BASE='https://frbgtlonocghkkvgueko.supabase.co';
const PUBLIC_KEY='sb_publishable_4RHxNz_g7nEn_jcAV36nkw_GHharuA3';
const AUTH_KEY='tq-city-auth-v193',LINK_KEY='tq-city-cloud-link-v1',TABLE='tq_city_cloud_saves';
const ORIGIN='https://gamemo97882.vercel.app';
export const storage={getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)};
export function readLink(){try{return JSON.parse(storage.getItem(LINK_KEY)||'null');}catch{return null;}}
export function clearLink(){localStorage.removeItem(LINK_KEY);}
export function shouldRestore(link,uid,localStatus,localRaw,cloudRevision){
 if(localStatus==='new'||localStatus==='corrupt')return true;
 return !!link&&link.uid===uid&&link.baseline===localRaw&&link.revision<=cloudRevision;
}
let sdkPromise;
export async function getClient(){
 if(location.origin!==ORIGIN)throw Error('Chỉ hỗ trợ tài khoản tại website chính thức.');
 if(!sdkPromise)sdkPromise=import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.2/+esm').then(s=>s.createClient(URL_BASE,PUBLIC_KEY,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true,autoRefreshToken:true,storageKey:AUTH_KEY}})).catch(e=>{sdkPromise=null;throw e;});
 return sdkPromise;
}
export async function googleEnabled(){try{const r=await fetch(URL_BASE+'/auth/v1/settings',{headers:{apikey:PUBLIC_KEY},cache:'no-store'});if(r.ok){const j=await r.json();return j.external?.google;}}catch{}return undefined;}
export async function getUser(client){const {data,error}=await client.auth.getUser();if(error)throw error;return data.user;}
export async function readCloud(client,uid){const {data,error}=await client.from(TABLE).select('save_data,revision,updated_at').eq('user_id',uid).maybeSingle();if(error)throw error;return data;}
export function bindLocal(uid,revision,raw){storage.setItem(LINK_KEY,JSON.stringify({uid,revision,baseline:raw}));}
export function restoreCloud(row,uid,cars,outfits){
 const candidate=parseImport(JSON.stringify(row.save_data),cars,outfits);
 const result=persistSave(storage,candidate.profile,cars,outfits);if(!result.ok)throw Error(result.message);
 bindLocal(uid,row.revision,storage.getItem(SAVE_KEY));return candidate.profile;
}
export async function uploadCloud(client,uid,raw,revision,cars,outfits){
 const candidate=parseImport(raw,cars,outfits),save_data=JSON.parse(serializeSave(candidate.profile));
 if(!Number.isSafeInteger(revision)||revision<0)throw Error('Revision không hợp lệ');
 const updated_at=new Date().toISOString();
 const q=revision===0?client.from(TABLE).insert({user_id:uid,save_data,revision:1,updated_at}):client.from(TABLE).update({save_data,revision:revision+1,updated_at}).eq('user_id',uid).eq('revision',revision);
 const {data,error}=await q.select('revision').maybeSingle();if(error)throw error;if(!data)throw Error('XUNG ĐỘT: bản lưu trên máy chủ đã thay đổi. Mở Tài khoản để chọn bản lưu.');
 bindLocal(uid,data.revision,raw);return data.revision;
}
// No automatic upload until the player has explicitly linked a local profile to this account.
export async function createCloudSync(cars,outfits,onStatus){
 const initial=readLink();if(!initial?.uid){onStatus('Chưa liên kết tài khoản');return null;}
 const client=await getClient(),user=await getUser(client);
 if(!user||user.id!==initial.uid){onStatus('Hãy đăng nhập lại tài khoản để đồng bộ');return null;}
 let stopped=false,busy=false,pending=null,last=initial.baseline,revision=initial.revision,timer=null;
 const row=await readCloud(client,user.id);
 if(!row||row.revision!==revision){onStatus('Có bản lưu khác trên đám mây. Mở Tài khoản để chọn bản lưu.');return null;}
 onStatus('Đã kết nối lưu đám mây');
 async function flush(){if(stopped||busy||pending===null)return;const raw=pending;pending=null;if(raw===last)return;busy=true;try{
 const link=readLink();if(link?.uid!==user.id||link.revision!==revision){stopped=true;throw Error('Liên kết đã thay đổi. Mở Tài khoản để đồng bộ lại.');}
 revision=await uploadCloud(client,user.id,raw,revision,cars,outfits);last=raw;onStatus('Đã lưu đám mây');
 }catch(e){pending=raw;stopped=true;onStatus('Chưa đồng bộ: '+(e.message||'lỗi mạng')+'. Bản lưu máy vẫn còn.');}finally{busy=false;if(!stopped&&pending!==null)timer=setTimeout(flush,2000);}}
 return {queue(raw){if(stopped||typeof raw!=='string'||raw===last)return;pending=raw;clearTimeout(timer);timer=setTimeout(flush,1500);},flush,stop(){stopped=true;clearTimeout(timer);}};
}
