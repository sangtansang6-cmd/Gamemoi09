import {MART_GROUPS,PERSONAL_MART_IDS,shelfStock} from './supermarket-catalog.js';
import {cartCapacity,cartCount,normalizeMartShopping} from './supermarket-cart-state.js';
import {retailOffer,productById,quoteDiscountedCart,checkout} from './retail.js';
const SHOP='supermarket',ok=message=>({ok:true,message}),no=message=>({ok:false,message});
const state=p=>p.life.retail.martShopping;
export function chooseCart(p,mode){
 if(!cartCapacity(mode))return no('Giỏ không hợp lệ.');
 const s=state(p);if(cartCount(s)>cartCapacity(mode))return no('Bớt hàng trước khi đổi giỏ.');
 s.mode=mode;return ok('Đã chọn '+(mode==='cart'?'xe đẩy':'giỏ hàng')+'.');
}
export function addShoppingItem(p,id,delta){
 const s=state(p);if(!s.mode||!PERSONAL_MART_IDS.includes(id)||![-1,1].includes(delta))return no('Lấy giỏ trước khi mua.');
 const old=s.items[id]||0,next=old+delta,offer=retailOffer(p,SHOP,id);
 if(next<0||next>10||(delta>0&&(!offer||next>offer.stock||cartCount(s)>=cartCapacity(s.mode))))return no('Không đủ hàng hoặc giỏ đã đầy.');
 if(next)s.items[id]=next;else delete s.items[id];
 s.scanned=0;return ok('Đã cập nhật giỏ, chưa trừ tiền.');
}
export function scanShopping(p){
 const s=state(p),q=quoteDiscountedCart(p,SHOP,s.items);
 if(!s.mode||!q||s.scanned>=cartCount(s))return no('Không còn món hợp lệ cần quét.');
 s.scanned++;return ok('Đã quét '+s.scanned+'/'+cartCount(s)+' món.');
}
export function payShopping(p,expectedTotal){
 const s=state(p),count=cartCount(s),q=quoteDiscountedCart(p,SHOP,s.items);
 if(!s.mode||!count||s.scanned!==count||!q||q.total!==expectedTotal)return no('Giỏ hoặc giá thay đổi. Kiểm tra lại trước khi thanh toán.');
 const r=checkout(p,SHOP,s.items);if(r.ok)p.life.retail.martShopping=normalizeMartShopping(null);
 return r;
}
export function clearShopping(p){p.life.retail.martShopping=normalizeMartShopping(null);}
export function createMartShoppingUI({profile,action,panel,save,resume}){
 const get=()=>profile(),s=()=>state(get()),here=k=>action()===k;
 const canRegister=()=>here('mart:register')||here('retailBrowse');
 const guard=(check,fn)=>()=>check()?fn():resume();
 const persist=(r)=>r.message+(r.ok&&!save()?' · Chưa lưu được; hãy sao lưu.':'');
 const label=g=>g.label;
 function cart(message=''){
  const check=()=>here('martshop:cart');if(!check())return resume();
  panel('Giỏ hàng Tân Thành Mart','Giỏ 12 món · Xe đẩy 36 món. Chỉ thanh toán tại quầy. '+message,[
   ['Lấy giỏ hàng',guard(check,()=>cart(persist(chooseCart(get(),'basket'))))],
   ['Lấy xe đẩy',guard(check,()=>cart(persist(chooseCart(get(),'cart'))))],
   ['Trả giỏ và bỏ hàng chưa thanh toán',guard(check,()=>{clearShopping(get());save();cart('Đã trả giỏ.');})],['Tiếp tục mua sắm',resume]
  ]);
 }
 function shelf(id,atRegister=false,message=''){
  const g=MART_GROUPS.find(x=>x.id===id);if(!g)return resume();
  const check=atRegister?canRegister:()=>here('martshop:'+id);if(!check())return resume();
  const p=get(),owned=!!p.life.supermarket.owned,inspection=owned&&!atRegister;
  const opts=g.items.map(key=>{
   const item=productById(key),offer=retailOffer(p,SHOP,key);
   const stock=inspection?shelfStock(p,key):offer.stock,price=inspection?p.life.supermarket.prices[key]:offer.price;
   return [item.label+' · '+price+' ₫ · kệ '+stock+(inspection?'':' · giỏ '+(s().items[key]||0)),guard(check,()=>inspection?shelf(id,false,'Kiểm kê '+item.label+': '+stock+' món.'):shelf(id,atRegister,persist(addShoppingItem(get(),key,1))))];
  });
  if(atRegister)opts.push(['Quay lại quầy',guard(check,()=>register())]);opts.push(['Tiếp tục tham quan',resume]);
  panel(label(g), (inspection?'Kho thương mại của bạn. Mua đồ cá nhân tại quầy riêng, không cộng doanh thu cho chính mình.':'Chọn từng món; giá và tồn kho cá nhân từ thị trường bán lẻ. Giỏ '+cartCount(s())+'/'+cartCapacity(s().mode)+'.')+' '+message,opts);
 }
 function register(message=''){
  if(!canRegister())return resume();
  const p=get(),v=s(),n=cartCount(v),q=quoteDiscountedCart(p,SHOP,v.items),check=canRegister;
  const opts=[];
  if(!v.mode)opts.push(['Lấy giỏ tại quầy',guard(check,()=>register(persist(chooseCart(get(),'basket'))))],['Lấy xe đẩy tại quầy',guard(check,()=>register(persist(chooseCart(get(),'cart'))))]);
  for(const group of MART_GROUPS)opts.push([group.label,guard(check,()=>shelf(group.id,true))]);
  for(const key of PERSONAL_MART_IDS)if(v.items[key])opts.push(['Bớt 1 '+productById(key).label+' (×'+v.items[key]+')',guard(check,()=>register(persist(addShoppingItem(get(),key,-1))))]);
  if(q&&v.scanned<n)opts.unshift(['Quét mã '+v.scanned+'/'+n,guard(check,()=>register(persist(scanShopping(get()))))]);
  if(q&&n&&v.scanned===n)opts.unshift(['Thanh toán '+q.total+' ₫',guard(check,()=>register(persist(payShopping(get(),q.total))))]);
  opts.push(['Xóa giỏ chưa thanh toán',guard(check,()=>{clearShopping(get());save();register();})]);
  const receipt=p.life.retail.receipts.slice().reverse().find(r=>r.shop===SHOP);
  if(receipt)opts.push(['Hóa đơn gần nhất',guard(check,()=>panel('Hóa đơn Tân Thành Mart',Object.entries(receipt.items).map(([id,qty])=>productById(id).label+' ×'+qty+' · '+(receipt.unitPrices?.[id]??productById(id).price)+' ₫/món').join('\n')+'\nTổng '+receipt.total+' ₫',[['Quay lại',guard(check,()=>register())],['Đóng',resume]]))]);
  opts.push(['Tiếp tục tham quan',resume]);
  panel('Chị Mai · Quầy mua cá nhân','Thị trường bán lẻ riêng, không cộng vào quỹ kinh doanh. Ví '+p.cash+' ₫ · '+n+' món · '+(q?.total||0)+' ₫ · quét '+v.scanned+'/'+n+'. '+message,opts);
 }
 return {register,interact(id){return id==='cart'?cart():shelf(id);}};
}
