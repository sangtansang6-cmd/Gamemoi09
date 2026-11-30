// Fictional district extension, all dimensions in game metres. Shared graph and geometry.
export const HIGHWAY_START=395,HIGHWAY_LIMIT=575,HIGHWAY_RIVER=450,HIGHWAY_HALF=6;
const point=(x,z)=>Object.freeze({x,z});
export const HIGHWAY_NODES=Object.freeze([...Array.from({length:6},(_,i)=>point(420+i*30,0)),...[-30,30].flatMap(z=>[480,510,540,570].map(x=>point(x,z)))]);
export const HIGHWAY_EDGES=Object.freeze([
 ...[390,420,450,480,510,540].map(x=>[point(x,0),point(x+30,0)]),
 ...[-30,30].flatMap(z=>[480,510,540].map(x=>[point(x,z),point(x+30,z)])),
 ...[480,570].flatMap(x=>[-30,0].map(z=>[point(x,z),point(x,z+30)]))
]);
export const HIGHWAY_PLACES=Object.freeze([
 {id:'highwaybridge',label:'Cầu Đại Ngàn',short:'CẦU ĐẠI NGÀN',x:465,z:2.4,color:0x83afbb,description:'Cầu qua dòng sông phía đông, nối vùng đồi với đường liên huyện.'},
 {id:'highwayrest',label:'Trạm dừng chân Đại Ngàn',short:'TRẠM DỪNG CHÂN',x:485,z:-35.5,color:0xd6b27d,description:'Sân nghỉ, mái che và bãi đỗ xe bên đường liên huyện.'},
 {id:'highwaytunnel',label:'Hầm đèo Bình An',short:'HẦM BÌNH AN',x:553,z:0,color:0x9ea9a2,description:'Đoạn hầm ngắn qua sườn đồi với đèn trần.'},
 {id:'highwayview',label:'Đỉnh đèo Đại Ngàn',short:'ĐÈO ĐẠI NGÀN',x:570,z:30,color:0x80b69b,description:'Điểm ngắm cảnh trên cung đường đồi phía đông.'}
].map(Object.freeze));
export function highwayWaterClear(x,z,r=0){return Math.abs(x-HIGHWAY_RIVER)>=HIGHWAY_HALF+r||Math.abs(z)<=4.3-r;}
export function highwayDistrict(x,z){return x<=HIGHWAY_START?null:x<444?'Đường liên huyện Bình An':x<=456?'Cầu Đại Ngàn':x<510?'Trạm Đại Ngàn':'Đèo Đại Ngàn';}
export function tunnelCameraHeight(x,z,y,ground){return x>=530&&x<=550&&Math.abs(z)<4.7?Math.min(y,ground+4.25):y;}
export const HIGHWAY_WATER=Object.freeze({id:'dai-ngan',x:450,z:0,y:-.115,w:12,d:190,kind:1,flow:.56,segments:[12,80]});
// All slabs use the same interpolated terrain as the vehicle and walking controller.
export function buildHighway({part,night,chunk,solid,tree,sphere,surface,keyFor,sign}){
 const at=(x,z)=>chunk(keyFor(x,z)),slab=surface||part;
 const land=(a,b,c,d,tint)=>{if(b>a&&d>c)slab(tint,(a+b)/2,-.22,(c+d)/2,b-a,.4,d-c);};
 for(let ix=13;ix<=19;ix++)for(let iz=-4;iz<=3;iz++){
  const a=Math.max(HIGHWAY_START,ix*30),b=Math.min(HIGHWAY_LIMIT,(ix+1)*30),c=Math.max(-95,iz*30),d=Math.min(95,(iz+1)*30);if(b<=a||d<=c)continue;
  at((a+b)/2,(c+d)/2);const color=(ix+iz)%2?0x718c55:0x78965b;
  land(a,Math.min(b,444),c,d,color);land(Math.max(a,456),b,c,d,color);
 }
 for(const [a,b] of HIGHWAY_EDGES){const h=a.z===b.z,len=Math.hypot(b.x-a.x,b.z-a.z),x=(a.x+b.x)/2,z=(a.z+b.z)/2;at(x,z);
  // Road segments terminate at the junction centre; square junctions close outside corners.
  slab(0x9a9c86,x,-.008,z,h?len:10,.04,h?10:len);
  slab(0x424b4a,x,.024,z,h?len:8.8,.042,h?8.8:len);
  for(let t=6;t<len-5;t+=4){const q=h?a.x+t:a.x,r=h?a.z:a.z+t;slab(0xe3cd8a,q,.052,r,h?1.65:.12,.014,h?.12:1.65);}
  for(const s of [-1,1]){const q=h?x:x+s*4.05,r=h?z+s*4.05:z;slab(0xd5d8ce,q,.052,r,h?len-8:.11,.012,h?.11:len-8);}
 }
 for(const p of HIGHWAY_NODES){at(p.x,p.z);slab(0x424b4a,p.x,.026,p.z,8.8,.042,8.8);}
 // At-grade bridge deck, banks at the same height; guardrails leave 8.6 m clear.
 at(450,0);part(0x9ba5a2,450,-.15,0,15,.25,10.1);part(0x424b4a,450,.034,0,15,.018,8.8);
 for(const s of [-1,1]){part(0xbfc8c5,450,.86,s*4.8,15,.19,.17);part(0x748681,450,.27,s*4.8,15,.32,.3);solid([450,s*4.8,7.5,.16]);for(let x=443;x<=457;x+=2){part(0x536a68,x,.52,s*4.8,.19,1,.19);}}
 for(const x of [446,454])for(const s of [-1,1])part(0x667a7c,x,-.65,s*3.8,1.4,1.1,1.2);
 // Rest stop: flat plateau, unobstructed approach from x480, parking along z=-23.
 at(492,-40);slab(0xbcb8a8,493,.04,-40,16,.12,10);
 at(492,-23);slab(0xbcb8a8,491,.04,-23,16,.12,5.3);
 at(492,-40);
 part(0xd5c5a4,493,1.55,-40,8,3,5.5);solid([493,-40,4,2.75]);part(0x405b60,493,3.16,-40,8.6,.3,6.1);
 part(0x416978,493,1.45,-37.20,4.5,1.8,.10);night(0xffd79b,493,1.45,-37.13,3.9,1.45,.035);
 part(0xa4b6b2,493,2.85,-35.4,8,.18,3.6);for(const x of [489.2,496.8]){part(0x596e6a,x,1.42,-34.7,.18,2.85,.18);solid([x,-34.7,.14,.14]);}
 for(let i=0;i<3;i++){const x=487+i*4;slab(0x53605d,x,.075,-23,3.8,.045,5.3);for(const s of [-1,1])slab(0xe4ddc4,x+s*1.85,.11,-23,.09,.01,5.3);}
 // Short covered roadway on a flat high plateau. Collision walls are outside the lane.
 at(540,0);for(const s of [-1,1]){part(0x8b9896,540,2.35,s*5.05,20,4.7,.65);solid([540,s*5.05,10,.325]);}
 part(0x7c8987,540,4.9,0,20,.5,10.75);for(const x of [531,535,539,543,547,549]){night(0xffe4b0,x,4.63,0,.9,.07,2.5);}
 for(const x of [530,550]){part(0xb3b8a8,x,4.95,0,1.2,.6,11.4);for(const s of [-1,1])part(0xb3b8a8,x,2.35,s*5.1,1.2,4.7,.85);}
 // Small overlook and roadside landscape, clear of every road corridor.
 at(565,38);slab(0xc5b99b,563, .06,40,9,.12,9);part(0x80684d,563,.65,43.5,3,.22,.6);solid([563,43.5,1.5,.3]);
 for(const [x,z] of [[406,-45],[406,45],[428,-68],[428,65],[466,-65],[466,65],[500,-56],[500,56],[522,-57],[522,57],[552,-65],[552,65],[565,-48],[565,54]]){at(x,z);tree(x,z);solid([x,z,.3,.3]);}
 for(const [x,z,w,h,d] of [[412,-77,17,12,18],[412,77,18,14,18],[503,-76,19,15,18],[503,76,19,12,18],[551,-78,20,14,16],[551,78,20,16,16]]){at(x,z);part(0x58754c,x,-.8,z,w,h,d,sphere);solid([x,z,w/2,d/2]);}
 for(const x of [402,414,426,468,480,510,564])for(const s of [-1,1]){at(x,s*5.2);part(0xdfe0cd,x,.4,s*5.2,.14,.8,.14);part(0x465554,x,.6,s*5.2,.15,.16,.15);night(0xffe1a1,x,.62,s*5.2,.17,.07,.17);}
 // Fictional wayfinding boards; road-side placements outside driving lane.
 for(const [x,z] of [[407,6],[435,-6],[470,6],[525,-6],[558,6]]){at(x,z);part(0x65716d,x,1.25,z,.13,2.5,.13);part(0x386f66,x,2.5,z,.18,.65,2.2);night(0xd9e9d5,x-.1,2.5,z,.035,.12,1.65);}
 for(const [i,x,z] of [[0,465,6.3],[1,487,-36.4],[2,555,6.3],[3,564,35.5]]){const p=HIGHWAY_PLACES[i];at(x,z);part(0x65716d,x,1.35,z,.15,2.7,.15);sign?.(p,x,2.5,z,keyFor(x,z));}
 chunk(null);
}
