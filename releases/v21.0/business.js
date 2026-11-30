// Local fictional game economy. No real money or offline income.
export const BUSINESSES=Object.freeze([
 {id:'cafe',label:'Cà phê Bình Minh',item:'Suất đồ uống',price:800,unitCost:8,unitSale:14,fee:3},
 {id:'market',label:'Quầy hàng chợ Tân Thành',item:'Giỏ nông sản',price:1100,unitCost:12,unitSale:20,fee:4}
].map(Object.freeze));
export const businessById=id=>BUSINESSES.find(b=>b.id===id);
export const STOCK_LIMIT=60;
const MAX=10000000;
const count=(n,max=MAX)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:0;
const newStore=()=>({received:0,sold:0,gross:0,fees:0,withdrawn:0,orders:0,shifts:0,shift:null,history:[]});
const validOrder=n=>Number.isSafeInteger(n)&&n>=1&&n<=5;
export function normalizeBusiness(raw){
 const stores={};for(const b of BUSINESSES){const s=raw?.stores?.[b.id];if(!s||typeof s!=='object')continue;
 const received=count(s.received),sold=count(s.sold),orders=count(s.orders),shifts=count(s.shifts),gross=sold*b.unitSale,fees=orders*b.fee;
 if(received<sold||received-sold>STOCK_LIMIT||orders>sold||sold>orders*5||shifts>orders||fees>gross)continue;
 const withdrawn=count(s.withdrawn,MAX*30);if(withdrawn>gross-fees)continue;
 const shift=Array.isArray(s.shift?.quantities)&&s.shift.quantities.length===3&&s.shift.quantities.every(validOrder)&&Number.isInteger(s.shift.index)&&s.shift.index>=0&&s.shift.index<3?{quantities:[...s.shift.quantities],index:s.shift.index}:null;
 const history=Array.isArray(s.history)?s.history.filter(t=>t&&['buy','stock','sale','withdraw','shift','cancel'].includes(t.type)&&Number.isSafeInteger(t.value)&&t.value>=0&&t.value<=MAX*30&&Number.isSafeInteger(t.qty)&&t.qty>=0&&t.qty<=STOCK_LIMIT).slice(-20).map(t=>({type:t.type,value:t.value,qty:t.qty})):[];
 stores[b.id]={received,sold,gross,fees,withdrawn,orders,shifts,shift,history};
 }return {stores};
}
const failure=message=>({ok:false,message});
const ok=message=>({ok:true,message});
const store=(p,id)=>businessById(id)&&p.life.business.stores[id];
const wallet=p=>Number.isSafeInteger(p.cash)&&p.cash>=0;
function entry(s,type,value=0,qty=0){s.history.push({type,value,qty});s.history=s.history.slice(-20);}
export function businessStats(p,id){const b=businessById(id),s=store(p,id);if(!b||!s)return null;return {stock:s.received-s.sold,till:s.gross-s.fees-s.withdrawn,gross:s.gross,fees:s.fees,costSold:s.sold*b.unitCost,stockSpend:s.received*b.unitCost,profit:s.gross-s.fees-s.sold*b.unitCost,investment:b.price,netCash:s.gross-s.fees-s.received*b.unitCost-b.price,withdrawn:s.withdrawn,orders:s.orders,shifts:s.shifts,shift:s.shift,history:s.history};}
export function buyBusiness(p,id){const b=businessById(id);if(!b||store(p,id))return failure('Cửa hàng không hợp lệ hoặc đã sở hữu.');if(!wallet(p)||p.cash<b.price)return failure('Ví không đủ tiền.');p.cash-=b.price;const s=newStore();p.life.business.stores[id]=s;entry(s,'buy',b.price);return ok('Đã sở hữu '+b.label+'.');}
export function restockBusiness(p,id,n){const b=businessById(id),s=store(p,id);if(!s||![5,10].includes(n))return failure('Không thể nhập lô hàng này.');if(s.received-s.sold+n>STOCK_LIMIT||s.received+n>MAX)return failure('Kho đã đầy.');const cost=n*b.unitCost;if(!wallet(p)||p.cash<cost)return failure('Ví không đủ tiền.');p.cash-=cost;s.received+=n;entry(s,'stock',cost,n);return ok('Đã nhập '+n+' đơn vị hàng · '+cost+' ₫.');}
export function startBusinessShift(p,id,minutes,weather){const s=store(p,id);if(!s||s.shift)return failure('Đã có ca bán hàng hoặc chưa sở hữu.');if(!Number.isFinite(minutes))return failure('Giờ không hợp lệ.');const h=((minutes%1440+1440)%1440)/60;const busy=(h>=7&&h<10)||(h>=16&&h<20);const base=Math.max(1,(busy?3:2)-(weather==='rain'?1:0));const quantities=[base,Math.min(5,base+1),base];if(s.received-s.sold<quantities.reduce((a,b)=>a+b,0))return failure('Không đủ tồn kho cho ca. Hãy nhập thêm hàng.');s.shift={quantities,index:0};entry(s,'shift');return ok('Đã mở ca · 3 lượt khách mô phỏng.');}
export function serveBusinessOrder(p,id){const b=businessById(id),s=store(p,id);if(!s?.shift)return failure('Chưa có ca bán hàng.');const q=s.shift.quantities[s.shift.index];if(!validOrder(q)||s.received-s.sold<q||s.sold+q>MAX)return failure('Không đủ hàng.');const revenue=q*b.unitSale;s.sold+=q;s.gross+=revenue;s.fees+=b.fee;s.orders++;s.shift.index++;entry(s,'sale',revenue,q);const done=s.shift.index===s.shift.quantities.length;if(done){s.shift=null;s.shifts++;}return ok('Đã phục vụ '+q+' đơn vị · thu '+revenue+' ₫, phí '+b.fee+' ₫.'+(done?' Kết ca.':''));}
export function cancelBusinessShift(p,id){const s=store(p,id);if(!s?.shift)return failure('Không có ca đang mở.');s.shift=null;entry(s,'cancel');return ok('Đã đóng ca. Các giao dịch hoàn tất được giữ nguyên.');}
export function withdrawBusiness(p,id){const s=store(p,id),stats=businessStats(p,id);if(!s||!stats||stats.till<=0||!wallet(p)||!Number.isSafeInteger(p.cash+stats.till))return failure('Không có tiền khả dụng hoặc ví vượt giới hạn.');p.cash+=stats.till;s.withdrawn+=stats.till;entry(s,'withdraw',stats.till);return ok('Đã chuyển '+stats.till+' ₫ về ví.');}
