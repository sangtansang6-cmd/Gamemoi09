// Đoạn phố từ điểm xuất hiện đến Tiệm áo Hiên: mặt đường và vỉa hè có texture, mái che, cửa,
// đèn đường, xe máy đỗ, chậu cây và bóng tiếp xúc mềm. Toàn bộ tài sản được tạo bằng code
// (canvas texture và hình học cơ bản), không tải file bên ngoài nên chạy được ngoại tuyến.
//
// Tọa độ khớp với buildCity() trong game.js: mặt tiền Tiệm áo Hiên nằm ở x = -7.47, z = 15.
// Mặt đường trống x ∈ [-4.5, 4.5]; vỉa hè trước mặt tiền x ∈ [-7.47, -4.5].

const WALL_X = -7.47;
const DOOR_Z = 15;

// Bộ sinh số giả ngẫu nhiên có hạt giống: mỗi lần tải ra cùng một texture.
function random(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Tạo canvas và vẽ bằng hàm paint. Chỉ dùng fillRect, arc và fillStyle để kiểm thử với canvas giả.
function paintCanvas(size, paint, width = size, height = size) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  paint(canvas.getContext('2d'), width, height);
  return canvas;
}

export function buildStreet(T, scene, solids) {
  const group = new T.Group();
  group.name = 'street';
  scene.add(group);

  const cube = new T.BoxGeometry(1, 1, 1);
  const cylinder = new T.CylinderGeometry(1, 1, 1, 14);
  const sphere = new T.IcosahedronGeometry(1, 1);
  const planeGeometry = new T.PlaneGeometry(1, 1);

  const textures = [];
  const texture = (canvas, {srgb = false, repeat = [1, 1]} = {}) => {
    const tex = new T.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
    if (srgb) tex.colorSpace = T.SRGBColorSpace;
    textures.push(tex);
    return tex;
  };

  // ---- Texture vật liệu --------------------------------------------------
  // Gạch vỉa hè: ô 64px, mạch vữa tối, hạt nhiễu để tránh phẳng.
  const pavementCanvas = paintCanvas(256, (pen, w, h) => {
    const rnd = random(11);
    pen.fillStyle = '#c9c3ac'; pen.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      const shade = rnd() > .5 ? 'rgba(255,255,255,0.12)' : 'rgba(60,50,40,0.10)';
      pen.fillStyle = shade;
      pen.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2);
    }
    pen.fillStyle = 'rgba(92,82,70,0.7)';
    for (let i = 0; i <= 4; i++) {
      pen.fillRect(i * 64 - 1, 0, 2, h);
      pen.fillRect(0, i * 64 - 1, w, 2);
    }
  });
  const pavementMap = texture(pavementCanvas, {srgb: true, repeat: [1, 5]});
  const pavementBump = texture(pavementCanvas, {repeat: [1, 5]});

  // Nhựa đường: nhiễu tối, vệt sáng nhẹ.
  const asphaltCanvas = paintCanvas(256, (pen, w, h) => {
    const rnd = random(29);
    pen.fillStyle = '#3d4a53'; pen.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      pen.fillStyle = rnd() > .5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)';
      pen.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 3, 2 + rnd() * 3);
    }
  });
  const asphaltMap = texture(asphaltCanvas, {srgb: true, repeat: [1, 9]});
  const asphaltBump = texture(asphaltCanvas, {repeat: [1, 9]});

  // Vải bạt sọc đỏ và kem cho mái che.
  const awningCanvas = paintCanvas(64, (pen, w, h) => {
    const bands = 10;
    for (let i = 0; i < bands; i++) {
      pen.fillStyle = i % 2 ? '#f4e6c8' : '#a94736';
      pen.fillRect(0, (i * h) / bands, w, h / bands);
    }
  });
  const awningMap = texture(awningCanvas, {srgb: true});

  // Quầng sáng và bóng mềm: nhiều vòng tròn lồng nhau với độ trong suốt tăng dần.
  function radialCanvas(rgb, peak) {
    return paintCanvas(128, (pen, w) => {
      const steps = 14;
      for (let i = steps; i >= 1; i--) {
        pen.fillStyle = `rgba(${rgb},${(peak / steps).toFixed(4)})`;
        pen.beginPath();
        pen.arc(w / 2, w / 2, (w / 2) * (i / steps), 0, Math.PI * 2);
        pen.fill();
      }
    });
  }
  const softShadowMap = texture(radialCanvas('20,30,36', .9), {srgb: true});
  const glowMap = texture(radialCanvas('255,214,140', 1), {srgb: true});

  // ---- Vật liệu ---------------------------------------------------------
  const materials = {
    pavement: new T.MeshStandardMaterial({color: 0xffffff, map: pavementMap, bumpMap: pavementBump, bumpScale: .6, roughness: .92}),
    asphalt: new T.MeshStandardMaterial({color: 0xffffff, map: asphaltMap, bumpMap: asphaltBump, bumpScale: .9, roughness: .85}),
    awning: new T.MeshStandardMaterial({color: 0xffffff, map: awningMap, roughness: .7}),
    shadow: new T.MeshBasicMaterial({map: softShadowMap, color: 0x1a252b, transparent: true, opacity: .75, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}),
    glow: new T.SpriteMaterial({map: glowMap, color: 0xffd68c, transparent: true, depthWrite: false, blending: T.AdditiveBlending}),
    trim: new T.MeshStandardMaterial({color: 0x5b3a2c, roughness: .6}),
    glass: new T.MeshStandardMaterial({color: 0x9fd9d2, emissive: 0x3c6b64, emissiveIntensity: .45, roughness: .15, metalness: .1}),
    brass: new T.MeshStandardMaterial({color: 0xc9a14a, roughness: .35, metalness: .7}),
    metal: new T.MeshStandardMaterial({color: 0x3c4a54, roughness: .5, metalness: .4}),
    lampHead: new T.MeshStandardMaterial({color: 0xfff0c8, emissive: 0xffd68c, emissiveIntensity: .9, roughness: .3}),
    clay: new T.MeshStandardMaterial({color: 0xb9835d, roughness: .85}),
    leaf: new T.MeshStandardMaterial({color: 0x4f8a5a, roughness: .9}),
    leafDark: new T.MeshStandardMaterial({color: 0x376847, roughness: .9}),
    bikeBody: new T.MeshStandardMaterial({color: 0x2f6f8f, roughness: .45, metalness: .2}),
    rubber: new T.MeshStandardMaterial({color: 0x171c21, roughness: .9}),
    seat: new T.MeshStandardMaterial({color: 0x23262b, roughness: .7}),
  };

  // Hộp: đặt một khối hình hộp có tâm (x, y, z) và kích thước (w, h, d).
  function box(mat, x, y, z, w, h, d, parent = group) {
    const mesh = new T.Mesh(cube, mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    parent.add(mesh);
    return mesh;
  }
  function blob(x, z, radiusX, radiusZ, opacity = .8) {
    const mat = materials.shadow.clone();
    mat.opacity = opacity;
    const disk = new T.Mesh(planeGeometry, mat);
    disk.rotation.x = -Math.PI / 2;
    disk.position.set(x, .195, z);
    disk.scale.set(radiusX * 2, radiusZ * 2, 1);
    group.add(disk);
    return disk;
  }
  // Đưa vào danh sách va chạm (cùng định dạng solids của game.js: [x, z, nửa chiều rộng, nửa chiều sâu]).
  const block = (x, z, hw, hd) => solids.push([x, z, hw, hd]);

  // ---- Mặt đường và vỉa hè ------------------------------------------------
  // Lớp phủ texture đặt trên mặt đường và vỉa hè; mặt đường thấp hơn vạch kẻ nên vạch vẫn hiện.
  const road = new T.Mesh(planeGeometry, materials.asphalt);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, .036, 13);
  road.scale.set(9, 26, 1);
  group.add(road);

  const sidewalk = new T.Mesh(planeGeometry, materials.pavement);
  sidewalk.rotation.x = -Math.PI / 2;
  sidewalk.position.set((WALL_X - 4.5) / 2, .186, 13);
  sidewalk.scale.set(-WALL_X - 4.5 - .05, 22, 1);
  group.add(sidewalk);

  // Bóng tiếp xúc: chân cột đèn, chậu cây, xe máy và bóng dưới mái che.
  blob(-6.6, DOOR_Z, 1.6, 5.4, .45);

  // ---- Mái che Tiệm áo Hiên -----------------------------------------------
  // Mái nghiêng xuống phía đường, bề mặt có sọc. Mép trước có các cuộn tròn như vải bạt thật.
  const awningDepth = 1.5, awningLength = 9.6, awningPivotX = WALL_X + awningDepth / 2, awningY = 3.0;
  const awning = new T.Mesh(cube, materials.awning);
  awning.position.set(awningPivotX, awningY, DOOR_Z);
  awning.scale.set(awningDepth, .05, awningLength);
  awning.rotation.z = -.165;
  group.add(awning);
  const frontX = awningPivotX + Math.cos(.165) * awningDepth / 2;
  const frontY = awningY - Math.sin(.165) * awningDepth / 2 - .02;
  // Mười cuộn vải dùng chung một InstancedMesh để chỉ tốn một lượt vẽ.
  const rollCount = 10;
  const rolls = new T.InstancedMesh(cylinder, materials.awning, rollCount);
  const rollMatrix = new T.Matrix4(), rollQuat = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, 0, 0));
  for (let i = 0; i < rollCount; i++) {
    rollMatrix.compose(
      new T.Vector3(frontX, frontY, DOOR_Z - awningLength / 2 + .49 + i * .98),
      rollQuat,
      new T.Vector3(.1, .98, .1));
    rolls.setMatrixAt(i, rollMatrix);
  }
  rolls.instanceMatrix.needsUpdate = true;
  group.add(rolls);
  // Hai thanh đỡ mái bằng kim loại, gắn vào tường.
  for (const z of [DOOR_Z - 3.5, DOOR_Z + 3.5]) {
    box(materials.metal, WALL_X + .06, 3.12, z, .12, .12, .12);
  }

  // ---- Cửa Tiệm áo Hiên ----------------------------------------------------
  // Khung gỗ, kính có ánh đèn bên trong và tay nắm đồng ở giữa đường nối.
  const doorBottom = .455;
  const doorCenterY = doorBottom + 1.0;
  box(materials.trim, WALL_X - .02, doorCenterY, DOOR_Z, .1, 2.1, 1.45);
  box(materials.glass, WALL_X + .14, doorCenterY, DOOR_Z, .05, 1.8, 1.1);
  box(materials.trim, WALL_X + .15, doorCenterY + .92, DOOR_Z, .06, .1, 1.15);
  box(materials.trim, WALL_X + .15, doorCenterY - .92, DOOR_Z, .06, .1, 1.15);
  box(materials.brass, WALL_X + .18, doorCenterY - .1, DOOR_Z + .45, .05, .05, .05);
  box(materials.brass, WALL_X + .18, doorCenterY - .1, DOOR_Z + .25, .05, .05, .05);
  // Biển MỞ CỬA dán lên kính cửa và hai đèn tường ấm đối xứng hai bên.
  const openCanvas = paintCanvas(128, (pen, w, h) => {
    pen.fillStyle = '#1e3b38'; pen.fillRect(0, 0, w, h);
    pen.strokeStyle = '#ffe2aa'; pen.lineWidth = 4; pen.strokeRect(5, 5, w - 10, h - 10);
    pen.fillStyle = '#ffe2aa'; pen.font = 'bold 28px system-ui'; pen.textAlign = 'center'; pen.textBaseline = 'middle';
    pen.fillText('MỞ CỬA', w / 2, h / 2 + 2, w - 20);
  }, 128, 48);
  const openSign = new T.Mesh(planeGeometry, new T.MeshBasicMaterial({map: texture(openCanvas, {srgb: true})}));
  openSign.position.set(WALL_X + .2, doorCenterY + .5, DOOR_Z);
  openSign.rotation.y = Math.PI / 2;
  openSign.scale.set(.9, .34, 1);
  group.add(openSign);
  for (const z of [DOOR_Z - 2.6, DOOR_Z + 2.6]) {
    const lampX = WALL_X + .2;
    box(materials.metal, lampX, 2.2, z, .14, .3, .14);
    box(materials.lampHead, lampX + .09, 2.2, z, .05, .22, .22);
    const glow = new T.Sprite(materials.glow);
    glow.position.set(lampX + .3, 2.2, z);
    glow.scale.set(.9, .9, 1);
    group.add(glow);
  }

  // Bậc tam cấp trước cửa. Thấp và không chặn đường đi nên không đặt vào danh sách va chạm.
  box(materials.clay, WALL_X + .75, .12, DOOR_Z, 1.2, .24, 2.2);

  // ---- Đèn đường -----------------------------------------------------------
  // Cột thép, cần vươn ra đường và đầu đèn ấm. Quầng sáng là sprite cộng sáng, không phải đèn động.
  function streetLamp(z) {
    const x = -5.9;
    const pole = new T.Mesh(cylinder, materials.metal);
    pole.position.set(x, 2.1, z);
    pole.scale.set(.07, 4.2, .07);
    group.add(pole);
    const base = new T.Mesh(cylinder, materials.metal);
    base.position.set(x, .3, z);
    base.scale.set(.22, .24, .22);
    group.add(base);
    box(materials.metal, x + .62, 4.1, z, 1.3, .06, .06);
    box(materials.lampHead, x + 1.3, 3.95, z, .36, .1, .36);
    const glow = new T.Sprite(materials.glow);
    glow.position.set(x + 1.3, 3.8, z);
    glow.scale.set(1.8, 1.8, 1);
    group.add(glow);
    blob(x, z, .45, .45, .5);
    block(x, z, .22, .22);
  }
  streetLamp(6.5);
  streetLamp(21.5);

  // ---- Chậu cây hai bên cửa ------------------------------------------------
  function planter(x, z) {
    const pot = new T.Mesh(cylinder, materials.clay);
    pot.position.set(x, .45, z);
    pot.scale.set(.62, .55, .62);
    group.add(pot);
    const offsets = [[0, 0], [.32, .18], [-.3, .22], [.1, -.32]];
    offsets.forEach(([dx, dz], i) => {
      const bush = new T.Mesh(sphere, i % 2 ? materials.leaf : materials.leafDark);
      bush.position.set(x + dx, 1.05 + (i % 2) * .15, z + dz);
      bush.scale.set(.42, .38, .42);
      group.add(bush);
    });
    blob(x, z, .75, .75, .45);
    block(x, z, .66, .66);
  }
  planter(-6.1, 12.6);
  planter(-6.1, 17.4);

  // ---- Xe máy đỗ bên lề -----------------------------------------------------
  // Xe đặt dọc theo đường, chống chân, hướng về phía mặt đường.
  function motorbike(x, z) {
    const bike = new T.Group();
    bike.position.set(x, .18, z);
    bike.rotation.y = .12;
    group.add(bike);
    for (const dz of [-.62, .62]) {
      const wheel = new T.Mesh(cylinder, materials.rubber);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(0, .3, dz);
      wheel.scale.set(.3, .14, .3);
      bike.add(wheel);
    }
    box(materials.bikeBody, 0, .48, .05, .32, .26, .9, bike);
    box(materials.seat, 0, .7, -.22, .28, .1, .48, bike);
    box(materials.metal, 0, .92, .48, .48, .05, .05, bike);
    box(materials.metal, 0, .75, .44, .06, .4, .06, bike);
    blob(x, z, .3, .9, .5);
    block(x, z, .3, .95);
  }
  motorbike(-5.55, 10.2);

  return {group, textures, materials, geometries: [cube, cylinder, sphere, planeGeometry]};
}
