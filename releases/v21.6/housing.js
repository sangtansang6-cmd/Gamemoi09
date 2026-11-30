import {VEHICLE_COUNT,PAINT_COUNT} from './vehicle-limits.js';
// In-game housing only. No real payments, financial services or external account.
export const HOMES=Object.freeze([
 Object.freeze({id:'rental',place:'rental',label:'Phòng trọ Bình Minh',price:180,lease:4320,center:1100,width:7,depth:8}),
 Object.freeze({id:'house',place:'house',label:'Nhà phố Bình Minh',price:1800,lease:0,center:1125,width:10,depth:11}),
 Object.freeze({id:'villa',place:'villa',label:'Biệt thự Bình Minh',price:4200,lease:0,center:1440,width:13,depth:14}),
 Object.freeze({id:'apartment',place:'apartment',label:'Chung cư Sông Lô',price:2600,lease:0,center:1460,width:9,depth:10}),
 Object.freeze({id:'luxvilla',place:'luxvilla',label:'Biệt thự Sông Lô Premium',price:7800,lease:0,center:1490,width:15,depth:14}),
 Object.freeze({id:'skyapt',place:'skyapt',label:'Căn hộ Thành Tuyên Sky · 1201',price:5200,lease:0,center:1530,width:12,depth:12})
]);
export const homeById=id=>HOMES.find(h=>h.id===id);
export const HOME_STYLES=Object.freeze([
 Object.freeze({label:'Ấm áp',wall:0xd2bca0,rug:0x856c57,accent:0xc78d5d}),
 Object.freeze({label:'Xanh sông Lô',wall:0xa6c4c3,rug:0x3b7779,accent:0xe1c280}),
 Object.freeze({label:'Đêm hội',wall:0xc7b7cf,rug:0x624766,accent:0xd5a955})
]);
export function normalizeHousing(raw){const r=raw&&typeof raw==='object'?raw:{};const styles=r.styles&&typeof r.styles==='object'&&!Array.isArray(r.styles)?r.styles:{};const h={owned:r.owned===true,villa:r.villa===true,luxvilla:r.luxvilla===true,skyapt:r.skyapt===true,apartment:r.apartment===true,rentalMinutes:Number.isFinite(r.rentalMinutes)?Math.max(0,Math.min(HOMES[0].lease,r.rentalMinutes)):0,locked:{},garage:null,styles:Object.fromEntries(HOMES.map(v=>[v.id,Number.isInteger(styles[v.id])&&styles[v.id]>=0&&styles[v.id]<HOME_STYLES.length?styles[v.id]:0]))};for(const id of HOMES.map(home=>home.id))if(hasHome(h,id)&&r.locked?.[id]===true)h.locked[id]=true;const g=r.garage;if(g&&garageLayout(g.home)&&hasHome(h,g.home)&&Number.isInteger(g.car)&&g.car>=0&&g.car<VEHICLE_COUNT&&[g.x,g.z,g.yaw].every(Number.isFinite))h.garage={home:g.home,car:g.car,x:g.x,z:g.z,yaw:g.yaw};h.estate=normalizeEstate(r.estate,h);return h;}
export function hasHome(h,id){return id==='house'?h.owned===true:id==='villa'?h.villa===true:id==='luxvilla'?h.luxvilla===true:id==='apartment'?h.apartment===true:id==='skyapt'?h.skyapt===true:id==='rental'&&h.rentalMinutes>0;}
export function buyHome(profile,id){const home=homeById(id),h=profile.life.housing;if(!home)return {ok:false,message:'Không tìm thấy chỗ ở.'};if(hasHome(h,id))return {ok:false,message:id!=='rental'?'Bạn đã sở hữu nhà.':'Hợp đồng thuê vẫn còn hiệu lực.'};if(!Number.isSafeInteger(profile.cash)||profile.cash<home.price)return {ok:false,message:'Tiền trong ví không đủ.'};profile.cash-=home.price;delete h.locked[id];if(id==='house')h.owned=true;else if(id==='villa')h.villa=true;else if(id==='luxvilla')h.luxvilla=true;else if(id==='apartment')h.apartment=true;else if(id==='skyapt')h.skyapt=true;else h.rentalMinutes=home.lease;estateRecord(h,id,id==='rental'?'rent':'buy',home.price);return {ok:true,message:id!=='rental'?'Đã nhận quyền sở hữu nhà.':'Đã thuê phòng trong 3 ngày game.'};}
export function sellHome(profile,id){const home=homeById(id),h=profile.life.housing;if(!home||id==='rental'||!hasHome(h,id))return {ok:false,message:'Không thể bán chỗ ở này.'};if(isLet(h,id))return {ok:false,message:'Hãy chờ hợp đồng cho thuê kết thúc.'};if(h.garage?.home===id)return {ok:false,message:'Hãy lấy xe khỏi gara trước khi bán.'};const amount=Math.floor(home.price*7/10);if(!Number.isSafeInteger(profile.cash)||!Number.isSafeInteger(profile.cash+amount))return {ok:false,message:'Ví đã đạt giới hạn.'};if(id==='house')h.owned=false;else if(id==='villa')h.villa=false;else if(id==='luxvilla')h.luxvilla=false;else if(id==='skyapt')h.skyapt=false;else h.apartment=false;delete h.locked[id];h.styles[id]=0;profile.cash+=amount;estateRecord(h,id,'sell',amount);return {ok:true,amount,message:'Đã bán '+home.label+' · nhận '+amount+' ₫ tiền game.'};}
export function setHomeStyle(profile,id,index){if(!homeById(id)||!Number.isInteger(index)||index<0||index>=HOME_STYLES.length||!hasHome(profile.life.housing,id)||isLet(profile.life.housing,id))return false;profile.life.housing.styles??={};profile.life.housing.styles[id]=index;return true;}
export function advanceHousingTime(h,minutes){if(!Number.isFinite(minutes)||minutes<=0)return false;const active=h.rentalMinutes>0;h.rentalMinutes=Math.max(0,h.rentalMinutes-minutes);if(active&&h.rentalMinutes===0)delete h.locked.rental;return active&&h.rentalMinutes===0;}
export function restAtHome(profile,id,minutes,health){if(!hasHome(profile.life.housing,id)||isLet(profile.life.housing,id)||!Number.isFinite(minutes))return {ok:false};advanceHousingTime(profile.life.housing,480);return {ok:true,minutes:((minutes+480)%1440+1440)%1440,health:100};}
export function homeLocked(h,id){return hasHome(h,id)&&(isLet(h,id)||h.locked?.[id]===true);}
export function setHomeLock(h,id,locked){if(!hasHome(h,id)||isLet(h,id)||typeof locked!=='boolean')return false;h.locked??={};if(locked)h.locked[id]=true;else delete h.locked[id];return true;}

// Fixed-term simulated NPC tenancy. No real money, lending or offline accrual.
export const LET_DAYS=3,LET_MINUTES=LET_DAYS*1440;
const validMoney=n=>Number.isSafeInteger(n)&&n>=0;
export function rentValue(id){const home=homeById(id);return home&&id!=='rental'?Math.floor(home.price*2/100)*LET_DAYS:0;}
export function isLet(h,id){return !!h?.estate?.leases?.[id];}
export function normalizeEstate(raw,h){
 const leases={};for(const home of HOMES){const id=home.id,t=raw?.leases?.[id];if(id!=='rental'&&hasHome(h,id)&&h.garage?.home!==id&&t&&Number.isFinite(t.remaining)&&t.remaining>0&&t.remaining<=LET_MINUTES)leases[id]={remaining:t.remaining};}
 const history=Array.isArray(raw?.history)?raw.history.filter(t=>homeById(t?.id)&&['buy','sell','rent','let','earned','collect'].includes(t.type)&&validMoney(t.amount)).slice(-30).map(({id,type,amount})=>({id,type,amount})):[];
 return {leases,pending:validMoney(raw?.pending)?raw.pending:0,earned:validMoney(raw?.earned)?raw.earned:0,history};
}
function estateRecord(h,id,type,amount){const e=h.estate??=(normalizeEstate(null,h));e.history.push({id,type,amount});e.history=e.history.slice(-30);}
export function letQuote(h,id){
 if(id==='rental'||!hasHome(h,id)||!homeById(id))return {ok:false,message:'Chỉ cho thuê nhà thuộc sở hữu.'};
 if(isLet(h,id))return {ok:false,message:'Nhà đang có khách thuê.'};
 if(h.garage?.home===id)return {ok:false,message:'Hãy lấy xe khỏi gara trước khi cho thuê.'};
 return {ok:true,amount:rentValue(id),minutes:LET_MINUTES};
}
export function startLet(h,id,expected){
 const q=letQuote(h,id);if(!q.ok)return q;if(expected!==q.amount)return {ok:false,message:'Báo giá đã thay đổi.'};
 const e=h.estate??=normalizeEstate(null,h);e.leases[id]={remaining:q.minutes};estateRecord(h,id,'let',q.amount);
 return {ok:true,message:'Đã ký hợp đồng 3 ngày game. Tiền thuê được ghi nhận khi hết hạn.'};
}
export function advanceEstateTime(h,minutes){
 if(!Number.isFinite(minutes)||minutes<=0||!h.estate)return false;
 const e=h.estate;let completed=false;
 for(const [id,t] of Object.entries(e.leases)){
  t.remaining=Math.max(0,t.remaining-minutes);if(t.remaining>0)continue;
  const n=rentValue(id);if(!validMoney(e.pending+n)||!validMoney(e.earned+n)){t.remaining=0.001;continue;}
  e.pending+=n;e.earned+=n;delete e.leases[id];estateRecord(h,id,'earned',n);completed=true;
 }
 return completed;
}
export function collectRent(profile){
 const h=profile.life.housing,e=h.estate,n=e?.pending;
 if(!validMoney(n)||n===0)return {ok:false,message:'Chưa có tiền thuê chờ nhận.'};
 if(!validMoney(profile.cash)||!validMoney(profile.cash+n))return {ok:false,message:'Ví không đủ chỗ.'};
 profile.cash+=n;e.pending=0;estateRecord(h,'house','collect',n);return {ok:true,amount:n,message:'Đã nhận '+n+' ₫ tiền thuê.'};
}

export function garageLayout(id){const h=homeById(id);if(!h||id==='rental'||id==='apartment')return null;return {x:h.width/2+3.2,z:0,w:6.4,d:h.depth,passMin:h.depth/2-2.8,passMax:h.depth/2-.2};}
export function storeHomeCar(profile,id,parked,door,clear){const h=profile.life.housing;if(!garageLayout(id)||!hasHome(h,id)||homeLocked(h,id)||h.garage||!profile.owned.includes(profile.car)||![parked.x,parked.z,parked.yaw,door.x,door.z].every(Number.isFinite)||Math.hypot(parked.x-door.x,parked.z-door.z)>9||!clear(parked.x,parked.z,1))return false;h.garage={home:id,car:profile.car,x:parked.x,z:parked.z,yaw:parked.yaw};return true;}
export function releaseHomeCar(profile,id,door,clear){const h=profile.life.housing,g=h.garage;if(!g||g.home!==id||g.car!==profile.car||!hasHome(h,id)||homeLocked(h,id)||Math.hypot(g.x-door.x,g.z-door.z)>9||!clear(g.x,g.z,1))return null;h.garage=null;return g;}
export function homeLayout(id){const h=homeById(id);if(!h)return null;const big=id!=='rental',w=h.width,d=h.depth;return {w,d,exit:[0,d/2-1],spawn:[0,d/2-1.8],bed:[-w/2+1.3,-d/2+1.6],rest:[-w/2+2.65,-d/2+1.6],desk:[w/2-.85,-d/2+1.15],sofa:big?[w/2-1.05,1.3]:null};}
export function homeAllowed(id,x,z,r=0){const h=homeById(id),l=homeLayout(id);if(!h||!l)return false;x-=h.center;const solid=(p,w,d)=>p&&Math.abs(x-p[0])<w/2+r&&Math.abs(z-p[1])<d/2+r;const garage=garageLayout(id);if(garage&&x>=l.w/2-.18-r){if(x>l.w/2+.18+r)return x<l.w/2+garage.w-.18-r&&Math.abs(z)<l.d/2-.18-r&&!solid([garage.x,garage.z],2.8,5.2);return z>garage.passMin+r&&z<garage.passMax-r;}return Math.abs(x)<l.w/2-.18-r&&Math.abs(z)<l.d/2-.18-r&&!solid(l.bed,1.8,2.35)&&!solid(l.desk,1.1,1.5)&&!solid(l.sofa,1.55,2.3);}
// Actual room geometry; the host batches fixed furniture into one mesh, keeping lighting separate.
export function applyHomeStyle(g,index){const style=HOME_STYLES[index]||HOME_STYLES[0];for(const mesh of g.userData.decor||[])mesh.material.color.setHex(style[mesh.userData.palette]);}
export function buildHome(T,scene,part,bake,id){const h=homeById(id),l=homeLayout(id),g=new T.Group();g.name='Housing_'+id;g.position.x=h.center;g.visible=false;scene.add(g);const p=(c,x,y,z,w,h,d)=>part(g,c,x,y,z,w,h,d);const {w,d,bed,desk,sofa}=l;const garage=garageLayout(id);
 p(0xb6a38e,0,-.10,0,w,.2,d);for(let i=0;i<Math.floor(d/.35);i++)p(0x967d66,0,.007,-d/2+.15+i*.35,w,.012,.018);
 for(const side of [-1,1]){if(side===1&&garage){const span=garage.passMin+d/2;p(0xe1d5bf,w/2-.09,1.6,-d/2+span/2,.18,3.2,span);p(0xe1d5bf,w/2-.09,2.9,(garage.passMin+garage.passMax)/2,.18,.6,garage.passMax-garage.passMin);continue;}p(0xe1d5bf,side*(w/2-.09),1.6,0,.18,3.2,d);p(0x74675b,side*(w/2-.12),.12,0,.08,.24,d);}
 p(0xd0c4b0,0,1.6,-d/2+.09,w,3.2,.18);p(0xdad0c0,-(w+1.45)/4,1.6,d/2-.09,(w-1.45)/2,3.2,.18);p(0xdad0c0,(w+1.45)/4,1.6,d/2-.09,(w-1.45)/2,3.2,.18);p(0xdad0c0,0,2.8,d/2-.09,1.45,.8,.18);
 p(0x433b32,-.72,1.2,d/2-.22,.12,2.4,.18);p(0x433b32,.72,1.2,d/2-.22,.12,2.4,.18);p(0x433b32,0,2.35,d/2-.22,1.56,.14,.18);p(0x6e9b94,0,.028,d/2-.8,1.6,.04,.8);
 // bed frame, mattress, two pillows and blanket
 p(0x584839,bed[0],.28,bed[1],1.8,.56,2.35);p(0xf0e8da,bed[0],.61,bed[1],1.72,.22,2.22);p(0x425c66,bed[0],.755,bed[1]+.28,1.7,.09,1.40);for(const s of [-1,1])p(0xe7ddd0,bed[0]+s*.42,.79,bed[1]-.75,.72,.12,.42);p(0x695849,bed[0],.78,bed[1]-1.1,1.84,1.22,.12);
 // desk, monitor, shelf, window frame with opaque scenic blue glass
 p(0x856f56,desk[0],.45,desk[1],1.1,.9,1.5);p(0xc2ac8c,desk[0],.94,desk[1],1.1,.09,1.5);p(0x27353c,desk[0]+.08,1.21,desk[1]-.2,.12,.44,.68);p(0x759ba3,desk[0]-.001,1.21,desk[1]-.2,.02,.35,.58);
 p(0x7b8a83,0,1.92,-d/2+.205,2.6,1.48,.08);p(0x638f9f,0,1.92,-d/2+.26,2.44,1.32,.025);p(0xe6daca,0,1.92,-d/2+.29,.055,1.32,.025);p(0xe6daca,0,1.92,-d/2+.29,2.44,.055,.025);
 if(sofa){p(0x596c70,sofa[0],.32,sofa[1],1.55,.64,2.3);p(0x829196,sofa[0]+.59,.78,sofa[1],.32,.82,2.3);for(const s of [-1,1])p(0x627a7f,sofa[0],.68,sofa[1]+s*1.03,1.5,.28,.24);p(0xa69c86,0,.016,.2,2.2,.025,3.2);}
 if(id==='villa'||id==='luxvilla'||id==='skyapt'){p(0x4d686e,0,1.73,-d/2+.23,1.8,.9,.055);p(0xceb88c,0,1.73,-d/2+.27,1.62,.73,.025);p(0x6c877f,0,.016,0,3.2,.025,4.2);for(const x of [-3.7,3.7])p(0xf5e9d2,x,2.98,1.3,1.1,.10,.26);}
 if(garage){const {x,w:gw}=garage;p(0x6f797c,x,-.1,0,gw,.2,d);p(0xc5cbd0,w/2+gw-.09,1.6,0,.18,3.2,d);p(0xb8bfc1,x,1.6,-d/2+.09,gw,3.2,.18);p(0xb8bfc1,x,1.6,d/2-.09,gw,3.2,.18);for(let i=0;i<11;i++)p(0x4c565b,x,.24+i*.25,-d/2+.22,4.4,.22,.12);for(const dx of [-1.55,1.55])p(0xe8bf55,x+dx,.012,0,.07,.025,5.4);p(0xe8bf55,x,.012,2.7,3.1,.025,.07);p(0xd8e8eb,x,2.97,0,3.5,.12,.28);p(0x323a3e,x+2.6,.65,-d/2+.7,.55,1.3,.65);}
 if(id==='luxvilla'){for(const [x,c] of [[-2,0xa46cff],[2,0x35cddd]]){p(0x263240,x,1.95,-d/2+.30,1.55,.65,.16);p(c,x,1.95,-d/2+.40,1.1,.12,.06);p(0xd4c2ee,x-.32,2.1,-d/2+.41,.23,.07,.05);}}
 p(0xf2d8a2,0,2.97,0,.70,.11,.70);bake(g,[...g.children]);
 g.userData.decor=[];const decor=(palette,x,y,z,bw,bh,bd)=>{const mesh=new T.Mesh(new T.BoxGeometry(bw,bh,bd),new T.MeshStandardMaterial({roughness:.85}));mesh.position.set(x,y,z);mesh.userData.palette=palette;g.add(mesh);g.userData.decor.push(mesh);};
 decor('wall',0,1.65,-d/2+.198,Math.min(w-2.6,3.4),1.45,.018);
 decor('rug',0,.032,.45,Math.min(w-2.5,2.1),.016,1.5);
 decor('accent',0,2.44,-d/2+.22,Math.min(w-3,2.5),.065,.035);
 applyHomeStyle(g,0);const door=new T.Group();door.name='HomeDoor_'+id;door.position.set(-.66,0,d/2-.20);g.add(door);part(door,0x51463d,.66,1.14,0,1.32,2.28,.11);part(door,0xceb17a,1.12,1.08,-.09,.07,.08,.07);g.userData.door=door;if(garage){const gl=new T.PointLight(0xe0f0ff,19,15,2);gl.position.set(garage.x,2.75,0);g.add(gl);}const light=new T.PointLight(0xffe5bb,20,13,2);light.position.set(0,2.7,0);g.add(light);const fill=new T.HemisphereLight(0xe7efff,0x9f8978,1.3);g.add(fill);return g;}
