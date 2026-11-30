import {normalizeEmpire} from './empire-system.js';
import {normalizeManagement} from './business-ledger.js';
import {normalizeEmployees} from './employee-system.js';
import {normalizeMotor} from './motor-business.js';
import {normalizeFood} from './food-business.js';
import {normalizeSupermarket} from './supermarket-business.js';
import {USED_MARKET,normalizeUsedMarket} from './used-vehicles.js';
import {ATM_PLACES,atmById,bankQuote} from './banking.js';
import {normalizeCareerLedger,recordCareerEvent} from './career-ledger.js';
import {rankInfo,careerPay} from './career-progression.js';
import {normalizeFarm} from './farming.js';
import {TRANSPORT_PLACES,transportDistrict} from './transport-district.js';
import {FACTORY_PLACE,INDUSTRIAL_JOB,industrialDistrict} from './industrial-district.js';
import {MALL_PLACES,mallDistrict} from './mall-district.js';
import {APARTMENT_PLACE,apartmentDistrict} from './apartment-district.js';
import {LUXURY_PLACE,luxuryDistrict} from './luxury-district.js';
import {CIVIC_PLACES,civicDistrict} from './civic-district.js';
import {normalizeBusiness} from './business.js';
import {normalizeResidents} from './living-city.js';
import {RURAL_LIMIT,RURAL_PLACES,ruralPlace,ruralDistrict,ruralWaterClear,normalizeRural} from './countryside.js';
import {normalizeDaily} from './daily-life.js';
import {normalizePhone} from './phone.js';
import {normalizeWorkshop,workStation} from './workshop.js';
import {normalizeRetail} from './retail.js';
import {normalizeHousing} from './housing.js';
import {TAXI_ROUTES,taxiRouteById,normalizeTaxiCareer} from './taxi-career.js';
import {DELIVERY_ORDERS,deliveryOrderById,normalizeDeliveryCareer} from './delivery-career.js';
import {TRUCK_ROUTES,truckRouteById,normalizeTruckCareer,validTruckStop} from './truck-career.js';
import {REPAIR_ORDERS,repairOrder,repairQuestion} from './mechanic-career.js';
import {BUS_ROUTES,busRouteById,normalizeBusCareer,validBusStop} from './bus-career.js';
import {TRUCK_INDEX,BUS_INDEX} from './vehicle-limits.js';
// Fictional city districts; all currency is local game currency, never real money.
export const ROAD_X=Object.freeze(Array.from({length:12},(_,i)=>-90+i*30));
export const ROAD_Z=Object.freeze(Array.from({length:7},(_,i)=>-90+i*30));
export const WORLD_BOUNDS=Object.freeze({minX:-94,maxX:RURAL_LIMIT,minZ:-95,maxZ:95});
export function insideCity(x,z,r=0){return x>WORLD_BOUNDS.minX+r&&x<WORLD_BOUNDS.maxX-r&&z>WORLD_BOUNDS.minZ+r&&z<WORLD_BOUNDS.maxZ-r&&ruralWaterClear(x,z,r);}
export function expansionDistrict(x,z){const rural=ruralDistrict(x,z);if(rural)return rural;if(x<=94)return null;const civic=civicDistrict(x,z);if(civic)return civic;const apartment=apartmentDistrict(x,z);if(apartment)return apartment;const mall=mallDistrict(x,z);if(mall)return mall;const transport=transportDistrict(x,z);if(transport)return transport;const industrial=industrialDistrict(x,z);if(industrial)return industrial;const luxury=luxuryDistrict(x,z);if(luxury)return luxury;return z<-30?'Khu kho vận Đông Thành':z>30?'Khu dân cư Bình Minh':'Khu thương mại Tân Thành';}
export const PLACES=Object.freeze([
 {id:'bank',label:'Ngân hàng Thành Tuyên',short:'NGÂN HÀNG',x:126,z:-15,bx:135,bz:-15,color:0x498888},
 {id:'racecircuit',label:'Trường đua Sông Lô',short:'TRƯỜNG ĐUA',x:126,z:-75,bx:135,bz:-75,color:0x4e7686},
 {id:'jobs',label:'Trung tâm việc làm',short:'VIỆC LÀM',x:156,z:15,bx:165,bz:15,color:0xe3bd80},
 {id:'warehouse',label:'Kho hàng Đông Thành',short:'KHO ĐÔNG THÀNH',x:186,z:-75,bx:195,bz:-75,color:0xcfa275},
 {id:'depot',label:'Trạm phân phối',short:'PHÂN PHỐI',x:216,z:-45,bx:225,bz:-45,color:0xa9c1bb},
 {id:'cafe',label:'Cà phê Bình Minh',short:'CÀ PHÊ',x:126,z:45,bx:135,bz:45,color:0xbb9373},
 {id:'market',label:'Chợ Tân Thành',short:'CHỢ TÂN THÀNH',x:186,z:15,bx:195,bz:15,color:0xbf9271},
 {id:'taxi',label:'Bến taxi Tân Thành',short:'BẾN TAXI',x:126,z:15,bx:135,bz:15,color:0xb4b7c3},
 {id:'residence',label:'Khu dân cư Bình Minh',short:'BÌNH MINH',x:216,z:75,bx:225,bz:75,color:0xd0bcb0},
 {id:'rental',label:'Phòng trọ Bình Minh',short:'PHÒNG TRỌ',x:156,z:45,bx:165,bz:45,color:0xcdbb9e},
 {id:'house',label:'Nhà phố Bình Minh',short:'NHÀ PHỐ',x:186,z:75,bx:195,bz:75,color:0x9ab2a6},
 {id:'supermarket',label:'Siêu thị Tân Thành',short:'SIÊU THỊ',x:156,z:-15,bx:165,bz:-15,color:0x598c8a},
 {id:'restaurant',label:'Nhà hàng Thành Tuyên',short:'NHÀ HÀNG',x:216,z:15,bx:225,bz:15,color:0xc29766},
 {id:'convenience',label:'Cửa hàng tiện lợi Bình Minh',short:'TIỆN LỢI',x:216,z:45,bx:225,bz:45,color:0x7caa8c},
 {id:'workshop',label:'Gara Đông Thành',short:'GARA SỬA XE',x:156,z:-45,bx:165,bz:-45,color:0x667f86},
 {id:'carshowroom',label:'Showroom ô tô Tân Thành',short:'SHOWROOM Ô TÔ',x:186,z:-15,bx:195,bz:-15,color:0x819ba8},
 {id:'bikeshop',label:'Cửa hàng xe máy Bình Minh',short:'XE MÁY BÌNH MINH',x:126,z:75,bx:135,bz:75,color:0xb08767},
 {id:'customshop',label:'Xưởng độ Đông Thành',short:'XƯỞNG ĐỘ XE',x:216,z:-15,bx:225,bz:-15,color:0x916333},
 {id:'realestate',label:'Văn phòng nhà đất Bình Minh',short:'NHÀ ĐẤT',x:96,z:45,bx:105,bz:45,color:0xa4b5ab},
 {id:'villa',label:'Biệt thự Bình Minh',short:'BIỆT THỰ',x:96,z:75,bx:105,bz:75,color:0xd7c5a2},
 {id:'apartment',label:'Chung cư Sông Lô',short:'CHUNG CƯ',x:96,z:-45,bx:105,bz:-45,color:0xa6bec5},
 {id:'park',label:'Công viên phía đông',short:'CÔNG VIÊN',x:156,z:75,bx:165,bz:75,color:0x719b77},
 ...CIVIC_PLACES,LUXURY_PLACE,APARTMENT_PLACE,...MALL_PLACES,FACTORY_PLACE,...TRANSPORT_PLACES
]);
const CLOTHING={id:'clothes',label:'Tiệm áo Hiên',x:-5.8,z:15};
export const GPS_PLACES=Object.freeze([...PLACES,...ATM_PLACES,USED_MARKET,...RURAL_PLACES,CLOTHING]);
export const placeById=id=>PLACES.find(p=>p.id===id)||atmById(id)||(id===USED_MARKET.id?USED_MARKET:null)||ruralPlace(id)||(id==='clothes'?CLOTHING:null);
import {SHOWROOM_JOB,showroomQuestion,showroomPoint} from './showroom-career.js';
import {KITCHEN_JOB,kitchenStation,kitchenQuestion} from './kitchen-career.js';
import {FARM_JOB,normalizeFarmShift,waitingForCrop,farmShiftTarget} from './farm-career.js';
export const JOBS=Object.freeze([
 {id:'logistics',label:'Nhân viên kho vận',salary:360,stages:[{place:'warehouse',label:'Nhận kiện hàng tại kho',mode:'foot'},{place:'depot',label:'Bàn giao kiện hàng tại trạm phân phối',mode:'foot'},{place:'warehouse',label:'Xác nhận phiếu giao và nhận lương',mode:'foot'}]},
 {id:'taxi',label:'Tài xế taxi',salary:TAXI_ROUTES[0].salary,stages:TAXI_ROUTES[0].stages},
 {id:'cafe',label:'Nhân viên quán cà phê',salary:240,stages:[{place:'cafe',label:'Nhận ca tại quán',mode:'foot'},{place:'market',label:'Lấy nguyên liệu tại chợ',mode:'foot'},{place:'cafe',label:'Giao nguyên liệu và kết ca',mode:'foot'}]},
 {id:'delivery',label:'Nhân viên giao hàng',salary:DELIVERY_ORDERS[0].salary,stages:DELIVERY_ORDERS[0].stages},
 {id:'truck',label:'Tài xế xe tải',salary:TRUCK_ROUTES[0].salary,stages:TRUCK_ROUTES[0].stages},
 {id:'bus',label:'Tài xế xe buýt',salary:BUS_ROUTES[0].salary,stages:BUS_ROUTES[0].stages},
 {id:'mechanic',label:'Thợ sửa xe',salary:480,stages:[{place:'workshop',station:'reception',label:'Nhận phiếu bảo dưỡng tại quầy xanh',mode:'foot'},{place:'workshop',station:'inspection',label:'Kiểm tra xe tại ô xanh dương',mode:'foot'},{place:'workshop',station:'service',label:'Hoàn tất bảo dưỡng tại ô vàng',mode:'foot'},{place:'workshop',station:'reception',label:'Bàn giao phiếu và nhận lương',mode:'foot'}]},
 SHOWROOM_JOB,
 KITCHEN_JOB,
 FARM_JOB,
 INDUSTRIAL_JOB,
 {id:'storeclerk',label:'Nhân viên siêu thị',salary:320,stages:[{place:'supermarket',station:'stock',label:'Kiểm kê hàng ở đầu lối đi',mode:'foot'},{place:'supermarket',station:'shelf',label:'Sắp hàng tại giữa lối đi',mode:'foot'},{place:'supermarket',station:'register',label:'Xác nhận ca tại quầy thu ngân',mode:'foot'}]}
]);
const jobById=id=>JOBS.find(j=>j.id===id);
const amount=v=>Number.isSafeInteger(v)&&v>=0?v:0;
export function normalizeLife(raw){const r=raw&&typeof raw==='object'?raw:{};const j=jobById(r.career?.id);return {empire:normalizeEmpire(r.empire),businessManagement:normalizeManagement(r.businessManagement),employees:normalizeEmployees(r.employees),motorBusiness:normalizeMotor(r.motorBusiness),food:normalizeFood(r.food,normalizeBusiness(r.business)),supermarket:normalizeSupermarket(r.supermarket),usedMarket:normalizeUsedMarket(r.usedMarket),business:normalizeBusiness(r.business),residents:normalizeResidents(r.residents),rural:normalizeRural(r.rural),farm:normalizeFarm(r.farm),daily:normalizeDaily(r.daily),phone:normalizePhone(r.phone),workshop:normalizeWorkshop(r.workshop),retail:normalizeRetail(r.retail),housing:normalizeHousing(r.housing),balance:amount(r.balance),history:Array.isArray(r.history)?r.history.filter(t=>t&&['deposit','withdraw','salary'].includes(t.type)&&Number.isSafeInteger(t.amount)&&t.amount>0).slice(-20).map(t=>({type:t.type,amount:t.amount,detail:String(t.detail||'').slice(0,80),...(atmById(t.channel)?{channel:t.channel}:{})})):[],career:j?.id==='farmhand'?normalizeFarmShift(r.career):j?.id==='taxi'?normalizeTaxiCareer(r.career):j?.id==='delivery'?normalizeDeliveryCareer(r.career):j?.id==='truck'?normalizeTruckCareer(r.career):j?.id==='bus'?normalizeBusCareer(r.career):j?{id:j.id,...(j.id==='mechanic'&&repairOrder(r.career.order)?{order:r.career.order}:{}),stage:Math.max(0,Math.min(j.stages.length-1,amount(r.career.stage)))}:null,completed:Object.fromEntries(JOBS.map(j=>[j.id,amount(r.completed?.[j.id])])),careerLedger:normalizeCareerLedger(r.careerLedger,r.completed,JOBS.map(j=>j.id))};}
export function transfer(profile,type,n,channel='bank'){
 const q=bankQuote(profile,type,n,channel);if(!q.ok)return q;
 const l=profile.life;profile.cash=q.cash;l.balance=q.balance;
 record(l,type,n,(type==='deposit'?'Gửi vào ngân hàng':'Rút về ví')+(channel==='bank'?'':' · '+atmById(channel).label),channel);
 return {ok:true,message:(type==='deposit'?'Đã gửi ':'Đã rút ')+n+' ₫'};
}
function record(l,type,n,detail,channel='bank'){l.history.push({type,amount:n,detail,...(atmById(channel)?{channel}:{})});l.history=l.history.slice(-20);}
export function startCareer(l,id,routeId){if(!jobById(id)||l.career)return false;if(id==='farmhand'){l.career=normalizeFarmShift();}else if(id==='mechanic'){
  const order = routeId === undefined ? REPAIR_ORDERS[amount(l.completed?.mechanic) % REPAIR_ORDERS.length] : repairOrder(routeId);
  if (!order) return false;
  l.career = {id, stage:0, order:order.id};
}else if(id==='taxi'){const r=routeId===undefined?TAXI_ROUTES[amount(l.completed?.taxi)%TAXI_ROUTES.length]:taxiRouteById(routeId);if(!r)return false;l.career=normalizeTaxiCareer({route:r.id,stage:0});}else if(id==='delivery'){const o=routeId===undefined?DELIVERY_ORDERS[amount(l.completed?.delivery)%DELIVERY_ORDERS.length]:deliveryOrderById(routeId);if(!o)return false;l.career=normalizeDeliveryCareer({order:o.id,stage:0});}else if(id==='truck'){const r=routeId===undefined?TRUCK_ROUTES[amount(l.completed?.truck)%TRUCK_ROUTES.length]:truckRouteById(routeId);if(!r)return false;l.career=normalizeTruckCareer({route:r.id,stage:0});}else if(id==='bus'){const r=routeId===undefined?BUS_ROUTES[amount(l.completed?.bus)%BUS_ROUTES.length]:busRouteById(routeId);if(!r)return false;l.career=normalizeBusCareer({route:r.id,stage:0});}else l.career={id,stage:0};return true;}
function activeJob(l){const j=jobById(l.career?.id);if(j?.id==='mechanic'){const order=repairOrder(l.career.order);return order?{...j,salary:order.salary}:j;}const route=j?.id==='taxi'?(taxiRouteById(l.career.route)||TAXI_ROUTES[0]):j?.id==='delivery'?(deliveryOrderById(l.career.order)||DELIVERY_ORDERS[0]):j?.id==='truck'?(truckRouteById(l.career.route)||TRUCK_ROUTES[0]):j?.id==='bus'?(busRouteById(l.career.route)||BUS_ROUTES[0]):null;return route?{...j,...route,id:j.id,label:j.label}:j;}
export function careerContract(l){const j=activeJob(l);if(!j)return null;return {id:j.id,label:j.label,base:j.salary,pay:careerPay(l,j.id,j.salary),stage:l.career.stage,total:j.stages.length,rank:rankInfo(l,j.id).name};}
export function cancelCareer(l){const j=activeJob(l);if(!j)return false;recordCareerEvent(l.careerLedger,j.id,'cancelled',0,j.label);l.career=null;return true;}
export function careerTarget(l){const j=activeJob(l),s=j?.stages[l.career.stage];return s?{...placeById(s.place),label:s.label,mode:s.mode,room:s.station?s.place:null,station:s.station||null,...(j.id==='kitchen'?kitchenStation(l,s.station):{point:j.id==='showroom'?showroomPoint(l,s.station):s.station?workStation(s.place,s.station):null}),...(j.id==='farmhand'?farmShiftTarget(l):{}),job:j.label,stage:l.career.stage,total:j.stages.length}:null;}
export function canWork(l,{x,z,driving,bike=false,speed=0,room=null,car=null}){const g=careerTarget(l);if(!g||waitingForCrop(l))return false;if(l.career.id==='truck')return !room&&Math.hypot(g.x-x,g.z-z)<=5&&validTruckStop({car,driving,bike,speed});if(l.career.id==='bus')return !room&&Math.hypot(g.x-x,g.z-z)<=5&&validBusStop({car,driving,bike,speed});if(l.career.id==='taxi'&&(car===TRUCK_INDEX||car===BUS_INDEX))return false;if(l.career.id==='taxi'&&l.career.car!=null&&car!==l.career.car)return false;if(g.room)return room===g.room&&!driving&&Math.hypot(g.point[0]-x,g.point[1]-z)<=1.25;return Boolean(!room&&Math.hypot(g.x-x,g.z-z)<=3.3&&(g.mode==='car'?driving&&!bike&&Math.abs(speed)<.5:!driving));}
export function advanceCareer(profile,state){const l=profile.life;if(!canWork(l,state))return {ok:false};const question=kitchenQuestion(l)||showroomQuestion(l)||repairQuestion(l.career);
  if(question && state.choice!==question.answer)return {ok:false};
  const j=activeJob(l);if(l.career.stage+1<j.stages.length){if(j.id==='taxi'&&l.career.stage===0&&Number.isSafeInteger(state.car)&&state.car>=0)l.career.car=state.car;l.career.stage++;return {ok:true,reward:0,next:careerTarget(l)};}const before=rankInfo(l,j.id),pay=careerPay(l,j.id,j.salary);if(pay===null||!Number.isSafeInteger(profile.cash)||profile.cash<0||!Number.isSafeInteger(profile.cash+pay)||!Number.isSafeInteger(l.completed[j.id]+1))return {ok:false};const route=j.id==='taxi'?(taxiRouteById(l.career.route)||TAXI_ROUTES[0]):j.id==='delivery'?(deliveryOrderById(l.career.order)||DELIVERY_ORDERS[0]):j.id==='truck'?(truckRouteById(l.career.route)||TRUCK_ROUTES[0]):j.id==='bus'?(busRouteById(l.career.route)||BUS_ROUTES[0]):null;const order=j.id==='mechanic'&&repairOrder(l.career.order);const detail=order?j.label+' · '+order.label:route?j.label+' · '+route.label:j.label;profile.cash+=pay;l.completed[j.id]++;l.career=null;record(l,'salary',pay,detail);const after=rankInfo(l,j.id),promoted=after.index>before.index;recordCareerEvent(l.careerLedger,j.id,'paid',pay,detail,promoted);return {ok:true,reward:pay,xp:100,rank:after.name,promoted};}
export function expansionBlocks(){return Array.from({length:5},(_,i)=>105+i*30).flatMap(x=>Array.from({length:6},(_,j)=>({x,z:-75+j*30,kind:expansionDistrict(x,-75+j*30),facility:PLACES.find(p=>p.bx===x&&p.bz===-75+j*30)||null})));}
export const EXTRA_LAMPS=Object.freeze(expansionBlocks().map(({x,z})=>({x:x+9.25,z:z+11,y:3.31})));
