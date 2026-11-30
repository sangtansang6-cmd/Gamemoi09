import {record as recordAccounting,budgetAllows} from './business-ledger.js';
import {addPhoneMessage} from './phone.js';
import {normalizeMartReports,martReport} from './supermarket-dashboard.js';
// V21.5: local fictional economy, bounded persistent state; no offline accrual.
export const GOODS=Object.freeze([
 ['water','Nước suối',7,12],['soda','Nước ngọt',10,17],['milk','Sữa hộp',11,18],['bottledtea','Trà đóng chai',9,15],['juice','Nước cam',12,20],['yogurt','Sữa chua',8,14],['noodles','Mì gói',8,14],['bread','Bánh mì',13,22],['grain','Gạo',25,40],['eggs','Trứng',15,24],['sausage','Xúc xích',14,23],['canned','Thịt hộp',22,35],['snack','Bánh snack',10,16],['cookies','Bánh quy',15,25],['candy','Kẹo',5,9],['chocolate','Chocolate',17,28],['apple','Táo',18,30],['orange','Cam',15,25],['banana','Chuối',10,17],['greens','Rau xanh',9,15],['tissue','Khăn giấy',12,20],['shampoo','Dầu gội',30,48],['soap','Xà phòng',14,23],['sanitizer','Nước rửa tay',20,32]
].map(([id,label,cost,price])=>Object.freeze({id,label,cost,price})));
export const LEVELS=Object.freeze([[12000,300,4],[8000,500,6],[20000,800,8],[45000,1500,12],[100000,3000,16]].map(([cost,capacity,npcs],i)=>Object.freeze({level:i+1,cost,capacity,npcs,fee:40+i*20})));
export const ACHIEVEMENTS=Object.freeze([['owner','Ông chủ mới',200],['stock','Chuyến hàng đầu tiên',100],['cashier','Thu ngân chuyên nghiệp',250],['availability','Không để hết hàng',300],['reputation','Khách hàng thân thiết',500],['profit','Kinh doanh xuất sắc',800],['max','Siêu thị hàng đầu',2000]].map(([id,label,reward])=>Object.freeze({id,label,reward})));
const MAX=1e12, int=(v,max=MAX)=>Number.isSafeInteger(v)&&v>=0&&v<=max?v:0;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const byId=id=>GOODS.find(g=>g.id===id);
const blank=()=>Object.fromEntries(GOODS.map(g=>[g.id,0]));
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);
const stockMap=o=>Object.fromEntries(GOODS.map(g=>[g.id,int(o?.[g.id],3000)]));
const costOf=o=>GOODS.reduce((a,g)=>a+(o[g.id]||0)*g.cost,0);
const ok=message=>({ok:true,message}), no=message=>({ok:false,message});
const store=p=>p.life.supermarket;
const notify=(p,text)=>{if(p.life.phone)addPhoneMessage(p.life.phone,'mart',text,p.settings?.worldMinutes??null);};
const canDebit=(p,n)=>Number.isSafeInteger(p.cash)&&p.cash>=n;
const canCredit=(p,n)=>Number.isSafeInteger(p.cash)&&p.cash>=0&&Number.isSafeInteger(p.cash+n);
function log(s,type,value=0,quantity=0){s.history.push({type,value,quantity});s.history=s.history.slice(-40);}
export function normalizeSupermarket(raw){
 const r=raw&&typeof raw==='object'?raw:{},owned=r.owned===true,level=owned?clamp(int(r.level,5)||1,1,5):0;
 const s={owned,level,reports:normalizeMartReports(r.reports),stock:stockMap(r.stock),warehouse:stockMap(r.warehouse),prices:Object.fromEntries(GOODS.map(g=>[g.id,clamp(int(r.prices?.[g.id],100)||g.price,Math.ceil(g.price*.8),Math.floor(g.price*1.5))])),delivery:null,shift:null,till:int(r.till),gross:int(r.gross),costSold:int(r.costSold),fees:int(r.fees),stockSpend:int(r.stockSpend),investment:int(r.investment),withdrawn:int(r.withdrawn),customers:int(r.customers),shifts:int(r.shifts),stockReceived:int(r.stockReceived),fullShifts:int(r.fullShifts),reputation:clamp(Number.isInteger(r.reputation)?r.reputation:50,0,100),claimed:ACHIEVEMENTS.filter(a=>Array.isArray(r.claimed)&&r.claimed.includes(a.id)).map(a=>a.id),history:Array.isArray(r.history)?r.history.filter(e=>e&&['buy','sell','order','receive','shelf','price','shift','sale','close','withdraw','upgrade','reward'].includes(e.type)).slice(-40).map(e=>({type:e.type,value:int(e.value),quantity:int(e.quantity,3000)})):[]};
 if(!owned){s.stock=blank();s.warehouse=blank();s.till=0;return s;}
 const cap=LEVELS[level-1].capacity;
 if(sum(s.stock)+sum(s.warehouse)>cap){s.stock=blank();s.warehouse=blank();}
 const items=stockMap(r.delivery?.items);if(sum(items)>0&&sum(items)+sum(s.stock)+sum(s.warehouse)<=cap)s.delivery={items,remaining:int(r.delivery.remaining,30)};
 const sh=r.shift;
 if(sh&&Number.isInteger(sh.target)&&sh.target>=5&&sh.target<=12){
  const elapsed=int(sh.elapsed,300),next=int(sh.next,12),queue=[];
  if(Array.isArray(sh.queue))for(const q of sh.queue.slice(0,12)){const g=byId(q?.id),qty=int(q?.qty,6);if(g&&qty>0&&Number.isInteger(q.age)&&q.age>=0&&q.age<=60&&Number.isInteger(q.price)&&q.price>=Math.ceil(g.price*.8)&&q.price<=Math.floor(g.price*1.5))queue.push({id:g.id,qty,price:q.price,age:q.age,scanned:Math.min(qty,int(q.scanned,6))});}
  s.shift={baseGross:Math.min(s.gross,int(sh.baseGross??s.gross)),baseCost:Math.min(s.costSold,int(sh.baseCost??s.costSold)),baseCustomers:Math.min(s.customers,int(sh.baseCustomers??s.customers)),fee:int(sh.fee,120),partial:sh.partial===true||sh.baseGross===undefined,elapsed,target:sh.target,next:Math.min(sh.target,next),queue,auto:sh.auto===true,missed:sh.missed===true};
 }
 return s;
}
export function stats(p){const s=store(p);return {capacity:s.owned?LEVELS[s.level-1].capacity:0,stock:sum(s.stock),warehouse:sum(s.warehouse),pending:s.delivery?sum(s.delivery.items):0,profit:s.gross-s.costSold-s.fees};}
function buyMartCore(p){const s=store(p),n=LEVELS[0].cost;if(s.owned||!canDebit(p,n)||!budgetAllows(p,'supermarket','capital',n))return no('Đã sở hữu hoặc ví không đủ.');p.cash-=n;s.owned=true;s.level=1;s.investment+=n;log(s,'buy',n);return ok('Đã sở hữu Tân Thành Mart.');}
export function resaleQuote(p){const s=store(p);return s.owned&&!s.shift&&!s.delivery?Math.floor(LEVELS.slice(0,s.level).reduce((a,l)=>a+l.cost,0)*.65)+costOf(s.stock)+costOf(s.warehouse)+s.till:0;}
function sellMartCore(p){const s=store(p),n=resaleQuote(p);if(p.life.employees?.staff.some(e=>e.businessId==='supermarket')||!n||!canCredit(p,n))return no('Hãy đóng ca, nhận hàng và kiểm tra ví.');p.cash+=n;s.owned=false;s.level=0;s.stock=blank();s.warehouse=blank();s.till=0;s.shift=null;s.delivery=null;log(s,'sell',n);return ok('Đã chuyển nhượng · '+n+' ₫.');}
function orderGoodsCore(p,items){const s=store(p),entries=Object.entries(items||{});if(!s.owned||s.delivery||!entries.length||entries.some(([id,n])=>!byId(id)||!Number.isSafeInteger(n)||n<=0||n>3000))return no('Đơn không hợp lệ hoặc đang có xe giao.');const q=stats(p),n=sum(items),cost=costOf(items);if(q.stock+q.warehouse+n>q.capacity||!canDebit(p,cost)||!budgetAllows(p,'supermarket','inventory',cost))return no('Kho hoặc ví không đủ.');p.cash-=cost;s.stockSpend+=cost;s.delivery={items:stockMap(items),remaining:30};log(s,'order',cost,n);notify(p,`Đã đặt ${n} món. Xe đang trên đường tới siêu thị.`);return ok('Đã đặt hàng. Xe đến sau khoảng 30 giây chơi, có thể chậm do giao thông.');}
export function receiveGoods(p){const s=store(p);if(!s.owned||!s.delivery||s.delivery.remaining!==0)return no('Xe chưa tới.');for(const g of GOODS)s.warehouse[g.id]+=s.delivery.items[g.id];const n=sum(s.delivery.items);s.stockReceived+=n;s.delivery=null;log(s,'receive',0,n);notify(p,`Đã nhận ${n} món vào kho. Gặp anh Tuấn để bổ sung hàng lên kệ.`);return ok('Đã nhận '+n+' món vào kho.');}
export function fillShelves(p){const s=store(p),n=sum(s.warehouse);if(!s.owned||!n)return no('Kho không có hàng.');for(const g of GOODS){s.stock[g.id]+=s.warehouse[g.id];s.warehouse[g.id]=0;}log(s,'shelf',0,n);return ok('Đã bổ sung '+n+' món lên kệ.');}
export function setPrice(p,id,n){const s=store(p),g=byId(id);if(!s.owned||!g||!Number.isInteger(n)||n<Math.ceil(g.price*.8)||n>Math.floor(g.price*1.5))return no('Giá không hợp lệ.');s.prices[id]=n;log(s,'price',n);return ok('Đã cập nhật giá.');}
function startShiftCore(p,auto=false){const s=store(p);if(!s.owned||s.shift||!sum(s.stock))return no('Cần sở hữu, có hàng và chưa mở ca.');const fee=LEVELS[s.level-1].fee;if(!canDebit(p,fee)||!budgetAllows(p,'supermarket','operating',fee))return no('Ví không đủ phí ca.');p.cash-=fee;s.fees+=fee;s.shift={baseGross:s.gross,baseCost:s.costSold,baseCustomers:s.customers,fee,partial:false,elapsed:0,target:5+Math.floor(s.reputation*7/100),next:0,queue:[],auto:!!auto,missed:false};log(s,'shift',fee);return ok('Đã mở ca 5 phút.');}
export function scan(p){const q=store(p).shift?.queue[0];if(!q||q.scanned>=q.qty)return no('Không còn món cần quét.');q.scanned++;return ok('Đã quét '+q.scanned+'/'+q.qty+' món.');}
function checkoutMartCore(p){const s=store(p),q=s.shift?.queue[0];if(!q||q.scanned!==q.qty)return no('Cần quét đủ hàng.');if(s.stock[q.id]<q.qty){s.shift.queue.shift();s.shift.missed=true;return no('Hàng không đủ.');}const revenue=q.price*q.qty;s.stock[q.id]-=q.qty;s.gross+=revenue;s.costSold+=byId(q.id).cost*q.qty;s.till+=revenue;s.customers++;s.reputation=Math.min(100,s.reputation+1);s.shift.queue.shift();log(s,'sale',revenue,q.qty);return ok('Thanh toán '+revenue+' ₫.');}
export function closeShift(p){const s=store(p),sh=s.shift;if(!sh)return no('Chưa mở ca.');if(sh.elapsed>=300&&sh.next===sh.target&&!sh.queue.length){s.shifts++;if(!sh.missed)s.fullShifts++;}s.reports=normalizeMartReports([...(s.reports||[]),martReport(s)]);s.shift=null;log(s,'close');return ok('Đã đóng ca.');}
function withdrawMartCore(p){const s=store(p),n=s.till;if(!s.owned||s.shift||n<=0||!canCredit(p,n))return no('Đóng ca trước khi quyết toán.');p.cash+=n;s.withdrawn+=n;s.till=0;log(s,'withdraw',n);return ok('Đã chuyển '+n+' ₫ về ví.');}
function upgradeMartCore(p){const s=store(p),l=LEVELS[s.level];if(!s.owned||!l||s.shift||!canDebit(p,l.cost)||!budgetAllows(p,'supermarket','capital',l.cost))return no('Chưa đủ điều kiện nâng cấp.');p.cash-=l.cost;s.level++;s.investment+=l.cost;log(s,'upgrade',l.cost);return ok('Đã lên cấp '+s.level+'.');}
export function achievementReady(p,id){const s=store(p);return !s.claimed.includes(id)&&({owner:s.owned,stock:s.stockReceived>=50,cashier:s.customers>=20,availability:s.fullShifts>=3,reputation:s.reputation>=80,profit:stats(p).profit>=5000,max:s.level===5}[id]===true);}
function claimAchievementCore(p,id){const s=store(p),a=ACHIEVEMENTS.find(a=>a.id===id);if(!a||!achievementReady(p,id)||!canCredit(p,a.reward))return no('Chưa đạt hoặc đã nhận.');s.claimed.push(id);p.cash+=a.reward;log(s,'reward',a.reward);return ok('Đã nhận '+a.reward+' ₫.');}
// Called once per active second inside the store only. No wall-clock timestamps.
export function tickMart(p,{delivery=true,shift=true}={}){const s=store(p);let changed=false;if(delivery&&s.delivery?.remaining>0){s.delivery.remaining--;if(s.delivery.remaining===0)notify(p,'Xe đã đến Tân Thành Mart. Gặp anh Dũng để nhận hàng vào kho.');changed=true;}if(!shift)return changed;const sh=s.shift;if(!s.owned||!sh)return changed;sh.elapsed=Math.min(300,sh.elapsed+1);
 for(const q of sh.queue)q.age++;
 while(sh.queue[0]?.age>=60){sh.queue.shift();sh.missed=true;s.reputation=Math.max(0,s.reputation-2);}
 if(sh.next<sh.target&&sh.elapsed>=Math.floor((sh.next+1)*270/sh.target)){const i=sh.next++,preferred=GOODS[(s.shifts*7+i*5)%GOODS.length],qty=1+(i%4);const available=g=>s.stock[g.id]-sh.queue.filter(q=>q.id===g.id).reduce((n,q)=>n+q.qty,0)>=qty&&s.prices[g.id]<=Math.floor(g.price*(1.10+(i%4)*.1));const g=available(preferred)?preferred:GOODS.find(available);if(g)sh.queue.push({id:g.id,qty,price:s.prices[g.id],age:0,scanned:0});else{sh.missed=true;s.reputation=Math.max(0,s.reputation-1);}}
 if(sh.auto&&sh.queue[0]?.age>=18){sh.queue[0].scanned=sh.queue[0].qty;checkoutMart(p);}
 if(sh.elapsed===300)closeShift(p);return true;
}

export function buyMart(p,...args){return recordAccounting(p,'supermarket','capital',()=>buyMartCore(p,...args));}

export function sellMart(p,...args){return recordAccounting(p,'supermarket','liquidation',()=>sellMartCore(p,...args));}

export function orderGoods(p,...args){return recordAccounting(p,'supermarket','inventory',()=>orderGoodsCore(p,...args));}

export function startShift(p,...args){return recordAccounting(p,'supermarket','operating',()=>startShiftCore(p,...args));}

export function checkoutMart(p,...args){return recordAccounting(p,'supermarket','sale',()=>checkoutMartCore(p,...args));}

export function withdrawMart(p,...args){return recordAccounting(p,'supermarket','withdrawal',()=>withdrawMartCore(p,...args));}

export function upgradeMart(p,...args){return recordAccounting(p,'supermarket','capital',()=>upgradeMartCore(p,...args));}

export function claimAchievement(p,...args){return recordAccounting(p,'supermarket','reward',()=>claimAchievementCore(p,...args));}
