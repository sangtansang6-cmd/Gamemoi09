// Nhân vật người chơi: khớp xương có hông, gối, vai, khuỷu, thân và đầu riêng.
// Dáng được nội suy theo trạng thái (đứng, đi, chạy, ngồi xuống khi lên xe) để chuyển động không giật.
// Toàn bộ hình học tạo bằng code, không có file ngoài.

// Trang phục dùng chung cho nhân vật và mannequin trong tiệm. Lưu trong save bằng chỉ số, không lưu màu.
export const OUTFITS = [
  {title:'Streetwear Thành Tuyên', color:0x24272e, pants:0x26292f, price:0},
  {title:'Áo nâu đất', color:0xc56f50, pants:0x5e4a3a, price:100},
  {title:'Áo tím chiều', color:0x655a9b, pants:0x3b3f57, price:180},
  {title:'Áo vàng hiên phố', color:0xd09f50, pants:0x6b5a45, price:240},
  {title:'Áo đỏ đèn lồng',color:0xb93442,pants:0x313543,price:260},
  {title:'Áo khoác đêm hội',color:0x263f63,pants:0x22252e,price:320},
  {title:'Áo trắng dạo phố',color:0xe9dfc9,pants:0x47677e,price:200},
  {title:'Streetwear xanh bạc',color:0x267b91,pants:0x263543,price:280},
  {title:'Phong cách carbon',color:0x353940,pants:0x171c24,price:350},
  {title:'Áo kem vintage',color:0xe3cfab,pants:0x655047,price:230},
  {title:'Áo xanh rêu urban',color:0x546c45,pants:0x333b32,price:290},
  {title:'Boy phố Black & Silver',color:0x16171b,pants:0x343a43,price:420,streetAccent:0xc5ccd4},
  {title:'Boy phố White Denim',color:0xf1eee5,pants:0x29445b,price:390,streetAccent:0x819fc5},
  {title:'Boy phố Burgundy',color:0x732c40,pants:0x1c2027,price:450,streetAccent:0xe8c178},
  {title:'Boy phố Techwear',color:0x394752,pants:0x171c23,price:480,streetAccent:0x7fd7d7}
];

// All prices are in-game currency. Re-equipping owned items never charges again.
export function acquireOutfit(profile,index){
  const item=Number.isInteger(index)&&OUTFITS[index];
  if(!item||!Array.isArray(profile?.outfits)||!Number.isFinite(profile.cash))return {ok:false,message:'Trang phục không hợp lệ.'};
  if(!profile.outfits.includes(index)){
    if(profile.cash<item.price)return {ok:false,message:'Bạn cần thêm '+(item.price-profile.cash)+' ₫ tiền game.'};
    profile.cash-=item.price;profile.outfits.push(index);
  }
  profile.outfit=index;return {ok:true};
}

const SKIN = 0x9f634a;
const HAIR = 0x24232e;
// V18.1: separate surface response for skin and hair, without changing the saved palette.
function actorMaterial(T,color,roughness){
 const skin=SKIN_TONES.some(t=>t.color===color),hair=HAIR_COLORS.some(t=>t.color===color);
 return new T.MeshStandardMaterial({color,roughness:skin?.76:hair?.68:roughness,metalness:0});
}
// Compact detail batches: one mesh per material and joint, no extra bones or textures.
function actorDetail(T,parent,material,geometry,parts,name){
 const positions=[],normals=[];
 for(const [x,y,z,sx,sy,sz,rz=0] of parts){
  const g=geometry.index?geometry.toNonIndexed():geometry.clone();g.scale(sx,sy,sz);if(rz)g.rotateZ(rz);g.translate(x,y,z);
  for(const v of g.attributes.position.array)positions.push(v);for(const v of g.attributes.normal.array)normals.push(v);g.dispose();
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.computeBoundingSphere();
 const m=new T.Mesh(g,material);m.name=name;parent.add(m);return m;
}
function fingerParts(side,x,y,z,scale){
 const parts=[];for(let i=0;i<4;i++)parts.push([x+(i-1.5)*.018*scale,y-(.032+.005*(1-Math.abs(i-1.5)))*scale,z-.006*scale,.010*scale,.028*scale,.016*scale]);
 parts.push([x-side*.043*scale,y+.006*scale,z-.014*scale,.014*scale,.028*scale,.019*scale,-side*.48]);return parts;
}

export const SKIN_TONES = [
  {title:'Nắng biển', color:0x9f634a},
  {title:'Mật ong', color:0xc88968},
  {title:'Cát sáng', color:0xe0ad89},
  {title:'Nâu ấm', color:0x744536}
];

export const HAIR_COLORS = [
  {title:'Đen đêm', color:0x24232e},
  {title:'Nâu cà phê', color:0x52362d},
  {title:'Hạt dẻ', color:0x784c36},
  {title:'Xanh khói', color:0x3f5664},
  {title:'Bạc khói',color:0xaaa8b1},{title:'Đỏ rượu',color:0x74323e}
];

export const HAIR_STYLES = [
  {title:'Gọn cổ điển'},
  {title:'Sóng biển'},
  {title:'Bob phố'},
  {title:'Buộc cao'}, {title:'Undercut'}, {title:'Rẽ ngôi'}
];

export const ACCESSORIES = [
  {title:'Không phụ kiện'},
  {title:'Mũ lưỡi trai'},
  {title:'Kính phố'},
  {title:'Ba lô Thành Tuyên'}, {title:'Tai nghe chụp tai'}, {title:'Đồng hồ cổ tay'}
];

export const EYE_COLORS=[{title:'Nâu',color:0x312922},{title:'Hổ phách',color:0x9b632e},{title:'Xanh lam',color:0x386c91},{title:'Xanh lục',color:0x527951}];

// Dựng nhân vật vào `root`. Trả về rig để tạo dáng và đổi trang phục.
export function buildCharacter(T, root, outfit, streetwear=false) {
  if(streetwear)return buildStreetwear(T,root,outfit);
  const capsule = new T.CapsuleGeometry(.36, .28, 3, 8);
  const sphere = new T.IcosahedronGeometry(1, 2);
  const cube = new T.BoxGeometry(1, 1, 1);
  const detailSphere=new T.SphereGeometry(1,12,8);
  const materials = new Map();
  const skinPieces = [], hairPieces = [], hairStyles = [], accessoryStyles = [];
  const mat = color => {
    if (!materials.has(color)) materials.set(color, actorMaterial(T,color,.8));
    return materials.get(color);
  };
  // Đặt một mesh con của parent, tọa độ tương đối với parent.
  function piece(parent, geometry, color, x, y, z, sx, sy, sz) {
    const mesh = new T.Mesh(geometry, mat(color));
    mesh.position.set(x, y, z);
    mesh.scale.set(sx, sy, sz);
    parent.add(mesh);
    return mesh;
  }
  const pivot = (parent, x, y, z) => {
    const group = new T.Group();
    group.position.set(x, y, z);
    parent.add(group);
    return group;
  };

  // Thân: pivot ở hông (y .92) để có thể nghiêng và ngồi xuống.
  const spine = pivot(root, 0, .92, 0);
  const shirt = piece(spine, capsule, outfit.color, 0, .31, 0, .72, .66, .43);
  piece(spine, capsule, 0xd2e5ba, 0, .51, -.17, .26, .32, .07);
  piece(spine, capsule, 0xde8154, 0, .34, .224, .26, .25, .09);
  piece(spine, cube, 0x243749, 0, .29, .195, .37, .44, .13);

  // Đầu: pivot ở cổ.
  const head = pivot(spine, 0, .58, 0);
  const npcFace=piece(head,detailSphere,SKIN,0,.21,0,.161,.183,.145);npcFace.name='NPC_Face181';skinPieces.push(npcFace);
  skinPieces.push(actorDetail(T,head,mat(SKIN),detailSphere,[[0,.032,0,.063,.067,.061],[-.155,.208,.003,.025,.045,.025],[.155,.208,.003,.025,.045,.025],[0,.186,-.139,.025,.037,.034],[0,.133,-.123,.049,.025,.026]],'NPC_FaceContour181'));
  actorDetail(T,head,mat(0xeee1d7),detailSphere,[-1,1].map(i=>[i*.055,.232,-.134,.027,.011,.010]),'NPC_Eyes181');
  const iris=actorDetail(T,head,mat(EYE_COLORS[0].color),detailSphere,[-1,1].map(i=>[i*.055,.232,-.144,.010,.010,.005]),'NPC_Iris182');
  actorDetail(T,head,mat(0x352a27),detailSphere,[-1,1].map(i=>[i*.056,.255,-.13,.030,.006,.008,i*.08]),'NPC_IrisBrow181');
  actorDetail(T,head,mat(0x885c50),detailSphere,[[0,.145,-.148,.032,.005,.004]],'NPC_Lips181');
  const hairStyle = () => {const group=pivot(head,0,0,0);hairStyles.push(group);return group;};
  let style=hairStyle();
  hairPieces.push(piece(style, sphere, HAIR, 0, .32, .025, .2, .12, .17));
  style=hairStyle();
  hairPieces.push(piece(style, sphere, HAIR, 0, .33, .02, .2, .105, .17));
  for(const side of [-1,1]) hairPieces.push(piece(style,sphere,HAIR,side*.13,.29,.015,.09,.1,.13));
  style=hairStyle();
  hairPieces.push(piece(style, sphere, HAIR, 0, .33, .035, .205, .11, .18));
  for(const side of [-1,1]) hairPieces.push(piece(style,cube,HAIR,side*.165,.22,.045,.065,.22,.16));
  hairPieces.push(piece(style,cube,HAIR,0,.2,.15,.16,.18,.065));
  style=hairStyle();
  hairPieces.push(piece(style, sphere, HAIR, 0, .33, .025, .2, .105, .17));
  const pony=piece(style,capsule,HAIR,0,.27,.22,.18,.3,.18);pony.rotation.x=.45;hairPieces.push(pony);
  style=hairStyle();hairPieces.push(piece(style,sphere,HAIR,0,.345,.012,.16,.09,.17));
  style=hairStyle();for(const i of [-1,1])hairPieces.push(piece(style,sphere,HAIR,i*.07,.33,.005,.12,.11,.17));
  piece(head, cube, 0xe0bd83, 0, .34, -.11, .37, .04, .27);

  accessoryStyles.push(pivot(head,0,0,0));
  let accessory=pivot(head,0,0,0);accessoryStyles.push(accessory);
  piece(accessory,sphere,0xf0ca7a,0,.39,.015,.21,.07,.18);
  piece(accessory,cube,0xf0ca7a,0,.355,-.19,.18,.025,.12);
  accessory=pivot(head,0,0,0);accessoryStyles.push(accessory);
  for(const side of [-1,1]) piece(accessory,cube,0x1c303b,side*.072,.225,-.175,.063,.042,.018);
  piece(accessory,cube,0xd9e9e5,0,.225,-.177,.022,.012,.014);
  accessory=pivot(spine,0,0,0);accessoryStyles.push(accessory);
  piece(accessory,cube,0x965f47,0,.27,.24,.27,.36,.12);
  accessory=pivot(head,0,0,0);accessoryStyles.push(accessory);for(const i of [-1,1])piece(accessory,detailSphere,0x29323c,i*.178,.23,0,.035,.072,.06);piece(accessory,detailSphere,0x29323c,0,.393,0,.185,.022,.04);

  // Tay: pivot vai rồi khuỷu. Tay áo dùng màu trang phục.
  const arms = [], sleeves = [];
  for (const side of [-1, 1]) {
    const shoulder = pivot(spine, side * .34, .48, 0);
    sleeves.push(piece(shoulder, capsule, outfit.color, 0, -.17, 0, .2, .42, .21));
    const elbow = pivot(shoulder, 0, -.34, 0);
    const hand=piece(elbow,detailSphere,SKIN,0,-.055,0,.058,.079,.043);hand.name='NPC_Hand181_'+side;skinPieces.push(hand);
    skinPieces.push(actorDetail(T,elbow,mat(SKIN),detailSphere,fingerParts(side,0,-.09,0,1.15),'NPC_Fingers181_'+side));
    if(side===-1){const watch=pivot(elbow,0,-.018,0);accessoryStyles.push(watch);piece(watch,cube,0x262b35,0,0,0,.095,.027,.085);piece(watch,cube,0xadb6c5,0,0,-.048,.05,.047,.018);piece(watch,cube,0x234553,0,0,-.06,.038,.034,.008);}
    arms.push({shoulder, elbow, side});
  }

  // Chân: pivot hông trên gốc nhân vật, có khớp gối. Quần dùng màu trang phục.
  const legs = [], pants = [];
  for (const side of [-1, 1]) {
    const hip = pivot(root, side * .15, .89, 0);
    pants.push(piece(hip, capsule, outfit.pants, 0, -.22, 0, .3, .44, .29));
    const knee = pivot(hip, 0, -.42, 0);
    pants.push(piece(knee, capsule, outfit.pants, 0, -.2, 0, .26, .42, .27));
    const shoe=piece(knee,detailSphere,0x343943,0,-.35,-.044,.116,.071,.17);shoe.name='NPC_Shoe181_'+side;
    actorDetail(T,knee,mat(0xece4d8),cube,[[0,-.408,-.044,.226,.032,.313],[0,-.31,-.099,.092,.013,.047]],'NPC_Sole181_'+side);
    legs.push({hip, knee, side});
  }

  hairStyles.forEach((g,i)=>g.visible=i===0);accessoryStyles.forEach((g,i)=>g.visible=i===0);
  return {spine, head, shirt, sleeves, pants, iris, skinPieces, hairPieces, hairStyles, accessoryStyles, legs, arms, mat, pose: {legAmp: 0, armAmp: .06, lean: 0, knee: 0, bob: 0, crouch: 0, hold:0, photo:0,wave:0}};
}

// Original articulated streetwear model. Shared rig interface, no external downloads.
function buildStreetwear(T,root,outfit){
  const materials=new Map(),skinPieces=[],hairPieces=[],hairStyles=[],accessoryStyles=[],sleeves=[],pants=[],arms=[],legs=[];
  const mat=color=>{if(!materials.has(color))materials.set(color,actorMaterial(T,color,.86));return materials.get(color);};
  const pivot=(parent,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};
  // Actual two-bone weighted mesh across the elbow/knee, rather than two rigid sleeve pieces.
  function smoothLimb(name,upper,lower,rings,color,depth){
    const geometry=shape(rings,depth),pos=geometry.attributes.position,indices=[],weights=[];
    const joint=lower.position.y,blend=.095;
    root.updateWorldMatrix(true,true);
    const transform=new T.Matrix4().copy(root.matrixWorld).invert().multiply(upper.matrixWorld);
    for(let i=0;i<pos.count;i++){
      const y=pos.getY(i),w=T.MathUtils.smoothstep(joint-y,-blend,blend);
      indices.push(0,1,0,0);weights.push(1-w,w,0,0);
      // Subtle fabric relief, reduced at the end caps.
      const x=pos.getX(i),z=pos.getZ(i),theta=Math.atan2(z/depth,x),fold=1+.025*Math.sin(y*58+3*Math.cos(theta))+.012*Math.sin(theta*7+y*31);
      pos.setXYZ(i,x*fold,y,z*fold);
    }
    geometry.computeVertexNormals();geometry.applyMatrix4(transform);
    geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));geometry.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
    const m=new T.SkinnedMesh(geometry,mat(color));m.name=name;m.castShadow=true;m.frustumCulled=false;root.add(m);root.updateWorldMatrix(true,true);m.bind(new T.Skeleton([upper,lower]),m.matrixWorld);return m;
  }
  const bone=(parent,x,y,z,name)=>{const g=new T.Bone();g.name=name;g.position.set(x,y,z);parent.add(g);return g;};
  const sphere=new T.SphereGeometry(1,24,16),box=new T.BoxGeometry(1,1,1);
  const shape=(rings,depth=1)=>{const g=new T.LatheGeometry(rings.map(([y,r])=>new T.Vector2(r,y)),32);g.scale(1,1,depth);return g;};
  const mesh=(parent,g,c,x,y,z,sx=1,sy=1,sz=1)=>{const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m;};
  const ell=(parent,c,x,y,z,sx,sy,sz)=>mesh(parent,sphere,c,x,y,z,sx,sy,sz);
  // Merge small fixed details into a single mesh per material on each joint.
  function details(parent,color,parts){const P=[],N=[];for(const [geo,x,y,z,sx,sy,sz,rz=0] of parts){const g=geo.clone();g.scale(sx,sy,sz);if(rz)g.rotateZ(rz);g.translate(x,y,z);const h=g.index?g.toNonIndexed():g;P.push(...h.attributes.position.array);N.push(...h.attributes.normal.array);if(h!==g)h.dispose();g.dispose();}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));return mesh(parent,g,color,0,0,0);}
  // Tileable woven fabric, shared by jacket and trousers; actual UV bump texture.
  const grain=new Uint8Array(128*128*4);for(let y=0;y<128;y++)for(let x=0;x<128;x++){let i=(y*128+x)*4;let v=128+18*Math.sin(x*Math.PI/2)*Math.cos(y*Math.PI/2)+7*Math.sin((x+y)*Math.PI/4);grain.set([v,v,v,255],i);}const fabric=new T.DataTexture(grain,128,128,T.RGBAFormat);fabric.wrapS=fabric.wrapT=T.RepeatWrapping;fabric.repeat.set(4,6);fabric.minFilter=T.LinearFilter;fabric.magFilter=T.LinearFilter;fabric.needsUpdate=true;
  const clothColors=new Set(OUTFITS.flatMap(o=>[o.color,o.pants]));for(const c of clothColors){const m=mat(c);m.bumpMap=fabric;m.bumpScale=.0007;}
  const spine=pivot(root,0,.92,0);
  const torso=shape([[0,0],[.01,.155],[.045,.168],[.085,.178],[.14,.172],[.21,.169],[.27,.177],[.34,.193],[.41,.205],[.46,.216],[.49,.207],[.52,.181],[.55,.148],[.565,.075],[.57,0]],.69);
  const shirt=mesh(spine,torso,outfit.color,0,.005,0);
  details(spine,0xe7e5de,[[box,0,.30,-.116,.125,.43,.025],[box,0,.06,-.116,.13,.055,.022]]);
  details(spine,0x121418,[[box,-.12,.27,-.12,.035,.43,.025,-.17],[box,.12,.27,-.12,.035,.43,.025,.17],[box,0,.045,0,.33,.07,.21]]);
  ell(spine,0x4a4b52,0,.51,.065,.145,.09,.105);
  // Street jacket zip, pocket seams and crossbody bag; details use the same articulated torso.
  details(spine,0xb5bbc1,[[box,0,.26,-.139,.009,.34,.009],[box,.015,.35,-.145,.014,.027,.009],[box,-.12,.19,-.107,.061,.009,.009,-.32],[box,.12,.19,-.107,.061,.009,.009,.32]]);
  details(spine,0x30343c,[[box,.015,.31,-.144,.026,.42,.016,-.66],[sphere,-.115,.14,-.124,.091,.076,.041]]);
  details(spine,0x9b9ea4,[[box,-.12,.16,-.166,.078,.008,.005]]);
  const streetAccent=details(spine,0xc5ccd4,[[box,-.17,.35,-.126,.045,.17,.019],[box,.17,.35,-.126,.045,.17,.019],[box,0,.45,-.145,.13,.022,.022],[box,.13,.16,-.143,.07,.025,.02]]);streetAccent.name="BoyPhoTrim";streetAccent.visible=outfit.streetAccent!==undefined;if(streetAccent.visible)streetAccent.material=mat(outfit.streetAccent);
  const head=pivot(spine,0,.58,0);
  skinPieces.push(mesh(head,shape([[0,0],[.01,.044],[.085,.052],[.11,0]],.9),SKIN,0,-.025,0));
  // Continuous sculpt: cheek, jaw, nose bridge, tip, lip and eye sockets in one surface.
  const faceRings=[[0,0],[.009,.035],[.023,.061],[.042,.079],[.065,.093],[.095,.103],[.12,.109],[.15,.111],[.18,.109],[.21,.106],[.24,.104],[.27,.091],[.29,.064],[.305,0]];
  const face=new T.LatheGeometry(faceRings.map(([y,r])=>new T.Vector2(r,y)),80);face.scale(1,1,.87);
  // Subdivide rings vertically by interpolation, then sculpt front-facing surface.
  const refined=[];for(let i=0;i<faceRings.length-1;i++)for(let j=0;j<3;j++){const t=j/3,a=faceRings[i],b=faceRings[i+1];refined.push(new T.Vector2(a[1]*(1-t)+b[1]*t,a[0]*(1-t)+b[0]*t));}refined.push(new T.Vector2(0,.305));face.dispose();
  const sculpt=new T.LatheGeometry(refined,56);sculpt.scale(1,1,.87);const fp=sculpt.attributes.position;
  const gauss=(x,c,w)=>Math.exp(-(((x-c)/w)**2)); // changed below for JS unary precedence
  for(let i=0;i<fp.count;i++){const x=fp.getX(i),y=fp.getY(i),z=fp.getZ(i);if(z>=0)continue;const front=Math.min(1,-z/.065),a=Math.abs(x);let d=0;
    d+=.012*gauss(a,.065,.032)*gauss(y,.139,.041); // cheeks
    d-=.014*gauss(a,.043,.029)*gauss(y,.166,.021); // eye socket
    d+=.006*gauss(a,.045,.035)*gauss(y,.19,.016); // brow bone
    d+=.023*gauss(x,0,.014)*gauss(y,.153,.040)+.028*gauss(x,0,.018)*gauss(y,.115,.022); // nose bridge and tip
    d+=.011*gauss(a,.018,.009)*gauss(y,.103,.013); // nostril wings
    d+=.008*gauss(x,0,.038)*gauss(y,.077,.013)+.007*gauss(x,0,.037)*gauss(y,.060,.010); // lips and chin
    fp.setZ(i,z-front*d);
  }sculpt.computeVertexNormals();
  const faceMesh=mesh(head,sculpt,SKIN,0,.035,0);faceMesh.name='FaceSculpt';skinPieces.push(faceMesh);
  // Subtle eye openings and iris rather than protruding spherical eyeballs.
  skinPieces.push(details(head,SKIN,[[sphere,-.108,.164,.002,.015,.034,.017],[sphere,.108,.164,.002,.015,.034,.017]]));
  details(head,0xd7c6b7,[-1,1].map(i=>[sphere,i*.043,.201,-.080,.024,.008,.009]));
  const iris=details(head,EYE_COLORS[0].color,[-1,1].map(i=>[sphere,i*.043,.201,-.088,.007,.008,.004]));iris.name='StreetIris182';
  details(head,0x312922,[-1,1].flatMap(i=>[[sphere,i*.043,.213,-.085,.027,.0035,.003,i*.055],[sphere,i*.043,.226,-.084,.026,.0036,.004,i*.12]]));
  details(head,0x663d35,[-1,1].map(i=>[sphere,i*.013,.139,-.113,.005,.0028,.0025]));
  details(head,0x87574b,[[sphere,0,.106,-.098,.025,.003,.003]]);
  details(head,0xbcc2c8,[[sphere,-.12,.141,-.007,.004,.006,.004]]);
  // Additional close-up detail: inner ears, catchlights and small eyelid highlights.
  skinPieces.push(actorDetail(T,head,mat(SKIN),sphere,[-1,1].map(i=>[i*.117,.165,-.004,.008,.022,.009]),'StreetEar181'));
  actorDetail(T,head,mat(0xe8e2da),sphere,[-1,1].map(i=>[i*.043+.002,.203,-.092,.0025,.0025,.0018]),'StreetEyeLight181');
  // Curved silver necklace and jacket collar, all attached to the torso.
  const chainPoints=[];for(let i=0;i<=20;i++){const a=Math.PI*i/20;chainPoints.push(new T.Vector3(.105*Math.cos(a),.51-.085*Math.sin(a),-.121-.027*Math.sin(a)));}
  const necklace=mesh(spine,new T.TubeGeometry(new T.CatmullRomCurve3(chainPoints),24,.004,6,false),0xbcc5cf,0,0,0);necklace.name='StreetNecklace';
  const collar=shape([[0,.052],[.018,.078],[.055,.076],[.065,.06]],.91);mesh(spine,collar,0x20242b,0,.51,0);
  // Riding helmet is a game-only visual accessory, not a physics change.
  const helmet=pivot(head,0,0,0);helmet.name='RideHelmet';helmet.visible=false;
  const hg=new T.SphereGeometry(1,32,20,0,Math.PI*2,0,Math.PI*.68);mesh(helmet,hg,0x20252e,0,.235,.007,.137,.137,.126);
  ell(helmet,0x3d4e62,0,.224,-.105,.117,.045,.034);
  details(helmet,0x161a21,[[box,-.102,.145,.002,.012,.112,.012],[box,.102,.145,.002,.012,.112,.012]]);
  // A single swept scalp surface, with strand relief and a shaped hairline, rather than five spheres.
  function hairCap(style){const p=[],ix=[],N=72,M=20;
    for(let k=0;k<=M;k++)for(let i=0;i<=N;i++){const a=i*2*Math.PI/N,u=k/M,front=(1-Math.sin(a))/2;
      const edge=style===4?1.38-.38*front:1.82-.77*front+.07*Math.cos(2*a)+.09*Math.cos(a+1)*front;
      const t=.006+(edge-.006)*u;const wave=Math.sin(16*a+5*t+1.8*Math.sin(a));
      const relief=.0015+.0026*Math.pow(.5+.5*wave,2)*Math.sin(t);const sweep=(style===5?.035:.016)*Math.sin(t)*Math.max(0,-Math.sin(a));
      const x=(.113+relief)*Math.sin(t)*Math.cos(a)+sweep;const z=(.105+relief)*Math.sin(t)*Math.sin(a)+.007;
      const y=.217+(.119+(style===1?.012:style===4?.019:style===5?.009:0))*Math.cos(t)+.007*Math.sin(t)*Math.cos(a+1);p.push(x,y,z);
    }for(let k=0;k<M;k++)for(let i=0;i<N;i++){let a=k*(N+1)+i,b=a+1,c=a+N+1,d=c+1;ix.push(a,b,c,b,d,c);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g;}
  for(let j=0;j<HAIR_STYLES.length;j++){const g=pivot(head,0,0,0);hairStyles.push(g);const cap=mesh(g,hairCap(j),HAIR,0,0,0);cap.name='SculptedHair_'+j;hairPieces.push(cap);if(j===2)hairPieces.push(ell(g,HAIR,0,.244,.078,.101,.076,.041));if(j===3)hairPieces.push(ell(g,HAIR,0,.301,.105,.038,.049,.052));}
  accessoryStyles.push(pivot(head,0,0,0));let a=pivot(head,0,0,0);accessoryStyles.push(a);details(a,0x222831,[[sphere,0,.323,0,.125,.055,.113],[box,0,.302,-.105,.18,.016,.13]]);a=pivot(head,0,0,0);accessoryStyles.push(a);details(a,0x1a2029,[[-1,0],[1,0]].map(([i])=>[box,i*.051,.199,-.107,.079,.035,.015]));a=pivot(spine,0,0,0);accessoryStyles.push(a);details(a,0x24262a,[[sphere,0,.3,.16,.15,.19,.065],[box,.09,.29,-.14,.032,.45,.022,-.35]]);
  a=pivot(head,0,0,0);accessoryStyles.push(a);details(a,0x29323c,[[sphere,-.121,.205,0,.028,.055,.044],[sphere,.121,.205,0,.028,.055,.044],[sphere,0,.343,0,.125,.017,.035]]);
  for(const side of [-1,1]){
    const shoulder=bone(spine,side*.223,.46,0,'Shoulder_'+side);shoulder.rotation.z=side*.085;
    const elbow=bone(shoulder,0,-.27,0,'Elbow_'+side);
    sleeves.push(smoothLimb('SkinnedSleeve_'+side,shoulder,elbow,[[-.505,.044],[-.49,.05],[-.46,.054],[-.41,.061],[-.36,.067],[-.32,.071],[-.29,.074],[-.27,.074],[-.25,.075],[-.22,.078],[-.18,.083],[-.13,.085],[-.08,.09],[-.035,.091],[.018,.075],[.045,0]],outfit.color,.95));
    const hand=ell(elbow,SKIN,0,-.266,-.014,.046,.065,.033);hand.name="StreetHand_"+side;skinPieces.push(hand);
    skinPieces.push(actorDetail(T,elbow,mat(SKIN),sphere,fingerParts(side,0,-.287,-.014,.8),'StreetFingers181_'+side));if(side===-1){const watch=pivot(elbow,0,-.225,0);accessoryStyles.push(watch);details(watch,0x242b33,[[box,0,0,0,.078,.024,.072]]);details(watch,0xbac2ca,[[box,0,0,-.041,.044,.039,.015]]);details(watch,0x244a5f,[[box,0,0,-.05,.034,.029,.008]]);}arms.push({shoulder,elbow,side,hand});
    const hip=bone(root,side*.095,.89,0,'Hip_'+side),knee=bone(hip,0,-.42,0,'Knee_'+side);
    pants.push(smoothLimb('SkinnedTrouser_'+side,hip,knee,[[-.789,.060],[-.77,.067],[-.73,.071],[-.68,.074],[-.62,.078],[-.57,.082],[-.51,.085],[-.46,.087],[-.42,.089],[-.38,.092],[-.34,.094],[-.28,.097],[-.22,.101],[-.15,.104],[-.08,.106],[.025,.10],[.04,0]],outfit.pants,.94));
    details(hip,0x343840,[[box,side*.088,-.19,-.019,.034,.125,.11],[box,side*.106,-.13,-.019,.008,.025,.115]]);
    details(knee,0xe4e4e0,[[sphere,0,-.402,-.035,.085,.05,.135],[box,0,-.441,-.036,.156,.026,.237]]);details(knee,0x4a4b50,[[box,0,-.427,-.075,.145,.012,.17],[box,0,-.373,-.088,.075,.012,.035],[box,0,-.363,-.06,.075,.012,.025]]);actorDetail(T,knee,mat(0xadb2b8),box,Array.from({length:4},(_,i)=>[0,-.371+i*.004,-.105+i*.012,.065,.008,.008]),'StreetLaces181_'+side);legs.push({hip,knee,side});
  }
  hairStyles.forEach((g,i)=>g.visible=i===0);accessoryStyles.forEach((g,i)=>g.visible=i===0);
  return {spine,head,shirt,shirtRestY:1,streetAccent,sleeves,pants,iris,skinPieces,hairPieces,hairStyles,accessoryStyles,legs,arms,mat,streetwear:true,helmet,pose:{legAmp:0,armAmp:.06,lean:0,knee:0,bob:0,crouch:0,hold:0,photo:0,wave:0}};
}

// Đổi trang phục ngay trên mô hình: áo và tay áo dùng màu mới, quần dùng màu quần mới.
export function dressCharacter(rig, outfit) {
  const shirtMaterial = rig.mat(outfit.color);
  rig.shirt.material = shirtMaterial;
  for (const sleeve of rig.sleeves) sleeve.material = shirtMaterial;
  if(rig.streetAccent){rig.streetAccent.visible=outfit.streetAccent!==undefined;if(rig.streetAccent.visible)rig.streetAccent.material=rig.mat(outfit.streetAccent);}
  const pantsMaterial = rig.mat(outfit.pants);
  for (const piece of rig.pants) piece.material = pantsMaterial;
}

// Đổi màu ngoại hình mà không dựng lại rig, giúp chuyển lựa chọn tức thì trong Studio nhân vật.
export function customizeCharacter(rig, appearance) {
  const skin = SKIN_TONES[appearance?.skin] || SKIN_TONES[0];
  const hair = HAIR_COLORS[appearance?.hair] || HAIR_COLORS[0];
  const skinMaterial = rig.mat(skin.color);
  const hairMaterial = rig.mat(hair.color);
  if(rig.iris)rig.iris.material=rig.mat((EYE_COLORS[appearance?.eyes]||EYE_COLORS[0]).color);
  for (const piece of rig.skinPieces) piece.material = skinMaterial;
  for (const piece of rig.hairPieces) piece.material = hairMaterial;
  const style = Number.isInteger(appearance?.hairStyle) && appearance.hairStyle>=0 && appearance.hairStyle<rig.hairStyles.length ? appearance.hairStyle : 0;
  rig.hairStyles.forEach((group,index)=>group.visible=index===style);
  const accessory = Number.isInteger(appearance?.accessory) && appearance.accessory>=0 && appearance.accessory<rig.accessoryStyles.length ? appearance.accessory : 0;
  rig.accessoryStyles.forEach((group,index)=>group.visible=index===accessory);
}

// Dáng mục tiêu theo trạng thái. Các giá trị được nội suy dần trong poseCharacter.
export const POSES = {
  idle: {legAmp: 0, armAmp: .06, lean: 0, knee: 0, bob: 0, crouch: 0},
  walk: {legAmp: .6, armAmp: .5, lean: .03, knee: .25, bob: .025, crouch: 0},
  sit: {legAmp:0,armAmp:0,lean:.08,knee:0,bob:0,crouch:1},
  photo: {legAmp:0,armAmp:0,lean:0,knee:0,bob:0,crouch:0,photo:1},
  shop: {legAmp:0,armAmp:0,lean:.06,knee:0,bob:0,crouch:0,hold:.65},
  lantern: {legAmp:0,armAmp:0,lean:0,knee:0,bob:0,crouch:0,hold:1},
  wave: {legAmp:0,armAmp:0,lean:0,knee:0,bob:0,crouch:0,wave:1},
  run: {legAmp: .95, armAmp: .9, lean: .14, knee: .55, bob: .05, crouch: 0},
};

// Phase follows displacement, not input or frame count. Arcade distances are deliberately stylized.
export function advanceGaitPhase(phase, distance, running=false) {
  const d=Number.isFinite(distance)?Math.max(0,distance):0;
  const p=Number.isFinite(phase)?phase:0;
  return (p+d*(running?2.8:3.1))%(Math.PI*2);
}
export function locomotionPose(distance, dt, running=false, nominalSpeed=5.6) {
  const speed=dt>0&&Number.isFinite(distance)?Math.max(0,distance)/dt:0;
  if(speed<.04)return POSES.idle;
  const base=running?POSES.run:POSES.walk;
  const scale=Math.min(1,speed/Math.max(.1,nominalSpeed));
  return {...base,legAmp:base.legAmp*Math.sqrt(scale),armAmp:base.armAmp*Math.sqrt(scale),knee:base.knee*scale,bob:base.bob*scale,lean:base.lean*scale};
}
// Procedural gait with opposing legs, swing-phase knee flex and gradual seated transitions.
export function poseCharacter(rig, target, dt, stride, time) {
  const delta=Number.isFinite(dt)?Math.max(0,Math.min(dt,.1)):0;
  const k=1-Math.exp(-10*delta),p=rig.pose;
  for(const key of Object.keys(p)) p[key]+=((target[key]??0)-p[key])*k;
  const motion=Math.min(1,p.legAmp/.6),idle=(1-motion)*(1-p.crouch)*(1-p.photo);
  const phase=Number.isFinite(stride)?stride:0,t=Number.isFinite(time)?time:0;
  const wave=Math.sin(phase),lift=.5-.5*Math.cos(phase*2);
  rig.spine.rotation.x=p.lean;
  rig.spine.rotation.y=.045*wave*motion;
  rig.spine.rotation.z=.035*Math.cos(phase)*motion;
  rig.spine.position.y=.92+p.bob*lift-p.crouch*.3+.004*Math.sin(t*2.4)*idle;
  rig.head.rotation.x=-p.lean*.6+.012*Math.sin(t*1.7)*idle;
  rig.head.rotation.y=.075*Math.sin(t*.65)*idle-.022*wave*motion;
  rig.shirt.scale.y=(rig.shirtRestY??.66)*(1+.012*Math.sin(t*2.4)*idle);
  for(const {hip,knee,side} of rig.legs){
    const ph=phase+(side===1?0:Math.PI),swing=Math.sin(ph),flex=Math.max(0,Math.cos(ph));
    hip.position.y=.89-.42*p.crouch;
    hip.rotation.set(swing*p.legAmp-1.35*p.crouch,0,side*.015*motion);
    knee.rotation.set(-p.knee*flex*flex+1.35*p.crouch,0,0);
  }
  for(const {shoulder,elbow,side} of rig.arms){
    const swing=wave*side,idleSway=Math.sin(t*1.6+side)*.03*idle;
    shoulder.rotation.set(-swing*p.armAmp+idleSway-.85*p.photo-(side===1?.48*p.hold:0),0,side*(rig.streetwear?.085:.025));
    elbow.rotation.set(-(.12+p.knee*.65+.9*p.photo+(side===1?.72*p.hold:0)),0,0);
    if(side===1){shoulder.rotation.x-=1.15*p.wave;elbow.rotation.x-=.95*p.wave;elbow.rotation.z=.24*Math.sin(t*9)*p.wave;}
  }
}

// V18.4: two-link contact solver in joint-parent space; clamps unreachable targets.
export function solveDriverContact(T,upper,lower,endLocal,worldTarget,poleHint){
 if(!upper||!lower||!endLocal||!worldTarget)return false;
 const target=upper.parent.worldToLocal(worldTarget.clone()),origin=upper.position.clone();
 const delta=target.sub(origin),a=lower.position.length(),b=endLocal.length();
 if(!Number.isFinite(delta.length())||a<.001||b<.001)return false;
 const dir=delta.lengthSq()>1e-10?delta.clone().normalize():new T.Vector3(0,-1,0);
 const d=T.MathUtils.clamp(delta.length(),Math.abs(a-b)+.0001,a+b-.0001);
 const along=(a*a+d*d-b*b)/(2*d),off=Math.sqrt(Math.max(0,a*a-along*along));
 const pole=poleHint.clone().addScaledVector(dir,-poleHint.dot(dir));
 if(pole.lengthSq()<1e-8){pole.set(Math.abs(dir.x)<.8?1:0,Math.abs(dir.x)<.8?0:1,0);pole.addScaledVector(dir,-pole.dot(dir));}pole.normalize();
 const elbow=origin.clone().addScaledVector(dir,along).addScaledVector(pole,off);
 upper.quaternion.setFromUnitVectors(lower.position.clone().normalize(),elbow.clone().sub(origin).normalize());
 const goal=origin.clone().addScaledVector(dir,d),lowerDir=goal.sub(elbow).applyQuaternion(upper.quaternion.clone().invert()).normalize();
 lower.quaternion.setFromUnitVectors(endLocal.clone().normalize(),lowerDir);return true;
}
const driverClamp=(v,a,b)=>Math.max(a,Math.min(b,Number.isFinite(v)?v:0));
export function bikeDriverStyle(kind){
 if(kind==='exciter'||kind==='winner')return {seatZ:.12,lean:-.52,footX:.22,footY:.46,footZ:.19};
 if(kind==='wave')return {seatZ:.10,lean:-.44,footX:.22,footY:.46,footZ:.20};
 return {seatZ:.08,lean:-.39,footX:.16,footY:.50,footZ:-.07};
}
export function poseBikeRider(T,rider,rig,bike,dt,time,motion={}){
 if(!rider||!rig||!bike)return;bike.updateWorldMatrix(true,true);
 const style=bikeDriverStyle(bike.userData.kind),steer=driverClamp(motion.steer,-1,1),pitch=driverClamp(motion.pitch,-.07,.07);
 // AB160 V13: optional measured seat surface; preserve legacy bikes and V12 models.
 const seatAnchor=bike.userData.imported&&bike.userData.kind==='ab'?bike.getObjectByName('DriverSeat'):null;
 const seat=seatAnchor?seatAnchor.localToWorld(new T.Vector3(0,.045-.47,0)):bike.localToWorld(new T.Vector3(0,(bike.userData.seatY??.86)-.47,style.seatZ));
 rider.position.copy(seat);bike.getWorldQuaternion(rider.quaternion);
 poseCharacter(rig,POSES.sit,dt,0,time);
 rig.spine.position.y=.62;rig.spine.rotation.set(seatAnchor?-.58+pitch*1.2:style.lean+pitch*1.6,-steer*.035,steer*.035);
 rig.head.rotation.set(-rig.spine.rotation.x*.65,-steer*.19,-steer*.04);
 if(rig.helmet?.visible)for(const hair of rig.hairStyles)hair.visible=false;
 for(const {hip,knee,side} of rig.legs){hip.position.y=.47;hip.rotation.set(1.12,0,side*.28);knee.rotation.set(-2,0,0);}
 rider.updateWorldMatrix(true,true);
 for(const {shoulder,elbow,side,hand} of rig.arms){
  const grip=bike.getObjectByName('Grip_'+side);if(!grip||!hand)continue;
  solveDriverContact(T,shoulder,elbow,hand.position,grip.getWorldPosition(new T.Vector3()),new T.Vector3(side*.55,-1,.25));
 }
 for(const {hip,knee,side} of rig.legs){
  const anchor=bike.getObjectByName('DriverFoot_'+side);
  const goal=anchor?anchor.getWorldPosition(new T.Vector3()):bike.localToWorld(new T.Vector3(side*style.footX,style.footY,style.footZ));
  solveDriverContact(T,hip,knee,new T.Vector3(0,-.402,-.035),goal,new T.Vector3(side*.45,0,-1));
 }
 rider.updateWorldMatrix(true,true);
}
// Cockpit uses the same articulated sleeves/hands; hide everything except the two arms.
export function cockpitArmsOnly(root,rig){
 for(const o of root.children)o.visible=o===rig.spine||rig.sleeves.includes(o);
 for(const o of rig.spine.children)o.visible=rig.arms.some(a=>a.shoulder===o);
 for(const a of rig.arms)a.shoulder.visible=true;
}
export function poseCockpitDriver(T,rider,rig,cabin,rotor,dt,time,motion={}){
 if(!rider||!rig||!cabin||!rotor)return;
 cabin.updateWorldMatrix(true,true);rider.position.copy(cabin.localToWorld(new T.Vector3(-.34,.12,.08)));cabin.getWorldQuaternion(rider.quaternion);
 poseCharacter(rig,POSES.sit,dt,0,time);rig.spine.position.y=.62;rig.spine.rotation.set(-.30+driverClamp(motion.pitch,-.07,.07),0,0);
 rider.updateWorldMatrix(true,true);
 for(const {shoulder,elbow,side,hand} of rig.arms){if(!hand)continue;
  const target=rotor.localToWorld(new T.Vector3(side*.17,.025,.015));
  solveDriverContact(T,shoulder,elbow,hand.position,target,new T.Vector3(side*.7,-1,.1));
 }
 rider.updateWorldMatrix(true,true);
}
