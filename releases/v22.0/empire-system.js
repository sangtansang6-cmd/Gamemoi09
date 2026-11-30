// V22: explicit opt-in automation, using existing validated domain operations.
import {SITES,source,management,budgetAllows} from './business-ledger.js';
import {report} from './business-management.js';
import {scheduled,wage,paySecond} from './employee-system.js';
import {startShift,closeShift,fillShelves,orderGoods,receiveGoods,GOODS,LEVELS as MART_LEVELS} from './supermarket-business.js';
import {startFood,closeFood,orderFood,receiveFood,LEVELS as FOOD_LEVELS} from './food-business.js';
import {RECIPES} from './food-recipes.js';
import {setMotorOpen,orderParts,orderMotor,receiveMotor,motorCatalog,MOTOR_CONFIG} from './motor-business.js';
export const RANKS=Object.freeze(['Chưa khởi nghiệp','Startup','Business Owner','Entrepreneur','Business Director','CEO','Business Tycoon']);
export function normalizeEmpire(raw){const sites={};for(const id of SITES){const s=raw?.sites?.[id];sites[id]={schedule:s?.schedule===true,restock:s?.restock===true};}return {sites};}
export const empire=p=>p.life.empire??(p.life.empire=normalizeEmpire());
export function setEmpireOption(p,id,key,value){if(!SITES.includes(id)||!source(p,id)?.owned||!['schedule','restock'].includes(key)||typeof value!=='boolean')return false;empire(p).sites[id][key]=value;return true;}
export function empireRank(p,r=report(p)){const staff=p.life.employees.staff.length,n=r.owned;return n===6&&r.sites.every(s=>s.level===5)&&r.assets>=1e6?6:n===6&&staff>=30?5:n>=4&&r.profit>=1e5?4:n>=3&&staff>=10?3:n>=2?2:n>=1?1:0;}
export function empireAudit(p){const m=management(p),rows=[];for(const id of SITES){const s=source(p,id),t=m.totals[id],opening=m.openingBalances[id];const revenue=s?.gross??s?.revenue??0;const actualCost=(s?.costSold??s?.expenses??0)+(s?.fees??0);rows.push({id,revenueDifference:revenue-opening.revenue-t.revenue,costDifference:actualCost-opening.cost-opening.fees-t.cost-t.fees,wageDifference:(p.life.employees.siteWages[id]||0)-opening.wages-t.wages,trainingDifference:(p.life.employees.siteTraining[id]||0)-opening.training-t.training});}return rows;}
function canOrder(p,id){const cap=management(p).budgets[id]?.inventory;return Number.isSafeInteger(cap)&&cap>0;}
function refill(p,models,id,s){if(s.delivery||!canOrder(p,id))return false;let result;
 if(id==='supermarket'){if(Object.values(s.stock).reduce((a,b)=>a+b,0)+Object.values(s.warehouse).reduce((a,b)=>a+b,0)>=MART_LEVELS[s.level-1].capacity/2)return false;const g=GOODS.find(g=>(s.stock[g.id]||0)+(s.warehouse[g.id]||0)<3);if(g)result=orderGoods(p,{[g.id]:5});}
 else if(id==='restaurant'||id==='cafe'){const r=RECIPES[id][0],items={};for(const [k,n] of Object.entries(r.items))if((s.stock[k]||0)<n*3)items[k]=n*5;if(Object.keys(items).length&&Object.values(s.stock).reduce((a,b)=>a+b,0)<FOOD_LEVELS[s.level-1].capacity/2)result=orderFood(p,id,items);}
 else if(id==='workshop'){if(s.parts<3)result=orderParts(p,Math.min(10,MOTOR_CONFIG[id].capacity[s.level-1]-s.parts));}
 else if(!s.inventory.length){const e=motorCatalog(models,id)[0];if(e)result=orderMotor(p,models,id,e.index,1);}
 return result?.ok===true;
}
// Invoke once per active gameplay second, before employeeStep. No offline catch-up.
export function empireStep(p,models,hour,notify=()=>{}){let changed=false;const options=empire(p).sites;for(const id of SITES){const s=source(p,id),cfg=options[id];if(!s?.owned||!cfg.schedule)continue;const manager=p.life.employees.staff.find(e=>e.businessId===id&&e.role==='manager'&&scheduled(e,hour));if(!manager){if(id==='supermarket'&&s.shift){closeShift(p);changed=true;}else if((id==='restaurant'||id==='cafe')&&s.shift){closeFood(p,id);changed=true;}else if(s.open&&!s.order){setMotorOpen(p,id,false);changed=true;}continue;}
 const due=Math.ceil((manager.wageUnits+wage(manager))/300)-manager.paidCycle;if(p.cash<due||!budgetAllows(p,id,'personnel',due))continue;
 // A closed venue cannot rely on employeeStep's paid active-shift receiver.
 const closed=!s.shift&&!s.open;
 if(closed&&s.delivery?.remaining===0){if(!paySecond(p,manager))continue;const received=id==='supermarket'?receiveGoods(p):id==='restaurant'||id==='cafe'?receiveFood(p,id):receiveMotor(p,id);if(received.ok){changed=true;notify('Quản lý đã nhận hàng: '+id);}continue;}
 if(cfg.restock&&refill(p,models,id,s)){changed=true;notify('Quản lý đã đặt hàng: '+id);if(closed){paySecond(p,manager);continue;}}
 if(id==='supermarket'&&!s.shift){if(Object.values(s.warehouse).some(n=>n>0)&&fillShelves(p).ok)changed=true;if(startShift(p).ok)changed=true;}
 else if((id==='restaurant'||id==='cafe')&&!s.shift){if(startFood(p,id).ok)changed=true;}
 else if(!['supermarket','restaurant','cafe'].includes(id)&&!s.open){if(setMotorOpen(p,id,true).ok)changed=true;}
 }return changed;}
