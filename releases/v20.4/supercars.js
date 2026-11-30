import {rigProceduralDoors} from './vehicle-animation.js';
// Original fictional road-going supercars. No external geometry or brand affiliation.
export const SUPERCAR_SPECS=[
 {name:'Lamborghini Aventador LP750-4 SV',supercar:'aquila',color:0xc41a22,paintIndex:1,price:0,max:350/3.6,acceleration:10.2,brake:15.5,grip:.94,mass:1510},
 {name:'Ferrari LaFerrari 2014',supercar:'rosso',color:0xb94f4a,paintIndex:1,price:0,max:350/3.6,acceleration:10,brake:15.2,grip:.93,mass:1480}
];
// Original stylized in-game concepts; fictional handling, prices and synthetic audio.
export const LUXURY_CAR_SPECS=Object.freeze([
 {name:'Mercedes-AMG GT 63 · Obsidian Custom',supercar:'amg',color:0x202831,paintIndex:13,price:2200,max:290/3.6,acceleration:9.2,brake:14.2,grip:.88,mass:1890,accent:0xc6a76a,spokes:12},
 {name:'BMW M4 Competition · Violet Widebody',supercar:'m4',color:0x593c91,paintIndex:14,price:1980,max:280/3.6,acceleration:9.5,brake:14.8,grip:.91,mass:1720,accent:0x9ca7b2,spokes:10},
 {name:'Porsche 911 GT3 RS · Arctic Track',supercar:'gt3',color:0xe7e9e9,paintIndex:15,price:2900,max:310/3.6,acceleration:10.4,brake:15.5,grip:.96,mass:1490,accent:0xd33342,spokes:10},
 {name:'Audi R8 V10 · Azure Carbon',supercar:'r8',color:0x246ba9,paintIndex:16,price:2600,max:320/3.6,acceleration:10.1,brake:15.0,grip:.93,mass:1630,accent:0x4e5159,spokes:5}
].map(Object.freeze));
// [longitudinal position, half width, hood/deck height, shoulder height]
const DESIGN={
 amg:{stations:[[-2.19,.83,.64,.57],[-1.95,.98,.75,.72],[-1.38,1.03,.88,.84],[-.70,.98,.87,.79],[.0,.94,.83,.78],[.65,.98,.87,.83],[1.35,1.02,.90,.85],[1.90,.96,.79,.74],[2.16,.84,.72,.65]],cabin:[[-.72,.73,.84],[-.32,.71,1.25],[.15,.70,1.39],[.60,.69,1.36],[1.12,.72,1.13],[1.58,.72,.85]]},
 m4:{stations:[[-2.19,.85,.72,.66],[-1.95,1.0,.79,.75],[-1.38,1.06,.91,.87],[-.65,1.00,.87,.80],[0,.99,.84,.80],[.65,1.04,.90,.85],[1.35,1.09,.92,.87],[1.95,1.02,.84,.78],[2.16,.93,.79,.72]],cabin:[[-.92,.75,.86],[-.46,.72,1.31],[.0,.70,1.43],[.55,.69,1.39],[1.0,.71,1.20],[1.43,.74,.86]]},
 gt3:{stations:[[-2.19,.72,.53,.45],[-1.94,.96,.64,.62],[-1.38,1.02,.89,.85],[-.72,.98,.75,.70],[0,.94,.76,.69],[.68,1.04,.84,.80],[1.35,1.08,.93,.89],[1.93,1.02,.85,.79],[2.16,.88,.75,.67]],cabin:[[-1.0,.71,.76],[-.55,.68,1.20],[-.08,.66,1.37],[.36,.68,1.35],[.85,.72,1.19],[1.50,.78,.85]]},
 r8:{stations:[[-2.19,.75,.54,.46],[-1.94,.96,.63,.60],[-1.38,1.04,.81,.78],[-.72,1.02,.77,.71],[0,.97,.74,.68],[.68,1.04,.82,.77],[1.35,1.08,.89,.84],[1.93,1.02,.81,.73],[2.16,.92,.72,.66]],cabin:[[-1.15,.74,.76],[-.65,.70,1.13],[-.22,.68,1.26],[.22,.70,1.29],[.70,.73,1.12],[1.14,.79,.84]]},
 aquila:{stations:[[-2.19,.72,.49,.38],[-2.06,.94,.55,.52],[-1.78,1.01,.65,.63],[-1.38,1.04,.86,.82],[-.85,.99,.78,.69],[-.25,.95,.72,.65],[.48,1.01,.76,.68],[1.18,1.055,.86,.82],[1.65,1.05,.85,.80],[2.01,.99,.72,.67],[2.16,.89,.67,.59]],cabin:[[-.99,.73,.78],[-.53,.70,1.10],[-.15,.69,1.21],[.32,.68,1.22],[.74,.70,1.09],[1.18,.74,.83]],crease:.78},
 rosso:{stations:[[-2.19,.66,.46,.36],[-2.02,.88,.58,.53],[-1.72,.98,.69,.67],[-1.36,1.02,.85,.82],[-.82,.96,.77,.65],[-.20,.91,.72,.62],[.45,.99,.75,.68],[1.15,1.05,.86,.82],[1.65,1.045,.84,.80],[2.03,.92,.74,.64],[2.16,.79,.66,.55]],cabin:[[-1.04,.70,.77],[-.60,.66,1.10],[-.16,.64,1.24],[.35,.65,1.22],[.74,.70,1.06],[1.20,.74,.83]],crease:.49}
};
export function buildSupercar(T,spec){
 const d=DESIGN[spec.supercar==='bugatti'?'rosso':spec.supercar];if(!d)throw Error('Unknown supercar');
 const root=new T.Group();root.name='Supercar_'+spec.supercar;root.userData={supercar:spec.supercar,ownedGeometry:true,wheelRadius:.36};
 const mat=(name,color,roughness,metalness=0,extra={})=>new T.MeshPhysicalMaterial({name,color,roughness,metalness,...extra});
 const paint=mat('Paint',spec.color,.24,.64,{clearcoat:1,clearcoatRoughness:.13}),glass=mat('Glass',0x172735,.14,.47),rubber=mat('Rubber',0x10141a,.88),trim=mat('Carbon',0x14191e,.42,.28),alloy=mat('Alloy',0x9ca8b3,.26,.82),disc=mat('BrakeDisc',0x85878b,.42,.77),caliper=mat('Caliper',0xba3031,.45,.2),lamp=mat('Lamp',0xf7f5e7,.24,.12),tail=mat('Tail',0xc62035,.3,.18),amber=mat('Signal',0xf1a347,.3,.1);
 const mesh=(g,m,name,parent=root)=>{const o=new T.Mesh(g,m);o.name=name;o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
 const box=(x,y,z,w,h,l,m,name,parent=root)=>{const o=mesh(new T.BoxGeometry(w,h,l),m,name,parent);o.position.set(x,y,z);return o;};
 const surface=(rows,cols,point,m,name,parent=root,flip=false)=>{const p=[],idx=[];for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++)p.push(...point(i/rows,j/cols));for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*(cols+1)+j,b=a+cols+1;if(flip)idx.push(a,b,a+1,b,b+1,a+1);else idx.push(a,a+1,b,b,a+1,b+1);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return mesh(g,m,name,parent);};
 const section=(list,z)=>{let i=0;while(i<list.length-2&&z>list[i+1][0])i++;const a=list[i],b=list[i+1],t=T.MathUtils.clamp((z-a[0])/(b[0]-a[0]),0,1);return a.map((x,k)=>T.MathUtils.lerp(x,b[k],t));};
 const wheelsZ=[-1.38,1.35];const arch=z=>Math.max(.22,...wheelsZ.map(w=>Math.abs(z-w)<.438?.36+Math.sqrt(Math.max(0,.438**2-(z-w)**2)):.22));
 // Longitudinal loft with open lower wheel arches, not a solid box intersecting tires.
 const bodyPoint=(z,v)=>{const [,w,h,s]=section(d.stations,z),a=v*Math.PI-Math.PI/2,f=Math.abs(Math.sin(a)),edge=Math.max(.22,arch(z)),y=h+(s-h)*Math.pow(f,2.1);return [Math.sin(a)*w,y,z];};
 surface(96,24,(u,v)=>bodyPoint(-2.19+4.35*u,v),paint,'HoodAndDeck',root,true);
 for(const side of [-1,1]){
  surface(96,8,(u,v)=>{const z=-2.19+4.35*u,[,w,,s]=section(d.stations,z);return [side*(w-.045*v+.022*Math.sin(v*Math.PI)),T.MathUtils.lerp(s,Math.min(s-.012,arch(z)),v),z];},paint,'Fender_'+side,root,side>0);
  surface(55,3,(u,v)=>{const z=-.87+1.72*u,[,w,,]=section(d.stations,z);return [side*(w-.055+v*.06),.22+.07*v,z];},trim,'SideSkirt_'+side,root,side<0);
  // Wheel well lip follows the arch and is open at the bottom.
  for(const zc of wheelsZ){const [,w]=section(d.stations,zc);surface(28,3,(u,v)=>{const a=Math.PI*u,r=.438+.012*v,z=zc+Math.cos(a)*r,[,width,,shoulder]=section(d.stations,z);return [side*(width-.025+v*.012),Math.min(shoulder-.012,.36+Math.sin(a)*r),z];},trim,'ArchLiner');}
 }
 // close nose/tail using the same loft boundary
 for(const z of [-2.19,2.16])surface(1,24,(u,v)=>{const p=bodyPoint(z,v);return [p[0],T.MathUtils.lerp(.25,p[1],u),z];},paint,'EndCap',root,z<0);
 // cabin surfaces: panoramic glass, with a separate sculpted paint roof panel.
 const cabPoint=(z,v)=>{const [,w,h]=section(d.cabin,z);const a=(v-.5)*Math.PI;return [Math.sin(a)*w,.735+(h-.735)*Math.pow(Math.cos(a),.62),z];};
 const doubleSided=[paint,glass,trim,lamp,tail,amber];doubleSided.forEach(m=>m.side=T.DoubleSide);
 surface(36,24,(u,v)=>cabPoint(d.cabin[0][0]+(d.cabin.at(-1)[0]-d.cabin[0][0])*u,v),glass,'PanoramicGlass',root,true);
 surface(20,18,(u,v)=>{const p=cabPoint(-.38+u*.98,.22+v*.56);p[1]+=.016;return p;},spec.accent?trim:paint,'RoofPanel',root,true);
 // thin pillars, seams, mirrors, vents and distinct light signatures.
 function tube(points,r,m,name,parent=root){const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(new T.TubeGeometry(path,Math.max(6,points.length*4),r,5,false),m,name,parent);}
 function poly(points,m,name){const p=points.flat(),idx=[];for(let i=1;i<points.length-1;i++)idx.push(0,i,i+1);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return mesh(g,m,name);}
 for(const s of [-1,1]){
  tube([cabPoint(-.64,s<0?.10:.90),cabPoint(-.46,s<0?.23:.77),cabPoint(-.36,s<0?.29:.71)],.035,paint,'APillar');
  tube([cabPoint(.56,s<0?.29:.71),cabPoint(.83,s<0?.18:.82),cabPoint(1.06,s<0?.05:.95)],.038,paint,'CPillar');
  const seam=[[-.76,.67],[-.58,.33],[.54,.32],[.74,.65]].map(([z,y])=>[s*(section(d.stations,z)[1]-.01),y,z]);tube(seam,.012,trim,'DoorSeam_'+s);
  box(s*.976,.69,.14,.025,.037,.18,trim,'DoorHandle');
  const mirror=mesh(new T.SphereGeometry(1,16,10),paint,'Mirror_'+s);mirror.scale.set(.16,.062,.10);mirror.position.set(s*.98,.94,-.57);
  tube([[s*.67,.84,-.60],[s*.87,.91,-.60],[s*.98,.93,-.57]],.035,trim,'MirrorStem');
  const onHood=(x,z,dy=.012)=>{const [,w]=section(d.stations,z);const p=bodyPoint(z,.5+Math.asin(T.MathUtils.clamp(x/w,-1,1))/Math.PI);p[1]+=dy;return p;};
  if(spec.accent){
   const round=spec.supercar==='gt3';const pts=round?Array.from({length:24},(_,k)=>[.75+.135*Math.cos(k*Math.PI/12),-1.83+.22*Math.sin(k*Math.PI/12)]):spec.supercar==='m4'?[[.47,-2.10],[.87,-2.03],[.97,-1.81],[.64,-1.85]]:spec.supercar==='amg'?[[.39,-2.13],[.85,-2.02],[.93,-1.76],[.62,-1.91]]:[[.46,-2.11],[.90,-2.00],[.99,-1.70],[.63,-1.90]];poly(pts.map(([x,z])=>onHood(s*x,z,.024)),lamp.clone(),'Headlamp_'+s);
   if(!round)tube(pts.slice(0,3).map(([x,z])=>onHood(s*x,z,.047)),.012,lamp,'DRL');
   if(spec.supercar==='r8')poly([[s*.985,.34,.25],[s*1.04,.74,.65],[s*1.065,.80,1.15],[s*1.045,.34,1.03]],trim,'SideBlade_'+s);
  }else if(spec.supercar==='aquila'){
   const pts=[[.44,-2.09],[.78,-2.04],[.91,-1.79],[.65,-1.89]].map(([x,z])=>onHood(s*x,z));poly(pts,lamp.clone(),'Headlamp_'+s);
   tube([[.45,-2.08],[.77,-2.03],[.90,-1.80]].map(([x,z])=>onHood(s*x,z,.026)),.016,lamp,'DRL');
   poly([[s*.966,.36,.46],[s*1.025,.64,.74],[s*1.048,.76,1.14],[s*1.032,.36,1.03]],trim,'SideIntake');
   for(let j=0;j<3;j++){const z=.83+j*.13;poly([[s*.24,z],[s*.65,z],[s*.63,z+.064],[s*.24,z+.064]].map(([x,z])=>onHood(x,z,.012)),trim,'EngineVent');}
  }else{
   const pts=[[.59,-2.02],[.83,-1.98],[.94,-1.56],[.78,-1.61]].map(([x,z])=>onHood(s*x,z));poly(pts,lamp.clone(),'Headlamp_'+s);
   tube([[.60,-2.02],[.81,-1.91],[.91,-1.63]].map(([x,z])=>onHood(s*x,z,.025)),.018,lamp,'DRL');
   poly([[s*.953,.33,.57],[s*.995,.51,.62],[s*1.055,.68,1.16],[s*1.045,.35,1.09]],trim,'SideIntake');
  }
  const sig=box(s*.57,.39,-2.20,.17,.027,.022,amber.clone(),'Signal_'+s);sig.userData.side=s;
  if(spec.supercar==='rosso'){for(let i=0;i<2;i++){const l=mesh(new T.CylinderGeometry(.087,.087,.035,24),tail.clone(),'Taillamp_'+s+'_'+i);l.rotation.x=Math.PI/2;l.position.set(s*(.51+i*.22),.59,2.17);}}
  else {poly([[s*.28,.58,2.165],[s*.82,.59,2.165],[s*.88,.66,2.165],[s*.36,.64,2.165]],tail.clone(),'Taillamp_'+s);}
  box(s*.77,.31,2.17,.35,.13,.045,trim,'RearVent');
  for(let k=0;k<4;k++)box(s*(.63+k*.075),.31,2.20,.025,.10,.035,alloy,'VentFin');
 }
 box(0,.29,-2.20,1.52,.11,.055,trim,'FrontSplitter');box(0,.34,-2.225,.67,.12,.028,trim,'CenterIntake');box(0,.29,2.18,1.24,.16,.09,trim,'Diffuser');
 for(let i=-2;i<=2;i++)box(i*.21,.25,2.22,.035,.17,.18,trim,'DiffuserFin');
 box(0,.49,2.186,.42,.105,.022,alloy,'Plate');
 if(spec.accent){
  const accent=mat('CustomAccent',spec.accent,.25,.72);const style=spec.supercar;
  if(style==='amg'){box(0,.53,-2.218,1.22,.37,.045,trim,'PanamericanaGrille');for(let i=-7;i<=7;i++)box(i*.078,.53,-2.249,.022,.32,.018,accent,'GrilleBar');}
  if(style==='m4'){for(const s of [-1,1]){const g=mesh(new T.SphereGeometry(1,24,12),trim,'TwinGrille');g.scale.set(.23,.24,.055);g.position.set(s*.26,.51,-2.21);for(let i=-2;i<=2;i++)box(s*.26,.51+i*.07,-2.27,.33,.018,.014,alloy,'GrilleSlat');}}
  if(style==='r8'){box(0,.45,-2.23,1.27,.30,.05,trim,'WideGrille');for(let i=-5;i<=5;i++)box(i*.103,.45,-2.263,.019,.24,.018,alloy,'GrilleSlat');}
  if(style==='gt3'){for(const s of [-1,1]){box(s*.64,.91,1.54,.075,.29,.17,trim,'WingMount');box(s*.85,1.29,1.77,.065,.19,.48,accent,'WingEndplate');}box(0,1.29,1.76,1.78,.085,.49,trim,'GT3TrackWing');box(0,1.34,1.89,1.70,.028,.08,accent,'WingAccent');}
  else {box(0,.88,1.99,1.47,.055,.22,trim,'CustomDeckSpoiler');}
  for(const s of [-1,1]){box(s*.95,.24,0,.10,.05,1.6,accent,'CustomSillAccent');const sig=box(s*.80,.69,2.18,.18,.035,.025,amber.clone(),'Signal_Rear_'+s);sig.userData.side=s;for(const x of [.66,.81]){const tip=mesh(new T.TorusGeometry(.062,.014,8,20),alloy,'ExhaustTip');tip.position.set(s*x,.30,2.235);}}
 }

 const wheelRadius=.36,wheels=[],steering=[];
 for(const end of [-1,1])for(const side of [-1,1]){const pivot=new T.Group();pivot.position.set(side*.855,.36,end<0?wheelsZ[0]:wheelsZ[1]);root.add(pivot);if(end<0)steering.push(pivot);
  const wheel=new T.Group();wheel.name='Wheel_'+(end<0?'F':'R')+(side<0?'L':'R');pivot.add(wheel);wheels.push(wheel);
  // Lathe tire cross-section oriented along X; visible sidewalls and round shoulders.
  const profile=[[.245,-.132],[.309,-.132],[.349,-.110],[.36,-.075],[.36,.075],[.349,.11],[.309,.132],[.245,.132],[.245,-.132]].map(p=>new T.Vector2(...p));
  const tire=mesh(new T.LatheGeometry(profile,40),rubber,'Tire',wheel);tire.rotation.z=Math.PI/2;
  const ring=mesh(new T.TorusGeometry(.251,.018,8,40),alloy,'RimLip',wheel);ring.rotation.y=Math.PI/2;ring.position.x=side*.139;
  const rotor=mesh(new T.CylinderGeometry(.212,.212,.025,32),disc,'Rotor',wheel);rotor.rotation.z=Math.PI/2;rotor.position.x=side*.07;
  const hub=mesh(new T.CylinderGeometry(.059,.059,.034,20),alloy,'Hub',wheel);hub.rotation.z=Math.PI/2;hub.position.x=side*.14;
  const count=spec.spokes??(spec.supercar==='aquila'?10:5);for(let k=0;k<count;k++){const a=k*2*Math.PI/count;const spoke=box(side*.135,Math.cos(a)*.15,Math.sin(a)*.15,.028,spec.supercar==='aquila'?.205:.22,.034,alloy,'Spoke',wheel);spoke.rotation.x=a;}
  box(side*.095,.13,.15,.055,.10,.08,caliper,'Caliper',pivot);
 }
 if(spec.accent){const rimAccent=mat('RimAccent',spec.accent,.25,.75);for(const wheel of wheels){const stripe=mesh(new T.TorusGeometry(.266,.009,8,40),rimAccent,'CustomRimStripe',wheel);stripe.rotation.y=Math.PI/2;stripe.position.x=Math.sign(wheel.parent.position.x)*.145;}}
 root.userData.steering=steering;const {doors,hatch}=rigProceduralDoors(T,root);return {root,wheels,doors,hatch};
}
export function poseSupercar(root,input,dt){for(const pivot of root?.userData?.steering||[])pivot.rotation.y+=(input*.32-pivot.rotation.y)*Math.min(1,dt*9);}
