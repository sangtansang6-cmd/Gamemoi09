const parts = [
  ['Lốp xe', 'Thay lốp'],
  ['Đèn pha', 'Thay cụm đèn'],
  ['Ắc quy', 'Đổi ắc quy']
];

export const REPAIR_ORDERS = [
  {id:'tire', label:'Xe giao hàng', clue:'Bánh sau bị xẹp, mặt lốp có vết rách.', part:0, salary:490},
  {id:'light', label:'Taxi ca đêm', clue:'Đèn pha bên trái bị vỡ sau va quệt.', part:1, salary:540},
  {id:'battery', label:'Xe khách phố', clue:'Máy kiểm tra báo ắc quy hỏng, các đèn còn nguyên.', part:2, salary:610}
];

export function repairOrder(id) {
  return REPAIR_ORDERS.find(order => order.id === id);
}

export function repairQuestion(career) {
  const order = career?.id === 'mechanic' && repairOrder(career.order);
  if (!order || ![1, 2].includes(career.stage)) return null;
  const repair = career.stage === 2;
  return {
    prompt: repair ? 'Đã xác định bộ phận hỏng: ' + parts[order.part][0] + '. Chọn thao tác phù hợp.' : order.clue,
    choices: parts.map(part => part[repair ? 1 : 0]),
    answer: order.part
  };
}
