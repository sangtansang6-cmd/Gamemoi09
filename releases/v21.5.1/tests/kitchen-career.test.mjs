import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeLife,startCareer,careerTarget,advanceCareer} from '../city-life.js';
import {retailAllowed} from '../retail.js';
import {kitchenQuestion} from '../kitchen-career.js';

for(const prior of [0,1,2,3])test('Restaurant shift after '+prior+' completed orders',()=>{
  const p={cash:120,life:normalizeLife({completed:{kitchen:prior}})};
  assert.ok(startCareer(p.life,'kitchen'));
  for(let i=0;i<4;i++){
    p.life=normalizeLife(JSON.parse(JSON.stringify(p.life)));
    const target=careerTarget(p.life);
    const [x,z]=target.point;
    const q=kitchenQuestion(p.life);
    const at={x,z,room:'restaurant',driving:false,choice:q?.answer};
    assert.ok(retailAllowed(at.room,x,z,.32));
    assert.equal(advanceCareer(p,{...at,room:null}).ok,false);
    assert.equal(advanceCareer(p,{...at,x:x+4}).ok,false);
    if(i===1){
      assert.equal(q.answer,prior%3);
      assert.equal(advanceCareer(p,{...at,choice:(q.answer+1)%3}).ok,false);
    }
    if(i===2)assert.equal(target.label,'Phục vụ bàn '+(prior%3+1));
    assert.equal(advanceCareer(p,at).reward,i===3?520:0);
  }
  assert.equal(advanceCareer(p,{}).ok,false);
  assert.equal(p.life.history.length,1);
  assert.equal(p.cash,640);
  assert.equal(p.life.completed.kitchen,prior+1);
});
