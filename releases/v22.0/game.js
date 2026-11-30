import {empireStep} from './empire-system.js';
import {createRuntimeDiagnostics} from './runtime-diagnostics.js';
const empireDiagnostics=createRuntimeDiagnostics();
import {tickAccounting,initialize as initializeAccounting} from './business-ledger.js';
import {updateAlerts} from './business-management.js';
import {createBusinessCenterUI,drawBusinessChart} from './business-center-ui.js';
import {createBusinessOffice} from './business-office.js';
import {createEmployeeUI} from './employee-ui.js';
import {employeeStep} from './employee-automation.js';
import {createEmployeeVisual} from './employee-npc.js';
import {MOTOR_IDS,MOTOR_CONFIG,tickMotor} from './motor-business.js';
import {createMotorUI,drawMotorDashboard} from './motor-business-ui.js';
import {createMotorVisual,motorRoleAt,motorStaffName,genericMotorDisplay} from './motor-interior.js';
import {FOOD_IDS,tickFood} from './food-business.js';
import {createFoodUI,drawFoodDashboard} from './food-business-ui.js';
import {foodNpcAt,foodNpcName,createFoodVisual} from './food-service-ai.js';
import {createFoodInterior} from './food-interior.js';
import {createFoodDelivery,foodDeliveryPose,foodDeliveryCanAdvance} from './food-delivery.js';
import {createMartInterior} from './supermarket-interior.js';
import {createMartDelivery,deliveryCanAdvance,deliveryPose} from './supermarket-delivery.js';
import {drawMartDashboard} from './supermarket-dashboard.js';
import {tickMart} from './supermarket-business.js';
import {martNpcAt,createMartVisual} from './supermarket-npc.js';
import {createMartUI} from './supermarket-ui.js';
import {USED_MARKET,marketEligible,usedListings,usedQuote,tradeUsedVehicle} from './used-vehicles.js';
import {ATM_PLACES,atmById,ATM_LIMIT,bankQuote,bankAmounts,bankStatement} from './banking.js';
import {createCloudSync} from './cloud-save.js';
import {restockMarket} from './market-economy.js';
import {careerSummary} from './career-ledger.js';
import {rankInfo,careerPay} from './career-progression.js';
import {createCityCollision} from './city-collision.js';
import {tunnelCameraHeight} from './highway-world.js';
import {CONTRACT_PLOT,tickFarmShift,fieldCrop} from './farm-career.js';
import {FARM_CROPS,FARM_PLOTS,farmAction,stepFarm,cropStatus,createFarmVisual} from './farming.js';
import {ECO_PLACES,ECO_MISSION,createEcoFalls} from './eco-district.js';
import {TRANSPORT_PLACES,busRoute} from './transport-district.js';
import {INDUSTRIAL_IDS,INDUSTRIAL_INFO,INDUSTRIAL_JOB} from './industrial-district.js';
import {createHomeExteriorLoader} from './imported-home.js';
import {buildLuxuryBlock} from './luxury-district.js';
import {APARTMENT_INFO,apartmentAccess} from './apartment-district.js';
import {createCivicFountain,civicInfo} from './civic-district.js';
import {learnSocial,giftOptions,giveGift,friendship,friendshipLabel,reputation,retailDiscount} from './npc-social.js';
import {dialogueNode,recordTalk,acceptTalkMission,talkMission,TOPIC_LABELS} from './npc-dialogue.js';
import {createPedestrianPlanner,advancePedestrian} from './npc-navigation.js';
import {NPC_HOUSEHOLDS,appointment,appointmentAnchor,counterShift,residentLocation} from './npc-routines.js';
import {createHeldState,canHold,startHeld,clearHeld,stepHeld,ownsHeldItem,buildHeldProps,placeHeldProp,isDrink} from './interactive-items.js';
import {vehicleTelemetry,customTailColor,vehicleRGBEnabled,toggleVehicleRGB} from './engine-lighting.js';
import {boardingPose,setHingedDoor,updateHatch} from './vehicle-animation.js';
import * as T from './three.module.js';
import {createLuxuryInterior} from './luxury-interior.js';
import {SAVE_KEY, BACKUP_KEY, CORRUPT_KEY, migrateSave, serializeSave, defaultProfile} from './save.js';
import {createQuality, sampleFps, pixelRatioFor, nextMode, QUALITY_LEVELS,frameLimit,nextFrameLimit,renderDeadline} from './quality.js';
import {buildStreet} from './street.js';
import {OUTFITS, SKIN_TONES, HAIR_COLORS, HAIR_STYLES, ACCESSORIES, EYE_COLORS, acquireOutfit, buildCharacter, dressCharacter, customizeCharacter, poseCharacter, poseBikeRider, poseCockpitDriver, cockpitArmsOnly, advanceGaitPhase, locomotionPose, POSES} from './character.js';
import {createAssetManager,cloneRiggedScene} from './asset-system.js';
import {createLiveWorld,updateLiveWorld,nextWeather,weatherLabel,worldLighting,formatClock,phaseAt,snapshotWorldSettings} from './world-system.js';
import {createAudioEngine,vehicleVoiceId,createBackfireSequencer} from './audio-engine.js';
import {stepVehicleSpeed} from './drive-dynamics.js';
import {createVehiclePhysics,tractionTune,stepVehicleSteering,stepSuspension} from './vehicle-physics.js';
import {STORY_MISSIONS,storyTarget,canAdvanceStory,advanceStory,SIDE_MISSIONS,sideTarget,startSide,sideWindow,canAdvanceSide,advanceSide} from './mission-system.js';
import {findRoute,routeLength,ROAD_EDGES,routeCacheStats} from './navigation.js';
import {recoverSave,persistSave} from './save-center-core.js';
import {createChunkStreamer,chunkKey,createStaticChunkIndex} from './streaming.js';
import {pedestrianIntent,trafficRoute,trafficStep,wrapAngle,signalPhase,trafficConditions,trafficCanToggle,routeJunctions,RESIDENTS,residentById,residentRoutine,meetResident,residentDialogue} from './living-city.js';

import {createFestival} from './festival.js';
import {FESTIVAL_SITE,FESTIVAL_EVENTS,PARADE_ROUTE,festivalEvent} from './festival-rules.js';
import {CAMERA_MODES,CAMERA_NAMES,detached,safeFraction,spatialMix,smoothFactor} from './experience.js';
import {createVisualDistrict,pilotBuilding} from './visual-v9.js';
import {createRebornArt,TOUR_STOPS,tourProgress,visitTour} from './reborn.js';
import {createScenicWorld} from './scenic-v11.js';
import {humanoidBoneNames,humanoidClipNames} from './model-studio-core.js';
import {BIKE_SPECS,NEW_BIKE_SPECS,buildVietnamBike,poseVietnamBike,prepareImportedBike,updateABDashboard,updateWaveDashboard,updateVisionDashboard} from './vietnam-bikes.js';
import {SUPERCAR_SPECS,LUXURY_CAR_SPECS,buildSupercar,poseSupercar} from './supercars.js';
import {SPECTRAL_SPEC,loadSpectralSource,prepareSpectral} from './spectral.js';
import {createNightCinema,makeNightEnvironment,nightStrength,signBrightness,lampTint} from './night-cinema.js';
import {PREMIUM_CARS,BUGATTI_SPEC,loadPremiumCar,disposePremiumCar} from './premium-cars.js';
import {ROAD_X,ROAD_Z,insideCity,expansionDistrict,PLACES,GPS_PLACES,placeById,JOBS,careerTarget,careerContract,cancelCareer,startCareer,advanceCareer,canWork,transfer,EXTRA_LAMPS} from './city-life.js';
import {TAXI_ROUTES,taxiStatus} from './taxi-career.js';
import {DELIVERY_ORDERS,deliveryStatus} from './delivery-career.js';
import {TRUCK_ROUTES,TRUCK_SPEC,truckStatus,truckDriveSpec} from './truck-career.js';
import {kitchenQuestion} from './kitchen-career.js';
import {SHOWROOM_CENTER,showroomQuestion} from './showroom-career.js';
import {REPAIR_ORDERS,repairOrder,repairQuestion} from './mechanic-career.js';
import {BUS_ROUTES,BUS_SPEC,busStatus,busDriveSpec} from './bus-career.js';
import {buildCityBus} from './bus-model.js';
import {canCallOwnedVehicle,callOwnedVehicle} from './vehicle-call.js';
import {TRUCK_INDEX,BUS_INDEX} from './vehicle-limits.js';
import {buildCityTruck} from './truck-model.js';
import {buildExpansion} from './expansion-world.js';
import {RURAL_PLACES,BRIDGE_Z,RURAL_LIMIT,discoverRural} from './countryside.js';
import {groundHeight,groundGrade,headingGrade,surfaceStrips,terrainSpeed,alignVehicle} from './terrain.js';
import {buildCountryside} from './countryside-world.js';
import {HOMES,HOME_STYLES,homeById,hasHome,buyHome,sellHome,isLet,letQuote,startLet,advanceEstateTime,collectRent,rentValue,advanceHousingTime,restAtHome,homeLayout,homeAllowed,buildHome,applyHomeStyle,setHomeStyle,homeLocked,setHomeLock,garageLayout,storeHomeCar,releaseHomeCar} from './housing.js';
import {RETAIL,retailById,productById,quoteDiscountedCart,retailOffer,checkout,retailLayout,retailAllowed,buildRetail} from './retail.js';
import {CUSTOM_PACKAGES,customStyle,buyCustomStyle,applyCustomFinish,WORKSHOP,workshopAllowed,buildWorkshop,carCondition,damageVehicle,repairQuote,repairVehicle} from './workshop.js';
import {CONTACTS,contactById,addPhoneMessage,unreadPhone,phoneThread,readPhoneThread,replyPhone} from './phone.js';
import {itemEnergy,useFood,stepDaily,sprintFactor,restoreDaily} from './daily-life.js';
import {DEALERS,dealerById,dealerModels,purchaseVehicle,ACCESSORY_OPTIONS,EXTRA_ACCESSORIES,accessoryStyle,extraAccessoryState,buyAccessory,buyAccessoryExtra,supportsAccessories,applyBikeAccessory,applyBikeExtras} from './dealership.js';
import {orbitPose,fitDisplay,disposeDisplay} from './showroom.js';
import {BUSINESSES,businessById,businessStats,buyBusiness,restockBusiness,startBusinessShift,serveBusinessOrder,cancelBusinessShift,withdrawBusiness} from './business.js';
import {planTaxi,taxiMotion,advanceTaxi,settleTaxi,taxiTrafficLimit,taxiSnapshot,restoreTaxi,taxiReceipts,recordTaxiReceipt} from './taxi-service.js';
import {TRACK,TRACK_START,TRACK_GATES,trackAllowed,newTrial,stepTrial,recordTrial,trackTime,trackOutline,buildRaceTrack} from './race-track.js';
import {surfaceKind,createSurfaceTextures,planarUv} from './surface-textures.js';
import {townhouseEligible,buildTownhouse} from './vietnam-townhouses.js';
import {architectureKind,createArchitectureMaterials,ARCHITECTURE_KINDS} from './architecture-materials.js';
import {createNature} from './nature.js';
import {createSolarRig,structuralCaster,markActorShadows} from './lighting.js';
import {createWeatherRig} from './weather.js';
import {CINEMA_SHOTS,PHOTO_LENSES,PHOTO_SPEEDS,createPhotoSettings,photoAction,shotPose,directionAngles,lensFov,stepLens,freeMove} from './cinematic-camera.js';
import {attachABEffects,updateABEffects,hasABEffects,vehicleLampList} from './ab-premium-fx.js';
const BUILD_ID='V22.0-BUSINESS';
const abBackfire=createBackfireSequencer();
const lampCache=new WeakMap();
const nature=createNature(T);
const architectureStats={concrete:0,glass:0,metal:0,wood:0};
const townhouseStats={blocks:0,parts:0};
const mobileDevice=/iPhone|iPad|iPod|Android/i.test(globalThis.navigator?.userAgent||'') || (globalThis.navigator?.maxTouchPoints>1 && /Mac/i.test(globalThis.navigator?.platform||''));
const VEHICLE_ASSETS=['vehicle-comet-hatch','vehicle-vinh-xanh-suv','vehicle-hoang-hon-sport'];
const VEHICLE_PAINTS=[
  {title:'Xanh sông Lô',color:0x167a73},{title:'Đỏ Thành Tuyên',color:0xb94f4a},{title:'Vàng hoàng hôn',color:0xd09f50},
  {title:'Xanh đại dương',color:0x376f9c},{title:'Tím đêm',color:0x5b527f},{title:'Bạc sương',color:0xb8c3c5},
  {title:'Đỏ rượu AB',color:0x8e173d},{title:'Trắng ngọc Wave',color:0xf3f4f4},{title:'Xanh ngọc Vision',color:0x287e83}, ...NEW_BIKE_SPECS.map(b=>({title:b.name,color:b.color})), ...LUXURY_CAR_SPECS.map(c=>({title:c.name,color:c.color}))
];

const $ = id => document.getElementById(id);
let quality=null; // được gán sau khi tải dữ liệu lưu
let renderer;
function showGraphicsRecovery(message){$('graphicsRecoveryMessage').textContent=message;$('graphicsRecovery').hidden=false;}
try {
  renderer = new T.WebGLRenderer({antialias: false, powerPreference: mobileDevice?'low-power':'high-performance'});
} catch {
  $('panelBody').textContent = 'Không mở được đồ họa 3D. Hãy thử Safari phiên bản mới trên iPhone.';
  $('close').hidden = true;
  $('intro10').hidden = true;
  showGraphicsRecovery('Trình duyệt không khởi tạo được WebGL. Bản lưu vẫn được giữ trên thiết bị. Thử mở lại hoặc quản lý bản lưu.');
  throw new Error('WebGL unavailable');
}
$('world').append(renderer.domElement);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.08;
if(renderer.shadowMap) {
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
}
let contextLost=false;
renderer.domElement.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  contextLost=true;
  clearInput();audio.setMuted(true);last=0;
  profile.settings.worldMinutes=liveWorld.minutes;profile.settings.weather=liveWorld.weather;saveGame();
  measuringSince=0;measuredFrames=0;
  $('fps11').textContent='GPU gián đoạn';
  announce('Đồ họa bị gián đoạn. Đang chờ trình duyệt khôi phục…');
  showGraphicsRecovery('GPU bị gián đoạn. Game đã tạm dừng mô phỏng. Có thể chờ tự khôi phục hoặc mở lại bằng chế độ nhẹ.');
});
renderer.domElement.addEventListener('webglcontextrestored',()=>{
  contextLost=false;last=0;lastWorldRender=-Infinity;
  $('graphicsRecovery').hidden=true;
  if(quality?.mode==='auto'){quality.level='low';quality.scale=mobileDevice?.45:.7;resize();setSky();}
  audio.setMuted(!running||!profile.settings.audio);
  announce('Đã khôi phục đồ họa.');
});
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(61, 1, .1, 210);
// V17.6 shared cockpit rig, visible only in first-person car views.
const cockpitRig=createLuxuryInterior(T),cabin11=cockpitRig.root;scene.add(cabin11);

const sun = new T.DirectionalLight(0xffc491, 2.45);
const ambient = new T.HemisphereLight(0xc0e5ff, 0xc89371, 2);
sun.position.set(-35, 42, 19);
sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);
sun.shadow.camera.left=sun.shadow.camera.bottom=-42;
sun.shadow.camera.right=sun.shadow.camera.top=42;
sun.shadow.camera.near=1;
sun.shadow.camera.far=110;
sun.shadow.bias=-.00018;
scene.add(sun, ambient);
scene.fog = new T.FogExp2(0xf3ba98, .006);

// A lightweight local environment map gives PBR paint and glass real reflections without an online dependency.
const environmentFaces=[0x9fc9df,0x9fc9df,0xc5e0eb,0x6b8176,0xe9c59a,0x789aaa].map(color=>{
  const canvas=document.createElement('canvas');canvas.width=canvas.height=64;
  const context=canvas.getContext('2d');const base=new T.Color(color);for(let y=0;y<64;y++){const shade=base.clone().lerp(new T.Color(y<30?0xc4dcf0:0x4f5651),Math.abs(y-30)/64*.9);context.fillStyle='#'+shade.getHexString();context.fillRect(0,y,64,1);}
  context.fillStyle='rgba(255,248,219,.30)';context.fillRect(12,17,15,8);
  return canvas;
});
scene.environment=new T.CubeTexture(environmentFaces);
scene.environment.colorSpace=T.SRGBColorSpace;
scene.environment.needsUpdate=true;
const dayEnvironment=scene.environment,nightEnvironment=makeNightEnvironment(T);
let renderWidth=0,renderHeight=0,renderRatio=0;
function resize() {
  const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight),dpr=Number.isFinite(devicePixelRatio)&&devicePixelRatio>0?devicePixelRatio:1;
  const ratio=quality?pixelRatioFor(quality,dpr,w,h):Math.min(dpr,1.25,Math.sqrt(680000/(w*h)));
  if(w===renderWidth&&h===renderHeight&&ratio===renderRatio)return;
  if(ratio!==renderRatio)renderer.setPixelRatio(ratio);
  renderer.setSize(w,h);renderWidth=w;renderHeight=h;renderRatio=ratio;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const cube = new T.BoxGeometry();
const cylinder = new T.CylinderGeometry(1,1,1,10);
const sphere = new T.IcosahedronGeometry(1,2);
const sphereLOD = new T.IcosahedronGeometry(1,0);
const cone = new T.ConeGeometry(1,1,6);
const capsule = new T.CapsuleGeometry(.36,.28,3,8);
const floorShadow = new T.MeshBasicMaterial({color:0x1a252b,transparent:true,opacity:.22,depthWrite:false});
const solarRig=createSolarRig(T,scene,sun,ambient,renderer,floorShadow);
const shadowGeometry = new T.CircleGeometry(1,16);
function shadow(parent,width,length) {
  const disk = new T.Mesh(shadowGeometry,floorShadow);
  disk.rotation.x=-Math.PI/2;
  disk.position.y=.065;
  disk.scale.set(width,length,1);
  parent.add(disk);
}
const materials = new Map();
const instancedMaterials=new Map();
const surfaceTextures=createSurfaceTextures(T);
const architectureMaterials=createArchitectureMaterials(T);
function material(color) {
  if (!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.8}));
  return materials.get(color);
}
function instancedMaterial(geometry,kind='') {
  if(ARCHITECTURE_KINDS.includes(kind))return architectureMaterials.get(kind);
  const key=geometry.id+':'+kind;
  if(!instancedMaterials.has(key)) instancedMaterials.set(key,surfaceTextures.attach(new T.MeshStandardMaterial({color:0xffffff,roughness:.8}),kind));
  return instancedMaterials.get(key);
}
function part(parent, color, x,y,z,w,h,d, geometry=cube) {
  const mesh = new T.Mesh(geometry, material(color));
  mesh.position.set(x,y,z);
  mesh.scale.set(w,h,d);
  parent.add(mesh);
  return mesh;
}
const solids = [];
const batches = new Map();
const nightBatches = new Map(),nightMeshes=[];
const staticChunkMeshes=[];
let importedHomeScene=null,importedHomeLoader=null;
let staticChunkContext=null;
function staticPart(color,x,y,z,w,h,d,geometry=cube, tilt=0,architecture='') {
  const chunk=staticChunkContext;
  const kind=geometry===cube&&!tilt?(architecture||surfaceKind(color,w,h,d)):'';
  if(ARCHITECTURE_KINDS.includes(kind))architectureStats[kind]++;
  const casts=structuralCaster(w,h,d);
  const key = geometry.id+':'+(chunk??'global')+':'+kind+':'+Number(casts);
  if (!batches.has(key)) batches.set(key,{geometry,chunk,kind,casts,transforms:[],colors:[]});
  const object = new T.Object3D();
  object.position.set(x,y,z);
  object.scale.set(w,h,d);
  object.rotation.z = tilt;
  object.updateMatrix();
  batches.get(key).transforms.push(object.matrix);
  batches.get(key).colors.push(color);
}
function architecturePart(kind,color,x,y,z,w,h,d){staticPart(color,x,y,z,w,h,d,cube,0,kind);}
function nightPart(color,x,y,z,w,h,d,geometry=cube) {
  const chunk=staticChunkContext,key=geometry.id+':'+(chunk??'global');
  if(!nightBatches.has(key))nightBatches.set(key,{geometry,chunk,transforms:[],colors:[]});
  const object=new T.Object3D();object.position.set(x,y,z);object.scale.set(w,h,d);object.updateMatrix();
  nightBatches.get(key).transforms.push(object.matrix);nightBatches.get(key).colors.push(color);
}
const signAtlas=document.createElement('canvas');signAtlas.width=768;signAtlas.height=192;
const signPen=signAtlas.getContext('2d'),signTexture=new T.CanvasTexture(signAtlas);signTexture.colorSpace=T.SRGBColorSpace;signTexture.generateMipmaps=false;signTexture.minFilter=T.LinearFilter;
const signMaterial=new T.MeshBasicMaterial({map:signTexture});const illuminatedSigns=new Set([signMaterial]);let signCount=0;
function atlasSign(text,w,h,background,foreground='#fff0bb',fontSize=30){
 const slot=signCount++;if(slot>=9)throw new Error('Sign atlas capacity exceeded');const col=slot%3,row=Math.floor(slot/3),x=col*256,y=row*64;
 signPen.fillStyle=background;signPen.fillRect(x,y,256,64);signPen.strokeStyle=foreground;signPen.strokeRect(x+5,y+5,246,54);signPen.fillStyle=foreground;signPen.font=`bold ${fontSize}px system-ui`;signPen.textAlign='center';signPen.textBaseline='middle';signPen.fillText(text,x+128,y+33,225);signTexture.needsUpdate=true;
 const geometry=new T.PlaneGeometry(w,h),uv=geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(x+1+uv.getX(i)*254)/768,1-(y+1+(1-uv.getY(i))*62)/192);
 return new T.Mesh(geometry,signMaterial);
}
function shopSign(text,x,y,z,background){const sign=atlasSign(text,4.5,1.125,background);sign.position.set(x,y,z);scene.add(sign);for(const dy of [-.59,.59])nightPart(0x8deaff,x,y+dy,z+.025,4.55,.065,.04);}
function storefront(x,z,side,label,trim) {
  const wall=x+side*7.53;
  for (const offset of [-4.4,0,4.4]) {
    architecturePart('glass',0x3a6669,wall,1.32,z+offset,.065,2.06,2.8);
    staticPart(0xffde9f,wall-side*.01,2.38,z+offset,.16,.14,3);
    architecturePart('wood',0x68413a,wall+side*.11,.33,z+offset,.38,.25,2.6);
    nightPart(0xffd698,wall+side*.052,1.32,z+offset,.025,1.82,2.55);
    nightPart(0xffe6ba,wall+side*.62,2.53,z+offset,.07,.05,2.6);
  }
  for(let i=0;i<21;i++) {
    staticPart(i%2===0?trim:0xffe1a5,wall+side*.53,2.64,z+(i-10)*.6,1.12,.16,.60,cube,side*-.16);
  }
  staticPart(trim,wall+side*.08,3.36,z,.21,1.25,5.1);
  const plaque=atlasSign(label,4.8,1.2,'#254247','#ffe2aa',28);
  plaque.position.set(wall+side*.191,3.36,z);
  plaque.rotation.y=side*Math.PI/2;
  scene.add(plaque);
  const neon=side===1?0xffbf70:0x86eaff;
  for(const dy of [-.62,.62])nightPart(neon,wall+side*.226,3.36+dy,z,.045,.055,4.9);
  for(const dz of [-2.43,2.43])nightPart(neon,wall+side*.226,3.36,z+dz,.045,1.24,.055);
  for(const offset of [-5.6,5.6]) {
    staticPart(0xad614b,wall+side*1.35,.29,z+offset,.46,.54,.46,cylinder);
    staticPart(0x408063,wall+side*1.35,.75,z+offset,.45,.46,.45,sphere);
  }
}
const visualV9=createVisualDistrict(T,scene,(mesh,key)=>{mesh.userData.staticChunk=key;staticChunkMeshes.push(mesh);});
const reborn=createRebornArt(T,scene,(mesh,key)=>{mesh.userData.staticChunk=key;staticChunkMeshes.push(mesh);});
function buildCity() {
  staticPart(0x527d75,0,-.22,0,211,.4,225);
  staticPart(0x2b8c9c,-140,-.34,0,87,.27,300);
  staticPart(0xebba7c,-101,-.08,0,10,.18,225);
  // The long riverside pavement belongs to local chunks rather than a global draw batch.
  for(let z=-120;z<120;z+=30){const a=Math.max(-98.5,z),b=Math.min(98.5,z+30);if(b<=a)continue;staticChunkContext=chunkKey(-95,(a+b)/2);staticPart(0xdfd5bc,-95,.02,(a+b)/2,3,.18,b-a);}staticChunkContext=null;
  for (let i=-3;i<=3;i++) {
    const road=i*30;
    staticPart(0x354550,road,.01,0,9,.04,195);
    staticPart(0x354550,0,.014,road,195,.04,9);
    for (let d=-93;d<=93;d+=3) {
      if (Math.abs(d-Math.round(d/30)*30)<5) continue;
      staticPart(0xe6bd75,road,.044,d,.13,.02,1.15);
      staticPart(0xe6bd75,d,.047,road,1.15,.02,.13);
    }
  }
  // Vạch qua đường ở ba trục chính: chi tiết nhỏ nhưng giúp tỷ lệ phố thật hơn khi đi bộ/lái xe.
  for(const x of [-60,0,60])for(const z of [-60,0,60])for(const offset of [-3,-1.8,-.6,.6,1.8,3]){
    staticPart(0xf2ead8,x+offset,.058,z-5.8,.72,.018,2.15);
    staticPart(0xf2ead8,x-5.8,.06,z+offset,2.15,.018,.72);
  }
  const colors=[0xc28373,0x5f8a92,0xc5a278,0x808ca6,0x9aad91];
  for (let i=-3;i<3;i++) for (let j=-3;j<3;j++) {
    const x=i*30+15,z=j*30+15;
    staticChunkContext=chunkKey(x,z);
    staticPart(0xbbc0aa,x,.06,z,20,.24,20);
    for(const side of [-1,1]) {
      staticPart(0xe0cdb2,x+side*9.92,.18,z,.25,.12,19.9);
      staticPart(0xe0cdb2,x,.18,z+side*9.92,19.9,.12,.25);
    }
    if ((i+j+8)%4===0) {
      staticPart(0x6d946f,x,.18,z,18,.05,18);
      staticPart(0xe1d6b6,x,.21,z,1.5,.04,18);
      // Low profile garden beds and stone path edging, kept inside existing parks.
      for(const s of [-1,1]){staticPart(0xa9a18b,x+s*.9,.235,z,.18,.04,18);for(const dz of [-7.5,7.5]){staticPart(0xa58c67,x+s*4.5,.22,z+dz,5,.045,1.25);nature.patch(x+s*4.5,z+dz,5,1.25,.245,true);}}
      nature.park(x,z,.206);
      for (const side of [-6,6]) {
        palm(x+side,z-5,.205);
        palm(x+side,z+5,.205);
        architecturePart('wood',0xbf8758,x+side,.47,z,2.6,.18,.65);
      }
      if(i===0&&j===0){
        staticPart(0xd8d0b8,x,.42,z,3.4,.42,3.4,cylinder);
        staticPart(0x5ca9b2,x,.68,z,2.9,.16,2.9,cylinder);
        staticPart(0xd8d0b8,x,1.35,z,.52,1.5,.52,cylinder);
        staticPart(0x5ca9b2,x,2.25,z,.17,1.25,.17,cylinder);
        nightPart(0x8eeaf1,x,2.55,z,.26,.22,.26,sphere);
      }
      staticChunkContext=null;
      continue;
    }
    const color=colors[(i*7+j+30)%colors.length];
    const outer=Math.abs(i)>=2||Math.abs(j)>=2;
    const landmark=i===2&&j===2;
    const secondaryTower=i===2&&j===-3;
    const height=landmark?42:secondaryTower?34:outer?12+((i*17+j*13+160)%20):5+((i*17+j*13+100)%12);
    const townhouse=townhouseEligible(i,j,height);
    const shop=(i===-1||i===0)&&j>=-2&&j<=1;
    architecturePart('concrete',color,x,height/2,z,15,height,15);
    architecturePart('concrete',0x344852,x,height,z,15.5,.32,15.5);
    if(!townhouse)staticPart(0x435567,x+3,height+.64,z-3,3.5,1.1,2.4);
    if(!townhouse&&!outer){for(const q of [-5,0,5]){staticPart(0x8c6150,x+q,height+.22,z,4.55,.35,14.8);staticPart(0xc4b09a,x+q,height+.68,z-6.4,4.6,.75,.24);}}
    if(!townhouse&&outer){for(const side of [-1,1]){staticPart(0x78959a,x+side*6.8,height*.54,z+7.56,.27,height*.88,.18);staticPart(0x78959a,x+7.56,height*.54,z+side*6.8,.18,height*.88,.27);}}
    solids.push([x,z,7.5,7.5]);
    const pilot=pilotBuilding(i,j);
    if(townhouse){townhouseStats.blocks++;townhouseStats.parts+=buildTownhouse((c,x,y,z,w,h,d,tag)=>architecturePart(architectureKind(tag),c,x,y,z,w,h,d),{x,z,height,i,j,shop},nightPart);}
    if(!townhouse&&pilot)visualV9.building(x,z,height,staticChunkContext);
    if(!townhouse&&!pilot)reborn.building(x,z,height,staticChunkContext,(i*7+j+32)%4,(i===-1||i===0)&&j>=-2&&j<=1);
    // V11.2: stepped parapets and deep window frames on the central streets.
    if(!townhouse&&!outer){
      const trim=[0x73584b,0xc2ad89,0x4e6565][Math.abs(i*3+j)%3];
      for(const q of [-5,0,5]){
        const roofH=.4+(Math.abs(i*5+j*3+q)%3)*.22;
        staticPart(trim,x+q,height+roofH/2,z+7.39,4.6,roofH,.24);
        staticPart(0xe2cbb1,x+q,height+roofH,z+7.39,4.75,.12,.34);
        for(let y=4.45;y<height-1;y+=3.2){
          staticPart(trim,x+q,y,z+7.59,.10,1.65,.12);
          staticPart(trim,x+q,y+.82,z+7.59,2.1,.10,.12);
          staticPart(0xd8c8b5,x+q,y-.85,z+7.66,2.2,.13,.24);
        }
      }
      for(const side of [-1,1])staticPart(trim,x+side*7.45,height/2,z+7.58,.15,height,.14);
    }
    staticPart(0x273c49,x,.95,z+7.52,1.6,1.9,.09);
    staticPart(0xecd8ad,x,2,z+7.7,2.75,.22,.48);
    if(!townhouse&&!pilot)for(let level=4.45;level<height-.8;level+=4.4) {
      staticPart(color,x,level,z,15.25,.21,15.25);
      staticPart(0x424b55,x,level+.22,z+7.72,4.8,.12,.65);
      staticPart(0xd5b18d,x,level+.43,z+8.03,4.8,.35,.075);
    }
    if(landmark||secondaryTower) {
      staticPart(0x314b5d,x,height+2.8,z,4.1,5.4,4.1);
      staticPart(0xe7b85c,x,height+9,z,.18,7,.18);
    }
    if((i===-1 || i===0)&&j>=-2&&j<=1) storefront(x,z,i===-1?1:-1,
      ['TẠP HÓA TUYÊN QUANG','CÀ PHÊ HIÊN',i===-1?'TIỆM ÁO HIÊN':'TIỆM BÁNH THÀNH TUYÊN','SỬA XE SÔNG LÔ'][j+2],
      i===-1?0xa94736:0x19746c);
    staticChunkContext=null;
  }
  for(let z=-90;z<=90;z+=8) {
    palm(-95,z,.11);
    staticPart(0xdec394,-93,.63,z,.26,1.16,.26);
    staticPart(0xdec394,-93,.98,z+3.9,.16,.15,8);
  }
  for(const edge of [-5.8,5.8]) for(let i=-3;i<=3;i++) {
    staticPart(0xdfddc7,i*.99,.051,edge,.49,.017,1.7);
    staticPart(0xdfddc7,edge,.051,i*.99,1.7,.017,.49);
  }
  shopSign('TUYÊN QUANG CITY',-5.7,4.2,-10,'#305859');
  staticPart(0x514642,-7.7,2,-10.1,.18,4.4,.18);
  staticPart(0x514642,-3.7,2,-10.1,.18,4.4,.18);
  // Skyline nền nằm ngoài ranh giới chơi, luôn hiện để thành phố có chiều sâu ngay cả khi chunk gần đang streaming.
  [-75,-50,-25,0,25,50,75].forEach((x,index)=>{
    const height=[32,45,38,58,41,50,34][index],width=index===3?13:15;
    staticPart([0x40576a,0x675b65,0x4c6773][index%3],x,height/2,-104,width,height,8);
    staticPart(0x263d4c,x,height+.5,-104,width+1,1,9);
    if(index===3){staticPart(0xe7b85c,x,height+7,-104,.22,13,.22);}
    for(let floor=3;floor<height-1;floor+=3)for(const offset of [-4,0,4]){
      if(Math.abs(offset)<width/2-1){
        architecturePart('glass',0x294b5c,x+offset,floor,-99.94,1.25,1.15,.05);
        if((floor+index)%6<2)nightPart(0xffd58a,x+offset,floor,-99.87,1.05,.95,.03);
      }
    }
  });
  // Trạm chờ xe buýt nhẹ bằng geometry có sẵn, đặt dọc các đại lộ chính.
  [[-34,5.4,0],[34,-5.4,Math.PI],[-5.4,-34,Math.PI/2],[5.4,34,-Math.PI/2]].forEach(([x,z,rotation])=>{
    const c=Math.cos(rotation),s=Math.sin(rotation),place=(color,lx,y,lz,w,h,d)=>{
      const wx=x+lx*c-lz*s,wz=z+lx*s+lz*c;staticPart(color,wx,y,wz,w,h,d);
    };
    place(0x243d49,0,2.35,0,3.7,.16,1.15);place(0x88a7ad,0,1.25,.48,3.5,2.35,.08);
    place(0x30545a,-1.72,1.22,0,.11,2.35,1.05);place(0x30545a,1.72,1.22,0,.11,2.35,1.05);
    place(0xd5b18d,0,.57,.1,2.7,.16,.5);place(0xe7b85c,2.25,1.55,0,.22,3.1,.22);
  });
  // Festival promenade: overhead lantern canopy at safe clearance. Existing collision map unchanged.
  for(const z of [6,16,26,34,44,54]){
    for(const x of [-5.2,5.2]){staticPart(0x43514f,x,2.6,z,.10,5.2,.10);staticPart(0x9c7445,x,5.18,z,.23,.20,.23);}
    for(let n=0;n<=10;n++){const x=n-5,y=5.25-.52*(1-(x/5)**2);staticPart(0x4b4c46,x,y+.24,z,1.02,.027,.027);staticPart(0xc64436,x,y-.12,z,.31,.44,.31,sphereLOD);staticPart(0xdeb36a,x,y+.10,z,.18,.05,.18,cylinder);nightPart(0xffad53,x,y-.12,z,.315,.445,.315,sphereLOD);staticPart(0xb33430,x,y-.39,z,.036,.18,.036);}
  }
  // Dãy núi thấp phía chân trời tạo chiều sâu địa hình Tuyên Quang.
  // V11 layered ridges and river replace cone mountains and strips.
  for(const x of [-86,-64,-56,-34,-26,-4,4,26,34,56,64,86]) for(const z of [-64,-34,-4,26,56,86]) {
    staticPart(0x354450,x,1.64,z,.13,3.3,.13);
    staticPart(0x303942,x+.25,3.37,z,.78,.12,.36);
    staticPart(0xffdfae,x+.25,3.29,z,.66,.075,.31);
    nightPart(lampTint({x:x+.25,z}),x+.25,3.245,z,.60,.035,.27);
  }
  const worldSign=(facility,x,y,z,key)=>{
    const c=document.createElement('canvas');c.width=512;c.height=128;const pen=c.getContext('2d');pen.fillStyle='#213d47';pen.fillRect(0,0,512,128);pen.strokeStyle='#e6c68d';pen.strokeRect(6,6,500,116);pen.fillStyle='#fff0cd';pen.font='bold 36px system-ui';pen.textAlign='center';pen.textBaseline='middle';pen.fillText(facility.short,256,64,478);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const mesh=new T.Mesh(new T.PlaneGeometry(5.4,1.35),new T.MeshBasicMaterial({map:tex}));mesh.position.set(x,y,z);mesh.rotation.y=-Math.PI/2;mesh.userData.staticChunk=key;staticChunkMeshes.push(mesh);scene.add(mesh);illuminatedSigns.add(mesh.material);for(const dy of [-.70,.70])nightPart(0xffd28b,x-.035,y+dy,z,.035,.05,5.45);
  };
  const worldBuilder={part:staticPart,night:nightPart,chunk:key=>{staticChunkContext=key;},solid:b=>solids.push(b),tree:palm,park:(x,z)=>nature.park(x,z,.241),sign:worldSign};
  buildExpansion({...worldBuilder,customHome:(p,key)=>{
    const group=new T.Group(),fallback=new T.Group();group.name='CustomHomeExterior';group.userData.staticChunk=key;group.add(fallback);scene.add(group);staticChunkMeshes.push(group);
    buildLuxuryBlock({part:(...args)=>part(fallback,...args),night:(...args)=>part(fallback,...args),solid:()=>{},tree:()=>{},sign:()=>{},key},p);
    importedHomeScene={group,fallback,p};
  }});
  const hillBatches=new Map();
  const surface=(color,x,y,z,w,h,d)=>{if(x+w/2<=340){staticPart(color,x,y,z,w,h,d);return;}const chunk=staticChunkContext,kind=surfaceKind(color,w,h,d),key=chunk+':'+kind;let data=hillBatches.get(key);if(!data){data={pos:[],colors:[],chunk,kind};hillBatches.set(key,data);}const c=new T.Color(color);for(const strip of surfaceStrips(x,z,w,d,y+h/2)){data.pos.push(...strip);for(let i=0;i<6;i++)data.colors.push(c.r,c.g,c.b);}};
  buildCountryside({...worldBuilder,sphere,cylinder,box:cube,surface,
    part:(color,x,y,z,...rest)=>staticPart(color,x,y+groundHeight(x,z),z,...rest),
    night:(color,x,y,z,...rest)=>nightPart(color,x,y+groundHeight(x,z),z,...rest),
    sign:(p,x,y,z,key)=>worldSign(p,x,y+groundHeight(x,z),z,key),
    tree:(x,z)=>palm(x,z,groundHeight(x,z))});
  const hillMaterials=new Map();
  for(const data of hillBatches.values()){const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(data.pos,3));geometry.setAttribute('color',new T.Float32BufferAttribute(data.colors,3));geometry.computeVertexNormals();geometry.computeBoundingSphere();if(data.kind)planarUv(T,geometry);if(!hillMaterials.has(data.kind))hillMaterials.set(data.kind,surfaceTextures.attach(new T.MeshStandardMaterial({vertexColors:true,roughness:.91}),data.kind));const mesh=new T.Mesh(geometry,hillMaterials.get(data.kind));mesh.name='V14.3 hill surface';mesh.receiveShadow=true;mesh.userData.staticChunk=data.chunk;staticChunkMeshes.push(mesh);scene.add(mesh);}

  for (const {geometry,chunk,kind,casts,transforms,colors} of batches.values()) {
    const mesh=new T.InstancedMesh(geometry,instancedMaterial(geometry,kind),transforms.length);
    transforms.forEach((matrix,i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(colors[i]));});
    mesh.computeBoundingSphere();mesh.userData.staticChunk=chunk;mesh.castShadow=casts;mesh.receiveShadow=true;
    if(chunk){staticChunkMeshes.push(mesh);if(geometry===sphere)mesh.userData.lodSphere=true;}
    scene.add(mesh);
  }
  for(const {geometry,chunk,transforms,colors} of nightBatches.values()){
    const mesh=new T.InstancedMesh(geometry,new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:true,depthWrite:false}),transforms.length);
    transforms.forEach((matrix,i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(colors[i]));});
    mesh.computeBoundingSphere();mesh.userData.staticChunk=chunk;mesh.visible=false;nightMeshes.push(mesh);
    if(chunk)staticChunkMeshes.push(mesh);scene.add(mesh);
  }
  nature.build(scene,staticChunkMeshes);
  batches.clear();
  nightBatches.clear();
}
function palm(x,z,h=0) {nature.tree(x,z,h);}
buildCity();
const civicFountain=createCivicFountain(T,scene);
const ecoFalls=createEcoFalls(T,scene);
const farmVisual=createFarmVisual(T,scene);
const contractVisual=createFarmVisual(T,scene,[CONTRACT_PLOT]);
const contractField={plots:[null]};
const scenicV11=createScenicWorld(T,scene);
const districtLights=[[-12,5,-4],[12,5,-4]].map(([x,y,z])=>{const light=new T.PointLight(0xffca78,0,22,2);light.position.set(x,y,z);scene.add(light);return light;});
const nightCinema=createNightCinema(T,scene,EXTRA_LAMPS);
buildStreet(T, scene, solids);
const festival=createFestival(T,scene,solids);
const cityCollision=createCityCollision(solids);
const avatar = new T.Group();
scene.add(avatar);
avatar.position.set(0,0,9);
shadow(avatar,.42,.38);
const rig=buildCharacter(T, avatar, OUTFITS[0], true);markActorShadows(avatar);
const outfits=OUTFITS;
const avatarFallback=[...avatar.children];
let characterModel=null,characterMixer=null,characterActions=new Map(),characterAction=null;
let loadedHairStyles=[];
let characterBoneMap={},characterNativeStyle=true;
let loadedAccessories=[];
let cityActivity='idle',activityTimer=0,holdingLantern=false,photoPending=false,seated=false;
const held185=createHeldState(),heldProps185=buildHeldProps(T);avatar.add(heldProps185.group);
function heldAllowed185(){return canHold({driving,transition:!!transition,taxiPassenger:taxiPassenger(),detached:detached(viewMode),seated});}
function showHeld185(id,action='hold',seconds=Infinity){if(!heldAllowed185())return false;holdingLantern=false;cityProp.visible=false;return startHeld(held185,id,action,seconds);}
function stopHeld185(){clearHeld(held185);heldProps185.show(null);}
const cityProp=new T.Group();avatar.add(cityProp);cityProp.visible=false;
const lanternMesh=new T.Mesh(new T.SphereGeometry(.13,12,8),new T.MeshStandardMaterial({color:0xff8440,emissive:0xff541a,emissiveIntensity:.55}));
cityProp.add(lanternMesh);const handle=new T.Mesh(new T.TorusGeometry(.085,.012,6,12),new T.MeshStandardMaterial({color:0xeacb83}));handle.position.y=.16;cityProp.add(handle);
const cityBenches=[{x:15,z:9},{x:15,z:21},{x:-15,z:39},{x:45,z:-21}];
function nearBench(){return !indoors&&!driving&&cityBenches.find(b=>Math.hypot(avatar.position.x-b.x,avatar.position.z-b.z)<2.1);}
function toggleLantern(){if(taxiRide||driving||transition||seated)return announce('Hãy đứng trên phố trước.');stopHeld185();holdingLantern=!holdingLantern;cityProp.visible=holdingLantern;announce(holdingLantern?'Đang cầm đèn lồng':'Đã cất đèn lồng');}
function requestPhoto(){if(photoBusy||photoPending)return;if(taxiRide||driving||transition)return announce('Hãy dừng xe trước khi chụp.');stopHeld185();cityActivity='photo';activityTimer=.8;photoPending=true;announce('Đang chuẩn bị ảnh…');}
function takeCityPhoto(){if(!photoPending)return;photoPending=false;photoBusy=true;$('capture11').disabled=true;if(viewMode==='photo')$('capture11').textContent='Đang tạo…';try{renderer.domElement.toBlob(blob=>{photoBusy=false;$('capture11').disabled=false;if(!blob){$('capture11').textContent='Thử lại';return announce('Không tạo được ảnh.');}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='Tuyen-Quang-City-'+Date.now()+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);$('capture11').textContent='Chụp PNG';announce('Đã tạo ảnh thành phố.');},'image/png');}catch{photoBusy=false;$('capture11').disabled=false;$('capture11').textContent='Thử lại';announce('Trình duyệt không hỗ trợ chụp ảnh.');}}
function toggleSeat(){if(seated){seated=false;cityActivity='idle';return true;}const b=nearBench();if(!b)return false;holdingLantern=false;cityProp.visible=false;avatar.position.set(b.x,0,b.z-.25);avatar.rotation.y=0;seated=true;cityActivity='sit';clearInput();return true;}


const shopDoor = new T.Vector3(-5.8,0,15);
const shopCenter = 1000;
const shopSpawn = new T.Vector3(shopCenter,0,3.4);
const shopCounter = new T.Vector3(shopCenter,0,-2.7);
const shop = new T.Group();
shop.position.x=shopCenter;
scene.add(shop);
part(shop,0xc6ab89,0,-.11,0,11,.2,12);
part(shop,0x40584f,0,.003,-.4,4,.04,7.4);
for(const side of [-1,1]) {
  part(shop,0xdbb38b,side*5.4,1.9,0,.18,3.8,12);
  part(shop,0x946144,side*4.9,.43,-1.4,.68,.84,5.6);
  part(shop,0x604a41,side*4.82,2,-1.4,.09,.09,5.3);
  for(let i=0;i<Math.min(6,outfits.length);i++) {
    const z=-3.55+1.05*i;
    part(shop,outfits[(i+Number(side>0))%outfits.length].color,side*4.79,1.64,z,.19,.61,.64,capsule);
  }
}
part(shop,0xe0b694,0,1.9,-5.9,11,3.8,.18);
part(shop,0xdab593,0,1.9,5.9,11,3.8,.18);
part(shop,0x905e40,0,.55,-3.85,4.3,1.1,1.1);
part(shop,0xffd69a,0,1.13,-3.85,4.5,.12,1.22);
part(shop,0x323c46,.92,1.3,-3.8,.51,.24,.3);
part(shop,0x77c2ae,0,.055,4.92,2.65,.1,1.45);
// V11.2: original boutique interior details; wall-mounted fixtures preserve walkable space.
for(const side of [-1,1]){
  for(const z of [-4.6,2.25,4.5]){
    part(shop,0x755d49,side*5.26,2.45,z,.12,1.7,1.15);
    part(shop,0xaec5c0,side*5.17,2.45,z,.06,1.48,.94);
  }
  for(let k=0;k<5;k++){
    const z=-3.5+k*.85;
    part(shop,0xeadbc2,side*4.90,.96,z,.48,.11,.56);
    part(shop,outfits[k%outfits.length].color,side*4.89,1.09,z,.44,.14,.44);
  }
}
for(const x of [-3.5,0,3.5]){
  part(shop,0x4a3c31,x,3.57,0,.15,.36,.15,cylinder);
  part(shop,0xe8c68d,x,3.39,0,.64,.15,.64,cylinder);
}
for(let k=0;k<3;k++)part(shop,0xc4aa86,-1.6+k*.45,1.29,-3.82,.32,.15,.42);
bakeStatic(shop,[...shop.children]);
const clothesNpc=new T.Group();clothesNpc.name='NPC_Hien';clothesNpc.position.set(0,0,-4);clothesNpc.rotation.y=Math.PI;shop.add(clothesNpc);buildCharacter(T,clothesNpc,{color:0x7b577d,pants:0x343744});
const shopExit = new T.Vector3(shopCenter,0,4.92);
const shopMarker = new T.Mesh(new T.TorusGeometry(.9,.055,6,24),new T.MeshBasicMaterial({color:0x78ead4}));
shopMarker.rotation.x=-Math.PI/2;
shopMarker.position.copy(shopDoor).y=.065;
scene.add(shopMarker);
let indoors=false;
let activeRace=null,raceMap=null;
let activeHome=null,homePreviousView=null,homeDoorTime=0;
const homeRooms=Object.create(null);
let activeRetail=null,retailCart=null,retailPreviousView=null;
const foodRooms={},foodTrucks={},foodClocks={restaurant:0,cafe:0},foodShiftClocks={restaurant:0,cafe:0};
const foodUI=id=>createFoodUI({profile,id,near:role=>activeRetail===id&&!driving&&!transition&&foodNpcAt(id,avatar.position.x,avatar.position.z)===role,panel:openPanel,save:saveGame,resume,retail:()=>openRetailCart(id),guide:()=>setDestination(id),phone:openMuiOS,notify:msg=>npcMessage(id==='cafe'?'lan':'restaurant',msg),style:state=>{$('choices').classList.add('mart-panel');if(state)drawFoodDashboard($('panelBody'),state);}});
let martVisual=null,martInterior=null,martTruck=null,martClock=0,deliveryClock=0;
const martNear=role=>activeRetail==='supermarket'&&!driving&&!transition&&martNpcAt(avatar.position.x,avatar.position.z)===role;
const martUI=()=>createMartUI({profile,near:martNear,panel:openPanel,save:saveGame,resume,retail:()=>openRetailCart('supermarket'),guide:()=>setDestination('supermarket'),phone:openMuiOS,style:(state)=>{ $('choices').classList.add('mart-panel');if(state)drawMartDashboard($('panelBody'),state); }});
let activeWorkshop=false,workshopRoom=null,workshopPreviousView=null;
let activeMotorRoom=null,motorPreviousView=null;const motorRooms=Object.create(null);
let serviceSession=null,clothesSession=false;
const SERVICE_NPCS={usedmarket:['Anh Quân · Thu mua xe cũ',0x348676],ricefields:['Bác Tư · Nông dân An Bình',0x788557],ruralmarket:['Cô Hoa · Chợ quê',0xa27b59],ecoresort:['Chị Trâm · Hướng dẫn sinh thái',0x6e8865],busstation:['Chị Vân · Quầy vé xe buýt',0x397b80],railstation:['Anh Long · Quầy vé xe buýt',0x697d86],factory:['Anh Dũng · Quản đốc nhà máy',0x657b8d],warehouse:['Chị Thu · Thủ kho Đông Thành',0x8e7459],depot:['Anh Hải · Điều phối trạm phân phối',0x547b71],bank:['Chị An · Giao dịch viên',0x356b78],jobs:['Anh Hùng · Điều phối việc làm',0x526b87],cafe:['Chị Lan · Quản lý quán',0x966d4e],market:['Chú Nam · Chủ quầy',0x8d7751],realestate:['Chị Hà · Môi giới nhà đất',0x53766b],residence:['Anh Sơn · Quản lý bãi xe',0x526477],racecircuit:['Anh Nam · Quản lý trường đua',0x4e7686],apartment:['Chị Ngọc · Lễ tân Sông Lô',0x687d91],skyapt:['Anh Khánh · Quản lý Sky',0x526d84],civicadmin:['Chị Phương · Hướng dẫn hành chính',0x526d84],civicplaza:['Anh Đức · Quản lý quảng trường',0x567a64]};
const SERVICE_PRIMARY=Object.fromEntries(Object.entries(SERVICE_NPCS).map(([id,[name]])=>[id,name]));
let lastCounterShift186=null;
function updateCounterShifts186(){const shift=counterShift(liveWorld.minutes);if(lastCounterShift186===shift.id)return;lastCounterShift186=shift.id;for(const id of Object.keys(SERVICE_NPCS)){const primary=SERVICE_PRIMARY[id];SERVICE_NPCS[id][0]=shift.id==='morning'?primary+' · '+shift.label:'Nhân viên thay ca · '+primary.split(' · ').at(-1)+' · '+shift.label;}}
const serviceModels=Object.entries(SERVICE_NPCS).map(([id,[name,color]])=>{const p=placeById(id),g=new T.Group();g.name='ServiceNPC_'+id;g.position.set(p.x,0,p.z-0.8);g.rotation.y=Math.PI/2;g.visible=false;scene.add(g);buildCharacter(T,g,{color,pants:0x263340});return g;});
const missionNpc=new T.Group();missionNpc.name='MissionNPC_Active';missionNpc.visible=false;scene.add(missionNpc);buildCharacter(T,missionNpc,{color:0x6c7852,pants:0x303d40});
function serviceNear(id){const p=placeById(id);return serviceSession===id&&atHomeDoor(id)&&!detached(viewMode)&&Math.hypot(avatar.position.x-p.x,avatar.position.z-p.z+.8)<3.6;}
function guideService(id){return openPanel('Đến gặp NPC',placeById(id).label+' · Giao dịch chỉ khi đến tận nơi và nói chuyện với NPC.',[['GPS · '+placeById(id).label,()=>setDestination(id)],['Quay lại',resume]]);}
const businessOffice=createBusinessOffice(T,scene,part,buildCharacter,placeById('civicadmin'));
const businessUI=()=>createBusinessCenterUI({profile,diagnostics:()=>empireDiagnostics.data,near:()=>serviceNear('civicadmin'),panel:openPanel,save:saveGame,resume,guide:()=>setDestination('civicadmin'),phone:openMuiOS,style:(chart,id)=>{$('choices').classList.add('mart-panel');if(chart)drawBusinessChart($('panelBody'),profile,id);}});
const employeeUI=()=>createEmployeeUI({profile,near:()=>serviceNear('jobs'),panel:openPanel,save:saveGame,resume,guide:()=>setDestination('jobs'),phone:openMuiOS,minute:()=>liveWorld.minutes,style:()=>{$('choices').classList.add('mart-panel');}});
let employeeClock=0,employeeVisual=null,employeeDirty=false,employeeSaveClock=0;const employeePoints=Object.create(null);
function openJobNpc(){if(!serviceNear('jobs'))return guideService('jobs');openPanel(SERVICE_NPCS.jobs[0],'Nhận nhiệm vụ trực tiếp tại trung tâm.',[['Nhân sự · Tuyển dụng',()=>employeeUI().menu()],['Nghề nghiệp · '+JOBS.length+' nghề',openCareers],['Hồ sơ nghề nghiệp · XP & cấp bậc',openCareerProgress],['Sổ nghề nghiệp · Phiếu lương',openCareerLedger],['Giao hàng chuyên nghiệp · 5 đơn',openDeliveryCareers],['Lái xe tải · 4 hợp đồng',openTruckCareers],['Tài xế xe buýt · 4 tuyến',openBusCareers],['Cốt truyện',openStoryJournal],['Nhiệm vụ phụ & sự kiện',openSideJournal],['Giao hàng nhanh (cũ)',()=>{if(serviceNear('jobs')){switchJob('courier');resume();}}],['GPS · Trường đua Sông Lô',()=>setDestination('racecircuit')],['Đường đua',()=>{if(serviceNear('jobs')){switchJob('race');resume();}}],['Đêm hội',startTour],['Rời NPC',resume]]);}
const MOTOR_ROOMS={carshowroom:{center:SHOWROOM_CENTER,npc:'Anh Minh',color:0x344d65},bikeshop:{center:1360,npc:'Chị Hạnh',color:0x3d756c},customshop:{center:1400,npc:'Anh Đức',color:0x916333}};
const motorVisuals=Object.create(null);let motorClock=0;const motorLocal={customers:true},motorRemote={customers:false};
const motorUI=(id,role='manager')=>createMotorUI({profile,models,id,role,near:()=>!driving&&!transition&&((id==='workshop'&&activeWorkshop)||(activeMotorRoom===id))&&(role==='manager'?shopAction()===(id==='workshop'?'workshopService':'motorNpc'):shopAction()==='motor:'+role),panel:openPanel,save:saveGame,resume,phone:openMuiOS,guide:()=>setDestination(id),notify:msg=>npcMessage(id,msg),paintLabels:VEHICLE_PAINTS.map(p=>p.title),onChanged:()=>refreshCommercialDisplay(id),style:state=>{$('choices').classList.add('mart-panel');if(state)drawMotorDashboard($('panelBody'),state);}});
const motorNear=()=>!!activeMotorRoom&&shopAction()==='motorNpc'&&!driving&&!transition;
function buildMotorRoom(id){const cfg=MOTOR_ROOMS[id],g=new T.Group();g.name='MotorRoom_'+id;g.position.x=cfg.center;scene.add(g);g.visible=false;const b=(c,x,y,z,w,h,d)=>part(g,c,x,y,z,w,h,d);b(0xaeb6b5,0,-.1,0,14,.2,12);for(const x of [-6.9,6.9])b(0x83969d,x,1.8,0,.2,3.6,12);for(const z of [-5.9,5.9])b(0xa4b4b9,0,1.8,z,14,3.6,.2);b(0x203844,0,1.1,5.78,2,2.2,.12);b(0x374b56,0,.52,-3.8,3.4,1.04,1);b(0xe5dbc7,0,1.08,-3.8,3.6,.12,1.1);b(cfg.color,0,.025,-2,2,.04,1.5);for(const x of [-4.5,4.5]){b(0x475761,x,.12,0,3.2,.24,5);b(cfg.color,x,1.5,-5.7,2.8,.8,.12);for(const z of [-1.6,1.6])b(0xd5d3c7,x,.27,z,2.8,.04,.12);}for(const x of [-4.5,4.5]){b(0x13252f,x,.265,0,3.05,.08,4.8);for(const z of [-2.38,2.38])b(0xd5b575,x,.31,z,3.05,.035,.045);for(const side of [-1,1])b(0xe1cda0,x+side*1.48,.31,0,.035,.035,4.8);b(0x304453,x,1.5,-5.55,2.8,2.1,.12);for(const dx of [-1.2,1.2])b(0xe2cba2,x+dx,1.5,-5.43,.035,2.1,.025);}for(let i=0;i<12;i++)b(0xd4d8d6,0,.008,5.2-i*.88,5.5,.012,.035);for(const x of [-4,0,4])b(0xf5f0db,x,3.48,0,.5,.1,7);if(id==='customshop'){for(let i=0;i<5;i++)b(CUSTOM_PACKAGES[i].id==='candy'?0x8e173d:[0xf3f4f4,0x287e83,0x5b527f,0xd09f50][i-1],-5.5+i*.75,2.2,-5.72,.6,.7,.12);}bakeStatic(g,[...g.children]);
 const key=new T.DirectionalLight(0xffe5c3,1.5);key.position.set(-3,5,4);g.add(key);const fill=new T.DirectionalLight(0xc5e5ff,.8);fill.position.set(4,3,-3);g.add(fill);
 if(id==='carshowroom'){
   const guest=new T.Group();
   guest.name='ShowroomGuest';
   guest.position.set(-2.4,0,3);
   guest.rotation.y=Math.PI/2;
   g.add(guest);
   buildCharacter(T,guest,{color:0xb27750,pants:0x394958});
 }
 const person=new T.Group();person.name='ShopNPC_'+id;person.position.set(0,0,-4.65);person.rotation.y=Math.PI;g.add(person);const rig=buildCharacter(T,person,{color:cfg.color,pants:0x28343c});customizeCharacter(rig,{skin:1,hair:0,hairStyle:0,accessory:0});const light=new T.HemisphereLight(0xf3f8ff,0xa4a29b,1.5);g.add(light);return g;}
function populateMotorDisplays(g,id){
 // Two original detailed display models per room; no premium GLB is preloaded.
 const display=(model,x,label)=>{const root=model.kind?buildVietnamBike(T,model).root:model.supercar?buildSupercar(T,model).root:genericMotorDisplay(T,model.color);root.name=label;root.position.set(x,.32,0);root.rotation.y=x<0?.2:-.2;root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});g.add(root);return root;};
 const owned=MOTOR_IDS.includes(id)&&profile.life.motorBusiness.stores[id];if(owned?.owned){for(const [i,item] of owned.inventory.slice(0,2).entries()){const m=models[item.model];if(m&&!m.spectral&&!m.bus&&!m.truck)display({...m,color:VEHICLE_PAINTS[item.paint]?.color??m.color},i===0?-4.5:4.5,'ShowroomDisplay_Stock_'+item.id);}g.userData.motorSignature=owned.inventory.slice(0,2).map(x=>x.id+':'+x.paint).join(',');return;}g.userData.motorSignature='demo';
 if(id==='carshowroom'){display(models[14],-4.5,'ShowroomDisplay_AMG');display(models[16],4.5,'ShowroomDisplay_GT3');}
 else if(id==='bikeshop'){display(models[10],-4.5,'ShowroomDisplay_Exciter');display(models[12],4.5,'ShowroomDisplay_SH');}
 else {const a=display(models[3],-4.5,'ShowroomDisplay_Rack');applyBikeAccessory(T,a,'rack');const b=display(models[5],4.5,'ShowroomDisplay_Case');applyBikeAccessory(T,b,'case');}
}
function refreshCommercialDisplay(id){if(activeMotorRoom!==id||!MOTOR_IDS.includes(id))return;const g=motorRooms[id],s=profile.life.motorBusiness.stores[id],sig=s.owned?s.inventory.slice(0,2).map(x=>x.id+':'+x.paint).join(','):'demo';if(g&&g.userData.motorSignature!==sig){releaseMotorDisplays(g);populateMotorDisplays(g,id);}}
function releaseMotorDisplays(g){for(const o of [...g.children])if(o.name.startsWith('ShowroomDisplay_')){g.remove(o);disposeDisplay(o);}}
function enterMotorRoom(id){if(!MOTOR_ROOMS[id]||!atHomeDoor(id))return resume();previousHeading=cameraYaw;motorPreviousView=detached(viewMode)?returnMode:viewMode;activeMotorRoom=id;indoors=true;waypoint=null;if(!motorRooms[id])motorRooms[id]=buildMotorRoom(id);populateMotorDisplays(motorRooms[id],id);if(MOTOR_IDS.includes(id)){motorVisuals[id]=createMotorVisual(T,motorRooms[id],part,id);motorVisuals[id].update(profile.life.motorBusiness.stores[id],0);}motorRooms[id].visible=true;holdingLantern=false;cityProp.visible=false;seated=false;cityActivity='idle';jumpVelocity=0;avatar.position.set(MOTOR_ROOMS[id].center,0,4);avatar.rotation.y=0;cameraYaw=0;setView('near');setSky();camera.position.copy(avatar.position).add(new T.Vector3(0,2.5,2));resume();announce(MOTOR_IDS.includes(id)?'Quầy giữa phía sau: quản lý. Trái giữa: tư vấn. Phải gần cửa: nhập hàng. Phải giữa: bàn giao.':'Đi đến quầy và trò chuyện với '+MOTOR_ROOMS[id].npc+'.');}
function exitMotorRoom(){const id=activeMotorRoom;if(!id)return;const p=placeById(id);motorRooms[id].visible=false;releaseMotorDisplays(motorRooms[id]);motorVisuals[id]?.dispose();delete motorVisuals[id];activeMotorRoom=null;indoors=false;avatar.position.set(p.x,0,p.z);cameraYaw=previousHeading;avatar.rotation.y=cameraYaw;viewSnap=true;jumpVelocity=0;clearInput();if(motorPreviousView){setView(motorPreviousView);motorPreviousView=null;}setSky();saveGame();announce('Đã ra khỏi '+p.label);}
function openMotorEntrance(id){if(!atHomeDoor(id))return openDealerDirectory();openPanel(placeById(id).label,'Vào bên trong và gặp '+MOTOR_ROOMS[id].npc+' tại quầy để giao dịch.',[['Vào cửa hàng',()=>enterMotorRoom(id)],['Quay lại phố',resume]]);}
const retailRooms=Object.create(null); // Build each interior once, only on first entry.
const indoorLabel=()=>activeMotorRoom?placeById(activeMotorRoom).label:activeWorkshop?WORKSHOP.label:activeHome?homeById(activeHome).label:activeRetail?retailById(activeRetail).label:'Tiệm áo Hiên';
let previousHeading=0;

const pedestrians=[
  [-6.45,8,23,0x48668b],[6.45,7,21,0xbd5549],
  [-6.45,-24,-8,0x6c7c53],[6.45,-22,-8,0xd99859],
  [-36.45,-25,-7,0x786990],[36.45,8,23,0x598f83],
  [126.45,-25,-7,0x56718c],[156.45,7,23,0xb68b63],[216.45,67,83,0x63896b]
].map(([x,from,to,color],i)=>{
  const profiles=[
    ['Minh','nhân viên giao hàng','Bến cảng sáng nay đông hơn mọi ngày.'],
    ['Lan','sinh viên','Mình đang tìm quán cà phê nhìn ra biển.'],
    ['Chú Bảy','thợ sửa xe','Lái chậm khi đường ướt nhé.'],
    ['Hạ','nhân viên thời trang','Tiệm áo Hiên vừa có bộ sưu tập mới.'],
    ['Khoa','nhiếp ảnh gia','Hoàng hôn ở quảng trường San Hô rất đẹp.'],
    ['Mai','nhân viên văn phòng','Xe buýt sắp đến, mình đang chờ ở đây.'],['An','nhân viên ngân hàng','Bạn có thể gửi tiền ảo và xem lịch sử ở ngân hàng.'],['Hùng','tư vấn việc làm','Đến trung tâm việc làm để nhận ca.'],['Vy','cư dân Bình Minh','Khu mới có quán cà phê và công viên.']
  ];
  const person=new T.Group();
  person.position.set(x,0,from+(to-from)*(i%6)/6);
  scene.add(person);
  const npcRig=buildCharacter(T,person,{color,pants:0x384653});
  customizeCharacter(npcRig,{skin:i%4,hair:i%3,hairStyle:i%4,accessory:i%4});
  // Bake fixed-colour pieces per animated joint. Keep the joints and visible variants.
  const joints=[];person.traverse(o=>{if(o.isGroup&&o.visible)joints.push(o);});
  for(const joint of joints){if(joint===person)continue;const meshes=joint.children.filter(o=>o.isMesh&&o.visible&&o!==npcRig.shirt);if(meshes.length>1)bakeStatic(joint,meshes);}
  markActorShadows(person);person.visible=false;
  // The original named residents and dialogue remain unchanged.
  const [name,role,line]=profiles[i];
  const activities=[['idle','shop'],['photo','idle'],['idle'],['shop','idle'],['photo','lantern'],['idle','photo'],['idle'],['idle','shop'],['idle','photo']][i];
  // Keep the shopfront path outside the planters and parked motorbike.
  if(i===0)person.position.x=-4.95;
  return {person,rig:npcRig,index:i,residentId:RESIDENTS[i].id,greet:0,from,to,direction:i%2?1:-1,pace:.95+i*.08,stride:i,name,role,line,wait:0,activity:'idle',activities};
});
function exteriorAllowed(x,z,r){return insideCity(x,z,r)&&!cityCollision.blocked(x,z,r);}
function npcClear(npc,x,z){
  if(!exteriorAllowed(x,z,.29))return false;
  if(Math.hypot(x-car.position.x,z-car.position.z)<2.25)return false;
  if(taxiRide&&Math.hypot(x-taxiVehicle.group.position.x,z-taxiVehicle.group.position.z)<2.25)return false;
  if(traffic.some(v=>v.active&&Math.hypot(x-v.group.position.x,z-v.group.position.z)<2.15)||festival.blockers().some(v=>Math.hypot(x-v.x,z-v.z)<2.8))return false;
  if(!driving&&!indoors&&Math.hypot(x-avatar.position.x,z-avatar.position.z)<.65)return false;
  return !pedestrians.some(other=>other!==npc&&!other.resting186&&Math.hypot(x-other.person.position.x,z-other.person.position.z)<.65);
}
const pedestrianPlanner187=createPedestrianPlanner((x,z)=>exteriorAllowed(x,z,.35));
function walkPedestrians(dt,body) {
  let planned=false;
  const density=QUALITY_LEVELS[quality.level]?.npcDensity??1;
  // Update schedules for all residents, even when their models are culled.
  for(const npc of pedestrians){
    const p=npc.person.position,plan=appointment(npc.residentId,liveWorld.minutes,liveWorld.weather);
    npc.plan186=plan;
    const anchorAllowed=(x,z)=>exteriorAllowed(x,z,.35)&&!pedestrians.some(o=>o!==npc&&!o.resting186&&Math.hypot(x-o.person.position.x,z-o.person.position.z)<.8);
    const finish=()=>{npc.site186=plan.place;npc.route187=null;npc.goal187=null;npc.from=exteriorAllowed(p.x,p.z-1.6,.35)?p.z-1.6:p.z;npc.to=exteriorAllowed(p.x,p.z+1.6,.35)?p.z+1.6:p.z;npc.direction=1;npc.wait=0;npc.blocked=0;};
    npc.travel187=false;
    if(!npc.site186){const anchor=appointmentAnchor(placeById(plan.place),npc.index,anchorAllowed);if(anchor){p.set(anchor.x,0,anchor.z);finish();}}
    if(npc.site186&&(npc.site186!==plan.place||npc.goal187)){
      npc.resting186=false;npc.travel187=true;npc.retry187=Math.max(0,(npc.retry187||0)-dt);
      if(npc.goal187!==plan.place){npc.goal187=plan.place;npc.route187=null;npc.retry187=0;npc.blocked187=0;npc.avoid187=null;}
      if(!npc.route187&&!planned&&npc.retry187<=0){
        planned=true;const anchor=appointmentAnchor(placeById(plan.place),npc.index,anchorAllowed);
        const route=anchor?pedestrianPlanner187.find(p,anchor,npc.avoid187):[];npc.avoid187=null;
        if(route.length){npc.route187=route;npc.next187=0;}else npc.retry187=3;
      }
      if(npc.route187&&npc.greet<=0){
        const step=advancePedestrian(p,npc.route187,npc.next187,npc.pace*plan.pace*dt,{clear:(x,z)=>npcClear(npc,x,z),signal:c=>!junctions.some(([x,z])=>x===c.x&&z===c.z)||signalPhase(c.axis,trafficClock,c.x,c.z)==='green'});
        npc.next187=step.index;npc.stride=advanceGaitPhase(npc.stride,step.moved);npc.travelAction187=step.moved>0?'walk':'idle';
        if(step.heading!==null)npc.person.rotation.y+=wrapAngle(step.heading-npc.person.rotation.y)*Math.min(1,dt*9);
        if(step.reason==='arrived'){finish();npc.travel187=false;}
        else if(step.reason==='blocked'){npc.blocked187=(npc.blocked187||0)+dt;if(npc.blocked187>3){npc.avoid187=npc.route187[npc.next187];npc.route187=null;npc.retry187=1;npc.blocked187=0;}}
        else npc.blocked187=0;
      }else npc.travelAction187='idle';
    }else if(npc.goal187){npc.goal187=null;npc.route187=null;}
    // Rest only after the resident has reached the household district; do not vanish beside the player.
    if(plan.rest&&npc.site186===plan.place&&!npc.travel187){if(!npc.person.visible||Math.hypot(p.x-body.position.x,p.z-body.position.z)>12)npc.resting186=true;}
    else npc.resting186=false;
  }
  const eligible=pedestrians.filter(n=>!n.resting186);
  const activeCount=Math.max(2,Math.ceil(eligible.length*density));
  const nearest=[...eligible].sort((a,b)=>a.person.position.distanceToSquared(body.position)-b.person.position.distanceToSquared(body.position));
  for(const npc of pedestrians){
    const p=npc.person.position;
    if(!npc.person.visible&&npc.greet>0)npc.greet=Math.max(0,npc.greet-dt);
    npc.person.visible=!npc.resting186&&nearest.includes(npc)&&nearest.indexOf(npc)<activeCount&&entityStreamer.has(p.x,p.z)&&p.distanceToSquared(body.position)<48*48;
    if(!npc.person.visible)continue;
    const base=residentRoutine(npc.residentId,liveWorld.minutes,liveWorld.weather);
    const routine={...base,activity:npc.plan186.activity,pace:npc.plan186.pace};
    npc.routine=routine;
    const wasWaiting=npc.wait>0;
    let action;
    if(npc.greet>0){npc.greet=Math.max(0,npc.greet-dt);action='wave';const dx=avatar.position.x-p.x,dz=avatar.position.z-p.z;if(Math.hypot(dx,dz)>.1&&!driving){const yaw=Math.atan2(-dx,-dz);npc.person.rotation.y+=wrapAngle(yaw-npc.person.rotation.y)*Math.min(1,dt*9);}}
    else if(npc.travel187){action=npc.travelAction187||'idle';}
    else {action=pedestrianIntent(npc,dt,liveWorld.minutes,liveWorld.weather);
      if(!wasWaiting&&npc.wait>0){npc.activity=routine.activity==='walk'?'idle':routine.activity;npc.wait=routine.wait+(npc.index%3)*.35;action=npc.activity;}
      if(wasWaiting)action=liveWorld.weather==='rain'?'idle':npc.activity;
    }
    if(action==='walk'&&!npc.travel187){
      if(npc.to-npc.from<.01){npc.wait=2;action='idle';}
      const distance=Math.min(Math.abs((npc.direction>0?npc.to:npc.from)-p.z),npc.pace*routine.pace*dt);
      if(distance<.0001){action='idle';}
      else if(npcClear(npc,p.x,p.z+distance*npc.direction)){
        p.z+=distance*npc.direction;npc.stride=advanceGaitPhase(npc.stride,distance);npc.blocked=0;
        const yaw=npc.direction>0?Math.PI:0;npc.person.rotation.y+=wrapAngle(yaw-npc.person.rotation.y)*Math.min(1,dt*9);
      }else{
        action='idle';npc.blocked=(npc.blocked||0)+dt;
        if(npc.blocked>1.8){npc.direction*=-1;npc.blocked=0;npc.wait=.4;npc.activity='idle';}
      }
    }
    poseCharacter(npc.rig,POSES[action]||POSES.idle,dt,npc.stride,trafficClock);
  }
}
function nearbyNpc() {
  if(driving||indoors||transition||taxiPassenger()||detached(viewMode)||seated||activeRace) return null;
  return pedestrians.filter(npc=>npc.person.visible&&npc.person.position.distanceTo(avatar.position)<2.15).sort((a,b)=>a.person.position.distanceToSquared(avatar.position)-b.person.position.distanceToSquared(avatar.position))[0]??null;
}
const models=[
  {name:'Comet Hatch',color:0xe26046,price:0,max:180/3.6,acceleration:8.4,brake:12.5,grip:.82,mass:1120},
  {name:'Vịnh Xanh SUV',color:0x42b9be,price:280,max:200/3.6,acceleration:7.1,brake:11.2,grip:.76,mass:1680},
  {name:'Hoàng Hôn Sport',color:0xecae55,price:560,max:260/3.6,acceleration:11.8,brake:15.4,grip:.94,mass:1290},
  ...BIKE_SPECS, ...SUPERCAR_SPECS, SPECTRAL_SPEC, BUGATTI_SPEC, ...NEW_BIKE_SPECS, ...LUXURY_CAR_SPECS, TRUCK_SPEC
  ,BUS_SPEC
];
// Gộp nhiều mesh tĩnh có màu thành một mesh dùng vertex color, để giảm draw call.
// Mesh gốc được gỡ khỏi parent. Chỉ dùng cho vật không đổi màu hoặc không chuyển động riêng.
function bakeStatic(parent, meshes) {
  if(!meshes.length) return null;
  const positions=[], normals=[], colors=[];
  for(const mesh of meshes) {
    mesh.updateMatrix();
    const geometry=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();
    geometry.applyMatrix4(mesh.matrix);
    const position=geometry.attributes.position, normal=geometry.attributes.normal;
    const {r,g,b}=mesh.material.color;
    for(let i=0;i<position.count;i++) {
      positions.push(position.getX(i),position.getY(i),position.getZ(i));
      normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      colors.push(r,g,b);
    }
    geometry.dispose();
    parent.remove(mesh);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const merged=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.8}));
  parent.add(merged);
  return merged;
}
function createCar(color,interactive=false) {
  const shape=new T.Shape();
  shape.moveTo(-1.72,.32);
  shape.lineTo(1.70,.32);shape.lineTo(1.81,.49);shape.lineTo(1.70,.66);
  shape.lineTo(.82,.71);shape.lineTo(.37,.83);shape.lineTo(-.71,.83);
  shape.lineTo(-1.55,.71);shape.lineTo(-1.74,.56);
  shape.closePath();
  const shell=new T.ExtrudeGeometry(shape,{depth:1.55,bevelEnabled:true,bevelSegments:1,steps:1,bevelSize:.1,bevelThickness:.12});
  shell.translate(0,0,-.775);
  shell.rotateY(Math.PI/2);
  const group=new T.Group();
  scene.add(group);
  const glowPart=(color,x,y,z,w,h,d)=>{const mesh=part(group,color,x,y,z,w,h,d);mesh.material=new T.MeshStandardMaterial({color,roughness:.35,emissive:0x000000,emissiveIntensity:0});return mesh;};
  shadow(group,1.03,1.88);
  const body=part(group,color,0,0,0,1,1,1,shell);
  const roof=part(group,color,0,1.22,.08,1.49,.1,1.37);
  const glass=part(group,0x294653,0,1.002,.08,1.72,.51,1.70,capsule);
  glass.scale.y=.54;
  part(group,0x293b47,0,.47,1.89,1.67,.20,.07);
  part(group,0xf4e8c8,0,.49,1.934,.41,.13,.02);
  part(group,0x294653,0,.52,-1.94,1.05,.17,.04);
  part(group,0xcbd0c0,0,.39,-1.91,1.73,.16,.06);
  const headlamps=[],brakeLamps=[],signals=[];
  for(const side of [-1,1]){
    for(const end of [-1,1]) {
      const wheel=part(group,0x192732,side*.9,.32,end*1.16,.32,.58,.32,cylinder);
      wheel.rotation.z=Math.PI/2;
    }
    if(interactive) {
      headlamps.push(glowPart(0xffe8a7,side*.61,.62,-1.91,.39,.15,.07));
      brakeLamps.push(glowPart(0xff3957,side*.61,.62,1.91,.39,.15,.07));
      for(const end of [-1,1]) {const signal=glowPart(0xe89b38,side*.91,.57,end*1.93,.12,.1,.04);signal.userData.side=side;signals.push(signal);}
    } else {
      part(group,0xffe8a7,side*.61,.62,-1.91,.39,.15,.07);part(group,0xff3957,side*.61,.62,1.91,.39,.15,.07);
    }
  }
  // Chi tiết thêm: mâm bạc, gương chiếu hậu và biển số phía sau. Đều là phần tĩnh nên được gộp cùng.
  for(const side of [-1,1]){
    for(const end of [-1,1]) {
      const hub=part(group,0xc9d2d8,side*1.19,.32,end*1.16,.17,.02,.17,cylinder);
      hub.rotation.z=Math.PI/2;
    }
    part(group,color,side*1.0,.86,.55,.14,.1,.12);
  }
  part(group,0xf4f1e4,0,.42,-1.95,.52,.14,.02);
  // Gộp mọi phần tĩnh; giữ thân và nóc riêng vì chúng đổi màu khi đổi xe.
  const dynamicLights=new Set([...headlamps,...brakeLamps,...signals]);
  const staticParts=group.children.filter(c=>c.isMesh&&c!==body&&c!==roof&&c.material!==floorShadow&&!dynamicLights.has(c));
  bakeStatic(group,staticParts);markActorShadows(group);
  return {group,body,roof,headlamps,brakeLamps,signals,fallback:[...group.children]};
}
const playerCar=createCar(models[0].color,true);
const fallbackPaint=new T.MeshPhysicalMaterial({name:'Paint',color:models[0].color,roughness:.32,metalness:.28,clearcoat:.65,clearcoatRoughness:.18});
playerCar.body.material=playerCar.roof.material=fallbackPaint;
const car=playerCar.group;
car.position.set(2.6,0,5.5);
car.rotation.y=-.22;
const taxiVehicle=createCar(0xe9c454,true);taxiVehicle.group.name="CityTaxi154";part(taxiVehicle.group,0xf3e3a4,0,1.43,0,.62,.22,.38);taxiVehicle.group.visible=false;
let taxiRide=null,taxiRestorePending=true,taxiSaveTimer=0;
const taxiDriver=new T.Group();taxiDriver.name='NPC_TaxiDriver';scene.add(taxiDriver);const taxiDriverRig=buildCharacter(T,taxiDriver,{color:0x32697a,pants:0x263440});taxiDriver.visible=false;
const taxiDoor=new T.Group();taxiDoor.name='TaxiPassengerDoor';taxiVehicle.group.add(taxiDoor);taxiDoor.position.set(1.0,.56,.1);part(taxiDoor,0xe9c454,0,.03,.44,.075,.45,.88);part(taxiDoor,0x294653,0,.37,.44,.045,.26,.83);part(taxiDoor,0x273440,.045,.12,.68,.035,.055,.15);taxiDoor.visible=false;markActorShadows(taxiVehicle.group);markActorShadows(taxiDriver);

// Minibus shell uses the same road motion as taxi, with independent visual children.
const taxiOriginal196=[...taxiVehicle.group.children];const busVisual196=new T.Group();taxiVehicle.group.add(busVisual196);busVisual196.visible=false;
part(busVisual196,0x218880,0,.85,0,1.95,1.12,3.8);part(busVisual196,0xe7eee6,0,1.55,0,1.91,.28,3.72);
for(const side of [-1,1]){for(const z of [-1.15,-.25,.65,1.4])part(busVisual196,0x284b60,side*.983,1.34,z,.035,.43,.63);for(const z of [-1.18,1.18]){const wheel=part(busVisual196,0x171c22,side*.87,.32,z,.32,.58,.32,cylinder);wheel.rotation.z=Math.PI/2;}part(busVisual196,0xf0e3a7,side*.66,.72,-1.92,.32,.18,.05);part(busVisual196,0xd84d50,side*.66,.72,1.92,.32,.18,.05);}
part(busVisual196,0x2c5064,0,1.34,-1.93,1.64,.45,.04);part(busVisual196,0x2c5064,0,1.34,1.93,1.64,.45,.04);part(busVisual196,0xf2e1a3,0,1.69,-1.9,.88,.13,.06);
function setBusVisual196(on){busVisual196.visible=on;for(const o of taxiOriginal196)o.visible=!on;taxiDoor.visible=false;}
const taxiPassenger=()=>['riding','arrived'].includes(taxiRide?.phase);
const traffic=[[-30,-30],[30,-30],[30,30],[-30,30],[150,0],[210,0],[150,60],[210,-60],[-30,60]].map(([x,z],i)=>{
  const {group,headlamps,brakeLamps}=createCar([0xead3a8,0x6c9ca5,0x676f86,0xe3b1a1][i%4],true);
  const route=trafficRoute(x,z);const start=i%4,next=(start+1)%4;
  const a=route[start],b=route[next];group.position.set(a[0]+(b[0]-a[0])*.3,0,a[1]+(b[1]-a[1])*.3);
  group.rotation.y=Math.atan2(a[0]-b[0],a[1]-b[1]);
  group.visible=false;return {group,route,next,speed:0,cruise:4.4+(i%4)*.55,headlamps,brakeLamps,active:i<6,extra:i>=6};
});
for(const b of cityBenches){
  const bench=new T.Group();bench.position.set(b.x,0,b.z);scene.add(bench);
  part(bench,0xa36d42,0,.48,0,1.75,.12,.55);part(bench,0x835337,0,.87,.26,1.75,.35,.1);
  for(const side of [-1,1])part(bench,0x393e42,side*.66,.24,0,.12,.48,.42);bakeStatic(bench,[...bench.children]);bench.visible=false;b.group=bench;
}
const signals09=[];
const junctions=routeJunctions([...traffic.map(v=>v.route),[[2,2],[58,2],[58,58],[2,58]]]);
for(const [x,z] of junctions)for(const axis of ['x','z']){
  const root=new T.Group();root.position.set(x+(axis==='x'?-5.8:5.8),0,z+(axis==='x'?5.8:-5.8));scene.add(root);
  part(root,0x303b40,0,1.5,0,.09,3,.09);part(root,0x202b30,0,3.15,0,.30,.78,.30);
  bakeStatic(root,[...root.children]);root.visible=false;
  const lamp=(color,y)=>{const m=part(root,color,0,y,0,.25,.18,.32);m.material=new T.MeshBasicMaterial({color});return m;};
  const red=lamp(0xf33e39,3.39),amber=lamp(0xffc34a,3.15),green=lamp(0x32e991,2.91);
  signals09.push({root,red,amber,green,axis,x,z});
}
let assetStatus='fallback';
let vehicleLoadToken=0;
let spectralPrepared=null;
let bikeRider=null,cockpitDriver184=null;
const isBike=()=>Boolean(models[profile.car]?.kind);
const assetManager=createAssetManager({onStatus:(status,detail)=>{
  assetStatus=status==='ready'?'ready':status==='error'||status==='manifest-error'?'fallback':status;
  if(status==='error') console.warn('Vehicle asset fallback:',detail);
}});
if(importedHomeScene){const {group,fallback,p}=importedHomeScene;importedHomeLoader=createHomeExteriorLoader(T,group,fallback,p,id=>assetManager.load(id));}
function applyCharacterOutfit(index) {
  if(!characterModel||!characterNativeStyle) return;
  const outfit=outfits[index];
  characterModel.traverse(object=>{
    if(!object.isMesh||!object.material) return;
    const name=object.material.name;
    if(name==='Shirt') object.material.color.setHex(outfit.color);
    if(name==='Pants') object.material.color.setHex(outfit.pants);
  });
}
function applyCharacterAppearance() {
  customizeCharacter(rig,profile.appearance);
  if(!characterModel||!characterNativeStyle) return;
  characterModel.traverse(object=>{
    if(!object.isMesh||!object.material) return;
    const name=object.material.name;
    if(name==='Skin') object.material.color.setHex(SKIN_TONES[profile.appearance.skin].color);
    if(name==='Hair') {object.material.color.setHex(HAIR_COLORS[profile.appearance.hair].color);object.visible=profile.appearance.hairStyle===0;}
  });
  loadedHairStyles.forEach((group,index)=>{
    group.visible=index===profile.appearance.hairStyle-1;
    group.traverse(object=>{if(object.isMesh) object.material.color.setHex(HAIR_COLORS[profile.appearance.hair].color);});
  });
  loadedAccessories.forEach((group,index)=>group.visible=index===profile.appearance.accessory);
}
function buildLoadedHairStyles(model) {
  const baseMaterial=new T.MeshStandardMaterial({color:HAIR_COLORS[profile.appearance.hair].color,roughness:.82});
  const add=(group,geometry,x,y,z,sx,sy,sz,rx=0,color=null)=>{const mesh=new T.Mesh(geometry,baseMaterial.clone());if(color!==null)mesh.material.color.setHex(color);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.rotation.x=rx;mesh.castShadow=true;group.add(mesh);};
  const sphereHair=new T.IcosahedronGeometry(1,2),boxHair=new T.BoxGeometry(1,1,1),capHair=new T.CapsuleGeometry(.36,.28,3,8);
  loadedHairStyles=[0,1,2,3,4].map(()=>{const group=new T.Group();group.name='CustomHairStyle';model.add(group);return group;});
  add(loadedHairStyles[0],sphereHair,0,1.82,.02,.205,.105,.18);
  for(const side of [-1,1]) add(loadedHairStyles[0],sphereHair,side*.13,1.78,.01,.09,.1,.13);
  add(loadedHairStyles[1],sphereHair,0,1.82,.035,.21,.11,.18);
  for(const side of [-1,1]) add(loadedHairStyles[1],boxHair,side*.17,1.71,.04,.07,.23,.16);
  add(loadedHairStyles[1],boxHair,0,1.69,.15,.16,.18,.07);
  add(loadedHairStyles[2],sphereHair,0,1.82,.025,.205,.105,.18);
  add(loadedHairStyles[2],capHair,0,1.76,.23,.18,.3,.18,.45);
  add(loadedHairStyles[3],sphereHair,0,1.85,.012,.16,.09,.17);
  for(const side of [-1,1])add(loadedHairStyles[4],sphereHair,side*.07,1.82,.005,.12,.11,.17);
  loadedAccessories=[0,1,2,3,4,5].map(()=>{const group=new T.Group();group.name='CustomAccessory';model.add(group);return group;});
  add(loadedAccessories[1],sphereHair,0,1.9,.01,.21,.07,.18,0,0xf0ca7a);add(loadedAccessories[1],boxHair,0,1.865,-.19,.18,.025,.12,0,0xf0ca7a);
  for(const side of [-1,1]) add(loadedAccessories[2],boxHair,side*.072,1.7,-.178,.063,.042,.018,0,0x1c303b);
  add(loadedAccessories[2],boxHair,0,1.7,-.18,.022,.012,.014,0,0xd9e9e5);
  add(loadedAccessories[3],boxHair,0,1.25,.27,.27,.36,.12,0,0x965f47);
  for(const side of [-1,1])add(loadedAccessories[4],sphereHair,side*.205,1.72,0,.035,.072,.06,0,0x29323c);
  add(loadedAccessories[4],sphereHair,0,1.94,0,.21,.025,.04,0,0x29323c);
}
async function loadCharacterAsset() {
  try {
    const source=await assetManager.load('character-mui-gio-citizen');
    if(!source.userData.customAsset)return; // default is the new streetwear rig; explicit imported assets still take priority
    const model=cloneRiggedScene(source);model.name='LoadedCharacter';model.rotation.y=Math.PI;
    const names=[],materials=new Set();model.traverse(object=>{if(object.isBone)names.push(object.name);if(object.isMesh){object.castShadow=true;object.receiveShadow=true;object.material=Array.isArray(object.material)?object.material.map(m=>m.clone()):object.material.clone();for(const m of (Array.isArray(object.material)?object.material:[object.material]))materials.add(m.name);}});
    characterBoneMap=humanoidBoneNames(names);characterNativeStyle=Object.entries(characterBoneMap).every(([key,value])=>key===value)&&['Shirt','Pants','Skin','Hair'].every(n=>materials.has(n));
    if(characterNativeStyle){characterModel=model;avatar.add(model);buildLoadedHairStyles(model);}else{
      // Preserve baked texture, normalize dimensions, and keep locomotion translation on a wrapper.
      const box=new T.Box3().setFromObject(model),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
      if(!Number.isFinite(size.y)||size.y<=0)throw Error('Kích thước nhân vật không hợp lệ');
      const scale=1.85/size.y;model.scale.multiplyScalar(scale);model.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);characterModel=new T.Group();characterModel.add(model);avatar.add(characterModel);
    }
    characterMixer=new T.AnimationMixer(model);
    const clips=source.userData.animations||[],clipNames=humanoidClipNames(clips.map(c=>c.name));
    for(const [action,name] of Object.entries(clipNames)){const clip=clips.find(c=>c.name===name);if(clip)characterActions.set(action,characterMixer.clipAction(clip));}
    for(const [name,angles] of Object.entries({Sit:{Thigh_L:-1.3,Thigh_R:-1.3,Shin_L:1.3,Shin_R:1.3,Spine:.12},Enter:{Thigh_L:-.8,Thigh_R:-.8,Shin_L:.8,Shin_R:.8,Spine:.45},Photo:{UpperArm_L:-.85,UpperArm_R:-.85,LowerArm_L:-.9,LowerArm_R:-.9},Lantern:{UpperArm_R:-.48,LowerArm_R:-.8},Shop:{UpperArm_R:-.55,LowerArm_R:-.65}})){
      if(!characterNativeStyle||characterActions.has(name))continue;
      const tracks=[];model.traverse(bone=>{if(!bone.isBone)return;const q=bone.quaternion.clone();const angle=angles[bone.name]||0;q.multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),angle));tracks.push(new T.QuaternionKeyframeTrack(bone.name+'.quaternion',[0,1],[...q.toArray(),...q.toArray()]));});
      if(tracks.length)characterActions.set(name,characterMixer.clipAction(new T.AnimationClip(name,1,tracks)));
    }
    for(const child of avatarFallback) child.visible=false;
    applyCharacterOutfit(profile.outfit);
    applyCharacterAppearance();
  } catch(error) {console.warn('Character asset fallback:',error.message);}
}
function setCharacterAction(name) {
  const next=characterActions.get(name);if(!next||next===characterAction) return;
  next.reset().fadeIn(.18).play();if(characterAction) characterAction.fadeOut(.18);characterAction=next;
}
async function loadSelectedVehicle(index) {
  const token=++vehicleLoadToken;abBackfire.reset();playerCar.hatch=null;playerCar.hatchAmount=0;playerCar.hatchTarget=0;
  let spectral=null;
  if(models[index]?.spectral){try{if(!['http:','https:'].includes(globalThis.location?.protocol))throw Error('Cần mở game qua HTTPS');if(spectralPrepared){spectral=spectralPrepared;spectralPrepared=null;}else{const source=await loadSpectralSource();if(token!==vehicleLoadToken)return;spectral=prepareSpectral(T,source);}}catch(e){if(token===vehicleLoadToken){equip(0);queueMicrotask(()=>announce('Spectral chưa tải được; đã giữ xe dự phòng. '+e.message));}return;}}
  for(const child of playerCar.fallback) child.visible=true;
  if(playerCar.loaded) {const old=playerCar.loaded;car.remove(old);if(old.userData.premiumLocal){disposePremiumCar(old);}else if(old.userData.kind&&!old.userData.imported){disposeDisplay(old);}else{const mats=new Set();old.traverse(o=>{if(o.isMesh){if((old.userData.kind&&!old.userData.imported)||old.userData.ownedGeometry)o.geometry?.dispose();for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)mats.add(m);}});mats.forEach(m=>{if(old.userData.kind&&!old.userData.imported)m.bumpMap?.dispose();m.dispose();});}playerCar.loaded=null;playerCar.doors=[];playerCar.wheels=[];}
  if(spectral){car.add(spectral.root);playerCar.loaded=spectral.root;playerCar.wheels=spectral.wheels;playerCar.doors=[];for(const child of playerCar.fallback)child.visible=false;applyVehiclePaint();announce('Đã nạp mô hình Spectral GT RS thật.');return;}
  if(models[index]?.truck){const {root,wheels,cargo}=buildCityTruck(T,models[index]);car.add(root);playerCar.loaded=root;playerCar.wheels=wheels;playerCar.doors=[];cargo.visible=Boolean(truckStatus(profile.life.career)?.loaded);for(const child of playerCar.fallback)child.visible=false;applyVehiclePaint();return;}
  if(models[index]?.bus){const {root,wheels,passengers}=buildCityBus(T,models[index]);car.add(root);playerCar.loaded=root;playerCar.wheels=wheels;playerCar.doors=[];passengers.visible=Boolean(busStatus(profile.life.career)?.passengers);for(const child of playerCar.fallback)child.visible=false;applyVehiclePaint();return;}
  if(models[index]?.supercar){
    const {root,wheels,doors,hatch}=buildSupercar(T,models[index]);car.add(root);playerCar.loaded=root;playerCar.wheels=wheels;playerCar.doors=doors;playerCar.hatch=hatch;for(const child of playerCar.fallback)child.visible=false;applyVehiclePaint();
    const kind=models[index].supercar;
    if(!PREMIUM_CARS[kind]||!['http:','https:'].includes(globalThis.location?.protocol))return;
    try{const imported=await loadPremiumCar(T,kind);if(token!==vehicleLoadToken){disposePremiumCar(imported.root);return;}
      car.remove(root);disposePremiumCar(root);car.add(imported.root);playerCar.loaded=imported.root;playerCar.wheels=imported.wheels;playerCar.doors=[];playerCar.hatch=null;playerCar.hatchTarget=0;playerCar.hatchAmount=0;applyVehiclePaint();applyVehicleLights();announce('Đã nạp GLB '+PREMIUM_CARS[kind].title+' từ tài nguyên trong game.');
    }catch(e){if(token===vehicleLoadToken)announce('Không nạp được GLB '+PREMIUM_CARS[kind].title+'; đang dùng xe dự phòng. '+e.message);}
    return;
  }
  if(models[index]?.kind){
    const {root,wheels}=buildVietnamBike(T,models[index]);playerCar.loaded=root;playerCar.wheels=wheels;playerCar.doors=[];car.add(root);
    for(const child of playerCar.fallback)child.visible=false;
    if(!bikeRider){const root=new T.Group();root.name='BikeRider';scene.add(root);bikeRider={root,rig:buildCharacter(T,root,outfits[profile.outfit],true)};}
    if(bikeRider.rig.helmet)bikeRider.rig.helmet.visible=true;dressCharacter(bikeRider.rig,outfits[profile.outfit]);customizeCharacter(bikeRider.rig,profile.appearance);bikeRider.root.visible=false;
    applyVehiclePaint();applyBikeAccessory(T,root,accessoryStyle(profile,index));applyBikeExtras(T,root,extraAccessoryState(profile,index));attachABEffects(T,root);
    // Use the existing model until a licensed, compatible replacement has loaded.
    try {const source=await assetManager.load('bike-'+models[index].kind);if(token!==vehicleLoadToken)return;const imported=prepareImportedBike(T,source,models[index]);
      car.remove(root);disposeDisplay(root);
      car.add(imported.root);playerCar.loaded=imported.root;playerCar.wheels=imported.wheels;applyVehiclePaint();applyVehicleLights();announce('Đã nạp mô hình GLB '+models[index].name);
    }catch(e){if(token===vehicleLoadToken)console.info('Giữ xe gốc:',e.message);}
    return;
  }
  if(!['http:','https:'].includes(globalThis.location?.protocol))return;
  try {
    const source=await assetManager.load(VEHICLE_ASSETS[index]);
    if(token!==vehicleLoadToken) return;
    const model=source.clone(true);
    model.name='LoadedVehicle';
    model.traverse(object=>{
      if(!object.isMesh) return;
      object.castShadow=true;object.receiveShadow=true;
      if(object.material) {
        object.material=object.material.clone();
        if('envMapIntensity' in object.material) object.material.envMapIntensity=1.15;
      }
    });
    playerCar.loaded=model;
    playerCar.doors=[model.getObjectByName('Door_L'),model.getObjectByName('Door_R')];
    playerCar.wheels=[];
    model.traverse(object=>{if(object.name.startsWith('Wheel_')) playerCar.wheels.push(object);});
    car.add(model);
    for(const child of playerCar.fallback) child.visible=false;
    for(const signal of playerCar.signals) signal.visible=true;
    applyVehiclePaint();
  } catch {
    if(token===vehicleLoadToken) for(const child of playerCar.fallback) child.visible=true;
  }
}
function setVehicleDoor(amount,side=1) {
  const door=playerCar.doors?.[side<0?0:1];
  setHingedDoor(door,side,amount);
}
function toggleRearDeck(){if(!running||transition||taxiRide||indoors||activeRace||detached(viewMode)||driving||avatar.position.distanceTo(car.position)>4.5)return announce('Đứng gần xe đang đỗ ngoài phố để mở nắp sau.');if(profile.life.housing.garage||!playerCar.hatch)return announce('Mẫu xe này chưa hỗ trợ nắp sau chuyển động.');playerCar.hatchTarget=playerCar.hatchTarget?0:1;announce(playerCar.hatchTarget?'Đang mở nắp sau':'Đang đóng nắp sau');}
const beacon=new T.Group();
scene.add(beacon);
const ring=new T.Mesh(new T.TorusGeometry(2,.075,8,38),new T.MeshBasicMaterial({color:0x9cf0d2}));
ring.rotation.x=-Math.PI/2;
ring.position.y=.12;
beacon.add(ring);
const beaconArrow=new T.Mesh(new T.OctahedronGeometry(.55),new T.MeshBasicMaterial({color:0xffe396}));
beacon.add(beaconArrow);

// Read access may itself fail in restricted browser storage contexts.
const saveStorage={getItem:key=>globalThis.localStorage.getItem(key),setItem:(key,value)=>globalThis.localStorage.setItem(key,value)};
const recovered=recoverSave(saveStorage,models.length,outfits.length);
let profile=recovered.profile,loadStatus=recovered.status,saveStatus='',cloudSync=null;initializeAccounting(profile);
if(globalThis.location?.search?.includes('safe=1'))profile.settings.quality='low';
quality=createQuality(profile.settings.quality,mobileDevice);
const liveWorld=createLiveWorld({minutes:profile.settings.worldMinutes,weather:profile.settings.weather});
const audio=createAudioEngine();
const entityStreamer=createChunkStreamer(1);
const staticIndex=createStaticChunkIndex(staticChunkMeshes,scene);
let loadedStaticChunkCount=0,lodDirty=true,lodX=Infinity,lodZ=Infinity,lodLevel='';
let lastStaticKeys=null;
function syncStaticChunks(){const keys=entityStreamer.keys;if(keys===lastStaticKeys)return;lastStaticKeys=keys;if(staticIndex.sync(keys)){loadedStaticChunkCount=staticIndex.loaded;lodDirty=true;}}
function syncChunkLOD(body){if(!lodDirty&&lodLevel===quality.level&&Math.hypot(body.position.x-lodX,body.position.z-lodZ)<1.5)return;lodDirty=false;lodLevel=quality.level;lodX=body.position.x;lodZ=body.position.z;const limit={low:18,medium:30,high:48,ultra:65}[quality.level];for(const {x,z,entries} of staticIndex.lod){const geometry=Math.hypot(x-lodX,z-lodZ)>limit?sphereLOD:sphere;for(const mesh of entries)if(mesh.geometry!==geometry)mesh.geometry=geometry;}}
const weatherRig=createWeatherRig(T,scene,liveWorld.weather),weatherTint=new T.Color(0x8595a4);
let worldSaveTimer=0;
resize();
function saveGame(){
 snapshotWorldSettings(profile.settings,liveWorld);
 if(!taxiRestorePending)profile.taxiTrip=taxiSnapshot(taxiRide,avatar.position,{x:car.position.x,z:car.position.z,yaw:car.rotation.y});
 updatePhoneBadge();const result=persistSave(saveStorage,profile,models.length,outfits.length);saveStatus=result.ok?'Đã lưu trên thiết bị':result.message;if(result.ok&&cloudSync)cloudSync.queue(serializeSave(profile));
 const el=$('saveStatus14');if(el){el.textContent=result.ok?'':saveStatus;el.hidden=result.ok;}
 return result.ok;
}
function openSaveCenter(){profile.settings.worldMinutes=liveWorld.minutes;profile.settings.weather=liveWorld.weather;const ok=saveGame();if(ok)window.location.href='save-center.html';else openPanel('Lỗi lưu game',saveStatus,[['Tải bản sao tiến trình đang chơi',()=>{const url=URL.createObjectURL(new Blob([serializeSave(profile)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='TQ-City-recovery.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);}],['Thử lưu lại',openSaveCenter],['Quay lại game',resume]]);}
function applyVehiclePaint() {
  const color=VEHICLE_PAINTS[profile.vehicle.paint]?.color??VEHICLE_PAINTS[0].color;
  fallbackPaint.color.setHex(color);fallbackPaint.roughness=.32;fallbackPaint.metalness=.28;fallbackPaint.clearcoat=.65;fallbackPaint.clearcoatRoughness=.18;applyCustomFinish(fallbackPaint,customStyle(profile,profile.car));
  playerCar.loaded?.traverse(object=>{
    if(!object.isMesh||!object.material) return;
    for(const m of (Array.isArray(object.material)?object.material:[object.material])){if(/^Paint(?:\.\d+)?$/.test(m.name))m.color?.setHex(m.userData?.originalPaint!==undefined&&profile.vehicle.paint===models[profile.car]?.paintIndex?m.userData.originalPaint:color);if(/^PaintDark(?:\.\d+)?$/.test(m.name))m.color?.setHex(color).multiplyScalar(.68);applyCustomFinish(m,customStyle(profile,profile.car));}
  });
}
function paintVehicle(index) {profile.vehicle.paint=index;const custom=profile.life.workshop.styles?.[profile.car];if(custom)custom.paint=index;applyVehiclePaint();saveGame();}
function equip(index) {
  if(profile.life.housing.garage)profile.life.housing.garage.car=index;
  if(models[index]?.kind&&profile.car!==index)profile.vehicle.paint=models[index].paintIndex??(6+BIKE_SPECS.indexOf(models[index]));
  if(models[index]?.supercar&&profile.car!==index)profile.vehicle.paint=models[index].paintIndex;
  if(models[index]?.truck&&profile.car!==index)profile.vehicle.paint=models[index].paintIndex;
  if(models[index]?.bus&&profile.car!==index)profile.vehicle.paint=models[index].paintIndex;
  profile.car=index;
  const custom=customStyle(profile,index);if(custom)profile.vehicle.paint=custom.paint;
  applyVehiclePaint();
  loadSelectedVehicle(index);
  saveGame();
}
equip(profile.car);
function equipOutfit(index) {
  profile.outfit=index;
  dressCharacter(rig, outfits[index]);
  applyCharacterOutfit(index);if(bikeRider)dressCharacter(bikeRider.rig,outfits[index]);if(cockpitDriver184)dressCharacter(cockpitDriver184.rig,outfits[index]);
  saveGame();
}
equipOutfit(profile.outfit);
function equipAppearance(kind,index) {
  profile.appearance[kind]=index;
  applyCharacterAppearance();if(bikeRider)customizeCharacter(bikeRider.rig,profile.appearance);if(cockpitDriver184)customizeCharacter(cockpitDriver184.rig,profile.appearance);
  saveGame();
}
applyCharacterAppearance();
if(['http:','https:'].includes(globalThis.location?.protocol)) loadCharacterAsset();

const courses={
  courier:[
    [[0,-14,'Kho bến cảng'],[-30,-30,'Quảng trường San Hô']],
    [[30,-10,'Tiệm bánh Gió Nam'],[0,30,'Công viên ven biển']],
    [[-30,16,'Chợ Hạ Triều'],[30,-30,'Xưởng Đèn Biển']]
  ],
  race:[[[0,-11,'Vạch xuất phát'],[0,-30,'Chốt 1'],[30,-30,'Chốt 2'],[30,0,'Chốt 3'],[0,0,'Vạch đích']]]
};
let walked11=false;
let viewMode='far',returnMode='far',freePosition=null,freeYaw=0,freePitch=0,vertical=0,viewSnap=true,viewChanged=false;
let photoSettings=createPhotoSettings(),cinemaShot='orbit',cinemaElapsed=0;
let photoBusy=false;
let physics179=createVehiclePhysics(),physicsCar179=-1,physicsX179=NaN,physicsZ179=NaN;
let job=profile.life.career?'career':'free', waypoint=null, stage=0, raceTime=0, driving=false, speed=0, cameraYaw=.12, pitch=.28, stride=0,splashUntil=0;
let health=100,collisionCooldown=0,jumpVelocity=0;
const SIGNAL_MODES=['off','left','right','hazard'];let signalMode='off';
function toggleRgbCustom(){toggleVehicleRGB(profile,profile.car,models[profile.car]);applyVehicleLights();saveGame();}
function setGlow(mesh,color,on,intensity=2.6){if(!mesh?.material)return;mesh.material.emissive?.setHex(on?color:0x000000);mesh.material.emissiveIntensity=on?intensity:0;}
function applyVehicleLights(time=performance.now(),braking=false,event=null) {
  const headOn=profile.vehicle.headlights;
  playerCar.headlamps.forEach(mesh=>setGlow(mesh,0xffe8a7,headOn,3.2));
  playerCar.brakeLamps.forEach(mesh=>setGlow(mesh,0xff183b,braking||headOn,braking?3.6:1.1));
  const blink=Math.floor(time/430)%2===0;
  playerCar.signals.forEach(mesh=>setGlow(mesh,0xff9d2e,blink&&(signalMode==='hazard'||signalMode==='left'&&mesh.userData.side<0||signalMode==='right'&&mesh.userData.side>0),4));
  const root=playerCar.loaded,ab=hasABEffects(root),rgbCustom=vehicleRGBEnabled(profile,profile.car,models[profile.car]);
  if(root){let lamps=lampCache.get(root);if(!lamps){lamps=vehicleLampList(root);lampCache.set(root,lamps);}for(const object of lamps){
    if(object.name.startsWith('Headlamp_'))setGlow(object,object.userData.glowColor??0xffe8a7,headOn,3.2);
    if(!ab&&object.name.startsWith('Taillamp_'))setGlow(object,customTailColor(time,rgbCustom&&Boolean(models[profile.car]?.kind),braking),braking||headOn,braking?3.6:1.1);
    if(!ab&&object.name.startsWith('Signal_'))setGlow(object,0xff9d2e,blink&&(signalMode==='hazard'||signalMode==='left'&&object.userData.side<0||signalMode==='right'&&object.userData.side>0),4);
  }}
  if(ab)updateABDashboard(root,driving?speed:0);
  if(['wave','exciter','winner'].includes(root?.userData?.kind))updateWaveDashboard(root,driving?speed:0);
  if(['vision','sh','vario'].includes(root?.userData?.kind))updateVisionDashboard(root,driving?speed:0);
  if(ab)updateABEffects(root,time,{headlights:headOn,driving,braking,signal:signalMode,active:running&&driving&&!transition&&!indoors&&!detached(viewMode)},event);
  const lightsText='Đèn · '+(headOn?'Bật':'Tắt'),signalText='Xi-nhan · '+({off:'Tắt',left:'Trái',right:'Phải',hazard:'Cảnh báo'}[signalMode]);
  if($('lights').textContent!==lightsText)$('lights').textContent=lightsText;
  if($('signal').textContent!==signalText)$('signal').textContent=signalText;
  $('rgb178').hidden=ab||!models[profile.car]?.kind;const rgbText='LED hậu · '+(rgbCustom?'RGB':'Đỏ');if($('rgb178').textContent!==rgbText)$('rgb178').textContent=rgbText;
}
function toggleHeadlights(){profile.vehicle.headlights=!profile.vehicle.headlights;applyVehicleLights();saveGame();}
function cycleSignal(){signalMode=SIGNAL_MODES[(SIGNAL_MODES.indexOf(signalMode)+1)%SIGNAL_MODES.length];applyVehicleLights();}
// Đi bộ 5.6 đơn vị/giây; giữ cần hết cỡ đủ lâu thì chạy 7.2. Đặt SPRINT_SPEED = WALK_SPEED để tắt chạy.
const WALK_SPEED=5.6, SPRINT_SPEED=7.2, SPRINT_HOLD=.8;
let sprintHold=0, sprinting=false, moving=false;
// Chuyển động lên xe (enter) hoặc xuống xe (exit): khóa điều khiển trong lúc chạy hoạt ảnh.
let transition=null, transitionCrouch=0;
let notificationUntil=0, displayTime=0, running=false, night=false;
const target = () => {
  if(activeRace){const g=TRACK_GATES[activeRace.trial.gate];return activeRace.trial.done||!g?null:[g.x,g.z,'Vòng '+activeRace.trial.lap+'/'+TRACK.laps+' · Chốt '+(activeRace.trial.gate+1)+'/'+TRACK_GATES.length];}
  if(indoors)return null;
  if(taxiRide){const p=taxiPassenger()?taxiRide.plan.drop.foot:taxiRide.plan.pickup.foot;return [p.x,p.z,taxiPassenger()?(taxiRide.busFrom?'B01 · ':'Taxi · ')+taxiRide.destination.label:(taxiRide.busFrom?'Điểm đón B01':'Điểm đón taxi')];}
  if(waypoint){const p=placeById(waypoint);return p?[p.x,p.z,p.label]:null;}
  if(job==='side'){const g=sideTarget(profile.activities);return g?[g.x,g.z,g.label+(sideWindow(g,liveWorld.minutes)?'':' · 18:00–22:00')]:null;}
  if(job==='career'){const g=careerTarget(profile.life);return g?[g.x,g.z,g.label]:null;}
  if(job==='tour'){const g=TOUR_STOPS[tourProgress(profile.tour10)];return g?[g.x,g.z,g.label]:null;}
  if(job==='story') {const goal=storyTarget(profile.story);return goal?[goal.x,goal.z,goal.label]:null;}
  return courses[job]?.[(job==='courier'?profile.completed:0)%courses[job].length]?.[stage];
};
function updatePhoneBadge(){const n=unreadPhone(profile.life.phone);$('phone').textContent='▣ CityOS'+(n?' · '+n:'');}
function npcMessage(contact,message){addPhoneMessage(profile.life.phone,contact,message,liveWorld.minutes);updatePhoneBadge();}
function announce(message) {
  $('notice').textContent=message;
  notificationUntil=4;
}
function showMissionSplash(kicker,title) {
  $('missionKicker').textContent=kicker;$('missionTitle').textContent=title;$('missionSplash').hidden=false;splashUntil=3.2;
}
function switchJob(next) {
  waypoint=null;job=next; stage=0; raceTime=0;
  const story=next==='story'?storyTarget(profile.story):null;
  showMissionSplash(next==='story'&&story?'CHƯƠNG '+story.chapter:'HOẠT ĐỘNG',{tour:'Hành trình đêm hội',story:story?.title,side:sideTarget(profile.activities)?.title,courier:'Giao hàng Tuyên Quang',race:'Đường đua sông Lô',free:'Lái tự do'}[next]||'Tuyên Quang City');
}
function updateJob(body,dt,manual=false) {
  const goal=target();
  if(!goal)return;
  if(waypoint){if(Math.hypot(goal[0]-body.position.x,goal[1]-body.position.z)<=3.3){waypoint=null;announce('Đã đến '+goal[2]);}return;}
  if(job==='career')return;
  if(job==='tour'||job==='side')return; // explicit interaction at a stop, not a passive proximity reward.
  if(job==='story') {
    if(!manual)return;
    if(!canAdvanceStory(profile.story,{x:body.position.x,z:body.position.z,driving},3)) return;
    const result=advanceStory(profile.story);profile.story=result.story;
    if(result.missionComplete)npcMessage('minh',result.allComplete?'Chúc mừng bạn đã hoàn thành cốt truyện!':'Đã hoàn thành chương. Tiếp theo: '+storyTarget(profile.story).label+'.');
    if(result.reward){profile.cash+=result.reward;announce(result.allComplete?'Hoàn thành cốt truyện hiện tại · +'+result.reward+' ₫':'Hoàn thành chương · +'+result.reward+' ₫');showMissionSplash('CHƯƠNG HOÀN THÀNH','+'+result.reward+' ₫');}
    else {const next=storyTarget(profile.story);announce('Đã hoàn thành chặng truyện. '+(next?'Tiếp theo: '+next.label+'.':''));}
    saveGame();return;
  }
  if(job==='courier'&&(!manual||driving))return;
  if(job==='race' && stage>0) {
    raceTime-=dt;
    if(raceTime<=0) {
      stage=0;
      announce('Hết giờ. Quay lại vạch xuất phát để thử lại.');
      return;
    }
  }
  if(Math.hypot(goal[0]-body.position.x,goal[1]-body.position.z)>2.7 || (job==='race'&&!driving)) return;
  stage++;
  if(stage===courses[job][(job==='courier'?profile.completed:0)%courses[job].length].length) {
    const reward=job==='courier'?150:220;
    if(job==='courier'){showHeld185('parcel','exchange',1.8);profile.completed++;npcMessage('warehouse','Đã xác nhận chuyến giao hàng số '+profile.completed+' · +150 ₫.');}
    profile.cash+=reward;
    saveGame();
    stage=0;
    announce('Hoàn thành · +' + reward + ' ₫');
  } else if(job==='race' && stage===1) {
    raceTime=36;
    announce('Bắt đầu! Qua các chốt trong 36 giây.');
  } else {if(job==='courier')showHeld185('parcel','exchange',3);announce(job==='courier'?'Đã nhận hàng':'Đã qua chốt');}
}
function allowed(x,z,r) {
  if(activeRace)return trackAllowed(x,z,r);
  if(activeMotorRoom){x-=MOTOR_ROOMS[activeMotorRoom].center;return Math.abs(x)<6.8-r&&Math.abs(z)<5.8-r&&!(Math.abs(x)<1.8+r&&z<-3.25+r)&&!(Math.abs(x)>2.9-r&&Math.abs(z)<2.5+r);}
  if(activeWorkshop)return workshopAllowed(x,z,r);
  if(activeHome)return homeAllowed(activeHome,x,z,r);
  if(activeRetail)return retailAllowed(activeRetail,x,z,r);
  if(indoors) {
    return Math.abs(x-shopCenter)<5.2-r && Math.abs(z)<5.6-r &&
      !(Math.abs(x-shopCenter)<2.2+r&&Math.abs(z+3.85)<.61+r) &&
      !(Math.abs(x-shopCenter)>4.55-r&&Math.abs(z+1.4)<2.82+r);
  }
  return insideCity(x,z,r) &&
    !cityCollision.blocked(x,z,r);
}
function move(body,dx,dz,r) {
  const {x,z}=body.position;
  let collided=false;
  const clearFloat=(px,pz)=>indoors||(!martTruck?.position()||Math.hypot(px-martTruck.position().x,pz-martTruck.position().z)>=2.15+r||Math.hypot(px-martTruck.position().x,pz-martTruck.position().z)>=Math.hypot(x-martTruck.position().x,z-martTruck.position().z))&&!festival.blockers().some(v=>Math.hypot(px-v.x,pz-v.z)<2.45+r&&Math.hypot(px-v.x,pz-v.z)<Math.hypot(x-v.x,z-v.z)-.001);
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.35));
  for(let i=0;i<steps;i++){
    const p=body.position,a=dx/steps,b=dz/steps;
    if(allowed(p.x+a,p.z,r)&&clearFloat(p.x+a,p.z))p.x+=a;else if(a)collided=true;
    if(allowed(p.x,p.z+b,r)&&clearFloat(p.x,p.z+b))p.z+=b;else if(b)collided=true;
    if(driving&&collided)break;
  }
  if(body===avatar&&!indoors)body.position.y+=groundHeight(body.position.x,body.position.z)-groundHeight(x,z);
  if(driving&&collided){
    if(Math.abs(speed)>7&&collisionCooldown<=0){health=Math.max(1,health-Math.max(2,Math.round(Math.abs(speed)*.42)));collisionCooldown=1.1;damageVehicle(profile.life,profile.car,Math.abs(speed)*.5);saveGame();announce('Va chạm · Sức khỏe '+health+'% · Xe '+carCondition(profile.life,profile.car)+'%');}
    speed*=.72;
  }
  return collided;
}
function shopAction() {
  if(activeMotorRoom){const x=avatar.position.x-MOTOR_ROOMS[activeMotorRoom].center,z=avatar.position.z;const role=motorRoleAt(activeMotorRoom,x,z);return Math.hypot(x,z-5)<1.2?'motorExit':role?'motor:'+role:Math.hypot(x,z+2.1)<1.45?'motorNpc':null;}
  if(activeWorkshop){const near=p=>Math.hypot(avatar.position.x-WORKSHOP.center-p[0],avatar.position.z-p[1])<1.25;const role=motorRoleAt('workshop',avatar.position.x-WORKSHOP.center,avatar.position.z);return near(WORKSHOP.exit)?'workshopExit':role?'motor:'+role:near(WORKSHOP.stations.reception)?'workshopService':null;}
  if(activeRetail){const h=retailById(activeRetail),l=retailLayout(activeRetail),near=p=>Math.hypot(avatar.position.x-h.center-p[0],avatar.position.z-p[1])<1.45;return near(l.exit)?'retailExit':activeRetail==='supermarket'&&martNpcAt(avatar.position.x,avatar.position.z)?'mart:'+martNpcAt(avatar.position.x,avatar.position.z):FOOD_IDS.includes(activeRetail)&&foodNpcAt(activeRetail,avatar.position.x,avatar.position.z)?'food:'+foodNpcAt(activeRetail,avatar.position.x,avatar.position.z):near(l.counter)?'retailBrowse':null;}
  if(activeHome){const h=homeById(activeHome),l=homeLayout(activeHome),near=p=>Math.hypot(avatar.position.x-h.center-p[0],avatar.position.z-p[1])<1.45;return near(l.exit)?'homeExit':near(l.rest)?'homeRest':near(l.desk)?'homeDecor':null;}
  if(indoors) {
    if(avatar.position.distanceTo(shopExit)<2.15) return 'exit';
    if(avatar.position.distanceTo(shopCounter)<2.25) return 'browse';
    return null;
  }
  return !driving&&avatar.position.distanceTo(shopDoor)<2.25?'enter':null;
}
function toggleShop(entering) {
  indoors=entering;
  if(entering) {
    previousHeading=cameraYaw;
    cameraYaw=0;
    avatar.rotation.y=0;
    avatar.position.copy(shopSpawn);
    announce('Đến NPC Hiên ở quầy để chọn trang phục, tóc và phụ kiện.');
  } else {
    cameraYaw=previousHeading;
    avatar.position.copy(shopDoor).x+=.85;
  }
  camera.position.copy(avatar.position).add(new T.Vector3(0,2.7,2.2));
  clearInput();
}
// Tiến trình lên xe: nhân vật đi tới bên cửa xe, cúi xuống rồi mới ẩn và chuyển sang lái.
// Xuống xe: nhân vật xuất hiện bên cửa, đứng dậy rồi mới được điều khiển.
function advanceTransition(dt) {
  const tr=transition;tr.t+=dt;const p=Math.min(1,tr.t/tr.dur),pose=boardingPose(tr.kind,tr.bike,p);
  setVehicleDoor(pose.door,tr.doorSign);transitionCrouch=pose.crouch;
  avatar.position.lerpVectors(tr.from,tr.outside,pose.approach).lerp(tr.seat,pose.seat);
  if(tr.kind==='exit')avatar.position.lerpVectors(tr.outside,tr.seat,pose.seat);
  if(pose.walk){stride+=dt*7;}avatar.rotation.y=car.rotation.y;
  if(p>=1){setVehicleDoor(0,tr.doorSign);driving=tr.kind==='enter';avatar.visible=!driving;if(driving){cameraYaw=car.rotation.y;speed=0;}else avatar.position.copy(tr.outside);transition=null;transitionCrouch=0;document.body.classList.toggle('driving',driving);clearInput();}
}
let tourClaimCooldown=0;
function tourHere(){const g=job==='tour'&&TOUR_STOPS[tourProgress(profile.tour10)];return Boolean(g&&!driving&&!indoors&&!seated&&Math.hypot(g.x-avatar.position.x,g.z-avatar.position.z)<=2.6);}
function startTour(){if(!serviceNear('jobs'))return guideService('jobs');if(tourProgress(profile.tour10)>=TOUR_STOPS.length){announce('Bạn đã sưu tầm đủ ba dấu kỷ niệm.');return resume();}switchJob('tour');liveWorld.minutes=1140;profile.settings.worldMinutes=1140;setSky();saveGame();resume();announce('Theo GPS đến điểm hẹn rồi bấm Nhận dấu.');}
function workState(){const body=driving?car:avatar;return {x:body.position.x,z:body.position.z,driving,bike:isBike(),car:profile.car,speed,room:activeWorkshop?'workshop':activeMotorRoom||activeRetail|| (indoors?'other':null)};}
function localWork(){return !seated&&!transition&&!detached(viewMode)&&job==='career'&&!waypoint&&canWork(profile.life,workState());}
function localMission(){if(indoors||seated||transition||waypoint||detached(viewMode))return false;const g=target();if(!g)return false;const body=driving?car:avatar;if(job==='story')return (!driving||Math.abs(speed)<.5)&&canAdvanceStory(profile.story,{x:body.position.x,z:body.position.z,driving},3);return job==='courier'&&!driving&&Math.hypot(g[0]-body.position.x,g[1]-body.position.z)<=2.7;}
function updateMissionNPC(body){const g=!taxiRide&&!indoors&&!waypoint&&['story','courier','side','career','tour'].includes(job)?target():null;const onContractPlot=job==='career'&&profile.life.career?.id==='farmhand'&&[1,2,3].includes(profile.life.career.stage);missionNpc.visible=!onContractPlot&&!!g&&Math.hypot(body.position.x-g[0],body.position.z-g[1])<28&&!Object.keys(SERVICE_NPCS).some(id=>{const p=placeById(id);return Math.hypot(p.x-g[0],p.z-g[1])<3;});if(!missionNpc.visible)return;const [x,z]=g;const p=[[x+1.1,z],[x-1.1,z],[x,z+1.1],[x,z-1.1],[x,z]].find(([a,b])=>allowed(a,b,.32));if(!p){missionNpc.visible=false;return;}missionNpc.position.set(p[0],groundHeight(p[0],p[1]),p[1]);missionNpc.rotation.y=Math.atan2(body.position.x-p[0],body.position.z-p[1]);}
function nearbyFacility(){return !indoors&&!driving&&!seated&&!detached(viewMode)?GPS_PLACES.find(p=>p.id!=='clothes'&&Math.hypot(p.x-avatar.position.x,p.z-avatar.position.z)<=3.2&&(!SERVICE_NPCS[p.id]||Math.hypot(p.x-avatar.position.x,p.z-.8-avatar.position.z)<3.6)):null;}
function openCareerQuestion(message='') {
  const career = profile.life.career;
  const question = kitchenQuestion(profile.life)||showroomQuestion(profile.life) || repairQuestion(career);
  if (!question || !localWork()) return resume();
  const stage = career.stage;
  const revision = panelRevision + 1;
  const choices = question.choices.map((label, index) => [label, () => {
    if (panelRevision !== revision || profile.life.career !== career || career.stage !== stage || !localWork()) return;
    if (index !== question.answer) return openCareerQuestion('Hãy đọc lại yêu cầu và chọn lại. ');
    resume();
    finishWork(index);
  }]);
  openPanel(question.title || repairOrder(career.order).label, message + question.prompt, [...choices,['Để sau',resume]]);
}
function openMechanicOrders() {
  if (!serviceNear('jobs')) return guideService('jobs');
  const choices = REPAIR_ORDERS.map(order => [order.label+' · '+careerPayFor('mechanic',order.salary)+' ₫', () => {
    if (!serviceNear('jobs') || !startCareer(profile.life,'mechanic',order.id)) return;
    npcMessage('jobs','Phiếu '+order.label+' · Đến quầy xanh trong Gara Đông Thành.');
    switchJob('career');
    saveGame();
    resume();
    announce('Đến Gara Đông Thành để nhận phiếu tại quầy xanh.');
  }]);
  openPanel('Thợ sửa xe · Chọn phiếu','Nhận phiếu tại gara, kiểm tra xe ở ô xanh dương rồi sửa tại ô vàng.',[...choices,['Quay lại',openCareers]]);
}
function finishWork(choice){const industrial=profile.life.career?.id===INDUSTRIAL_JOB.id,taxi=taxiStatus(profile.life.career),delivery=deliveryStatus(profile.life.career),truck=truckStatus(profile.life.career),bus=busStatus(profile.life.career);const r=advanceCareer(profile,{...workState(),choice});if(!r.ok)return;if(industrial||delivery&&delivery.stage<2)showHeld185('parcel','exchange',2.4);syncTruckCargo();syncBusPassengers();if(r.reward){npcMessage(delivery||truck?'warehouse':'jobs',(delivery?'Đơn '+delivery.order.label+' đã xác nhận. ':'Đã kết ca, ')+'Tiền lương '+r.reward+' ₫ đã cộng vào ví. +'+r.xp+' XP · '+r.rank+(r.promoted?' · THĂNG CHỨC!':'')+'.');job='free';showMissionSplash(truck?'HOÀN TẤT VẬN TẢI':bus?'HOÀN TẤT TUYẾN XE BUÝT':delivery?'GIAO HÀNG HOÀN TẤT':taxi?'KẾT CA TAXI':'KẾT CA','+'+r.reward+' ₫');announce('Đã nhận lương '+r.reward+' ₫ · +'+r.xp+' XP'+(r.promoted?' · THĂNG CHỨC: '+r.rank:''));}else {const next=taxiStatus(profile.life.career)||deliveryStatus(profile.life.career)||truckStatus(profile.life.career)||busStatus(profile.life.career);npcMessage(delivery||truck||bus?'warehouse':'jobs',(next?next.phase+'. ':'')+'Chặng tiếp theo: '+r.next.label+'.');announce((next?next.phase:'Hoàn thành chặng')+' · '+r.next.label);}saveGame();}
function facilityAction(p){if(p.atm){if(!atmNear(p.id))return resume();if(waypoint===p.id)waypoint=null;serviceSession=p.id;return openATM(p.id);}if(p.rural){const fresh=discoverRural(profile.life.rural,p.id,{x:avatar.position.x,z:avatar.position.z,driving,indoors,seated});if(waypoint===p.id)waypoint=null;if(fresh){saveGame();showMissionSplash('KHÁM PHÁ '+profile.life.rural.visited.length+'/'+RURAL_PLACES.length,p.label);}if(p.id==='ecoresort'){serviceSession=p.id;return openEcoGuide();}if(['ricefields','ruralmarket'].includes(p.id)){serviceSession=p.id;return openFarmDesk(p.id);}return openPanel(p.label,p.description+' · '+(fresh?'Đã ghi dấu khám phá!':'Đã khám phá địa điểm này.'),[['Sổ khám phá',openCountryside],['Tiếp tục khám phá',resume]]);}if(MOTOR_ROOMS[p.id]){if(waypoint===p.id)waypoint=null;return openMotorEntrance(p.id);}if(p.id==='workshop'){if(waypoint===p.id)waypoint=null;return openWorkshop();}if(retailById(p.id)){if(waypoint===p.id)waypoint=null;if(p.id==='cafe')serviceSession='cafe';return openRetail(p.id);}if(homeById(p.id)){if(waypoint===p.id)waypoint=null;return openHousing(p.id);}if(waypoint===p.id)waypoint=null;if(SERVICE_NPCS[p.id])serviceSession=p.id;if(p.transport)return openTransportDesk(p.id);if(p.civic)return openCivicDesk(p.id);if(INDUSTRIAL_IDS.includes(p.id))return openIndustrialDesk(p.id);if(p.id==='usedmarket')return openUsedMarket();if(p.id==='bank')return openBank112();if(p.id==='jobs')return openJobNpc();if(p.id==='racecircuit')return openRaceEntrance();if(p.id==='realestate')return openRealEstate();if(p.id==='residence')return openGarage();if(businessById(p.id))return openPanel(SERVICE_NPCS[p.id][0],'Chọn nhận ca làm thuê hoặc quản lý cửa hàng của riêng bạn.',[['Kinh doanh tại đây',()=>openBusiness(p.id)],['GPS · Trung tâm việc làm',()=>setDestination('jobs')],['Tiếp tục khám phá',resume]]);return openPanel(p.label,'Địa điểm của khu phố mới. Nhận ca trong mục nghề nghiệp để thực hiện công việc tại đây.',[['GPS · Trung tâm việc làm',()=>setDestination('jobs')],['Tiếp tục khám phá',resume]]);}
function openFarmDesk(id){
 if(!serviceNear(id))return guideService(id);
 const f=profile.life.farm,options=[],run=(action,args)=>()=>{if(!serviceNear(id))return guideService(id);const ok=farmAction(profile,action,{...args,near:id});if(ok)saveGame();else announce('Không thể thực hiện thao tác này.');openFarmDesk(id);};
 if(id==='ricefields'){for(const plot of FARM_PLOTS){const p=f.plots[plot.id],n=plot.id+1;if(!p){for(const c of FARM_CROPS)if(f.seeds[c.id]>0)options.push(['Ô '+n+' · Gieo '+c.name+' ('+f.seeds[c.id]+' hạt)',run('plant',{id:c.id,plot:plot.id})]);}else if(!p.watered)options.push(['Ô '+n+' · Tưới nước',run('water',{plot:plot.id})]);else if(p.age>=FARM_CROPS.find(c=>c.id===p.crop).seconds)options.push(['Ô '+n+' · Thu hoạch',run('harvest',{plot:plot.id})]);}options.push(['GPS · Chợ quê',()=>setDestination('ruralmarket')]);}
 else {for(const c of FARM_CROPS){options.push(['Mua hạt '+c.name+' · '+c.seedPrice+' ₫',run('buy',{id:c.id})]);if(f.produce[c.id])options.push(['Bán '+f.produce[c.id]+' '+c.name+' · '+f.produce[c.id]*c.sale+' ₫',run('sell',{id:c.id})]);}options.push(['GPS · Đồng lúa',()=>setDestination('ricefields')]);}
 options.push(['Rời NPC / tiếp tục chơi',resume]);openPanel(SERVICE_NPCS[id][0],(id==='ricefields'?f.plots.map((p,i)=>'Ô '+(i+1)+': '+cropStatus(p)).join(' · ')+' · Cây lớn khi tiếp tục chơi, mưa tự tưới.':'Ví '+profile.cash+' ₫ · '+FARM_CROPS.map(c=>c.name+': '+f.produce[c.id]+' nông sản').join(' · '))+' · Vụ đã thu: '+f.harvested,options);
}
function openEcoGuide(){
 if(!serviceNear('ecoresort'))return guideService('ecoresort');
 const state=profile.activities,active=state.active,done=state.completed.includes(ECO_MISSION.id),options=[];
 if(!active&&!done)options.push(['Nhận hành trình · '+ECO_MISSION.reward+' ₫',()=>{if(serviceNear('ecoresort')&&startSide(state,ECO_MISSION.id)){switchJob('side');saveGame();resume();}}]);
 if(active?.id===ECO_MISSION.id)options.push(['Tiếp tục hành trình',()=>{if(serviceNear('ecoresort')){switchJob('side');resume();}}]);
 options.push(...ECO_PLACES.filter(p=>p.id!=='ecoresort').map(p=>['GPS · '+p.label,()=>setDestination(p.id)]),['Rời NPC',resume]);
 openPanel(SERVICE_NPCS.ecoresort[0], 'Khám phá hồ và thác, sau đó quay về khu nghỉ dưỡng. '+(done?'Đã hoàn thành hành trình.':active&&active.id!==ECO_MISSION.id?'Hãy hoàn tất nhiệm vụ phụ hiện tại trước.':'Phần thưởng một lần bằng tiền game.'),options);
}
function openTransportDesk(id){
 if(!serviceNear(id))return guideService(id);
 const dest=TRANSPORT_PLACES.find(p=>p.id!==id),ticket=busRoute(id,dest.id);
 openPanel(SERVICE_NPCS[id][0], 'Tuyến B01 · '+dest.label+' · '+ticket.fare+' ₫ tiền game, thu khi đến nơi. Đi bộ đến điểm đón rồi lên xe. '+(id==='railstation'?'Nhà ga hiện là điểm trung chuyển xe buýt; chưa có tàu.':''),[['Đặt vé B01 · '+ticket.fare+' ₫',()=>startBus196(id,dest.id)],['GPS · '+dest.label,()=>setDestination(dest.id)],['Rời NPC',resume]]);
}
function startBus196(from,to){
 const ticket=busRoute(from,to);if(!ticket||!serviceNear(from)||taxiRide||activeRace||indoors||driving||transition||seated)return;
 const origin=placeById(from),destination=placeById(to),plan=planTaxi(origin,destination,placeById('taxi'),allowed);
 if(!plan||profile.cash<ticket.fare)return openPanel('Tuyến B01',!plan?'Tuyến đường chưa khả dụng.':'Ví không đủ tiền vé.',[['Quay lại quầy',()=>openTransportDesk(from)]]);
 plan.fare=ticket.fare;const motion=taxiMotion(plan.approach);motion.index=plan.approach.length;motion.position={...plan.pickup.point};motion.done=true;const a=plan.trip.find(p=>Math.hypot(p.x-motion.position.x,p.z-motion.position.z)>.01);if(a)motion.yaw=Math.atan2(motion.position.x-a.x,motion.position.z-a.z);
 taxiRide={busFrom:from,plan,destination,origin:{x:origin.x,z:origin.z},fare:ticket.fare,phase:'ready',motion,paid:false,speed:0};taxiVehicle.group.position.set(motion.position.x,0,motion.position.z);taxiVehicle.group.rotation.y=motion.yaw;alignVehicle(taxiVehicle.group);setBusVisual196(true);saveGame();resume();announce('Xe buýt B01 đang chờ tại điểm đón GPS.');
}
function openIndustrialDesk(id){
 if(!serviceNear(id))return guideService(id);
 const g=careerTarget(profile.life),choices=[];
 if(g&&profile.life.career.id===INDUSTRIAL_JOB.id){choices.push(['Tiếp tục ca · '+g.label,()=>{if(serviceNear(id)){switchJob('career');resume();}}]);}
 else if(!g&&id==='factory'){choices.push(['Nhận ca điều phối · '+careerPayFor(INDUSTRIAL_JOB.id,INDUSTRIAL_JOB.salary)+' ₫',()=>{if(serviceNear(id)&&startCareer(profile.life,INDUSTRIAL_JOB.id)){switchJob('career');saveGame();resume();announce('Gặp quản đốc để nhận phiếu rồi theo GPS đến kho.');}}]);}
 else if(g)choices.push(['GPS · Trung tâm việc làm',()=>setDestination('jobs')]);
 for(const key of INDUSTRIAL_IDS.filter(k=>k!==id))choices.push(['GPS · '+placeById(key).label,()=>setDestination(key)]);
 choices.push(['Rời NPC',resume]);openPanel(SERVICE_NPCS[id][0],INDUSTRIAL_INFO[id]+' · Số ca hoàn thành: '+profile.life.completed[INDUSTRIAL_JOB.id],choices);
}
function openCivicDesk(id){if(!serviceNear(id))return guideService(id);const links=id==='civicadmin'?['civicplaza','jobs','bank','realestate']:['civicadmin','park','taxi'];openPanel(SERVICE_NPCS[id][0],civicInfo[id],[...(id==='civicadmin'?[['Business Center · Quản trị',()=>businessUI().menu()],['Gặp NPC gần nhất',()=>{const role=businessOffice.nearest(avatar.position.x,avatar.position.z);const ui=businessUI();return role?ui[role]():ui.menu();}]]:[]),...links.map(key=>['GPS · '+placeById(key).label,()=>setDestination(key)]),['Rời NPC',resume]]);}
function sidePosition(){return {x:avatar.position.x,z:avatar.position.z,driving,indoors,seated,minutes:liveWorld.minutes};}
function localSide(){return !transition&&job==='side'&&!waypoint&&canAdvanceSide(profile.activities,sidePosition());}
function finishSide(){const r=advanceSide(profile,sidePosition());if(!r.ok)return;if(r.reward){npcMessage(r.mission.contact,'Hoàn thành '+r.mission.title+' · +'+r.reward+' ₫.');switchJob('free');showMissionSplash('NHIỆM VỤ PHỤ HOÀN THÀNH','+'+r.reward+' ₫');announce('Đã nhận '+r.reward+' ₫');}else announce('Chặng tiếp theo: '+r.next.label);saveGame();}
function enterOrExit() {
  if(!running||transition||tourClaimCooldown>0||detached(viewMode)) return;
  if(activeRace)return openRacePanel();
  if(taxiRide){if(taxiPassenger())return;if(taxiRide.phase==='ready'&&taxiNear())return boardTaxi();if(taxiRide.phase==='approaching'||taxiRide.phase==='ready'){announce(taxiRide.busFrom?'Đến điểm đón và bấm Lên xe buýt B01.':'Đến điểm đón và bấm Lên taxi hoặc hủy qua CityOS.');return;}}
  if(tourHere()){const r=visitTour(profile.tour10,avatar.position,true);if(r){tourClaimCooldown=.45;profile.tour10=r.progress;profile.cash+=r.reward;saveGame();announce(r.line+' · +'+r.reward+' ₫');showMissionSplash(r.complete?'HOÀN THÀNH':'DẤU KỶ NIỆM '+r.progress+'/3',r.complete?'Đêm hội Thành Tuyên':TOUR_STOPS[r.progress-1].label);if(r.complete)job='free';}return;}
  if(localSide())return finishSide();
  if(localWork())return (kitchenQuestion(profile.life)||showroomQuestion(profile.life)||repairQuestion(profile.life.career)) ? openCareerQuestion() : finishWork();
  if(localMission())return updateJob(driving?car:avatar,0,true);
  const facility=nearbyFacility();if(facility)return facilityAction(facility);
  const interaction=shopAction();
  if(interaction==='motorExit')return exitMotorRoom();
  if(interaction?.startsWith('motor:'))return motorUI(activeWorkshop?'workshop':activeMotorRoom,interaction.slice(6)).menu();
  if(interaction==='motorNpc')return activeMotorRoom==='customshop'?openCustomWorkshop():openDealer(activeMotorRoom);
  if(interaction==='workshopExit')return exitWorkshop();
  if(interaction==='workshopService')return openWorkshopService();
  if(interaction==='retailExit')return exitRetail();
  if(interaction?.startsWith('food:'))return foodUI(activeRetail).interact(interaction.slice(5));
  if(interaction?.startsWith('mart:'))return martUI().interact(interaction.slice(5));
  if(interaction==='retailBrowse')return openRetailCart(activeRetail);
  if(interaction==='homeExit')return exitHome();
  if(interaction==='homeRest')return openRest();
  if(interaction==='homeDecor')return openHomeDecor();
  if(interaction==='enter'||interaction==='exit') return toggleShop(interaction==='enter');
  if(interaction==='browse'){clothesSession=true;cityActivity='shop';activityTimer=.8;return openClothes();}
  const npc=nearbyNpc();
  if(npc) return greetResident(npc);
  if(indoors) return;
  if(!driving&&(seated||nearBench())&&toggleSeat())return;
  if(!driving && avatar.position.distanceTo(car.position)<=4.5 && !profile.life.housing.garage) {
    const bike=isBike(),local=car.worldToLocal(avatar.position.clone()),first=local.x>=0?1:-1;
    const outsideFor=s=>car.localToWorld(new T.Vector3(s*(bike?.90:1.55),0,0));
    const clearPath=point=>Array.from({length:12},(_,i)=>avatar.position.clone().lerp(point,(i+1)/12)).every(v=>allowed(v.x,v.z,.32));
    const sign=[first,-first].find(s=>clearPath(outsideFor(s)));if(!sign)return announce('Hãy đến bên xe ở vị trí rộng hơn.');
    const outside=outsideFor(sign),seat=car.localToWorld(new T.Vector3(bike?0:sign*.36,0,.06));
    if(viewMode==='first')setView('near');
    outside.y=groundHeight(outside.x,outside.z);avatar.visible=true;avatar.rotation.y=car.rotation.y;
    transition={kind:'enter',t:0,dur:bike?1.0:1.30,from:avatar.position.clone(),outside,seat,doorSign:sign,bike};
    playerCar.hatchTarget=0;transitionCrouch=0;holdingLantern=false;cityProp.visible=false;clearInput();return;
  } else if(driving) {
    if(Math.abs(speed)>.4)return announce('Hãy dừng xe hẳn trước khi xuống xe.');
    const bike=isBike(),outsideFor=s=>car.localToWorld(new T.Vector3(s*(bike?1.05:1.75),0,0));
    const sign=[-1,1].find(s=>{const v=outsideFor(s);return allowed(v.x,v.z,.32);});if(!sign)return announce('Hãy đỗ xe ở chỗ rộng hơn.');
    const outside=outsideFor(sign),seat=car.localToWorld(new T.Vector3(bike?0:sign*.36,0,.06));outside.y=groundHeight(outside.x,outside.z);avatar.position.copy(seat);avatar.rotation.y=car.rotation.y;avatar.visible=true;driving=false;speed=0;
    if(viewMode==='first'||viewMode==='cockpit')setView('near');
    transition={kind:'exit',t:0,dur:bike?1.0:1.25,from:outside.clone(),outside,seat,doorSign:sign,bike};transitionCrouch=1;
  }
  document.body.classList.toggle('driving',driving);
  clearInput();
}

const key=new Set(), presses=new Map();
const stick=$('stick');
const thumb=stick.querySelector('i');
let stickID=null, lookID=null, lookX=0, lookY=0, joyX=0, joyY=0;
function clearInput() {
  key.clear(); presses.clear();vertical=0;
  for(const button of document.querySelectorAll('[data-key]')) button.classList.remove('held');
  stickID=null; lookID=null; joyX=0; joyY=0;
  thumb.style.transform='';
}
function joystick(event) {
  const rect=stick.getBoundingClientRect();
  const radius=rect.width*.35;
  const dx=(event.clientX-rect.left-rect.width/2)/radius;
  const dy=(event.clientY-rect.top-rect.height/2)/radius;
  const limit=Math.max(1,Math.hypot(dx,dy));
  joyX=dx/limit; joyY=dy/limit;
  thumb.style.transform='translate('+joyX*radius+'px,'+joyY*radius+'px)';
}
stick.onpointerdown=event=>{
  if(!running || stickID!==null) return;
  stickID=event.pointerId; stick.setPointerCapture(stickID); joystick(event);
};
stick.onpointermove=event=>{if(event.pointerId===stickID) joystick(event);};
function release(event) {
  if(event.pointerId===stickID) {stickID=null;joyX=joyY=0;thumb.style.transform='';}
  if(event.pointerId===lookID) lookID=null;
  presses.delete(event.pointerId);
  for(const button of document.querySelectorAll('[data-key]'))
    button.classList.toggle('held',[...presses.values()].includes(button.dataset.key));
}
for(const element of [stick,renderer.domElement,...document.querySelectorAll('[data-key]')])
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    element.addEventListener(type,release);
for(const button of document.querySelectorAll('[data-key]')) {
  button.onpointerdown=event=>{
    if(!running) return;
    button.setPointerCapture(event.pointerId);
    presses.set(event.pointerId,button.dataset.key);
    button.classList.add('held');
  };
}
renderer.domElement.onpointerdown=event=>{
  if(!running || lookID!==null || (driving&&!detached(viewMode)&&viewMode!=='cockpit'&&viewMode!=='first')) return;
  lookID=event.pointerId;lookX=event.clientX;lookY=event.clientY;
  renderer.domElement.setPointerCapture(lookID);
};
renderer.domElement.onpointermove=event=>{
  if(event.pointerId!==lookID) return;
  if(detached(viewMode)){freeYaw-=(event.clientX-lookX)*.007;freePitch=T.MathUtils.clamp(freePitch+(event.clientY-lookY)*.006,-1.35,1.35);}
  else {cameraYaw-=(event.clientX-lookX)*.007;pitch=T.MathUtils.clamp(pitch+(event.clientY-lookY)*.006,-.65,.83);}
  lookX=event.clientX;lookY=event.clientY;
};
const keyboard={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
addEventListener('keydown',event=>{
  if(event.code==='Escape'&&!$('hudMenuPanel').hidden){setHudMenu(false);return;}
  if(event.code==='Tab'&&!event.repeat&&$('overlay').hidden){event.preventDefault();setQuickWheel($('quickWheel').hidden);return;}
  if(!running) return;
  if(keyboard[event.code]) {event.preventDefault();key.add(event.code);}
  if(event.code==='KeyC'&&!event.repeat){cycleView();return;}
  if(event.code==='Escape'&&detached(viewMode)){setView(returnMode);return;}
  if(detached(viewMode)){if(['KeyR','KeyF'].includes(event.code))key.add(event.code);return;}
  if(event.code==='KeyE'&&!event.repeat) enterOrExit();
  if(event.code==='Space'&&!event.repeat){event.preventDefault();jump();}
  if(event.code==='KeyL'&&!event.repeat) toggleHeadlights();
  if(event.code==='KeyQ'&&!event.repeat) cycleSignal();
});
addEventListener('keyup',event=>key.delete(event.code));
addEventListener('blur',clearInput);
const held=name=>[...key].some(code=>keyboard[code]===name)||[...presses.values()].includes(name);
$('use').onclick=()=>{if(!detached(viewMode))enterOrExit();};
function jump(){if(!taxiPassenger()&&running&&!driving&&!transition&&!seated&&avatar.position.y<=(indoors?0:groundHeight(avatar.position.x,avatar.position.z))+.001)jumpVelocity=5.2;}
function setHudMenu(open){$('hudMenuPanel').hidden=!open;$('hudMenuToggle').setAttribute?.('aria-expanded',String(open));if(open)clearInput();}
$('hudMenuToggle').onclick=()=>setHudMenu($('hudMenuPanel').hidden);
$('hudMenuClose').onclick=()=>setHudMenu(false);
$('hudMenuPanel').addEventListener('click',event=>{if(event.target.closest?.('button'))setHudMenu(false);});
document.addEventListener('pointerdown',event=>{if(!$('hudMenuPanel').hidden&&!event.target.closest?.('.tools'))setHudMenu(false);});
setHudMenu(false);
$('jump').onclick=jump;
$('lantern09').onclick=toggleLantern;$('photo09').onclick=requestPhoto;
$('lights').onclick=toggleHeadlights;
$('rearDeck177').onclick=toggleRearDeck;
$('signal').onclick=cycleSignal;
$('rgb178').onclick=toggleRgbCustom;
applyVehicleLights();
function setSky() {
  const style=profile?.settings?.graphics||'realistic';
  const light=worldLighting(liveWorld);
  night=phaseAt(liveWorld.minutes).id==='night';
  const dayColor={realistic:0xc8d9df,cinematic:0xd8a982,vibrant:0x70c7e5}[style];
  scene.background=new T.Color(night?0x101d32:dayColor);
  scene.fog.color.copy(scene.background);
  scene.fog.density=Math.max(light.fogDensity,style==='cinematic'?.007:style==='vibrant'?.0046:.0038);
  scene.environment=night?nightEnvironment:dayEnvironment;
  const solar=solarRig.configure(liveWorld.minutes,liveWorld.weather,style,quality?.level||'medium',indoors);
  scene.background.lerp(new T.Color(0x101d32),solar.nightBlend);
  scene.fog.color.copy(scene.background);
  const nightPower=indoors?0:nightStrength(liveWorld.minutes);
  nightMeshes.forEach(mesh=>{mesh.visible=nightPower>.015;mesh.material.opacity=nightPower;});
  for(const mat of illuminatedSigns)mat.color.setScalar(signBrightness(nightPower));
  
  surfaceTextures.quality(quality?.level||'medium');
  architectureMaterials.quality(quality?.level||'medium');
  nature.quality(quality?.level||'medium');
  const far=mobileDevice&&quality?.mode==='auto'&&quality.scale<.7?75:210;if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix();}
  visualV9.updateLighting({night,wet:weatherRig.state.wet,level:quality?.level||'medium'});reborn.update(night);

}
setSky();
let previewRenderer=null,previewScene=null,previewCamera=null,previewRoot=null,previewRig=null,previewYaw=0,previewPointer=null;
function destroyCharacterPreview() {
  $('characterPreview').hidden=true;
  if(previewScene) previewScene.traverse(object=>{if(object.isMesh){object.geometry?.dispose?.();if(Array.isArray(object.material))object.material.forEach(m=>m.dispose?.());else object.material?.dispose?.();}});
  previewRenderer?.dispose?.();
  previewRenderer=previewScene=previewCamera=previewRoot=previewRig=null;previewPointer=null;
}
function initCharacterPreview() {
  destroyCharacterPreview();lastPreviewRender=-Infinity;
  const canvas=$('characterCanvas');$('characterPreview').hidden=false;
  try{previewRenderer=new T.WebGLRenderer({canvas,antialias:!mobileDevice,alpha:true,powerPreference:'low-power'});}catch{ $('characterPreview').hidden=true;return; }
  previewRenderer.outputColorSpace=T.SRGBColorSpace;previewRenderer.toneMapping=T.ACESFilmicToneMapping;previewRenderer.toneMappingExposure=1.08;
  previewRenderer.setPixelRatio(Math.min(devicePixelRatio,mobileDevice?1:1.5));previewRenderer.setSize(210,280,false);
  previewScene=new T.Scene();previewCamera=new T.PerspectiveCamera(31,210/280,.1,20);previewCamera.position.set(0,1.05,4.25);previewCamera.lookAt(0,1.03,0);
  previewScene.add(new T.HemisphereLight(0xd8f4ff,0x714f40,2.4));const keyLight=new T.DirectionalLight(0xffd7ad,3);keyLight.position.set(-2,4,3);previewScene.add(keyLight);
  previewRoot=new T.Group();previewRoot.rotation.y=Math.PI;previewScene.add(previewRoot);previewRig=buildCharacter(T,previewRoot,outfits[profile.outfit],true);customizeCharacter(previewRig,profile.appearance);
  canvas.onpointerdown=event=>{previewPointer={id:event.pointerId,x:event.clientX};canvas.setPointerCapture?.(event.pointerId);};
  canvas.onpointermove=event=>{if(!previewPointer||event.pointerId!==previewPointer.id)return;previewYaw+=(event.clientX-previewPointer.x)*.012;previewPointer.x=event.clientX;};
  canvas.onpointerup=canvas.onpointercancel=()=>{previewPointer=null;};
}
let showroomView=null;
function closeShowroomView(){const old=showroomView;if(!old)return;showroomView=null;disposeDisplay(old.scene);$('showroomView').hidden=true;document.body.classList.remove('showroom-active');lastWorldRender=-Infinity;last=0;}
function setShowroomCamera(v){v.camera.aspect=Math.max(.35,innerWidth/Math.max(1,innerHeight));v.camera.updateProjectionMatrix();const p=orbitPose(v.radius,v.yaw,v.pitch,v.zoom);v.camera.position.set(p.x,p.y,p.z);v.camera.lookAt(0,0,0);v.dirty=true;}
async function openShowroomView(index,back,valid,accessory=null){if(!valid())return;closeShowroomView();destroyCharacterPreview();clearInput();$('overlay').hidden=true;$('showroomView').hidden=false;document.body.classList.add('showroom-active');
 const m=models[index],stage=new T.Scene();stage.background=new T.Color(0x101b25);stage.environment=dayEnvironment;stage.add(new T.HemisphereLight(0xd9efff,0x76695e,2.1));for(const [x,y,z,c,i] of [[-3,5,4,0xffe5d4,3],[4,3,-3,0xc6e8ff,2]]){const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);stage.add(l);}
 const v={scene:stage,camera:new T.PerspectiveCamera(36,1,.05,100),index,yaw:.85,pitch:.27,zoom:1,radius:6,dirty:true,back,valid,loaded:false};showroomView=v;setShowroomCamera(v);$('showroomTitle').textContent=m.name;$('showroomStatus').textContent='Đang tải mô hình…';$('showroomBack').onclick=()=>{if(showroomView!==v)return;closeShowroomView();if(valid())back();else resume();};
 $('showroomLeft').onclick=()=>{v.yaw-=Math.PI/6;setShowroomCamera(v);};$('showroomRight').onclick=()=>{v.yaw+=Math.PI/6;setShowroomCamera(v);};$('showroomZoomIn').onclick=()=>{v.zoom=Math.max(.72,v.zoom-.12);setShowroomCamera(v);};$('showroomZoomOut').onclick=()=>{v.zoom=Math.min(1.6,v.zoom+.12);setShowroomCamera(v);};
 const surface=$('showroomDrag');let pointer=null;surface.onpointerdown=e=>{pointer={id:e.pointerId,x:e.clientX,y:e.clientY};surface.setPointerCapture?.(e.pointerId);};surface.onpointermove=e=>{if(!pointer||pointer.id!==e.pointerId||showroomView!==v)return;v.yaw-=(e.clientX-pointer.x)*.012;v.pitch=T.MathUtils.clamp(v.pitch+(e.clientY-pointer.y)*.008,.08,1.08);pointer.x=e.clientX;pointer.y=e.clientY;setShowroomCamera(v);};surface.onpointerup=surface.onpointercancel=()=>{pointer=null;};
 let root=null,description='';try{if(m.kind){if(!accessory){try{root=prepareImportedBike(T,await assetManager.load('bike-'+m.kind),m).root;description='Mô hình GLB đã nạp';}catch{root=null;}}if(!root)root=buildVietnamBike(T,m).root;if(accessory){const kit=typeof accessory==='string'?{rear:accessory,extras:{}}:accessory;applyBikeAccessory(T,root,kit.rear);applyBikeExtras(T,root,kit.extras);}description=description||'Mô hình xe máy 3D của game';}else if(m.spectral){throw Error('Mẫu Spectral chỉ tải online khi nhận hoặc chọn xe.');}else if(m.supercar&&!PREMIUM_CARS[m.supercar]){root=buildSupercar(T,m).root;description='Mô hình 3D thiết kế riêng trong game';}else if(m.supercar){try{root=(await loadPremiumCar(T,m.supercar)).root;description='Mô hình GLB gốc';}catch{root=buildSupercar(T,m).root;description='Mô hình dự phòng · GLB chưa tải được';}}else{const {GLTFLoader}=await import('./addons/loaders/GLTFLoader.js');const {fetchPremiumBytes}=await import('./premium-cars.js');const path=['assets/vehicles/comet-hatch.glb','assets/vehicles/vinh-xanh-suv.glb','assets/vehicles/hoang-hon-sport.glb'][index];root=(await new GLTFLoader().parseAsync(await fetchPremiumBytes(path),'')).scene;description='Mô hình GLB trong game';}
 if(showroomView!==v||!valid()){disposeDisplay(root);return;}const fitted=fitDisplay(T,root,innerWidth/Math.max(1,innerHeight));stage.add(fitted.group);v.radius=fitted.radius;const base=new T.Mesh(new T.CylinderGeometry(Math.max(1,v.radius*.34),Math.max(1,v.radius*.34),.10,40),new T.MeshStandardMaterial({color:0x394955,roughness:.65,metalness:.25}));base.position.y=fitted.floor;stage.add(base);v.loaded=true;setShowroomCamera(v);$('showroomStatus').textContent=description+' · Xem trước, chưa giao dịch';
 }catch(e){if(root)disposeDisplay(root);if(showroomView===v){$('showroomStatus').textContent='Không xem được mô hình: '+e.message;v.dirty=true;}}
}
let panelRevision=0,activeResidentTalk=null;
function openPanel(title,body,choices=[]) {
  closeShowroomView();
  panelRevision++;activeResidentTalk=null;
  setHudMenu(false);
  destroyCharacterPreview();
  $('quickWheel').hidden=true;
  running=false;audio.setMuted(true);
  clearInput();
  $('overlay').hidden=false;
  $('intro10').hidden=true;
  $('brandLogo202').hidden=true;
  $('overlay').querySelector('h1').textContent=title;
  $('panelBody').textContent=body;
  $('overlay').querySelector('.panel')?.classList.remove('skin-studio');
  $('choices').classList.remove('skin-grid','phone-thread','mart-panel');
  $('choices').replaceChildren();
  for(const [label,onClick] of choices) {
    const button=document.createElement('button');
    button.textContent=label;
    const revision=panelRevision;button.onclick=()=>{if(running||revision!==panelRevision)return;return onClick();};
    $('choices').append(button);
  }
  $('close').textContent=activeMotorRoom?'Quay lại cửa hàng':activeWorkshop?'Quay lại gara':activeHome?'Quay lại nhà':activeRetail?'Quay lại cửa hàng':'Quay lại phố';
}
function qualityName(mode) {
  return mode==='auto'?'Tự động':(QUALITY_LEVELS[mode]?.label||'LOW');
}
function graphicsName(mode) {return {realistic:'Chân thực',cinematic:'Điện ảnh',vibrant:'Sống động'}[mode]||'Chân thực';}
function nextGraphics(mode) {const modes=['realistic','cinematic','vibrant'];return modes[(modes.indexOf(mode)+1)%modes.length];}
function cameraName(mode){return CAMERA_NAMES[mode]||CAMERA_NAMES.far;}
function nextCamera(mode){return CAMERA_MODES[(CAMERA_MODES.indexOf(mode)+1)%CAMERA_MODES.length];}
function setView(mode){
  setHudMenu(false);
  if(!CAMERA_MODES.includes(mode)||taxiPassenger()&&mode!=='far')return false;
  if(activeRace&&detached(mode)){announce('Hãy rời trường đua để dùng camera tự do.');return false;}
  if(indoors&&detached(mode)){announce('Camera tự do chỉ dùng ngoài phố.');return false;}
  if((mode==='cockpit')&&!driving){announce('Camera trong xe chỉ dùng khi đang lái.');return false;}
  if(detached(mode)&&!detached(viewMode)){
    if(transition||(!driving&&Math.abs(jumpVelocity)>.01)||driving&&Math.abs(speed)>.3){announce('Hãy dừng xe hẳn trước khi mở camera tự do.');return false;}
    returnMode=viewMode;freePosition=camera.position.clone();const angles=directionAngles(camera.getWorldDirection(new T.Vector3()));freeYaw=angles.yaw;freePitch=T.MathUtils.clamp(angles.pitch,-1.35,1.35);speed=0;
  }
  if(!detached(mode)&&detached(viewMode)){freePosition=null;viewSnap=true;}
  if(viewMode==='photo'&&mode!=='photo'){photoPending=false;}
  if(mode==='cinematic'&&viewMode!=='cinematic')cinemaElapsed=0;
  viewChanged=viewChanged||viewMode!==mode;viewMode=mode;vertical=0;clearInput();
  if(!detached(mode)){profile.settings.camera=mode;saveGame();}
  $('camera11').textContent='◉ '+cameraName(mode);
  $('viewPanel11').hidden=!detached(mode);$('capture11').hidden=mode!=='photo';
  document.body.classList.toggle('free-view11',detached(mode));document.body.classList.toggle('photo-view11',mode==='photo');syncPhotoControls();
  return true;
}
function cycleView(){let mode=nextCamera(viewMode);if(mode==='cockpit'&&!driving)mode=nextCamera(mode);setView(mode);}
function openCameraPanel(){const opts=CAMERA_MODES.filter(mode=>mode!=='cinematic').map(mode=>[cameraName(mode),()=>{resume();setView(mode);}]);for(const [id,shot] of Object.entries(CINEMA_SHOTS))opts.push(['Điện ảnh · '+shot.label,()=>{resume();cinemaShot=id;cinemaElapsed=0;setView('cinematic');}]);openPanel('Góc nhìn','Chọn góc nhìn hoặc góc quay điện ảnh. Camera tự do và chụp ảnh cần xe dừng hẳn.',opts);}
function syncPhotoControls(){const photo=viewMode==='photo';$('photoTools169').hidden=!photo;$('photoGrid169').hidden=!(photo&&photoSettings.grid);$('photoInfo169').textContent='FOV '+PHOTO_LENSES[photoSettings.lens]+'° · Nghiêng '+photoSettings.roll+'° · '+PHOTO_SPEEDS[photoSettings.speed]+' m/s';$('photoGridToggle169').setAttribute('aria-pressed',String(photoSettings.grid));}
for(const b of document.querySelectorAll('[data-photo169]'))b.onclick=()=>{if(viewMode!=='photo')return;photoSettings=photoAction(photoSettings,b.dataset.photo169);syncPhotoControls();};
$('camera11').onclick=openCameraPanel;$('exitView11').onclick=()=>setView(returnMode);
$('capture11').onclick=()=>{if(viewMode==='photo'&&!photoBusy)photoPending=true;};
for(const [id,dir] of [['upView11',1],['downView11',-1]]){const b=$(id);b.onpointerdown=e=>{vertical=dir;b.setPointerCapture(e.pointerId);};for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>vertical=0);}
viewMode=profile.settings.camera==='cockpit'?'far':profile.settings.camera;
$('camera11').textContent='◉ '+cameraName(viewMode);

function resume() {if(contextLost)return;activeResidentTalk=null;serviceSession=null;clothesSession=false;closeShowroomView();lastWorldRender=-Infinity;destroyCharacterPreview();$('quickWheel').hidden=true;running=true;measuringSince=0;measuredFrames=0;$('overlay').hidden=true;audio.unlock().then(()=>audio.setMuted(!profile.settings.audio)).catch(()=>{});}
function raceEntryReady(){const p=placeById('racecircuit');return serviceNear('racecircuit')&&!activeRace&&!taxiRide&&!profile.life.housing.garage&&!transition&&Math.hypot(car.position.x-p.x,car.position.z-p.z)<=14&&allowed(car.position.x,car.position.z,isBike()?.55:1.23);}
function openRaceEntrance(){if(!serviceNear('racecircuit'))return guideService('racecircuit');const best=profile.raceTrack.best[profile.car];openPanel(SERVICE_NPCS.racecircuit[0]+' · Trường đua Sông Lô','Bản đồ đường đua kín · '+TRACK.laps+' vòng tính giờ · 8 chốt/vòng. Đỗ xe đang sở hữu gần cổng và vào trường đua. Kỷ lục xe: '+trackTime(best)+'. Vào miễn phí.',[['Vào trường đua · '+models[profile.car].name,()=>{if(!raceEntryReady())return openPanel('Chưa thể vào trường đua','Đỗ xe tại vị trí hợp lệ trong bán kính 14 m quanh cổng, lấy xe khỏi gara nếu đang gửi, rồi gặp NPC lần nữa.',[['Quay lại',resume]]);enterRace();}],['Rời quầy',resume]]);}
function restartRace(){if(!activeRace)return;activeRace.trial=newTrial();car.position.set(TRACK_START.x,0,TRACK_START.z);car.rotation.set(0,TRACK_START.yaw,0);avatar.position.copy(car.position);speed=0;cameraYaw=TRACK_START.yaw;camera.position.set(TRACK_START.x,4,TRACK_START.z+6);viewSnap=true;clearInput();resume();announce('Bắt đầu tính giờ · Đi qua các chốt theo thứ tự.');}
function enterRace(){if(!raceEntryReady())return;if(!raceMap){raceMap=buildRaceTrack(T,surfaceTextures);scene.add(raceMap);}activeRace={trial:newTrial(),returnCar:car.position.clone(),returnYaw:car.rotation.y,returnAvatar:avatar.position.clone(),returnHeading:cameraYaw,returnView:viewMode};raceMap.visible=true;driving=true;document.body.classList.toggle('driving',true);setView('far');restartRace();}
function exitRace(){if(!activeRace)return;const old=activeRace;activeRace=null;raceMap.visible=false;driving=false;speed=0;car.position.copy(old.returnCar);car.rotation.set(0,old.returnYaw,0);avatar.position.copy(old.returnAvatar);cameraYaw=old.returnHeading;avatar.rotation.y=cameraYaw;document.body.classList.toggle('driving',false);setView(old.returnView);viewSnap=true;clearInput();saveGame();resume();announce('Đã trở về cổng trường đua.');}
function openRacePanel(){if(!activeRace)return;const t=activeRace.trial;openPanel(TRACK.name,(t.done?'Đã hoàn thành 3 vòng':'Vòng '+t.lap+'/'+TRACK.laps+' · Chốt '+(t.gate+1)+'/'+TRACK_GATES.length)+' · '+trackTime(t.elapsed)+' · Kỷ lục xe: '+trackTime(profile.raceTrack.best[profile.car]),[['Tiếp tục',resume],['Chạy lại từ vạch xuất phát',restartRace],['Rời trường đua',exitRace]]);}
function updateRace(dt){if(!activeRace||activeRace.trial.done)return;if(stepTrial(activeRace.trial,car.position,dt)){const best=recordTrial(profile.raceTrack,profile.car,activeRace.trial);speed=0;saveGame();openRacePanel();announce(best?'Kỷ lục cá nhân mới!':'Hoàn thành 3 vòng!');}}
$('close').onclick=resume;
$('startTour10').onclick=startTour;
$('introGarage112').onclick=openGarage;
$('introClothes112').onclick=openClothes;
$('introStory112').onclick=()=>guideService('jobs');
$('pause').onclick=()=>openPanel('Tạm dừng','Tiến trình, thời tiết và xe đã mua được lưu trên trình duyệt này.',[
  ...(activeRace?[['Trường đua · Kết quả / rời trường đua',openRacePanel]]:[]),
  ['Thời tiết: '+weatherLabel(liveWorld.weather),()=>{liveWorld.weather=nextWeather(liveWorld.weather);profile.settings.weather=liveWorld.weather;setSky();saveGame();resume();announce(weatherLabel(liveWorld.weather)+'.');}],
  ['Thời gian: '+formatClock(liveWorld.minutes),()=>{liveWorld.minutes=(liveWorld.minutes+180)%1440;profile.settings.worldMinutes=liveWorld.minutes;setSky();saveGame();resume();}],
  ['Âm thanh: '+(profile.settings.audio?'Bật':'Tắt'),()=>{profile.settings.audio=!profile.settings.audio;audio.setMuted(!profile.settings.audio);saveGame();resume();}],
  [$('performance').hidden?'Hiện FPS để kiểm tra':'Ẩn FPS',()=>{$('performance').hidden=!$('performance').hidden;resume();}],
  ['Giới hạn FPS: '+(profile.settings.frameLimit==='auto'?'AUTO'+(mobileDevice?' (30)':' (tự do)'):profile.settings.frameLimit==='unlimited'?'Tự do':profile.settings.frameLimit),()=>{profile.settings.frameLimit=nextFrameLimit(profile.settings.frameLimit);gameplayRenderAnchor=-Infinity;saveGame();resume();announce('Đã đổi giới hạn FPS.');}],
  ['Đồ họa: '+qualityName(profile.settings.quality),()=>{
    profile.settings.quality=nextMode(profile.settings.quality);
    quality=createQuality(profile.settings.quality,mobileDevice);
    saveGame();
    resize();
    setSky();
    resume();
    announce('Đồ họa: '+qualityName(profile.settings.quality)+'.');
  }],
  ['Phong cách: '+graphicsName(profile.settings.graphics),()=>{
    profile.settings.graphics=nextGraphics(profile.settings.graphics);setSky();saveGame();resume();
    announce('Màu sắc: '+graphicsName(profile.settings.graphics)+'.');
  }],
  ['Góc nhìn: '+cameraName(viewMode),openCameraPanel],
  ['Sao lưu & dữ liệu offline',openSaveCenter],
  ['Studio mô hình 3D',()=>{saveGame();window.location.href='model-studio.html';}]
]);
// V18.2: category-based character studio, exclusively at the existing NPC counter.
function openClothes(category='home',message='') {
  const valid=()=>clothesSession&&shopAction()==='browse';
  if(!valid())return guideService('clothes');
  const groups={outfits:['Trang phục',outfits],skin:['Tông da',SKIN_TONES],hair:['Màu tóc',HAIR_COLORS],hairStyle:['Kiểu tóc',HAIR_STYLES],eyes:['Màu mắt',EYE_COLORS],accessory:['Phụ kiện',ACCESSORIES]};
  if(category!=='home'&&!Object.hasOwn(groups,category))category='home';
  const choices=[];const colors=[];
  if(category==='home'){
    for(const [key,[label,items]] of Object.entries(groups))choices.push([label+' · '+items.length+' lựa chọn',()=>{if(valid())openClothes(key);}]);
  }else if(groups[category]){
    const [label,items]=groups[category];
    items.forEach((item,index)=>{
      const outfit=category==='outfits',selected=outfit?profile.outfit===index:profile.appearance[category]===index;
      const owned=!outfit||profile.outfits.includes(index);
      choices.push([item.title+' · '+(selected?'Đang dùng':owned?'Chọn':item.price+' ₫'),()=>{
        if(!valid())return;
        if(outfit){
          const result=acquireOutfit(profile,index);
          if(!result.ok)return openClothes(category,result.message);
          equipOutfit(index);
        }else equipAppearance(category,index);
        openClothes(category,'Đã chọn '+item.title+'.');
      }]);colors.push(item.color);
    });
    choices.push(['← Danh mục studio',()=>{if(valid())openClothes();}]);
  }
  choices.push(['Rời studio',resume]);
  const warning=characterModel?' · Mô hình nhập riêng có thể không hỗ trợ mọi tùy chỉnh.':'';
  openPanel('NPC Hiên · '+(category==='home'?'Studio thời trang':groups[category][0]),'Ví '+profile.cash+' ₫ · '+outfits[profile.outfit].title+' · '+HAIR_STYLES[profile.appearance.hairStyle].title+' · '+HAIR_COLORS[profile.appearance.hair].title+' · '+(category==='home'?'Dịch vụ tóc, mắt và phụ kiện miễn phí. Chỉ trang phục mới tính tiền game.':'Vuốt mô hình để xoay 360°.')+warning+(message?' · '+message:''),choices);
  $('overlay').querySelector('.panel')?.classList.add('skin-studio');
  $('choices').classList.add('skin-grid');
  [...$('choices').children].forEach((button,index)=>{button.style.borderLeftColor=Number.isInteger(colors[index])?'#'+colors[index].toString(16).padStart(6,'0'):'#9cf0d2';});
  initCharacterPreview();
}
let spectralGaragePending=false;
function phoneVehicleReady(){return !activeRace&&!taxiRide&&!transition&&!indoors&&!driving&&!seated&&!detached(viewMode)&&!showroomView;}
function summonVehicle(index){
  if(!phoneVehicleReady())return {ok:false,message:'Hãy xuống xe, ra ngoài phố và đóng các màn hình trước khi gọi xe.'};
  if(!canCallOwnedVehicle(profile,index,models.length))return {ok:false,message:'Xe này chưa được mua hoặc chưa nằm trong garage cá nhân.'};
  const a=avatar.rotation.y,candidates=[
    {x:avatar.position.x-Math.sin(a)*3.4,z:avatar.position.z-Math.cos(a)*3.4,yaw:a},
    {x:avatar.position.x+Math.cos(a)*3.2,z:avatar.position.z-Math.sin(a)*3.2,yaw:a+Math.PI/2},
    {x:avatar.position.x-Math.cos(a)*3.2,z:avatar.position.z+Math.sin(a)*3.2,yaw:a-Math.PI/2},
    {x:avatar.position.x+Math.sin(a)*3.4,z:avatar.position.z+Math.cos(a)*3.4,yaw:a+Math.PI}
  ];
  const radius=models[index]?.bus?1.55:models[index]?.truck?1.35:(models[index]?.kind?0.55:1.05);
  const spot=candidates.find(s=>allowed(s.x,s.z,radius)&&!traffic.some(t=>t.active&&Math.hypot(t.group.position.x-s.x,t.group.position.z-s.z)<3)&&(!taxiRide||Math.hypot(taxiVehicle.group.position.x-s.x,taxiVehicle.group.position.z-s.z)>3));
  if(!spot)return {ok:false,message:'Chưa có chỗ đỗ trống gần bạn. Hãy đứng ở mép đường rộng hơn rồi gọi lại.'};
  profile.life.housing.garage=null;
  const result=callOwnedVehicle(profile,index,models.length);if(!result.ok)return result;
  equip(index);car.position.set(spot.x,groundHeight(spot.x,spot.z),spot.z);car.rotation.set(0,spot.yaw,0);alignVehicle(car);car.visible=true;speed=0;saveGame();
  return {ok:true,message:'Đã gọi '+models[index].name+' qua CityOS. Xe đã đỗ ngay gần bạn.'};
}
function openPhoneGarage(message=''){
  const owned=profile.owned.filter(index=>models[index]);
  const choices=owned.map(index=>[models[index].name+' · '+(index===profile.car?'Đang chọn':'Gọi xe')+' · '+Math.round(models[index].max*3.6)+' km/h',()=>{
    const result=summonVehicle(index);if(!result.ok)return openPhoneGarage(result.message);resume();announce(result.message);
  }]);
  openPanel('Gara CityOS','Xe đã mua hoặc nhận từ NPC được lưu trong garage cá nhân. Gọi xe từ điện thoại ở bất kỳ khu phố nào; không cần quay lại NPC hay bến gara.'+(message?'\n'+message:''),[...choices,['Về CityOS',openMuiOS]]);
}
function openGarage() {
  if(!serviceNear('residence'))return guideService('residence');
  const stored=profile.life.housing.garage;if(stored)return openPanel('Gara cá nhân','Xe đang gửi tại '+homeById(stored.home).label+'. Đến nhà lấy xe trước khi đổi phương tiện.',[['GPS · '+homeById(stored.home).label,()=>setDestination(stored.home)],['Quay lại',resume]]);
  const rev=panelRevision+1;
  const choices=models.flatMap((model,index)=>!profile.owned.includes(index)?[]:[[model.name+' · '+(index===profile.car?'Đang dùng':'Chọn xe')+' · '+Math.round(model.max*3.6)+' km/h',async()=>{
    if(running||panelRevision!==rev||!profile.owned.includes(index)||!serviceNear('residence'))return;
    if(driving||indoors){$('panelBody').textContent='Ra phố và xuống xe trước khi đổi xe.';return;}
    if(spectralGaragePending)return;
    if(model.spectral){spectralGaragePending=true;try{if(!['http:','https:'].includes(globalThis.location?.protocol))throw Error('Cần mở game qua HTTPS');const source=await loadSpectralSource();if(panelRevision!==rev||driving||indoors||running||!serviceNear('residence'))return;spectralPrepared=prepareSpectral(T,source);}catch(e){$('panelBody').textContent=e.message+' · Xe hiện tại không đổi.';return;}finally{spectralGaragePending=false;}}
    equip(index);resume();announce('Đã chọn '+model.name+'. Xe đang ở vị trí đã đỗ.');
  }]]);
  choices.push(['GPS · Cửa hàng ô tô',()=>setDestination('carshowroom')],['GPS · Cửa hàng xe máy',()=>setDestination('bikeshop')],['GPS · Xưởng độ riêng',()=>setDestination('customshop')]);
  openPanel(SERVICE_NPCS.residence[0],'Chỉ chọn xe đã sở hữu. Xe hiện tại: '+models[profile.car].name+' · Tình trạng '+carCondition(profile.life,profile.car)+'%. Mua xe và đổi ngoại hình phải gặp NPC tại cơ sở tương ứng; sau khi mua, bạn có thể gọi xe bằng CityOS ở mọi nơi.',choices);
}
function openStoryJournal(){if(!serviceNear('jobs'))return guideService('jobs');const t=storyTarget(profile.story);openPanel('Nhật ký cốt truyện',profile.story.mission+'/'+STORY_MISSIONS.length+' chương đã qua · '+(t?'Chương '+t.chapter+': '+t.title+' · Chặng '+(t.stageIndex+1)+'/'+STORY_MISSIONS[t.missionIndex].stages.length+' — '+t.label+' ('+(t.mode==='driving'?'dùng xe':'đi bộ')+')':'Đã hoàn thành toàn bộ cốt truyện.'),[...(t?[['Theo dõi cốt truyện',()=>{switchJob('story');resume();}]]:[]),['Danh sách chương',()=>openPanel('Các chương',STORY_MISSIONS.map((m,i)=>(i<profile.story.mission?'✓ ':i===profile.story.mission?'→ ':'○ ')+'Chương '+m.chapter+' · '+m.title+' · '+m.reward+' ₫').join('\n'),[['Về nhật ký',openStoryJournal]])],['Nhiệm vụ phụ & sự kiện',openSideJournal],['Về CityOS',openMuiOS]]);}
function openSideJournal(){if(!serviceNear('jobs'))return guideService('jobs');const state=profile.activities,t=sideTarget(state);openPanel('Nhiệm vụ phụ & sự kiện',state.completed.length+'/'+SIDE_MISSIONS.length+' hoạt động hoàn thành. '+(t?'Đang theo dõi: '+t.title+' · Chặng '+(t.index+1)+'/'+t.total+' · '+t.label+'.':'Chọn một hoạt động, đến từng điểm và bấm Làm nhiệm vụ. Phần thưởng một lần mỗi bản lưu.'),[...(t?[['Tiếp tục · '+t.title,()=>{switchJob('side');resume();}],['Hủy nhiệm vụ đang làm',()=>openPanel('Hủy nhiệm vụ?','Tiến độ nhiệm vụ phụ này sẽ mất; cốt truyện và ca làm vẫn giữ nguyên.',[['Xác nhận hủy',()=>{state.active=null;if(job==='side')switchJob('free');saveGame();openSideJournal();}],['Giữ nhiệm vụ',openSideJournal]])]]:[]),...SIDE_MISSIONS.filter(m=>!state.completed.includes(m.id)&&!t).map(m=>[m.title+' · '+m.reward+' ₫'+(m.event?' · 18:00–22:00 ở chặng cuối':''),()=>{if(serviceNear('jobs')&&startSide(state,m.id)){npcMessage(m.contact,'Đã nhận: '+m.title+'. '+m.stages[0].label+'.');switchJob('side');saveGame();resume();}}]),['Hoạt động đã hoàn thành',()=>openPanel('Hoạt động đã hoàn thành',SIDE_MISSIONS.filter(m=>state.completed.includes(m.id)).map(m=>'✓ '+m.title).join('\n')||'Chưa hoàn thành hoạt động nào.',[['Về nhiệm vụ phụ',openSideJournal]])],['Về nhật ký',openStoryJournal],['Về CityOS',openMuiOS]]);}
function openFestival(){return openPanel('Lễ hội Thành Tuyên',formatClock(liveWorld.minutes)+' · '+festivalEvent(liveWorld.minutes).label+' · Diễu hành 19:00. Nhận hoạt động tại NPC trung tâm việc làm.',[['GPS · Trung tâm việc làm',()=>setDestination('jobs')],['Quay lại',resume]]);}
$('festival10').onclick=()=>activeRace?openRacePanel():openFestival();
function setDestination(id){if(activeRace)return openRacePanel();if(taxiRide)return openTaxi();waypoint=id;resume();announce('GPS: '+placeById(id).label);}
function openMaps112(){const g=target(),p=driving?car.position:avatar.position;openPanel('Bản đồ & GPS',g?g[2]+' · Cách '+Math.round(Math.hypot(g[0]-p.x,g[1]-p.z))+' m. Theo tuyến trên minimap.':'Chưa chọn điểm đến. Chọn địa điểm bên dưới.',[['Trở lại GPS trên phố',resume],...GPS_PLACES.map(p=>['GPS · '+p.label,()=>setDestination(p.id)]),['Bỏ điểm đến riêng / trở lại công việc',()=>{waypoint=null;resume();}],['Về CityOS',openMuiOS]]);}
function openCountryside(){const v=profile.life.rural.visited;openPanel('Khám phá ngoại ô',v.length+'/'+RURAL_PLACES.length+' dấu khám phá · Chọn GPS, đến điểm dừng, xuống xe và bấm Khám phá. Không mất phí.',[...RURAL_PLACES.map(p=>[(v.includes(p.id)?'✓ ': 'GPS · ')+p.label,()=>setDestination(p.id)]),['Về CityOS',openMuiOS]]);}
function phoneContext(){return {story:storyTarget(profile.story)?.label,career:careerTarget(profile.life)?.label,deliveries:profile.completed+profile.life.completed.delivery,balance:profile.life.balance,cash:profile.cash,festival:festivalEvent(liveWorld.minutes).label,vehicle:models[profile.car].name,condition:carCondition(profile.life,profile.car)};}
function greetResident(npc){
  if(!running||nearbyNpc()!==npc)return;
  const id=npc.residentId,known=Boolean(profile.life.residents.met[id]);
  meetResident(profile.life.residents,id,liveWorld.minutes);npc.greet=1.8;openResidentTalk(id,'hello',known);
}
function openResidentTalk(id,topic='hello',known=true){
 const npc=nearbyNpc(),r=residentById(id);if(!r||npc?.residentId!==id)return resume();
 const entry=profile.life.residents.met[id];if(!entry)return resume();
 if(topic!=='history'){recordTalk(profile.life.residents,id,topic,liveWorld.minutes);learnSocial(entry,topic);saveGame();}
 const node=dialogueNode(r,topic,{minutes:liveWorld.minutes,weather:liveWorld.weather,known,entry,activities:profile.activities,location:npc,label:id=>placeById(id)?.label||id});if(!node)return resume();
 const rev=panelRevision+1,valid=()=>!running&&panelRevision===rev&&nearbyNpc()===npc;
 const choices=node.options.map(o=>{
  if(o.type==='topic')return [TOPIC_LABELS[o.id],()=>{if(valid())openResidentTalk(id,o.id,known);}];
  if(o.type==='gps')return ['GPS · '+placeById(o.id).label,()=>{if(valid())setDestination(o.id);}];
  if(o.type==='accept')return ['Nhận nhiệm vụ',()=>{if(!valid())return;if(acceptTalkMission(profile.activities,id,o.id,true)){const m=SIDE_MISSIONS.find(m=>m.id===o.id);npcMessage(m.contact,'Đã nhận: '+m.title+'. '+m.stages[0].label+'.');switchJob('side');saveGame();resume();}else openResidentTalk(id,'mission',known);}];
  return ['Theo dõi nhiệm vụ',()=>{if(valid()&&profile.activities.active?.id===o.id){switchJob('side');resume();}}];
 });
 if(topic==='hello'&&r.contact)choices.push(['Tin nhắn · '+r.name,()=>{if(valid())openPhoneThread(r.contact);}]);
 if(topic==='hello')choices.push(['Tặng quà từ túi đồ',()=>{if(valid())openGift189(id,npc);}]);
 choices.push(['Sổ cư dân',openResidents],['Tiếp tục dạo phố',resume]);
 openPanel(r.name+' · '+r.role,node.text+'\nQuan hệ: '+socialStatus189(id),choices);activeResidentTalk={npc,rev,elapsed:0};
}
function socialStatus189(id){const e=profile.life.residents.met[id],m=talkMission(id),n=friendship(e,Boolean(m&&profile.activities.completed.includes(m.id)));return e?friendshipLabel(n)+' · '+n+'/100':'Chưa gặp';}
function openGift189(id,npc,message=''){if(nearbyNpc()!==npc||npc.residentId!==id||!profile.life.residents.met[id])return resume();const rev=panelRevision+1,r=residentById(id),items=giftOptions(profile,id);openPanel('Tặng quà · '+r.name, (message?message+'\n':'')+'Tặng một món đang có trong túi. Tối đa 3 loại quà khác nhau mỗi cư dân. '+socialStatus189(id),[...items.map(k=>['Tặng '+productById(k).label,()=>{if(running||panelRevision!==rev||nearbyNpc()!==npc)return;const m=talkMission(id),done=Boolean(m&&profile.activities.completed.includes(m.id)),before=friendship(profile.life.residents.met[id],done);if(giveGift(profile,id,k,true)){const delta=friendship(profile.life.residents.met[id],done)-before;showHeld185(k,'exchange',3);saveGame();openGift189(id,npc,'Đã tặng '+productById(k).label+' · +'+delta+' điểm.');}else openGift189(id,npc,'Không thể tặng món này.');}]),['Quay lại hội thoại',()=>{if(!running&&panelRevision===rev&&nearbyNpc()===npc)openResidentTalk(id);}],['Tiếp tục dạo phố',resume]]);activeResidentTalk={npc,rev,elapsed:0};}
function openSocial189(){const n=reputation(profile);openPanel('Sổ quan hệ xã hội','Danh tiếng thành phố: '+n+'/100 · Ưu đãi mua đồ ăn và hàng tiêu dùng: '+retailDiscount(profile)+'%. Tích điểm khi tìm hiểu NPC, tặng quà và hoàn thành nhiệm vụ. Giao dịch chỉ tại NPC.',[...RESIDENTS.map(r=>[r.name+' · '+socialStatus189(r.id),()=>openResidentCard(r.id)]),['Về sổ cư dân',openResidents],['Về CityOS',openMuiOS]]);}
function openResidents(){const met=profile.life.residents.met;openPanel('Sổ cư dân Thành Tuyên',Object.keys(met).length+'/'+RESIDENTS.length+' cư dân đã gặp · Lịch sinh hoạt thay đổi theo giờ và thời tiết. Gặp trực tiếp để mở hội thoại.',[...RESIDENTS.map(r=>[(met[r.id]?'✓ ':'')+r.name+' · '+(met[r.id]?appointment(r.id,liveWorld.minutes,liveWorld.weather).label:'Chưa gặp'),()=>openResidentCard(r.id)]),['Sổ quan hệ & danh tiếng',openSocial189],['Về CityOS',openMuiOS]]);}
function openResidentCard(id){const r=residentById(id);if(!r)return openResidents();const entry=profile.life.residents.met[id],h=NPC_HOUSEHOLDS[id],plan=appointment(id,liveWorld.minutes,liveWorld.weather),npc=pedestrians.find(n=>n.residentId===id),site=npc?.site186,location=site&&placeById(site),goal=placeById(plan.place);const detail=entry?'Quan hệ: '+socialStatus189(id)+'\nĐã gặp '+entry.count+' lần · Lần gần nhất '+formatClock(entry.last)+'\nNhà: '+h.unit+' · '+placeById(h.home).label+'\nNơi làm việc / sinh hoạt: '+placeById(h.work).label+'\nLịch: '+plan.label+' · '+goal.label+'\n'+residentLocation(plan,npc,id=>placeById(id)?.label||id):'Chưa gặp trực tiếp. Khu vực dự kiến: '+goal.label+'. Đến gần NPC để trò chuyện.';openPanel(r.name+' · '+r.role,detail,[...(entry&&r.contact?[['Mở tin nhắn',()=>openPhoneThread(r.contact)]]:[]),...(npc?.travel187?[['GPS · Điểm đến '+goal.label,()=>setDestination(plan.place)]]:location?[['GPS · '+location.label,()=>setDestination(site)]]:[['GPS · '+goal.label,()=>setDestination(plan.place)]]),['Về sổ cư dân',openResidents],['Về CityOS',openMuiOS]]);}
function openContacts(){openPanel('Danh bạ CityOS',CONTACTS.length+' liên hệ hư cấu trong game · Hội thoại theo tình huống, không kết nối danh bạ thật.',[...CONTACTS.map(c=>[c.name+' · '+c.role,()=>openPhoneThread(c.id)]),['Hộp thư',openMessages112],['Về CityOS',openMuiOS]]);}
function openMessages112(){const p=profile.life.phone;const contacts=[...CONTACTS].sort((a,b)=>(phoneThread(p,b.id).at(-1)?.id||0)-(phoneThread(p,a.id).at(-1)?.id||0));openPanel('Hộp thư Thành Tuyên',unreadPhone(p)+' tin chưa đọc · '+profile.completed+' chuyến đã giao. Chọn hội thoại để đọc và trả lời.',[...contacts.map(c=>[c.name+(unreadPhone(p,c.id)?' · '+unreadPhone(p,c.id)+' mới':'')+' — '+(phoneThread(p,c.id).at(-1)?.text.slice(0,65)||c.role),()=>openPhoneThread(c.id)]),['Danh bạ',openContacts],['Về CityOS',openMuiOS]]);}
function openPhoneThread(id,offset=0){const c=contactById(id);if(!c)return openContacts();const p=profile.life.phone;if(readPhoneThread(p,id))saveGame();const all=phoneThread(p,id),end=Math.max(0,all.length-offset),begin=Math.max(0,end-8),rows=all.slice(begin,end);const rev=panelRevision+1;
 const actions={minh:[['GPS · Trung tâm việc làm',()=>setDestination('jobs')]],ha:[['GPS · Tiệm áo Hiên',()=>setDestination('clothes')]],lan:[['GPS · Cà phê Bình Minh',()=>setDestination('cafe')]],jobs:[['GPS · Trung tâm việc làm',()=>setDestination('jobs')]],warehouse:[['GPS · Kho Đông Thành',()=>setDestination('warehouse')]],bank:[['GPS · Ngân hàng',()=>setDestination('bank')]],festival:[['GPS · Trung tâm việc làm',()=>setDestination('jobs')]],workshop:[['GPS · Gara Đông Thành',()=>setDestination('workshop')]]};
 openPanel(c.name+' · Tin nhắn',c.role+'\n\n'+(rows.map(m=>(m.minute===null?'':formatClock(m.minute)+' · ')+(m.from==='player'?'Bạn':c.name)+': '+m.text).join('\n\n')||'Chưa có tin nhắn.'),[...(begin>0?[['Xem tin cũ hơn',()=>openPhoneThread(id,offset+8)]]:[]),...(offset>0?[['Về tin mới nhất',()=>openPhoneThread(id)]]:[]),...c.options.map(([key,label])=>['Trả lời · '+label,()=>{if(panelRevision!==rev||running)return;if(replyPhone(p,id,key,phoneContext(),liveWorld.minutes))saveGame();openPhoneThread(id);}]),...(actions[id]||[]),['Về hộp thư',openMessages112],['Danh bạ',openContacts],['Về CityOS',openMuiOS]]);$('choices').classList.add('phone-thread');}
function atmNear(id){const p=atmById(id);return !!p&&!activeRace&&!taxiRide&&!indoors&&!driving&&!transition&&!seated&&!detached(viewMode)&&Math.hypot(avatar.position.x-p.x,avatar.position.z-p.z)<=3.2;}
function bankNear(id){return id==='bank'?serviceNear('bank'):serviceSession===id&&atmNear(id);}
function bankMoney(n){return n.toLocaleString('vi-VN')+' ₫';}
function bankOverview(){return 'Ví '+bankMoney(profile.cash)+' · Tài khoản '+bankMoney(profile.life.balance)+' · Tiền ảo trong game.';}
function bankReturn(id,msg=''){return id==='bank'?openBank112(msg):openATM(id,msg);}
function openATM(id,msg=''){
 if(!atmById(id))return resume();if(!bankNear(id))return openATMMap();
 openPanel(atmById(id).label,bankOverview()+' · Miễn phí · Tối đa '+ATM_LIMIT+' ₫/lần. '+msg,[['Nạp tiền vào tài khoản',()=>openBankAmount(id,'deposit')],['Rút tiền về ví',()=>openBankAmount(id,'withdraw')],['Sao kê giao dịch',()=>openBankStatement(id)],['Rời ATM',resume]]);
}
function openATMMap(){openPanel('Mạng lưới ATM','Đến tận máy, xuống xe và bấm Tương tác. CityOS chỉ dẫn đường, không giao dịch từ xa.',[...ATM_PLACES.map(p=>['GPS · '+p.label,()=>setDestination(p.id)]),['GPS · Ngân hàng Thành Tuyên',()=>setDestination('bank')],['Quay lại',resume]]);}
function openBank112(msg=''){
 if(!serviceNear('bank'))return guideService('bank');if(typeof msg!=='string')msg='';
 openPanel(SERVICE_NPCS.bank[0],bankOverview()+' · Giao dịch tại quầy không mất phí. '+msg,[['Gửi tiền',()=>openBankAmount('bank','deposit')],['Rút tiền',()=>openBankAmount('bank','withdraw')],['Sao kê giao dịch',()=>openBankStatement('bank')],['Tìm ATM gần các khu phố',openATMMap],['GPS · Trung tâm việc làm',()=>setDestination('jobs')],['Rời NPC',resume]]);
}
function openBankAmount(id,type){
 if(!bankNear(id))return resume();
 const label=type==='deposit'?'Gửi':'Rút',amounts=bankAmounts(profile,type,id);
 openPanel(label+' tiền · '+placeById(id).label,bankOverview()+(amounts.length?' · Chọn số tiền.':' · Không có số tiền khả dụng.'),[...amounts.map(n=>[label+' '+bankMoney(n),()=>confirmBankAmount(id,type,n)]),['Quay lại',()=>bankReturn(id)]]);
}
function confirmBankAmount(id,type,n){
 if(!bankNear(id))return resume();
 const q=bankQuote(profile,type,n,id);if(!q.ok)return bankReturn(id,q.message);
 const rev=panelRevision+1,fromCash=profile.cash,fromBalance=profile.life.balance,label=type==='deposit'?'Gửi':'Rút';
 openPanel('Xác nhận '+label.toLowerCase()+' '+bankMoney(n),'Sau giao dịch: Ví '+bankMoney(q.cash)+' · Tài khoản '+bankMoney(q.balance)+'. Phí: 0 ₫.',[['Xác nhận giao dịch',()=>{if(running||panelRevision!==rev||!bankNear(id))return;if(profile.cash!==fromCash||profile.life.balance!==fromBalance)return bankReturn(id,'Số dư đã đổi, hãy chọn lại.');const result=transfer(profile,type,n,id);if(result.ok){npcMessage('bank',result.message+' · Số dư tài khoản: '+bankMoney(profile.life.balance)+'.');saveGame();}bankReturn(id,result.message);}],['Hủy',()=>openBankAmount(id,type)]]);
}
function openBankStatement(id,filter='all',page=0){
 if(!bankNear(id))return resume();
 const list=bankStatement(profile.life.history,filter),last=Math.max(0,Math.ceil(list.length/5)-1);page=Math.max(0,Math.min(last,page));
 const body=list.slice(page*5,page*5+5).map(t=>t.detail+' · '+bankMoney(t.amount)).join(' | ')||'Chưa có giao dịch thuộc mục này.';
 openPanel('Sao kê · '+(page+1)+'/'+(last+1),'Tối đa 20 giao dịch/lương gần nhất. '+body,[...([['all','Tất cả'],['deposit','Gửi tiền'],['withdraw','Rút tiền'],['salary','Lương']].filter(([f])=>f!==filter).map(([f,label])=>[label,()=>openBankStatement(id,f,0)])),...(page>0?[['Trang trước',()=>openBankStatement(id,filter,page-1)]]:[]),...(page<last?[['Trang sau',()=>openBankStatement(id,filter,page+1)]]:[]),['Quay lại',()=>bankReturn(id)]]);
}
function openTaxiCareers(){if(!serviceNear('jobs'))return guideService('jobs');if(profile.life.career)return openCareers();openPanel('Điều phối taxi · '+profile.life.completed.taxi+' ca hoàn thành','Chọn tuyến. Dùng ô tô của bạn, dừng hẳn tại điểm đón/trả và trở về bến taxi để nhận lương. Sau khi đón khách, dùng cùng một xe để kết ca.',[...TAXI_ROUTES.map(r=>[r.label+' · '+careerPayFor('taxi',r.salary)+' ₫',()=>{if(serviceNear('jobs')&&startCareer(profile.life,'taxi',r.id)){npcMessage('jobs','Đã nhận tuyến '+r.label+' · '+careerPayFor('taxi',r.salary)+' ₫. '+r.stages[0].label+'.');switchJob('career');saveGame();resume();announce('Taxi · '+r.stages[0].label);}}]),['Quay lại nghề nghiệp',openCareers]]);}
function openDeliveryCareers(){if(!serviceNear('jobs'))return guideService('jobs');if(profile.life.career)return openCareers();openPanel('Điều phối giao hàng · '+profile.life.completed.delivery+' đơn hoàn thành','Chọn đơn. Đến điểm lấy hàng, xuống xe, gặp NPC để nhận kiện, giao cho người nhận rồi quay về xác nhận. Có thể dùng xe máy, ô tô hoặc đi bộ giữa các điểm.',[...DELIVERY_ORDERS.map(o=>[o.label+' · '+o.parcel+' · '+careerPayFor('delivery',o.salary)+' ₫',()=>{if(serviceNear('jobs')&&startCareer(profile.life,'delivery',o.id)){npcMessage('warehouse','Đơn '+o.label+' · '+o.parcel+' · '+careerPayFor('delivery',o.salary)+' ₫. '+o.stages[0].label+'.');switchJob('career');saveGame();resume();announce('Đơn giao hàng · '+o.stages[0].label);}}]),['Quay lại nghề nghiệp',openCareers]]);}
function syncTruckCargo(){const cargo=playerCar.loaded?.getObjectByName('Cargo_Load');if(cargo)cargo.visible=Boolean(truckStatus(profile.life.career)?.loaded);}
function syncBusPassengers(){const passengers=playerCar.loaded?.getObjectByName('Bus_Passengers');if(passengers)passengers.visible=Boolean(busStatus(profile.life.career)?.passengers);}
function prepareTruckAtJobs(){
 if(!serviceNear('jobs')||driving||indoors||transition||taxiRide)return false;
 if(profile.life.housing.garage){$('panelBody').textContent='Xe đang gửi trong gara nhà. Hãy lấy xe ra trước khi nhận phương tiện công việc.';return false;}
 const p=placeById('jobs'),candidates=[[-3,0],[-2.4,1.8],[-2.4,-1.8],[0,3],[0,-3]];
 const spot=candidates.map(([dx,dz])=>({x:p.x+dx,z:p.z+dz})).find(s=>allowed(s.x,s.z,1.35)&&Math.hypot(s.x-avatar.position.x,s.z-avatar.position.z)<4.4&&!traffic.some(t=>t.active&&Math.hypot(t.group.position.x-s.x,t.group.position.z-s.z)<3));
 if(!spot){$('panelBody').textContent='Chưa có chỗ đỗ trống cạnh NPC, thử đứng gần cửa trung tâm hơn.';return false;}
 if(!profile.owned.includes(TRUCK_INDEX))profile.owned.push(TRUCK_INDEX);
 equip(TRUCK_INDEX);car.position.set(spot.x,groundHeight(spot.x,spot.z),spot.z);car.rotation.set(0,0,0);alignVehicle(car);car.visible=true;speed=0;saveGame();return true;
}
function openTruckCareers(){if(!serviceNear('jobs'))return guideService('jobs');if(profile.life.career)return openCareers();openPanel('Điều phối vận tải · '+profile.life.completed.truck+' chuyến','Nhận xe tải công việc miễn phí khi ký hợp đồng. Lái xe tới từng điểm GPS, dừng hẳn cạnh NPC để nhận hàng, bàn giao và quay về trả phiếu. Tiền công chỉ nhận khi hoàn tất.',[...TRUCK_ROUTES.map(r=>[r.label+' · '+r.weight+' kg · '+careerPayFor('truck',r.salary)+' ₫',()=>{if(!serviceNear('jobs')||profile.life.career||!prepareTruckAtJobs()||!startCareer(profile.life,'truck',r.id))return;syncTruckCargo();npcMessage('warehouse','Hợp đồng '+r.label+' · '+r.cargo+' · '+r.weight+' kg.');switchJob('career');saveGame();resume();announce('Xe tải đã đỗ cạnh trung tâm · '+r.stages[0].label);}]),['Quay lại nghề nghiệp',openCareers]]);}
function prepareBusAtJobs(){
 if(!serviceNear('jobs')||driving||indoors||transition||taxiRide)return false;
 if(profile.life.housing.garage){$('panelBody').textContent='Xe đang gửi trong gara nhà. Hãy gọi xe ra trước khi nhận phương tiện công việc.';return false;}
 const p=placeById('jobs'),candidates=[[-3,0],[-2.4,1.8],[-2.4,-1.8],[0,3],[0,-3]];
 const spot=candidates.map(([dx,dz])=>({x:p.x+dx,z:p.z+dz})).find(s=>allowed(s.x,s.z,1.55)&&Math.hypot(s.x-avatar.position.x,s.z-avatar.position.z)<4.4&&!traffic.some(t=>t.active&&Math.hypot(t.group.position.x-s.x,t.group.position.z-s.z)<3));
 if(!spot){$('panelBody').textContent='Chưa có chỗ đỗ trống cạnh NPC, thử đứng gần cửa trung tâm hơn.';return false;}
 if(!profile.owned.includes(BUS_INDEX))profile.owned.push(BUS_INDEX);
 equip(BUS_INDEX);car.position.set(spot.x,groundHeight(spot.x,spot.z),spot.z);car.rotation.set(0,0,0);alignVehicle(car);car.visible=true;speed=0;saveGame();return true;
}
function openBusCareers(){if(!serviceNear('jobs'))return guideService('jobs');if(profile.life.career)return openCareers();openPanel('Điều phối xe buýt · '+profile.life.completed.bus+' ca hoàn thành','Nhận xe buýt công việc miễn phí khi ký hợp đồng. Đến từng điểm GPS, dừng hẳn để đón/trả khách rồi về bến nhận lương. Đây là tuyến arcade trong thành phố.',[...BUS_ROUTES.map(r=>[r.label+' · '+careerPayFor('bus',r.salary)+' ₫',()=>{if(!serviceNear('jobs')||profile.life.career||!prepareBusAtJobs()||!startCareer(profile.life,'bus',r.id))return;syncBusPassengers();npcMessage('jobs','Tuyến '+r.label+' · '+careerPayFor('bus',r.salary)+' ₫. '+r.stages[0].label+'.');switchJob('career');saveGame();resume();announce('Xe buýt đã đỗ cạnh trung tâm · '+r.stages[0].label);}]),['Quay lại nghề nghiệp',openCareers]]);}
function careerPayFor(id,base){return careerPay(profile.life,id,base);}
function careerRankLabel(id){const r=rankInfo(profile.life,id);return r.name+' · '+r.xp+' XP';}
const careerJobIds=()=>JOBS.map(j=>j.id);
const moneyCareer=n=>Number(n).toLocaleString('vi-VN')+' ₫';
function openCareerLedger(){
 if(!serviceNear('jobs'))return guideService('jobs');
 const s=careerSummary(profile.life,careerJobIds()),a=careerContract(profile.life),g=careerTarget(profile.life);
 const overview='Tổng '+s.completed+' ca · '+s.professions+'/'+JOBS.length+' nghề đã trải nghiệm. Thu nhập ghi nhận từ V21.0: '+moneyCareer(s.earned)+' ('+s.tracked+' ca); '+s.cancelled+' ca hủy. '+(s.legacy?s.legacy+' ca trước V21.0 giữ XP nhưng không có số liệu lương chi tiết. ':'')+(a?'Đang làm '+a.label+' · Chặng '+(a.stage+1)+'/'+a.total+' · Lương '+moneyCareer(a.pay)+'. '+g.label:'Chưa nhận ca.');
 openPanel('Sổ nghề nghiệp',overview,[...(a?[['Tiếp tục ca đang làm',()=>{if(serviceNear('jobs')&&profile.life.career){switchJob('career');resume();}}]]:[]),['Thu nhập từng nghề',openCareerEarnings],['24 phiếu lương & ca hủy gần nhất',openCareerReceipts],['Hồ sơ cấp bậc',openCareerProgress],['Nhận ca / quản lý ca',openCareers],['Rời NPC',resume]]);
}
function openCareerEarnings(){
 if(!serviceNear('jobs'))return guideService('jobs');
 openPanel('Thu nhập theo nghề','Số liệu thực nhận từ V21.0. Không suy đoán thu nhập cũ.',[...JOBS.map(j=>{const s=profile.life.careerLedger.byJob[j.id];return [j.label+' · '+moneyCareer(s.earned)+' · '+s.shifts+' ca',()=>openCareerRank(j.id)];}),['Về sổ nghề nghiệp',openCareerLedger]]);
}
function openCareerReceipts(page=0){
 if(!serviceNear('jobs'))return guideService('jobs');
 const rows=profile.life.careerLedger.recent.slice().reverse(),size=6,last=Math.max(0,Math.ceil(rows.length/size)-1);page=Math.max(0,Math.min(last,Number.isInteger(page)?page:0));
 const body=rows.slice(page*size,(page+1)*size).map(r=>r.detail+' · '+(r.kind==='paid'?moneyCareer(r.pay)+(r.promoted?' · Thăng chức':''):'Đã hủy · 0 ₫')).join('\n')||'Chưa có phiếu từ V21.0.';
 openPanel('Phiếu lương · '+(page+1)+'/'+(last+1),body,[...(page>0?[['Trang trước',()=>openCareerReceipts(page-1)]]:[]),...(page<last?[['Trang sau',()=>openCareerReceipts(page+1)]]:[]),['Về sổ nghề nghiệp',openCareerLedger]]);
}
function confirmCareerCancel(){
 if(!serviceNear('jobs')||!profile.life.career)return openCareers();
 const active=profile.life.career,rev=panelRevision+1;
 openPanel('Hủy ca?','Ca này không nhận lương hoặc XP. Các ca trước vẫn được giữ.',[['Xác nhận hủy',()=>{if(running||panelRevision!==rev||!serviceNear('jobs')||profile.life.career!==active)return;if(cancelCareer(profile.life)){syncTruckCargo();syncBusPassengers();npcMessage('jobs','Đã hủy ca đang làm. Không phát sinh tiền lương.');if(job==='career')switchJob('free');saveGame();}openCareers();}],['Giữ ca',openCareers]]);
}
function openCareerProgress(){
 if(!serviceNear('jobs'))return guideService('jobs');
 openPanel('Hồ sơ nghề nghiệp','100 XP mỗi ca hoàn tất. Các nghề có cấp bậc riêng; thăng cấp tự động và mức lương mới áp dụng từ ca tiếp theo.',[...JOBS.map(j=>[j.label+' · '+careerRankLabel(j.id),()=>openCareerRank(j.id)]),['Quay lại nghề nghiệp',openCareers],['Rời NPC',resume]]);
}
function openCareerRank(id){
 if(!serviceNear('jobs'))return guideService('jobs');
 const j=JOBS.find(job=>job.id===id);if(!j)return openCareerProgress();
 const r=rankInfo(profile.life,id);
 openPanel(j.label,r.name+' · '+r.xp+' XP · '+r.shifts+' ca. Hệ số lương '+r.percent+'%. '+(r.next?'Còn '+r.remaining+' ca để lên '+r.next+' ('+r.nextXP+' XP).':'Đã đạt bậc cao nhất.')+' Bậc: Tập sự (100%) → Chính thức (110%) → Lành nghề (125%) → Chuyên gia (140%) → Bậc thầy (160%).',[['Tất cả nghề',openCareerProgress],['Sổ nghề nghiệp',openCareerLedger],['Nhận ca tại trung tâm',openCareers],['Rời NPC',resume]]);
}
function openCareers(){if(!serviceNear('jobs'))return guideService('jobs');const g=careerTarget(profile.life),taxi=taxiStatus(profile.life.career),delivery=deliveryStatus(profile.life.career),truck=truckStatus(profile.life.career),bus=busStatus(profile.life.career);const options=g?[[`Tiếp tục · ${g.job} (${g.stage+1}/${g.total})`,()=>{switchJob('career');resume();}],...(truck?[['Nhận lại xe tải tại trung tâm',()=>{if(prepareTruckAtJobs()) {switchJob('career');resume();}}]]:[]),...(bus?[['Nhận lại xe buýt tại trung tâm',()=>{if(prepareBusAtJobs()) {switchJob('career');resume();}}]]:[]),['Hủy ca đang làm (không nhận lương)',confirmCareerCancel]]:JOBS.map(j=>j.id==='mechanic'?['Thợ sửa xe · 3 phiếu sửa',openMechanicOrders]:j.id==='taxi'?['Tài xế taxi · '+TAXI_ROUTES.length+' tuyến · '+profile.life.completed.taxi+' ca',openTaxiCareers]:j.id==='delivery'?['Nhân viên giao hàng · '+DELIVERY_ORDERS.length+' tuyến · '+profile.life.completed.delivery+' đơn',openDeliveryCareers]:j.id==='truck'?['Tài xế xe tải · '+TRUCK_ROUTES.length+' tuyến · '+profile.life.completed.truck+' chuyến',openTruckCareers]:j.id==='bus'?['Tài xế xe buýt · '+BUS_ROUTES.length+' tuyến · '+profile.life.completed.bus+' ca',openBusCareers]:[j.label+' · '+careerPayFor(j.id,j.salary)+' ₫/ca · '+profile.life.completed[j.id]+' ca',()=>{if(serviceNear('jobs')&&startCareer(profile.life,j.id)){npcMessage('jobs','Đã nhận ca '+j.label+' · '+careerPayFor(j.id,j.salary)+' ₫/ca. '+j.stages[0].label+'.');switchJob('career');saveGame();resume();announce('Theo GPS, đến điểm làm việc rồi bấm Tương tác.');}}]);openPanel(SERVICE_NPCS.jobs[0],g?g.job+' · '+careerRankLabel(profile.life.career.id)+' · '+g.label+' · Chặng '+(g.stage+1)+'/'+g.total+' · Lương ca '+moneyCareer(careerContract(profile.life).pay)+(taxi?' · '+taxi.phase+' · '+careerPayFor('taxi',taxi.route.salary)+' ₫':delivery?' · '+delivery.phase+' · '+careerPayFor('delivery',delivery.order.salary)+' ₫':truck?' · '+truck.phase+' · '+careerPayFor('truck',truck.route.salary)+' ₫':bus?' · '+bus.phase+' · '+careerPayFor('bus',bus.route.salary)+' ₫':''):'Chọn nghề, hoàn thành đủ các chặng và nhận tiền lương trong game. Taxi cần ô tô; giao hàng yêu cầu xuống xe khi bàn giao; xe tải và xe buýt yêu cầu đúng loại xe, dừng hẳn.',[...options,['Hồ sơ nghề nghiệp · XP & cấp bậc',openCareerProgress],['Sổ nghề nghiệp · Phiếu lương',openCareerLedger],['GPS · Trung tâm việc làm',()=>setDestination('jobs')],['Về CityOS',openMuiOS]]);}
function atHomeDoor(id){const p=placeById(id);return Boolean(p&&!indoors&&!driving&&!transition&&!seated&&Math.hypot(avatar.position.x-p.x,avatar.position.z-p.z)<=3.2);}
function enterHome(id){if(!atHomeDoor(id)||!hasHome(profile.life.housing,id)||homeLocked(profile.life.housing,id))return openHousing(id);const h=homeById(id),l=homeLayout(id);previousHeading=cameraYaw;homePreviousView=detached(viewMode)?returnMode:viewMode;activeHome=id;indoors=true;if(!homeRooms[id])homeRooms[id]=buildHome(T,scene,part,bakeStatic,id);applyHomeStyle(homeRooms[id],profile.life.housing.styles?.[id]);homeRooms[id].visible=true;homeDoorTime=1.15;homeRooms[id].userData.door.rotation.y=-1.35;holdingLantern=false;cityProp.visible=false;seated=false;cityActivity='idle';jumpVelocity=0;avatar.position.set(h.center+l.spawn[0],0,l.spawn[1]);avatar.rotation.y=0;cameraYaw=0;setView('near');setSky();camera.position.copy(avatar.position).add(new T.Vector3(0,2.5,2));resume();announce('Đến giường để nghỉ, bàn để trang trí hoặc cửa để ra phố.');}
function openHomeDecor(){const id=activeHome;if(!id||!hasHome(profile.life.housing,id)||shopAction()!=='homeDecor')return;const rev=panelRevision+1;openPanel('Nội thất · '+homeById(id).label,'Chọn màu tường, thảm và điểm nhấn. Miễn phí, lưu riêng từng chỗ ở.',[...HOME_STYLES.map((style,index)=>[style.label+(profile.life.housing.styles?.[id]===index?' · Đang dùng':''),()=>{if(running||panelRevision!==rev||activeHome!==id||shopAction()!=='homeDecor'||!setHomeStyle(profile,id,index))return;applyHomeStyle(homeRooms[id],index);saveGame();openHomeDecor();}]),['Quay lại',resume]]);}
function exitHome(){if(!activeHome)return;const id=activeHome,p=placeById(id);homeRooms[id].userData.door.rotation.y=0;homeRooms[id].visible=false;activeHome=null;indoors=false;avatar.position.set(p.x,0,p.z);cameraYaw=previousHeading;avatar.rotation.y=cameraYaw;viewSnap=true;jumpVelocity=0;clearInput();if(homePreviousView){setView(homePreviousView);homePreviousView=null;}setSky();profile.settings.worldMinutes=liveWorld.minutes;saveGame();announce('Đã ra khỏi '+p.label);}
function openRest(){const id=activeHome;if(!id)return;const rev=panelRevision+1;openPanel('Nghỉ ngơi','Nghỉ 8 giờ trong game, phục hồi sức khỏe và năng lượng. Thời gian thuê cũng trôi qua.',[['Nghỉ 8 giờ',()=>{if(panelRevision!==rev||running)return;if(activeHome!==id||shopAction()!=='homeRest')return resume();const r=restAtHome(profile,id,liveWorld.minutes,health);if(!r.ok){resume();return announce('Hợp đồng đã hết hạn. Hãy ra ngoài và thuê lại.');}health=r.health;advanceEstateTime(profile.life.housing,480);restockMarket(profile.life.retail.market,480);restoreDaily(profile.life.daily);liveWorld.minutes=r.minutes;profile.settings.worldMinutes=r.minutes;setSky();saveGame();resume();announce('Đã nghỉ ngơi · Sức khỏe và năng lượng 100%');}],['Không nghỉ',resume]]);}
function placeStoredCar(){const g=profile.life.housing.garage;if(!g)return;const h=homeById(g.home),l=garageLayout(g.home);car.position.set(h.center+l.x,0,l.z);car.rotation.set(0,0,0);car.visible=activeHome===g.home;}
function restoreHomeParking(){const h=profile.life.housing,g=h.garage;if(!g)return;const p=placeById(g.home);if(g.car!==profile.car||!profile.owned.includes(g.car)||!p||Math.hypot(g.x-p.x,g.z-p.z)>9||!allowed(g.x,g.z,1)){h.garage=null;saveGame();return;}placeStoredCar();}
function openApartmentLift(id){const info=APARTMENT_INFO[id];if(!info||!atHomeDoor(id)||!hasHome(profile.life.housing,id)||homeLocked(profile.life.housing,id))return openHousing(id);const rev=panelRevision+1;openPanel('Thang máy · '+homeById(id).label,'Chọn tầng căn hộ '+info.number+'. Các tầng khác không có quyền truy cập.',[...Array.from({length:info.floors},(_,i)=>['Tầng '+(i+1)+(i+1===info.unit?' · Căn hộ của bạn':''),()=>{if(running||panelRevision!==rev||!atHomeDoor(id))return;if(apartmentAccess(id,i+1,hasHome(profile.life.housing,id),homeLocked(profile.life.housing,id)))enterHome(id);else openHousing(id,'Tầng này không thuộc căn hộ của bạn.');}]),['Quay lại lễ tân',()=>openHousing(id)]]);}
function openHousing(id=null,message=''){const h=homeById(id);if(!h)return guideService('realestate');const state=profile.life.housing,owned=hasHome(state,id),locked=homeLocked(state,id),local=atHomeDoor(id)&&!taxiRide&&!detached(viewMode),rev=panelRevision+1;const valid=()=>!running&&panelRevision===rev&&atHomeDoor(id)&&!taxiRide&&!detached(viewMode)&&hasHome(state,id);const opts=[];if(isLet(state,id))return openPanel(h.label,'Nhà đang cho NPC thuê · còn '+Math.ceil(state.estate.leases[id].remaining/60)+' giờ game. Không thể vào hoặc dùng gara trước khi hết hạn.',[['GPS · Văn phòng nhà đất',()=>setDestination('realestate')],['Quay lại',resume]]);if(owned&&local){if(!locked)opts.push([APARTMENT_INFO[id]?'Thang máy · chọn tầng':'Vào nhà / phòng',()=>{if(valid()){if(APARTMENT_INFO[id])openApartmentLift(id);else enterHome(id);}}]);opts.push([locked?'Mở khóa bằng chìa khóa':'Khóa cửa nhà',()=>{if(!valid())return;setHomeLock(state,id,!locked);showHeld185('homeKey','key',2.2);saveGame();openHousing(id,locked?'Đã mở khóa.':'Đã khóa cửa.');}]);if(garageLayout(id)&&!locked){if(state.garage?.home===id)opts.push([id==='skyapt'?'Lấy xe từ khu đỗ riêng':'Lấy xe từ gara riêng',()=>{if(!valid())return;const g=releaseHomeCar(profile,id,placeById(id),(x,z,r)=>allowed(x,z,r)&&!traffic.some(t=>t.active&&Math.hypot(x-t.group.position.x,z-t.group.position.z)<3));if(!g)return openHousing(id,'Lối ra đang bị chắn. Thử lại khi đường trống.');car.position.set(g.x,groundHeight(g.x,g.z),g.z);car.rotation.set(0,g.yaw,0);car.visible=true;showHeld185('carKey','key',2.2);saveGame();openHousing(id,'Đã lấy xe ra vị trí đỗ trước nhà.');}]);else if(!state.garage)opts.push([id==='skyapt'?'Gửi xe vào khu đỗ riêng':'Gửi xe vào gara riêng',()=>{if(!valid())return;const ok=storeHomeCar(profile,id,{x:car.position.x,z:car.position.z,yaw:car.rotation.y},placeById(id),allowed);if(!ok)return openHousing(id,'Đỗ xe tại vị trí trống trong bán kính 9 m quanh cửa trước.');placeStoredCar();saveGame();openHousing(id,'Đã gửi xe, có thể vào nhà để xem.');}]);}}
opts.push(['GPS · '+h.label,()=>setDestination(id)],['GPS · Văn phòng nhà đất',()=>setDestination('realestate')],['Quay lại',resume]);openPanel(APARTMENT_INFO[id]?SERVICE_NPCS[id][0]+' · '+h.label:h.label,(APARTMENT_INFO[id]?'Căn hộ '+APARTMENT_INFO[id].number+' · '+APARTMENT_INFO[id].floors+' tầng. ':'')+(owned?'Chìa khóa: có · Cửa '+(locked?'đã khóa':'đã mở khóa')+'.':'Chưa sở hữu. Gặp NPC môi giới tại văn phòng nhà đất.')+(garageLayout(id)?' · Gara riêng: '+(state.garage?.home===id?models[state.garage.car].name:state.garage?'Xe đang ở nhà khác':'trống'):'')+' · '+message,opts);}
function estateMoney(n){return n.toLocaleString('vi-VN')+' ₫';}
function estateNear(){return serviceNear('realestate')&&!activeHome&&!taxiRide&&!activeRace&&!transition;}
function openRealEstate(message='',escort=null){
 if(!estateNear())return guideService('realestate');const state=profile.life.housing;
 openPanel(SERVICE_NPCS.realestate[0],'Ví '+estateMoney(profile.cash)+' · Tiền thuê chờ nhận '+estateMoney(state.estate.pending)+' · Chỉ tiền ảo trong game. '+message,[
 ...HOMES.map(h=>[h.label+' · '+(isLet(state,h.id)?'Đang cho thuê':hasHome(state,h.id)?'Đang sở hữu / sử dụng':estateMoney(h.price)),()=>openHomeOffer(h.id)]),
 ['Danh mục tài sản & hợp đồng',openEstatePortfolio],['Nhận tiền thuê',confirmRentCollection],['Lịch sử nhà đất',()=>openEstateHistory(0)],
 ...(escort?[['Đưa đón miễn phí · '+placeById(escort).label,()=>startTaxi(escort,true)]]:[]),['Rời NPC',resume]]);
}
function openHomeOffer(id){
 if(!estateNear())return resume();const h=homeById(id);if(!h)return openRealEstate();
 const state=profile.life.housing,owned=hasHome(state,id),leased=isLet(state,id),rev=panelRevision+1,q=letQuote(state,id);
 openPanel(h.label,(h.width*h.depth)+' m² · '+(id==='rental'?'Thuê 3 ngày game':'Sở hữu lâu dài')+' · '+(leased?'Đang cho thuê · còn '+Math.ceil(state.estate.leases[id].remaining/60)+' giờ':owned?'Đang sử dụng':estateMoney(h.price))+' · Có nội thất và chỗ nghỉ.',[
 ...(!owned?[[id==='rental'?'Xác nhận thuê · '+estateMoney(h.price):'Xác nhận mua · '+estateMoney(h.price),()=>{if(running||rev!==panelRevision||!estateNear())return;const r=buyHome(profile,id);if(r.ok)saveGame();openRealEstate(r.message,r.ok?id:null);}]]:[]),
 ...(owned&&id!=='rental'&&!leased?[['Bán lại · '+estateMoney(Math.floor(h.price*7/10)),()=>openHomeSale(id)],...(q.ok?[['Cho NPC thuê 3 ngày · '+estateMoney(q.amount),()=>confirmHomeLet(id,q.amount)]]:[])]:[]),
 ...(owned&&id!=='rental'&&!leased&&!q.ok?[['Điều kiện cho thuê',()=>openRealEstate(q.message)]]:[]),
 ['GPS · Xem địa chỉ',()=>setDestination(id)],['Về NPC môi giới',()=>openRealEstate()]]);
}
function openHomeSale(id){
 if(!estateNear())return resume();const h=homeById(id),state=profile.life.housing;
 if(!h||id==='rental'||!hasHome(state,id)||isLet(state,id))return openRealEstate('Nhà không đủ điều kiện bán.');
 if(state.garage?.home===id)return openRealEstate('Hãy lấy xe khỏi gara trước khi bán.');
 const rev=panelRevision+1;
 openPanel('Xác nhận bán · '+h.label,'Bán lại nhận '+estateMoney(Math.floor(h.price*7/10))+' tiền game. Quyền sở hữu và chìa khóa sẽ mất.',[['Xác nhận bán',()=>{if(running||rev!==panelRevision||!estateNear())return;const r=sellHome(profile,id);if(r.ok)saveGame();openRealEstate(r.message);}],['Giữ nhà',()=>openHomeOffer(id)]]);
}
function confirmHomeLet(id,amount){
 if(!estateNear())return resume();const q=letQuote(profile.life.housing,id);if(!q.ok||q.amount!==amount)return openRealEstate(q.message||'Báo giá thay đổi.');
 const rev=panelRevision+1;openPanel('Hợp đồng cho thuê · '+homeById(id).label,'3 ngày game · Tiền thuê '+estateMoney(amount)+' nhận khi hết hạn. Không vào nhà, dùng gara, bán hoặc hủy hợp đồng trước hạn; không tính thời gian khi đóng game.',[['Ký hợp đồng',()=>{if(running||panelRevision!==rev||!estateNear())return;const r=startLet(profile.life.housing,id,amount);if(r.ok)saveGame();openRealEstate(r.message);}],['Hủy',()=>openHomeOffer(id)]]);
}
function openEstatePortfolio(){
 if(!estateNear())return resume();const h=profile.life.housing,owned=HOMES.filter(x=>hasHome(h,x.id)),total=owned.filter(x=>x.id!=='rental').reduce((s,x)=>s+x.price,0);
 openPanel('Danh mục nhà đất','Giá gốc tài sản '+estateMoney(total)+' · Thu nhập đã ghi nhận '+estateMoney(h.estate.earned)+' · Chờ nhận '+estateMoney(h.estate.pending),[...owned.map(x=>[x.label+' · '+(isLet(h,x.id)?'Còn '+Math.ceil(h.estate.leases[x.id].remaining/60)+' giờ thuê':'Có quyền sử dụng'),()=>openHomeOffer(x.id)]),['Nhận tiền thuê',confirmRentCollection],['Về NPC môi giới',()=>openRealEstate()]]);
}
function confirmRentCollection(){
 if(!estateNear())return resume();const n=profile.life.housing.estate.pending,rev=panelRevision+1;if(!n)return openRealEstate('Chưa có tiền thuê chờ nhận.');
 openPanel('Nhận tiền thuê',estateMoney(n)+' sẽ được chuyển vào ví.',[['Xác nhận nhận tiền',()=>{if(running||panelRevision!==rev||!estateNear())return;if(profile.life.housing.estate.pending!==n)return openRealEstate('Số tiền thay đổi, hãy kiểm tra lại.');const r=collectRent(profile);if(r.ok)saveGame();openRealEstate(r.message);}],['Hủy',()=>openRealEstate()]]);
}
function openEstateHistory(page=0){
 if(!estateNear())return resume();const list=profile.life.housing.estate.history.slice().reverse(),last=Math.max(0,Math.ceil(list.length/5)-1);page=Math.min(last,Math.max(0,page));const names={buy:'Mua',sell:'Bán',rent:'Thuê phòng',let:'Ký cho thuê',earned:'Hoàn tất thuê',collect:'Nhận tiền thuê'};
 openPanel('Lịch sử nhà đất · '+(page+1)+'/'+(last+1),list.slice(page*5,page*5+5).map(t=>names[t.type]+(t.type==='collect'?'':' · '+homeById(t.id).label)+' · '+estateMoney(t.amount)).join(' | ')||'Chưa có giao dịch mới.',[...(page>0?[['Trang trước',()=>openEstateHistory(page-1)]]:[]),...(page<last?[['Trang sau',()=>openEstateHistory(page+1)]]:[]),['Về NPC môi giới',()=>openRealEstate()]]);
}
function openWorkshop(){if(activeWorkshop)return openWorkshopService();openPanel(WORKSHOP.label,'Bảo dưỡng phương tiện mô phỏng. Đến địa điểm để vào xưởng; nhận phiếu nghề thợ sửa xe tại NPC Trung tâm việc làm. Xe cá nhân cần đỗ gần cửa gara để sử dụng dịch vụ.',[...(atHomeDoor('workshop')?[['Vào gara',enterWorkshop]]:[['GPS · Gara Đông Thành',()=>setDestination('workshop')]]),['Trung tâm nghề nghiệp',openCareers],['Quay lại',resume]]);}
function enterWorkshop(){if(!atHomeDoor('workshop'))return openWorkshop();previousHeading=cameraYaw;workshopPreviousView=detached(viewMode)?returnMode:viewMode;if(!workshopRoom){workshopRoom=buildWorkshop(T,scene,part,bakeStatic);const npc=new T.Group();npc.name='NPC_ThoBaoDuong';npc.position.set(1.45,0,2.3);npc.rotation.y=-Math.PI/2;workshopRoom.add(npc);buildCharacter(T,npc,{color:0x49647b,pants:0x263340});}activeWorkshop=true;motorVisuals.workshop=createMotorVisual(T,workshopRoom,part,'workshop');motorVisuals.workshop.update(profile.life.motorBusiness.stores.workshop,0);waypoint=null;indoors=true;workshopRoom.visible=true;holdingLantern=false;cityProp.visible=false;seated=false;cityActivity='idle';jumpVelocity=0;avatar.position.set(WORKSHOP.center+WORKSHOP.spawn[0],0,WORKSHOP.spawn[1]);avatar.rotation.y=0;cameraYaw=0;setView('near');setSky();camera.position.copy(avatar.position).add(new T.Vector3(0,2.5,2));resume();announce('Đến các ô công việc hoặc NPC thợ bảo dưỡng tại quầy.');}
function exitWorkshop(){if(!activeWorkshop)return;const p=placeById('workshop');workshopRoom.visible=false;motorVisuals.workshop?.dispose();delete motorVisuals.workshop;activeWorkshop=false;indoors=false;avatar.position.set(p.x,0,p.z);cameraYaw=previousHeading;avatar.rotation.y=cameraYaw;viewSnap=true;jumpVelocity=0;clearInput();if(workshopPreviousView){setView(workshopPreviousView);workshopPreviousView=null;}setSky();saveGame();announce('Đã ra khỏi gara.');}
function workshopCanService(){const p=placeById('workshop');return activeWorkshop&&shopAction()==='workshopService'&&!driving&&Math.hypot(car.position.x-p.x,car.position.z-p.z)<=12;}
function openWorkshopService(message=''){if(!activeWorkshop||shopAction()!=='workshopService')return resume();const index=profile.car,q=repairQuote(profile,index),here=workshopCanService(),rev=panelRevision+1;openPanel('NPC thợ bảo dưỡng · Dịch vụ bảo dưỡng',models[index].name+' · Tình trạng '+(q?.condition??100)+'% · Ví '+profile.cash+' ₫. '+(!here?'Đỗ xe trong bán kính 12 m quanh cửa gara. ':q?.cost?'Chi phí phục hồi '+q.cost+' ₫. ':'Xe đang ở tình trạng tốt. ')+message,[...(here&&q?.cost?[[`Phục hồi xe · ${q.cost} ₫`,()=>{if(panelRevision!==rev||running||profile.car!==index||!workshopCanService())return;const r=repairVehicle(profile,index);if(r.ok)saveGame();openWorkshopService(r.message);}]]:[]),['Quản lý xưởng · Anh Trung',()=>motorUI('workshop').menu()],['GPS · Trung tâm việc làm',()=>setDestination('jobs')],['Quay lại gara',resume]]);}
function customCanService(){const p=placeById('customshop');return activeMotorRoom==='customshop'&&motorNear()&&Math.hypot(car.position.x-p.x,car.position.z-p.z)<=12;}
function openCustomWorkshop(message=''){if(!customCanService())return openPanel('Anh Đức · Xưởng độ','Đỗ xe trong bán kính 12 m trước xưởng, vào quầy và nói chuyện với thợ độ.',[['Quay lại xưởng',resume]]);const index=profile.car,rev=panelRevision+1,style=customStyle(profile,index);openPanel('Anh Đức · Xưởng độ ngoại hình',models[index].name+' · Ví '+profile.cash+' ₫ · '+(style?CUSTOM_PACKAGES.find(p=>p.id===style.id).label:'Sơn gốc')+'. Chỉ thay đổi ngoại hình trong game. '+message,[...CUSTOM_PACKAGES.map(p=>[p.label+' · '+p.cost+' ₫'+(style?.id===p.id?' · Đang dùng':''),()=>{if(running||panelRevision!==rev||profile.car!==index||!customCanService())return;const r=buyCustomStyle(profile,index,p.id);if(r.ok){profile.vehicle.paint=p.paint;applyVehiclePaint();saveGame();}openCustomWorkshop(r.message);}]),['Phụ kiện 3D',()=>openAccessories()],['Sơn cơ bản',openBasicPaint],['Rời quầy',resume]]);}
function openBusiness(id=null,message=''){
 const b=businessById(id);if(!b)return openPanel('Kinh doanh Thành Tuyên','Hai cơ sở kinh doanh mô phỏng · tiền ảo trong game. Đến tận điểm giao dịch để mua, nhập hàng và phục vụ khách. Không có thu nhập tự động.',[...BUSINESSES.map(x=>[x.label+' · '+(businessStats(profile,x.id)?'Đã sở hữu':x.price+' ₫'),()=>openBusiness(x.id)]),['Về CityOS',openMuiOS]]);
 const stats=businessStats(profile,id),here=serviceNear(id),rev=panelRevision+1;
 const action=(label,fn)=>[label,()=>{if(running||panelRevision!==rev||!serviceNear(id))return;const r=fn();const saved=r.ok?saveGame():true;openBusiness(id,r.message+(saved?'':' · Chưa lưu được, hãy sao lưu tiến trình.'));}];
 const opts=[];if(here){if(!stats&&id==='cafe'){opts.push(['Vào quán · Hệ thống mới',()=>openRetail(id)]);}else if(!stats){opts.push(['Xem hợp đồng · '+b.price+' ₫',()=>openBusinessBuy(id)]);}else{
  opts.push(action('Nhập 5 đơn vị · '+5*b.unitCost+' ₫',()=>restockBusiness(profile,id,5)),action('Nhập 10 đơn vị · '+10*b.unitCost+' ₫',()=>restockBusiness(profile,id,10)));
  if(stats.shift){const q=stats.shift.quantities[stats.shift.index];opts.push(action('Phục vụ khách '+(stats.shift.index+1)+'/3 · '+q+' đơn vị',()=>serveBusinessOrder(profile,id)),action('Đóng ca đang làm',()=>cancelBusinessShift(profile,id)));}
  else opts.push(action('Mở ca bán hàng · 3 lượt khách',()=>startBusinessShift(profile,id,liveWorld.minutes,liveWorld.weather)));
  if(stats.till>0)opts.push(action('Chuyển quỹ về ví · '+stats.till+' ₫',()=>withdrawBusiness(profile,id)));
 }}else opts.push(['GPS · '+b.label,()=>setDestination(id)]);
 if(stats)opts.push(['Sổ thu chi',()=>openBusinessLedger(id)]);opts.push(['Danh sách cơ sở',()=>openBusiness()],['Quay lại phố',resume]);
 const body=stats?`Ví ${profile.cash} ₫ · Tồn kho ${stats.stock}/60 (${b.item}) · Quỹ ${stats.till} ₫\nDoanh thu ${stats.gross} ₫ · Lãi hoạt động ${stats.profit} ₫ · ${stats.shifts} ca hoàn tất.\n${stats.shift?'Ca đang mở: '+(stats.shift.index+1)+'/3 lượt khách.':'Chưa mở ca.'}`:`Giá sở hữu ${b.price} ₫ · Ví ${profile.cash} ₫. Nhập hàng ${b.unitCost} ₫/đơn vị, bán ${b.unitSale} ₫/đơn vị, phí phục vụ ${b.fee} ₫/lượt khách.`;
 openPanel(b.label,body+'\n'+(here?'Bạn đang ở quầy.':'Đến địa điểm để giao dịch.')+' '+message,opts);$('choices').classList.add('phone-thread');
}
function openBusinessBuy(id){const b=businessById(id);if(!b||id==='cafe'||!serviceNear(id)||businessStats(profile,id))return openBusiness(id);const rev=panelRevision+1;openPanel('Xác nhận mua cơ sở',b.label+' · '+b.price+' ₫ tiền ảo. Quyền sở hữu lưu trên thiết bị; chưa có hàng trong kho.',[['Xác nhận mua · '+b.price+' ₫',()=>{if(running||panelRevision!==rev||!serviceNear(id))return;const r=buyBusiness(profile,id),saved=r.ok?saveGame():true;openBusiness(id,r.message+(saved?'':' · Chưa lưu được.'));}],['Hủy',()=>openBusiness(id)]]);}
function openBusinessLedger(id){const b=businessById(id),s=businessStats(profile,id);if(!b||!s)return openBusiness(id);const names={buy:'Mua cơ sở',stock:'Nhập hàng',sale:'Bán hàng (doanh thu gộp)',withdraw:'Chuyển về ví',shift:'Mở ca',cancel:'Đóng ca'};openPanel('Sổ thu chi · '+b.label,`Doanh thu: ${s.gross} ₫\nGiá vốn hàng đã bán: ${s.costSold} ₫\nPhí phục vụ: ${s.fees} ₫\nLãi hoạt động: ${s.profit} ₫\nVốn mua cơ sở: ${s.investment} ₫\nChi nhập hàng toàn bộ: ${s.stockSpend} ₫\nDòng tiền ròng (gồm vốn đầu tư): ${s.netCash} ₫\nĐã chuyển về ví: ${s.withdrawn} ₫\nQuỹ còn lại: ${s.till} ₫\n\nGiao dịch gần nhất:\n`+s.history.slice().reverse().map(t=>names[t.type]+(t.qty?' · '+t.qty+' đơn vị':'')+' · '+t.value+' ₫').join('\n'),[['Quay lại cơ sở',()=>openBusiness(id)],['Về CityOS',openMuiOS]]);$('choices').classList.add('phone-thread');}
function usedMarketNear(){return serviceNear(USED_MARKET.id)&&!activeRace&&!taxiRide&&!transition&&!spectralGaragePending;}
function usedMoney(n){return n.toLocaleString('vi-VN')+' ₫';}
function openUsedMarket(msg=''){
 if(!usedMarketNear())return guideService(USED_MARKET.id);
 openPanel(SERVICE_NPCS.usedmarket[0],USED_MARKET.label+' · Ví '+usedMoney(profile.cash)+' · Mua/bán bằng tiền game. Chỉ thu mua xe có giá gốc lớn hơn 0; đổi khỏi xe đang dùng trước khi bán. '+msg,[['Mua xe cũ',()=>openUsedListings('buy')],['Bán xe sở hữu',()=>openUsedListings('sell')],['Hợp đồng mua bán',()=>openUsedReceipts(0)],['Rời NPC',resume]]);
}
function openUsedListings(type){
 if(!usedMarketNear())return resume();const buy=type==='buy';
 const listings=usedListings(profile,models,type);
 const rejected=buy?[]:profile.owned.filter(i=>marketEligible(models[i],i)&&!listings.some(q=>q.index===i)).map(i=>models[i].name+': '+usedQuote(profile,models,i,'sell').message);
 openPanel(buy?'Kho xe cũ':'Định giá xe của bạn',(buy?'Xe cũ được giữ đúng tình trạng công bố.':'Không bán xe miễn phí, xe đang dùng, xe gửi gara hoặc khi còn ca nghề nghiệp/chuyến taxi.')+' · '+listings.length+' mẫu khả dụng. '+(rejected.length?rejected.join(' | '):''),[...listings.map(q=>[models[q.index].name+' · '+q.condition+'% · '+usedMoney(q.amount)+(q.affordable?'':' · Thiếu tiền'),()=>openUsedOffer(q.index,type)]),['Về chợ xe cũ',openUsedMarket]]);
}
function openUsedOffer(index,type){
 if(!usedMarketNear())return resume();const q=usedQuote(profile,models,index,type);if(!q.ok)return openUsedMarket(q.message);
 const revision=panelRevision+1,buy=type==='buy',model=models[index];
 openPanel(model.name,'Tình trạng '+q.condition+'% · Giá xe mới '+usedMoney(model.price)+' · '+(buy?'Giá mua cũ ':'Giá thu mua ')+usedMoney(q.amount)+' · Ví '+usedMoney(profile.cash)+'. '+(buy?'Xe vào gara cá nhân; giá chưa bao gồm sửa chữa.':'Khi bán, xe và gói độ/phụ kiện đã mua của mẫu này sẽ rời gara; kỷ lục đua vẫn giữ.'),[['Xem mô hình 360°',()=>{if(panelRevision===revision&&usedMarketNear())openShowroomView(index,()=>openUsedOffer(index,type),()=>panelRevision===revision&&!running&&usedMarketNear());}],...(q.affordable?[['Xem hợp đồng',()=>confirmUsedTrade(index,type,q)]]:[]),['Quay lại',()=>openUsedListings(type)]]);
}
function confirmUsedTrade(index,type,quote){
 if(!usedMarketNear())return resume();const q=usedQuote(profile,models,index,type);
 if(!q.ok||q.amount!==quote.amount||q.condition!==quote.condition)return openUsedMarket('Báo giá thay đổi, hãy xem lại.');
 const rev=panelRevision+1,buy=type==='buy',cash=profile.cash;
 openPanel('Hợp đồng '+(buy?'mua':'bán')+' xe cũ',models[index].name+' · '+q.condition+'% · '+usedMoney(q.amount)+' · Ví sau giao dịch '+usedMoney(cash+(buy?-q.amount:q.amount))+'. '+(buy?'Quyền sở hữu được thêm vào gara.':'Quyền sở hữu và gói độ xe này sẽ bị xóa.'),[['Ký xác nhận',()=>{if(running||panelRevision!==rev||!usedMarketNear())return;if(profile.cash!==cash)return openUsedMarket('Số dư thay đổi; hãy xác nhận lại.');const result=tradeUsedVehicle(profile,models,index,type,q);if(result.ok)saveGame();openUsedMarket(result.message);}],['Hủy hợp đồng',()=>openUsedOffer(index,type)]]);
}
function openUsedReceipts(page=0){
 if(!usedMarketNear())return resume();const list=profile.life.usedMarket.history.slice().reverse(),last=Math.max(0,Math.ceil(list.length/5)-1);page=Math.max(0,Math.min(last,page));
 openPanel('Hợp đồng xe cũ · '+(page+1)+'/'+(last+1),list.slice(page*5,page*5+5).map(t=>(t.type==='buy'?'Mua ':'Bán ')+(models[t.index]?.name||'Xe')+' · '+t.condition+'% · '+usedMoney(t.amount)).join(' | ')||'Chưa có hợp đồng.',[...(page>0?[['Trang trước',()=>openUsedReceipts(page-1)]]:[]),...(page<last?[['Trang sau',()=>openUsedReceipts(page+1)]]:[]),['Về chợ xe cũ',openUsedMarket]]);
}
function openDealerDirectory(){openPanel('Cửa hàng & dịch vụ','Chỉ dẫn đường. Phải vào cơ sở, đến quầy và nói chuyện với NPC mới mua hoặc độ xe.',[...DEALERS.map(d=>['GPS · '+d.label,()=>setDestination(d.id)]),['GPS · Chợ xe cũ Tân Thành',()=>setDestination(USED_MARKET.id)],['GPS · Xưởng độ Đông Thành',()=>setDestination('customshop')],['GPS · Gara bảo dưỡng',()=>setDestination('workshop')],['GPS · Gara cá nhân',()=>setDestination('residence')],['Về CityOS',openMuiOS]]);}
function dealerSession(id){return activeMotorRoom===id&&motorNear()&&!!dealerById(id);}
function openDealer(id=null,message='',escort=false){if(!dealerSession(id))return openDealerDirectory();const dealer=dealerById(id);openPanel(MOTOR_ROOMS[id].npc+' · '+dealer.label,'Ví '+profile.cash+' ₫ · Bạn đang trò chuyện với nhân viên. '+message,[...dealerModels(models,id).map(({model:m,index:i})=>[m.name+' · '+(profile.owned.includes(i)?'Đã sở hữu':m.price+' ₫')+' · '+Math.round(m.max*3.6)+' km/h',()=>openDealerVehicle(id,i)]),...(escort?[['Đưa đón miễn phí · Gara cá nhân',()=>startTaxi('residence',true)]]:[]),['Quản lý doanh nghiệp · '+motorStaffName(id,'manager'),()=>motorUI(id).menu()],['Rời quầy',resume]]);}
function openDealerVehicle(id,index){if(!dealerSession(id))return resume();const e=dealerModels(models,id).find(e=>e.index===index);if(!e)return openDealer(id);const m=e.model,owned=profile.owned.includes(index),rev=panelRevision+1;const opts=[];if(!owned)opts.push(['Xác nhận nhận xe · '+m.price+' ₫',async()=>{if(showroomView||running||panelRevision!==rev||!dealerSession(id)||profile.owned.includes(index))return;if(m.spectral){if(spectralGaragePending)return;if(profile.cash<m.price)return openDealer(id,'Ví không đủ tiền.');spectralGaragePending=true;try{if(!['http:','https:'].includes(globalThis.location?.protocol))throw Error('Cần kết nối Internet');const src=await loadSpectralSource();if(!src)throw Error('Không có mô hình');if(showroomView||running||panelRevision!==rev||!dealerSession(id)||profile.owned.includes(index)||profile.cash<m.price)return;profile.cash-=m.price;profile.owned.push(index);saveGame();openDealer(id,'Đã nhận Spectral GT RS. Mở CityOS → Gara để gọi xe bất cứ lúc nào.',true);}catch(e){if(panelRevision===rev)openDealer(id,'Không tải được mẫu online; không trừ tiền.');}finally{spectralGaragePending=false;}return;}const r=purchaseVehicle(profile,models,id,index);if(r.ok)saveGame();openDealer(id,r.message,r.ok);}]);opts.push(['Xem xe 3D · 360°',()=>{if(panelRevision===rev&&!running&&dealerSession(id))openShowroomView(index,()=>openDealerVehicle(id,index),()=>panelRevision===rev&&!running&&dealerSession(id));}],['Quay lại cửa hàng',()=>openDealer(id)]);openPanel(m.name,'Tốc độ arcade '+Math.round(m.max*3.6)+' km/h · '+(owned?'Đã sở hữu':'Giá '+m.price+' ₫')+'. Sau khi nhận xe, xe lưu trong garage cá nhân; mở CityOS → Gara để gọi xe ở mọi nơi, không cần quay lại NPC.',opts);}
function openBasicPaint(){if(!customCanService())return resume();const rev=panelRevision+1,index=profile.car;openPanel('Anh Đức · Sơn cơ bản','Chọn màu tại quầy xưởng độ.',[...VEHICLE_PAINTS.map((p,i)=>['Sơn xe · '+p.title,()=>{if(running||panelRevision!==rev||profile.car!==index||!customCanService())return;paintVehicle(i);openBasicPaint();}]),['Quay lại xưởng độ',openCustomWorkshop]]);}
function openAccessories(message=''){if(!customCanService())return resume();const index=profile.car,root=playerCar.loaded,rev=panelRevision+1,supported=supportsAccessories(root),style=accessoryStyle(profile,index),extras=extraAccessoryState(profile,index),unlocks=profile.life.workshop.extraUnlocks?.[index]||{};const valid=()=>!showroomView&&!running&&panelRevision===rev&&profile.car===index&&customCanService()&&playerCar.loaded===root&&supportsAccessories(root);const preview=kit=>{if(panelRevision===rev&&!running&&customCanService())openShowroomView(index,()=>openAccessories(),()=>panelRevision===rev&&!running&&customCanService(),kit);};const options=[];
 if(supported){for(const a of ACCESSORY_OPTIONS.filter(a=>a.id!=='stock'))options.push(['Xem trước · '+a.label,()=>preview({rear:a.id,extras})]);for(const a of EXTRA_ACCESSORIES)options.push(['Xem trước · '+a.label,()=>preview({rear:style,extras:{...extras,[a.id]:true}})]);
 for(const a of ACCESSORY_OPTIONS)options.push([a.label+' · '+a.cost+' ₫'+(a.id===style?' · Đang dùng':''),()=>{if(!valid())return;const r=buyAccessory(profile,index,a.id);if(r.ok){applyBikeAccessory(T,root,a.id);saveGame();}openAccessories(r.message);}]);
 for(const a of EXTRA_ACCESSORIES){const enabled=extras[a.id]===true,cost=enabled||unlocks[a.id]?0:a.cost;options.push([(enabled?'Tháo ':'Lắp ')+a.label+' · '+cost+' ₫',()=>{if(!valid())return;const r=buyAccessoryExtra(profile,index,a.id,!enabled);if(r.ok){applyBikeExtras(T,root,extraAccessoryState(profile,index));saveGame();}openAccessories(r.message);}]);}}
 options.push(['Quay lại xưởng độ',openCustomWorkshop]);openPanel('Phụ kiện 3D',models[index].name+' · Ví '+profile.cash+' ₫. '+(supported?'Baga/hộp sau, kính chắn gió và khung bảo vệ có thể phối cùng nhau. Mua một lần, tháo/lắp lại miễn phí. Chỉ đổi ngoại hình. ':'Mẫu xe này chưa có điểm gắn phụ kiện tương thích. ')+message,options);}
function openRetail(id=null){const s=retailById(id);if(!s)return openPanel('Mua sắm & Ẩm thực','Đến tận quầy để mua hàng bằng tiền trong game.',[...RETAIL.map(r=>[r.label,()=>openRetail(r.id)]),['Túi đồ',openInventory],['Lịch sử mua hàng',openReceipts],['Về CityOS',openMuiOS]]);openPanel(s.label,'Ví '+profile.cash+' ₫ · '+s.items.map(id=>productById(id).label+' '+retailOffer(profile,s.id,id).price+' ₫ · kho '+retailOffer(profile,s.id,id).stock).join(' · '),[...(atHomeDoor(id)?[['Vào cửa hàng',()=>enterRetail(id)],...(id==='cafe'&&serviceNear(id)&&businessStats(profile,id)?[['Sổ & ca cà phê cũ',()=>openBusiness(id)]]:[])]:[['GPS · '+s.label,()=>setDestination(id)]]),['Túi đồ',openInventory],['Danh sách cửa hàng',()=>openRetail()],['Quay lại',resume]]);}
function enterRetail(id){if(!atHomeDoor(id)||!retailById(id))return openRetail(id);const s=retailById(id),l=retailLayout(id);previousHeading=cameraYaw;retailPreviousView=detached(viewMode)?returnMode:viewMode;if(!retailRooms[id]){const room=retailRooms[id]=buildRetail(T,scene,part,bakeStatic,id);const npc=new T.Group();npc.name='RetailNPC_'+id;npc.position.set(0,0,-l.d/2+.35);npc.rotation.y=Math.PI;room.add(npc);buildCharacter(T,npc,{color:0x4e756e,pants:0x273440});if(id==='supermarket'){martVisual=createMartVisual(T,room,part);martInterior=createMartInterior(T,room,part,bakeStatic);}}if(FOOD_IDS.includes(id)&&!foodRooms[id]){const room=retailRooms[id];room.getObjectByName('RetailNPC_'+id)?.removeFromParent();foodRooms[id]={visual:createFoodVisual(T,room,part,id),interior:createFoodInterior(T,room,part,id)};}if(FOOD_IDS.includes(id))foodRooms[id].interior.update(profile.life.food[id].level);if(id==='supermarket')martInterior?.update(profile.life.supermarket.level);activeRetail=id;waypoint=null;retailCart=null;indoors=true;retailRooms[id].visible=true;holdingLantern=false;cityProp.visible=false;seated=false;cityActivity='idle';jumpVelocity=0;avatar.position.set(s.center+l.spawn[0],0,l.spawn[1]);avatar.rotation.y=0;cameraYaw=0;setView('near');setSky();camera.position.copy(avatar.position).add(new T.Vector3(0,2.5,2));resume();announce(id==='supermarket'?'Chị Hương bên phải phía sau · Anh Tuấn bên trái · Anh Dũng phía cửa · Chị Mai tại quầy.':FOOD_IDS.includes(id)?'Quản lý bên trái phía sau · Bếp ở giữa phía sau · Phục vụ ở giữa · Thu ngân bên phải phía sau · Giao hàng bên phải gần cửa.':'Đi tới NPC thu ngân để mua hàng hoặc cửa để ra phố.');}
function exitRetail(){if(!activeRetail)return;const id=activeRetail,p=placeById(id);retailRooms[id].visible=false;activeRetail=null;retailCart=null;indoors=false;avatar.position.set(p.x,0,p.z);cameraYaw=previousHeading;avatar.rotation.y=cameraYaw;viewSnap=true;jumpVelocity=0;clearInput();if(retailPreviousView){setView(retailPreviousView);retailPreviousView=null;}setSky();profile.settings.worldMinutes=liveWorld.minutes;saveGame();announce('Đã ra khỏi '+p.label);}
function openRetailCart(id,message=''){if(activeRetail!==id||!['retailBrowse','mart:register','food:register'].includes(shopAction()))return resume();const s=retailById(id);if(!retailCart)retailCart={};const cart=retailCart;const revision=panelRevision+1;const valid=()=>panelRevision===revision&&activeRetail===id&&retailCart===cart&&['retailBrowse','mart:register','food:register'].includes(shopAction())&&!running;const q=quoteDiscountedCart(profile,id,cart);const count=Object.values(cart).reduce((a,b)=>a+b,0);const opts=s.items.map(id2=>{const p=productById(id2),offer=retailOffer(profile,id,id2);return [p.label+' · '+offer.price+' ₫ · kho '+offer.stock+(offer.rate===100?'':offer.rate>100?' ↑':' ↓')+(cart[id2]?' (×'+cart[id2]+')':''),()=>{if(!valid())return;const limit=Math.min(10,retailOffer(profile,id,id2).stock);if((cart[id2]||0)>=limit)return openRetailCart(id,'Đã hết số lượng có thể mua.');cart[id2]=(cart[id2]||0)+1;openRetailCart(id);}];});if(count){opts.push(['Giỏ hàng · '+count+' món',()=>{if(valid())openRetailReview(id,cart);}],['Xóa giỏ hàng',()=>{if(!valid())return;retailCart={};openRetailCart(id);}]);}opts.push(['Túi đồ',openInventory],['Tiếp tục tham quan',resume]);openPanel((id==='mallmarket'?'Chị Linh · ':id==='mallfood'?'Anh Tuấn · ':'NPC thu ngân · ')+s.label,'Ví '+profile.cash+' ₫ · Giỏ '+(q?.total||0)+' ₫ · Ưu đãi '+retailDiscount(profile)+'%. Giá thay đổi theo tồn kho; nhập thêm hàng mỗi 120 phút game. Chọn món để thêm, chưa trừ tiền. '+message,opts);}
function openRetailReview(id,cart){const revision=panelRevision+1;const valid=()=>panelRevision===revision&&activeRetail===id&&retailCart===cart&&['retailBrowse','mart:register','food:register'].includes(shopAction())&&!running;const q=quoteDiscountedCart(profile,id,cart);if(!q)return openRetailCart(id);openPanel('Thanh toán',Object.entries(q.items).map(([k,n])=>productById(k).label+' ×'+n+' @ '+q.unitPrices[k]+' ₫').join(' · ')+' | Ưu đãi '+(q.discount||0)+' ₫ · Tổng '+q.total+' ₫ · Ví '+profile.cash+' ₫.',[['Thanh toán '+q.total+' ₫',()=>{if(!valid())return;const r=checkout(profile,id,cart);if(r.ok){retailCart=null;showHeld185('bag','exchange',5);saveGame();}openRetailCart(id,r.message);}],...Object.keys(q.items).map(k=>['Bớt 1 · '+productById(k).label,()=>{if(!valid())return;if(--cart[k]<=0)delete cart[k];openRetailReview(id,cart);}]),['Thêm hàng',()=>openRetailCart(id)],['Hủy giỏ',()=>{if(!valid())return;retailCart=null;openRetailCart(id);}]]);}
function openInventory(message=''){if(typeof message!=='string')message='';const inv=profile.life.retail.inventory;const opts=Object.entries(inv).map(([id,n])=>['Dùng / cầm · '+productById(id).label+' ×'+n,()=>openFood(id)]);const personal=[['phone','Điện thoại'],['carKey','Chìa khóa xe'],['homeKey','Chìa khóa nhà']].filter(([id])=>ownsHeldItem(profile,id)).map(([id,label])=>['Cầm · '+label,()=>{if(!heldAllowed185())return openInventory('Hãy đứng ngoài phương tiện và thoát camera tự do.');showHeld185(id);resume();}]);openPanel('Túi đồ & vật phẩm','Năng lượng game '+Math.round(profile.life.daily.energy)+'% · '+(Object.entries(inv).map(([id,n])=>productById(id).label+' ×'+n).join(' · ')||'Chưa có đồ ăn. Mua tại NPC thu ngân.')+(held185.id?' · Đang cầm: '+(productById(held185.id)?.label||{phone:'Điện thoại',carKey:'Chìa khóa xe',homeKey:'Chìa khóa nhà',bag:'Túi hàng',parcel:'Kiện hàng'}[held185.id]):'')+(message?'\n'+message:''),[...opts,...personal,...(held185.id?[['Cất vật phẩm',()=>{stopHeld185();resume();}]]:[]),['Sinh hoạt',openDaily],['Lịch sử mua hàng',openReceipts],['Mua sắm & ẩm thực',()=>openRetail()],['Quay lại game',resume]]);}
function openFood(id){const item=productById(id),n=profile.life.retail.inventory[id];if(!item||!n)return openInventory();if(!heldAllowed185())return openInventory('Dừng xe, xuống xe và trở về góc nhìn nhân vật trước khi dùng vật phẩm.');const rev=panelRevision+1;openPanel(item.label,'Còn '+n+' món · Hiệu ứng năng lượng trong game: +'+itemEnergy(id)+' điểm, tối đa 100. Không phát sinh thanh toán.',[['Cầm trên tay (không tiêu hao)',()=>{if(panelRevision!==rev||running||!heldAllowed185()||!ownsHeldItem(profile,id))return;showHeld185(id);resume();}],['Xác nhận dùng 1',()=>{if(panelRevision!==rev||running||!heldAllowed185())return;const result=useFood(profile,id);if(!result.ok)return openInventory(result.message);showHeld185(id,'use',2.4);saveGame();resume();announce(result.message);}],['Không dùng',openInventory]]);}
function openDaily(){const e=profile.life.daily.energy;openPanel('Sinh hoạt hằng ngày','Năng lượng nhân vật '+Math.round(e)+'% · Sức khỏe '+Math.round(health)+'%. Chạy nhanh tiêu hao năng lượng; đứng nghỉ hoặc ngồi ghế công viên giúp hồi phục miễn phí. Dùng vật phẩm từ túi đồ hoặc nghỉ tại nhà. Năng lượng thấp chỉ giảm tốc chạy nhanh, không khóa nhiệm vụ hay ảnh hưởng lái xe.',['Túi đồ','Nhà ở'].map((name,i)=>[name,i?()=>openHousing():openInventory]).concat([['GPS · Công viên',()=>setDestination('park')],['Về CityOS',openMuiOS],['Quay lại game',resume]]));}
function openReceipts(){const receipts=profile.life.retail.receipts;openPanel('Hóa đơn mua hàng',receipts.slice().reverse().map(t=>retailById(t.shop).label+' · '+Object.entries(t.items).map(([id,n])=>productById(id).label+' ×'+n).join(', ')+' · '+t.total+' ₫').join(' | ')||'Chưa có hóa đơn.',[['Túi đồ',openInventory],['Về CityOS',openMuiOS]]);}
function openTrafficInfo(){const c=trafficConditions(liveWorld.minutes,liveWorld.weather);openPanel('Giao thông Thành Tuyên',formatClock(liveWorld.minutes)+' · '+weatherLabel(liveWorld.weather)+' · '+c.label+' · '+traffic.filter(v=>v.active).length+'/'+traffic.length+' xe NPC đang hoạt động. Đèn đỏ/vàng/xanh đồng bộ với xe và đoàn diễu hành. Xe NPC giảm tốc khi mưa hoặc sương mù. Xe bổ sung giờ cao điểm chỉ xuất hiện ở xa người chơi.',[['Về CityOS',openMuiOS],['Quay lại game',resume]]);}
// Taxi is the explicit CityOS transport exception; all shops still require NPCs.
function taxiNear(){return taxiRide&&!indoors&&!driving&&!transition&&Math.hypot(avatar.position.x-taxiVehicle.group.position.x,avatar.position.z-taxiVehicle.group.position.z)<=4;}
function resetTaxi(){setBusVisual196(false);taxiRide=null;taxiVehicle.group.visible=false;taxiDriver.visible=false;taxiDoor.visible=false;clearInput();}
function taxiOrigin(){return activeMotorRoom?placeById(activeMotorRoom):{x:avatar.position.x,z:avatar.position.z};}
function makeTaxiPlan(id,free=false){const dest=placeById(id);if(!dest||driving||transition||seated||detached(viewMode)||indoors&&!(free&&activeMotorRoom))return null;
 // For an escort from an indoor showroom, test the road after leaving the interior.
 const was=indoors,room=activeMotorRoom;if(was){indoors=false;activeMotorRoom=null;}
 try{return planTaxi(taxiOriginFor(room),dest,placeById('taxi'),allowed,free);}finally{indoors=was;activeMotorRoom=room;}}
function taxiOriginFor(room){return room?placeById(room):taxiOrigin();}
function openTaxi(){if(taxiRide?.busFrom){const r=taxiRide;return openPanel('Xe buýt B01',r.destination.label+' · Vé '+r.fare+' ₫ · '+(r.phase==='ready'?'Đi đến điểm đón.':'Đang trên tuyến.'),[...(!taxiPassenger()?[['Hủy vé (miễn phí)',()=>{resetTaxi();saveGame();resume();}]]:[]),['Quay lại',resume]]);}if(taxiRide){const r=taxiRide;return openPanel('Taxi Thành Tuyên',r.phase==='arrived'?'Đã đến '+r.destination.label+'. Đang trả khách.':r.phase==='riding'?'Đang di chuyển đến '+r.destination.label+'. '+(r.reason==='signal'?'Đang chờ tín hiệu. ':r.reason==='traffic'||r.reason==='junction'?'Đang nhường đường. ':'')+'Cước khi đến nơi: '+r.fare+' ₫.':(r.phase==='ready'?'Taxi đã đến điểm đón.':'Taxi đang đến đón bạn.')+' Điểm đón có GPS. Cước: '+r.fare+' ₫.',[...(!taxiPassenger()?[['Hủy chuyến (miễn phí)',()=>{resetTaxi();saveGame();resume();announce('Đã hủy taxi.');}]]:[]),['Nói chuyện tài xế',()=>openTaxiDriver()],['Quay lại chuyến đi',resume]]);}
 if(indoors||driving||transition||seated||detached(viewMode))return openPanel('Taxi Thành Tuyên','Ra ngoài phố, xuống xe và đứng ở vị trí đi bộ trước khi gọi taxi.',[['Quay lại',resume]]);
 openPanel('Taxi Thành Tuyên','Chọn điểm đến, xem cước và gọi xe. Tiền ảo chỉ thu khi đến nơi.',[['Lịch sử chuyến đi',openTaxiHistory],...GPS_PLACES.map(p=>[p.label,()=>openTaxiQuote(p.id)]),['Về CityOS',openMuiOS]]);}
function openTaxiHistory(){const rows=taxiReceipts(profile.taxiReceipts).reverse();openPanel('Lịch sử taxi',rows.length?rows.map(v=>formatClock(v.minutes)+' · '+(placeById(v.destination)?.label||'Điểm đến')+' · '+v.meters+' m · '+(v.fare?v.fare+' ₫':'Miễn phí')).join('\n'):'Chưa có chuyến hoàn thành.',[['Quay lại taxi',openTaxi]]);}
function openTaxiQuote(id){const p=placeById(id),plan=makeTaxiPlan(id);if(!plan)return openPanel('Taxi Thành Tuyên','Không có tuyến đón/trả phù hợp hoặc điểm đến quá gần. Hãy đến gần đường hơn hoặc chọn điểm khác.',[['Chọn lại',openTaxi],['Quay lại phố',resume]]);openPanel('Taxi · '+p.label,'Khoảng '+Math.round(plan.meters)+' m đường xe · Cước '+plan.fare+' ₫ · Ví '+profile.cash+' ₫. Đi theo GPS đến điểm đón, bấm Lên taxi. Cước thu khi đến nơi.',[['Gọi taxi · '+plan.fare+' ₫',()=>startTaxi(id,false)],['Chọn lại',openTaxi]]);}
function openTaxiDriver(){if(!taxiRide)return openTaxi();const r=taxiRide;openPanel('Tài xế Nam · Taxi Thành Tuyên',r.phase==='riding'?'Tôi đang đưa bạn đến '+r.destination.label+'. '+(r.reason==='signal'?'Đang chờ tín hiệu giao thông.':r.reason==='traffic'||r.reason==='junction'?'Đang nhường đường cho xe phía trước.':'Bạn có thể ngắm thành phố trong chuyến đi.'):'Xin chào! Điểm đón đã được đánh dấu trên GPS. '+(r.fare?'Cước thu khi đến nơi: '+r.fare+' ₫.':'Chuyến đưa đón miễn phí.'),[['Quay lại',openTaxi],['Tiếp tục',resume]]);}
function startTaxi(id,free=false){if(activeRace)return openRacePanel();if(taxiRide)return openTaxi();const plan=makeTaxiPlan(id,free),destination=placeById(id);if(!plan||profile.cash<plan.fare)return openPanel('Taxi Thành Tuyên',!plan?'Chưa có tuyến đón/trả phù hợp. Bạn có thể đi bộ theo GPS.':'Ví không đủ cước taxi.',[['GPS · '+destination.label,()=>setDestination(id)],['Quay lại',resume]]);const origin=taxiOrigin();if(activeMotorRoom)exitMotorRoom();taxiRide={plan,destination,origin:{x:origin.x,z:origin.z},fare:plan.fare,phase:'approaching',motion:taxiMotion(plan.approach),paid:false,speed:0};taxiVehicle.group.position.set(taxiRide.motion.position.x,0,taxiRide.motion.position.z);alignVehicle(taxiVehicle.group);if(!free)showHeld185('phone','call',2.8);saveGame();resume();announce('Taxi đang đến · Đi theo GPS tới điểm đón.');}
function boardTaxi(){const r=taxiRide;if(!r||r.phase!=='ready'||!taxiNear()||profile.cash<r.fare)return;clearInput();r.phase='riding';r.motion=taxiMotion(r.plan.trip);r.boarding=.20;r.boardFrom=avatar.position.clone();r.speed=0;jumpVelocity=0;cameraYaw=taxiVehicle.group.rotation.y;if(viewMode!=='far')setView('far');viewSnap=true;saveGame();announce((r.busFrom?'Xe buýt B01':'Taxi')+' đang đưa bạn đến '+r.destination.label);}
function stepTaxi(dt){const r=taxiRide;if(!r)return;const group=taxiVehicle.group;
 if(r.phase==='ready')return;
 if(r.boarding>0){r.boarding=Math.max(0,r.boarding-dt);avatar.position.copy(r.boardFrom).lerp(group.position,1-r.boarding/.20);return;}
 if(r.phase==='arrived'){r.exitTime=Math.max(0,r.exitTime-dt);const f=r.plan.drop.foot;avatar.position.copy(group.position).lerp(new T.Vector3(f.x,groundHeight(f.x,f.z),f.z),1-r.exitTime/.35);if(r.exitTime>0)return;waypoint=r.destination.id;const fare=r.fare,label=r.destination.label;resetTaxi();viewSnap=true;saveGame();announce('Đã đến '+label+' · '+(fare?fare+' ₫':'Đưa đón miễn phí')+' · Đi bộ theo GPS.');return;}
 const route=r.phase==='approaching'?r.plan.approach:r.plan.trip;
 const conditions=trafficConditions(liveWorld.minutes,liveWorld.weather);
 const blockers=[car.position,...traffic.filter(v=>v.active).map(v=>v.group.position),...festival.blockers(),...pedestrians.filter(v=>v.person.visible).map(v=>({x:v.person.position.x,z:v.person.position.z,pedestrian:true}))];
 const control=taxiTrafficLimit(r.motion,route,{junctions,phase:(axis,x,z)=>signalPhase(axis,trafficClock,x,z),blockers,...conditions});
 r.reason=control.reason;r.speed=Math.min(control.speed,(r.speed||0)+dt*10);advanceTaxi(r.motion,route,dt,Math.min(r.speed,control.limit/dt));
 group.position.set(r.motion.position.x,0,r.motion.position.z);group.rotation.y=r.motion.yaw;alignVehicle(group);
 if(r.phase==='riding'){avatar.position.copy(group.position);avatar.rotation.y=group.rotation.y;if(lookID===null)cameraYaw+=wrapAngle(group.rotation.y-cameraYaw)*smoothFactor(dt,5);}
 taxiSaveTimer+=dt;if(taxiSaveTimer>=3){taxiSaveTimer=0;saveGame();}
 if(!r.motion.done)return;if(r.phase==='approaching'){r.phase='ready';r.speed=0;saveGame();announce('Taxi đã đến · Tài xế Nam đang chờ bạn.');return;}
 r.phase='arrived';r.exitTime=.35;if(settleTaxi(profile,r)&&!r.busFrom)recordTaxiReceipt(profile,r,liveWorld.minutes);saveGame();}
function updateTaxiVisual(dt){const r=taxiRide;if(!r)return;if(r.busFrom){taxiDriver.visible=false;taxiDoor.visible=false;return;}const g=taxiVehicle.group;const waiting=r.phase==='ready';taxiDriver.visible=waiting&&g.visible;if(waiting){const f=r.plan.pickup.foot,dx=f.x-r.plan.pickup.point.x,dz=f.z-r.plan.pickup.point.z,len=Math.hypot(dx,dz)||1;const a={x:f.x-dz/len*1.3,z:f.z+dx/len*1.3};const p=allowed(a.x,a.z,.34)?a:f;taxiDriver.position.set(p.x,groundHeight(p.x,p.z),p.z);taxiDriver.rotation.y=Math.atan2(avatar.position.x-p.x,avatar.position.z-p.z);poseCharacter(taxiDriverRig,POSES.idle,dt,0,0);}
 const doorOpen=waiting||r.boarding>0||r.phase==='arrived';taxiDoor.rotation.y+=((doorOpen?-.95:0)-taxiDoor.rotation.y)*Math.min(1,dt*12);taxiDoor.visible=g.visible&&(doorOpen||Math.abs(taxiDoor.rotation.y)>.025);for(const m of taxiVehicle.brakeLamps)setGlow(m,0xff3957,waiting||r.speed<.2||r.reason!=='road',3.5);for(const m of taxiVehicle.headlamps)setGlow(m,0xffe8a7,liveWorld.minutes<360||liveWorld.minutes>=1080||['rain','fog'].includes(liveWorld.weather));}
function restoreTaxiOnBoot(){const raw=profile.taxiTrip;taxiRestorePending=false;if(!raw)return;const r=restoreTaxi(raw,placeById,placeById('taxi'),allowed,profile.cash);if(!r){saveGame();return;}taxiRide=r;setBusVisual196(!!r.busFrom);const g=taxiVehicle.group;g.position.set(r.motion.position.x,0,r.motion.position.z);g.rotation.y=r.motion.yaw;alignVehicle(g);if(raw.car&&[raw.car.x,raw.car.z].every(Number.isFinite)&&allowed(raw.car.x,raw.car.z,1)){car.position.set(raw.car.x,0,raw.car.z);car.rotation.y=Number.isFinite(raw.carYaw)?raw.carYaw:0;alignVehicle(car);}const p=taxiPassenger()?r.motion.position:raw.avatar&&[raw.avatar.x,raw.avatar.z].every(Number.isFinite)&&allowed(raw.avatar.x,raw.avatar.z,.34)?raw.avatar:r.plan.pickup.foot;avatar.position.set(p.x,groundHeight(p.x,p.z),p.z);if(taxiPassenger()){cameraYaw=g.rotation.y;setView('far');}viewSnap=true;saveGame();announce('Đã khôi phục chuyến '+(r.busFrom?'xe buýt B01':'taxi')+' đến '+r.destination.label+'.');}
function openMuiOS(){if(activeRace)return openRacePanel();if(taxiRide)return openTaxi();serviceSession=null;clothesSession=false;const goal=target();openPanel('CityOS · Liên lạc & GPS',formatClock(liveWorld.minutes)+' · Điện thoại dùng liên lạc, GPS, gọi taxi và gọi xe cá nhân. Giao dịch mua/độ xe vẫn cần gặp NPC một lần.',[['Gara · Gọi xe cá nhân',openPhoneGarage],['ATM · GPS',openATMMap],['Maps · '+(goal?goal[2]:'Chọn điểm đến'),openMaps112],['Messages · '+unreadPhone(profile.life.phone)+' tin chưa đọc',openMessages112],['Contacts · Danh bạ NPC',openContacts],['Residents · Sổ cư dân',openResidents],['Social · Danh tiếng & tình bạn',openSocial189],['Taxi · Gọi xe / chuyến đi',openTaxi],['Business Empire · Báo cáo',()=>businessUI().readOnly()],['Nhân sự · Xem thống kê',()=>employeeUI().readOnly()],['Kinh doanh · Tân Thành Mart',()=>martUI().readOnly()],['Kinh doanh · Nhà hàng',()=>foodUI('restaurant').readOnly()],['Kinh doanh · Cà phê',()=>foodUI('cafe').readOnly()],...MOTOR_IDS.map(id=>['Kinh doanh · '+MOTOR_CONFIG[id].label,()=>motorUI(id).readOnly()])]);}
$('phone').onclick=openMuiOS;
const backupLink=document.querySelector('.backupLink14');if(backupLink)backupLink.onclick=e=>{e.preventDefault();openSaveCenter();};
$('menu').onclick=()=>{if(activeRace)return openRacePanel();if(taxiRide)return openTaxi();serviceSession=null;clothesSession=false;openPanel('Sổ tay người chơi','Vật phẩm cá nhân và cài đặt không cần giao dịch. Mọi dịch vụ và nhiệm vụ mới phải gặp NPC.',[['Túi đồ',openInventory],['Traffic · Tình trạng giao thông',openTrafficInfo],['Explore · Sổ khám phá',openCountryside],['GPS · Trung tâm việc làm',()=>setDestination('jobs')],['GPS · Quản lý gara cá nhân',()=>setDestination('residence')],['GPS · Chợ xe cũ',()=>setDestination(USED_MARKET.id)],['GPS · Tiệm áo Hiên',()=>setDestination('clothes')],['GPS · Trường đua Sông Lô',()=>setDestination('racecircuit')],['GPS · Nhà đất',()=>setDestination('realestate')],['GPS · Cửa hàng & dịch vụ',openMaps112],['Lái tự do',()=>{switchJob('free');resume();}],['Tài khoản Google & lưu đám mây',()=>{saveGame();window.location.href='account.html';}],['Sao lưu dữ liệu',openSaveCenter],['Cài đặt',()=>$('pause').onclick()],['Quay lại',resume]]);};
function setQuickWheel(open) {
  if(activeRace){if(open)openRacePanel();return;}
  setHudMenu(false);
  if(open&&!$('overlay').hidden)return;
  clearInput();$('quickWheel').hidden=!open;running=!open;audio.setMuted(open||!profile.settings.audio);
  if(open){$('missionSplash').hidden=true;splashUntil=0;}else{measuringSince=0;gameplayRenderAnchor=-Infinity;}
}
$('quick').onclick=()=>setQuickWheel($('quickWheel').hidden);
$('wheelClose').onclick=()=>setQuickWheel(false);
$('wheelPhone').onclick=()=>{setQuickWheel(false);openMuiOS();};
$('wheelJobs').onclick=()=>{setQuickWheel(false);$('menu').onclick();};
$('wheelGarage').onclick=()=>{setQuickWheel(false);openGarage();};
$('wheelCharacter').onclick=()=>{setQuickWheel(false);openClothes();};
document.addEventListener('visibilitychange',()=>{
  clearInput();
  last=0;
  measuringSince=0;
  measuredFrames=0;
  if(document.hidden){profile.settings.worldMinutes=liveWorld.minutes;profile.settings.weather=liveWorld.weather;saveGame();if(running)$('pause').click();}
});

globalThis.addEventListener?.('pagehide',()=>{profile.settings.worldMinutes=liveWorld.minutes;profile.settings.weather=liveWorld.weather;saveGame();});
// A restored browser back/forward snapshot could otherwise overwrite an imported save.
globalThis.addEventListener?.('pageshow',event=>{if(event.persisted)globalThis.location?.reload?.();});
const map=$('map').getContext('2d');
const mapBase=document.createElement('canvas');mapBase.width=mapBase.height=132;
let mapBaseReady=false;
let currentRoute=[];
function drawMap(body,goal) {
  if(activeRace){const point=(x,z)=>[66+(x-TRACK.center)*.92,66+z*.92];map.fillStyle='#263c3a';map.fillRect(0,0,132,132);map.strokeStyle='#89969c';map.lineWidth=12;map.beginPath();trackOutline().forEach((p,i)=>{const [x,y]=point(TRACK.center+p.x,p.z);if(i)map.lineTo(x,y);else map.moveTo(x,y);});map.stroke();for(const [i,g] of TRACK_GATES.entries()){const [x,y]=point(g.x,g.z);map.fillStyle=i===activeRace.trial.gate&&!activeRace.trial.done?'#ffd77d':'#c5d6d1';map.fillRect(x-2,y-2,4,4);}const [x,y]=point(body.position.x,body.position.z);map.fillStyle='#63eec7';map.beginPath();map.arc(x,y,3.4,0,Math.PI*2);map.fill();return;}
  const scale=118/(RURAL_LIMIT+94),point=(x,z)=>[9+(x+94)*scale,66+z*scale];
  if(!mapBaseReady){const base=mapBase.getContext('2d');base.fillStyle='#233942';base.fillRect(0,0,132,132);
  base.fillStyle='#398994';base.fillRect(0,0,9,132);
  const [rx]=point(244,0),[sx]=point(300,0),[hx]=point(450,0);base.fillStyle='#3e5745';base.fillRect(rx,66-95*scale,127-rx,190*scale);base.fillStyle='#398994';base.fillRect(sx-1,66-95*scale,2,190*scale);base.fillRect(hx-1,66-95*scale,2,190*scale);
  base.strokeStyle='#728282';base.lineWidth=1.8;base.beginPath();for(const [a,b] of ROAD_EDGES){const [ax,az]=point(a.x,a.z),[bx,bz]=point(b.x,b.z);base.moveTo(ax,az);base.lineTo(bx,bz);}base.stroke();mapBaseReady=true;}
  map.drawImage(mapBase,0,0);
  for(const p of GPS_PLACES){const [x,y]=point(p.x,p.z);map.fillStyle=p.rural?(profile.life.rural.visited.includes(p.id)?'#65dca2':'#dfb679'):p.civic?'#e8c38c':(p.id==='bank'||p.atm)?'#6ce2b1':retailById(p.id)?'#ffcc80':'#91aecf';map.fillRect(x-1.5,y-1.5,3,3);}
  if(currentRoute.length>1){
    map.strokeStyle='#ffd77d';map.lineWidth=2.2;map.beginPath();
    currentRoute.forEach((node,index)=>{const [x,y]=point(node.x,node.z);if(index)map.lineTo(x,y);else map.moveTo(x,y);});map.stroke();
  }
  const [fx,fz]=point(FESTIVAL_SITE.x,FESTIVAL_SITE.z);map.fillStyle='#ff79aa';map.beginPath();map.arc(fx,fz,3.6,0,Math.PI*2);map.fill();
  if(festivalEvent(liveWorld.minutes).parade){map.strokeStyle='#ff79aa';map.lineWidth=1.2;map.beginPath();[...PARADE_ROUTE,PARADE_ROUTE[0]].forEach(([x,z],i)=>{const [px,pz]=point(x,z);i?map.lineTo(px,pz):map.moveTo(px,pz);});map.stroke();}
  const [shopX,shopY]=point(shopDoor.x,shopDoor.z);
  map.fillStyle='#85dbca';map.fillRect(shopX-2,shopY-2,4,4);
  if(goal) {
    const [x,y]=point(goal[0],goal[1]);
    map.fillStyle='#ffdd95';map.beginPath();map.arc(x,y,4.3,0,Math.PI*2);map.fill();
  }
  if(!driving) {
    const [x,y]=point(car.position.x,car.position.z);
    map.fillStyle='#ff8f75';map.fillRect(x-2,y-2,4,4);
  }
  const [x,y]=point(body.position.x,body.position.z);
  map.save();map.translate(x,y);map.rotate(-body.rotation.y);
  map.fillStyle='#9cf0d2';map.beginPath();map.moveTo(0,-6);map.lineTo(4,4);map.lineTo(-4,4);map.closePath();map.fill();map.restore();
}
function districtName(position){
  const expanded=expansionDistrict(position.x,position.z);if(expanded)return expanded;
  if(position.x<-65)return'Ven sông Lô';
  if(position.x>60)return'Khu cao tầng Tân Hà';
  if(position.z>60)return'Công viên Nguyễn Tất Thành';
  if(position.z<-60)return'Khu công nghiệp Long Bình An';
  return'Trung tâm Tuyên Quang';
}
function roadName(position){
  if(position.x>244)return Math.abs(position.x-300)<5?'Cầu Suối Xanh':Math.abs(position.z)<5?'Đường An Bình':districtName(position);
  if(position.x>94)return Math.abs(position.z)<7?'Đại lộ Đông Thành':districtName(position);
  if(position.x<-65)return'Đường ven sông Lô';
  if(position.z>60)return'Đường Nguyễn Tất Thành';
  if(position.z<-60)return'Đường Long Bình An';
  if(Math.abs(position.x)<7)return'Đại lộ Tân Trào';
  if(Math.abs(position.z)<7)return'Đường 17 tháng 8';
  return districtName(position);
}
function updateHud(body,goal) {
  currentRoute=goal?(activeRace?[{x:body.position.x,z:body.position.z},{x:goal[0],z:goal[1]}]:findRoute({x:body.position.x,z:body.position.z},{x:goal[0],z:goal[1]})):[];
  const meters=goal?Math.round(routeLength(currentRoute)):0;
  const mode=driving?' · '+Math.round(Math.abs(speed)*3.6)+' km/h':'';
  const indoorTask=job==='career'&&careerTarget(profile.life);const currentRoom=activeWorkshop?'workshop':activeMotorRoom||activeRetail;
  $('task').textContent=indoors?(currentRoom&&indoorTask?.room===currentRoom?indoorTask.label+' · '+Math.round(Math.hypot(body.position.x-indoorTask.point[0],body.position.z-indoorTask.point[1]))+' m':indoorLabel()):goal?goal[2]+' · '+meters+' m'+(raceTime>0?' · '+Math.ceil(raceTime)+' giây':''):'Lái tự do';
  $('wallet').textContent=profile.cash+' ₫'+mode;
  const place=activeRace?TRACK.name:indoors?indoorLabel():districtName(body.position);
  $('location').textContent=place;$('clock11').textContent=formatClock(liveWorld.minutes)+' · '+weatherLabel(liveWorld.weather);$('gps11').textContent=goal?'GPS · '+meters+' m':'GPS · tự do';
  $('festival10').textContent=festivalEvent(liveWorld.minutes).parade?'🏮 Diễu hành':'🏮 Lễ hội';
  const directions=['B','ĐB','Đ','ĐN','N','TN','T','TB'];
  const direction=new T.Vector3();camera.getWorldDirection(direction);const viewDegrees=(360+T.MathUtils.radToDeg(Math.atan2(direction.x,-direction.z)))%360;$('heading').textContent=directions[Math.round(viewDegrees/45)%8];$('roadName').textContent=indoors?indoorLabel().toUpperCase():roadName(body.position);
  $('speedometer').hidden=!driving;$('speedValue').textContent=String(Math.round(Math.abs(speed)*3.6));
  const telemetry=vehicleTelemetry(models[profile.car],profile.car,{speed,driving,throttle:driving&&!transition&&!detached(viewMode)&&held('forward')&&!held('back')?1:0});
  $('physics179').textContent=physics179.abs?'ABS · MÔ PHỎNG':weatherRig.state.wet>.35?'ĐƯỜNG ƯỚT':'ĐƯỜNG KHÔ';$('rpm178').textContent=String(telemetry.rpm)+' RPM';$('gear178').textContent='Số '+telemetry.gear;$('rpmFill178').style.width=(telemetry.ratio*100)+'%';
  $('energyLabel').textContent='NL '+Math.round(profile.life.daily.energy)+'%';$('healthFill').style.width=health+'%';$('healthFill').style.background=health<35?'#ff5265':health<65?'#e7b85c':'#47d6a0';
  const interaction=shopAction();
  const npc=nearbyNpc();
  const side=localSide(),work=localWork(),mission=localMission(),facility=nearbyFacility();
  const canUse=Boolean(side||work||mission||facility||tourHere()||interaction||npc||seated||nearBench()||driving||(!indoors&&avatar.position.distanceTo(car.position)<=4.5));
  $('use').hidden=false;$('use').disabled=!canUse;
  $('use').textContent=side?'Làm nhiệm vụ':work?'Làm việc':mission?'Nói chuyện NPC':facility?(facility.atm?'Dùng ATM':facility.rural&&!SERVICE_NPCS[facility.id]?'Khám phá':SERVICE_NPCS[facility.id]?'Nói chuyện NPC':'Vào '+(facility.id==='bank'?'ngân hàng':facility.id==='jobs'?'việc làm':homeById(facility.id)?'nhà / phòng':retailById(facility.id)?'cửa hàng':'địa điểm')):tourHere()?'Nhận dấu':{enter:'Vào tiệm',exit:'Ra phố',browse:'Nói chuyện NPC',homeExit:'Ra khỏi nhà',homeRest:'Nghỉ ngơi',homeDecor:'Trang trí nhà',retailExit:'Ra khỏi cửa hàng',retailBrowse:'Nói chuyện NPC',workshopExit:'Ra khỏi gara',workshopService:'Nói chuyện thợ sửa xe',motorExit:'Ra khỏi cửa hàng',motorNpc:'Nói chuyện NPC'}[interaction]||(npc?'Trò chuyện':driving?'Xuống xe':seated?'Đứng dậy':nearBench()?'Ngồi ghế':canUse?'Lên xe':'Tương tác');
  if(!work&&!side&&!mission&&interaction?.startsWith('mart:'))$('use').textContent=({'mart:manager':'Chị Hương · Quản lý','mart:stock':'Anh Tuấn · Kho','mart:register':'Chị Mai · Thu ngân','mart:delivery':'Anh Dũng · Giao hàng'})[interaction];
  if(!work&&!side&&!mission&&interaction?.startsWith('motor:'))$('use').textContent=motorStaffName(activeWorkshop?'workshop':activeMotorRoom,interaction.slice(6));
  if(!work&&!side&&!mission&&interaction?.startsWith('food:'))$('use').textContent=foodNpcName(activeRetail,interaction.slice(5));
  if(work&&profile.life.career?.id==='farmhand')$('use').textContent=['Nhận giống','Gieo giống','Tưới luống','Thu hoạch','Giao nông sản'][profile.life.career.stage];
  const taxiJob=job==='career'&&!waypoint&&!taxiRide&&!indoors&&taxiStatus(profile.life.career);if(taxiJob){const bound=profile.life.career.car;$('task').textContent+=' · '+taxiJob.phase+(bound!=null&&bound!==profile.car?' · Cần xe '+(models[bound]?.name||'đã đón khách'):!driving||isBike()?' · Cần ô tô':'');if(work)$('use').textContent=taxiJob.action;}
  const deliveryJob=job==='career'&&!waypoint&&!taxiRide&&!indoors&&deliveryStatus(profile.life.career);if(deliveryJob){$('task').textContent+=' · '+deliveryJob.phase+' · '+(deliveryJob.stage+1)+'/3'+(driving?' · Xuống xe để giao nhận':'');if(work)$('use').textContent=deliveryJob.action;}
  const truckJob=job==='career'&&!waypoint&&!taxiRide&&!indoors&&truckStatus(profile.life.career);if(truckJob){$('task').textContent+=' · '+truckJob.phase+' · '+(truckJob.stage+1)+'/3 · '+(truckJob.loaded?truckJob.route.weight+' kg':'Thùng trống')+(!driving||profile.car!==TRUCK_INDEX?' · Cần xe tải':'');if(work)$('use').textContent=truckJob.action;}
  const busJob=job==='career'&&!waypoint&&!taxiRide&&!indoors&&busStatus(profile.life.career);if(busJob){$('task').textContent+=' · '+busJob.phase+' · '+(busJob.stage+1)+'/'+busJob.route.stages.length+' · '+busJob.passengers+' khách'+(!driving||profile.car!==BUS_INDEX?' · Cần xe buýt':'');if(work)$('use').textContent=busJob.action;}
  if(taxiRide){$('use').disabled=taxiRide.phase!=='ready'||!taxiNear();$('use').textContent=taxiPassenger()?(taxiRide.phase==='arrived'?'Xuống taxi':taxiRide.reason==='signal'?'Chờ đèn đỏ':taxiRide.reason==='traffic'||taxiRide.reason==='junction'?'Nhường đường':'Đang đi taxi'):taxiRide.phase==='ready'?'Lên taxi':'Taxi đang đến';}
  if(taxiRide?.busFrom)$('use').textContent=taxiRide.phase==='ready'?'Lên xe buýt B01':taxiRide.phase==='arrived'?'Xuống xe buýt':'Đang đi xe buýt';
  if(activeRace){const t=activeRace.trial;$('task').textContent=(t.done?'Hoàn thành 3 vòng':goal[2])+' · '+trackTime(t.elapsed);$('gps11').textContent='Kỷ lục · '+trackTime(profile.raceTrack.best[profile.car]);$('roadName').textContent=TRACK.name;$('use').disabled=false;$('use').textContent='Tùy chọn trường đua';}
  $('rearDeck177').hidden=driving||indoors||!!taxiRide||!!activeRace||!!profile.life.housing.garage||!playerCar.hatch||avatar.position.distanceTo(car.position)>4.5;$('rearDeck177').disabled=!!transition;$('rearDeck177').textContent=playerCar.hatchTarget?'Đóng nắp sau':'Mở nắp sau';
  $('lantern09').disabled=driving||Boolean(transition)||seated||!!taxiRide;$('photo09').disabled=driving||Boolean(transition)||!!taxiRide;
  drawMap(indoors?{position:activeMotorRoom?placeById(activeMotorRoom):activeWorkshop?placeById('workshop'):activeHome?placeById(activeHome):activeRetail?placeById(activeRetail):shopDoor,rotation:avatar.rotation}:body,goal);
}
const offset=new T.Vector3(), focus=new T.Vector3(), up=new T.Vector3(0,1,0);
const horizon = new T.Mesh(new T.SphereGeometry(152,24,12),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{night:{value:0},sunDirection:{value:new T.Vector3()},daylight:{value:1},cloud:{value:0}},
  vertexShader:`varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 v;uniform float night;uniform vec3 sunDirection;uniform float daylight;uniform float cloud;
    float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
    void main(){vec3 d=normalize(v);float h=max(d.y,0.);float haze=exp(-h*4.5);float dusk=1.-smoothstep(.10,.45,daylight);
      vec3 zenith=mix(vec3(.24,.42,.66),vec3(.20,.47,.75),1.-dusk);
      vec3 edge=mix(vec3(.70,.83,.88),vec3(.92,.65,.46),dusk);
      vec3 sky=mix(zenith,edge,haze);float sd=max(0.,dot(d,normalize(sunDirection)));
      sky+=vec3(.16,.10,.045)*pow(sd,18.)+vec3(.58,.51,.35)*smoothstep(.9991,.99965,sd);
      vec2 q=d.xz/(h+.26)*3.;float n=noise(q)*.60+noise(q*2.2)*.28+noise(q*4.6)*.12;
      float clouds=smoothstep(.55-cloud*.19,.74-cloud*.14,n)*smoothstep(.015,.24,h);
      sky=mix(sky,mix(vec3(.79,.83,.86),vec3(.48,.55,.62),cloud),clouds*.78);sky=mix(sky,vec3(.55,.61,.65),cloud*.36);
      vec3 dark=mix(vec3(.025,.045,.095),vec3(.14,.17,.24),haze);
      gl_FragColor=vec4(mix(sky,dark,night),1.);
    }`
}));
horizon.frustumCulled=false;
horizon.renderOrder=-1;
scene.add(horizon);
camera.position.set(0,4,16);
let last=0, measuredFrames=0, measuringSince=0,worldVisualTimer=0,trafficClock=0;
let lastWorldRender=-Infinity,lastPreviewRender=-Infinity,worldFrames=0,previewFrames=0,skippedPausedFrames=0;
let gameplayRenderAnchor=-Infinity,skippedCappedFrames=0,measuredWorldStart=0,renderSubmitMs=0,measuredSubmitStart=0;
function renderFailure(){contextLost=true;clearInput();audio.setMuted(true);profile.settings.worldMinutes=liveWorld.minutes;profile.settings.weather=liveWorld.weather;const saved=saveGame();showGraphicsRecovery('Không thể tiếp tục dựng hình. '+(saved?'Đã lưu tiến trình.':'Không lưu được; hãy giữ trang mở nếu cần thử lại.')+' Có thể mở chế độ nhẹ hoặc quản lý bản lưu.');}

function frame(time) {
  if(contextLost||document.hidden){empireDiagnostics.reset();abBackfire.reset();last=0;measuringSince=0;measuredFrames=0;requestAnimationFrame(frame);return;}
  if(showroomView){const v=showroomView;if(v.camera.aspect!==Math.max(.35,innerWidth/Math.max(1,innerHeight)))setShowroomCamera(v);if(v.dirty){try{renderer.render(v.scene,v.camera);v.dirty=false;}catch(e){closeShowroomView();renderFailure();}}requestAnimationFrame(frame);return;}
  const dt=last?Math.min(.045,Math.max(0,(time-last)/1000)):1/60;
  last=time;
  const body=driving?car:avatar;
  updateCounterShifts186();
  civicFountain.update(time,body.position,quality.level,indoors||Boolean(activeRace));
  ecoFalls.update(time,body.position,quality.level,indoors||Boolean(activeRace));
  farmVisual.update(profile.life.farm,body.position,indoors||Boolean(activeRace));
  contractField.plots[0]=fieldCrop(profile.life);
  contractVisual.update(contractField,body.position,indoors||Boolean(activeRace));
  businessOffice.update(body.position.x,body.position.z,indoors);
  for(const g of serviceModels)g.visible=!indoors&&Math.hypot(body.position.x-g.position.x,body.position.z-g.position.z)<28;
  updateMissionNPC(body);
  if(!running){if(activeResidentTalk?.rev===panelRevision){const {npc}=activeResidentTalk;activeResidentTalk.elapsed+=dt;const p=npc.person.position,dx=avatar.position.x-p.x,dz=avatar.position.z-p.z;npc.person.rotation.y+=wrapAngle(Math.atan2(-dx,-dz)-npc.person.rotation.y)*Math.min(1,dt*9);poseCharacter(npc.rig,activeResidentTalk.elapsed<1.1?POSES.wave:POSES.idle,dt,npc.stride,time*.001);}abBackfire.reset();if(hasABEffects(playerCar.loaded))updateABEffects(playerCar.loaded,time,{headlights:profile.vehicle.headlights,driving,signal:signalMode,active:false});}
  if(running&&!contextLost&&!document.hidden){
    collisionCooldown=Math.max(0,collisionCooldown-dt);tourClaimCooldown=Math.max(0,tourClaimCooldown-dt);
    const martState=profile.life.supermarket,order=martState.delivery;
    if(order){if(!martTruck)martTruck=createMartDelivery(T,scene,buildCityTruck);const obstacles=[car.position,...traffic.filter(v=>v.active).map(v=>v.group.position),...festival.blockers(),...pedestrians.filter(v=>v.person.visible).map(v=>({x:v.person.position.x,z:v.person.position.z,pedestrian:true}))];if(!indoors&&!driving)obstacles.push({x:avatar.position.x,z:avatar.position.z,pedestrian:true});const can=deliveryCanAdvance(order.remaining,{clear:(x,z)=>insideCity(x,z,.7)&&!cityCollision.blocked(x,z,.7),blockers:obstacles,signal:(a,b)=>!junctions.some(([x,z])=>Math.hypot(b.x-x,b.z-z)<5&&Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)&&signalPhase(Math.abs(b.x-a.x)>Math.abs(b.z-a.z)?'x':'z',trafficClock,x,z)!=='green')});if(can){deliveryClock+=dt;if(deliveryClock>=1){deliveryClock-=1;tickMart(profile,{shift:false});if(order.remaining===0){deliveryClock=0;saveGame();}}}const pose=deliveryPose(order.remaining);martTruck.update(order,!indoors&&Math.hypot(body.position.x-pose.x,body.position.z-pose.z)<65,dt,deliveryClock);}else{deliveryClock=0;martTruck?.update(null,false,dt);}
    if(activeRetail==='supermarket'){martInterior?.update(martState.level);martVisual?.update(martState,quality.level,dt,avatar.position);}
    for(const id of FOOD_IDS){const f=profile.life.food[id],d=f.delivery;if(d){if(!foodTrucks[id])foodTrucks[id]=createFoodDelivery(T,scene,buildCityTruck,id);const blockers=[car.position,...traffic.filter(v=>v.active).map(v=>v.group.position),...pedestrians.filter(v=>v.person.visible).map(v=>({x:v.person.position.x,z:v.person.position.z,pedestrian:true}))];if(!indoors&&!driving)blockers.push({x:avatar.position.x,z:avatar.position.z,pedestrian:true});const can=foodDeliveryCanAdvance(id,d.remaining,{clear:(x,z)=>insideCity(x,z,.7)&&!cityCollision.blocked(x,z,.7),blockers,signal:(a,b)=>!junctions.some(([x,z])=>Math.hypot(b.x-x,b.z-z)<5&&Math.hypot(b.x-x,b.z-z)<Math.hypot(a.x-x,a.z-z)&&signalPhase(Math.abs(b.x-a.x)>Math.abs(b.z-a.z)?'x':'z',trafficClock,x,z)!=='green')});if(can)foodClocks[id]+=dt;if(foodClocks[id]>=1){foodClocks[id]-=1;const events=tickFood(profile,id,{shift:false});if(events.includes('arrival')){npcMessage(id==='cafe'?'lan':'restaurant','Xe nguyên liệu đã tới. Gặp anh Dũng để nhận hàng.');saveGame();}}const pose=foodDeliveryPose(id,d.remaining);foodTrucks[id].update(d,!indoors&&Math.hypot(body.position.x-pose.x,body.position.z-pose.z)<65,dt,foodClocks[id]);}else{foodClocks[id]=0;foodTrucks[id]?.dispose();delete foodTrucks[id];}if(activeRetail===id){foodRooms[id]?.interior.update(f.level);foodRooms[id]?.visual.update(f,quality.level,dt,avatar.position);}}
    const motorRoom=activeWorkshop?'workshop':activeMotorRoom;motorClock+=dt;if(motorClock>=1){motorClock-=1;for(const id of MOTOR_IDS){const event=tickMotor(profile,models,id,motorRemote);if(event==='arrival')npcMessage(id,'Đơn hàng đã đến. Gặp anh Dũng để nhận.');if(event)saveGame();}}if(motorVisuals[motorRoom])motorVisuals[motorRoom].update(profile.life.motorBusiness.stores[motorRoom],dt,avatar.position);
    const employeeRoomId=activeRetail||motorRoom;
    employeeClock+=dt;if(employeeClock>=1){employeeClock-=1;if(empireStep(profile,models,Math.floor(liveWorld.minutes/60)%24,msg=>npcMessage('businesscenter',msg)))employeeDirty=true;if(employeeStep(profile,models,Math.floor(liveWorld.minutes/60)%24,employeeRoomId,msg=>npcMessage('jobs',msg)))employeeDirty=true;if(tickAccounting(profile)){updateAlerts(profile,msg=>npcMessage('businesscenter',msg));saveGame();}}employeeSaveClock+=dt;if(employeeDirty&&employeeSaveClock>=5){employeeSaveClock=0;employeeDirty=false;saveGame();}
    const employeeRoom=activeRetail?retailRooms[activeRetail]:activeWorkshop?workshopRoom:motorRooms[activeMotorRoom];
    if(employeeRoom&&profile.life.employees.staff.length){if(!employeeVisual)employeeVisual=createEmployeeVisual(T,scene,part);if(!employeePoints[employeeRoomId]){const points=[];for(const z of [3.2,1.6,-.1,-1.8,-3.2])for(const x of [-1.05,1.05,-2.45,2.45]){const wx=employeeRoom.position.x+x;const allowed=activeRetail?retailAllowed(activeRetail,wx,z,.4):activeWorkshop?workshopAllowed(wx,z,.4):Math.abs(x)<2.5&&z>-2.5;if(allowed&&points.every(q=>Math.hypot(q[0]-x,q[1]-z)>.95))points.push([x,z]);}employeePoints[employeeRoomId]=points.slice(0,12);}employeeVisual.update(profile.life.employees.staff,employeeRoomId,employeeRoom,employeePoints[employeeRoomId],quality.level,dt,avatar.position);}else if(employeeVisual)employeeVisual.root.visible=false;
    updateLiveWorld(liveWorld,dt);restockMarket(profile.life.retail.market,dt*liveWorld.timeScale);stepFarm(profile.life.farm,dt,liveWorld.weather);tickFarmShift(profile.life,dt);if(advanceEstateTime(profile.life.housing,dt*liveWorld.timeScale)){saveGame();announce('Hợp đồng cho thuê đã hoàn tất. Đến NPC nhà đất nhận tiền.');}if(advanceHousingTime(profile.life.housing,dt*liveWorld.timeScale)){saveGame();announce('Hợp đồng phòng trọ đã hết hạn.');}worldVisualTimer+=dt;worldSaveTimer+=dt;trafficClock+=dt;
    if(worldVisualTimer>.5){setSky();worldVisualTimer=0;}
    if(worldSaveTimer>15){profile.settings.worldMinutes=liveWorld.minutes;profile.settings.weather=liveWorld.weather;saveGame();worldSaveTimer=0;}
    const conditions=trafficConditions(liveWorld.minutes,liveWorld.weather);
    const observer=indoors?car.position:body.position;
    if(!indoors){for(const v of traffic.filter(v=>v.extra)){const want=conditions.extra>0&&quality.level!=='low';if(want!==v.active&&trafficCanToggle(v.group.position,observer,[car.position,avatar.position,...traffic.filter(o=>o!==v&&o.active).map(o=>o.group.position),...festival.blockers(),...pedestrians.map(o=>o.person.position)])){v.active=want;v.speed=0;}}}
    const activeTraffic=traffic.filter(v=>v.active);
    const festivalState=festival.step(dt,{minutes:liveWorld.minutes,body,car,traffic:activeTraffic,signalClock:trafficClock,conditions,pedestrians,density:QUALITY_LEVELS[quality.level]?.npcDensity??1,indoors});
    const listener=camera.position,viewDirection=camera.getWorldDirection(new T.Vector3()),listenerYaw=Math.atan2(-viewDirection.x,-viewDirection.z);
    let nearest=null,nearestDistance=Infinity;for(const v of activeTraffic){const distance=v.group.position.distanceToSquared(listener);if(distance<nearestDistance){nearestDistance=distance;nearest=v;}}
    const roadAudio=nearest?spatialMix(listener,nearest.group.position,listenerYaw,36):{gain:0,pan:0};
    const riverAudio=spatialMix(listener,{x:-87,z:listener.z},listenerYaw,36);
    const floatSources=festival.event().parade?festival.floats.filter(v=>!v.waiting).map(v=>v.group.position):[];
    const festivalSource=[FESTIVAL_SITE,...floatSources].sort((a,b)=>Math.hypot(a.x-listener.x,a.z-listener.z)-Math.hypot(b.x-listener.x,b.z-listener.z))[0];
    const festivalAudio=spatialMix(listener,festivalSource,listenerYaw,55);
    const throttle=driving&&!transition&&!detached(viewMode)&&held('forward')&&!held('back')?1:0;
    const vehicleId=vehicleVoiceId(models[profile.car],profile.car);
    const abEvent=abBackfire.update({time:trafficClock,vehicleId,driving:driving&&!transition&&!indoors&&!detached(viewMode)&&hasABEffects(playerCar.loaded),throttle,speed,maxSpeed:models[profile.car].max});
    audio.update({speed,maxSpeed:models[profile.car].max,driving,vehicleId,throttle,backfireEvent:abEvent,weather:liveWorld.weather,festival:festivalState.event.parade&&!indoors?festivalAudio.gain:0,festivalPan:festivalAudio.pan,traffic:indoors?0:roadAudio.gain,trafficPan:roadAudio.pan,trafficSpeed:nearest?.speed??0,river:indoors?0:riverAudio.gain,riverPan:riverAudio.pan,walking:!driving&&!detached(viewMode)&&walked11&&avatar.position.y<(indoors?0:groundHeight(avatar.position.x,avatar.position.z))+.05,running:sprinting,indoors});
    if(!contextLost&&!document.hidden){
    if(!measuringSince||time<measuringSince){measuringSince=time;measuredFrames=0;measuredWorldStart=worldFrames;measuredSubmitStart=renderSubmitMs;gameplayRenderAnchor=-Infinity;}else if(time>measuringSince)measuredFrames++;
    if(time-measuringSince>=1000) {
      const elapsed=time-measuringSince,rendered=worldFrames-measuredWorldStart,fps=Math.round(rendered*1000/elapsed),rafFps=Math.round(measuredFrames*1000/elapsed),limit=frameLimit(profile.settings.frameLimit,mobileDevice);
      const calls=renderer.info?.render?.calls;
      const triangles=renderer.info?.render?.triangles;
      const activeNpc=pedestrians.filter(npc=>npc.person.visible).length;
      $('fps11').textContent=fps+' FPS';
      const memory=renderer.info?.memory,canvasPixels=Math.round(renderWidth*renderRatio)*Math.round(renderHeight*renderRatio),submit=rendered?(renderSubmitMs-measuredSubmitStart)/rendered:null;
      if(!$('performance').hidden)$('performance').textContent=fps+' FPS dựng · '+rafFps+' Hz callback'+(limit?' · giới hạn '+limit:'')+' · '+canvasPixels.toLocaleString('vi-VN')+' px'+(submit!==null?' · CPU render '+submit.toFixed(1)+' ms':'')+(Number.isFinite(calls)?' · '+calls+' calls':'')+(Number.isFinite(triangles)?' · '+triangles+' tris':'')+(Number.isFinite(memory?.geometries)?' · '+memory.geometries+' geometry':'')+(Number.isFinite(memory?.textures)?' · '+memory.textures+' texture':'')+' · NPC '+activeNpc+' · chunks '+loadedStaticChunkCount+'/'+entityStreamer.count+' · '+quality.level.toUpperCase()+' · đề xuất '+quality.recommended.toUpperCase();
      if(sampleFps(quality,fps,limit)) {
        resize();
        setSky();
      }
      measuringSince=time;
      measuredFrames=0;
      measuredWorldStart=worldFrames;measuredSubmitStart=renderSubmitMs;
    }}
    walked11=false;let gaitDistance183=0;let x=Number(held('right'))-Number(held('left'));
    let z=Number(held('back'))-Number(held('forward'));
    if(taxiPassenger()){moving=sprinting=false;const taxiWalking=taxiRide.boarding>0||taxiRide.phase==='arrived',px=avatar.position.x,pz=avatar.position.z;stepTaxi(dt);if(taxiWalking){gaitDistance183=Math.hypot(avatar.position.x-px,avatar.position.z-pz);stride=advanceGaitPhase(stride,gaitDistance183);}}
    else if(detached(viewMode)){
      x+=joyX;z+=joyY;moving=sprinting=false;
      const v=freePosition.clone(),movement=freeMove(x,z,vertical+Number(key.has('KeyR'))-Number(key.has('KeyF')),freeYaw,viewMode==='photo'?PHOTO_SPEEDS[photoSettings.speed]:7,dt);
      v.x+=movement.x;v.z+=movement.z;v.y=T.MathUtils.clamp(v.y+movement.y,.65,indoors?3:24);
      const range=Math.hypot(v.x-body.position.x,v.z-body.position.z);if(range>25){v.x=body.position.x+(v.x-body.position.x)*25/range;v.z=body.position.z+(v.z-body.position.z)*25/range;}
      freePosition.lerp(v,safeFraction(freePosition,v,(a,b)=>allowed(a,b,.22)));
      if(!indoors)freePosition.y=Math.max(freePosition.y,groundHeight(freePosition.x,freePosition.z)+.65);
    } else if(transition) {
      advanceTransition(dt);
    } else if(driving) {
      const vehicle=busDriveSpec(truckDriveSpec(models[profile.car],profile.life.career),profile.life.career);
      const condition=carCondition(profile.life,profile.car),previous=speed;
      if(physicsCar179!==profile.car||!Number.isFinite(physicsX179)||Math.hypot(car.position.x-physicsX179,car.position.z-physicsZ179)>3||Math.abs(speed)<.001)physics179=createVehiclePhysics();
      physicsCar179=profile.car;
      const tune=tractionTune(vehicle,weatherRig.state.wet,condition);
      physics179.grip=tune.grip;physics179.abs=z>0&&previous>.5&&tune.abs;
      speed=stepVehicleSpeed(speed,z,{...vehicle,acceleration:tune.acceleration,brake:tune.brake},dt);
      speed=terrainSpeed(speed,z,vehicle,dt,headingGrade(car.position.x,car.position.z,car.rotation.y));
      car.rotation.y+=stepVehicleSteering(physics179,{input:x,speed,grip:tune.grip,dt});
      if(lookID===null)cameraYaw+=(T.MathUtils.euclideanModulo(car.rotation.y-cameraYaw+Math.PI,Math.PI*2)-Math.PI)*smoothFactor(dt,5);
      const collided=move(car,-Math.sin(car.rotation.y)*speed*dt,-Math.cos(car.rotation.y)*speed*dt,isBike()?.55:vehicle.bus?1.55:vehicle.truck?1.35:1.23);
      alignVehicle(car);
      const roughness=activeRace?.08:Math.abs(headingGrade(car.position.x,car.position.z,car.rotation.y))>.04?.8:.26;
      stepSuspension(physics179,{speed,previous,bike:isBike(),dt,roughness,collided});
      car.position.y+=physics179.heave;car.rotation.x+=physics179.pitch;car.rotation.z+=physics179.roll;
      physicsX179=car.position.x;physicsZ179=car.position.z;
      for(const wheel of playerCar.wheels||[]) wheel.rotation.x-=speed*dt/(playerCar.loaded?.userData?.wheelRadius||.39);
      if(isBike())poseVietnamBike(T,playerCar.loaded,physics179.steer,speed,dt,0);
      else if(models[profile.car]?.supercar)poseSupercar(playerCar.loaded,physics179.steer,dt);
    } else {
      x+=joyX;z+=joyY;
      const length=Math.hypot(x,z);
      moving=length>.075;
      sprintHold=length>=.95?sprintHold+dt:0;
      sprinting=moving&&(held('sprint')||sprintHold>=SPRINT_HOLD);
      if(moving&&seated){seated=false;cityActivity='idle';}
      if(moving) {
        const angle=Math.atan2(-x,-z)+cameraYaw;
        const difference=T.MathUtils.euclideanModulo(angle-avatar.rotation.y+Math.PI,Math.PI*2)-Math.PI;
        avatar.rotation.y+=difference*(1-Math.exp(-16*dt));
        const distance=Math.min(length,1)*(sprinting?Math.max(WALK_SPEED,SPRINT_SPEED*sprintFactor(profile.life.daily)):WALK_SPEED)*dt;
        const before=avatar.position.clone();move(avatar,-Math.sin(angle)*distance,-Math.cos(angle)*distance,.34);
        const actual=Math.hypot(avatar.position.x-before.x,avatar.position.z-before.z);gaitDistance183=actual;walked11=actual>.001;stride=advanceGaitPhase(stride,actual,sprinting);
      }
    }
    if((!driving||transition||detached(viewMode))&&physicsCar179!==-1){physicsCar179=-1;physics179=createVehiclePhysics();alignVehicle(car);}
    if(taxiRide&&!taxiPassenger()&&taxiRide.phase==='approaching')stepTaxi(dt);
    taxiVehicle.group.visible=!!taxiRide&&!indoors&&Math.hypot(taxiVehicle.group.position.x-avatar.position.x,taxiVehicle.group.position.z-avatar.position.z)<65;
    updateTaxiVisual(dt);
    stepDaily(profile.life.daily,dt,{sprinting:sprinting&&walked11,moving:moving||walked11,seated,driving,transition:!!transition,detached:detached(viewMode)});
    if(!driving){const ground=indoors?0:groundHeight(avatar.position.x,avatar.position.z);if(transition){avatar.position.y=ground+boardingPose(transition.kind,transition.bike,transition.t/transition.dur).lift;jumpVelocity=0;}else{jumpVelocity-=12.5*dt;avatar.position.y=Math.max(ground,avatar.position.y+jumpVelocity*dt);if(avatar.position.y===ground&&jumpVelocity<0)jumpVelocity=0;}}
    if(playerCar.hatch)playerCar.hatchAmount=updateHatch(playerCar.hatch,playerCar.hatchAmount||0,playerCar.hatchTarget||0,dt);if(!driving&&!profile.life.housing.garage)alignVehicle(car);if(activeHome&&homeDoorTime>0){homeDoorTime=Math.max(0,homeDoorTime-dt);const door=homeRooms[activeHome].userData.door;door.rotation.y=-1.35*Math.min(1,homeDoorTime/.65);}
    const heldActive185=stepHeld(held185,dt,heldAllowed185());
    if(!driving) {
      if(activityTimer>0){activityTimer-=dt;if(activityTimer<=0&&!seated)cityActivity='idle';}
      const gait183=locomotionPose(gaitDistance183,dt,sprinting,sprinting?SPRINT_SPEED:WALK_SPEED);
      const target=taxiPassenger()?gait183:transition?{...POSES.idle,legAmp:boardingPose(transition.kind,transition.bike,transition.t/transition.dur).walk*.40,crouch:transitionCrouch,lean:.28*transitionCrouch}:seated?POSES.sit:cityActivity==='photo'?POSES.photo:cityActivity==='shop'?POSES.shop:holdingLantern||heldActive185?{...gait183,hold:held185.action==='use'||held185.action==='call'?1.6:held185.id==='bag'?.30:1}:gait183;
      poseCharacter(rig,target,dt,stride,time/1000);
      if(heldActive185&&!characterModel&&(held185.action==='call'||held185.action==='use')){const arm=rig.arms.find(a=>a.side===1);if(arm){const k=Math.min(1,rig.pose.hold/1.6);arm.shoulder.rotation.x-=(held185.action==='call'?.35:isDrink(held185.id)?.18:.10)*k;arm.elbow.rotation.x-=(held185.action==='call'?.38:.25)*k;arm.shoulder.rotation.z+=(held185.action==='call'?.28:.08)*k;}}
      cityProp.visible=holdingLantern&&!transition;cityProp.position.set(.36,1.04,-.26);
    }
    if(characterMixer){
      const anim=taxiPassenger()?(gaitDistance183>.001?'Walk':'Idle'):transition?(boardingPose(transition.kind,transition.bike,transition.t/transition.dur).walk?'Walk':'Enter'):seated?'Sit':cityActivity==='photo'?'Photo':cityActivity==='shop'?'Shop':(holdingLantern||heldActive185)&&!walked11?'Lantern':walked11?(sprinting?'Run':'Walk'):'Idle';
      setCharacterAction(characterActions.has(anim)?anim:'Idle');if(characterAction)characterAction.setEffectiveTimeScale(!transition&&walked11?T.MathUtils.clamp(gaitDistance183/Math.max(dt,.001)/(sprinting?SPRINT_SPEED:WALK_SPEED),.2,1.25):1);characterMixer.update(dt);
      if(characterModel)characterModel.position.y=seated?-.38:transition?-.28*transitionCrouch:0;
      if(holdingLantern){const hand=characterModel?.getObjectByName(characterBoneMap.LowerArm_R||'LowerArm_R');if(hand){hand.getWorldPosition(cityProp.position);avatar.worldToLocal(cityProp.position);cityProp.position.y-=.12;}}
    }
    heldProps185.show(heldActive185?held185.id:null);
    if(heldActive185){const hand=characterModel?characterModel.getObjectByName(characterBoneMap.LowerArm_R||'LowerArm_R'):rig.arms.find(a=>a.side===1)?.hand;const offset=characterModel?new T.Vector3(0,-.22,0):new T.Vector3(0,-.018,-.035);if(!placeHeldProp(T,heldProps185.group,avatar,hand,offset))heldProps185.show(null);}
    entityStreamer.update(body.position.x,body.position.z);
    syncStaticChunks();
    importedHomeLoader?.update(body.position,indoors,globalThis.location?.search?.includes("safe=1"));
    syncChunkLOD(body);
    const density=QUALITY_LEVELS[quality.level]?.npcDensity??1;
    for (const v of traffic){
      v.group.visible=v.active&&!indoors&&entityStreamer.has(v.group.position.x,v.group.position.z);
      if(indoors||!v.active)continue;
      const blockers=[car.position,...(taxiRide?[taxiVehicle.group.position]:[]),...(martTruck?.position()?[martTruck.position()]:[]),...festival.blockers(),...activeTraffic.filter(o=>o!==v).map(o=>o.group.position),...pedestrians.filter(o=>o.person.visible).map(o=>({x:o.person.position.x,z:o.person.position.z,pedestrian:true}))];
      if(!driving&&!taxiPassenger())blockers.push({x:avatar.position.x,z:avatar.position.z,pedestrian:true});
      trafficStep(v,dt,trafficClock,blockers,conditions);
      if(v.group.visible){for(const m of v.headlamps)setGlow(m,0xffe8a7,liveWorld.minutes<360||liveWorld.minutes>=1080||['rain','fog'].includes(liveWorld.weather));for(const m of v.brakeLamps)setGlow(m,0xff3957,v.braking,3.5);}
    }
    for(const b of cityBenches)b.group.visible=entityStreamer.has(b.x,b.z);
    for(const signal of signals09){signal.root.visible=!indoors&&entityStreamer.has(signal.x,signal.z)&&Math.hypot(body.position.x-signal.x,body.position.z-signal.z)<38;if(signal.root.visible){const phase=signalPhase(signal.axis,trafficClock,signal.x,signal.z);signal.red.visible=phase==='red';signal.amber.visible=phase==='amber';signal.green.visible=phase==='green';}}
    if(indoors){for(const npc of pedestrians)npc.person.visible=false;}
    if(!indoors) {
      walkPedestrians(dt,body);
      if(activeRace)updateRace(dt);else if(!taxiRide&&!detached(viewMode))updateJob(body,dt);
    }
    applyVehicleLights(time,driving&&held('back'),abEvent);
    if(splashUntil>0){splashUntil-=dt;if(splashUntil<=0)$('missionSplash').hidden=true;}
    if(notificationUntil>0){notificationUntil-=dt;if(notificationUntil<=0)$('notice').textContent='';}
  }
  const goal=target();
  const indoorWork=indoors&&job==='career'&&!waypoint?careerTarget(profile.life):null;
  const workPoint=indoorWork?.room&&(activeWorkshop?'workshop':activeMotorRoom||activeRetail)===indoorWork.room?indoorWork.point:null;
  const beaconGoal=workPoint||goal;
  beacon.visible=Boolean(beaconGoal);
  if(beaconGoal) {
    beacon.position.set(beaconGoal[0],indoors?0:groundHeight(beaconGoal[0],beaconGoal[1]),beaconGoal[1]);
    ring.scale.setScalar(workPoint ? .4 : 1);
    beaconArrow.position.y=(workPoint?1.65:2.7)+Math.sin(time/230)*.25;
    beaconArrow.rotation.y=time/450;
  }
  if(viewMode==='cockpit'&&!driving){viewMode='far';viewChanged=true;$('camera11').textContent='◉ '+cameraName(viewMode);}
  const first=viewMode==='first'||viewMode==='cockpit';
  const cabin=first&&driving&&!isBike();
  // Exterior-only vehicle assets: hide local avatar/car in first-person to avoid clipping.
  if(transition)avatar.visible=!first;else avatar.visible=!driving&&!first&&(!taxiPassenger()||taxiRide?.boarding>0||taxiRide?.phase==='arrived');car.visible=!cabin&&(!profile.life.housing.garage||activeHome===profile.life.housing.garage.home);cabin11.visible=cabin;
  if(bikeRider){bikeRider.root.visible=driving&&isBike()&&!first;if(bikeRider.root.visible)poseBikeRider(T,bikeRider.root,bikeRider.rig,playerCar.loaded,dt,time/1000,physics179);}if(cabin){cabin11.position.copy(car.position);cabin11.rotation.copy(car.rotation);cockpitRig.update({spec:models[profile.car],speed,rpmRatio:vehicleTelemetry(models[profile.car],profile.car,{speed,driving,throttle:running&&!transition&&held('forward')&&!held('back')?1:0}).ratio,steer:physics179.steer,signal:signalMode,time,braking:running&&held('back'),night:solarRig.state.nightBlend,dt:running?dt:0});
    if(!cockpitDriver184){const root=new T.Group();root.name='CockpitDriver184';scene.add(root);const rig=buildCharacter(T,root,outfits[profile.outfit],true);customizeCharacter(rig,profile.appearance);cockpitArmsOnly(root,rig);cockpitDriver184={root,rig};}
    cockpitDriver184.root.visible=true;poseCockpitDriver(T,cockpitDriver184.root,cockpitDriver184.rig,cabin11,cockpitRig.rotor,running?dt:0,time/1000,physics179);
  }else if(cockpitDriver184)cockpitDriver184.root.visible=false;
  const clear=(x,z)=>allowed(x,z,.24);
  if(detached(viewMode)&&freePosition){
    camera.position.copy(freePosition);
    focus.set(-Math.sin(freeYaw)*Math.cos(freePitch),-Math.sin(freePitch),-Math.cos(freeYaw)*Math.cos(freePitch)).add(camera.position);camera.lookAt(focus);
  }else if(first){
    const eyeYaw=driving?car.rotation.y:cameraYaw;
    focus.copy(body.position).y+=driving?(isBike()?1.65:1.15):seated?1.05:1.58;
    if(cabin)cockpitRig.eye(car,focus);else if(driving)focus.add(new T.Vector3(0,0,-.22).applyAxisAngle(up,eyeYaw));
    camera.position.copy(focus);focus.add(new T.Vector3(-Math.sin(cameraYaw)*Math.cos(pitch),-Math.sin(pitch),-Math.cos(cameraYaw)*Math.cos(pitch)));camera.lookAt(focus);
  }else{
    const cinematic=viewMode==='cinematic';if(cinematic&&running)cinemaElapsed+=dt;const shot=shotPose(cinemaShot,cinemaElapsed,cameraYaw,indoors),yaw=cinematic?shot.yaw:cameraYaw;
    const distance=indoors?3.25:taxiPassenger()?6.6:cinematic?shot.distance:driving?(isBike()?(viewMode==='near'?2.75:4.25):(viewMode==='near'?4.2:6.6)):viewMode==='near'?3.1:5.15;
    focus.copy(body.position).y+=driving?.95:1.34;
    const angle=T.MathUtils.clamp(cinematic?shot.pitch:pitch,.12,.83);
    offset.set(0,Math.sin(angle)*distance,Math.cos(angle)*distance).applyAxisAngle(up,yaw);
    const desired=focus.clone().add(offset),fraction=safeFraction(focus,desired,clear);
    const cameraGoal=focus.clone().lerp(desired,fraction);
    if(viewSnap||viewChanged||fraction<1||!clear(camera.position.x,camera.position.z))camera.position.copy(cameraGoal);
    else {const smoothed=camera.position.clone().lerp(cameraGoal,smoothFactor(dt,11));camera.position.lerp(smoothed,safeFraction(camera.position,smoothed,clear));}
    if(!indoors){const ground=groundHeight(camera.position.x,camera.position.z);camera.position.y=tunnelCameraHeight(camera.position.x,camera.position.z,Math.max(camera.position.y,ground+.3),ground);}
    camera.lookAt(focus);
  }
  if(viewMode==='photo')camera.rotateZ(photoSettings.roll*Math.PI/180);
  const wantedFov=lensFov(viewMode,cinemaShot,photoSettings);
  const newFov=stepLens(camera.fov,wantedFov,dt);
  if(newFov!==camera.fov){camera.fov=newFov;camera.updateProjectionMatrix();}
  viewSnap=viewChanged=false;
  const weather=weatherRig.update({mode:liveWorld.weather,dt,level:quality.level,camera:camera.position,indoors,running:running&&!contextLost&&!document.hidden,night});
  scene.fog.density=indoors?.002:Math.max(weather.fog,profile.settings.graphics==='cinematic'?.007:.0038);
  scene.fog.color.copy(scene.background).lerp(weatherTint,indoors?0:Math.min(.38,weather.rain*.24+Math.max(0,weather.fog-.008)*16));
  surfaceTextures.wetness(weather.wet);
  visualV9.updateWetness({night,wet:weather.wet});
  scenicV11.update({elapsed:liveWorld.elapsed,daylight:solarRig.state.daylight,nightBlend:solarRig.state.nightBlend,warm:solarRig.state.warm,rain:weather.rain,sun:solarRig.direction,lightColor:sun.color,sky:scene.background,fog:scene.fog,night,level:quality.level,indoors,race:Boolean(activeRace)});
  horizon.position.copy(camera.position);
  horizon.material.uniforms.night.value=solarRig.state.nightBlend;
  horizon.material.uniforms.sunDirection.value.copy(solarRig.direction);
  horizon.material.uniforms.daylight.value=solarRig.state.daylight;
  horizon.material.uniforms.cloud.value=({clear:0,cloudy:.65,rain:1,fog:.85})[liveWorld.weather]||0;
  displayTime+=dt;
  if(displayTime>.12){updateHud(body,goal);displayTime=0;}
  nightCinema.update({night,wet:weather.wet>.35,level:quality.level,position:body.position,car,bike:isBike(),headlights:profile.vehicle.headlights,braking:driving&&held('back'),indoors,lights:districtLights,camera,strength:nightStrength(liveWorld.minutes)});
  // Keep gameplay responsive, but cap background world renders behind menus to 8 Hz.
  const renderAnchor=running?renderDeadline(time,gameplayRenderAnchor,frameLimit(profile.settings.frameLimit,mobileDevice)):null;
  if((running&&renderAnchor!==null)||photoPending||(!running&&(time<lastWorldRender||time-lastWorldRender>=125))){
    try{const started=performance.now();solarRig.follow(camera.position);renderer.render(scene,camera);empireDiagnostics.sample(performance.now(),renderer.info);renderSubmitMs+=Math.max(0,performance.now()-started);if(running)gameplayRenderAnchor=renderAnchor??time;lastWorldRender=time;worldFrames++;if(photoPending&&(viewMode==='photo'?Math.abs(camera.fov-wantedFov)<.15:activityTimer<.4))takeCityPhoto();}
    catch(error){console.warn('World render failed',error);renderFailure();}
  }else if(running)skippedCappedFrames++;else skippedPausedFrames++;
  if(!contextLost&&previewRenderer&&previewRoot&&(time<lastPreviewRender||time-lastPreviewRender>=1000/24)){
    try{const previewDt=Math.min(.05,Math.max(dt,(time-lastPreviewRender)/1000));previewRoot.rotation.y=Math.PI+previewYaw;poseCharacter(previewRig,POSES.idle,previewDt,time*.002,time*.001);previewRenderer.render(previewScene,previewCamera);lastPreviewRender=time;previewFrames++;}
    catch(error){console.warn('Preview render failed',error);destroyCharacterPreview();announce('Không hiển thị được xem trước; vẫn có thể đổi trang phục.');}
  }
  requestAnimationFrame(frame);
}
restoreTaxiOnBoot();restoreHomeParking();
createCloudSync(models.length,outfits.length,s=>{const e=$('cloudStatus');if(e)e.textContent=s;}).then(sync=>{cloudSync=sync;if(sync)sync.queue(serializeSave(profile));}).catch(e=>{const el=$('cloudStatus');if(el)el.textContent='Lưu máy · '+(e.message||'chưa kết nối');});
globalThis.addEventListener('visibilitychange',()=>{if(document.hidden)cloudSync?.flush();});
if((navigator.standalone||globalThis.matchMedia?.('(display-mode: standalone)').matches||globalThis.matchMedia?.('(display-mode: fullscreen)').matches)&&loadStatus==='new'){const notice=document.createElement('p');notice.textContent='Ứng dụng màn hình chính chưa có bản lưu. Nếu đã chơi trong Safari, hãy xuất bản lưu từ Safari rồi nhập tại Quản lý bản lưu / offline trước khi bắt đầu.';$('panelBody').prepend(notice);}
if(loadStatus==='backup') announce('Đã khôi phục từ bản sao lưu.');
else if(loadStatus==='corrupt') announce('Dữ liệu lưu bị lỗi. Bản lỗi vẫn được giữ lại, bắt đầu từ đầu.');
else if(loadStatus==='repaired') announce('Đã sửa một vài giá trị lưu không hợp lệ.');
if(globalThis.location?.search?.includes('capture')) {
  avatar.position.set(0,0,75);cameraYaw=0;liveWorld.minutes=840;liveWorld.weather='clear';setSky();resume();
}
if('serviceWorker' in navigator && globalThis.location?.protocol!=='file:') {
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
if(globalThis.location?.search?.includes('debug')) globalThis.__debug={
  avatar,car,camera,rig,renderer,taxiPlan:id=>makeTaxiPlan(id),taxi:()=>taxiRide?{phase:taxiRide.phase,position:taxiVehicle.group.position.clone(),pickup:taxiRide.plan.pickup,drop:taxiRide.plan.drop,fare:taxiRide.fare,reason:taxiRide.reason,speed:taxiRide.speed}:null,visualV9,reborn,scenicV11,nightCinema,tour:()=>tourProgress(profile.tour10),build:BUILD_ID,lighting:()=>solarRig.state,townhouses:()=>({...townhouseStats}),architecture:()=>({...architectureStats}),renderStats:()=>({worldFrames,previewFrames,skippedPausedFrames,skippedCappedFrames,contextLost,routeCache:routeCacheStats()}),saveStatus:()=>saveStatus,staticIndex:()=>({loaded:staticIndex.loaded,total:staticIndex.total}),quality:()=>({...quality}),view:()=>viewMode,setView,
  speed:()=>speed,setYaw:v=>{cameraYaw=v;},setKey:(c,on)=>{if(on)key.add(c);else key.delete(c);},
  setJoy:(x,z)=>{joyX=x;joyY=z;},enterState:()=>transition?transition.kind:(driving?'driving':'idle'),
  assetState:()=>assetStatus,vehicleModel:()=>playerCar.loaded,bikeRider:()=>bikeRider?.root,vehicleCatalog:models,characterModel:()=>characterModel,
  world:liveWorld,pedestrians,traffic,signals:signals09,trafficClock:()=>trafficClock,festival,cityActivity:()=>({cityActivity,seated,holdingLantern}),streamer:entityStreamer,staticChunks:()=>loadedStaticChunkCount,route:()=>currentRoute,race:()=>activeRace?{...activeRace.trial}:null,story:()=>profile.story,appearance:()=>profile.appearance,vehicle:()=>({...profile.vehicle,signal:signalMode}),health:()=>health,nightLights:()=>nightMeshes.filter(mesh=>mesh.visible&&mesh.parent).length,quickWheel:()=>!$('quickWheel').hidden,preview:()=>Boolean(previewRenderer),job:()=>job,life:()=>profile.life,home:()=>activeHome,homeRooms,retail:()=>activeRetail,retailRooms,motorRoom:()=>activeMotorRoom,motorRooms,showroom:()=>showroomView?{index:showroomView.index,loaded:showroomView.loaded,yaw:showroomView.yaw,zoom:showroomView.zoom}:null,workshop:()=>activeWorkshop,workshopRoom:()=>workshopRoom,workBeacon:()=>({visible:beacon.visible,x:beacon.position.x,z:beacon.position.z}),allowed,places:GPS_PLACES
};
entityStreamer.update((driving?car:avatar).position.x,(driving?car:avatar).position.z);syncStaticChunks();syncChunkLOD(driving?car:avatar);
updateHud(driving?car:avatar,target());
requestAnimationFrame(frame);
