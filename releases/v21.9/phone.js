// CityOS local NPC messaging. No network, real contacts or external messaging.
export const CONTACTS=Object.freeze([
 {id:'businesscenter',name:'Business Center',role:'Kế toán doanh nghiệp',welcome:'Xem báo cáo tại trung tâm hành chính Thành Tuyên.',options:[]},
 {id:'minh',name:'Minh',role:'Bạn bè · Cốt truyện',welcome:'Chào bạn! Nếu cần biết bước tiếp theo trong câu chuyện, cứ nhắn mình.',options:[['story','Hỏi về cốt truyện'],['hello','Chào Minh']]},
 {id:'ha',name:'Hạ',role:'Tiệm áo Hiên',welcome:'Tiệm áo luôn chào đón bạn. Ghé xem trang phục mới nhé!',options:[['clothes','Hỏi về trang phục']]},
 {id:'lan',name:'Lan',role:'Cà phê Bình Minh',welcome:'Khi rảnh, ghé quán cà phê Bình Minh nhé.',options:[['cafe','Hỏi địa chỉ quán'],['hello','Chào Lan']]},
 {id:'jobs',name:'Trung tâm việc làm',role:'Điều phối nghề nghiệp',welcome:'Bạn có thể chọn nghề và nhận lương sau khi hoàn thành đủ các chặng.',options:[['work','Hỏi về ca làm']]},
 {id:'warehouse',name:'Kho hàng Đông Thành',role:'Điều phối giao hàng',welcome:'Kho có việc vận chuyển và giao hàng. Hãy xem trung tâm việc làm.',options:[['delivery','Hỏi công việc giao hàng']]},
 {id:'bank',name:'Thành Tuyên Bank',role:'Thông báo tài khoản ảo',welcome:'Đây là hộp thư ngân hàng trong game. Không dùng tiền thật.',options:[['balance','Hỏi số dư']]},
 {id:'festival',name:'Ban lễ hội',role:'Sự kiện thành phố',welcome:'Nhắn tin hỏi lịch lễ hội hoặc đến trung tâm việc làm để nhận hoạt động.',options:[['festival','Hỏi lịch lễ hội']]},
 {id:'restaurant',name:'Nhà hàng Thành Tuyên',role:'Thông báo nguyên liệu',welcome:'Gặp anh Dũng tại nhà hàng để nhận nguyên liệu.',options:[]},
 {id:'mart',name:'Tân Thành Mart',role:'Thông báo giao hàng',welcome:'Đơn hàng sẽ được thông báo khi xe tới. Hãy gặp anh Dũng để nhận hàng.',options:[['mart','Hỏi cách nhận hàng']]},
 {id:'carshowroom',name:'Tân Thành Luxury Auto',role:'Giao xe thương mại',welcome:'Gặp anh Dũng tại showroom để nhận xe.',options:[]},
 {id:'bikeshop',name:'Bình Minh Motor',role:'Giao xe thương mại',welcome:'Gặp anh Dũng tại cửa hàng để nhận xe.',options:[]},
 {id:'workshop',name:'Gara Đông Thành',role:'Dịch vụ phương tiện',welcome:'Đưa xe đến gara để kiểm tra tình trạng và sử dụng dịch vụ bảo dưỡng.',options:[['repair','Hỏi tình trạng xe']]}
]);
export const contactById=id=>CONTACTS.find(c=>c.id===id);
const LIMIT=96;
const clean=s=>typeof s==='string'?s.trim().slice(0,400):'';
const time=t=>Number.isFinite(t)?((Math.floor(t)%1440)+1440)%1440:null;
export function normalizePhone(raw){
 if(!raw||!Array.isArray(raw.messages))return {next:CONTACTS.length+1,messages:CONTACTS.map((c,i)=>({id:i+1,contact:c.id,from:'npc',text:c.welcome,read:false,minute:null}))};
 const seen=new Set(),messages=[];
 for(const m of raw.messages.slice(-LIMIT)){if(!m||!contactById(m.contact)||!Number.isSafeInteger(m.id)||m.id<1||m.id>=Number.MAX_SAFE_INTEGER-1||seen.has(m.id)||!['npc','player'].includes(m.from)||!clean(m.text))continue;seen.add(m.id);messages.push({id:m.id,contact:m.contact,from:m.from,text:clean(m.text),read:m.from==='player'||m.read===true,minute:time(m.minute)});}
 // Preserve insertion order and derive the sequence safely from retained IDs.
 messages.sort((a,b)=>a.id-b.id);
 const minNext=(messages.at(-1)?.id||0)+1;let next=Number.isSafeInteger(raw.next)&&raw.next>=minNext&&raw.next<Number.MAX_SAFE_INTEGER-1?raw.next:minNext;
 if(next>=Number.MAX_SAFE_INTEGER-1){messages.forEach((m,i)=>m.id=i+1);next=messages.length+1;}
 return {next,messages};
}
export function addPhoneMessage(phone,contact,text,minute=null,from='npc',read=false){const body=clean(text);if(!contactById(contact)||!body||!['npc','player'].includes(from))return false;if(phone.next>=Number.MAX_SAFE_INTEGER-1){phone.messages.forEach((m,i)=>m.id=i+1);phone.next=phone.messages.length+1;}phone.messages.push({id:phone.next++,contact,from,text:body,read:from==='player'||read===true,minute:time(minute)});phone.messages=phone.messages.slice(-LIMIT);return true;}
export function unreadPhone(phone,contact=null){return phone.messages.filter(m=>m.from==='npc'&&!m.read&&(!contact||m.contact===contact)).length;}
export function phoneThread(phone,contact){return phone.messages.filter(m=>m.contact===contact);}
export function readPhoneThread(phone,contact){let changed=false;for(const m of phone.messages)if(m.contact===contact&&!m.read){m.read=true;changed=true;}return changed;}
export function replyPhone(phone,contact,option,context={},minute=null){const choice=contactById(contact)?.options.find(([id])=>id===option);if(!choice)return false;
 const replies={mart:'Đến siêu thị Tân Thành, gặp anh Dũng tại khu giao hàng khi xe đã tới.',story:context.story?'Bước tiếp theo: '+context.story+'. Gặp NPC trung tâm việc làm để nhận hoặc tiếp tục chương.':'Bạn đã hoàn thành cốt truyện hiện tại!',hello:'Chào bạn! Chúc bạn một ngày vui ở Thành Tuyên.',clothes:'Ghé tiệm áo Hiên và nói chuyện với NPC tại quầy để xem trang phục.',cafe:'Quán nằm tại khu Bình Minh. Chọn GPS đến quán nhé.',work:context.career?'Ca đang làm: '+context.career+'. Hãy tiếp tục tại điểm công việc.':'Chưa có ca đang làm. Đến trung tâm việc làm và gặp NPC để chọn nghề.',delivery:'Bạn đã hoàn thành '+(context.deliveries??0)+' chuyến giao hàng. Kho đang có các ca kho vận và giao hàng.',balance:'Số dư tài khoản ảo: '+(context.balance??0)+' ₫. Tiền mặt trong ví: '+(context.cash??0)+' ₫.',festival:'Lịch hiện tại: '+(context.festival||'Hỏi nhân viên lễ hội')+'.',repair:'Tình trạng '+(context.vehicle||'xe hiện tại')+': '+(context.condition??100)+'%. Đến gara nếu cần phục hồi.'};
 addPhoneMessage(phone,contact,choice[1],minute,'player',true);addPhoneMessage(phone,contact,replies[option],minute,'npc',true);return true;
}
