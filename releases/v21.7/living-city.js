import {normalizeSocial} from './npc-social.js';
import {normalizeTalk} from './npc-dialogue.js';
// Step 09: small deterministic simulation; positions are in world metres.
export const wrapAngle=(a)=>Math.atan2(Math.sin(a),Math.cos(a));
export function pedestrianIntent(npc,dt,minutes,weather){
  if(npc.wait>0){npc.wait=Math.max(0,npc.wait-dt);return 'idle';}
  if(Math.abs(npc.person.position.z-(npc.direction>0?npc.to:npc.from))<.025){
    npc.direction*=-1;
    npc.wait=1.2+(npc.index%3)*.55+(minutes>=1080?.7:0);
    npc.activity=weather==='rain'?'idle':npc.activities[Math.floor(minutes/60+npc.index)%npc.activities.length];
    return npc.activity;
  }
  return 'walk';
}
// Shared signal cycle: green, amber, all-red clearance, then the perpendicular axis.
export function signalPhase(axis,clock,x,z){
  const phase=((clock+(Math.round(x/30)+Math.round(z/30))*2)%24+24)%24;
  const t=axis==='x'?phase:(phase+12)%24;
  return t<9?'green':t<10?'amber':'red';
}
export const signalGreen=(axis,clock,x,z)=>signalPhase(axis,clock,x,z)==='green';
export function trafficConditions(minutes,weather){
 const m=((minutes%1440)+1440)%1440;
 const rush=(m>=420&&m<540)||(m>=960&&m<1140),night=m<360||m>=1320;
 return {label:rush?'Cao điểm':night?'Đêm yên tĩnh':'Bình thường',extra:rush?3:0,pace:(weather==='rain'?.72:weather==='fog'?.60:1)*(night?.85:1),gap:weather==='rain'||weather==='fog'?1.4:1};
}
export function trafficCanToggle(position,observer,blockers,radius=65){
 return Math.hypot(position.x-observer.x,position.z-observer.z)>radius&&blockers.every(o=>Math.hypot(position.x-o.x,position.z-o.z)>9);
}
// Enumerate the junctions actually traversed by the existing lane loops.
export function routeJunctions(routes){
 const result=new Map();for(const route of routes)for(let i=0;i<route.length;i++){
  const a=route[i],b=route[(i+1)%route.length],axis=Math.abs(a[0]-b[0])>Math.abs(a[1]-b[1])?0:1;
  const lo=Math.min(a[axis],b[axis])-3,hi=Math.max(a[axis],b[axis])+3,other=Math.round(a[1-axis]/30)*30;
  for(let k=Math.ceil(lo/30)*30;k<=hi;k+=30){const x=axis===0?k:other,z=axis===0?other:k;result.set(x+','+z,[x,z]);}
 }return [...result.values()];
}
export function trafficRoute(cx,cz,span=60){
  return [[cx- span/2+2,cz-span/2+2],[cx+span/2-2,cz-span/2+2],[cx+span/2-2,cz+span/2-2],[cx-span/2+2,cz+span/2-2]];
}
export function trafficStep(v,dt,clock,obstacles,conditions={pace:1,gap:1}){
  const p=v.group.position, target=v.route[v.next], dx=target[0]-p.x,dz=target[1]-p.z;
  const remaining=Math.hypot(dx,dz);
  if(remaining<.025){v.braking=false;v.next=(v.next+1)%v.route.length;return;}
  const ux=dx/remaining,uz=dz/remaining,axis=Math.abs(ux)>.5?'x':'z';
  const pos=p[axis],dir=axis==='x'?Math.sign(ux):Math.sign(uz);
  const junction=dir>0?Math.ceil((pos+5.5)/30)*30:Math.floor((pos-5.5)/30)*30;
  const lineDistance=(junction-pos)*dir-5.5;
  const jx=axis==='x'?junction:Math.round(p.x/30)*30,jz=axis==='z'?junction:Math.round(p.z/30)*30;
  const red=!signalGreen(axis,clock,jx,jz);
  let limit=remaining;
  const gap=conditions.gap??1;
  if(red&&lineDistance>=-.03&&lineDistance<15)limit=Math.min(limit,Math.max(0,lineDistance));
  // An occupied intersection remains blocked even if the signal has turned green.
  if(lineDistance>=-.03&&lineDistance<12&&obstacles.some(o=>o!==p&&Math.hypot(o.x-jx,o.z-jz)<3.6))limit=Math.min(limit,Math.max(0,lineDistance));
  for(const o of obstacles){
    if(o===p)continue;
    const ox=o.x-p.x,oz=o.z-p.z,along=ox*ux+oz*uz,lateral=Math.abs(ox*uz-oz*ux);
    if(along>0&&along<14&&lateral<(o.pedestrian?1.9:2.25))limit=Math.min(limit,Math.max(0,along-(o.pedestrian?3.4:o.festival?7.2:5.2)*gap));
  }
  const desired=Math.min(v.cruise*(conditions.pace??1),Math.sqrt(2*4.5*Math.max(0,limit)));
  v.braking=desired<v.speed-.05||limit<.1;
  v.speed+=Math.max(-8*dt,Math.min(2.6*dt,desired-v.speed));
  const step=Math.min(remaining,limit,Math.max(0,v.speed*dt));
  p.x+=ux*step;p.z+=uz*step;
  const yaw=Math.atan2(-ux,-uz);v.group.rotation.y+=wrapAngle(yaw-v.group.rotation.y)*Math.min(1,dt*9);
  if(step>=remaining-.001){p.x=target[0];p.z=target[1];v.next=(v.next+1)%v.route.length;}
}

// V14.2: deterministic, fictional residents. Schedules use the existing safe sidewalk routes.
export const RESIDENTS=Object.freeze([
 {id:'minh',name:'Minh',role:'Nhân viên giao hàng',contact:'minh',tip:'Bến cảng và chợ có công việc giao hàng.',day:'Đi giao hàng',evening:'Đi dạo sau ca',activity:'shop'},
 {id:'lan',name:'Lan',role:'Sinh viên',contact:'lan',tip:'Quán cà phê Bình Minh là điểm nghỉ chân.',day:'Đi học và nghỉ trưa',evening:'Đi dạo và chụp ảnh',activity:'photo'},
 {id:'bay',name:'Chú Bảy',role:'Thợ sửa xe',place:'workshop',tip:'Gara Đông Thành có quầy bảo dưỡng và xưởng ngoại hình.',day:'Làm việc tại xưởng',evening:'Nghỉ sau ca',activity:'shop'},
 {id:'ha',name:'Hạ',role:'Nhân viên thời trang',contact:'ha',tip:'Bạn có thể đổi trang phục ở tiệm áo Hiên.',day:'Chuẩn bị hàng hóa',evening:'Đi dạo sau ca',activity:'shop'},
 {id:'khoa',name:'Khoa',role:'Nhiếp ảnh gia',tip:'Quảng trường San Hô đẹp lúc hoàng hôn.',day:'Tìm góc chụp ảnh',evening:'Chụp cảnh hoàng hôn',activity:'photo'},
 {id:'mai',name:'Mai',role:'Nhân viên văn phòng',tip:'Khu thương mại có siêu thị và trung tâm việc làm.',day:'Đi làm',evening:'Chờ xe về nhà',activity:'idle'},
 {id:'an',name:'An',role:'Nhân viên ngân hàng',place:'bank',tip:'Ngân hàng hỗ trợ gửi, rút và lịch sử tiền ảo.',day:'Làm việc tại ngân hàng',evening:'Kết thúc ca làm',activity:'shop'},
 {id:'hung',name:'Hùng',role:'Tư vấn việc làm',place:'jobs',tip:'Trung tâm việc làm hiện có sáu nghề.',day:'Tư vấn việc làm',evening:'Kết thúc ca làm',activity:'shop'},
 {id:'vy',name:'Vy',role:'Cư dân Bình Minh',place:'cafe',tip:'Bình Minh có công viên, nhà ở và quán cà phê.',day:'Mua sắm trong khu phố',evening:'Dạo quanh khu dân cư',activity:'photo'}
]);
export const residentById=id=>RESIDENTS.find(r=>r.id===id);
export function residentRoutine(id,minutes,weather='clear'){
 const r=residentById(id);if(!r)return null;
 const m=Number.isFinite(minutes)?((minutes%1440)+1440)%1440:470;
 const phase=m<360||m>=1320?'night':m<540?'morning':m<720?'work':m<840?'lunch':m<1020?'afternoon':'evening';
 const base={morning:['Bắt đầu ngày mới','walk',1.05,1.4],work:[r.day,r.activity,.92,3.5],lunch:['Nghỉ trưa','idle',.8,4.5],afternoon:[r.day,r.activity,.95,3],evening:[r.evening,r.activity,.78,4],night:['Đi bộ về nhà','idle',.68,5]}[phase];
 return {phase,label:weather==='rain'?'Mưa · di chuyển thận trọng':base[0],activity:weather==='rain'?'idle':base[1],pace:weather==='rain'?.8:base[2],wait:weather==='rain'?1.1:base[3]};
}
export function normalizeResidents(raw){const out={};for(const r of RESIDENTS){const v=raw?.met?.[r.id];if(v&&Number.isInteger(v.count)&&v.count>0){out[r.id]={count:Math.min(9999,v.count),last:Number.isFinite(v.last)?((Math.floor(v.last)%1440)+1440)%1440:0,talk:normalizeTalk(v.talk),...(v.social?{social:normalizeSocial(v.social)}:{})};}}return {met:out};}
export function meetResident(state,id,minutes){if(!residentById(id)||!state?.met||!Number.isFinite(minutes))return false;const old=state.met[id];state.met[id]={count:Math.min(9999,(old?.count||0)+1),last:((Math.floor(minutes)%1440)+1440 )%1440,talk:normalizeTalk(old?.talk),...(old?.social?{social:normalizeSocial(old.social)}:{})};return true;}
export function residentDialogue(id,minutes,weather,known,topic='hello'){
 const r=residentById(id),routine=residentRoutine(id,minutes,weather);if(!r||!routine)return null;
 if(topic==='local')return r.tip;
 if(topic==='routine')return 'Lịch hiện tại: '+routine.label+'. '+(routine.phase==='night'?'Mình sẽ nghỉ khi về nhà.':'Mình còn chút việc trong khu phố.');
 if(topic==='weather')return weather==='rain'?'Trời đang mưa, đường có thể trơn. Đi lại cẩn thận nhé.':weather==='fog'?'Sương mù làm tầm nhìn hạn chế. Đi chậm nhé.':'Hôm nay có thể dạo phố và khám phá ngoại ô.';
 return (known?'Chào bạn, lại gặp nhau rồi!':'Chào bạn, mình là '+r.name+'.')+' '+routine.label+'.';
}
