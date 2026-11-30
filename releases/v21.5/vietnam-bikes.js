// Original, stylized Vietnamese street motorcycles, made for this game. No licensed logos.
export const BIKE_SPECS=[
 {name:'AB 160 • V18 Premium',kind:'ab',paintIndex:6,color:0x8e173d,price:0,max:160/3.6,acceleration:7.5,brake:10,grip:1.05,mass:115},
 {name:'Wave 110 • Trắng ngọc',kind:'wave',color:0xf3f4f4,price:0,max:110/3.6,acceleration:7,brake:9.8,grip:1.12,mass:100},
 {name:'Vision 110 • Custom',kind:'vision',paintIndex:8,color:0x287e83,price:0,max:110/3.6,acceleration:7.2,brake:10,grip:1.08,mass:105}
];
// New models are appended to the vehicle catalog; legacy indexes never move.
export const NEW_BIKE_SPECS=Object.freeze([
 {name:'Exciter 155 • Racing Blue Custom',kind:'exciter',family:'wave',color:0x164bc4,accent:0x62eaff,price:620,max:155/3.6,acceleration:8.4,brake:11,grip:1.15,mass:121,paintIndex:9},
 {name:'Winner X 150 • Crimson Track Custom',kind:'winner',family:'wave',color:0xb71832,accent:0xe4c45b,price:590,max:150/3.6,acceleration:8.2,brake:11.2,grip:1.14,mass:124,paintIndex:10},
 {name:'SH 160i • Pearl Gold Luxury',kind:'sh',family:'vision',color:0xe7e3d7,accent:0xc6a05a,price:980,max:160/3.6,acceleration:8,brake:10.8,grip:1.1,mass:134,paintIndex:11},
 {name:'Vario 160 • Stealth Violet Custom',kind:'vario',family:'vision',color:0x292334,accent:0xa779ff,price:740,max:160/3.6,acceleration:8.3,brake:11,grip:1.12,mass:117,paintIndex:12}
].map(Object.freeze));
const abScreens=new WeakMap(), waveScreens=new WeakMap(), visionScreens=new WeakMap();
const DIGITS=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
function makeABScreen(T,max=160){
 const w=128,h=56,data=new Uint8Array(w*h*4),tex=new T.DataTexture(data,w,h,T.RGBAFormat);tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestFilter;tex.colorSpace=T.SRGBColorSpace;tex.needsUpdate=true;
 const material=new T.MeshBasicMaterial({map:tex,color:0xffffff,toneMapped:false});
 const screen={data,tex,material,last:-1,max};paintABScreen(screen,0);return screen;
}
function paintABScreen(s,n){
 if(s.last===n)return false;s.last=n;const {data,tex}=s,w=128,h=56;
 const rect=(x,y,a,b,c)=>{for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++){const k=((h-1-j)*w+i)*4;data[k]=c[0];data[k+1]=c[1];data[k+2]=c[2];data[k+3]=255;}};
 rect(0,0,w,h,[8,20,30]);rect(3,3,122,2,[35,127,151]);const on=[162,244,255],off=[17,47,55];const segments={a:[4,0,19,4],b:[23,4,4,13],c:[23,21,4,13],d:[4,34,19,4],e:[0,21,4,13],f:[0,4,4,13],g:[4,17,19,4]};
 const digits=String(n).padStart(3,'0');for(let d=0;d<3;d++)for(const [key,[x,y,a,b]] of Object.entries(segments))rect(12+d*34+x,8+y,a,b,DIGITS[+digits[d]].includes(key)?on:off);
 for(let i=0;i<10;i++)rect(12+i*10,49,8,3,i<Math.ceil(n/(s.max/10))?[58,213,165]:off);tex.needsUpdate=true;return true;
}
export function updateABDashboard(root,speed){const s=abScreens.get(root);if(!s)return false;const n=Math.max(0,Math.min(999,Math.round(Math.abs(Number.isFinite(speed)?speed:0)*3.6)));return paintABScreen(s,n);}
export function updateWaveDashboard(root,speed){const s=waveScreens.get(root);if(!s)return false;const n=Math.max(0,Math.min(999,Math.round(Math.abs(Number.isFinite(speed)?speed:0)*3.6)));return paintABScreen(s,n);}
export function updateVisionDashboard(root,speed){const s=visionScreens.get(root);if(!s)return false;const n=Math.max(0,Math.min(999,Math.round(Math.abs(Number.isFinite(speed)?speed:0)*3.6)));return paintABScreen(s,n);}
export function buildVietnamBike(T,spec){
 const root=new T.Group();root.name='VietnamBike_'+spec.kind;
 const custom=NEW_BIKE_SPECS.find(b=>b.kind===spec.kind),isWave=spec.kind==='wave'||custom?.family==='wave',ab=spec.kind==='ab',r=spec.kind==='sh'?.32:isWave?.33:.285,front=-.73,rear=.70;
 const mat=(color,roughness=.55,metalness=0,name='')=>{const m=new T.MeshStandardMaterial({color,roughness,metalness});m.name=name;return m;};
 const paint=new T.MeshPhysicalMaterial({color:spec.color,roughness:.24,metalness:.38,clearcoat:1,clearcoatRoughness:.16});paint.name='Paint';const dark=mat(spec.color,.32,.35,'PaintDark');dark.color.multiplyScalar(.68);
 const black=mat(0x15181d,.78),rubber=mat(0x17191b,.94),seat=mat(0x27252b,.88),metal=mat(0xa9b7c4,.28,.8),gold=mat(isWave?0xe1e5e9:ab?0xd2dce3:0x484b50,.28,.75,'Rim'),engine=mat(0x444b53,.45,.55),trim=mat(0x212d39,.35,.4),white=mat(0xf6eee0,.25,.05),red=mat(0xb52d37,.3),amber=mat(0xf7a22d,.35);
 const parts=[];
 const mesh=(p,g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o;};
 const box=(p,m,x,y,z,w,h,d)=>mesh(p,new T.BoxGeometry(w,h,d),m,x,y,z);
 const ell=(p,m,x,y,z,w,h,d)=>{const o=mesh(p,new T.SphereGeometry(1,16,10),m,x,y,z);o.scale.set(w,h,d);return o;};
 const tube=(p,m,a,b,r1,r2=r1)=>{const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u);const o=mesh(p,new T.CylinderGeometry(r2,r1,d.length(),12),m);o.position.copy(u.add(v).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;};
 const steerParts=[];const wheels=[];for(const z of [front,rear]){const w=new T.Group();w.name='Wheel_'+(z<0?'Front':'Rear');w.position.set(0,r,z);root.add(w);wheels.push(w);
  const tireGeo=new T.TorusGeometry(r-.047,.052,14,72);const tp=tireGeo.attributes.position;for(let j=0;j<tp.count;j++){const x=tp.getX(j),y=tp.getY(j),z=tp.getZ(j),a=Math.atan2(y,x),d=Math.hypot(x,y),cross=Math.atan2(z,d-(r-.047));const tread=Math.pow(Math.max(0,Math.cos(24*a+3*Math.sin(cross*2))),12)*Math.max(0,Math.cos(cross));const dr=.003*tread;tp.setXYZ(j,x*(1-dr/d),y*(1-dr/d),z);}tireGeo.computeVertexNormals();const tire=mesh(w,tireGeo,rubber);tire.name='Tread_'+(z<0?'Front':'Rear');tire.rotation.y=Math.PI/2;
  const rim=mesh(w,new T.TorusGeometry(r-.067,.012,8,40),gold);rim.rotation.y=Math.PI/2;
  tube(w,metal,[-.058,0,0],[.058,0,0],.055);
  const spokes=ab?6:isWave?18:5;for(let i=0;i<spokes;i++){const a=i*Math.PI*2/spokes;const a2=a+.13;for(const side of [-1,1])tube(w,gold,[side*.025,Math.cos(a)*.045,Math.sin(a)*.045],[side*.028,Math.cos(a2)*(r-.072),Math.sin(a2)*(r-.072)],ab?.011:isWave?.0032:.017);}
  const discmat=metal.clone();discmat.side=T.DoubleSide;const outer=r*.48,inner=r*.23,discShape=new T.Shape();discShape.absarc(0,0,outer,0,Math.PI*2,false);const centerHole=new T.Path();centerHole.absarc(0,0,inner,0,Math.PI*2,true);discShape.holes.push(centerHole);for(let i=0;i<12;i++){const a=i*Math.PI/6,h=new T.Path();h.absarc(Math.cos(a)*r*.36,Math.sin(a)*r*.36,.007,0,Math.PI*2,true);discShape.holes.push(h);}const disk=mesh(w,new T.ShapeGeometry(discShape,20),discmat,.063,0,0);disk.name='BrakeRotor_'+(z<0?'Front':'Rear');disk.rotation.y=Math.PI/2;
 }
 // Front fork, rear shocks, frame and drivetrain.
 for(const x of [-.10,.10]){steerParts.push(tube(root,metal,[x,r,front],[x,.99,-.47],.026),tube(root,gold,[x,.40,front+.035],[x,.68,-.59],.032));tube(root,engine,[x,.38,rear],[x,.80,.40],.026);}
 tube(root,engine,[0,.37,.55],[0,.57,-.42],.07);
 ell(root,engine,0,.42,.18,.16,.17,.29);ell(root,metal,.15,.43,.24,.03,.11,.14);
 tube(root,engine,[.15,.43,.28],[.19,.37,.75],.035);
 const cover=ell(root,engine,.145,.43,isWave?.18:.49,.057,isWave?.086:.104,isWave?.115:.31);cover.name='DriveCase';cover.rotation.x=.07;
 const cap=ell(root,metal,.199,.43,isWave?.18:.68,.011,.068,.078);cap.name='DriveCover';for(let i=0;i<6;i++){let a=i*Math.PI/3;ell(root,metal,.206,.43+.057*Math.sin(a),(isWave?.18:.68)+.064*Math.cos(a),.005,.005,.005);}
 if(isWave){tube(root,engine,[.12,.38,.06],[.18,.30,.49],.023);tube(root,metal,[.18,.30,.49],[.18,.39,.92],.041);}else{tube(root,trim,[.18,.35,.40],[.19,.39,.84],.048);tube(root,metal,[.19,.37,.64],[.19,.39,.88],.035);}
 // Smoothly interpolated cross-sections: z, bottom, top, half width.
 function shell(name,m,stations,shape=1){
 // Distinct fairing silhouettes for the four fictional custom builds.
 if(custom){const shapes={
 exciter:{Wave_Cowl:[1.06,1.06,.015],Wave_Shield:[1.17,1.18,.04],Wave_Tail:[1.09,1.06,.02]},
 winner:{Wave_Cowl:[.96,1.10,.025],Wave_Shield:[1.25,1.02,.02],Wave_Tail:[.98,1.13,.025]},
 sh:{Vision_Nose:[1.13,1.14,.025],Vision_Tail:[1.12,1.09,.018],Vision_Cowl:[1.18,1.08,.035],Vision_Footboard:[1.06,1,.0]},
 vario:{Vision_Nose:[1.19,1.03,.012],Vision_Tail:[.94,1.12,.015],Vision_Cowl:[1.03,.92,.0]}};
 const v=shapes[spec.kind][name];if(v)stations=stations.map(([z,lo,hi,w])=>[z,lo+v[2],lo+(hi-lo)*v[1]+v[2],w*v[0]]);}
 const N=ab?48:40,pos=[],idx=[],rings=[],uv=[];const pow=v=>Math.sign(v)*Math.pow(Math.abs(v),shape);
 const f=(a,b,c,d,t)=>.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
 for(let k=0;k<stations.length-1;k++)for(let q=0;q<(ab?7:6);q++){const a=stations[Math.max(0,k-1)],b=stations[k],c=stations[k+1],d=stations[Math.min(stations.length-1,k+2)];const v=b.map((_,i)=>f(a[i],b[i],c[i],d[i],q/(ab?7:6)));v[0]=b[0]+(c[0]-b[0])*q/(ab?7:6);v[3]=Math.max(.006,v[3]);rings.push(v);}rings.push(stations.at(-1));
 for(const [z,lo,hi,w] of rings)for(let j=0;j<N;j++){const t=j*2*Math.PI/N;pos.push(w*pow(Math.cos(t)),(lo+hi)/2+Math.max(.006,(hi-lo)/2)*pow(Math.sin(t)),z);uv.push(j/N,(z-rings[0][0])/(rings.at(-1)[0]-rings[0][0]));}
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<N;j++){const a=i*N+j,b=i*N+(j+1)%N,c=a+N,d=b+N;idx.push(a,b,c,b,d,c);}
 for(const i of [0,rings.length-1]){const [z,lo,hi]=rings[i],c=pos.length/3;pos.push(0,(lo+hi)/2,z);uv.push(.5,i===0?0:1);for(let j=0;j<N;j++){const a=i*N+j,b=i*N+(j+1)%N;idx.push(...(i===0?[c,b,a]:[c,a,b]));}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();const o=mesh(root,g,m);o.name=name;return o;}
 const silver=mat(0xc2cad0,.3,.67),chrome=mat(0xdfe4ec,.19,.83),blue=mat(0x397de9,.24,.15),shockGold=mat(0xcaa15b,.26,.72);
 if(ab){
 shell('AB_Nose',paint,[[-.98,.64,.69,.012],[-.90,.59,.78,.072],[-.79,.55,.91,.132],[-.65,.47,1.015,.181],[-.50,.42,1.075,.197],[-.37,.44,1.02,.177],[-.24,.48,.86,.11],[-.16,.55,.70,.035]],.44);
 shell('AB_Tail',paint,[[.03,.54,.69,.052],[.21,.49,.80,.138],[.43,.51,.833,.185],[.66,.59,.865,.17],[.86,.70,.879,.127],[1.02,.79,.848,.039]],.43);
 shell('AB_Tunnel',dark,[[-.49,.39,.68,.10],[-.27,.36,.66,.14],[.10,.36,.70,.13],[.40,.43,.78,.13]],.47);
 shell('AB_CentralTrim',silver,[[-.32,.62,.68,.065],[-.16,.63,.71,.082],[.02,.65,.73,.09],[.19,.69,.77,.077],[.32,.72,.79,.04]],.60);
 shell('AB_Skirt',black,[[-.53,.32,.49,.095],[-.28,.31,.50,.178],[.17,.31,.50,.198],[.53,.40,.57,.17],[.79,.51,.62,.09]],.47);
 shell('AB_Cowl',paint,[[-.76,1.07,1.12,.018],[-.66,1.04,1.21,.135],[-.52,1.05,1.25,.188],[-.38,1.08,1.23,.17],[-.29,1.10,1.19,.10]],.49);
 shell('AB_Windscreen',trim,[[-.74,1.12,1.15,.02],[-.65,1.15,1.22,.075],[-.54,1.20,1.29,.10],[-.40,1.23,1.31,.115]],.52);
 }else if(isWave){
 shell('Wave_Cowl',paint,[[-.77,1.09,1.14,.022],[-.66,1.05,1.23,.16],[-.52,1.02,1.25,.225],[-.39,1.06,1.22,.18],[-.29,1.1,1.19,.11]],.57);
 shell('Wave_Shield',paint,[[-.66,.78,.87,.047],[-.53,.58,1.02,.12],[-.37,.55,.99,.168],[-.22,.57,.80,.096],[-.11,.59,.66,.031]],.43);
 shell('Wave_Tail',paint,[[.04,.67,.76,.045],[.24,.63,.82,.095],[.46,.61,.835,.126],[.69,.64,.865,.113],[.89,.71,.855,.065],[1.00,.75,.80,.018]],.44);
 shell('Wave_Underbone',black,[[-.35,.48,.65,.055],[-.10,.39,.58,.078],[.19,.40,.67,.088],[.48,.50,.72,.08]],.76);
 ell(root,silver,0,.42,.04,.123,.112,.16);for(let i=0;i<7;i++)box(root,engine,0,.39+i*.014,-.08,.20,.008,.12);
 }else{
 shell('Vision_Nose',paint,[[-.77,.69,.76,.018],[-.65,.56,.90,.113],[-.51,.45,1.03,.162],[-.39,.44,1.07,.175],[-.27,.50,.93,.11],[-.19,.55,.73,.045]],.67);
 shell('Vision_Tail',paint,[[.13,.53,.67,.06],[.31,.44,.83,.165],[.51,.47,.85,.203],[.72,.55,.86,.177],[.92,.65,.85,.087],[1.0,.73,.81,.025]],.72);
 shell('Vision_Footboard',black,[[-.40,.35,.49,.1],[-.21,.33,.48,.182],[.12,.33,.48,.19],[.39,.38,.56,.166]],.55);
 shell('Vision_Cowl',paint,[[-.71,1.09,1.14,.022],[-.61,1.05,1.22,.13],[-.46,1.04,1.25,.168],[-.31,1.10,1.21,.12]],.70);
 }
 // Front fender is an arched skin following the wheel instead of a solid intersecting loft.
 {const p=[],ix=[],N=30,M=12;for(let i=0;i<=N;i++){const a=-1.06+2.22*i/N;for(let j=0;j<=M;j++){const t=-1+2*j/M;const taper=.87+.13*Math.sin(Math.PI*i/N),x=t*(isWave?.067:.087)*taper,rr=r+.033+.021*(1-t*t);p.push(x,r+rr*Math.cos(a),front+rr*Math.sin(a));}}for(let i=0;i<N;i++)for(let j=0;j<M;j++){let a=i*(M+1)+j,b=a+1,c=a+M+1,d=c+1;ix.push(a,c,b,b,c,d);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const fm=paint.clone();fm.side=T.DoubleSide;fm.name='Paint';const f=mesh(root,g,fm);f.name='FrontFender';}
 shell('RearFender',black,[[rear-.19,r+.13,r+.18,.07],[rear,r+.19,r+.24,.10],[rear+.21,r+.15,r+.21,.09]],.9);
 // Procedural leather grain; tiled greyscale bump texture (no external asset).
 {const data=new Uint8Array(64*64*4);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=(y*64+x)*4;const v=128+Math.round(22*Math.sin(x*2*Math.PI/8)*Math.sin(y*2*Math.PI/8)+10*Math.sin((x+y)*2*Math.PI/4));data.set([v,v,v,255],i);}const tex=new T.DataTexture(data,64,64,T.RGBAFormat);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(4,8);tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true;seat.bumpMap=tex;seat.bumpScale=.0008;}
 shell('ContouredSeat',seat,[[isWave?-.04:.02,.78,.825,.045],[.20,.80,.86,.128],[.43,.83,.91,.153],[.65,.86,.925,.15],[.84,.87,.925,.115],[.96,.88,.905,.04]],.53);
 for(const side of [-1,1]){const x=side*(isWave?.135:.176);tube(root,silver,[x,.74,.22],[x*1.05,.82,.52],.009);tube(root,silver,[x*1.05,.82,.52],[x*.7,.85,.79],.008);
 if(ab){tube(root,silver,[side*.165,.72,-.50],[side*.179,.83,-.35],.015);tube(root,silver,[side*.179,.83,-.35],[side*.11,.91,-.23],.013);}
 if(isWave)tube(root,chrome,[side*.13,.64,.29],[side*.15,.75,.63],.008);
 box(root,metal,side*.22,.43,.20,.11,.025,.08);tube(root,shockGold,[side*.13,.44,.68],[side*.13,.70,.46],.026);}
 // Handlebar, brake levers, mirrors, instrument display.
 const beforeBar=new Set(root.children);
 tube(root,metal,[0,.96,-.39],[0,1.18,-.44],.036);
 tube(root,black,[-.29,1.18,-.45],[.29,1.18,-.45],.023);
 for(const s of [-1,1]){tube(root,rubber,[s*.21,1.18,-.45],[s*.34,1.18,-.45],.031);tube(root,metal,[s*.24,1.17,-.49],[s*.34,1.15,-.52],.009);tube(root,metal,[s*.20,1.18,-.44],[s*.31,1.36,-.40],.011);ell(root,trim,s*.32,1.36,-.40,.077,.044,.022);ell(root,metal,s*.32,1.36,-.375,.066,.035,.006);}
 ell(root,trim,0,1.17,-.48,.15,.045,.10);box(root,black,0,1.207,-.47,.14,.018,.06);
 steerParts.push(...root.children.filter(o=>!beforeBar.has(o)));
 // Project headlamp clusters onto the actual curved fairing so they do not disappear inside it.
 function facePatch(name,host,poly,m,offset=.008){
   const target=root.getObjectByName(host);target.updateMatrixWorld(true);const cast=new T.Raycaster();const pos=[],idx=[];
   const center=poly.reduce((v,p)=>[v[0]+p[0]/poly.length,v[1]+p[1]/poly.length],[0,0]);
   const project=([x,y])=>{cast.set(new T.Vector3(x,y,-3),new T.Vector3(0,0,1));const hit=cast.intersectObject(target,false)[0];return hit?[x,y,hit.point.z-offset]:null;};
   for(let k=0;k<poly.length;k++){const a=center,b=poly[k],c=poly[(k+1)%poly.length],N=5;const grid=[];
     for(let i=0;i<=N;i++){grid[i]=[];for(let j=0;j<=N-i;j++){const u=i/N,v=j/N,p=project([a[0]*(1-u-v)+b[0]*u+c[0]*v,a[1]*(1-u-v)+b[1]*u+c[1]*v]);grid[i][j]=p?pos.length/3:-1;if(p)pos.push(...p);}}
     const tri=(a,b,c)=>{if(a>=0&&b>=0&&c>=0)idx.push(a,b,c);};for(let i=0;i<N;i++)for(let j=0;j<N-i;j++){tri(grid[i][j],grid[i+1][j],grid[i][j+1]);if(j<N-i-1)tri(grid[i+1][j],grid[i+1][j+1],grid[i][j+1]);}
   }
   for(let i=0;i<idx.length;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;if((pos[b]-pos[a])*(pos[c+1]-pos[a+1])-(pos[b+1]-pos[a+1])*(pos[c]-pos[a])>0)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();m.side=T.DoubleSide;const o=mesh(root,g,m);o.name=name;return o;
 }
 // Conformal side panels: project decorative contours onto each actual fairing rather than floating plates.
 function sidePatch(name,host,poly,m,side,offset=.005){
  const target=root.getObjectByName(host);target.updateMatrixWorld(true);const ray=new T.Raycaster(),pos=[],idx=[];
  const center=poly.reduce((v,p)=>[v[0]+p[0]/poly.length,v[1]+p[1]/poly.length],[0,0]);
  function project(z,y){ray.set(new T.Vector3(side*3,y,z),new T.Vector3(-side,0,0));const hit=ray.intersectObject(target,false)[0];if(!hit)return -1;const k=pos.length/3;pos.push(hit.point.x+side*offset,y,z);return k;}
  for(let k=0;k<poly.length;k++){const b=poly[k],c=poly[(k+1)%poly.length],N=6,g=[];for(let i=0;i<=N;i++){g[i]=[];for(let j=0;j<=N-i;j++){let u=i/N,v=j/N;g[i][j]=project(center[0]*(1-u-v)+b[0]*u+c[0]*v,center[1]*(1-u-v)+b[1]*u+c[1]*v);}}const add=(a,b,c)=>{if(Math.min(a,b,c)>=0)idx.push(a,b,c);};for(let i=0;i<N;i++)for(let j=0;j<N-i;j++){add(g[i][j],g[i+1][j],g[i][j+1]);if(j<N-i-1)add(g[i+1][j],g[i+1][j+1],g[i][j+1]);}}
  for(let i=0;i<idx.length;i+=3){let a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;const nx=(pos[b+1]-pos[a+1])*(pos[c+2]-pos[a+2])-(pos[b+2]-pos[a+2])*(pos[c+1]-pos[a+1]);if(nx*side<0)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();const o=mesh(root,g,m);o.name=name;return o;
 }
 const panelMat=mat(0xaab6c1,.31,.56),insetMat=mat(0x1e252d,.4,.22),accentMat=mat(isWave?0xc3283e:ab?0xcdd6df:0xc5a16c,.25,.54),stitch=mat(0x62636a,.83);
 for(const side of [-1,1]){
   const tail=ab?'AB_Tail':isWave?'Wave_Tail':'Vision_Tail';
   sidePatch('TailInset_'+side,tail,[[.24,.68],[.46,.79],[.88,.83],[.73,.72],[.43,.64]],insetMat,side,.006);
   sidePatch('TailStripe_'+side,tail,[[.28,.71],[.53,.81],[.85,.85],[.72,.81],[.41,.71]],accentMat,side,.010);
   if(ab){sidePatch('AB_FairingRidge_'+side,'AB_Nose',[[-.84,.70],[-.68,.87],[-.48,1.015],[-.39,.98],[-.62,.85],[-.80,.68]],dark,side,.004);sidePatch('AB_SilverChevron_'+side,'AB_Nose',[[-.61,.83],[-.43,.98],[-.32,.88],[-.41,.79],[-.46,.81]],panelMat,side);sidePatch('AB_NoseVent_'+side,'AB_Nose',[[-.65,.58],[-.44,.62],[-.34,.72],[-.51,.68]],insetMat,side,.010);}
   else if(isWave){sidePatch('Wave_ShieldInset_'+side,'Wave_Shield',[[-.47,.72],[-.34,.90],[-.30,.79],[-.37,.67]],insetMat,side);sidePatch('Wave_RedGraphic_'+side,'Wave_Shield',[[-.48,.83],[-.39,.91],[-.30,.88],[-.38,.85],[-.47,.80]],accentMat,side,.012);}
   else{sidePatch('Vision_NoseTrim_'+side,'Vision_Nose',[[-.64,.75],[-.41,.99],[-.29,.85],[-.40,.60]],panelMat,side);sidePatch('Vision_GoldAccent_'+side,'Vision_Nose',[[-.56,.76],[-.43,.94],[-.36,.93],[-.42,.86],[-.53,.75]],accentMat,side,.012);for(let i=0;i<7;i++){const o=box(root,trim,side*.118,.493,-.19+i*.066,.084,.008,.015);o.name='Vision_FloorGrip_'+side+'_'+i;}}
   // Thin stitched piping follows the seat's actual surface.
   sidePatch('SeatPiping_'+side,'ContouredSeat',[[.24,.835],[.49,.875],[.79,.899],[.84,.893],[.49,.869],[.24,.829]],stitch,side,.003);
 }
 const host=ab?'AB_Nose':isWave?'Wave_Cowl':'Vision_Cowl',housing=mat(0x111b26,.24,.2),lens=mat(0xb4d8ef,.20,.15);
 const lights=[];for(const s of [-1,1]){
   const mirror=points=>points.map(([x,y])=>[s*x,y]);
   const outline=ab?[[.012,.62],[.095,.63],[.16,.76],[.17,.90],[.12,.96],[.045,.78]]:[[.008,1.105],[.13,1.09],[.16,1.17],[.13,1.20],[.015,1.20]];
   facePatch('LampHousing_'+s,host,mirror(outline),housing,.009);
   const bright=ab?[[.026,.65],[.074,.66],[.112,.74],[.10,.78],[.056,.74]]:[[.025,1.12],[.095,1.115],[.13,1.17],[.025,1.18]];
   const lamp=facePatch('Headlamp_'+s,host,mirror(bright),ab?blue.clone():lens.clone(),.018);lamp.userData.glowColor=ab||isWave?0x8fc8ff:0xffe8a7;
   if(ab)facePatch('DRL_'+s,host,mirror([[.081,.76],[.108,.82],[.145,.90],[.134,.93],[.11,.88],[.072,.79]]),white,.020);
   if(isWave)facePatch('DRL_'+s,host,mirror([[.10,1.115],[.145,1.13],[.165,1.17],[.14,1.17]]),blue,.021);
   const t=ell(root,red.clone(),s*.073,.82,.935,.064,.025,.025);t.name='Taillamp_'+s;for(const [y,z] of [[.87,-.57],[.68,.90]]){const o=ell(root,amber.clone(),s*.17,y,z,.037,.025,.021);o.name='Signal_'+s;o.userData.side=s;lights.push(o);}}
 const tailLens=ell(root,red,0,.83,.963,ab?.11:.085,.022,.018);tailLens.name='RearLens';
 const display=box(root,mat(0x193745,.28,.15),0,1.218,-.47,.115,.008,.043);display.name='InstrumentGlass';
 const dialLine=box(root,mat(0x9bc1ce,.36),0,1.223,-.47,.065,.002,.008);dialLine.name="InstrumentLine";
 box(root,white,0,.58,.93,.18,.11,.018);box(root,black,0,.58,.945,.14,.014,.005);
 // Rear passenger grab bar.
 tube(root,metal,[-.15,.87,.66],[-.12,.87,.92],.017);tube(root,metal,[-.12,.87,.92],[.12,.87,.92],.017);tube(root,metal,[.12,.87,.92],[.15,.87,.66],.017);
 if(ab){
  // Visual-only premium details: modelled footboards, gold spring appearance, lens strips and badges.
  const brushed=mat(0xdce2e6,.24,.85),candy=mat(0x351923,.37,.18),darkGlass=mat(0x122131,.13,.35),goldCoil=mat(0xd3a23c,.25,.75),lightRed=mat(0xe52936,.2,.08),led=mat(0xd5edff,.16,.15);
  const named=(o,n)=>{o.name=n;return o;};
  function curvePart(name,points,radius,material,segments=24){const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return named(mesh(root,new T.TubeGeometry(c,segments,radius,6,false),material),name);}
  for(const side of [-1,1]){
   // Layered fairing cut-lines follow projected body surfaces rather than floating boxes.
   sidePatch('AB_NoseAccent_'+side,'AB_Nose',[[-.77,.70],[-.62,.82],[-.48,.86],[-.49,.81],[-.65,.75]],candy,side,.007);
   sidePatch('AB_TailLowerInset_'+side,'AB_Tail',[[.30,.64],[.49,.73],[.82,.79],[.67,.70],[.47,.62]],candy,side,.009);
   sidePatch('AB_TailChrome_'+side,'AB_Tail',[[.39,.79],[.70,.85],[.89,.851],[.72,.833],[.40,.778]],brushed,side,.012);
   const foot=side*.158;named(box(root,black,foot,.453,-.035,.125,.035,.45),'AB_Footboard_'+side);
   for(let i=0;i<9;i++)box(root,trim,foot,.473,-.21+i*.044,.107,.006,.012);
   // Helical mesh for the visible rear suspension; only a cosmetic part of the game model.
   const start=new T.Vector3(side*.144,.44,.67),end=new T.Vector3(side*.144,.735,.47),axis=end.clone().sub(start),dir=axis.clone().normalize(),u=new T.Vector3(1,0,0),v=new T.Vector3().crossVectors(dir,u).normalize();
   const coil=[];for(let i=0;i<=96;i++){const t=i/96,a=t*Math.PI*14;coil.push(start.clone().addScaledVector(axis,t).addScaledVector(u,.038*Math.cos(a)).addScaledVector(v,.038*Math.sin(a)).toArray());}
   curvePart('AB_GoldCoil_'+side,coil,.006,goldCoil,96);named(tube(root,brushed,start.toArray(),end.toArray(),.016),'AB_ShockRod_'+side);
   named(ell(root,goldCoil,side*.18,.71,.46,.028,.056,.028),'AB_ShockReservoir_'+side);
   // Rear lamp assembly with distinct outer red outline and dark internal surround.
   const rearPts=[[side*.025,.843,1.012],[side*.072,.855,.986],[side*.113,.857,.937]];
   curvePart('Taillamp_ABStrip_'+side,rearPts,.012,lightRed.clone(),18);
   curvePart('AB_RearLampTrim_'+side,rearPts.map(([x,y,z])=>[x,y-.02,z+.003]),.009,darkGlass,18);
   // Stitched-looking seat edge, drawn as a single thin continuous mesh per side.
   curvePart('AB_SeatStitch_'+side,[[side*.08,.843,.17],[side*.14,.864,.35],[side*.15,.901,.58],[side*.13,.912,.77],[side*.08,.905,.89]],.0022,brushed);
   // Distinct digital dash and grip ribs, attached to the steering assembly below.
   for(let i=0;i<6;i++){const grip=mesh(root,new T.TorusGeometry(.031,.0018,5,16),black,side*(.23+i*.017),1.18,-.45);grip.rotation.y=Math.PI/2;steerParts.push(grip);}
   const strip=facePatch('Headlamp_ABAccent_'+side,'AB_Nose',[[side*.081,.76],[side*.108,.82],[side*.145,.90],[side*.134,.93],[side*.11,.88],[side*.072,.79]],led.clone(),.023);strip.userData.glowColor=0xd5edff;
  }
  // Sculpted exhaust cover as an original fictional shape, not a real-world modification.
  const cover=ell(root,brushed,.196,.423,.61,.042,.073,.24);cover.name='AB_ExhaustHeatShield';cover.rotation.x=.13;
  const tip=mesh(root,new T.TorusGeometry(.036,.007,8,28),brushed,.194,.404,.856);tip.name='AB_ExhaustTip';
  named(ell(root,darkGlass,.194,.404,.852,.026,.026,.009),'AB_ExhaustRecess');
  // V17.1: extra original bodywork, brake details and working in-game instrument.
  const satin=mat(0x20252b,.43,.55), titanium=mat(0x929fae,.30,.72), redCaliper=mat(0xa52c39,.32,.50);
  const carbon=mat(0x30343b,.34,.22);
  const weave=new Uint8Array(32*32*4);
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){const i=(y*32+x)*4,over=((x>>2)+(y>>2))%2,v=over?65+((x%4)*8):39+((y%4)*8);weave.set([v,v,v+4,255],i);}
  const carbonTex=new T.DataTexture(weave,32,32,T.RGBAFormat);carbonTex.wrapS=carbonTex.wrapT=T.RepeatWrapping;carbonTex.repeat.set(4,7);carbonTex.magFilter=T.LinearFilter;carbonTex.minFilter=T.LinearMipmapLinearFilter;carbonTex.generateMipmaps=true;carbonTex.colorSpace=T.SRGBColorSpace;carbonTex.needsUpdate=true;carbon.map=carbonTex;
  shell('AB_CarbonConsole',carbon,[[-.28,.681,.701,.048],[-.12,.706,.728,.065],[.06,.734,.755,.065],[.23,.770,.792,.042]],.62);
  for(const side of [-1,1]){
    sidePatch('AB_UltraFairingSlash_'+side,'AB_Nose',[[-.74,.73],[-.59,.85],[-.50,.91],[-.54,.85],[-.68,.75]],titanium,side,.014);
    sidePatch('AB_UltraSideBlade_'+side,'AB_Tail',[[.35,.67],[.60,.77],[.82,.81],[.73,.765],[.47,.68]],satin,side,.016);
    for(let i=0;i<3;i++)sidePatch('AB_VentFin_'+side+'_'+i,'AB_Nose',[[ -.59+i*.045,.625+i*.014],[-.55+i*.045,.633+i*.014],[-.53+i*.045,.652+i*.014],[-.57+i*.045,.644+i*.014]],titanium,side,.018);
    // Wheel detailing follows the existing animated wheel nodes.
    for(const wheel of wheels){const stripe=mesh(wheel,new T.TorusGeometry(r-.080,.0035,6,56),side<0?brushed:shockGold,side*.050,0,0);stripe.rotation.y=Math.PI/2;stripe.name='AB_RimPinstripe_'+side;}
    const passenger=box(root,satin,side*.228,.581,.35,.10,.025,.054);passenger.name='AB_PassengerPeg_'+side;
    for(let i=0;i<3;i++)box(root,titanium,side*.228,.596,.333+i*.016,.075,.003,.005);
    // Rounded separate grab rails replace the flat silhouette visually.
    curvePart('AB_GrabRail_'+side,[[side*.14,.872,.62],[side*.158,.897,.75],[side*.126,.899,.90]],.013,satin,18);
  }
  for(const wheel of wheels){const z=wheel.position.z;const caliper=ell(root,redCaliper,.071,r+.087,z+.065,.029,.049,.035);caliper.name='AB_Caliper_'+(z<0?'Front':'Rear');if(z<0)steerParts.push(caliper);}
  // Dark instrument housing and a DOM-free pixel display (single mesh + texture).
  const dash=box(root,darkGlass,0,1.238,-.315,.123,.009,.054);dash.name='AB_DigitalDash';steerParts.push(dash);
  const screen=makeABScreen(T);const screenMesh=mesh(root,new T.PlaneGeometry(.111,.046),screen.material,0,1.244,-.315);screenMesh.name='AB_SpeedDisplay';screenMesh.rotation.x=-Math.PI/2;steerParts.push(screenMesh);abScreens.set(root,screen);

 }
 // V17.2: original Wave show-bike detailing, visual only.
 if(isWave){
  const satin=mat(0x252931,.40,.50),anodized=mat(custom?.accent??0xb52e41,.26,.62),polish=mat(0xdde2eb,.22,.83),goldDetail=mat(0xc6a264,.28,.72),darkGlass=mat(0x111b24,.18,.3);
  const named=(o,n)=>{o.name=n;return o;};
  const curve=(name,pts,rad,m,n=24)=>named(mesh(root,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,rad,6,false),m),name);
  for(const side of [-1,1]){
   sidePatch('Wave_UltraShield_'+side,'Wave_Shield',[[-.51,.70],[-.43,.82],[-.36,.91],[-.33,.86],[-.44,.71]],polish,side,.016);
   sidePatch('Wave_UltraTail_'+side,'Wave_Tail',[[.31,.72],[.49,.79],[.76,.825],[.69,.79],[.43,.71]],anodized,side,.016);
   for(const wheel of wheels){const ring=mesh(wheel,new T.TorusGeometry(r-.078,.004,6,48),anodized,side*.047,0,0);ring.rotation.y=Math.PI/2;ring.name='Wave_RimAccent_'+side;}
   const start=new T.Vector3(side*.131,.43,.67),end=new T.Vector3(side*.131,.72,.46),axis=end.clone().sub(start),dir=axis.clone().normalize(),u=new T.Vector3(1,0,0),v=new T.Vector3().crossVectors(dir,u).normalize(),pts=[];
   for(let i=0;i<=64;i++){const t=i/64,a=t*Math.PI*12;pts.push(start.clone().addScaledVector(axis,t).addScaledVector(u,.034*Math.cos(a)).addScaledVector(v,.034*Math.sin(a)).toArray());}
   curve('Wave_ShockCoil_'+side,pts,.0055,anodized,64);
   named(tube(root,polish,start.toArray(),end.toArray(),.015),'Wave_ShockRod_'+side);
   named(ell(root,goldDetail,side*.168,.70,.47,.024,.048,.024),'Wave_ShockReservoir_'+side);
   named(box(root,satin,side*.21,.56,.36,.10,.025,.050),'Wave_PassengerPeg_'+side);
   curve('Wave_GrabRail_'+side,[[side*.13,.87,.65],[side*.147,.895,.78],[side*.105,.89,.94]],.011,polish,18);
   const led=facePatch('Headlamp_WaveAccent_'+side,'Wave_Cowl',[[side*.025,1.124],[side*.09,1.12],[side*.12,1.16],[side*.10,1.168],[side*.025,1.14]],white.clone(),.024);led.userData.glowColor=0xd5edff;
  }
  const caliper=named(ell(root,anodized,.073,r+.11,front+.07,.03,.047,.034),'Wave_Caliper_Front');steerParts.push(caliper);
  // Decorated engine covers and a stationary cosmetic drivetrain guard.
  for(const side of [-1,1]){named(ell(root,polish,side*.157,.423,.05,.022,.075,.081),'Wave_EngineCover_'+side);for(let i=0;i<5;i++)named(box(root,satin,side*.117,.395+i*.014,-.082,.027,.005,.094),'Wave_EngineFin_'+side+'_'+i);}
  const guard=named(ell(root,satin,-.104,.365,.43,.025,.048,.265),'Wave_DriveGuard');guard.rotation.x=-.08;
  const silencer=named(ell(root,polish,.18,.355,.70,.048,.052,.205),'Wave_ExhaustTrim');silencer.rotation.x=.17;
  const tip=mesh(root,new T.TorusGeometry(.030,.006,8,24),polish,.18,.39,.918);tip.name='Wave_ExhaustTip';
  named(ell(root,darkGlass,.18,.39,.918,.023,.023,.007),'Wave_ExhaustRecess');
  const dash=named(box(root,darkGlass,0,1.246,-.47,.125,.010,.055),'Wave_DigitalDash');steerParts.push(dash);
  const screen=makeABScreen(T,custom?Math.round(spec.max*3.6):110),screenMesh=mesh(root,new T.PlaneGeometry(.112,.046),screen.material,0,1.252,-.47);screenMesh.name='Wave_SpeedDisplay';screenMesh.rotation.x=-Math.PI/2;steerParts.push(screenMesh);waveScreens.set(root,screen);
 }
 // V17.3: Vision-specific premium cosmetic details and live instrument.
 if(!ab&&!isWave){
  const champagne=mat(custom?.accent??0xd2b479,.28,.72),satin=mat(0x252a30,.43,.5),polished=mat(0xc7d3db,.23,.76),redCaliper=mat(0xb12c38,.32,.52),darkGlass=mat(0x101a22,.2,.3),thread=mat(0xb99e76,.75);
  const named=(o,n)=>{o.name=n;return o;};
  const curve=(name,pts,rad,m,n=24)=>named(mesh(root,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),n,rad,6,false),m),name);
  for(const side of [-1,1]){
   sidePatch('Vision_UltraNose_'+side,'Vision_Nose',[[-.58,.65],[-.47,.72],[-.34,.88],[-.37,.91],[-.49,.76]],champagne,side,.016);
   sidePatch('Vision_UltraTail_'+side,'Vision_Tail',[[.34,.57],[.55,.62],[.79,.72],[.86,.76],[.60,.66],[.38,.61]],champagne,side,.013);
   sidePatch('Vision_SeatSeam_'+side,'ContouredSeat',[[.24,.845],[.43,.882],[.64,.899],[.82,.902],[.64,.895],[.43,.878]],thread,side,.004);
   for(const w of wheels){const ring=mesh(w,new T.TorusGeometry(r-.078,.0035,6,48),champagne,side*.048,0,0);ring.rotation.y=Math.PI/2;ring.name='Vision_RimAccent_'+side;}
   const start=new T.Vector3(side*.131,.43,.67),end=new T.Vector3(side*.131,.72,.46),axis=end.clone().sub(start),dir=axis.clone().normalize(),u=new T.Vector3(1,0,0),v=new T.Vector3().crossVectors(dir,u).normalize(),pts=[];
   for(let i=0;i<=60;i++){const t=i/60,a=t*Math.PI*12;pts.push(start.clone().addScaledVector(axis,t).addScaledVector(u,.033*Math.cos(a)).addScaledVector(v,.033*Math.sin(a)).toArray());}
   curve('Vision_ShockCoil_'+side,pts,.0055,champagne,60);
   named(tube(root,polished,start.toArray(),end.toArray(),.013),'Vision_ShockRod_'+side);
   named(ell(root,satin,side*.171,.70,.46,.021,.045,.024),'Vision_ShockReservoir_'+side);
   curve('Vision_GrabRail_'+side,[[side*.145,.88,.64],[side*.155,.897,.76],[side*.11,.89,.94]],.012,polished,18);
   named(box(root,satin,side*.214,.55,.35,.075,.022,.055),'Vision_PassengerPeg_'+side);
   const led=facePatch('Headlamp_VisionAccent_'+side,'Vision_Cowl',[[side*.024,1.19],[side*.09,1.185],[side*.12,1.17],[side*.09,1.177],[side*.024,1.18]],white.clone(),.025);led.userData.glowColor=0xd5edff;
  }
  const caliper=named(ell(root,redCaliper,.071,r+.09,front+.065,.028,.045,.032),'Vision_Caliper_Front');steerParts.push(caliper);
  const drive=named(ell(root,polished,.199,.433,.57,.013,.068,.13),'Vision_DriveTrim');drive.rotation.x=.07;
  const exhaust=named(ell(root,satin,.211,.38,.69,.032,.049,.16),'Vision_ExhaustShield');exhaust.rotation.x=.12;
  const tip=mesh(root,new T.TorusGeometry(.026,.006,8,24),polished,.19,.39,.886);tip.name='Vision_ExhaustTip';
  named(ell(root,darkGlass,.19,.39,.886,.019,.019,.007),'Vision_ExhaustRecess');
  const dash=named(box(root,darkGlass,0,1.248,-.46,.125,.012,.057),'Vision_DigitalDash');steerParts.push(dash);
  const screen=makeABScreen(T,custom?Math.round(spec.max*3.6):110),screenMesh=mesh(root,new T.PlaneGeometry(.112,.046),screen.material,0,1.255,-.46);screenMesh.name='Vision_SpeedDisplay';screenMesh.rotation.x=-Math.PI/2;steerParts.push(screenMesh);visionScreens.set(root,screen);
 }
 // Additional game-only custom fairing accents, wheel details and individual silhouettes.
 if(custom){
 const prefix=spec.kind,accent=mat(custom.accent,.26,.65),carbon=mat(0x22242a,.48,.4),lampMat=mat(0xd9f3ff,.21,.1);
 const named=(o,n)=>{o.name=prefix+'_'+n;return o;};
 for(const side of [-1,1]){
  const host=isWave?'Wave_Shield':'Vision_Nose';
  const coords=isWave?[[-.52,.68],[-.42,.88],[-.32,.94],[-.34,.85],[-.45,.73]]:[[-.63,.72],[-.48,.96],[-.33,.90],[-.40,.78],[-.52,.67]];
  sidePatch(prefix+'_CustomGraphic_'+side,host,coords,accent,side,.022);
  sidePatch(prefix+'_CarbonInset_'+side,isWave?'Wave_Tail':'Vision_Tail',[[.36,.72],[.56,.80],[.80,.82],[.66,.77],[.43,.70]],carbon,side,.022);
  for(const w of wheels){const o=named(mesh(w,new T.TorusGeometry(r-.091,.004,6,40),accent,side*.039,0,0),'WheelPinstripe_'+side);o.rotation.y=Math.PI/2;}
  const grip=named(mesh(root,new T.TorusGeometry(.032,.004,6,18),accent,side*.335,1.18,-.45),'BarEnd_'+side);grip.rotation.y=Math.PI/2;steerParts.push(grip);
  const peg=named(box(root,accent,side*.215,.44,.19,.065,.012,.052),'PegTrim_'+side);
  if(prefix==='exciter'||prefix==='winner'){const o=named(ell(root,carbon,side*.12,.56,-.11,.047,.065,.14),'EngineSideCover_'+side);o.rotation.x=prefix==='exciter'?.25:-.18;}
  else {const o=named(ell(root,accent,side*.161,.60,.45,.017,.037,.17),'SideGarnish_'+side);o.rotation.x=prefix==='sh'?.12:-.19;}
 }
 if(prefix==='sh'){const screen=named(ell(root,new T.MeshPhysicalMaterial({color:0x486574,transparent:true,opacity:.64,roughness:.16,depthWrite:false}),0,1.36,-.49,.145,.16,.025),'TouringScreen');screen.rotation.x=-.25;steerParts.push(screen);}
 if(prefix==='vario'){const visor=named(ell(root,carbon,0,1.25,-.56,.13,.033,.105),'SportVisor');steerParts.push(visor);}
 }
 // Steering pivot: front fork, front wheel, fender and controls rotate together.
 const steering=new T.Group();steering.name="SteeringAssembly";steering.position.set(0,r,front);root.add(steering);root.updateMatrixWorld(true);
 steerParts.push(root.getObjectByName("FrontFender"),...root.children.filter(o=>/^(AB_Cowl|AB_Windscreen|Wave_Cowl|Vision_Cowl|InstrumentGlass|InstrumentLine)$/.test(o.name)),wheels[0]);
 if(!ab)steerParts.push(...root.children.filter(o=>/^(LampHousing_|Headlamp_|DRL_)/.test(o.name)));
 for(const part of new Set(steerParts))if(part)steering.attach(part);
 for(const side of [-1,1]){const grip=new T.Object3D();grip.name="Grip_"+side;grip.position.set(side*.28,1.18-r,-.45-front);steering.add(grip);}
 // Non-rendering contact anchors for the animated rider's shoes.
 for(const side of [-1,1]){const foot=new T.Object3D();foot.name='DriverFoot_'+side;foot.position.set(side*(isWave?.22:.16),isWave?.48:.52,isWave?.20:-.07);root.add(foot);}
 // Batch static geometry per material, while keeping wheels and emissive lights independent.
 function batch(parent){const groups=new Map();for(const o of parent.children.slice()){if(!o.isMesh||o.name)continue;if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(o);}
 for(const [m,list] of groups){if(list.length<2)continue;const pos=[],nor=[];for(const o of list){o.updateMatrix();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);for(const n of g.attributes.position.array)pos.push(n);for(const n of g.attributes.normal.array)nor.push(n);g.dispose();o.geometry.dispose();parent.remove(o);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));mesh(parent,g,m);}}
 batch(root);batch(steering);wheels.forEach(batch);
 root.userData={kind:spec.kind,wheelRadius:r,seatY:.86,signals:lights};return {root,wheels};
}

// Presentation-only steering and banking; collision/vehicle movement remain unchanged.
export function poseVietnamBike(T,root,input,speed,dt,bank=null){
 if(!root?.userData?.kind)return;const steering=root.getObjectByName('SteeringAssembly');
 const turn=T.MathUtils.clamp(input,-1,1);const amount=.44-.20*Math.min(1,Math.abs(speed)/12);
 if(steering)steering.rotation.y=T.MathUtils.damp(steering.rotation.y,-turn*amount,12,dt);
 root.rotation.z=T.MathUtils.damp(root.rotation.z,bank??(-turn*.18*Math.min(1,Math.abs(speed)/5)),8,dt);
}

// Import contract: metres, Y up, forward -Z, wheel axles local X, ground Y=0.
export function prepareImportedBike(T,source,spec){
 const root=new T.Group();const model=source.clone(true);root.add(model);root.updateMatrixWorld(true);
 const find=n=>model.getObjectByName(n);const front=find('Wheel_Front'),rear=find('Wheel_Rear'),steering=find('SteeringAssembly'),left=find('Grip_-1'),right=find('Grip_1');
 if(![front,rear,steering,left,right].every(Boolean))throw Error('Thiếu node xe');
 const desc=(a,b)=>{for(let n=a;n;n=n.parent)if(n===b)return true;return false;};
 if(![front,left,right].every(x=>desc(x,steering))||desc(rear,steering))throw Error('Cấu trúc cụm lái không đúng');
 const f=front.getWorldPosition(new T.Vector3()),r=rear.getWorldPosition(new T.Vector3()),l=left.getWorldPosition(new T.Vector3()),h=right.getWorldPosition(new T.Vector3());
 if(!(f.z<r.z&&r.z-f.z>.85&&r.z-f.z<1.7&&f.y>.18&&f.y<.45&&Math.abs(f.y-r.y)<.1&&l.x<h.x&&h.x-l.x>.35&&h.x-l.x<.85&&l.y>.85&&l.y<1.45&&h.y>.85&&h.y<1.45))throw Error('Sai hướng hoặc tỷ lệ xe / ghi đông');
 const bounds=new T.Box3().setFromObject(model),size=bounds.getSize(new T.Vector3());
 if(!(size.z>1.4&&size.z<2.5&&size.x>.35&&size.x<1.1&&size.y>.8&&size.y<1.65&&Math.abs(bounds.min.y)<.15))throw Error('Xe phải dùng mét và đứng trên mặt đất');
 model.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();for(const m of (Array.isArray(o.material)?o.material:[o.material])){if(/^Paint(?:\.\d+)?$/.test(m.name)&&m.color)m.userData.originalPaint=m.color.getHex();}o.userData.sharedBikeAsset=true;if(o.name==='Signal_-1'||o.name.startsWith('Signal_L'))o.userData.side=-1;if(o.name==='Signal_1'||o.name.startsWith('Signal_R'))o.userData.side=1;});
 root.userData={kind:spec.kind,wheelRadius:f.y,seatY:.86,imported:true};return {root,wheels:[front,rear]};
}
