import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {TRUCK_INDEX,BUS_INDEX,VEHICLE_COUNT} from '../vehicle-limits.js';
import {TRUCK_ROUTES,TRUCK_SPEC,truckStatus,truckDriveSpec,normalizeTruckCareer,validTruckStop} from '../truck-career.js';
import {buildCityTruck} from '../truck-model.js';
import {startCareer,careerTarget,advanceCareer,canWork,placeById,insideCity,normalizeLife} from '../city-life.js';
import {defaultProfile,migrateSave,serializeSave} from '../save.js';
import {findRoute,routeLength} from '../navigation.js';
import {BIKE_SPECS,NEW_BIKE_SPECS} from '../vietnam-bikes.js';
import {SUPERCAR_SPECS,LUXURY_CAR_SPECS} from '../supercars.js';
import {dealerModels} from '../dealership.js';
const state=(p,extra={})=>{const {x,z}=careerTarget(p.life);return {x,z,driving:true,bike:false,car:TRUCK_INDEX,speed:0,...extra};};
for(const route of TRUCK_ROUTES)test('truck contract '+route.id+' all three stages and one payout',()=>{
 const p=defaultProfile();p.cash=50;assert.ok(startCareer(p.life,'truck',route.id));
 assert.equal(startCareer(p.life,'delivery'),false);
 for(let i=0;i<3;i++){
  const g=careerTarget(p.life),d=placeById(route.stages[i].place);assert.equal(g.id,d.id);assert.ok(insideCity(g.x,g.z));
  const prev=placeById(i?route.stages[i-1].place:'jobs');assert.ok(routeLength(findRoute(prev,d))>0);
  assert.equal(truckStatus(p.life.career).loaded,i===1);
  for(const wrong of [{car:0},{driving:false},{bike:true},{speed:.5},{speed:-.5},{speed:NaN},{room:'other'},{x:g.x+6}])assert.equal(canWork(p.life,state(p,wrong)),false);
  const r=advanceCareer(p,state(p));assert.equal(r.ok,true);assert.equal(r.reward,i===2?route.salary:0);
 }
 assert.equal(p.cash,50+route.salary);assert.equal(p.life.completed.truck,1);assert.equal(p.life.career,null);
 assert.equal(p.life.history.at(-1).amount,route.salary);assert.equal(advanceCareer(p,{x:0,z:0}).ok,false);
});
test('loaded vehicle and contract survive save migration',()=>{
 const p=defaultProfile();p.owned.push(TRUCK_INDEX);p.car=TRUCK_INDEX;p.cash=200;
 startCareer(p.life,'truck','warehouse-rail');advanceCareer(p,state(p));
 const restored=migrateSave(serializeSave(p),VEHICLE_COUNT,20).profile;
 assert.equal(restored.car,TRUCK_INDEX);assert.ok(restored.owned.includes(TRUCK_INDEX));assert.deepEqual(restored.life.career,p.life.career);assert.equal(restored.cash,200);assert.ok(truckStatus(restored.life.career).loaded);
 assert.equal(normalizeLife({completed:{taxi:5,delivery:4}}).completed.truck,0);
});
test('malformed contracts and invalid vehicles safely rejected',()=>{
 assert.deepEqual(normalizeTruckCareer({route:'fake',stage:-1}),{id:'truck',route:'factory-depot',stage:0});
 assert.equal(validTruckStop({car:TRUCK_INDEX,driving:true,speed:Infinity}),false);
 const p=defaultProfile();assert.equal(startCareer(p.life,'truck','fake'),false);assert.equal(p.life.career,null);
 startCareer(p.life,'taxi');const g=careerTarget(p.life);assert.equal(canWork(p.life,{x:g.x,z:g.z,car:TRUCK_INDEX,driving:true,speed:0}),false);
});
test('loaded cargo changes arcade acceleration, not other vehicle specs',()=>{
 const p=defaultProfile();startCareer(p.life,'truck');assert.equal(truckDriveSpec(TRUCK_SPEC,p.life.career),TRUCK_SPEC);
 advanceCareer(p,state(p));const loaded=truckDriveSpec(TRUCK_SPEC,p.life.career);assert.ok(loaded.acceleration<TRUCK_SPEC.acceleration);assert.ok(loaded.mass>TRUCK_SPEC.mass);
 const other={max:20};assert.equal(truckDriveSpec(other,p.life.career),other);
});
test('overflow does not pay or complete contract',()=>{
 const p=defaultProfile();startCareer(p.life,'truck');advanceCareer(p,state(p));advanceCareer(p,state(p));p.cash=Number.MAX_SAFE_INTEGER;
 assert.equal(advanceCareer(p,state(p)).ok,false);assert.equal(p.life.career.stage,2);
});
test('vehicle append preserves previous catalog indices, truck is work-only',()=>{
 assert.equal(3+BIKE_SPECS.length+SUPERCAR_SPECS.length+2+NEW_BIKE_SPECS.length+LUXURY_CAR_SPECS.length,TRUCK_INDEX);
 assert.equal(VEHICLE_COUNT,BUS_INDEX+1);assert.equal(BUS_INDEX,TRUCK_INDEX+1);assert.equal(dealerModels([TRUCK_SPEC],'carshowroom').length,0);
});
test('truck mesh is genuine Three.js geometry with four wheels and cargo group',()=>{
 const {root,wheels,cargo}=buildCityTruck(T,TRUCK_SPEC);const size=new T.Box3().setFromObject(root).getSize(new T.Vector3());
 assert.equal(wheels.length,4);assert.ok(size.z>4&&size.y>2);assert.equal(cargo.visible,false);
 assert.ok(root.getObjectByName('Headlamp_-0.68'));assert.ok(root.getObjectByName('Cargo_Load'));
 let meshCount=0;root.traverse(o=>{if(o.isMesh)meshCount++});assert.ok(meshCount>40&&meshCount<100);
});
