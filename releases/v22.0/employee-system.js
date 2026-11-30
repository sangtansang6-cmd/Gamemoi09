import {record as recordAccounting,budgetAllows} from './business-ledger.js';
// Employee contracts and payroll; all amounts are fictional game currency.
export const BUSINESSES=Object.freeze({supermarket:'Tân Thành Mart',restaurant:'Nhà hàng Thành Tuyên',cafe:'Cà phê Bình Minh',carshowroom:'Tân Thành Luxury Auto',bikeshop:'Bình Minh Motor',workshop:'Đông Thành Customs'});
const all=Object.keys(BUSINESSES);
export const ROLES=Object.freeze(Object.fromEntries([
 ['cashier','Thu ngân',45,['supermarket','restaurant','cafe']],['stock','Thủ kho',40,['supermarket']],['retail','Bán hàng',50,['supermarket']],['chef','Đầu bếp',80,['restaurant']],['barista','Barista',60,['cafe']],['waiter','Phục vụ',45,['restaurant','cafe']],['bike','Tư vấn xe máy',65,['bikeshop']],['car','Tư vấn ô tô',100,['carshowroom']],['mechanic','Kỹ thuật viên',85,['workshop']],['custom','Tùy chỉnh xe',95,['workshop']],['receiver','Giao nhận',55,all],['manager','Quản lý',120,all]
].map(([id,label,wage,sites])=>[id,Object.freeze({id,label,wage,sites:Object.freeze(sites)})])));
const surnames=['Nguyễn','Trần','Phạm','Lê','Hoàng','Vũ','Đỗ','Bùi','Đặng','Đinh','Hà','Lương'];
const given=['Minh Anh','Đức Huy','Khánh Linh','Anh Tuấn','Hoàng Nam','Phương Lan','Thu Hà','Gia Bảo','Thanh Mai','Quang Vinh','Ngọc Hân','Hải Long','Bảo Ngọc','Hữu Phúc','Thảo Vy','Tuấn Kiệt','Mai Chi','Đình Sơn','Hồng Nhung','Minh Khang','Quỳnh Trang','Văn Dũng','Kim Ngân','Thanh Tùng'];
const roles=Object.keys(ROLES);
export const CANDIDATES=Object.freeze(Array.from({length:60},(_,i)=>Object.freeze({id:'applicant-'+(i+1),name:surnames[(i+Math.floor(i/24))%12]+' '+given[i%24],role:roles[Math.floor(i/2)%12],skill:60+(i*7)%36,speed:65+(i*11)%31,reliability:70+(i*13)%30})));
export const RANKS=Object.freeze(['Thử việc','Chính thức','Chuyên viên','Chuyên gia','Trưởng nhóm']);
const RATES=[.8,1,1.2,1.5,1.8], MAX=1000000000;
export const AWARDS=Object.freeze([['first','Người chủ đầu tiên',150],['five','Đội ngũ khởi nghiệp',400],['training','Chuyên gia đào tạo',600],['payroll','Chủ doanh nghiệp tốt',800],['auto','Vận hành tự động',1000],['fifteen','Quản lý chuyên nghiệp',1500],['chain','Chuỗi doanh nghiệp',3000],['thirty','Đế chế nhân sự',5000]]);
const integer=(n,max=MAX)=>Number.isSafeInteger(n)&&n>=0?Math.min(n,max):0;
const ok=message=>({ok:true,message}), no=message=>({ok:false,message});
export function site(p,id){return id==='supermarket'?p.life.supermarket:id==='restaurant'||id==='cafe'?p.life.food[id]:all.includes(id)?p.life.motorBusiness.stores[id]:null;}
export function isOpen(p,id){const s=site(p,id);return !!(s?.owned&&(s.shift||s.open));}
const candidate=id=>CANDIDATES.find(c=>c.id===id);
const compatible=(role,id)=>ROLES[role]?.sites.includes(id)===true;
const level=xp=>Math.min(5,1+Math.floor(xp/100));
export const wage=e=>Math.ceil(ROLES[e.role].wage*RATES[e.level-1]);
const validHour=n=>Number.isInteger(n)&&n>=0&&n<24;
export function scheduled(e,h){const a=e.startHour,b=e.endHour;return a<b?h>=a&&h<b:h>=a||h<b;}
export function normalizeEmployees(raw){const staff=[],seen=new Set(),ids=new Set();let next=1;for(const r of Array.isArray(raw?.staff)?raw.staff.slice(0,60):[]){const c=candidate(r?.candidateId);if(!c||seen.has(c.id)||!Number.isSafeInteger(r.id)||r.id<1||r.id>=MAX||ids.has(r.id)||!compatible(c.role,r.businessId))continue;seen.add(c.id);ids.add(r.id);next=Math.max(next,r.id+1);const xp=integer(r.xp,400);staff.push({...c,id:r.id,candidateId:c.id,businessId:r.businessId,xp,level:level(xp),startHour:validHour(r.startHour)?r.startHour:7,endHour:validHour(r.endHour)&&r.endHour!==(validHour(r.startHour)?r.startHour:7)?r.endHour:((validHour(r.startHour)?r.startHour:7)+8)%24,workedSeconds:integer(r.workedSeconds,299),wageUnits:integer(r.wageUnits,64800),paidCycle:Math.ceil(integer(r.wageUnits,64800)/300),totalPaid:integer(r.totalPaid),tasks:integer(r.tasks),status:'idle',cooldown:integer(r.cooldown,30)});}
 const history=Array.isArray(raw?.payrollHistory)?raw.payrollHistory.slice(-60).filter(h=>h&&all.includes(h.businessId)&&Number.isSafeInteger(h.amount)&&h.amount>=0&&h.amount<=MAX).map(h=>({businessId:h.businessId,amount:h.amount,employeeId:integer(h.employeeId),type:h.type==='bonus'?'bonus':h.type==='training'?'training':'wage'})):[];
 return {nextId:Math.max(next,integer(raw?.nextId,MAX)),staff,totalWages:integer(raw?.totalWages),totalTasks:integer(raw?.totalTasks),totalTraining:integer(raw?.totalTraining),siteTraining:Object.fromEntries(all.map(id=>[id,integer(raw?.siteTraining?.[id])])),payrollCycle:integer(raw?.payrollCycle),siteWages:Object.fromEntries(all.map(id=>[id,integer(raw?.siteWages?.[id])])),payrollHistory:history,claimedAchievements:AWARDS.filter(a=>raw?.claimedAchievements?.includes?.(a[0])).map(a=>a[0])};}
const state=p=>p.life.employees;
export function availableCandidates(p){const s=state(p),limit=Math.min(60,24+Math.max(0,s.staff.length-18)*3);return CANDIDATES.slice(0,limit).filter(c=>!s.staff.some(e=>e.candidateId===c.id));}
export function hire(p,key,id){const s=state(p),c=availableCandidates(p).find(c=>c.id===key);if(!c||!site(p,id)?.owned||!compatible(c.role,id)||s.staff.length>=60||s.nextId>=MAX)return no('Ứng viên hoặc cơ sở không hợp lệ.');if(!Number.isSafeInteger(p.cash)||p.cash<ROLES[c.role].wage)return no('Ví không đủ ngân sách lương.');s.staff.push({...c,id:s.nextId++,candidateId:c.id,businessId:id,xp:0,level:1,startHour:7,endHour:15,workedSeconds:0,wageUnits:0,paidCycle:0,totalPaid:0,tasks:0,status:'idle',cooldown:0});return ok('Đã ký hợp đồng với '+c.name);}
const get=(p,id)=>state(p).staff.find(e=>e.id===id);
export function fire(p,id){const s=state(p),i=s.staff.findIndex(e=>e.id===id);if(i<0)return no('Không tìm thấy hợp đồng.');s.staff.splice(i,1);return ok('Đã kết thúc hợp đồng.');}
export function assign(p,id,business){const e=get(p,id);if(!e||e.status==='working'||!compatible(e.role,business)||!site(p,business)?.owned)return no('Chỉ điều chuyển khi nghỉ ca tới cơ sở phù hợp.');e.businessId=business;return ok('Đã điều chuyển.');}
export function schedule(p,id,start,end){const e=get(p,id);if(!e||!validHour(start)||!validHour(end)||start===end)return no('Khung giờ không hợp lệ.');e.startHour=start;e.endHour=end;return ok('Đã cập nhật lịch.');}
function debit(p,n){if(!Number.isSafeInteger(p.cash)||p.cash<n||n<0)return false;p.cash-=n;return true;}
function record(p,e,n,type){const s=state(p);if(!n)return;s.totalWages=integer(s.totalWages+n);s.siteWages[e.businessId]=integer(s.siteWages[e.businessId]+n);e.totalPaid=integer(e.totalPaid+n);s.payrollHistory.push({employeeId:e.id,businessId:e.businessId,amount:n,type});if(s.payrollHistory.length>60)s.payrollHistory.shift();}
function bonusCore(p,id){const e=get(p,id);if(!e||!budgetAllows(p,e.businessId,'personnel',25)||!debit(p,25))return no('Không đủ điều kiện thưởng.');record(p,e,25,'bonus');e.xp=Math.min(400,e.xp+5);e.level=level(e.xp);return ok('Đã thưởng 25 ₫.');}
function trainCore(p,id){const e=get(p,id);if(!e||e.level===5||!budgetAllows(p,e.businessId,'personnel',100)||!debit(p,100))return no('Đã tối đa cấp hoặc thiếu tiền.');const s=state(p);s.totalTraining=integer(s.totalTraining+100);s.siteTraining[e.businessId]=integer(s.siteTraining[e.businessId]+100);s.payrollHistory.push({employeeId:e.id,businessId:e.businessId,amount:100,type:'training'});if(s.payrollHistory.length>60)s.payrollHistory.shift();e.xp=Math.min(400,e.xp+50);e.level=level(e.xp);return ok('Đã đào tạo.');}
// Cumulative rounded wage for each 300 active work seconds; debit BEFORE doing work.
function paySecondCore(p,e){const units=e.wageUnits+wage(e),due=Math.ceil(units/300)-e.paidCycle;if(due<0||!budgetAllows(p,e.businessId,'personnel',due)||!debit(p,due))return false;record(p,e,due,'wage');e.wageUnits=units;e.paidCycle+=due;e.workedSeconds++;if(e.workedSeconds===300){e.workedSeconds=0;e.wageUnits=0;e.paidCycle=0;state(p).payrollCycle=integer(state(p).payrollCycle+1);}return true;}
export function taskDone(p,e){e.tasks=integer(e.tasks+1);state(p).totalTasks=integer(state(p).totalTasks+1);e.xp=Math.min(400,e.xp+2);e.level=level(e.xp);e.cooldown=Math.max(1,Math.ceil(5/([.6,.8,1,1.2,1.4][e.level-1]*(.7+e.speed/250))));}
export function awardReady(p,k){const s=state(p),n=s.staff.length;return ({first:n>=1,five:n>=5,training:s.staff.some(e=>e.level===5),payroll:s.payrollCycle>=20,auto:s.totalTasks>=100,fifteen:n>=15,chain:all.every(id=>s.staff.some(e=>e.businessId===id&&site(p,id)?.owned)),thirty:n>=30})[k]===true&&!s.claimedAchievements.includes(k);}
export function claim(p,k){const a=AWARDS.find(a=>a[0]===k);if(!a||!awardReady(p,k)||!Number.isSafeInteger(p.cash)||p.cash<0||p.cash+a[2]>MAX)return no('Chưa đạt hoặc đã nhận.');p.cash+=a[2];state(p).claimedAchievements.push(k);return ok('Đã nhận '+a[2]+' ₫.');}

export function bonus(p,...args){return recordAccounting(p,get(p,args[0])?.businessId,'bonus',()=>bonusCore(p,...args));}

export function train(p,...args){return recordAccounting(p,get(p,args[0])?.businessId,'training',()=>trainCore(p,...args));}

export function paySecond(p,...args){return recordAccounting(p,args[0]?.businessId,'wage',()=>paySecondCore(p,...args));}
