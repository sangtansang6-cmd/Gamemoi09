import test from 'node:test';
import assert from 'node:assert/strict';
import {rankInfo,careerPay} from '../career-progression.js';
import {normalizeLife,JOBS,startCareer,careerTarget,advanceCareer} from '../city-life.js';
import {defaultProfile,migrateSave,serializeSave} from '../save.js';
import {VEHICLE_COUNT} from '../vehicle-limits.js';
test('all rank boundaries and wages',()=>{
 for(const [n,index,pay] of [[0,0,540],[4,0,540],[5,1,594],[14,1,594],[15,2,675],[29,2,675],[30,3,756],[49,3,756],[50,4,864],[999,4,864]]){
  const life=normalizeLife({completed:{farmhand:n}});assert.equal(rankInfo(life,'farmhand').index,index);assert.equal(careerPay(life,'farmhand',540),pay);
 }
});
test('all twelve careers independent and old saves retain XP',()=>{
 for(const j of JOBS){const life=normalizeLife({completed:{[j.id]:15}});for(const k of JOBS)assert.equal(rankInfo(life,k.id).xp,k.id===j.id?1500:0);}
 const p=defaultProfile();p.life.completed.taxi=30;const restored=migrateSave(serializeSave(p),VEHICLE_COUNT,20).profile;
 assert.equal(rankInfo(restored.life,'taxi').name,'Chuyên gia');
});
test('malformed progress and overflow safe',()=>{
 for(const v of [-1,2.5,NaN,'5',Infinity])assert.equal(rankInfo({completed:{taxi:v}},'taxi').xp,0);
 assert.equal(careerPay({completed:{taxi:50}},'taxi',Number.MAX_SAFE_INTEGER),null);
});
test('full shift, promotion, next wage, invalid and duplicate action',()=>{
 const p={cash:0,life:normalizeLife({completed:{logistics:4}})};
 function work(){const t=careerTarget(p.life);return advanceCareer(p,{x:t.x,z:t.z,driving:false});}
 assert.ok(startCareer(p.life,'logistics'));assert.equal(work().reward,0);assert.equal(work().reward,0);assert.equal(p.life.completed.logistics,4);
 assert.equal(advanceCareer(p,{x:-999,z:0,driving:false}).ok,false);
 const a=work();assert.equal(a.reward,360);assert.equal(a.xp,100);assert.equal(a.promoted,true);assert.equal(a.rank,'Chính thức');assert.equal(p.cash,360);assert.equal(advanceCareer(p,{}).ok,false);
 assert.ok(startCareer(p.life,'logistics'));work();work();const b=work();assert.equal(b.reward,396);assert.equal(b.promoted,false);assert.equal(p.cash,756);assert.equal(p.life.history.at(-1).amount,396);
});
test('cancelled shift does not advance rank',()=>{const l=normalizeLife({completed:{logistics:4}});startCareer(l,'logistics');l.career=null;assert.equal(rankInfo(l,'logistics').remaining,1);});
