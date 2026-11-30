import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeHousing,buyHome,sellHome,hasHome,homeLocked,setHomeLock,letQuote,startLet,advanceEstateTime,collectRent,rentValue,isLet,LET_MINUTES} from '../housing.js';
const p=()=>({cash:10000,life:{housing:normalizeHousing({owned:true})}});
test('legacy ownership preserved',()=>{const x=p();assert.ok(hasHome(x.life.housing,'house'));assert.deepEqual(x.life.housing.estate.leases,{});});
test('contract blocks sale and access, then pays once',()=>{const x=p(),h=x.life.housing,n=rentValue('house');assert.ok(startLet(h,'house',n).ok);assert.ok(homeLocked(h,'house'));assert.equal(setHomeLock(h,'house',false),false);assert.equal(sellHome(x,'house').ok,false);assert.equal(advanceEstateTime(h,LET_MINUTES-1),false);assert.equal(h.estate.pending,0);assert.ok(advanceEstateTime(h,1));assert.equal(h.estate.pending,n);assert.equal(advanceEstateTime(h,LET_MINUTES),false);assert.ok(collectRent(x).ok);assert.equal(x.cash,10000+n);assert.equal(collectRent(x).ok,false);});
test('garage and rental blocked',()=>{const x=p(),h=x.life.housing;h.garage={home:'house'};assert.equal(letQuote(h,'house').ok,false);assert.equal(letQuote(h,'rental').ok,false);});
test('save migration preserves in-progress lease',()=>{const h=p().life.housing;startLet(h,'house',rentValue('house'));advanceEstateTime(h,480);assert.deepEqual(normalizeHousing(h),h);});
test('buy and sell receipts',()=>{const x=p();assert.ok(buyHome(x,'villa').ok);assert.ok(sellHome(x,'villa').ok);assert.deepEqual(x.life.housing.estate.history.map(t=>t.type),['buy','sell']);});
