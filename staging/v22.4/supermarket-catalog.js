// V22.4: exactly the 24 business SKUs. Legacy fruit remains accepted by retail for old receipts.
const rows=[
 ['water','Nước suối',12,0x73b9dd,'bottle'],['soda','Nước ngọt',17,0xbd4543,'bottle'],['milk','Sữa hộp',18,0xe6ded3,'box'],['bottledtea','Trà đóng chai',15,0x77995a,'bottle'],['juice','Nước cam',20,0xf0a044,'box'],['yogurt','Sữa chua',14,0xf1e3cb,'can'],
 ['noodles','Mì gói',14,0xd16456,'box'],['bread','Bánh mì',22,0xc99d57,'box'],['grain','Gạo',40,0xe1c9a4,'box'],['eggs','Trứng',24,0xc3a47e,'box'],['sausage','Xúc xích',23,0xac6d52,'box'],['canned','Thịt hộp',35,0x9bafb9,'can'],
 ['snack','Bánh snack',16,0xd48c49,'box'],['cookies','Bánh quy',25,0xb99366,'box'],['candy','Kẹo',9,0xc8729e,'box'],['chocolate','Chocolate',28,0x774b3a,'box'],['apple','Táo',30,0xc84942,'fruit'],['orange','Cam',25,0xe39a35,'fruit'],
 ['banana','Chuối',17,0xe2c34f,'fruit'],['greens','Rau xanh',15,0x659957,'fruit'],['tissue','Khăn giấy',20,0xe0d4bc,'box'],['shampoo','Dầu gội',48,0x597db1,'bottle'],['soap','Xà phòng',23,0x8fbb9e,'box'],['sanitizer','Nước rửa tay',32,0x72afb7,'bottle']
];
export const MART_CATALOG=Object.freeze(rows.map(([id,label,price,color,shape])=>Object.freeze({id,label,price,color,shape})));
export const MART_IDS=Object.freeze(MART_CATALOG.map(g=>g.id));
export const PERSONAL_MART_IDS=Object.freeze([...MART_IDS,'fruit']);
export const MART_GROUPS=Object.freeze([
 Object.freeze({id:'cold',label:'Đồ uống và tủ mát',point:Object.freeze([-3.65,0]),items:Object.freeze(MART_IDS.slice(0,6))}),
 Object.freeze({id:'food',label:'Thực phẩm đóng gói',point:Object.freeze([-.85,0]),items:Object.freeze(MART_IDS.slice(6,12))}),
 Object.freeze({id:'snacks',label:'Bánh kẹo và trái cây',point:Object.freeze([.85,0]),items:Object.freeze(MART_IDS.slice(12,18))}),
 Object.freeze({id:'home',label:'Rau củ và đồ gia dụng',point:Object.freeze([3.65,0]),items:Object.freeze(MART_IDS.slice(18,24))})
]);
export const MART_CART_POINT=Object.freeze([0,3.3]);
export function shoppingPoint(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return null;
 x-=1150;
 if(Math.hypot(x-MART_CART_POINT[0],z-MART_CART_POINT[1])<.72)return 'cart';
 for(const g of MART_GROUPS)if(Math.hypot(x-g.point[0],z-g.point[1])<.68)return g.id;
 return null;
}
export function shelfStock(profile,id){
 const s=profile?.life?.supermarket;
 const value=s?.owned?s.stock?.[id]:profile?.life?.retail?.market?.stock?.supermarket?.[id];
 return Number.isSafeInteger(value)&&value>=0?Math.min(value,3000):0;
}
export function displayLimit(quality){return quality==='low'?4:quality==='high'?12:quality==='ultra'?16:8;}
export function displayCount(stock,quality){return Number.isSafeInteger(stock)&&stock>0?Math.min(stock,displayLimit(quality)):0;}
