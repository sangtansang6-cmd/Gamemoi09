// V17.6 — original lightweight cockpit, not manufacturer CAD. One shared rig.
const PALETTES=Object.freeze({amg:[0x25232a,0xc6a76a,0x47c8ed],m4:[0x20232d,0x989eaf,0xa66aff],gt3:[0x242629,0xd33342,0xff5748],r8:[0x17232d,0x668aa9,0x38a9ff],aquila:[0x22262b,0xe4af46,0xe4af46],rosso:[0x272125,0xc34641,0xff664c],bugatti:[0x222934,0x92aaca,0x59b9ff],default:[0x25292e,0x909ca7,0x59d8bd]});
const DIGITS=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
export function cockpitPalette(spec){return PALETTES[spec?.supercar]||PALETTES.default;}
export function cockpitSpeed(speed){return String(Math.min(999,Math.round(Math.abs(Number.isFinite(speed)?speed:0)*3.6))).padStart(3,'0');}
export function createLuxuryInterior(T){
 const root=new T.Group();root.name='LuxuryInterior176';root.visible=false;
 const mat=(color,roughness=.65,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const leather=mat(0x25292e,.86),trim=mat(0x909ca7,.34,.6),dark=mat(0x10151b,.8),carbon=mat(0x171b21,.42,.3),mirror=mat(0x748694,.18,.65);
 const glow=new T.MeshBasicMaterial({color:0x59d8bd}),dim=new T.MeshBasicMaterial({color:0x142b32}),screen=new T.MeshBasicMaterial({color:0x081923}),red=new T.MeshBasicMaterial({color:0xff354b}),green=new T.MeshBasicMaterial({color:0x44e9a0});
 const boxGeo=new T.BoxGeometry(1,1,1);
 const box=(name,w,h,d,x,y,z,m=leather,parent=root)=>{const o=new T.Mesh(boxGeo,m);o.name=name;o.scale.set(w,h,d);o.position.set(x,y,z);parent.add(o);return o;};
 box('Dashboard',1.55,.22,.48,0,.83,-.88);box('DashTop',1.53,.055,.51,0,.965,-.89,carbon);box('DashTrim',1.45,.035,.025,0,.885,-.63,trim);box('AmbientDash',1.42,.013,.02,0,.922,-.615,glow);
 box('Floor',1.55,.08,1.65,0,.39,.10,dark);box('Hood',1.58,.08,.8,0,.72,-1.48,carbon);
 for(const s of [-1,1]){const p=box('APillar',.065,.75,.08,s*.76,1.30,-1.03,leather);p.rotation.x=-.21;box('DoorPanel',.10,.29,1.36,s*.78,.81,-.02);box('DoorAmbient',.018,.015,1.18,s*.72,.91,-.02,glow);box('DoorHandle',.035,.045,.16,s*.70,.86,-.14,trim);box('SeatBase',.45,.14,.55,s*.39,.53,.30);const back=box('SeatBack',.43,.64,.14,s*.39,.85,.57);back.rotation.x=-.12;box('Headrest',.28,.19,.14,s*.39,1.23,.64);for(const k of [-1,1])box('SeatBolster',.09,.13,.48,s*.39+k*.20,.62,.29,trim);box('SideMirrorHousing',.21,.13,.13,s*.91,1.02,-.66,carbon);box('SideMirrorDecor',.17,.095,.012,s*.91,1.02,-.585,mirror);}
 box('RoofHeader',1.55,.07,.13,0,1.69,-.88);box('RearMirrorHousing',.29,.12,.06,0,1.51,-.88,carbon);box('RearMirrorDecor',.25,.08,.012,0,1.51,-.844,mirror);
 box('Console',.23,.23,.80,.04,.61,-.04,carbon);box('GearSelector',.075,.12,.08,.04,.78,-.18,trim);box('ConsoleAmbient',.018,.012,.64,.16,.735,-.04,glow);
 const steering=new T.Group();steering.name='SteeringWheel';steering.position.set(-.34,.99,-.49);steering.rotation.x=-.32;root.add(steering);const rotor=new T.Group();steering.add(rotor);
 const rim=new T.Mesh(new T.TorusGeometry(.17,.023,8,32),dark);rotor.add(rim);box('WheelHub',.12,.09,.045,0,0,0,carbon,rotor);box('WheelSpoke',.30,.035,.035,0,0,0,trim,rotor);box('WheelLowerSpoke',.038,.14,.035,0,-.077,0,trim,rotor);box('WheelMarker',.042,.019,.02,0,.168,.01,glow,rotor);
 // Segments are physical meshes, independent of DOM/canvas, visible in actual cockpit.
 box('InstrumentPanel',.44,.18,.035,-.34,1.065,-.87,carbon);box('InstrumentScreen',.405,.153,.012,-.34,1.065,-.844,screen);
 const segs=[];const locations={a:[0,.055,.056,.009],b:[.032,.027,.009,.047],c:[.032,-.027,.009,.047],d:[0,-.055,.056,.009],e:[-.032,-.027,.009,.047],f:[-.032,.027,.009,.047],g:[0,0,.056,.009]};
 for(let i=0;i<3;i++){const d={};for(const [key,[x,y,w,h]] of Object.entries(locations))d[key]=box('Speed_'+i+'_'+key,w,h,.004,-.34+(i-1)*.084+x,1.065+y,-.834,dim);segs.push(d);}
 const bars=[];for(let i=0;i<8;i++)bars.push(box('PowerBar'+i,.039,.009,.004,-.49+i*.043,.996,-.833,dim));
 const left=box('LeftIndicator',.025,.018,.005,-.519,1.12,-.832,green),right=box('RightIndicator',.025,.018,.005,-.161,1.12,-.832,green),brake=box('BrakeIndicator',.024,.012,.005,-.34,1.136,-.832,red);
 box('CenterDisplayFrame',.31,.19,.045,.19,1.055,-.79,carbon);box('CenterDisplay',.28,.16,.012,.19,1.055,-.761,screen);for(let i=0;i<4;i++)box('DisplayTile'+i,.11,.052,.005,.125+(i%2)*.13,1.09-Math.floor(i/2)*.07,-.752,i%2?trim:glow);
 let lastSpeed=null,lastPalette=null;
 function update({spec,speed=0,rpmRatio=null,steer=0,signal='off',time=0,braking=false,night=0,dt=0}={}){const colors=cockpitPalette(spec);if(colors!==lastPalette){leather.color.setHex(colors[0]);trim.color.setHex(colors[1]);lastPalette=colors;}glow.color.setHex(colors[2]).multiplyScalar(.55+.45*Math.max(0,Math.min(1,night)));const text=cockpitSpeed(speed);if(text!==lastSpeed){for(let i=0;i<3;i++)for(const [key,o] of Object.entries(segs[i]))o.material=DIGITS[Number(text[i])].includes(key)?glow:dim;lastSpeed=text;}const ratio=Number.isFinite(rpmRatio)?Math.max(0,Math.min(1,rpmRatio)):Math.min(1,Math.abs(speed)/(spec?.max||40));for(let i=0;i<bars.length;i++)bars[i].material=ratio>(i/8)?glow:dim;const blink=Math.floor(time/350)%2===0;left.visible=blink&&(signal==='left'||signal==='hazard');right.visible=blink&&(signal==='right'||signal==='hazard');brake.visible=braking;rotor.rotation.z+=(Math.max(-1,Math.min(1,steer))*-1.15-rotor.rotation.z)*(1-Math.exp(-12*Math.max(0,dt)));}
 function eye(car,out){return out.set(-.34,1.23,-.15).applyQuaternion(car.quaternion).add(car.position);}
 return {root,update,eye,rotor,segs,bars,left,right,brake};
}
