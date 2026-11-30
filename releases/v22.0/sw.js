const CACHE = 'tuyen-quang-city-v220-business-empire';
const CORE = [ './empire-system.js', './runtime-diagnostics.js', './business-ledger.js', './business-management.js', './business-center-ui.js', './business-office.js', './employee-system.js', './employee-automation.js', './employee-ui.js', './employee-npc.js', './motor-business.js', './motor-business-ui.js', './motor-interior.js', './food-recipes.js', './food-business.js', './food-service-ai.js', './food-interior.js', './food-business-ui.js', './food-delivery.js',
  './', './index.html', './save-center.html', './account.html', './account-google.js', './cloud-save.js', './save-center-ui.js', './save-center-core.js', './style.css', './manifest.webmanifest', './game.js', './interactive-items.js', './npc-routines.js', './npc-navigation.js', './npc-dialogue.js', './npc-social.js', './luxury-interior.js', './vehicle-animation.js', './vehicle-limits.js', './cinematic-camera.js', './ab-premium-fx.js', './race-track.js', './surface-textures.js', './vietnam-townhouses.js', './architecture-materials.js', './nature.js', './lighting.js', './weather.js', './taxi-service.js', './taxi-career.js', './city-life.js', './banking.js', './used-vehicles.js', './career-progression.js', './career-ledger.js', './business.js', './supermarket-business.js', './supermarket-npc.js', './supermarket-ui.js', './supermarket-interior.js', './supermarket-navigation.js', './supermarket-animation.js', './supermarket-delivery.js', './supermarket-dashboard.js', './eco-district.js', './farming.js', './countryside.js', './highway-world.js', './terrain.js', './countryside-world.js', './daily-life.js', './phone.js', './housing.js', './retail.js', './market-economy.js', './workshop.js', './dealership.js', './showroom.js', './expansion-world.js', './civic-district.js', './luxury-district.js', './apartment-district.js', './mall-district.js', './industrial-district.js', './transport-district.js', './imported-home.js', './night-cinema.js', './supercars.js', './premium-cars.js', './spectral.js', './vietnam-bikes.js', './scenic-v11.js', './water.js', './visual-v9.js', './reborn.js', './model-studio.html', './model-studio.js', './model-studio-core.js', './free-models.js', './street.js', './character.js',
  './experience.js', './festival.js', './festival-rules.js', './living-city.js', './quality.js', './save.js', './asset-system.js', './world-system.js', './audio-engine.js', './engine-lighting.js', './drive-dynamics.js', './vehicle-physics.js', './mission-system.js', './navigation.js', './streaming.js', './city-collision.js', './offline-models.js', './three.module.js', './assets/manifest.json',
  './assets/vehicles/comet-hatch.glb', './assets/vehicles/vinh-xanh-suv.glb',
  './delivery-career.js', './truck-career.js', './truck-model.js', './bus-career.js', './bus-model.js', './vehicle-call.js', './mechanic-career.js', './showroom-career.js', './kitchen-career.js', './farm-career.js', './assets/branding/tq-city-logo-512.png', './assets/branding/tq-city-icon-192.png',
  './assets/vehicles/hoang-hon-sport.glb', './addons/loaders/GLTFLoader.js',
  './addons/utils/BufferGeometryUtils.js', './assets/characters/mui-gio-citizen.glb'
];

// Versioned, allowlisted caching. Old clients keep their worker until closed; no forced activation.
const OPTIONAL=['./assets/vehicles/ab160-v18-mobile.glb','./assets/buildings/concept_modern_family_house_with_pool.glb','./assets/vehicles/lamborghini-aventador.glb','./assets/vehicles/ferrari-laferrari.glb','./assets/vehicles/bugatti-eisenberg.glb'];
const scope=self.registration.scope;
const urls=new Set([...CORE,...OPTIONAL].map(path=>new URL(path,scope).href));
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(CORE.map(path=>new Request(new URL(path,scope),{cache:'reload'}))))));
// Preserve previously downloaded optional models across this release. Never carry old JS/HTML forward.
self.addEventListener('activate', event => event.waitUntil((async()=>{
 const old=(await caches.keys()).filter(key=>(key.startsWith('mui-gio-')||key.startsWith('tuyen-quang-city-'))&&key!==CACHE);
 const next=await caches.open(CACHE);
 for(const name of old){let removable=true;try{const previous=await caches.open(name);
   for(const path of OPTIONAL){const url=new URL(path,scope).href;if(await next.match(url))continue;const asset=await previous.match(url);if(asset?.ok&&asset.status===200&&asset.type!=='opaque')await next.put(url,asset.clone());}
 }catch{removable=false;/* keep old cache if optional asset migration failed */}
 if(removable)await caches.delete(name);
 }
 await self.clients.claim();
})()));
self.addEventListener('fetch', event=>{
 const req=event.request;const safeNavigation=req.url===new URL('./?safe=1',scope).href;const key=safeNavigation?new URL('./index.html',scope).href:req;if(req.method!=='GET'||(!safeNavigation&&!urls.has(req.url))||req.headers.has('range'))return;
 event.respondWith((async()=>{let cache;try{cache=await caches.open(CACHE);const existing=await cache.match(key);if(existing)return existing;}catch{/* cache inaccessible: continue online */}
 const response=await fetch(req);if(cache&&response.ok&&response.status===200&&response.type!=='opaque'){try{await cache.put(key,response.clone());}catch{/* quota failure must not block gameplay */}}return response;})());
});
