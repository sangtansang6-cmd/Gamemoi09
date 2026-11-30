import {BUS_INDEX} from './vehicle-limits.js';

// Fictional arcade bus work. Passengers are a visual/gameplay state, not a real
// transport simulation; the wage is paid only once after the final stop.
export const BUS_SPEC=Object.freeze({name:'Thành Tuyên City Bus',bus:true,color:0x237f84,price:0,paintIndex:2,max:72/3.6,acceleration:3.2,brake:7.8,grip:.78,mass:6200});
const route=(id,label,stops,salary)=>Object.freeze({id,label,salary,stops:Object.freeze(stops.map(s=>Object.freeze(s))),stages:Object.freeze(stops.map((s,i)=>Object.freeze({place:s.place,label:s.label,mode:'bus',stop:i}))) });
export const BUS_ROUTES=Object.freeze([
 route('binh-minh-loop','Bến xe → Bình Minh → Bến xe',[
  {place:'busstation',label:'Nhận tuyến và đón khách tại bến xe'},
  {place:'residence',label:'Trả khách tại khu dân cư Bình Minh'},
  {place:'cafe',label:'Đón khách tại Cà phê Bình Minh'},
  {place:'busstation',label:'Về bến xe, bàn giao ca và nhận lương'}
 ],560),
 route('song-lo-loop','Bến xe → Ga Sông Lô → Bến xe',[
  {place:'busstation',label:'Nhận tuyến và đón khách tại bến xe'},
  {place:'railstation',label:'Trả khách tại nhà ga Sông Lô'},
  {place:'market',label:'Đón khách tại chợ Tân Thành'},
  {place:'busstation',label:'Về bến xe, bàn giao ca và nhận lương'}
 ],620),
 route('dong-thanh-loop','Bến xe → Kho Đông Thành → Bến xe',[
  {place:'busstation',label:'Nhận tuyến và đón khách tại bến xe'},
  {place:'warehouse',label:'Trả khách tại kho Đông Thành'},
  {place:'depot',label:'Đón khách tại trạm phân phối'},
  {place:'busstation',label:'Về bến xe, bàn giao ca và nhận lương'}
 ],680),
 route('civic-loop','Bến xe → Trung tâm việc làm → Bến xe',[
  {place:'busstation',label:'Nhận tuyến và đón khách tại bến xe'},
  {place:'jobs',label:'Trả khách tại trung tâm việc làm'},
  {place:'park',label:'Đón khách tại công viên phía đông'},
  {place:'busstation',label:'Về bến xe, bàn giao ca và nhận lương'}
 ],590)
]);
export const busRouteById=id=>BUS_ROUTES.find(r=>r.id===id);
export function normalizeBusCareer(raw){
 const route=busRouteById(raw?.route)||BUS_ROUTES[0];
 const stage=Number.isSafeInteger(raw?.stage)?Math.max(0,Math.min(route.stages.length-1,raw.stage)):0;
 return {id:'bus',route:route.id,stage};
}
export function busStatus(career){
 if(career?.id!=='bus')return null;
 const c=normalizeBusCareer(career),route=busRouteById(c.route)||BUS_ROUTES[0];
 const passengers=[0,5,9,0][c.stage]??0;
 return {route,stage:c.stage,passengers,phase:['Chờ đón khách','Đang chở khách','Đang đón khách mới','Đã về bến'][c.stage],action:['Mở cửa đón khách','Mở cửa trả khách','Mở cửa đón khách','Bàn giao ca & nhận lương'][c.stage]};
}
export function validBusStop({car,driving,bike=false,speed=0}={}){
 return car===BUS_INDEX&&driving===true&&!bike&&Number.isFinite(speed)&&Math.abs(speed)<.5;
}
export function busDriveSpec(spec,career){
 const s=busStatus(career);return spec?.bus&&s?.passengers>0?{...spec,mass:spec.mass+900,acceleration:spec.acceleration*.84,brake:spec.brake*.94}:spec;
}
