// Fictional retail supply and demand; no real payments.
export const STOCK_MAX=36,STOCK_INITIAL=24,RESTOCK_MINUTES=120,RESTOCK_UNITS=6;
const validStock=n=>Number.isSafeInteger(n)&&n>=0&&n<=STOCK_MAX;
export function normalizeMarket(raw,shops){
 const stock=Object.fromEntries(shops.map(s=>[s.id,Object.fromEntries(s.items.map(id=>[id,validStock(raw?.stock?.[s.id]?.[id])?raw.stock[s.id][id]:STOCK_INITIAL]))]));
 const elapsed=Number.isFinite(raw?.elapsed)&&raw.elapsed>=0&&raw.elapsed<RESTOCK_MINUTES?raw.elapsed:0;
 return {stock,elapsed};
}
export function marketStock(market,shop,id){const n=market?.stock?.[shop]?.[id];return validStock(n)?n:STOCK_INITIAL;}
export function marketRate(stock){return stock<=6?125:stock<=12?110:stock>24?90:100;}
export function marketPrice(base,stock){return Math.max(1,Math.round(base*marketRate(stock)/100));}
export function restockMarket(market,minutes){
 if(!market||!Number.isFinite(minutes)||minutes<=0)return false;
 const elapsed=market.elapsed+Math.min(minutes,1440*30),cycles=Math.floor(elapsed/RESTOCK_MINUTES);market.elapsed=elapsed%RESTOCK_MINUTES;
 if(!cycles)return false;
 for(const items of Object.values(market.stock))for(const id of Object.keys(items))items[id]=Math.min(STOCK_MAX,items[id]+cycles*RESTOCK_UNITS);
 return true;
}
