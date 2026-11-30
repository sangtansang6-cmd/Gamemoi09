import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeLife,startCareer,advanceCareer,careerTarget} from '../city-life.js';
import {REPAIR_ORDERS,repairQuestion} from '../mechanic-career.js';

function atTarget(life) {
  const {room,point:[x,z]} = careerTarget(life);
  return {room,x,z,driving:false};
}

for (const order of REPAIR_ORDERS) test('Workshop ticket '+order.id, () => {
  const p = {cash:12,life:normalizeLife({})};
  assert.ok(startCareer(p.life,'mechanic',order.id));
  for (let stage=0;stage<4;stage++) {
    p.life=normalizeLife(JSON.parse(JSON.stringify(p.life)));
    assert.deepEqual(p.life.career,{id:'mechanic',stage,order:order.id});
    const spot=atTarget(p.life);
    assert.equal(advanceCareer(p,{...spot,room:null}).ok,false);
    const q=repairQuestion(p.life.career);
    if(q) {
      assert.equal(advanceCareer(p,{...spot,choice:(order.part+1)%3}).ok,false);
      assert.equal(p.life.career.stage,stage);
    }
    assert.ok(advanceCareer(p,{...spot,choice:order.part}).ok);
    assert.equal(p.cash,stage===3?12+order.salary:12);
  }
  assert.equal(p.life.completed.mechanic,1);
  assert.equal(advanceCareer(p,{}).ok,false);
});

test('Older active mechanic ticket keeps its stage and wage',()=>{
  const p={cash:0,life:normalizeLife({career:{id:'mechanic',stage:2}})};
  assert.equal(repairQuestion(p.life.career),null);
  assert.ok(advanceCareer(p,atTarget(p.life)).ok);
  assert.equal(advanceCareer(p,atTarget(p.life)).reward,480);
});
