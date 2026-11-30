import {TRUCK_INDEX} from './vehicle-limits.js';
export const TRUCK_SPEC=Object.freeze({name:'Đông Thành Tải 1.5T',truck:true,color:0x315d6f,price:0,paintIndex:1,max:90/3.6,acceleration:3.8,brake:8.4,grip:.82,mass:2800});
const route=(id,label,from,to,cargo,weight,salary)=>Object.freeze({id,label,cargo,weight,salary,stages:Object.freeze([
 Object.freeze({place:from,label:'Nhận '+cargo+' · '+label.split(' → ')[0],mode:'truck'}),
 Object.freeze({place:to,label:'Bàn giao '+cargo+' · '+label.split(' → ')[1],mode:'truck'}),
 Object.freeze({place:from,label:'Quay về trả phiếu vận tải',mode:'truck'})
])});
export const TRUCK_ROUTES=Object.freeze([
 route('factory-depot','Nhà máy Đông Thành → Trạm phân phối','factory','depot','hàng đóng pallet',1100,680),
 route('warehouse-market','Kho Đông Thành → Chợ Tân Thành','warehouse','market','nông sản đóng thùng',750,590),
 route('depot-supermarket','Trạm phân phối → Siêu thị Tân Thành','depot','supermarket','hàng tiêu dùng',900,640),
 route('warehouse-rail','Kho Đông Thành → Nhà ga Sông Lô','warehouse','railstation','kiện hàng vận tải',1250,720)
]);
export const truckRouteById=id=>TRUCK_ROUTES.find(r=>r.id===id);
export function normalizeTruckCareer(raw){const r=truckRouteById(raw?.route)||TRUCK_ROUTES[0];return {id:'truck',route:r.id,stage:Number.isSafeInteger(raw?.stage)?Math.max(0,Math.min(2,raw.stage)):0};}
export function truckStatus(career){if(career?.id!=='truck')return null;const c=normalizeTruckCareer(career),route=truckRouteById(c.route);return {route,stage:c.stage,loaded:c.stage===1,phase:['Chờ nhận hàng','Đang chở hàng','Đã bàn giao'][c.stage],action:['Nhận hàng tại kho','Bàn giao hàng','Trả phiếu & nhận lương'][c.stage]};}
export function validTruckStop({car,driving,bike=false,speed=0}={}){return car===TRUCK_INDEX&&driving===true&&!bike&&Number.isFinite(speed)&&Math.abs(speed)<.5;}
export function truckDriveSpec(spec,career){return spec?.truck&&truckStatus(career)?.loaded?{...spec,mass:3000,acceleration:spec.acceleration*.82,brake:spec.brake*.92}:spec;}
