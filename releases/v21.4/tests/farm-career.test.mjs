import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeLife,startCareer,careerTarget,advanceCareer} from '../city-life.js';
import {fieldCrop,tickFarmShift,CONTRACT_PLOT} from '../farm-career.js';
import {FARM_CROPS} from '../farming.js';

for(const [n,crop] of FARM_CROPS.entries())test('Harvest and deliver '+crop.name,()=>{
  const p={cash:70,life:normalizeLife({completed:{farmhand:n}})};
  const privateFarm=structuredClone(p.life.farm);
  assert.ok(startCareer(p.life,'farmhand'));
  for(let i=0;i<5;i++){
    p.life=normalizeLife(JSON.parse(JSON.stringify(p.life)));
    const t=careerTarget(p.life),at={x:t.x,z:t.z,driving:false};
    assert.equal(t.stage,i);
    assert.equal(advanceCareer(p,{...at,x:t.x+10}).ok,false);
    assert.equal(advanceCareer(p,{...at,driving:true}).ok,false);
    if(i>=1&&i<=3)assert.equal(t.z,CONTRACT_PLOT.z);
    if(i===2){tickFarmShift(p.life,99);assert.deepEqual(fieldCrop(p.life),{crop:crop.id,age:0,watered:false});}
    if(i===3){
      tickFarmShift(p.life,crop.seconds-1);
      assert.equal(advanceCareer(p,at).ok,false);
      p.life=normalizeLife(JSON.parse(JSON.stringify(p.life)));
      assert.match(careerTarget(p.life).label,/1 giây/);
      tickFarmShift(p.life,1);
    }
    if(i===4){assert.equal(t.id,'ruralmarket');assert.equal(fieldCrop(p.life),null);}
    assert.equal(advanceCareer(p,at).reward,i===4?540:0);
    assert.equal(p.cash,i===4?610:70);
  }
  assert.deepEqual(p.life.farm,privateFarm);
  assert.equal(p.life.completed.farmhand,n+1);
  assert.equal(advanceCareer(p,{}).ok,false);
});
test('Cancelled shift releases its plot and a new shift starts empty',()=>{
 const l=normalizeLife({career:{id:'farmhand',stage:3,age:11}});
 assert.ok(fieldCrop(l));l.career=null;assert.equal(fieldCrop(l),null);
 assert.ok(startCareer(l,'farmhand'));assert.equal(l.career.age,0);assert.equal(l.career.stage,0);
});

test('Contract crop mesh appears on its own plot, grows and clears after harvest',async()=>{
  const T=await import('../three.module.js');
  const {createFarmVisual}=await import('../farming.js');
  const v=createFarmVisual(T,new T.Scene(),[CONTRACT_PLOT]);
  const l=normalizeLife({career:{id:'farmhand',stage:2}});
  const draw=()=>v.update({plots:[fieldCrop(l)]},CONTRACT_PLOT,false);
  const measure=()=>{
    const matrix=new T.Matrix4(),position=new T.Vector3(),scale=new T.Vector3();
    v.mesh.getMatrixAt(0,matrix);matrix.decompose(position,new T.Quaternion(),scale);
    assert.ok(Math.abs(position.x-CONTRACT_PLOT.x)<2);return scale.y;
  };
  draw();assert.equal(v.mesh.count,24);const seedling=measure();
  l.career.stage=3;tickFarmShift(l,45);draw();assert.ok(measure()>seedling);
  l.career.stage=4;draw();assert.equal(v.mesh.count,0);
});
