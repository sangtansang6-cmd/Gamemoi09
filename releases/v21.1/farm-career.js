import {FARM_CROPS} from './farming.js';

export const CONTRACT_PLOT = {id:0,x:284,z:43};
const step = (place,label) => ({place,label,mode:'foot'});
export const FARM_JOB = {
  id:'farmhand',label:'Nông dân An Bình',salary:540,
  stages:[step('ricefields','Gặp bác Tư nhận giống'),step('ricefields','Gieo giống'),
    step('ricefields','Tưới luống'),step('ricefields','Thu hoạch'),
    step('ruralmarket','Giao nông sản cho cô Hoa')]
};
const contractCrop = life => FARM_CROPS[life.completed.farmhand % FARM_CROPS.length];
export function normalizeFarmShift(raw) {
  const stage=Number.isInteger(raw?.stage)?Math.max(0,Math.min(4,raw.stage)):0;
  const age=stage===3 && Number.isFinite(raw?.age)?Math.min(60,Math.max(0,raw.age)):0;
  return {id:FARM_JOB.id,stage,age};
}
export function tickFarmShift(life,dt) {
  const shift=life.career;
  if(shift?.id===FARM_JOB.id && shift.stage===3 && Number.isFinite(dt) && dt>0)
    shift.age=Math.min(contractCrop(life).seconds,shift.age+dt);
}
export function waitingForCrop(life) {
  return life.career?.id===FARM_JOB.id && life.career.stage===3 && life.career.age<contractCrop(life).seconds;
}
export function farmShiftTarget(life) {
  const {stage,age}=life.career;
  const crop=contractCrop(life);
  const label=FARM_JOB.stages[stage].label;
  if(stage===0)return {label:label+' · '+crop.name};
  if(stage===4)return {label:label+' · '+crop.yield+' phần '+crop.name.toLowerCase()};
  const remaining=Math.ceil(crop.seconds-age);
  return {x:CONTRACT_PLOT.x,z:CONTRACT_PLOT.z,label:waitingForCrop(life)
    ?crop.name+' đang lớn · còn '+remaining+' giây':label+' · '+crop.name};
}
export function fieldCrop(life) {
  const shift=life.career;
  if(shift?.id!==FARM_JOB.id || (shift.stage!==2 && shift.stage!==3))return null;
  return {crop:contractCrop(life).id,age:shift.age,watered:shift.stage===3};
}
