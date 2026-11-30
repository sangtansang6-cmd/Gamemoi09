import {ECO_MISSION} from './eco-district.js';
export const STORY_MISSIONS=[
  {chapter:1,title:'Ngày đầu tại thành phố',reward:120,stages:[
    {x:0,z:18,label:'Đến quảng trường Tuyên Quang',mode:'foot'},
    {x:-5.8,z:15,label:'Gặp Hạ tại Tiệm áo Hiên',mode:'foot'},
    {x:15,z:15,label:'Nhận chìa khóa phòng trọ',mode:'foot'}]},
  {chapter:2,title:'Công việc đầu tiên',reward:180,stages:[
    {x:0,z:-14,label:'Đăng ký tại kho bến cảng',mode:'foot'},
    {x:2.6,z:5.5,label:'Lấy phương tiện giao hàng',mode:'driving'},
    {x:-30,z:-30,label:'Giao kiện hàng đầu tiên',mode:'driving'}]},
  {chapter:3,title:'Những mối quan hệ mới',reward:220,stages:[
    {x:-6,z:8,label:'Trò chuyện với Minh',mode:'foot'},
    {x:6,z:20,label:'Gặp Lan tại quán cà phê',mode:'foot'},
    {x:-30,z:0,label:'Cùng bạn bè ra bờ biển',mode:'foot'}]},
  {chapter:4,title:'Ước mơ và thử thách',reward:300,stages:[
    {x:0,z:-11,label:'Đến vạch xuất phát',mode:'driving'},
    {x:30,z:-30,label:'Vượt qua đường đua phía đông',mode:'driving'},
    {x:0,z:30,label:'Về đích tại công viên',mode:'driving'}]},
  {chapter:5,title:'Xây dựng sự nghiệp',reward:420,stages:[
    {x:30,z:-10,label:'Gặp đối tác tại Tiệm bánh Gió Nam',mode:'foot'},
    {x:-30,z:16,label:'Khảo sát Chợ Hạ Triều',mode:'foot'},
    {x:30,z:30,label:'Ký hợp đồng kinh doanh đầu tiên',mode:'foot'}]},
  {chapter:6,title:'Làm chủ tương lai',reward:600,stages:[
    {x:-30,z:30,label:'Ngắm bình minh tại bờ biển',mode:'foot'},
    {x:30,z:0,label:'Đi qua đại lộ trung tâm',mode:'driving'},
    {x:0,z:0,label:'Trở lại Quảng trường Tuyên Quang',mode:'foot'}]},
  {chapter:7,title:'Ánh đèn thành phố',reward:760,stages:[
    {x:90,z:60,label:'Nhận bản thiết kế tại khu cao tầng Tân Hà',mode:'foot'},
    {x:-90,z:-60,label:'Chở linh kiện dọc bờ sông Lô',mode:'driving'},
    {x:0,z:90,label:'Khởi động tuyến đèn Công viên Nguyễn Tất Thành',mode:'foot'}]},
  {chapter:8,title:'Lễ hội Thành Tuyên',reward:1000,stages:[
    {x:-90,z:30,label:'Chuẩn bị hàng tại khu ven sông Lô',mode:'foot'},
    {x:90,z:90,label:'Dẫn đoàn xe từ đại lộ Tân Hà tới lễ hội',mode:'driving'},
    {x:0,z:18,label:'Khai mạc lễ hội tại quảng trường',mode:'foot'}]},
  {chapter:9,title:'Khởi nghiệp tại Tân Thành',reward:480,stages:[
    {x:156,z:15,label:'Hỏi thông tin việc làm tại Tân Thành',mode:'foot'},
    {x:126,z:-15,label:'Gặp nhân viên ngân hàng Thành Tuyên',mode:'foot'},
    {x:156,z:-15,label:'Khảo sát mặt bằng siêu thị',mode:'foot'}]},
  {chapter:10,title:'Một ngày ở Bình Minh',reward:520,stages:[
    {x:156,z:45,label:'Ghé khu phòng trọ Bình Minh',mode:'foot'},
    {x:186,z:75,label:'Thăm khu nhà phố',mode:'foot'},
    {x:156,z:75,label:'Gặp cư dân tại công viên phía đông',mode:'foot'}]},
  {chapter:11,title:'Hành trình về làng',reward:640,stages:[
    {x:275,z:-30,label:'Đến làng Nà Làng',mode:'foot'},
    {x:310,z:60,label:'Ghé cầu Suối Xanh',mode:'foot'},
    {x:335,z:30,label:'Gặp người dân tại chợ quê',mode:'foot'}]},
  {chapter:12,title:'Bình minh trên đồi',reward:800,stages:[
    {x:360,z:0,label:'Đến đường đồi Bình An',mode:'driving'},
    {x:385,z:-30,label:'Dừng chân ngắm cảnh Bình An',mode:'foot'},
    {x:0,z:18,label:'Trở về quảng trường Thành Tuyên',mode:'foot'}]},
];

export function normalizeStory(story) {
  const mission=Number.isInteger(story?.mission)&&story.mission>=0?Math.min(story.mission,STORY_MISSIONS.length):0;
  const maxStage=mission<STORY_MISSIONS.length?STORY_MISSIONS[mission].stages.length:0;
  const stage=Number.isInteger(story?.stage)&&story.stage>=0?Math.min(story.stage,Math.max(0,maxStage-1)):0;
  return {mission,stage,completed:Array.isArray(story?.completed)?[...new Set(story.completed.filter(i=>Number.isInteger(i)&&i>=0&&i<STORY_MISSIONS.length))]:[]};
}
export function storyTarget(story) {
  const value=normalizeStory(story);const mission=STORY_MISSIONS[value.mission];
  if(!mission) return null;const stage=mission.stages[value.stage];
  return {...stage,chapter:mission.chapter,title:mission.title,missionIndex:value.mission,stageIndex:value.stage};
}
export function canAdvanceStory(story,{x,z,driving},radius=3) {
  const target=storyTarget(story);if(!target) return false;
  if(target.mode==='driving'&&!driving) return false;
  if(target.mode==='foot'&&driving) return false;
  return Math.hypot(target.x-x,target.z-z)<=radius;
}
export function advanceStory(story) {
  const value=normalizeStory(story),mission=STORY_MISSIONS[value.mission];
  if(!mission) return {story:value,reward:0,missionComplete:false,allComplete:true};
  if(value.stage+1<mission.stages.length) return {story:{...value,stage:value.stage+1},reward:0,missionComplete:false,allComplete:false};
  const already=value.completed.includes(value.mission);
  const completed=[...new Set([...value.completed,value.mission])];
  const nextMission=value.mission+1;
  return {story:{mission:nextMission,stage:0,completed},reward:already?0:mission.reward,missionComplete:true,allComplete:nextMission>=STORY_MISSIONS.length};
}

// Optional, one-time civic activities. They do not alter the main story or career state.
export const SIDE_MISSIONS=Object.freeze([
 {id:'market-help',title:'Hỗ trợ chợ Tân Thành',contact:'jobs',reward:180,stages:[{x:186,z:15,label:'Nhận danh sách hàng tại chợ'},{x:156,z:-15,label:'Đối chiếu hàng tại siêu thị'},{x:186,z:15,label:'Bàn giao danh sách tại chợ'}]},
 {id:'village-tour',title:'Bưu thiếp quê hương',contact:'minh',reward:240,stages:[{x:275,z:-30,label:'Ghi lại cảnh làng Nà Làng'},{x:285,z:5,label:'Ghi lại cảnh đồng lúa'},{x:385,z:-30,label:'Hoàn thành bưu thiếp tại đồi Bình An'}]},
 {id:'green-city',title:'Ngày xanh Bình Minh',contact:'lan',reward:150,stages:[{x:156,z:75,label:'Nhận danh sách chăm sóc công viên'},{x:216,z:75,label:'Khảo sát khu dân cư'},{x:156,z:75,label:'Bàn giao báo cáo tại công viên'}]},
 {id:'festival-evening',title:'Đêm hội Thành Tuyên',contact:'festival',reward:300,event:true,stages:[{x:0,z:18,label:'Nhận lịch đêm hội tại quảng trường'},{x:-15,z:45,label:'Ghé khu lễ hội trong giờ khai hội / diễu hành',window:[1080,1320]}]},ECO_MISSION
]);
export const sideById=id=>SIDE_MISSIONS.find(m=>m.id===id);
export function normalizeActivities(raw){
 const completed=SIDE_MISSIONS.filter(m=>Array.isArray(raw?.completed)&&raw.completed.includes(m.id)).map(m=>m.id);
 const active=sideById(raw?.active?.id);
 return {completed,active:active&&!completed.includes(active.id)?{id:active.id,stage:Number.isInteger(raw.active.stage)?Math.max(0,Math.min(active.stages.length-1,raw.active.stage)):0}:null};
}
export function sideTarget(state){const m=sideById(state?.active?.id),stage=m?.stages[state.active.stage];return stage?{...stage,id:m.id,title:m.title,index:state.active.stage,total:m.stages.length}:null;}
export function startSide(state,id){if(!sideById(id)||state.active||state.completed.includes(id))return false;state.active={id,stage:0};return true;}
export function sideWindow(target,minutes){if(!target?.window)return true;if(!Number.isFinite(minutes))return false;const m=((minutes%1440)+1440)%1440;return m>=target.window[0]&&m<target.window[1];}
export function canAdvanceSide(state,{x,z,driving=false,indoors=false,seated=false,minutes}={}){const t=sideTarget(state);return Boolean(t&&!state.completed.includes(t.id)&&!driving&&!indoors&&!seated&&Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(t.x-x,t.z-z)<=2.8&&sideWindow(t,minutes));}
export function advanceSide(profile,position){const state=profile.activities,t=sideTarget(state);if(!canAdvanceSide(state,position))return {ok:false,reward:0};const m=sideById(t.id);if(t.index+1<t.total){state.active.stage++;return {ok:true,reward:0,next:sideTarget(state)};}
 if(!Number.isSafeInteger(profile.cash+m.reward))return {ok:false,reward:0};state.completed.push(t.id);state.active=null;profile.cash+=m.reward;return {ok:true,reward:m.reward,mission:m};}
