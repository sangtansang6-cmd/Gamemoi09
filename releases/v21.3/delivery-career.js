// Fictional delivery shifts; payment comes only after all three NPC handoffs.
const order=(id,label,pickup,dropoff,salary,parcel,recipient)=>Object.freeze({
  id,label,salary,parcel,recipient,stages:Object.freeze([
    Object.freeze({place:pickup,label:'Nhận '+parcel+' · '+label.split(' → ')[0],mode:'foot'}),
    Object.freeze({place:dropoff,label:'Giao '+parcel+' cho '+recipient,mode:'foot'}),
    Object.freeze({place:pickup,label:'Về '+label.split(' → ')[0]+' xác nhận đơn',mode:'foot'})
  ])
});
export const DELIVERY_ORDERS=Object.freeze([
  order('binh-minh','Chợ Tân Thành → Bình Minh','market','residence',300,'túi hàng','chị Hương'),
  order('dong-thanh','Kho Đông Thành → Trạm phân phối','warehouse','depot',360,'kiện hàng','anh Hải'),
  order('song-lo','Siêu thị → Chung cư Sông Lô','supermarket','apartment',420,'giỏ nhu yếu phẩm','chị Ngọc'),
  order('quan-ca-phe','Quán cà phê → Công viên','cafe','park',340,'hộp đồ uống','anh Minh'),
  order('thanh-tuyen','Nhà hàng → Trung tâm việc làm','restaurant','jobs',390,'suất ăn','anh Hùng')
]);
export const deliveryOrderById=id=>DELIVERY_ORDERS.find(o=>o.id===id);
export function normalizeDeliveryCareer(raw){
  const order=deliveryOrderById(raw?.order)||DELIVERY_ORDERS[0];
  const stage=Number.isSafeInteger(raw?.stage)?Math.max(0,Math.min(raw.stage,2)):0;
  return {id:'delivery',order:order.id,stage};
}
export function deliveryStatus(career){
  if(career?.id!=='delivery')return null;
  const c=normalizeDeliveryCareer(career),order=deliveryOrderById(c.order);
  return {order,stage:c.stage,carrying:c.stage===1,phase:['Chờ lấy hàng','Đang vận chuyển','Đã giao hàng'][c.stage],action:['Nhận kiện hàng','Bàn giao hàng','Xác nhận & nhận lương'][c.stage]};
}
