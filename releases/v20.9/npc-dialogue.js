import {friendship} from './npc-social.js';
// V18.8: local, deterministic conversation trees; no network or AI credits.
import {appointment,residentLocation} from './npc-routines.js';
import {SIDE_MISSIONS,startSide} from './mission-system.js';
const details={
 minh:['warehouse','market','village-tour','Công việc giao hàng bắt đầu ở kho Đông Thành.'],
 lan:['cafe','park','green-city','Công viên Bình Minh là nơi mình thường nghỉ ngơi.'],
 bay:['workshop','customshop',null,'Gara bảo dưỡng và xưởng độ là hai cơ sở riêng.'],
 ha:['clothes','market',null,'Hãy gặp nhân viên tiệm áo để thử trang phục.'],
 khoa:['park','racecircuit','festival-evening','Mình thích chụp cảnh công viên lúc chiều.'],
 mai:['supermarket','jobs','market-help','Siêu thị và trung tâm việc làm nằm ở Tân Thành.'],
 an:['bank','jobs',null,'Gửi và rút tiền ảo tại quầy ngân hàng.'],
 hung:['jobs','warehouse','market-help','Trung tâm việc làm có nhiều nghề để lựa chọn.'],
 vy:['market','cafe','green-city','Chợ và quán cà phê là hai nơi mình hay ghé.']
};
export const TOPICS=Object.freeze(['hello','routine','work','local','directions','weather','mission','service','history']);
const minute=n=>Number.isFinite(n)?((Math.floor(n)%1440)+1440)%1440:0;
export function normalizeTalk(raw){return Array.isArray(raw)?raw.filter(e=>e&&TOPICS.includes(e.topic)&&Number.isFinite(e.minute)).slice(-20).map(e=>({topic:e.topic,minute:minute(e.minute)})):[];}
export function recordTalk(state,id,topic,minutes){const e=state?.met?.[id];if(!Object.hasOwn(details,id)||!e||!TOPICS.includes(topic)||!Number.isFinite(minutes))return false;e.talk=[...normalizeTalk(e.talk),{topic,minute:minute(minutes)}].slice(-20);return true;}
export function talkMission(id){const key=Object.hasOwn(details,id)?details[id][2]:null;return SIDE_MISSIONS.find(m=>m.id===key)||null;}
export function acceptTalkMission(state,id,missionId,near){const m=talkMission(id);return Boolean(near===true&&m&&m.id===missionId&&state&&startSide(state,missionId));}
export function dialogueNode(r,topic,ctx){
 if(!r||!Object.hasOwn(details,r.id)||!TOPICS.includes(topic))return null;
 const [primary,secondary,,work]=details[r.id],a=appointment(r.id,ctx.minutes,ctx.weather),label=ctx.label;
 const topics=(...ids)=>ids.map(id=>({type:'topic',id}));
 const gps=id=>({type:'gps',id});
 const history=normalizeTalk(ctx.entry?.talk),m=talkMission(r.id),active=ctx.activities?.active,done=ctx.activities?.completed?.includes(m?.id);
 let text,options;
 switch(topic){
 case 'hello':text=(ctx.known?`Chào bạn, lại gặp nhau rồi! Đây là lần gặp thứ ${ctx.entry?.count||1}.`:`Chào bạn, mình là ${r.name}.`)+` ${a.label}.`+(friendship(ctx.entry,Boolean(done))>=60?' Cảm ơn vì những lần bạn đã giúp đỡ và trò chuyện.':friendship(ctx.entry,Boolean(done))>=20?' Rất vui được trò chuyện với bạn lần nữa.':'');options=topics('routine','local','mission','service','weather','history');break;
 case 'routine':text=`${a.label} · ${label(a.place)}. ${residentLocation(a,ctx.location,label)}. ${work}`;options=[...topics('work','weather'),gps(a.place)];break;
 case 'work':text=work;options=[gps(primary),...topics('mission','service')];break;
 case 'local':text=r.tip+' Bạn muốn đi đâu?';options=topics('directions','service');break;
 case 'directions':text=`Mình gợi ý ${label(primary)} hoặc ${label(secondary)}. Chọn GPS để được chỉ đường.`;options=[gps(primary),gps(secondary)];break;
 case 'weather':text=ctx.weather==='rain'?'Trời đang mưa. Đường trong thành phố ướt, nên đi lại cẩn thận.':ctx.weather==='fog'?'Có sương mù, tầm nhìn hạn chế.':ctx.weather==='cloudy'?'Trời nhiều mây, vẫn có thể dạo phố.':'Trời quang, có thể khám phá thành phố.';options=topics('local','routine');break;
 case 'service':text=work+' Dịch vụ chỉ thực hiện tại cơ sở khi gặp nhân viên phụ trách.';options=[gps(primary),gps(secondary),...topics('directions')];break;
 case 'mission':text=!m?'Mình chưa có nhiệm vụ riêng. Bạn có thể hỏi tại trung tâm việc làm.':done?'Bạn đã hoàn thành hoạt động này rồi.':active?active.id===m.id?'Bạn đang thực hiện nhiệm vụ này.':'Bạn đang có nhiệm vụ khác, hãy hoàn thành hoặc hủy tại trung tâm việc làm.':`Bạn có muốn nhận nhiệm vụ ${m.title}? Thưởng ${m.reward} ₫ tiền game khi hoàn thành đủ chặng. ${m.stages[0].label}.`;options=m&&!done&&!active?[{type:'accept',id:m.id}]:m&&active?.id===m.id?[{type:'track',id:m.id}]:[gps('jobs')];break;
 case 'history':text=history.length?history.map(e=>`${String(Math.floor(e.minute/60)).padStart(2,'0')}:${String(e.minute%60).padStart(2,'0')} · ${TOPIC_LABELS[e.topic]}`).join('\n'):'Chưa có lịch sử hội thoại.';options=[];break;
 }
 return {text,options:[...options,...(topic==='hello'?[]:topics('hello'))]};
}
export const TOPIC_LABELS=Object.freeze({hello:'Về lời chào',routine:'Hỏi lịch sinh hoạt',work:'Hỏi nghề nghiệp',local:'Hỏi về thành phố',directions:'Hỏi đường / chọn GPS',weather:'Hỏi thời tiết',mission:'Hỏi nhiệm vụ',service:'Hỏi dịch vụ',history:'Lịch sử trò chuyện'});
