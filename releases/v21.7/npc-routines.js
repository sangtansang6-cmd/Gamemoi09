// V18.6: fictional resident households and daily appointments. No ownership of player homes.
const roster={
 minh:['residence','warehouse','market','park',-3,0],
 lan:['residence','jobs','cafe','park',-2,18],
 bay:['residence','workshop','restaurant','cafe',-1,-12],
 ha:['residence','clothes','market','convenience',0,10],
 khoa:['residence','park','cafe','park',1,26],
 mai:['residence','supermarket','restaurant','taxi',2,-20],
 an:['residence','bank','cafe','park',3,5],
 hung:['residence','jobs','market','cafe',4,-8],
 vy:['residence','market','cafe','park',5,32]
};
export const NPC_HOUSEHOLDS=Object.freeze(Object.fromEntries(Object.entries(roster).map(([id,[home,work,lunch,evening,unit,offset]],i)=>[id,Object.freeze({home,work,lunch,evening,unit:'Căn cư dân '+String(i+1).padStart(2,'0'),offset})])));
const minute=m=>Number.isFinite(m)?((m%1440)+1440)%1440:470;
export function appointment(id,minutes,weather='clear'){
 const h=Object.hasOwn(NPC_HOUSEHOLDS,id)?NPC_HOUSEHOLDS[id]:null;if(!h)return null;
 const t=minute(minute(minutes)-h.offset);
 const phase=t<360||t>=1320?'night':t<450?'morning':t<720?'work':t<810?'lunch':t<1020?'afternoon':t<1170?'evening':'return';
 const [place,label,activity,rest]=({night:[h.home,'Nghỉ tại nhà','idle',true],morning:[h.home,'Chuẩn bị đi làm','idle',false],work:[h.work,'Làm việc / sinh hoạt ban ngày','shop',false],lunch:[h.lunch,'Nghỉ trưa','idle',false],afternoon:[h.work,'Tiếp tục công việc','shop',false],evening:[h.evening,'Giải trí sau ca','photo',false],return:[h.home,'Trở về khu dân cư','walk',false]})[phase];
 return {phase,place,label,activity:weather==='rain'?'idle':activity,rest,pace:weather==='rain'?.7:weather==='fog'?.8:1};
}
// Resolve individual exterior positions using the existing building entrance and collision checker.
export function appointmentAnchor(place,index,allowed){
 if(!place||!Number.isFinite(place.x)||!Number.isFinite(place.z)||typeof allowed!=='function')return null;
 const shift=[-3.2,3.2,-5.2,5.2,-7.2,7.2,-9.2,9.2,1.6];
 for(let j=0;j<shift.length;j++){const z=place.z+shift[(index+j)%shift.length];for(const dx of [0,.55,-.55,1.1,-1.1]){const x=place.x+dx;if(allowed(x,z))return {x,z};}}
 return null;
}
export function canRebaseResident(position,observer,initialized,viewRadius=50){return !initialized||Math.hypot(position.x-observer.x,position.z-observer.z)>viewRadius;}
export function counterShift(minutes){const m=minute(minutes);return m>=360&&m<840?{id:'morning',label:'Ca sáng'}:m>=840&&m<1320?{id:'evening',label:'Ca chiều'}:{id:'night',label:'Ca đêm'};}

// V19.0: distinguish the current journey from the scheduled appointment.
export function residentLocation(plan,state,label=id=>id){
 if(!plan)return 'Chưa xác định lịch';
 const name=id=>label(id)||id;
 if(state?.resting186&&state.site186===plan.place)return 'Đang nghỉ tại '+name(plan.place);
 if(state?.travel187||state?.site186&&state.site186!==plan.place)return 'Đang trên đường đến '+name(plan.place);
 if(state?.site186===plan.place)return 'Đang ở '+name(plan.place);
 return 'Điểm đến dự kiến: '+name(plan.place);
}
