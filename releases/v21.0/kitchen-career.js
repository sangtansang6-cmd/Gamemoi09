import {retailById} from './retail.js';

const tickets = [
  {dish:'Phở bò',drink:'trà nóng',table:1},
  {dish:'Cơm gà',drink:'nước lọc',table:2},
  {dish:'Phở chay',drink:'trà đá',table:3}
];
const tables = [[-1.85,-.2],[1.85,-.2],[1.85,2.4]];
const ticketFor = life => tickets[life.completed.kitchen % tickets.length];
const station = (id,label) => ({place:'restaurant',station:id,label,mode:'foot'});
export const KITCHEN_JOB = {
  id:'kitchen', label:'Đầu bếp & phục vụ', salary:520,
  stages:[station('counter','Nhận phiếu món tại quầy'),station('prep','Soạn khay tại góc bếp'),
    station('table','Mang khay đến bàn khách'),station('counter','Trả phiếu và nhận lương tại quầy')]
};
export function kitchenStation(life,id) {
  const ticket=ticketFor(life);
  const [x,z]=id==='table'?tables[ticket.table-1]:id==='prep'?[-2.45,-3.2]:[.7,-3.2];
  return {point:[retailById('restaurant').center+x,z],...(id==='table'?{label:'Phục vụ bàn '+ticket.table}: {})};
}
export function kitchenQuestion(life) {
  if(life.career?.id!=='kitchen')return null;
  const {stage}=life.career;
  const order=ticketFor(life);
  const detail=order.dish+' · '+order.drink;
  if(stage===0)return {title:'Phiếu gọi món',prompt:'Bàn '+order.table+' gọi '+detail+'.',choices:['Nhận phiếu'],answer:0};
  if(stage===1)return {title:'Góc bếp',prompt:'Phiếu bàn '+order.table+' ghi '+detail+'. Chọn khay khớp cả món và đồ uống.',
    choices:tickets.map(t=>t.dish+' · '+t.drink),answer:tickets.indexOf(order)};
  if(stage===2)return {title:'Bàn '+order.table,prompt:'Khách đang chờ '+detail+'.',choices:['Đặt khay lên bàn'],answer:0};
  return null;
}
