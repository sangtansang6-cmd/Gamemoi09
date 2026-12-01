// Apply V22.4 only to a real, imported V22.3 snapshot. --probe never creates a deployable release.
import {readFileSync,writeFileSync,readdirSync,existsSync,cpSync,mkdirSync} from 'node:fs';
import {join,dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const stage=dirname(fileURLToPath(import.meta.url)),root=resolve(stage,'../..');
const probe=process.argv.includes('--probe'),base=probe?'22.0':'22.3';
const source=join(root,'releases','v'+base),dest=probe?join(root,'staging','.probe-v224'):join(root,'releases','v22.4');
if(!existsSync(source)||existsSync(dest))throw Error('Missing exact base or target already exists; refusing overwrite: '+dest);
const read=(file)=>readFileSync(join(source,file),'utf8');
const replacements=new Map();
function edit(file,fn){replacements.set(file,fn(replacements.has(file)?replacements.get(file):read(file)));}
function one(s,old,next,where){
 const i=s.indexOf(old);
 if(i<0||s.indexOf(old,i+old.length)>=0)throw Error('Unmatched or ambiguous anchor: '+where+' / '+old.slice(0,100));
 return s.slice(0,i)+next+s.slice(i+old.length);
}
const newBuild='V22.4-SUPERMARKET',newCache='tuyen-quang-city-v224-realistic-supermarket';
const oldBuild=read('game.js').match(/const BUILD_ID=['"]([^'"]+)['"];/)?.[1];
const oldCache=read('sw.js').match(/const CACHE\s*=\s*'([^']+)'/)?.[1];
if(!oldBuild?.startsWith('V'+base+'-')||!oldCache||!read('index.html').includes('V'+base))throw Error('Base version mismatch.');
if(!probe)for(const f of ['apartment-state.js','elevator-system.js','villa-state.js','townhouse-state.js'])if(!existsSync(join(source,f)))throw Error('V22.3 module missing: '+f);
const oldRetailItems="['water','milk','bread','fruit','snack','noodles']";
edit('retail.js',s=>{
 s="import {MART_CATALOG,PERSONAL_MART_IDS} from './supermarket-catalog.js';\nimport {normalizeMartShopping} from './supermarket-cart-state.js';\n"+s;
 s=one(s,"product('noodles','Mì gói',14,0xd16456)\n]);","product('noodles','Mì gói',14,0xd16456),\n ...MART_CATALOG.filter(g=>!['water','milk','bread','snack','noodles'].includes(g.id)).map(g=>product(g.id,g.label,g.price,g.color))\n]);",'catalog');
 s=one(s,"shop('supermarket','Siêu thị Tân Thành',1150,12,12,"+oldRetailItems+"),","shop('supermarket','Siêu thị Tân Thành',1150,12,12,PERSONAL_MART_IDS),",'retail list');
 s=one(s,"return {inventory,receipts,market:normalizeMarket(r.market,RETAIL)};","return {inventory,receipts,market:normalizeMarket(r.market,RETAIL),martShopping:normalizeMartShopping(r.martShopping)};",'save migration');
 s=one(s,"for(let j=0;j<Math.floor(f.d/.38);j++)","for(let j=0;id!=='supermarket'&&j<Math.floor(f.d/.38);j++)",'static product removal');
 const front="p(0xe6e1d6,0,1.6,d/2-.09,w,3.2,.18);p(0x5e8389,0,1.15,d/2-.20,1.6,2.3,.08);";
 s=one(s,front,"if(id==='supermarket'){for(const side of [-1,1])p(0xe6e1d6,side*(w+1.6)/4,1.6,d/2-.09,(w-1.6)/2,3.2,.18);p(0xe6e1d6,0,2.75,d/2-.09,1.6,.9,.18);}else{"+front+"}",'front glass');
 return s;
});
edit('game.js',s=>{
 const imports="import {shoppingPoint as martShoppingAt} from './supermarket-catalog.js';\nimport {createMartShoppingUI} from './supermarket-shopping.js';\nimport {createPremiumMart} from './supermarket-premium.js';\nlet premiumMart=null;\nfunction premiumShoppingUI(){return createMartShoppingUI({profile:()=>profile,action:shopAction,panel:openPanel,save:saveGame,resume});}\n";
 s=imports+s;
 s=one(s,"const BUILD_ID='"+oldBuild+"';","const BUILD_ID='"+newBuild+"';",'game version');
 s=one(s,"return near(l.exit)?'retailExit'","const ms=activeRetail==='supermarket'?martShoppingAt(avatar.position.x,avatar.position.z):null;return near(l.exit)?'retailExit'",'shop action');
 s=one(s,":near(l.counter)?'retailBrowse':null;}",":ms?'martshop:'+ms:near(l.counter)?'retailBrowse':null;}",'shop action point');
 s=one(s,"if(interaction?.startsWith('mart:'))return martUI().interact(interaction.slice(5));","if(interaction?.startsWith('martshop:'))return premiumShoppingUI().interact(interaction.slice(9));\n  if(interaction?.startsWith('mart:'))return martUI().interact(interaction.slice(5));",'interaction dispatch');
 s=one(s,"if(id==='supermarket')martInterior?.update(profile.life.supermarket.level);","if(id==='supermarket'){martInterior?.update(profile.life.supermarket.level);if(!premiumMart)premiumMart=createPremiumMart(T,retailRooms[id]);}",'entry');
 s=one(s,"retailRooms[id].visible=false;activeRetail=null;","if(id==='supermarket'){premiumMart?.dispose();premiumMart=null;}retailRooms[id].visible=false;activeRetail=null;",'exit');
 s=one(s,"function openRetailCart(id,message=''){","function openRetailCart(id,message=''){if(id==='supermarket')return premiumShoppingUI().register(message);",'checkout hook');
 s=one(s,"martVisual?.update(martState,quality.level,dt,avatar.position);","martVisual?.update(martState,quality.level,dt,avatar.position);premiumMart?.update(profile,quality.level,dt,avatar.position,avatar.rotation.y);",'visual tick');
 const hud="if(!work&&!side&&!mission&&interaction?.startsWith('mart:'))";
 s=one(s,hud,"if(!work&&!side&&!mission&&interaction?.startsWith('martshop:'))$('use').textContent=interaction==='martshop:cart'?'Lấy giỏ / xe đẩy':'Xem kệ hàng';\n  "+hud,'HUD');
 return s;
});
edit('supermarket-ui.js',s=>one(s,'Mua đồ cá nhân (quầy cũ)','Mua đồ cá nhân · thị trường riêng','register label'));
edit('sw.js',s=>{
 s=one(s,oldCache,newCache,'cache');
 return one(s,'const CORE = [',"const CORE = [ './supermarket-catalog.js', './supermarket-cart-state.js', './supermarket-shopping.js', './supermarket-premium.js',",'PWA core');
});
edit('save-center-ui.js',s=>one(s,oldCache,newCache,'save center cache'));
for(const f of ['index.html','manifest.webmanifest','save-center.html','account.html','model-studio.html']){
 if(!existsSync(join(source,f)))continue;
 edit(f,s=>s.replace(new RegExp('V'+base.replace('.','\\.')+' · [^<\\n]+','g'),'V22.4 · REALISTIC SUPERMARKET').split('V'+base).join('V22.4'));
}
for(const f of readdirSync(join(source,'tests')).filter(x=>x.endsWith('.test.mjs'))){
 edit('tests/'+f,s=>s.split(oldBuild).join(newBuild).split(oldBuild.replace('.','\\.')).join(newBuild.replace('.','\\.')).split(oldCache).join(newCache).split(oldCache.replace('tuyen-quang-city-','')).join(newCache.replace('tuyen-quang-city-','')).split('\n').map(line=>/assert.*(?:version|build|cache|index|manifest|V22\\?\.)/i.test(line)?line.split('V'+base).join('V22.4').split('V'+base.replace('.','\\.')).join('V22\\.4'):line).join('\n'));
}
// Only write a fresh destination after every integration anchor has been verified.
cpSync(source,dest,{recursive:true,errorOnExist:true,force:false});
for(const [file,content] of replacements)writeFileSync(join(dest,file),content);
for(const file of ['supermarket-catalog.js','supermarket-cart-state.js','supermarket-shopping.js','supermarket-premium.js','tests/supermarket-v224.test.mjs']){
 if(existsSync(join(source,file)))throw Error('Unexpected new module already present: '+file);
 cpSync(join(stage,file),join(dest,file),{errorOnExist:true,force:false});
}
writeFileSync(join(dest,'CHANGELOG.md'),'# V22.4 — Realistic Supermarket (candidate)\n\nNew catalog, stock-aware instanced products, separate personal cart/scan/payment, receipts, glass doors and warehouse props. Inherits business shifts, NPCs, delivery and five levels.\n\n'+(existsSync(join(source,'CHANGELOG.md'))?read('CHANGELOG.md'):''));
writeFileSync(join(dest,'QA-V22.4.md'),'# V22.4 candidate\n\nRun the full regression suite and verify the Vercel build before release. Personal retail market is separate from owned business stock; no self-sale revenue. Visual carts and doors are not physical vehicles or seamless world transitions. No new lighting; existing lighting remains. No new GLB or photographic textures. Safari, Cloud Save online and renderer performance require device QA.\n');
console.log(probe?'Probe candidate built from V22.0 only; not a deployable release.':'V22.4 candidate assembled from V22.3.');
