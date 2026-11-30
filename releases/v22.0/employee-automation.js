import {isOpen,site,scheduled,paySecond,taskDone} from './employee-system.js';
import {tickMart,scan,checkoutMart,fillShelves,receiveGoods} from './supermarket-business.js';
import {tickFood,cookFood,serveFood,payFood,receiveFood} from './food-business.js';
import {recipe} from './food-recipes.js';
import {tickMotor,acceptMotor,finishMotor,rejectMotor,receiveMotor} from './motor-business.js';
const IDS=['supermarket','restaurant','cafe','carshowroom','bikeshop','workshop'];
const idle={delivery:false};
export function employeeStep(p,models,hour,local,notify=()=>{}){
 const s=p.life.employees;let changed=false;const active=new Set();
 for(const e of s.staff){const was=e.status;const business=site(p,e.businessId);if(!business?.owned){e.status='unassigned';continue;}if(!isOpen(p,e.businessId)||!scheduled(e,hour)){e.status='idle';continue;}if(!paySecond(p,e)){e.status='unpaid';if(was!=='unpaid')notify('Không đủ tiền lương: '+e.name);continue;}e.status='working';changed=true;active.add(e.businessId);if(e.cooldown>0)e.cooldown--;}
 // Single clock for local and remote customer progression; delivery clocks remain separate.
 for(const id of IDS){if(!active.has(id)&&id!==local)continue;if(id==='supermarket'){const b=site(p,id),gross=b.gross,shift=b.shift;tickMart(p,idle);if(b.gross!==gross||shift&&!b.shift)changed=true;}else if(id==='restaurant'||id==='cafe'){if(tickFood(p,id,idle).length)changed=true;}else if(tickMotor(p,models,id,{customers:true,delivery:false}))changed=true;}
 for(const e of s.staff){if(e.status!=='working'||e.cooldown||!isOpen(p,e.businessId))continue;const id=e.businessId,b=site(p,id);let result;
 if(e.role==='manager'&&p.life.empire?.sites?.[id]?.schedule&&b.delivery?.remaining===0){result=id==='supermarket'?receiveGoods(p):id==='restaurant'||id==='cafe'?receiveFood(p,id):receiveMotor(p,id);}
 else if(id==='supermarket'){if(e.role==='stock'||e.role==='retail')result=fillShelves(p);else if(e.role==='receiver'&&b.delivery?.remaining===0)result=receiveGoods(p);else if(e.role==='cashier'||e.role==='manager'){const q=b.shift?.queue[0];if(q){if(q.scanned<q.qty)result=scan(p);else result=checkoutMart(p);}}}
 else if(id==='restaurant'||id==='cafe'){const orders=b.shift?.orders||[];if(e.role==='chef'||e.role==='barista'){const o=orders.find(x=>x.phase==='waiting');if(o)result=cookFood(p,id,o.id,recipe(id,o.recipe).items);}else if(e.role==='waiter'){const o=orders.find(x=>x.phase==='ready');if(o)result=serveFood(p,id,o.id);}else if(e.role==='cashier'||e.role==='manager'){const o=orders.find(x=>x.phase==='served');if(o)result=payFood(p,id,o.id);}else if(e.role==='receiver'&&b.delivery?.remaining===0)result=receiveFood(p,id);}
 else if(e.role==='receiver'&&b.delivery?.remaining===0)result=receiveMotor(p,id);else if(e.role==='manager'||(id==='workshop'?['mechanic','custom'].includes(e.role):['bike','car'].includes(e.role))){const phase=b.order?.phase;if(phase==='waiting'){result=acceptMotor(p,models,id);if(!result.ok&&id!=='workshop')rejectMotor(p,id);}else if(phase==='ready'||phase==='accepted')result=finishMotor(p,models,id);}
 if(result?.ok){taskDone(p,e);changed=true;if(e.tasks%10===0)notify(e.name+' đã hoàn thành '+e.tasks+' công việc.');}}
 return changed;
}
