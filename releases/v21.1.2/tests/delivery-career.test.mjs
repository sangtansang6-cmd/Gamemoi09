import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {DELIVERY_ORDERS,normalizeDeliveryCareer,deliveryStatus} from '../delivery-career.js';
import {startCareer,careerTarget,canWork,advanceCareer,normalizeLife,placeById,insideCity} from '../city-life.js';
import {defaultProfile,migrateSave,serializeSave} from '../save.js';
import {VEHICLE_COUNT} from '../vehicle-limits.js';
import {findRoute,routeLength} from '../navigation.js';
const state=(p,extra={})=>{const {x,z}=careerTarget(p.life);return {x,z,driving:false,...extra};};
for(const o of DELIVERY_ORDERS)test('complete '+o.id+' once; delivery and GPS',()=>{
  const p=defaultProfile();p.cash=123;
  assert.ok(startCareer(p.life,'delivery',o.id));
  assert.equal(startCareer(p.life,'taxi'),false);
  for(let i=0;i<3;i++){
    const g=careerTarget(p.life),d=placeById(o.stages[i].place);
    assert.equal(g.id,d.id);assert.equal(g.stage,i);assert.ok(insideCity(g.x,g.z));
    const prev=placeById(i?o.stages[i-1].place:'jobs');
    assert.ok(routeLength(findRoute(prev,d))>0);
    assert.equal(deliveryStatus(p.life.career).carrying,i===1);
    assert.equal(canWork(p.life,state(p,{driving:true,bike:true})),false);
    assert.equal(canWork(p.life,state(p,{driving:true,bike:false})),false);
    assert.equal(canWork(p.life,state(p,{x:g.x+8})),false);
    assert.equal(canWork(p.life,state(p,{room:'other'})),false);
    const r=advanceCareer(p,state(p));
    assert.equal(r.ok,true);assert.equal(r.reward,i===2?o.salary:0);
    assert.equal(p.cash,123+(i===2?o.salary:0));
  }
  assert.equal(p.life.career,null);assert.equal(p.life.completed.delivery,1);
  assert.equal(p.life.history.at(-1).amount,o.salary);
  assert.ok(p.life.history.at(-1).detail.includes(o.label));
  assert.equal(advanceCareer(p,{x:0,z:0}).ok,false);
});
test('legacy order preserves route, stage and salary',()=>{
  const p=defaultProfile();p.life=normalizeLife({career:{id:'delivery',stage:1},completed:{delivery:7}});
  assert.equal(p.life.career.order,'binh-minh');assert.equal(careerTarget(p.life).id,'residence');
  assert.ok(deliveryStatus(p.life.career).carrying);
  assert.equal(advanceCareer(p,state(p)).reward,0);assert.equal(advanceCareer(p,state(p)).reward,330);
  assert.equal(p.life.completed.delivery,8);
});
test('save reload retains order, parcel state and existing assets',()=>{
  const p=defaultProfile();p.cash=1234;p.owned=[0,1];p.car=1;startCareer(p.life,'delivery','song-lo');
  advanceCareer(p,state(p));const restored=migrateSave(serializeSave(p),VEHICLE_COUNT,20).profile;
  assert.deepEqual(restored.life.career,p.life.career);assert.deepEqual(restored.owned,[0,1]);
  assert.equal(restored.cash,1234);assert.ok(deliveryStatus(restored.life.career).carrying);
});
test('invalid order and malformed progress are handled',()=>{
  assert.deepEqual(normalizeDeliveryCareer({order:'fake',stage:-3}),{id:'delivery',order:'binh-minh',stage:0});
  const p=defaultProfile();assert.equal(startCareer(p.life,'delivery','fake'),false);assert.equal(p.life.career,null);
  p.life.completed.delivery=6;assert.ok(startCareer(p.life,'delivery'));assert.equal(p.life.career.order,'dong-thanh');
});
test('overflow is rejected, final stage and count stay intact',()=>{
  const p=defaultProfile();startCareer(p.life,'delivery');advanceCareer(p,state(p));advanceCareer(p,state(p));p.cash=Number.MAX_SAFE_INTEGER;
  assert.equal(advanceCareer(p,state(p)).ok,false);assert.equal(p.life.career.stage,2);assert.equal(p.life.completed.delivery,0);
});
test('new brand and offline files exist and are referenced',()=>{
  const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.icons.length,2);
  for(const icon of manifest.icons){assert.ok(existsSync(new URL('../'+icon.src,import.meta.url)));assert.ok(read('sw.js').includes(icon.src));}
  assert.match(read('index.html'),/id="brandLogo202"/);
  assert.match(read('game.js'),/openDeliveryCareers/);
  assert.match(read('sw.js'),/delivery-career\.js/);
});
