// Original lightweight fictional city bus; no external asset or licence dependency.
export function buildCityBus(T,spec){
 const root=new T.Group();root.name='CityBus204';root.userData.ownedGeometry=true;root.userData.wheelRadius=.39;
 const mat=(name,color,opts={})=>new T.MeshStandardMaterial({name,color,roughness:.64,...opts});
 const paint=mat('Paint',spec.color,{roughness:.34,metalness:.2}),dark=mat('Chassis',0x202a30),metal=mat('Metal',0xb9c7c8,{metalness:.72,roughness:.32}),rubber=mat('Rubber',0x171b20),glass=mat('Glass',0x1d4657,{metalness:.18,roughness:.2,transparent:true,opacity:.88}),seat=mat('Seat',0xa9c27e),person=mat('Passenger',0xf0c8a7);
 const mesh=(g,geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
 const box=(g,m,x,y,z,w,h,d)=>mesh(g,new T.BoxGeometry(w,h,d),m,x,y,z);
 box(root,dark,0,.48,0,1.72,.28,5.25);box(root,paint,0,1.18,.34,2.12,1.62,4.48);box(root,paint,0,2.08,.38,2.14,.24,4.42);
 box(root,glass,0,2.0,-1.9,1.82,.76,.035);box(root,glass,0,2.0,1.9,1.82,.76,.035);
 for(const side of [-1,1]){
  box(root,glass,side*1.071,1.93,0,.035,.72,3.36);
  for(const z of [-1.45,-.48,.5,1.43])box(root,glass,side*1.09,1.93,z,.04,.72,.68);
  box(root,dark,side*1.1,1.12,-.55,.06,.9,.72); // passenger door frame
  box(root,metal,side*1.13,.68,-.72,.07,.16,1.1);
 }
 box(root,metal,0,1.18,-2.27,1.85,.2,.12);box(root,metal,0,1.18,2.27,1.85,.2,.12);
 const wheels=[];for(const x of [-1.02,1.02])for(const z of [-1.55,1.55]){const pivot=new T.Group();pivot.position.set(x,.39,z);root.add(pivot);const t=mesh(pivot,new T.CylinderGeometry(.39,.39,.28,20),rubber,0,0,0);t.rotation.z=Math.PI/2;const h=mesh(pivot,new T.CylinderGeometry(.2,.2,.30,16),metal,0,0,0);h.rotation.z=Math.PI/2;wheels.push(pivot);}
 const lamp=(name,color,x,y,z)=>{const m=mat(name,color,{emissive:0,emissiveIntensity:0});const o=box(root,m,x,y,z,.34,.17,.055);o.name=name;return o;};
 for(const x of [-.73,.73]){lamp('Headlamp_'+x,0xffe7a5,x,1.1,-2.3);lamp('Taillamp_'+x,0x9e2538,x,.92,2.3);lamp('Signal_'+x,0xe5a32e,x*1.22,1.1,-2.29);}
 const passengers=new T.Group();passengers.name='Bus_Passengers';root.add(passengers);
 for(let i=0;i<9;i++){const p=new T.Group();p.position.set((i%2?-.42:.42),1.25,-1.25+Math.floor(i/2)*.62);mesh(p,new T.SphereGeometry(.12,10,8),person,0,.36,0);box(p,seat,0,.12,0,.22,.24,.18);passengers.add(p);}
 passengers.visible=false;return {root,wheels,passengers};
}
