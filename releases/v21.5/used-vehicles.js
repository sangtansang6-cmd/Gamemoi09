// NPC used-vehicle market, fictional money. Stable catalog indices; one car per model.
import {VEHICLE_COUNT} from './vehicle-limits.js';
export const USED_MARKET=Object.freeze({id:'usedmarket',label:'Chợ xe cũ Tân Thành',short:'XE CŨ',x:186,z:-9,bx:195,bz:-15,color:0x348676});
const indexOK=i=>Number.isInteger(i)&&i>=0&&i<VEHICLE_COUNT;
const conditionOK=n=>Number.isInteger(n)&&n>=0&&n<=100;
const moneyOK=n=>Number.isSafeInteger(n)&&n>=0;
const fail=message=>({ok:false,message});
export function normalizeUsedMarket(raw){
 const stock={};for(let i=0;i<VEHICLE_COUNT;i++){const c=raw?.stock?.[i];if(c===null||conditionOK(c))stock[i]=c;}
 const history=Array.isArray(raw?.history)?raw.history.filter(t=>t&&['buy','sell'].includes(t.type)&&indexOK(t.index)&&conditionOK(t.condition)&&moneyOK(t.amount)&&t.amount>0).slice(-30).map(({type,index,condition,amount})=>({type,index,condition,amount})):[];
 return {stock,history};
}
export function marketEligible(model,index){return indexOK(index)&&index!==0&&!!model&&!model.truck&&!model.bus&&!model.spectral&&Number.isSafeInteger(model.price)&&model.price>0;}
export function usedStock(life,index){
 if(!indexOK(index))return null;
 const stock=life?.usedMarket?.stock||{};
 return Object.hasOwn(stock,index)?stock[index]:65+(index*7)%24;
}
export function usedPrice(base,condition,type){
 if(!Number.isSafeInteger(base)||base<=0||!conditionOK(condition)||!['buy','sell'].includes(type))return null;
 // Integer arithmetic: buy 65–90%, sell 30–60%. Even fully repaired resale < lowest buy.
 const percent=type==='buy'?65+Math.floor(condition/4):30+Math.floor(condition*3/10);
 return Math.max(1,Number(BigInt(base)*BigInt(percent)/100n));
}
export function usedQuote(profile,models,index,type){
 const model=models?.[index],market=profile?.life?.usedMarket;
 if(!marketEligible(model,index)||!market||!Array.isArray(profile.owned)||!moneyOK(profile.cash))return fail('Xe hoặc dữ liệu không hợp lệ.');
 if(type==='buy'){
  if(profile.owned.includes(index))return fail('Bạn đã sở hữu mẫu xe này.');
  const condition=usedStock(profile.life,index);if(!conditionOK(condition))return fail('Xe đã hết hàng.');
  const amount=usedPrice(model.price,condition,type);
  return {ok:true,type,index,condition,amount,affordable:profile.cash>=amount};
 }
 if(type!=='sell'||!profile.owned.includes(index))return fail('Bạn chưa sở hữu mẫu xe này.');
 if(profile.car===index)return fail('Hãy đổi sang xe khác trước khi bán.');
 if(profile.life.housing?.garage?.car===index)return fail('Hãy lấy xe khỏi gara trước khi bán.');
 if(profile.life.career||profile.taxiTrip)return fail('Hãy kết thúc ca nghề nghiệp/chuyến taxi trước khi bán xe.');
 const condition=profile.life.workshop?.condition?.[index]??100;
 if(!conditionOK(condition))return fail('Tình trạng xe không hợp lệ.');
 const amount=usedPrice(model.price,condition,type);
 if(!moneyOK(profile.cash+amount))return fail('Ví đã đạt giới hạn.');
 return {ok:true,type,index,condition,amount,affordable:true};
}
export function tradeUsedVehicle(profile,models,index,type,expected){
 const q=usedQuote(profile,models,index,type);if(!q.ok)return q;
 if(!expected||expected.type!==q.type||expected.index!==q.index||expected.amount!==q.amount||expected.condition!==q.condition)return fail('Báo giá đã thay đổi. Hãy kiểm tra lại.');
 if(!q.affordable)return fail('Ví không đủ tiền.');
 const market=profile.life.usedMarket,workshop=profile.life.workshop;
 if(!workshop?.condition||!market.stock||!Array.isArray(market.history))return fail('Dữ liệu gara chưa sẵn sàng.');
 // A used purchase starts with its quoted condition; old cosmetic entitlements on sold cars do not transfer.
 for(const key of ['condition','styles','accessories','extras','extraUnlocks'])if(workshop[key])delete workshop[key][index];
 if(profile.vehicle?.rgbByCar)delete profile.vehicle.rgbByCar[index];
 if(type==='buy'){
  profile.cash-=q.amount;profile.owned.push(index);market.stock[index]=null;
  if(q.condition<100)workshop.condition[index]=q.condition;
 }else{
  profile.cash+=q.amount;profile.owned=profile.owned.filter(i=>i!==index);market.stock[index]=q.condition;
 }
 market.history.push({type,index,condition:q.condition,amount:q.amount});market.history=market.history.slice(-30);
 return {ok:true,amount:q.amount,condition:q.condition,message:(type==='buy'?'Đã mua ':'Đã bán ')+models[index].name+' · '+q.amount+' ₫'};
}
export function usedListings(profile,models,type){return models.flatMap((m,i)=>{const q=usedQuote(profile,models,i,type);return q.ok?[q]:[];});}
