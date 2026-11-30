// Fictional gameplay stamina, not real-world nutrition or health advice.
import {productById} from './retail.js';
const clamp=v=>Math.max(0,Math.min(100,v));
const RECOVERY=Object.freeze({water:14,milk:20,bread:24,fruit:22,rice:36,pho:36,tea:15,snack:14,noodles:26});
export function normalizeDaily(raw){return {energy:Number.isFinite(raw?.energy)?clamp(raw.energy):100};}
export function itemEnergy(id){return Object.hasOwn(RECOVERY,id)?RECOVERY[id]:0;}
export function useFood(profile,id){const item=productById(id),gain=itemEnergy(id),daily=profile.life.daily,inv=profile.life.retail.inventory;
 if(!item||!gain||!Number.isSafeInteger(inv[id])||inv[id]<1)return {ok:false,message:'Không có vật phẩm này trong túi.'};
 const before=daily.energy;if(before>=100)return {ok:false,message:'Năng lượng game đã đầy. Vật phẩm vẫn còn trong túi.'};
 daily.energy=clamp(before+gain);if(--inv[id]===0)delete inv[id];return {ok:true,message:'Đã dùng '+item.label+' · Năng lượng '+Math.round(daily.energy)+'%.'};
}
export function stepDaily(daily,dt,{sprinting=false,moving=false,seated=false,driving=false,transition=false,detached=false}={}){
 if(!Number.isFinite(dt)||dt<=0||driving||transition||detached)return;
 const rate=sprinting&&moving?-1.6:seated&&!moving?3.0:!moving?.65:0;
 daily.energy=clamp(daily.energy+rate*dt);
}
export function sprintFactor(daily){return .56+.44*clamp(daily.energy/35*100)/100;}
export function restoreDaily(daily){daily.energy=100;}
