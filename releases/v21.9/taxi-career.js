// Player-driven taxi shifts. Separate from the NPC taxi passenger service.
const route=(id,label,pickup,dropoff,pickupName,dropoffName,salary,passenger)=>Object.freeze({
  id,label,salary,passenger,stages:Object.freeze([
    Object.freeze({place:pickup,label:'Đón '+passenger+' tại '+pickupName,mode:'car'}),
    Object.freeze({place:dropoff,label:'Trả '+passenger+' tại '+dropoffName,mode:'car'}),
    Object.freeze({place:'taxi',label:'Về bến taxi và nhận lương',mode:'car'})
  ])
});
export const TAXI_ROUTES=Object.freeze([
  route('binh-minh','Bến taxi → Bình Minh','taxi','residence','bến taxi','Bình Minh',420,'khách An'),
  route('cho-tan-thanh','Cà phê → Chợ Tân Thành','cafe','market','quán cà phê','chợ Tân Thành',380,'khách Mai'),
  route('thanh-tuyen','Ngân hàng → Nhà hàng','bank','restaurant','ngân hàng','nhà hàng',450,'khách Linh'),
  route('song-lo','Công viên → Chung cư Sông Lô','park','apartment','công viên','chung cư Sông Lô',520,'khách Minh')
]);
export const taxiRouteById=id=>TAXI_ROUTES.find(r=>r.id===id);
export function normalizeTaxiCareer(raw){
  const route=taxiRouteById(raw?.route)||TAXI_ROUTES[0];
  const stage=Number.isSafeInteger(raw?.stage)?Math.max(0,Math.min(2,raw.stage)):0;
  const car=stage>0&&Number.isSafeInteger(raw?.car)&&raw.car>=0?raw.car:null;
  return {id:'taxi',route:route.id,stage,car};
}
export function taxiStatus(career){
  if(career?.id!=='taxi')return null;
  const r=taxiRouteById(career.route)||TAXI_ROUTES[0];
  const stage=normalizeTaxiCareer(career).stage;
  return {route:r,phase:['Chờ đón khách','Có khách trên xe','Đã trả khách'][stage],action:['Đón khách','Trả khách','Kết ca taxi'][stage]};
}
