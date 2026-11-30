// Career Life: accurate tracked totals from V21.0, no estimated historical wages.
const count=v=>Number.isSafeInteger(v)&&v>=0?v:0;
const add=(a,b)=>Math.min(Number.MAX_SAFE_INTEGER,a+b);
export function normalizeCareerLedger(raw,completed,ids){
 const source=raw&&typeof raw==='object'?raw:{};
 const byJob=Object.fromEntries(ids.map(id=>{
  const item=source.byJob?.[id];
  const shifts=Math.min(count(item?.shifts),count(completed?.[id]));
  return [id,{shifts,earned:shifts?count(item?.earned):0,cancelled:count(item?.cancelled)}];
 }));
 const recent=Array.isArray(source.recent)?source.recent.filter(r=>r&&ids.includes(r.id)&&['paid','cancelled'].includes(r.kind)&&Number.isSafeInteger(r.pay)&&r.pay>=0&&(r.kind==='paid'?r.pay>0&&byJob[r.id].shifts>0:r.pay===0&&byJob[r.id].cancelled>0)).slice(-24).map(r=>({id:r.id,kind:r.kind,pay:r.pay,detail:typeof r.detail==='string'?r.detail.slice(0,100):'',promoted:r.kind==='paid'&&r.promoted===true})):[]; 
 return {byJob,recent};
}
export function recordCareerEvent(ledger,id,kind,pay,detail='',promoted=false){
 const item=Object.hasOwn(ledger?.byJob||{},id)?ledger.byJob[id]:null;
 if(!item||!['paid','cancelled'].includes(kind)||!Number.isSafeInteger(pay)||(kind==='paid'?pay<=0:pay!==0))return false;
 if(kind==='paid'){item.shifts=add(item.shifts,1);item.earned=add(item.earned,pay);}
 else item.cancelled=add(item.cancelled,1);
 ledger.recent.push({id,kind,pay,detail:String(detail).slice(0,100),promoted:kind==='paid'&&promoted===true});ledger.recent=ledger.recent.slice(-24);return true;
}
export function careerSummary(life,ids){
 let completed=0,tracked=0,earned=0,cancelled=0,professions=0;
 for(const id of ids){const n=count(life.completed?.[id]),s=life.careerLedger?.byJob?.[id];completed=add(completed,n);tracked=add(tracked,count(s?.shifts));earned=add(earned,count(s?.earned));cancelled=add(cancelled,count(s?.cancelled));if(n>0)professions++;}
 return {completed,tracked,earned,cancelled,professions,legacy:Math.max(0,completed-tracked)};
}
