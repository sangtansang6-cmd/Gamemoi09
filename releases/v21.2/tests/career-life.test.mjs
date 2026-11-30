import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeLife,JOBS,startCareer,careerTarget,careerContract,advanceCareer,cancelCareer} from '../city-life.js';
import {careerSummary,normalizeCareerLedger,recordCareerEvent} from '../career-ledger.js';
import {defaultProfile,migrateSave,serializeSave} from '../save.js';
import {VEHICLE_COUNT} from '../vehicle-limits.js';
const ids=JOBS.map(j=>j.id);
const work=p=>{const t=careerTarget(p.life);return advanceCareer(p,{x:t.x,z:t.z,driving:false});};
test('legacy career counters retain experience without invented earnings',()=>{
 const l=normalizeLife({completed:{logistics:4,taxi:15},career:{id:'logistics',stage:2}});
 assert.deepEqual(careerSummary(l,ids),{completed:19,tracked:0,earned:0,cancelled:0,professions:2,legacy:19});
 assert.equal(careerContract(l).pay,360);
});
test('pay, promotion, receipts and save roundtrip',()=>{
 const p=defaultProfile();p.life=normalizeLife({completed:{logistics:4}});
 startCareer(p.life,'logistics');work(p);work(p);const a=work(p);assert.equal(a.reward,360);assert.equal(a.promoted,true);
 assert.equal(advanceCareer(p,{}).ok,false);
 startCareer(p.life,'logistics');assert.equal(careerContract(p.life).pay,396);work(p);work(p);assert.equal(work(p).reward,396);
 const q=migrateSave(serializeSave(p),VEHICLE_COUNT,20).profile;
 assert.equal(q.cash,756);assert.deepEqual(q.life.careerLedger,p.life.careerLedger);assert.deepEqual(careerSummary(q.life,ids),{completed:6,tracked:2,earned:756,cancelled:0,professions:1,legacy:4});
 assert.equal(q.life.careerLedger.recent[0].promoted,true);assert.equal(q.life.careerLedger.recent[1].pay,396);
});
test('cancellation only once, no pay or XP',()=>{
 const p=defaultProfile();startCareer(p.life,'farmhand');assert.equal(cancelCareer(p.life),true);assert.equal(cancelCareer(p.life),false);
 assert.equal(p.cash,0);assert.equal(p.life.completed.farmhand,0);assert.equal(p.life.careerLedger.byJob.farmhand.cancelled,1);
 assert.equal(p.life.careerLedger.recent[0].pay,0);assert.equal(p.life.career,null);
});
test('invalid work and wallet overflow do not issue receipts',()=>{
 const p=defaultProfile();startCareer(p.life,'logistics');assert.equal(advanceCareer(p,{x:-999,z:0,driving:false}).ok,false);work(p);work(p);p.cash=Number.MAX_SAFE_INTEGER;assert.equal(work(p).ok,false);
 assert.equal(p.life.careerLedger.recent.length,0);assert.equal(p.life.completed.logistics,0);
});
test('ledger bounded, ignores unknown jobs and malformed values',()=>{
 const l=normalizeCareerLedger({byJob:{taxi:{shifts:99,earned:123,cancelled:-1},bad:{earned:5}},recent:[{id:'bad',kind:'paid',pay:5}]},{taxi:2},['taxi']);
 assert.deepEqual(l.byJob,{taxi:{shifts:2,earned:123,cancelled:0}});assert.deepEqual(l.recent,[]);
 for(let i=0;i<30;i++)assert.equal(recordCareerEvent(l,'taxi','cancelled',0,'x'),true);
 assert.equal(l.recent.length,24);assert.equal(l.byJob.taxi.cancelled,30);
 assert.equal(recordCareerEvent(l,'bad','paid',5),false);assert.equal(recordCareerEvent(l,'taxi','paid',-1),false);
});
test('all 12 professions have independent ledger records',()=>{
 const l=normalizeLife({});assert.equal(Object.keys(l.careerLedger.byJob).length,12);
 for(const id of ids){assert.ok(startCareer(l,id));assert.equal(cancelCareer(l),true);}
 assert.equal(careerSummary(l,ids).cancelled,12);for(const id of ids)assert.equal(l.careerLedger.byJob[id].cancelled,1);
});
