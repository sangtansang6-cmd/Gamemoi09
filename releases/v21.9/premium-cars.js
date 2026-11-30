// User-supplied, locally bundled assets. The adapted GLBs retain their source metadata and textures.
export const BUGATTI_SPEC=Object.freeze({name:'Bugatti Eisenberg',supercar:'bugatti',color:0xaa1924,paintIndex:1,price:0,max:400/3.6,acceleration:10.1,brake:15.2,grip:.93,mass:1500});
export const PREMIUM_CARS=Object.freeze({
 aquila:{path:'assets/vehicles/lamborghini-aventador.glb',title:'Lamborghini Aventador LP750-4 SV',wheelRadius:.3464342653,author:'Hari',license:'CC BY 4.0'},
 rosso:{path:'assets/vehicles/ferrari-laferrari.glb',title:'Ferrari LaFerrari 2014',wheelRadius:.3388468449,author:'Ddiaz Design',license:'CC BY-NC-SA 4.0'},
 bugatti:{path:'assets/vehicles/bugatti-eisenberg.glb',title:'Bugatti Eisenberg',wheelRadius:0.3509573132759849,author:'Unknown',license:'Unverified — user-supplied'}
});
export function preparePremiumCar(T,scene,kind){
 const spec=PREMIUM_CARS[kind];if(!spec)throw Error('Không có xe GLB');
 const wheels=['FL','FR','RL','RR'].map(k=>scene.getObjectByName('Wheel_'+k)),steering=['FL','FR'].map(k=>scene.getObjectByName('Steer_'+k));
 if(wheels.some(x=>!x)||steering.some(x=>!x)||wheels[0].parent!==steering[0]||wheels[1].parent!==steering[1])throw Error('Thiếu cụm bánh xe');
 scene.updateMatrixWorld(true);const box=new T.Box3().setFromObject(scene),size=box.getSize(new T.Vector3());
 if(!(size.z>4&&size.z<5.5&&size.x>1.6&&size.x<2.6&&size.y>.9&&size.y<1.5&&Math.abs(box.min.y)<.03))throw Error('Tỷ lệ GLB không hợp lệ');
 scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;for(const m of (Array.isArray(o.material)?o.material:[o.material])){
 if((kind==='aquila'&&/^Body_Colour(?:$|_sv_colour)/.test(m.name))||(kind==='rosso'&&m.name==='uv1MAT_Carpaint_Red1')||(kind==='bugatti'&&m.name==='material_39')){m.userData.originalPaint=m.color.getHex();m.name='Paint';m.roughness=kind==='bugatti'?.34:Math.max(.16,m.roughness);if(kind==='bugatti')m.metalness=.18;}
 if('envMapIntensity'in m)m.envMapIntensity=1.15;
 }if(o.name.startsWith('Signal_L_'))o.userData.side=-1;if(o.name.startsWith('Signal_R_'))o.userData.side=1;
 });
 scene.name='Premium_'+kind;scene.userData={supercar:kind,professionalAsset:true,ownedGeometry:true,premiumLocal:true,wheelRadius:spec.wheelRadius,steering,credit:spec.author+' · '+spec.license};return {root:scene,wheels};
}
export async function fetchPremiumBytes(path,fetcher=globalThis.fetch){let last;for(const url of [path,path+'?asset=v151']){try{const response=await fetcher(url,{credentials:'same-origin',cache:url===path?'default':'reload'});if(!response.ok)throw Error('HTTP '+response.status);const bytes=await response.arrayBuffer();if(bytes.byteLength<20)throw Error('Tệp GLB rỗng hoặc bị cắt');const view=new DataView(bytes);if(view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2||view.getUint32(8,true)!==bytes.byteLength)throw Error('Tệp phản hồi không phải GLB hợp lệ');return bytes;}catch(e){last=e;}}throw Error('Thiếu hoặc lỗi tài nguyên '+path+' · '+last?.message+' · kiểm tra bản Web Build trên máy chủ.');}
export async function loadPremiumCar(T,kind){const spec=PREMIUM_CARS[kind];if(!spec)throw Error('Không có xe GLB');const {GLTFLoader}=await import('./addons/loaders/GLTFLoader.js');const bytes=await fetchPremiumBytes(spec.path);const gltf=await new GLTFLoader().parseAsync(bytes,'');try{return preparePremiumCar(T,gltf.scene,kind);}catch(e){disposePremiumCar(gltf.scene);throw e;}}
export function disposePremiumCar(root){const geos=new Set(),mats=new Set(),tex=new Set();root.traverse(o=>{if(!o.isMesh)return;geos.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m)mats.add(m);});for(const m of mats){for(const [k,v] of Object.entries(m))if(k!=='envMap'&&v?.isTexture)tex.add(v);m.dispose();}for(const g of geos)g?.dispose();const images=new Set();for(const t of tex){if(t.image?.close)images.add(t.image);t.dispose();}for(const i of images)i.close();}
