// Original, offline procedural art. All distances are in existing world units (metres).
export function pilotBuilding(i,j){return (i===-1||i===0)&&j>=-1&&j<=1&&((i+j+8)%4!==0);}
export function roadSegments(){const out=[];for(let i=-3;i<=3;i++){const a=i*30;out.push({x:a,z:0,w:9,d:195});for(let j=-3;j<3;j++)out.push({x:j*30+15,z:a,w:21,d:9});for(const x of [-96,96])out.push({x,z:a,w:3,d:9});}return out;}
function random(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
export function createVisualDistrict(T,scene,registerChunk){
 const size=256, canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
 const maps=[];function tex(c,srgb=true){const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;maps.push(t);return t;}
 const noise=(base,spread,seed,kind)=>{const c=canvas(size,size),p=c.getContext('2d'),r=random(seed);p.fillStyle=`rgb(${base.join(',')})`;p.fillRect(0,0,size,size);
  for(let n=0;n<7000;n++){const v=Math.floor((r()-.5)*spread),rgb=base.map(x=>Math.max(0,Math.min(255,x+v)));p.fillStyle=`rgba(${rgb.join(',')},${.24+r()*.6})`;p.fillRect(r()*size,r()*size,.6+r()*2.2,.6+r()*1.8);}
  if(kind==='asphalt'){for(let n=0;n<50;n++){p.fillStyle=n%2?'rgba(14,17,19,.11)':'rgba(162,164,158,.12)';p.fillRect(r()*size,r()*size,2+r()*13,1+r()*3);}}
  if(kind==='wall'){for(let n=0;n<42;n++){p.fillStyle='rgba(70,65,53,.055)';p.fillRect(r()*size,r()*size,2+r()*10,12+r()*60);}}
  if(kind==='tile'){for(let y=0;y<8;y++)for(let x=0;x<8;x++){p.fillStyle=(x+y)%2?'rgba(101,88,70,.12)':'rgba(255,248,225,.14)';p.fillRect(x*32,y*32,31,31);p.fillStyle='rgba(50,50,48,.45)';p.fillRect(x*32,y*32,1,32);p.fillRect(x*32,y*32,32,1);p.fillStyle='rgba(255,255,255,.28)';p.fillRect(x*32+1,y*32+1,30,1);}}
  return c;};
 const asphaltC=noise([67,69,68],77,12,'asphalt'),wallC=noise([205,203,194],39,19,'wall'),tileC=noise([155,150,137],52,41,'tile');
 const asphaltMap=tex(asphaltC),asphaltBump=tex(asphaltC,false),wallMap=tex(wallC),wallBump=tex(wallC,false),tileMap=tex(tileC),tileBump=tex(tileC,false);
 const road=new T.MeshStandardMaterial({map:asphaltMap,bumpMap:asphaltBump,bumpScale:.033,roughness:.91,metalness:0});
 const paving=new T.MeshStandardMaterial({map:tileMap,bumpMap:tileBump,bumpScale:.018,roughness:.85});
 const wallMats=[0xf0e2c9,0xcfd9d1,0xd1b29d,0xd7d8d6].map(color=>new T.MeshStandardMaterial({color,map:wallMap,bumpMap:wallBump,bumpScale:.025,roughness:.85}));
 const metal=new T.MeshStandardMaterial({color:0x353b3b,roughness:.56,metalness:.45});
 const stone=new T.MeshStandardMaterial({color:0xaaa398,roughness:.8});
 const plaster=new T.MeshStandardMaterial({color:0xe3dac7,roughness:.76});
 const wood=new T.MeshStandardMaterial({color:0x70523b,roughness:.66});
 // Baked window interiors have blinds, shadows and highlights; opaque rather than expensive transmission.
 function windowMap(warm){const c=canvas(128,128),p=c.getContext('2d');p.fillStyle=warm?'#b79763':'#273b42';p.fillRect(0,0,128,128);
  for(let i=0;i<16;i++){p.fillStyle=warm?`rgba(255,224,167,${.06+i*.005})`:`rgba(166,198,206,${.03+i*.003})`;p.fillRect(i*8,0,8,128);}
  p.fillStyle=warm?'#d3ba8d':'#647980';p.fillRect(3,0,22,128);p.fillRect(103,0,22,128);
  p.fillStyle=warm?'#7b6248':'#172a31';for(let y=5;y<128;y+=12)p.fillRect(5,y,118,2);
  p.fillStyle='rgba(225,238,235,.25)';p.fillRect(38,0,3,128);p.fillRect(42,4,7,53);p.fillRect(75,0,2,128);return tex(c);}
 const glassMap=windowMap(false),warmMap=windowMap(true);
 const glass=new T.MeshStandardMaterial({map:glassMap,roughness:.28,metalness:.12,envMapIntensity:.85});
 const warm=new T.MeshStandardMaterial({map:warmMap,emissive:0xffc27a,emissiveMap:warmMap,emissiveIntensity:0,roughness:.5});
 const unit=new T.BoxGeometry(), lodGroups=[], street=new T.Group();street.name='V9 textured road network';scene.add(street);
 // Non-overlapping road planes preserve paint, zebra stripes and the original driving geometry.
 function batchedSurfaces(parent,mat,segments,y,tile){const points=[],uvs=[],indices=[];for(const {x,z,w,d} of segments){const base=points.length/3;points.push(x-w/2,y,z+d/2,x+w/2,y,z+d/2,x+w/2,y,z-d/2,x-w/2,y,z-d/2);uvs.push(0,0,w/tile,0,w/tile,d/tile,0,d/tile);indices.push(base,base+1,base+2,base,base+2,base+3);}const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));geometry.setIndex(indices);geometry.computeVertexNormals();geometry.computeBoundingSphere();const m=new T.Mesh(geometry,mat);m.receiveShadow=true;parent.add(m);return m;}
 batchedSurfaces(street,road,roadSegments(),.038,3.2);
 const walks=new T.Group();walks.name='V12.6 continuous tiled sidewalks';scene.add(walks);
 const sidewalks=[];for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){const x=i*30+15,z=j*30+15;for(const side of [-1,1]){sidewalks.push({x:x+side*8.7,z,w:2.1,d:19.4},{x,z:z+side*8.7,w:15.3,d:2.1});}}
 batchedSurfaces(walks,paving,sidewalks,.184,1.6);
 const buildings=[];
 function building(x,z,height,key){const root=new T.Group();root.name='V9 facade '+key;root.position.set(x,0,z);const details=new T.Group();details.name='V9 facade close detail';root.add(details);const index=buildings.length;const tint=wallMats[index%wallMats.length];
  const lists=new Map();function box(parent,mat,x,y,z,w,h,d,rotation=0){if(!lists.has(parent))lists.set(parent,new Map());const byMat=lists.get(parent);if(!byMat.has(mat))byMat.set(mat,[]);const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=rotation;o.updateMatrix();byMat.get(mat).push(o.matrix.clone());}
  for(let face=0;face<4;face++){const a=face*Math.PI/2,c=Math.cos(a),s=Math.sin(a),pos=(u,v)=>[u*c+v*s,-u*s+v*c];
   const place=(parent,mat,u,y,v,w,h,d)=>{const [px,pz]=pos(u,v);box(parent,mat,px,y,pz,w,h,d,a);};
   // UVs use real-world scale and cover the original blank wall; no changes to the collision hull.
   const g=new T.PlaneGeometry(15,height),uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*5,uv.getY(k)*height/3);
   const m=new T.Mesh(g,tint);m.castShadow=true;const [px,pz]=pos(0,7.509);m.position.set(px,height/2,pz);m.rotation.y=a;m.receiveShadow=true;root.add(m);
   place(root,stone,0,.25,7.55,15,.48,.10);place(root,plaster,0,height-.19,7.57,15,.34,.18);
   for(const u of [-7.22,-2.4,2.4,7.22])place(root,plaster,u,height/2,7.57,.22,height-.55,.12);
   place(details,metal,-7.02,height/2,7.69,.075,height-.3,.075);
   for(let floor=4.1;floor<height-.65;floor+=2.6){place(root,stone,0,floor-1.15,7.58,15,.11,.15);
    for(const u of [-5.4,-2.7,0,2.7,5.4]){const lit=(Math.round(floor*10)+Math.round(u*10)+face+index)%5===0;
     place(root,stone,u,floor,7.55,1.50,1.68,.14);place(root,metal,u,floor,7.63,1.34,1.52,.10);place(root,lit?warm:glass,u,floor,7.69,1.18,1.36,.025);
     place(details,metal,u,floor,7.72,.055,1.37,.035);place(details,metal,u,floor+.14,7.72,1.18,.045,.035);place(root,stone,u,floor-.88,7.72,1.62,.11,.36);
    }
    if((face+index)%2===0){for(const u of [-4.05,4.05]){place(root,stone,u,floor-1.04,7.76,4.1,.15,.49);place(details,metal,u,floor-.42,7.98,4.05,.07,.055);for(let k=0;k<9;k++)place(details,metal,u-1.9+k*.475,floor-.74,7.98,.045,.63,.045);}}
   }
   // Ground floor window surrounds stay away from the legacy shop door and signs.
   for(const u of [-6.15,6.15]){place(root,stone,u,1.35,7.54,1.4,2.08,.10);place(root,wood,u,1.35,7.61,1.25,1.92,.08);place(root,glass,u,1.35,7.66,1.1,1.76,.02);place(details,metal,u,1.35,7.69,.045,1.76,.035);}
  }
  // Roof rail and vents are above the collision hull; use merged instance batches.
  for(const side of [-1,1]){box(root,stone,side*7.23,height+.18,0,.22,.42,14.6);box(root,stone,0,height+.18,side*7.23,14.6,.42,.22);}
  // Two sidewalk strips at each pilot building; no new collision or gameplay changes.
  // Continuous sidewalk mesh also covers pilot blocks (V16.2).
  for(const [parent,byMat] of lists)for(const [mat,matrices] of byMat){const mesh=new T.InstancedMesh(unit,mat,matrices.length);matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix));mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();mesh.castShadow=parent===root;mesh.receiveShadow=true;parent.add(mesh);}
  scene.add(root);registerChunk(root,key);buildings.push(root);lodGroups.push({root,details});return root;
 }
 function updateWetness({night,wet}){const w=Math.max(0,Math.min(1,Number(wet)||0));const dry=night?.73:.91;road.roughness=dry+(.28-dry)*w;const env=night?.38:.18;road.envMapIntensity=env+(1.05-env)*w;road.color.setScalar(1-.27*w);}
 function updateLighting({night,wet,level}){updateWetness({night,wet});warm.emissiveIntensity=night?1.25:0;for(const {details} of lodGroups)details.visible=level!=='low';}
 return {building,updateLighting,updateWetness,buildings,street,walks,maps,road,warm};
}
