import {normalizeMarket,marketStock,marketPrice,marketRate} from './market-economy.js';
import {retailDiscount} from './npc-social.js';
// Fictional retail economy. All prices use game currency; no real payments.
const product=(id,label,price,color)=>Object.freeze({id,label,price,color});
export const PRODUCTS=Object.freeze([
 product('water','Nước suối',12,0x73b9dd),product('milk','Sữa hộp',18,0xe6ded3),product('bread','Bánh mì',22,0xc99d57),product('fruit','Trái cây',30,0x72a35b),product('rice','Cơm phần',45,0xe6c58d),product('pho','Phở bò',50,0xbd8053),product('tea','Trà chanh',20,0xb6b95f),product('snack','Bánh snack',16,0xd48c49),product('noodles','Mì gói',14,0xd16456)
]);
export const productById=id=>PRODUCTS.find(p=>p.id===id);
const shop=(id,label,center,width,depth,items)=>Object.freeze({id,label,center,width,depth,items:Object.freeze(items)});
export const RETAIL=Object.freeze([
 shop('supermarket','Siêu thị Tân Thành',1150,12,12,['water','milk','bread','fruit','snack','noodles']),
 shop('restaurant','Nhà hàng Thành Tuyên',1180,12,11,['rice','pho','tea','water']),
 shop('cafe','Cà phê Bình Minh',1630,12,11,['tea','milk','bread','water']),
 shop('convenience','Cửa hàng tiện lợi Bình Minh',1210,8,9,['water','milk','bread','snack','noodles','tea']),
 shop('mallmarket','Thành Tuyên Mall · Siêu thị',1570,16,14,['water','milk','bread','fruit','snack','noodles','tea']),
 shop('mallfood','Thành Tuyên Mall · Ẩm thực',1600,14,13,['rice','pho','tea','water','fruit'])
]);
export const retailById=id=>RETAIL.find(s=>s.id===id);
export function normalizeRetail(raw){
 const r=raw&&typeof raw==='object'?raw:{},inventory={};
 for(const p of PRODUCTS){const n=r.inventory?.[p.id];if(Number.isSafeInteger(n)&&n>0)inventory[p.id]=Math.min(99,n);}
 const receipts=Array.isArray(r.receipts)?r.receipts.flatMap(t=>{
  const s=retailById(t?.shop),q=t?.items;if(!s||!q||typeof q!=='object')return [];
  const items={},unitPrices={};
  for(const id of s.items){const n=q[id];if(Number.isSafeInteger(n)&&n>0&&n<=10){items[id]=n;const base=productById(id).price;const price=t.unitPrices?.[id]??base;if(![0,7,13,25].map(stock=>marketPrice(base,stock)).includes(price))return [];unitPrices[id]=price;}}
  const total=Object.entries(items).reduce((sum,[id,n])=>sum+unitPrices[id]*n,0),rate=[5,10].includes(t.rate)?t.rate:0,discount=Math.floor(total*rate/100),paid=total-discount;
  return total>0&&paid===t.total?[{shop:s.id,items,total:paid,...(t.unitPrices?{unitPrices}:{}),...(rate?{rate,discount}:{})}]:[];
 }).slice(-20):[];
 return {inventory,receipts,market:normalizeMarket(r.market,RETAIL)};
}
export function retailOffer(profile,shopId,id){const s=retailById(shopId),p=productById(id);if(!s?.items.includes(id)||!p)return null;const stock=marketStock(profile?.life?.retail?.market,shopId,id);return {stock,price:marketPrice(p.price,stock),rate:marketRate(stock)};}
export function quoteCart(shopId,cart,profile=null){
 const s=retailById(shopId);if(!s||!cart||typeof cart!=='object'||Array.isArray(cart))return null;
 const entries=Object.entries(cart);if(!entries.length||entries.some(([id,n])=>!s.items.includes(id)||!Number.isSafeInteger(n)||n<1||n>10))return null;
 const unitPrices={};for(const [id,n] of entries){const offer=profile?retailOffer(profile,shopId,id):{price:productById(id).price,stock:36};if(n>offer.stock)return null;unitPrices[id]=offer.price;}
 return {items:Object.fromEntries(entries),total:entries.reduce((sum,[id,n])=>sum+unitPrices[id]*n,0),...(profile?{unitPrices}:{})};
}
export function quoteDiscountedCart(profile,shopId,cart){const q=quoteCart(shopId,cart,profile);if(!q)return null;const rate=retailDiscount(profile),discount=Math.floor(q.total*rate/100);return {...q,total:q.total-discount,rate,discount};}
export function checkout(profile,shopId,cart){
 const q=quoteDiscountedCart(profile,shopId,cart),r=profile.life.retail;
 if(!q)return {ok:false,message:'Giỏ hàng không hợp lệ hoặc vượt tồn kho.'};
 if(!Number.isSafeInteger(profile.cash)||profile.cash<q.total)return {ok:false,message:'Ví không đủ tiền.'};
 if(Object.entries(q.items).some(([id,n])=>(r.inventory[id]||0)+n>99))return {ok:false,message:'Túi đồ đầy (tối đa 99 món mỗi loại).'};
 profile.cash-=q.total;
 for(const [id,n] of Object.entries(q.items)){r.inventory[id]=(r.inventory[id]||0)+n;r.market.stock[shopId][id]-=n;}
 r.receipts.push({shop:shopId,items:q.items,unitPrices:q.unitPrices,total:q.total,...(q.rate?{rate:q.rate,discount:q.discount}:{})});r.receipts=r.receipts.slice(-20);
 return {ok:true,message:'Đã thanh toán '+q.total+' ₫ · Hàng đã vào túi.',total:q.total};
}
export function retailLayout(id){const s=retailById(id);if(!s)return null;const {width:w,depth:d}=s;const restaurant=id==='restaurant'||id==='cafe'||id==='mallfood';const fixtures=[{x:0,z:-d/2+1.1,w:restaurant?5:3.6,d:1.1,kind:'counter'}];if(restaurant){for(const x of [-3.6,3.6])for(const z of [-.2,2.4])fixtures.push({x,z,w:2.1,d:1.8,kind:'table'});}else{for(const x of [-w/2+1.0,w/2-1.0])fixtures.push({x,z:-.2,w:1.05,d:d-3.4,kind:'shelf'});if(id==='supermarket'||id==='mallmarket')for(const x of [-2,2])fixtures.push({x,z:.1,w:1.05,d:4.2,kind:'shelf'});}return {w,d,fixtures,spawn:[0,d/2-1.8],exit:[0,d/2-1],counter:[0,-d/2+2.2]};}
export function retailAllowed(id,x,z,r=0){const s=retailById(id),l=retailLayout(id);if(!s)return false;x-=s.center;return Math.abs(x)<l.w/2-.18-r&&Math.abs(z)<l.d/2-.18-r&&!l.fixtures.some(f=>Math.abs(x-f.x)<f.w/2+r&&Math.abs(z-f.z)<f.d/2+r);}
export function buildRetail(T,scene,part,bake,id){const s=retailById(id),l=retailLayout(id),g=new T.Group();g.name='Retail_'+id;g.position.x=s.center;g.visible=false;scene.add(g);const p=(c,x,y,z,w,h,d)=>part(g,c,x,y,z,w,h,d);const {w,d}=l;
 p(0xd6d4cb,0,-.1,0,w,.2,d);for(let x=-w/2+.5;x<w/2;x+=1)p(0xb1b0aa,x,.006,0,.016,.009,d);for(let z=-d/2+.5;z<d/2;z+=1)p(0xb1b0aa,0,.006,z,w,.009,.016);
 for(const side of [-1,1])p(0xe8e3d9,side*(w/2-.09),1.6,0,.18,3.2,d);p(0xd6ddd9,0,1.6,-d/2+.09,w,3.2,.18);p(0xe6e1d6,0,1.6,d/2-.09,w,3.2,.18);p(0x5e8389,0,1.15,d/2-.20,1.6,2.3,.08);p(0x445f62,0,.025,d/2-.75,1.7,.025,.8);
 for(const f of l.fixtures){if(f.kind==='counter'){p(0x4c716e,f.x,.48,f.z,f.w,.96,f.d);p(0xe6ddca,f.x,.99,f.z,f.w+.05,.10,f.d+.05);p(0x283a40,f.x+.7,1.19,f.z,.35,.36,.30);p(0x96bfc5,f.x+.7,1.21,f.z+.159,.28,.22,.015);for(let i=0;i<3;i++)p(0xffd899,f.x-1+i*.45,1.15,f.z,.27,.25,.26);}
 else if(f.kind==='shelf'){for(const side of [-1,1])p(0x4c6264,f.x,1.0,f.z+side*(f.d/2-.045),f.w,2,.09);for(let row=0;row<4;row++){const y=.18+row*.47;p(0x75918f,f.x,y,f.z,f.w,.07,f.d);for(let j=0;j<Math.floor(f.d/.38);j++){const prod=productById(s.items[(row+j)%s.items.length]);p(prod.color,f.x-.23,y+.18,f.z-f.d/2+.22+j*.38,.27,.28,.26);p(prod.color,f.x+.23,y+.18,f.z-f.d/2+.22+j*.38,.27,.28,.26);}}}
 else{p(0x79604b,f.x,.37,f.z,.38,.72,.38);p(0xbda183,f.x,.76,f.z,1.5,.10,.95);for(const side of [-1,1]){p(0x566b69,f.x+side*.78,.28,f.z,.50,.56,.72);p(0x4d6461,f.x+side*.97,.64,f.z,.12,.62,.72);}p(0xe4dcd2,f.x,.83,f.z,.36,.04,.32);}}
 for(const x of [-w/4,w/4])p(0xf7ebcd,x,3.04,0,.52,.10,d*.55);bake(g,[...g.children]);const light=new T.PointLight(0xfff0d8,24,16,2);light.position.set(0,2.9,0);g.add(light);g.add(new T.HemisphereLight(0xe5efff,0x999087,1.25));return g;}
