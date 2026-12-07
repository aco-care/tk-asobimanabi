import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * 2歳児向け「ころがる のは どっち？」リアル3D物理アニメーションステージ（Three.js）
 * - 球・丸：地面とスリップしない正確な転がり（Δx = R·Δθ）
 * - 瓶・缶・鉛筆・円柱（つつ）：横に倒れて丸い側面を地面につけ、ラベルや模様がぐるぐる回りながらスリップなしで転がる
 * - とんがり（円すい）：現実どおり頂点を地面に固定し、母線を地面に密着させたまま
 *   「公転φ ＋ 自転θ = (L/R)·φ」の厳密な非スリップ条件でぐるっと円を描いて転がる
 * - 転がらない物：押しても角や平らな面で「ごとん！ぺたっ！」と止まる様子を3Dで再現
 */

function makeCanvasTexture(width, height, drawFn) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createGrassTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#9CE7AE';
    ctx.fillRect(0, 0, w, h);
    // やさしい芝生のしま模様（転がるスピード感が一目でわかる！）
    ctx.fillStyle = '#89DC9D';
    const stripeW = 48;
    for (let x = 0; x < w; x += stripeW * 2) {
      ctx.fillRect(x, 0, stripeW, h);
    }
    // 小さなクローバー点々
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = 0; i < 42; i++) {
      const rx = ((i * 97) % w);
      const ry = ((i * 151) % h);
      ctx.beginPath();
      ctx.arc(rx, ry, 4 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function createWatermelonTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#43B05C';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1E6B34';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const bx = (i + 0.5) * (w / 8);
      ctx.beginPath();
      for (let y = 0; y <= h; y += 16) {
        const dx = Math.sin((y / h) * Math.PI * 4 + i) * 11;
        if (y === 0) ctx.moveTo(bx + dx, y);
        else ctx.lineTo(bx + dx, y);
      }
      ctx.stroke();
    }
  });
}

function createBaseballTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#E54D3D';
    ctx.lineWidth = 7;
    const drawSeam = (offsetX) => {
      ctx.beginPath();
      for (let y = 0; y <= h; y += 6) {
        const x = offsetX + Math.sin((y / h) * Math.PI * 2) * 34;
        if (y === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      for (let y = 12; y < h; y += 18) {
        const x = offsetX + Math.sin((y / h) * Math.PI * 2) * 34;
        ctx.beginPath();
        ctx.moveTo(x - 10, y - 4);
        ctx.lineTo(x + 10, y + 4);
        ctx.stroke();
      }
    };
    drawSeam(w * 0.25);
    drawSeam(w * 0.75);
  });
}

function createSoccerTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2B374E';
    const spots = [
      [64, 64], [192, 64], [320, 64], [448, 64],
      [128, 128], [256, 128], [384, 128], [0, 128], [512, 128],
      [64, 192], [192, 192], [320, 192], [448, 192],
    ];
    for (const [cx, cy] of spots) {
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = (k * Math.PI * 2) / 5 - Math.PI / 2;
        const px = cx + Math.cos(a) * 26;
        const py = cy + Math.sin(a) * 26;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  });
}

function createCanLabelTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    // 缶の帯（白＋黄ライン＋赤いトマトが周囲に3つ → 回転が一目でわかる！）
    ctx.fillStyle = '#FFE29A';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 34, w, h - 68);
    ctx.fillStyle = '#FF9457';
    ctx.fillRect(0, 34, w, 12);
    ctx.fillRect(0, h - 46, w, 12);

    for (let i = 0; i < 3; i++) {
      const cx = (i + 0.5) * (w / 3);
      const cy = h / 2 + 6;
      // 赤いトマト
      ctx.fillStyle = '#FF595E';
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.fill();
      // つや
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(cx - 14, cy - 12, 11, 0, Math.PI * 2);
      ctx.fill();
      // 緑のへた
      ctx.strokeStyle = '#38B000';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - 16, cy - 36);
      ctx.lineTo(cx, cy - 26);
      ctx.lineTo(cx + 16, cy - 36);
      ctx.moveTo(cx, cy - 46);
      ctx.lineTo(cx, cy - 26);
      ctx.stroke();
    }
  });
}

function createBottleLabelTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#47AD7F';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FFF7E0';
    ctx.fillRect(0, 54, w, 148);
    ctx.fillStyle = '#FFB830';
    ctx.fillRect(0, 54, w, 12);
    ctx.fillRect(0, 190, w, 12);
    // 回転がハッキリ見えるピンクのいちご模様を3周配置
    for (let i = 0; i < 3; i++) {
      const cx = (i + 0.5) * (w / 3);
      const cy = 128;
      ctx.fillStyle = '#FF6B8B';
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#48C78E';
      ctx.beginPath();
      ctx.arc(cx, cy - 32, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function createPencilBarrelTexture() {
  return makeCanvasTexture(512, 128, (ctx, w, h) => {
    ctx.fillStyle = '#FFB830';
    ctx.fillRect(0, 0, w, h);
    // 丸軸に明るい縦ストライプ＆星模様 → 転がる回転がくっきり見える！
    ctx.fillStyle = '#FF9436';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(i * (w / 6), 0, w / 12, h);
    }
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 6; i++) {
      const cx = (i + 0.25) * (w / 6);
      ctx.beginPath();
      ctx.arc(cx, h * 0.35, 11, 0, Math.PI * 2);
      ctx.arc(cx, h * 0.68, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function createCylinderStripeTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#FF8FA3';
    ctx.fillRect(0, 0, w, h);
    // 縦のストライプ＋白ドットで円柱の自転を100%明確に！
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#FF758F' : '#FFB3C1';
      ctx.fillRect(i * (w / 6), 0, w / 6, h);
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath();
      ctx.arc((i + 0.5) * (w / 6), h * 0.32, 18, 0, Math.PI * 2);
      ctx.arc((i + 0.5) * (w / 6), h * 0.68, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function createConeStripeTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    // とんがり帽子のカラフルストライプ＋ドット（自転が地面と噛み合う様子がくっきり見える！）
    const colors = ['#FFD166', '#FFA94D', '#FFE066', '#FF9457', '#FFD166', '#FF758F'];
    for (let i = 0; i < colors.length; i++) {
      ctx.fillStyle = colors[i];
      ctx.fillRect(i * (w / colors.length), 0, w / colors.length + 1, h);
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath();
      ctx.arc((i + 0.5) * (w / colors.length), h * 0.68, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    // 底面のふち帯
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, h - 22, w, 22);
  });
}

function createCircleFaceTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#FF9F43';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FFB85C';
    ctx.beginPath();
    ctx.arc(128, 128, 108, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3A2E2E';
    ctx.beginPath();
    ctx.arc(96, 114, 12, 0, Math.PI * 2);
    ctx.arc(160, 114, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3A2E2E';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(128, 134, 28, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  });
}

function createMilkTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#4BA8E8';
    ctx.fillRect(0, 64, w, 86);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MILK', 128, 126);
  });
}

function createSpinningCapTexture(baseColor, accentColor) {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(128, 128, 96, 0, Math.PI * 2);
    ctx.stroke();
    // 端面の回転が一目でわかるスポーク＆ドット
    ctx.fillStyle = accentColor;
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(128 + Math.cos(a) * 54, 128 + Math.sin(a) * 54, 16, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(128, 128, 18, 0, Math.PI * 2);
    ctx.fill();
  });
}

/**
 * 各アイテム（転がる10種＋転がらない10種）の3Dモデルを構築
 * 返り値: { group, motionType, radius, coneHeight }
 * - motionType: 'sphere' | 'wheel' | 'cylinder' | 'cone' | 'plop'
 */
function buildItem3D(kind) {
  const group = new THREE.Group();

  // --- 1. 球体（まるいスイカ・やきゅうボール・サッカーボール） ---
  if (kind === 'watermelon_whole' || kind === 'baseball' || kind === 'soccer_ball') {
    const R = 0.62;
    const tex =
      kind === 'watermelon_whole'
        ? createWatermelonTexture()
        : kind === 'baseball'
          ? createBaseballTexture()
          : createSoccerTexture();
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.05 });
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(R, 36, 24), mat);
    mesh.castShadow = true;
    group.add(mesh);

    if (kind === 'watermelon_whole') {
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.07, 0.16, 10),
        new THREE.MeshStandardMaterial({ color: '#4D8B31', roughness: 0.7 })
      );
      stem.position.y = R + 0.05;
      group.add(stem);
    }
    return { group, motionType: 'sphere', radius: R };
  }

  // --- 2. まる（立体の木のコイン型でタイヤのように転がる） ---
  if (kind === 'circle') {
    const R = 0.62;
    const faceTex = createCircleFaceTexture();
    const sideMat = new THREE.MeshStandardMaterial({ color: '#FF9436', roughness: 0.4 });
    const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.35 });
    // CylinderGeometry はデフォルトY軸なので、Xで90度回してZ軸（手前向き円盤）にする
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.26, 36), [sideMat, faceMat, faceMat]);
    disc.rotation.x = Math.PI / 2;
    disc.castShadow = true;
    group.add(disc);
    return { group, motionType: 'wheel', radius: R };
  }

  // --- 3. 円柱グループ（びん・かんづめ・えんぴつ・まるいつつ） ---
  // ローカル座標で「円柱の中心軸＝Y軸、中心＝(0,0,0)」として作成し、
  // アニメーション時に横に倒して（X軸回りに90°倒して軸をZ向きにし）Z軸回りにスリップなしで自転させます！
  if (kind === 'tomato_can') {
    const R = 0.46;
    const H = 1.18;
    const labelTex = createCanLabelTexture();
    const capTex = createSpinningCapTexture('#E2E8F0', '#94A3B8');
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, H, 36),
      [
        new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.35 }),
        new THREE.MeshStandardMaterial({ map: capTex, roughness: 0.3, metalness: 0.35 }),
        new THREE.MeshStandardMaterial({ map: capTex, roughness: 0.3, metalness: 0.35 }),
      ]
    );
    body.castShadow = true;
    group.add(body);
    return { group, motionType: 'cylinder', radius: R, length: H };
  }

  if (kind === 'bottle') {
    const R = 0.38;
    const bodyH = 1.05;
    const labelTex = createBottleLabelTexture();
    const greenGlass = new THREE.MeshStandardMaterial({ color: '#47AD7F', roughness: 0.22, metalness: 0.08 });
    const capTex = createSpinningCapTexture('#47AD7F', '#2E7D5A');

    // 胴体
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, bodyH, 32),
      [
        new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.28 }),
        greenGlass,
        new THREE.MeshStandardMaterial({ map: capTex, roughness: 0.3 }),
      ]
    );
    body.position.y = -0.22;
    body.castShadow = true;
    group.add(body);

    // 肩（テーパー）
    const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.16, R, 0.34, 28), greenGlass);
    shoulder.position.y = 0.47;
    shoulder.castShadow = true;
    group.add(shoulder);

    // 首
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.36, 24), greenGlass);
    neck.position.y = 0.8;
    neck.castShadow = true;
    group.add(neck);

    // 黄色いキャップ（端面模様で回転がくっきり！）
    const yellowCap = createSpinningCapTexture('#FFB830', '#D97706');
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.17, 0.18, 24),
      [
        new THREE.MeshStandardMaterial({ color: '#FFB830', roughness: 0.35 }),
        new THREE.MeshStandardMaterial({ map: yellowCap, roughness: 0.35 }),
        new THREE.MeshStandardMaterial({ color: '#FFB830', roughness: 0.35 }),
      ]
    );
    cap.position.y = 1.04;
    cap.castShadow = true;
    group.add(cap);

    return { group, motionType: 'cylinder', radius: R, length: 1.8 };
  }

  if (kind === 'pencil') {
    const R = 0.22;
    const shaftTex = createPencilBarrelTexture();
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, 1.32, 24),
      new THREE.MeshStandardMaterial({ map: shaftTex, roughness: 0.4 })
    );
    shaft.castShadow = true;
    group.add(shaft);

    // 金属リング
    const ferrule = new THREE.Mesh(
      new THREE.CylinderGeometry(R * 1.02, R * 1.02, 0.18, 24),
      new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.3, metalness: 0.45 })
    );
    ferrule.position.y = 0.75;
    ferrule.castShadow = true;
    group.add(ferrule);

    // ピンク消しゴム
    const eraserTex = createSpinningCapTexture('#FF8FA3', '#E65C7B');
    const eraser = new THREE.Mesh(
      new THREE.CylinderGeometry(R * 0.98, R * 0.98, 0.24, 24),
      [
        new THREE.MeshStandardMaterial({ color: '#FF8FA3', roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ map: eraserTex, roughness: 0.5 }),
        new THREE.MeshStandardMaterial({ color: '#FF8FA3', roughness: 0.5 }),
      ]
    );
    eraser.position.y = 0.96;
    eraser.castShadow = true;
    group.add(eraser);

    // 削った木
    const wood = new THREE.Mesh(
      new THREE.ConeGeometry(R, 0.42, 24),
      new THREE.MeshStandardMaterial({ color: '#F6D1A7', roughness: 0.65 })
    );
    wood.rotation.z = Math.PI;
    wood.position.y = -0.87;
    wood.castShadow = true;
    group.add(wood);

    // 芯
    const lead = new THREE.Mesh(
      new THREE.ConeGeometry(R * 0.34, 0.16, 16),
      new THREE.MeshStandardMaterial({ color: '#2F2626', roughness: 0.5 })
    );
    lead.rotation.z = Math.PI;
    lead.position.y = -1.03;
    group.add(lead);

    return { group, motionType: 'cylinder', radius: R, length: 2.1 };
  }

  if (kind === 'cylinder') {
    const R = 0.48;
    const H = 1.24;
    const stripeTex = createCylinderStripeTexture();
    const capTex = createSpinningCapTexture('#FFB3C1', '#E65C7B');
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(R, R, H, 36),
      [
        new THREE.MeshStandardMaterial({ map: stripeTex, roughness: 0.35 }),
        new THREE.MeshStandardMaterial({ map: capTex, roughness: 0.35 }),
        new THREE.MeshStandardMaterial({ map: capTex, roughness: 0.35 }),
      ]
    );
    mesh.castShadow = true;
    group.add(mesh);
    return { group, motionType: 'cylinder', radius: R, length: H };
  }

  // --- 4. とんがり（円すい）：厳密な非スリップ円運動 ---
  if (kind === 'cone') {
    const R = 0.58;
    const H = 1.56;
    const sideTex = createConeStripeTexture();
    const baseTex = createSpinningCapTexture('#FFE699', '#FF8243');
    const coneMesh = new THREE.Mesh(
      new THREE.ConeGeometry(R, H, 36, 1, false),
      [
        new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.38 }),
        new THREE.MeshStandardMaterial({ map: baseTex, roughness: 0.38 }),
      ]
    );
    // 頂点を原点(0, 0, 0)に置くため -H/2 シフト
    coneMesh.position.y = -H / 2;
    coneMesh.castShadow = true;
    group.add(coneMesh);

    // 頂点のピンクぽんぽん（中心が動かない目印！）
    const pom = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 18, 14),
      new THREE.MeshStandardMaterial({ color: '#FF6B8B', roughness: 0.4 })
    );
    pom.position.y = 0.02;
    pom.castShadow = true;
    group.add(pom);

    return { group, motionType: 'cone', radius: R, coneHeight: H };
  }

  // --- 5. 転がらない立体たち（ごとん！ぺたっ！と平らな面で止まる） ---
  if (kind === 'cube') {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.05, 1.05),
      new THREE.MeshStandardMaterial({ color: '#58B4F5', roughness: 0.4 })
    );
    box.position.y = 0.525;
    box.castShadow = true;
    group.add(box);
    return { group, motionType: 'plop', halfW: 0.525 };
  }

  if (kind === 'square') {
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.05, 0.28),
      new THREE.MeshStandardMaterial({ color: '#58B4F5', roughness: 0.4 })
    );
    plate.position.y = 0.525;
    plate.castShadow = true;
    group.add(plate);
    return { group, motionType: 'plop', halfW: 0.525 };
  }

  if (kind === 'triangle' || kind === 'triangle_ruler' || kind === 'triangular_prism') {
    const shape = new THREE.Shape();
    shape.moveTo(-0.58, 0);
    shape.lineTo(0.58, 0);
    shape.lineTo(-0.58, 1.08);
    shape.closePath();
    const depth = kind === 'triangular_prism' ? 0.86 : 0.22;
    const color =
      kind === 'triangular_prism'
        ? '#A78BFA'
        : kind === 'triangle_ruler'
          ? '#7DD3FC'
          : '#5CD68D';
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
    geo.translate(0, 0, -depth / 2);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.4 }));
    mesh.castShadow = true;
    group.add(mesh);
    return { group, motionType: 'plop', halfW: 0.58 };
  }

  if (kind === 'milk_carton') {
    const milkTex = createMilkTexture();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 1.05, 0.76),
      new THREE.MeshStandardMaterial({ map: milkTex, roughness: 0.45 })
    );
    body.position.y = 0.525;
    body.castShadow = true;
    group.add(body);

    const roofShape = new THREE.Shape();
    roofShape.moveTo(-0.38, 0);
    roofShape.lineTo(0.38, 0);
    roofShape.lineTo(0, 0.34);
    roofShape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 0.76, bevelEnabled: false });
    roofGeo.translate(0, 1.05, -0.38);
    const roof = new THREE.Mesh(roofGeo, new THREE.MeshStandardMaterial({ color: '#93D5FA', roughness: 0.45 }));
    roof.castShadow = true;
    group.add(roof);
    return { group, motionType: 'plop', halfW: 0.38 };
  }

  if (kind === 'watermelon_cut') {
    const shape = new THREE.Shape();
    shape.absarc(0, 0.65, 0.65, Math.PI, 0, false);
    shape.closePath();
    // 切った平らな面を下にして「ぺたっ！」と止まる姿勢
    const flatShape = new THREE.Shape();
    flatShape.moveTo(-0.68, 0);
    flatShape.lineTo(0.68, 0);
    flatShape.absarc(0, 0, 0.68, 0, Math.PI, false);
    const geo = new THREE.ExtrudeGeometry(flatShape, { depth: 0.34, bevelEnabled: false });
    geo.translate(0, 0, -0.17);
    const rind = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#FF5D6C', roughness: 0.45 }));
    rind.castShadow = true;
    group.add(rind);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.07, 12, 24, Math.PI),
      new THREE.MeshStandardMaterial({ color: '#3BA453', roughness: 0.5 })
    );
    rim.castShadow = true;
    group.add(rim);
    return { group, motionType: 'plop', halfW: 0.68 };
  }

  if (kind === 'cutting_board') {
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(1.45, 0.16, 0.92),
      new THREE.MeshStandardMaterial({ color: '#E8B87D', roughness: 0.6 })
    );
    board.position.y = 0.08;
    board.castShadow = true;
    group.add(board);
    return { group, motionType: 'plop', halfW: 0.72 };
  }

  if (kind === 'sneaker') {
    const sole = new THREE.Mesh(
      new THREE.BoxGeometry(1.36, 0.2, 0.56),
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.5 })
    );
    sole.position.y = 0.1;
    sole.castShadow = true;
    group.add(sole);

    const upper = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.46, 0.5),
      new THREE.MeshStandardMaterial({ color: '#56A8F5', roughness: 0.45 })
    );
    upper.position.set(-0.14, 0.42, 0);
    upper.castShadow = true;
    group.add(upper);

    const toe = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.24, 0.48),
      new THREE.MeshStandardMaterial({ color: '#FFD166', roughness: 0.45 })
    );
    toe.position.set(0.42, 0.3, 0);
    toe.castShadow = true;
    group.add(toe);
    return { group, motionType: 'plop', halfW: 0.68 };
  }

  // glove（ぽてっとした茶色革グローブ）
  const gloveBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.02, 0.34, 0.95),
    new THREE.MeshStandardMaterial({ color: '#C97B42', roughness: 0.65 })
  );
  gloveBase.position.y = 0.17;
  gloveBase.castShadow = true;
  group.add(gloveBase);

  const pocket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.14, 20),
    new THREE.MeshStandardMaterial({ color: '#9C5525', roughness: 0.75 })
  );
  pocket.position.set(0, 0.34, 0.04);
  group.add(pocket);
  return { group, motionType: 'plop', halfW: 0.52 };
}

export default function Rolling3DStage({ item, animKey, onReplay }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !item) return undefined;

    const width = Math.max(container.clientWidth || 340, 260);
    const height = Math.max(container.clientHeight || 190, 150);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'default' });
    } catch (_) {
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const isCone = item.illustration === 'cone';
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    if (isCone) {
      camera.position.set(0, 4.15, 4.55);
      camera.lookAt(0, 0.18, 0.1);
    } else {
      camera.position.set(0, 2.35, 5.15);
      camera.lookAt(0, 0.5, 0);
    }

    // 明るい絵本の光
    const hemi = new THREE.HemisphereLight('#FFFFFF', '#94E0A8', 1.1);
    scene.add(hemi);

    const dir = new THREE.DirectionalLight('#FFFBF0', 1.25);
    dir.position.set(3.5, 6.5, 4.5);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.left = -4.5;
    dir.shadow.camera.right = 4.5;
    dir.shadow.camera.top = 4.5;
    dir.shadow.camera.bottom = -4.5;
    scene.add(dir);

    // 草原の地面
    const grassTex = createGrassTexture();
    grassTex.wrapS = THREE.RepeatWrapping;
    grassTex.wrapT = THREE.RepeatWrapping;
    grassTex.repeat.set(3, 3);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 12),
      new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92 })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // 構築した3Dオブジェクトを配置
    const built = buildItem3D(item.illustration);
    const { group: itemMesh, motionType, radius = 0.5, coneHeight = 1.56 } = built;

    // 転がりリグ構築
    const rootRig = new THREE.Group();
    scene.add(rootRig);

    let spinNode = null;
    let tiltNode = null;
    let orbitNode = null;
    let moveNode = null;
    let dustRing = null;

    if (motionType === 'sphere' || motionType === 'wheel') {
      moveNode = new THREE.Group();
      moveNode.position.set(-2.15, radius, 0);
      spinNode = new THREE.Group();
      spinNode.add(itemMesh);
      moveNode.add(spinNode);
      rootRig.add(moveNode);
    } else if (motionType === 'cylinder') {
      // 3/4斜めアングル：丸い端面＋側面のラベル両方が見える状態で「倒れて→スリップなしで転がる」
      rootRig.rotation.y = -0.42;
      moveNode = new THREE.Group();
      moveNode.position.set(-1.95, 0, 0);

      // 最初は立っていて、0.4秒で手前方向(Z軸向き)へ倒れる
      tiltNode = new THREE.Group();
      spinNode = new THREE.Group();
      spinNode.add(itemMesh);
      tiltNode.add(spinNode);
      moveNode.add(tiltNode);
      rootRig.add(moveNode);
    } else if (motionType === 'cone') {
      const L = Math.sqrt(radius * radius + coneHeight * coneHeight);
      // 地面に円形の点線トラック＋中心マーカーを描画
      const trackRing = new THREE.Mesh(
        new THREE.RingGeometry(L - 0.055, L + 0.055, 64),
        new THREE.MeshBasicMaterial({ color: '#FFFFFF', side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
      );
      trackRing.rotation.x = -Math.PI / 2;
      trackRing.position.y = 0.012;
      scene.add(trackRing);

      const centerPin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, 0.04, 24),
        new THREE.MeshStandardMaterial({ color: '#FF6B8B', roughness: 0.35 })
      );
      centerPin.position.y = 0.02;
      scene.add(centerPin);

      orbitNode = new THREE.Group();
      tiltNode = new THREE.Group();
      spinNode = new THREE.Group();
      spinNode.add(itemMesh);
      tiltNode.add(spinNode);
      orbitNode.add(tiltNode);
      rootRig.add(orbitNode);
    } else {
      // plop（転がらない物）
      moveNode = new THREE.Group();
      moveNode.position.set(0, 0, 0);
      tiltNode = new THREE.Group();
      tiltNode.add(itemMesh);
      moveNode.add(tiltNode);
      rootRig.add(moveNode);

      // ぺたっ！のとき地面に出る小さな白いぷわっとリング
      dustRing = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.72, 32),
        new THREE.MeshBasicMaterial({ color: '#FFFFFF', side: THREE.DoubleSide, transparent: true, opacity: 0 })
      );
      dustRing.rotation.x = -Math.PI / 2;
      dustRing.position.y = 0.018;
      scene.add(dustRing);
    }

    // アニメーションループ
    let rafId = 0;
    const startTime = performance.now();

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

    const animate = (now) => {
      const elapsed = (now - startTime) / 1000;

      if (motionType === 'sphere' || motionType === 'wheel') {
        const dur = 2.05;
        const p = Math.min(elapsed / dur, 1);
        const eased = easeOutCubic(p);
        const dist = 4.2 * eased;
        const theta = dist / radius;
        moveNode.position.x = -2.1 + dist;
        moveNode.position.y = radius;
        // 地面に密着した厳密な非スリップ回転（+X進行 → -Z回転）
        spinNode.rotation.z = -theta;
      } else if (motionType === 'cylinder') {
        // 0.00〜0.42s：横に倒れる / 0.42〜2.55s：丸い側面でスリップなし回転しながら転がる
        const tipDur = 0.42;
        const standY = (built.length || 1.2) * 0.5;
        if (elapsed < tipDur) {
          const tp = easeInOutSine(elapsed / tipDur);
          tiltNode.rotation.x = tp * (Math.PI / 2);
          moveNode.position.y = standY * (1 - tp) + radius * tp;
          moveNode.position.x = -1.95;
          spinNode.rotation.y = 0;
        } else {
          tiltNode.rotation.x = Math.PI / 2;
          moveNode.position.y = radius;
          const rollDur = 2.15;
          const rp = Math.min((elapsed - tipDur) / rollDur, 1);
          const eased = easeOutCubic(rp);
          const dist = 3.85 * eased;
          const theta = dist / radius;
          moveNode.position.x = -1.95 + dist;
          // X軸回りに+90°倒した円柱のローカルY軸はワールド+Zを向く！
          // +X方向へスリップなしで転がる回転はローカルY軸回りに -theta（厳密検証済み）
          spinNode.rotation.y = -theta;
        }
      } else if (motionType === 'cone') {
        const L = Math.sqrt(radius * radius + coneHeight * coneHeight);
        const halfApex = Math.atan2(radius, coneHeight);
        const targetTilt = Math.PI / 2 + halfApex; // これで底面と頂点を結ぶ母線が y=0 に完全密着！

        const tipDur = 0.45;
        if (elapsed < tipDur) {
          const tp = easeInOutSine(elapsed / tipDur);
          // 最初はまっすぐ立っている（頂点が上 y=H）状態から、頂点を地面(0,0,0)に下ろして倒れる
          tiltNode.rotation.z = tp * targetTilt;
          tiltNode.position.y = coneHeight * (1 - tp);
          orbitNode.rotation.y = -0.35;
          spinNode.rotation.y = 0;
        } else {
          tiltNode.rotation.z = targetTilt;
          tiltNode.position.y = 0;
          const rollDur = 2.9;
          const rp = Math.min((elapsed - tipDur) / rollDur, 1);
          const eased = easeOutCubic(rp);
          const phi = eased * Math.PI * 2; // ちょうど1周ぐるっと回る！
          orbitNode.rotation.y = -0.35 + phi;
          // 厳密な円すいの非スリップ条件：spin = +(L / R) * phi
          spinNode.rotation.y = (L / radius) * phi;
        }
      } else {
        // plop：右へ転がろうと少し傾くが、角・平らな面で「ごとん！ぺたっ！」と戻って止まる
        if (elapsed < 0.28) {
          const p = easeOutCubic(elapsed / 0.28);
          tiltNode.rotation.z = -0.3 * p;
          moveNode.position.x = 0.14 * p;
          moveNode.position.y = 0.08 * p;
        } else if (elapsed < 0.56) {
          const p = (elapsed - 0.28) / 0.28;
          tiltNode.rotation.z = -0.3 * (1 - p) + 0.08 * Math.sin(p * Math.PI);
          moveNode.position.x = 0.14 * (1 - p * 0.45);
          moveNode.position.y = 0.08 * (1 - p);
          if (dustRing) {
            dustRing.scale.setScalar(0.8 + p * 0.7);
            dustRing.material.opacity = 0.75 * (1 - p);
          }
        } else if (elapsed < 0.8) {
          const p = (elapsed - 0.56) / 0.24;
          tiltNode.rotation.z = 0.06 * Math.sin(p * Math.PI * 2) * (1 - p);
          moveNode.position.y = 0;
          if (dustRing) dustRing.material.opacity = 0;
        } else {
          tiltNode.rotation.z = 0;
          moveNode.position.y = 0;
          if (dustRing) dustRing.material.opacity = 0;
        }
      }

      renderer.render(scene, camera);
      if (elapsed < 3.6) {
        rafId = requestAnimationFrame(animate);
      }
    };

    rafId = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth || 340, 200);
      const h = Math.max(container.clientHeight || 190, 140);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', handleResize);
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(handleResize);
      ro.observe(container);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      if (ro) ro.disconnect();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        }
      });
      renderer.dispose();
    };
  }, [item?.illustration, animKey]);

  return (
    <button
      type="button"
      className="stage3d-btn"
      onClick={onReplay}
      aria-label={`${item?.label || ''} の うごきを もういっかい みる`}
    >
      <div ref={mountRef} className="stage3d-canvas-host" />
      <div className={`stage3d-caption ${item?.rolls ? 'rolls' : 'stops'}`}>
        {item?.illustration === 'cone'
          ? '✨ さきっぽを ちゅうしんに くる〜ん！'
          : item?.rolls
            ? `✨ ${item.label} ころころ〜！`
            : `💨 ${item.label} ごとん！ころがらないね`}
      </div>
    </button>
  );
}
