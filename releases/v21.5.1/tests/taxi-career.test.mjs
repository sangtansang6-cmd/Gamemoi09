import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {TAXI_ROUTES,taxiStatus,normalizeTaxiCareer} from '../taxi-career.js';
import {JOBS,normalizeLife,startCareer,careerTarget,canWork,advanceCareer,placeById,insideCity} from '../city-life.js';
import {findRoute,routeLength} from '../navigation.js';
import {defaultProfile,migrateSave,serializeSave,SAVE_KEY} from '../save.js';
import {VEHICLE_COUNT} from '../vehicle-limits.js';

function state(p,extra={}){const {x,z}=careerTarget(p.life);return {x,z,driving:true,speed:0,car:0,...extra};}
for(const route of TAXI_ROUTES){
  test('complete '+route.id+' once, GPS and fare',()=>{
    const p=defaultProfile();p.cash=100;
    assert.equal(startCareer(p.life,'taxi',route.id),true);
    assert.equal(startCareer(p.life,'logistics'),false);
    for(let i=0;i<3;i++){
      const g=careerTarget(p.life),dest=placeById(route.stages[i].place);
      assert.equal(g.id,dest.id);assert.equal(g.stage,i);assert.ok(insideCity(g.x,g.z));
      const from=placeById(i?route.stages[i-1].place:'jobs');
      const path=findRoute(from,dest);assert.ok(path.length>=2);assert.ok(routeLength(path)>0);
      assert.equal(canWork(p.life,state(p,{driving:false})),false);
      assert.equal(canWork(p.life,state(p,{bike:true})),false);
      assert.equal(canWork(p.life,state(p,{speed:2})),false);
      assert.equal(canWork(p.life,state(p,{speed:-2})),false);
      assert.equal(canWork(p.life,state(p,{x:g.x+20})),false);
      assert.equal(canWork(p.life,state(p,{room:'other'})),false);
      if(i>0)assert.equal(canWork(p.life,state(p,{car:1})),false);
      const r=advanceCareer(p,state(p));assert.equal(r.ok,true);assert.equal(r.reward,i===2?route.salary:0);
      assert.equal(p.cash,100+(i===2?route.salary:0));
    }
    assert.equal(p.life.career,null);assert.equal(p.life.completed.taxi,1);
    assert.equal(p.life.history.at(-1).amount,route.salary);
    assert.ok(p.life.history.at(-1).detail.includes(route.label));
    assert.equal(advanceCareer(p,{x:126,z:15,driving:true,speed:0,car:0}).ok,false);
  });
}
test('legacy taxi stage survives, default route and salary preserved',()=>{
  const p=defaultProfile();p.life=normalizeLife({career:{id:'taxi',stage:1},completed:{taxi:3}});
  assert.equal(p.life.career.route,TAXI_ROUTES[0].id);assert.equal(p.life.career.stage,1);
  assert.equal(careerTarget(p.life).id,'residence');assert.equal(advanceCareer(p,state(p)).reward,0);
  assert.equal(advanceCareer(p,state(p)).reward,420);assert.equal(p.life.completed.taxi,4);
});
test('save roundtrip preserves taxi, money, ownership, and character',()=>{
  const p=defaultProfile();p.cash=1234;p.owned=[0,1];p.car=1;p.appearance.hair=1;
  startCareer(p.life,'taxi','song-lo');advanceCareer(p,state(p,{car:1}));
  const restored=migrateSave(serializeSave(p),VEHICLE_COUNT,20).profile;
  assert.deepEqual(restored.life.career,p.life.career);assert.equal(restored.cash,1234);
  assert.deepEqual(restored.owned,[0,1]);assert.equal(restored.appearance.hair,1);
  assert.equal(taxiStatus(restored.life.career).phase,'Có khách trên xe');
  assert.equal(canWork(restored.life,state(restored,{car:0})),false);
  assert.equal(canWork(restored.life,state(restored,{car:1})),true);
  assert.equal(SAVE_KEY,'mui-gio-3d-save');
});
test('invalid route, stage, vehicle and unknown job normalize safely',()=>{
  assert.deepEqual(normalizeTaxiCareer({route:'no',stage:-1,car:100}),{id:'taxi',route:'binh-minh',stage:0,car:null});
  const p=defaultProfile();assert.equal(startCareer(p.life,'taxi','no'),false);assert.equal(p.life.career,null);
  assert.equal(normalizeLife({career:{id:'no'}}).career,null);
  p.life.career={id:'taxi',route:'song-lo',stage:1,car:999};
  assert.equal(migrateSave(serializeSave(p),VEHICLE_COUNT,20).profile.life.career.car,null);
});
test('route recommendation cycles after completed shifts',()=>{
  const p=defaultProfile();p.life.completed.taxi=5;startCareer(p.life,'taxi');assert.equal(p.life.career.route,TAXI_ROUTES[1].id);
});
test('wallet overflow leaves shift available without credit',()=>{
  const p=defaultProfile();startCareer(p.life,'taxi');advanceCareer(p,state(p));advanceCareer(p,state(p));p.cash=Number.MAX_SAFE_INTEGER;
  assert.equal(advanceCareer(p,state(p)).ok,false);assert.equal(p.life.career.stage,2);assert.equal(p.life.completed.taxi,0);
});
test('other careers remain functional',()=>{
  const p=defaultProfile();startCareer(p.life,'logistics');for(let i=0;i<3;i++)assert.equal(advanceCareer(p,state(p,{driving:false})).ok,true);
    assert.equal(p.cash,360);assert.equal(p.life.completed.logistics,1);assert.equal(JOBS.length,12);
});
test('build versions and offline key match, all precache paths present',()=>{
  const text=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
  assert.match(text('game.js'),/V21\.5\.1-SUPERMARKET/);assert.match(text('index.html'),/V21\.5\.1/);
  assert.match(text('manifest.webmanifest'),/V21\.5\.1/);const sw=text('sw.js');assert.match(sw,/v2151-supermarket-realistic/);assert.match(sw,/'\.\/taxi-career\.js'/);
  assert.match(text('save-center-ui.js'),/v2151-supermarket-realistic/);
  for(const [,path] of sw.slice(0,sw.indexOf('// Versioned')).matchAll(/'\.\/([^']*)'/g))assert.ok(existsSync(new URL('../'+path,import.meta.url)),path);
});
