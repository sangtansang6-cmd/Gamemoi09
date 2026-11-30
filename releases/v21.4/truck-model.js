// Original lightweight fictional city truck; no external assets.
export function buildCityTruck(T,spec){
 const root=new T.Group();root.name='CityTruck203';root.userData.ownedGeometry=true;root.userData.wheelRadius=.34;
 const mat=(name,color,opts={})=>new T.MeshStandardMaterial({name,color,roughness:.65,...opts});
 const paint=mat('Paint',spec.color,{roughness:.35,metalness:.24}),dark=mat('Chassis',0x252c32),metal=mat('Metal',0xb8c9cb,{metalness:.7,roughness:.34}),rubber=mat('Rubber',0x1b1e22),glass=mat('Glass',0x244653,{metalness:.25,roughness:.18}),bed=mat('CargoBed',0x71878e),wood=mat('Pallet',0xb28b56),card=mat('Carton',0xc4a57a),tape=mat('Tape',0xdbc99d);
 const mesh=(g,geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
 const box=(g,m,x,y,z,w,h,d)=>mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z);
 box(root,dark,0,.46,0,1.45,.27,4.5);box(root,paint,0,1.02,-1.28,1.85,1.07,1.75);box(root,paint,0,1.79,-1.35,1.8,.77,1.65);box(root,paint,0,2.22,-1.34,1.91,.12,1.76);
 box(root,glass,0,1.88,-2.186,1.62,.49,.025);box(root,dark,0,1.32,-2.18,1.45,.28,.06);
 for(let i=0;i<5;i++)box(root,metal,0,1.22+i*.048,-2.22,1.36,.018,.025);
 box(root,metal,0,.63,-2.24,1.89,.18,.18);box(root,metal,0,.49,2.18,1.86,.16,.17);
 box(root,bed,0,.86,.98,1.88,.15,2.62);for(const side of [-1,1]){box(root,bed,side*.89,1.17,.98,.09,.49,2.62);box(root,metal,side*.89,1.43,.98,.12,.065,2.64);box(root,glass,side*.916,1.88,-1.36,.025,.49,1.15);box(root,dark,side*.92,1.28,-.95,.045,.055,.25);box(root,dark,side*1.02,1.81,-1.97,.22,.09,.08);box(root,metal,side*1.12,1.88,-1.98,.12,.25,.19);box(root,metal,side*.85,.65,-.62,.3,.13,.64);box(root,dark,side*.86,.48,.2,.14,.40,.52);}
 box(root,bed,0,1.17,2.25,1.88,.49,.08);box(root,metal,0,1.43,2.25,1.89,.065,.11);
 const wheels=[];for(const x of [-.91,.91])for(const z of [-1.40,1.44]){const pivot=new T.Group();pivot.position.set(x,.34,z);root.add(pivot);wheels.push(pivot);const t=mesh(pivot,new T.CylinderGeometry(.34,.34,.24,20),rubber,0,0,0);t.rotation.z=Math.PI/2;const h=mesh(pivot,new T.CylinderGeometry(.19,.19,.255,16),metal,0,0,0);h.rotation.z=Math.PI/2;}
 const lamp=(name,color,x,y,z)=>{const m=mat(name,color,{emissive:0,emissiveIntensity:0});const o=box(root,m,x,y,z,.32,.16,.055);o.name=name;o.userData.side=Math.sign(x);return o;};
 for(const x of [-.68,.68]){lamp('Headlamp_'+x,0xffe8ae,x,.96,-2.205);lamp('Taillamp_'+x,0x9d2232,x,.77,2.30);lamp('Signal_'+x,0xe7a32b,x*1.25,.96,-2.20);}
 const cargo=new T.Group();cargo.name='Cargo_Load';root.add(cargo);box(cargo,wood,0,1.01,.96,1.56,.12,1.88);
 for(const x of [-.39,.39])for(const z of [.48,1.44]){box(cargo,card,x,1.30,z,.72,.48,.83);box(cargo,tape,x,1.546,z,.10,.014,.83);}
 cargo.visible=false;return {root,wheels,cargo};
}
