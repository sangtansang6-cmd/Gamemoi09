import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeLife,startCareer,careerTarget,advanceCareer} from '../city-life.js';
import {showroomQuestion} from '../showroom-career.js';

for(const prior of [0,1]) test('Showroom consultation '+(prior+1),()=>{
  const profile={cash:90,owned:[2],life:normalizeLife({completed:{showroom:prior}})};
  assert.ok(startCareer(profile.life,'showroom'));
  assert.equal(startCareer(profile.life,'mechanic'),false);
  for(let i=0;i<3;i++){
    profile.life=normalizeLife(JSON.parse(JSON.stringify(profile.life)));
    const target=careerTarget(profile.life);
    assert.equal(target.stage,i);
    const [x,z]=target.point;
    const at={room:'carshowroom',x,z,driving:false};
    assert.equal(advanceCareer(profile,{...at,room:null}).ok,false);
    assert.equal(advanceCareer(profile,{...at,x:x+10}).ok,false);
    if(i===0){
      assert.equal(showroomQuestion(profile.life).answer,prior);
      assert.equal(advanceCareer(profile,{...at,choice:1-prior}).ok,false);
    }
    if(i===1)assert.equal(Math.sign(x-1320),prior===0?-1:1);
    assert.ok(advanceCareer(profile,{...at,choice:prior}).ok);
    assert.equal(profile.cash,i===2?640:90);
  }
  assert.equal(advanceCareer(profile,{}).ok,false);
  assert.deepEqual(profile.owned,[2]);
  assert.equal(profile.life.completed.showroom,prior+1);
});
