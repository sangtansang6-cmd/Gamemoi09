import {VEHICLE_COUNT,PAINT_COUNT} from './vehicle-limits.js';
import {normalizeAccessories,normalizeAccessoryExtras} from './dealership.js';
// Fictional work stations and vehicle condition (game only).
export const WORKSHOP=Object.freeze({id:'workshop',label:'Gara Đông Thành',center:1240,w:14,d:12,spawn:[0,4.2],exit:[0,5],stations:Object.freeze({reception:[0,2.3],inspection:[0,-.7],service:[0,-3.8]})});
export const RETAIL_STATIONS=Object.freeze({stock:[0,1.8],shelf:[0,-.8],register:[0,-3.8]});
const fixtures=[{x:-4,z:-1,w:3.4,d:6.2},{x:4,z:-1,w:3.4,d:6.2},{x:-4,z:4,w:3.2,d:1.4},{x:4,z:4,w:3.2,d:1.4}];
export function workStation(room,station){const p=(room==='workshop'?WORKSHOP.stations:room==='supermarket'?RETAIL_STATIONS:{})[station];return p?[p[0]+(room==='workshop'?WORKSHOP.center:1150),p[1]]:null;}
export function workshopAllowed(x,z,r=0){x-=WORKSHOP.center;return Math.abs(x)<WORKSHOP.w/2-.18-r&&Math.abs(z)<WORKSHOP.d/2-.18-r&&!fixtures.some(f=>Math.abs(x-f.x)<f.w/2+r&&Math.abs(z-f.z)<f.d/2+r);}
export function normalizeWorkshop(raw){const condition={};for(let i=0;i<VEHICLE_COUNT;i++){const n=raw?.condition?.[i];if(Number.isInteger(n)&&n>=0&&n<100)condition[i]=n;}const styles={};for(let i=0;i<VEHICLE_COUNT;i++){const v=raw?.styles?.[i];if(v&&CUSTOM_PACKAGES.some(p=>p.id===v.id)&&Number.isInteger(v.paint)&&v.paint>=0&&v.paint<PAINT_COUNT)styles[i]={id:v.id,paint:v.paint};}const accessories=normalizeAccessories(raw?.accessories),extraUnlocks=normalizeAccessoryExtras(raw?.extraUnlocks),selected=normalizeAccessoryExtras(raw?.extras),extras={};for(const [index,items] of Object.entries(selected)){const valid=Object.fromEntries(Object.keys(items).filter(id=>extraUnlocks[index]?.[id]).map(id=>[id,true]));if(Object.keys(valid).length)extras[index]=valid;}const ab160Look=normalizeAB160Look(raw?.ab160Look);return {condition,...(Object.keys(ab160Look).length?{ab160Look}:{}),...(Object.keys(styles).length?{styles}:{}),...(Object.keys(accessories).length?{accessories}:{}),...(Object.keys(extraUnlocks).length?{extraUnlocks}:{}),...(Object.keys(extras).length?{extras}:{})};}
// V15: cosmetic preferences for imported AB160 only, saved independently.
export const AB160_LOOKS=Object.freeze({
 rim:Object.freeze([{id:'silver',label:'Bạc nguyên bản',color:0xbfc8d0,cost:0},{id:'gold',label:'Vàng champagne',color:0xc9a76d,cost:80},{id:'black',label:'Đen graphite',color:0x30343b,cost:70}].map(Object.freeze)),
 shock:Object.freeze([{id:'gold',label:'Vàng nguyên bản',color:0xe8a42e,cost:0},{id:'silver',label:'Bạc',color:0xc5c9ce,cost:65},{id:'red',label:'Đỏ Candy',color:0xc72d46,cost:65}].map(Object.freeze)),
 seat:Object.freeze([{id:'stock',label:'Da đen nguyên bản',cost:0},{id:'graphite',label:'Da graphite',color:0xa9b9c9,cost:55},{id:'brown',label:'Da nâu',color:0xd4a272,cost:65}].map(Object.freeze)),
 led:Object.freeze([{id:'stock',label:'LED xanh trắng nguyên bản',cost:0},{id:'white',label:'LED trắng',cost:35},{id:'rgb',label:'LED RGB trưng bày',cost:80}].map(Object.freeze))
});
export function normalizeAB160Look(raw){
 const out={};for(const key of Object.keys(AB160_LOOKS)){if(AB160_LOOKS[key].some(o=>o.id===raw?.[key]))out[key]=raw[key];}return out;
}
export function ab160Look(profile){return normalizeAB160Look(profile?.life?.workshop?.ab160Look);}
export function buyAB160Look(profile,index,kind,key,id){
 const options=Object.hasOwn(AB160_LOOKS,key)?AB160_LOOKS[key]:null,option=options?.find(o=>o.id===id);
 if(kind!=='ab'||index!==3||!profile?.owned?.includes(index)||!option||!profile?.life?.workshop)return {ok:false,message:'Lựa chọn không tương thích.'};
 const look=ab160Look(profile),current=look[key]??options[0].id;
 if(current===id)return {ok:false,message:'Đang sử dụng lựa chọn này.'};
 if(!Number.isSafeInteger(profile.cash)||profile.cash<option.cost)return {ok:false,message:'Ví không đủ tiền.'};
 profile.cash-=option.cost;profile.life.workshop.ab160Look={...look,[key]:id};
 return {ok:true,cost:option.cost,message:'Đã cập nhật '+option.label+' · '+option.cost+' ₫'};
}
// CPU recolor: preserve neutral highlights, dark plastic, chrome and blue lamps.
export function recolorAB160Pixels(data,color){
 const rgb=[(color>>16)&255,(color>>8)&255,color&255],peak=Math.max(1,...rgb);
 const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
 for(let i=0;i<data.length;i+=4){
  const r=data[i],g=data[i+1],b=data[i+2],chroma=r-Math.max(g,b);
  const mix=clamp((chroma-12)/35,0,1)*clamp((r-32)/45,0,1);
  if(!mix)continue;
  const lum=clamp(r/190,.05,1.5),highlight=clamp((r-205)/50,0,1)*.4;
  for(let c=0;c<3;c++){const value=rgb[c]*lum*(.65+.35*peak/255)+highlight*(255-rgb[c]);data[i+c]=Math.round(clamp(data[i+c]*(1-mix)+value*mix,0,255));}
 }
 return data;
}
const abPaintCache=new WeakMap();
export function disposeImportedABLook(root){const state=abPaintCache.get(root);if(state){for(const m of state.paint)if(m.map===state.variant){m.map=state.baseMap;m.needsUpdate=true;}state.variant?.dispose();abPaintCache.delete(root);}}
export function supportsAB160Look(root){return Boolean(root?.userData?.imported&&root.userData.kind==='ab'&&root.getObjectByName('AB160_Body_Static')&&root.getObjectByName('AB160_Front_Rim_Polished')&&root.getObjectByName('AB160_Shock_L_Coil'));}
export function supportsAB160Seat(root){let found=false;root?.traverse(o=>{if(o.isMesh&&(Array.isArray(o.material)?o.material:[o.material]).some(m=>m?.name==='V18_Seat_Leather'))found=true;});return found;}
export function applyImportedABLook(T,root,look,color,stockPaint=false){
 if(!supportsAB160Look(root))return false;
 let state=abPaintCache.get(root);
 if(!state){const materials=new Set();root.traverse(o=>{if(o.isMesh)for(const m of(Array.isArray(o.material)?o.material:[o.material]))if(m)materials.add(m);});
  const paint=[...materials].filter(m=>m.name==='Paint'&&m.map);const originals=new Map([...materials].map(m=>[m,m.color?.clone()]));
  state={materials,paint,originals,baseMap:paint[0]?.map,variant:null,key:null};abPaintCache.set(root,state);
 }
 // The original color texture already includes candy paint, seat and decals; never multiply it by a body color.
 for(const m of state.paint)m.color.setHex(0xffffff);
 const key=stockPaint?'stock':color;
 if(state.key!==key){
  let map=state.baseMap,variant=null;
  if(!stockPaint&&map?.image){
   try{const image=map.image,canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;const ctx=canvas.getContext('2d',{willReadFrequently:true});
    if(!ctx)throw Error('Canvas unavailable');ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);recolorAB160Pixels(pixels.data,color);ctx.putImageData(pixels,0,0);
    variant=new T.CanvasTexture(canvas);for(const field of ['flipY','colorSpace','wrapS','wrapT','magFilter','minFilter','anisotropy','generateMipmaps','mapping','channel'])variant[field]=map[field];variant.offset.copy(map.offset);variant.repeat.copy(map.repeat);variant.center.copy(map.center);variant.rotation=map.rotation;variant.needsUpdate=true;
   }catch{variant?.dispose();variant=null;}
  }
  for(const m of state.paint){m.map=variant||state.baseMap;m.needsUpdate=true;}
  state.variant?.dispose();state.variant=variant;state.key=key;
 }
 for(const m of state.materials){
  const original=state.originals.get(m);if(!original)continue;
  if(/^V5_Polished_Alloy$/.test(m.name)){const option=AB160_LOOKS.rim.find(o=>o.id===look.rim);if(option&&option.id!=='silver')m.color.setHex(option.color);else m.color.copy(original);}
  if(m.name==='V18_Seat_Leather'){const option=AB160_LOOKS.seat.find(o=>o.id===look.seat);if(option?.color)m.color.copy(original).multiply(new T.Color(option.color));else m.color.copy(original);}
  if(/^V6_(Anodized_Gold|Gold_Spring)$/.test(m.name)){const option=AB160_LOOKS.shock.find(o=>o.id===look.shock);if(option&&option.id!=='gold')m.color.setHex(option.color);else m.color.copy(original);}
 }
 return true;
}
export function importedABLampColor(name,look,time,braking){
 if(name==='Taillamp_Brake')return 0xff183b;
 if(name.startsWith('Headlamp_'))return look?.led==='white'?0xe5f5ff:name.includes('Projector')?0x287dff:0xbcefff;
 if(braking)return 0xff183b;
 if(look?.led==='rgb'){const colors=[0xff526d,0xffc56c,0x69efb3,0x54dfff,0x647dff,0xd28cff];return colors[Math.floor(Math.max(0,Number.isFinite(time)?time:0)/1000)%colors.length];}
 return look?.led==='white'?0xe5f5ff:0x86d6ff;
}

export function carCondition(life,index){return life.workshop.condition[index]??100;}
export function damageVehicle(life,index,amount){if(!Number.isInteger(index)||index<0||index>=VEHICLE_COUNT||!Number.isFinite(amount)||amount<=0)return;life.workshop.condition[index]=Math.max(0,carCondition(life,index)-Math.ceil(amount));}
export function repairQuote(profile,index){if(!Number.isInteger(index)||!profile.owned.includes(index))return null;const condition=carCondition(profile.life,index);return {condition,cost:(100-condition)*3};}
export function repairVehicle(profile,index){const q=repairQuote(profile,index);if(!q||!q.cost)return {ok:false,message:'Xe không cần sửa hoặc chưa sở hữu.'};if(!Number.isFinite(profile.cash)||profile.cash<q.cost)return {ok:false,message:'Ví không đủ tiền.'};profile.cash-=q.cost;delete profile.life.workshop.condition[index];return {ok:true,message:'Đã phục hồi tình trạng xe · '+q.cost+' ₫',cost:q.cost};}
export function buildWorkshop(T,scene,part,bake){const g=new T.Group();g.name='Workshop_DongThanh';g.position.x=WORKSHOP.center;g.visible=false;scene.add(g);const p=(c,x,y,z,w,h,d)=>part(g,c,x,y,z,w,h,d);p(0x666b6c,0,-.1,0,14,.2,12);for(let x=-6;x<=6;x+=2)p(0x878b89,x,.006,0,.035,.01,12);for(const s of [-1,1])p(0xb9c2c2,s*6.91,1.9,0,.18,3.8,12);for(const s of [-1,1])p(0xaab7ba,0,1.9,s*5.91,14,3.8,.18);p(0x37484e,0,1.2,5.78,1.9,2.4,.12);
 for(const x of [-4,4]){p(0x333d43,x,.09,-1,3.4,.18,6.2);for(const s of [-1,1]){p(0xd8af42,x+s*1.6,1.65,-1,.16,3.3,.32);p(0x9cbdc0,x+s*1.4,.19,-1,.18,.04,5.7);}p(0x4f606c,x,.62,-1,1.9,.75,4.2);p(x<0?0x967057:0x587a8b,x,1.22,-1,1.72,.6,2.4);for(const dx of [-1,1])for(const dz of [-1.35,1.35]){const m=new T.Mesh(new T.CylinderGeometry(.38,.38,.25,20),new T.MeshStandardMaterial({color:0x25292c,roughness:.8}));m.rotation.z=Math.PI/2;m.position.set(x+dx,.45,-1+dz);g.add(m);}p(0x34434a,x,.55,4,3.2,1.1,1.4);p(0xc8bbaa,x,1.12,4,3.2,.12,1.4);for(let i=0;i<4;i++)p(0xb96549,x-1+i*.55,1.37,4,.4,.34,.55);}
 for(const [i,[x,z]] of Object.values(WORKSHOP.stations).entries()){p([0x88ba99,0x5c9cd2,0xe4b94f][i],x,.018,z,1.7,.026,1.15);for(const s of [-1,1])p(0xe1d9bf,x+s*.8,.04,z,.055,.018,1.15);}
 for(let i=0;i<5;i++)p([0x8e173d,0xf3f4f4,0x287e83,0x5b527f,0xd09f50][i],-5.9+i*.65,2.45,-5.76,.54,.62,.09);for(const x of [-4,0,4])p(0xf7f5de,x,3.65,0,.6,.1,7);bake(g,[...g.children]);const light=new T.PointLight(0xfff2da,28,18,2);light.position.set(0,3.3,0);g.add(light);g.add(new T.HemisphereLight(0xe1f3ff,0x989595,1.4));return g;}

// Cosmetic packages are fictional, only change the game model.
export const CUSTOM_PACKAGES=Object.freeze([{id:'candy',label:'Candy đỏ · bóng sâu',paint:6,cost:120,roughness:.21,metalness:.38,clearcoat:1},{id:'pearl',label:'Trắng ngọc · ánh satin',paint:7,cost:100,roughness:.34,metalness:.24,clearcoat:.65},{id:'jade',label:'Xanh ngọc · ánh kim',paint:8,cost:130,roughness:.25,metalness:.48,clearcoat:.95},{id:'midnight',label:'Tím đêm · satin',paint:4,cost:110,roughness:.48,metalness:.18,clearcoat:.35},{id:'gold',label:'Vàng hoàng hôn · metallic',paint:2,cost:140,roughness:.27,metalness:.55,clearcoat:.9}].map(Object.freeze));
export function customStyle(profile,index){return profile.life.workshop.styles?.[index]??null;}
export function buyCustomStyle(profile,index,id){const p=CUSTOM_PACKAGES.find(x=>x.id===id);if(!p||!Number.isInteger(index)||index<0||index>=VEHICLE_COUNT||!profile.owned.includes(index))return {ok:false,message:'Xe hoặc gói không hợp lệ.'};const old=customStyle(profile,index);if(old?.id===id&&old.paint===p.paint)return {ok:false,message:'Xe đã có gói này.'};if(!Number.isFinite(profile.cash)||profile.cash<p.cost)return {ok:false,message:'Ví không đủ tiền.'};profile.cash-=p.cost;(profile.life.workshop.styles??={})[index]={id,paint:p.paint};return {ok:true,message:'Đã hoàn thiện ngoại hình · '+p.cost+' ₫'};}
export function applyCustomFinish(m,style){if(!m||!('roughness' in m))return;const p=CUSTOM_PACKAGES.find(x=>x.id===style?.id);if(!p)return;if(/^(Rim|Alloy)(?:\.\d+)?$/.test(m.name)){m.color.setHex(({candy:0xe0e4eb,pearl:0xabb8bd,jade:0xc5a16c,midnight:0x484d54,gold:0xc4aa6e})[p.id]);return;}if(!/^Paint(?:Dark)?(?:\.\d+)?$/.test(m.name))return;m.roughness=p.roughness;m.metalness=p.metalness;if('clearcoat' in m){m.clearcoat=p.clearcoat;m.clearcoatRoughness=Math.max(.12,p.roughness*.6);}}
