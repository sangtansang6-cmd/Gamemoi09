import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../three.module.js';
import {defaultProfile,migrateSave,serializeSave} from '../save.js';
import {GOODS,buyMart} from '../supermarket-business.js';
import {MART_CATALOG,MART_IDS,MART_GROUPS,MART_CART_POINT,displayCount,shelfStock,shoppingPoint} from '../supermarket-catalog.js';
import {normalizeMartShopping,cartCount} from '../supermarket-cart-state.js';
import {chooseCart,addShoppingItem,scanShopping,payShopping} from '../supermarket-shopping.js';
import {retailAllowed,retailOffer,quoteDiscountedCart,normalizeRetail} from '../retail.js';
import {createPremiumMart} from '../supermarket-premium.js';
const profile=()=>{const p=defaultProfile();p.cash=500000;return p;};
test('catalog matches business SKU order, names and prices',()=>{
 assert.equal(MART_CATALOG.length,24);assert.deepEqual(MART_CATALOG.map(g=>[g.id,g.label,g.price]),GOODS.map(g=>[g.id,g.label,g.price]));
 for(const id of MART_IDS)assert(retailOffer(profile(),'supermarket',id));
});
test('legacy receipt preserved and new cart normalized',()=>{
 const r=normalizeRetail({receipts:[{shop:'supermarket',items:{fruit:1},total:30}],martShopping:{mode:'basket',items:{water:10,soda:10,invalid:20},scanned:99}});
 assert.equal(r.receipts.length,1);assert.equal(cartCount(r.martShopping),12);assert.equal(r.martShopping.scanned,12);
 assert.equal(normalizeMartShopping({mode:'toString',items:{water:5}}).mode,null);
});
test('all shelf interaction points inside existing walkable fixtures',()=>{
 for(const g of MART_GROUPS){assert(retailAllowed('supermarket',1150+g.point[0],g.point[1],.23));assert.equal(shoppingPoint(1150+g.point[0],g.point[1]),g.id);}
 assert(retailAllowed('supermarket',1150+MART_CART_POINT[0],MART_CART_POINT[1],.23));assert.equal(shoppingPoint(1150,3.3),'cart');
});
test('cart capacity, stock and no cash debit until purchase',()=>{
 const p=profile(),cash=p.cash;assert(!addShoppingItem(p,'water',1).ok);assert(chooseCart(p,'basket').ok);
 for(let i=0;i<10;i++)assert(addShoppingItem(p,'water',1).ok);assert(!addShoppingItem(p,'water',1).ok);
 assert(addShoppingItem(p,'soda',1).ok);assert(addShoppingItem(p,'soda',1).ok);assert(!addShoppingItem(p,'milk',1).ok);
 assert.equal(p.cash,cash);assert.equal(cartCount(p.life.retail.martShopping),12);
});
test('scan checkout cannot duplicate revenue or inventory',()=>{
 const p=profile();assert(buyMart(p).ok);const before=p.cash,gross=p.life.supermarket.gross;
 chooseCart(p,'cart');addShoppingItem(p,'water',1);const q=quoteDiscountedCart(p,'supermarket',{water:1});
 assert(!payShopping(p,q.total).ok);assert(scanShopping(p).ok);assert(!payShopping(p,q.total+1).ok);
 assert(payShopping(p,q.total).ok);assert(!payShopping(p,q.total).ok);
 assert.equal(p.cash,before-q.total);assert.equal(p.life.supermarket.gross,gross);assert.equal(p.life.retail.inventory.water,1);
});
test('stock changed before checkout blocks transaction',()=>{
 const p=profile();chooseCart(p,'basket');addShoppingItem(p,'milk',1);scanShopping(p);p.life.retail.market.stock.supermarket.milk=0;
 const before=JSON.stringify(p);assert(!payShopping(p,18).ok);assert.equal(JSON.stringify(p),before);
});
test('shopping cart and old save serialize and migrate',()=>{
 const p=profile();chooseCart(p,'cart');addShoppingItem(p,'water',1);scanShopping(p);
 const restored=migrateSave(serializeSave(p),30,30).profile;
 assert.deepEqual(restored.life.retail.martShopping,p.life.retail.martShopping);
});
test('owned shelf reads business stock rather than personal market',()=>{
 const p=profile();assert.equal(shelfStock(p,'water'),24);buyMart(p);p.life.supermarket.stock.water=7;
 assert.equal(shelfStock(p,'water'),7);assert.equal(retailOffer(p,'supermarket','water').stock,24);
 assert.equal(displayCount(0,'ultra'),0);assert.equal(displayCount(100,'low'),4);assert.equal(displayCount(100,'ultra'),16);
});
test('instanced premium layer reuses resources and disposes owned assets',()=>{
 const p=profile(),room=new T.Group(),v=createPremiumMart(T,room);v.update(p,'low',.016,{x:1150,z:4.2});
 let count=0;v.root.traverse(()=>count++);const mesh=v.root.getObjectByName('MartSKU_box');assert(mesh.count>0);
 for(let i=0;i<2000;i++)v.update(p,i%2?'low':'medium',.016,{x:1150,z:4.2});
 let after=0;v.root.traverse(()=>after++);assert.equal(count,after);
 const g=mesh.geometry;let disposed=0;g.addEventListener('dispose',()=>disposed++);v.dispose();v.dispose();assert.equal(room.children.length,0);assert.equal(disposed,1);
});
