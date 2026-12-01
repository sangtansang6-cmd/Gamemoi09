import {PERSONAL_MART_IDS} from './supermarket-catalog.js';
const CAP=Object.freeze({basket:12,cart:36});
export const cartCapacity=mode=>typeof mode==='string'&&Object.hasOwn(CAP,mode)?CAP[mode]:0;
export function cartCount(s){let n=0;for(const id of PERSONAL_MART_IDS)n+=s?.items?.[id]||0;return n;}
export function normalizeMartShopping(raw){
 const mode=cartCapacity(raw?.mode)?raw.mode:null,items={};let left=cartCapacity(mode);
 if(mode)for(const id of PERSONAL_MART_IDS){const n=raw?.items?.[id];if(Number.isSafeInteger(n)&&n>0&&left){const qty=Math.min(n,10,left);items[id]=qty;left-=qty;}}
 const total=cartCount({items}),scanned=Number.isSafeInteger(raw?.scanned)?Math.max(0,Math.min(total,raw.scanned)):0;
 return {mode,items,scanned};
}
