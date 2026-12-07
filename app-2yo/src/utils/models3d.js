import * as THREE from 'three';

/**
 * TKあそびまなび 2さい 共通3Dモデル＆サムネイル生成ライブラリ
 * - 選択カード（サムネイル）と 3D転がりステージが【完全に同一の3Dモデル】を共有するため、
 *   2歳児が「選んだ絵」と「動く3D」を迷わず1対1で結びつけられます。
 * - p.32〜p.35 登場の全19アイテムを立体的に造形（スイカの種・白皮、5本指＋網のグローブ、
 *   靴ひも付きスニーカー、穴あきまな板、穴＆目盛り付き三角定規など）。
 */

export function makeCanvasTexture(width, height, drawFn) {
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

export function createGrassTexture() {
  return makeCanvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#9CE7AE';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#89DC9D';
    const stripeW = 48;
    for (let x = 0; x < w; x += stripeW * 2) {
      ctx.fillRect(x, 0, stripeW, h);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    for (let i = 0; i < 42; i++) {
      const rx = (i * 97) % w;
      const ry = (i * 151) % h;
      ctx.beginPath();
      ctx.arc(rx, ry, 4 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function createWatermelonWholeTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#43B05C';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1E6B34';
    ctx.lineWidth = 24;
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
    ctx.lineWidth = 8;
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
        ctx.moveTo(x - 11, y - 4);
        ctx.lineTo(x + 11, y + 4);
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
      ctx.fillStyle = '#FF595E';
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(cx - 14, cy - 12, 11, 0, Math.PI * 2);
      ctx.fill();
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
    ctx.fillRect(0, 52, w, 152);
    ctx.fillStyle = '#FFB830';
    ctx.fillRect(0, 52, w, 12);
    ctx.fillRect(0, 192, w, 12);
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
    const colors = ['#FFD166', '#FFA94D', '#FFE066', '#FF9457', '#FFD166', '#FF758F'];
    for (let i = 0; i < colors.length; i++) {
      ctx.fillStyle = colors[i];
      ctx.fillRect(i * (w / colors.length), 0, w / colors.length + 1, h);
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath();
      ctx.arc((i + 0.5) * (w / colors.length), h * 0.68, 15, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, h - 22, w, 22);
  });
}

function createShapeFaceTexture(bgColor, innerColor, kind) {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = innerColor;
    if (kind === 'circle') {
      ctx.beginPath();
      ctx.arc(128, 128, 108, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(22, 22, w - 44, h - 44);
    }
    ctx.fillStyle = '#3A2E2E';
    ctx.beginPath();
    ctx.arc(96, 112, 12, 0, Math.PI * 2);
    ctx.arc(160, 112, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3A2E2E';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(128, 132, 26, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  });
}

function createMilkTexture() {
  return makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#4BA8E8';
    ctx.fillRect(0, 56, w, 86);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MILK', 128, 118);
    ctx.fillStyle = '#FFE082';
    ctx.beginPath();
    ctx.arc(128, 194, 24, 0, Math.PI * 2);
    ctx.fill();
  });
}

function createWoodBoardTexture() {
  return makeCanvasTexture(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#F2C994';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#D9A36B';
    ctx.lineWidth = 6;
    for (let y = 26; y < h; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.33, y - 10, w * 0.66, y + 10, w, y);
      ctx.stroke();
    }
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
 * 全19アイテムの造形済み3Dモデルビルダー（サムネイル・3Dステージ共通）
 */
export function buildItem3D(kind) {
  const group = new THREE.Group();

  // --- 1. まるい スイカ / やきゅうボール / サッカーボール ---
  if (kind === 'watermelon_whole' || kind === 'baseball' || kind === 'soccer_ball') {
    const R = 0.64;
    const tex =
      kind === 'watermelon_whole'
        ? createWatermelonWholeTexture()
        : kind === 'baseball'
          ? createBaseballTexture()
          : createSoccerTexture();
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(R, 36, 24),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35, metalness: 0.04 })
    );
    mesh.castShadow = true;
    group.add(mesh);

    if (kind === 'watermelon_whole') {
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.075, 0.18, 12),
        new THREE.MeshStandardMaterial({ color: '#4D8B31', roughness: 0.65 })
      );
      stem.position.y = R + 0.05;
      stem.castShadow = true;
      group.add(stem);

      const curl = new THREE.Mesh(
        new THREE.TorusGeometry(0.09, 0.028, 10, 18, Math.PI * 1.4),
        new THREE.MeshStandardMaterial({ color: '#4D8B31', roughness: 0.65 })
      );
      curl.position.set(0.09, R + 0.12, 0);
      group.add(curl);
    }
    return { group, motionType: 'sphere', radius: R };
  }

  // --- 2. きった スイカ（緑のしま外皮＋白い内皮＋真っ赤な果肉＋立体の黒い種が両面にしっかり！） ---
  if (kind === 'watermelon_cut') {
    const R = 0.72;
    const depth = 0.32;

    // テキストp.32と同じ「下が丸く、上が平らな半月型」で造形（押し揺らしても転がり去らずユラユラ止まる！）
    const makeHalfMoon = (radius) => {
      const s = new THREE.Shape();
      s.moveTo(-radius, 0);
      s.absarc(0, 0, radius, Math.PI, Math.PI * 2, false);
      s.lineTo(-radius, 0);
      return s;
    };

    // 緑の外皮（いちばん外側の半月）
    const rindGeo = new THREE.ExtrudeGeometry(makeHalfMoon(R), {
      depth,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.02,
      bevelSegments: 3,
    });
    rindGeo.translate(0, R + 0.02, -depth / 2);
    const rindMesh = new THREE.Mesh(
      rindGeo,
      new THREE.MeshStandardMaterial({ color: '#2F9E44', roughness: 0.48 })
    );
    rindMesh.castShadow = true;
    group.add(rindMesh);

    // 白い内皮（緑と赤のあいだのくっきり白い層）
    const whiteGeo = new THREE.ExtrudeGeometry(makeHalfMoon(R * 0.87), {
      depth: depth + 0.068,
      bevelEnabled: false,
    });
    whiteGeo.translate(0, R + 0.025, -(depth + 0.068) / 2);
    const whiteMesh = new THREE.Mesh(
      whiteGeo,
      new THREE.MeshStandardMaterial({ color: '#F1FAE8', roughness: 0.55 })
    );
    group.add(whiteMesh);

    // 真っ赤な果肉
    const fleshGeo = new THREE.ExtrudeGeometry(makeHalfMoon(R * 0.77), {
      depth: depth + 0.082,
      bevelEnabled: false,
    });
    fleshGeo.translate(0, R + 0.03, -(depth + 0.082) / 2);
    const fleshMesh = new THREE.Mesh(
      fleshGeo,
      new THREE.MeshStandardMaterial({ color: '#FF4F64', roughness: 0.42 })
    );
    group.add(fleshMesh);

    // 立体の黒いスイカの種（表と裏の両面に7粒ずつ配置！）
    const seedMat = new THREE.MeshStandardMaterial({ color: '#241B1B', roughness: 0.35 });
    const seedGeo = new THREE.SphereGeometry(0.052, 12, 10);
    seedGeo.scale(0.72, 1.25, 0.45);
    const seedCoords = [
      [-0.32, R - 0.16, 0.32],
      [-0.16, R - 0.32, 0.18],
      [0.0, R - 0.18, 0.0],
      [0.0, R - 0.4, 0.0],
      [0.16, R - 0.32, -0.18],
      [0.32, R - 0.16, -0.32],
    ];
    for (const [sx, sy, rotZ] of seedCoords) {
      for (const side of [1, -1]) {
        const seed = new THREE.Mesh(seedGeo, seedMat);
        seed.position.set(sx, sy, side * (depth / 2 + 0.045));
        seed.rotation.z = rotZ;
        group.add(seed);
      }
    }

    // 上の切った平らな断面（赤い切断面＋種2粒）
    const topCut = new THREE.Mesh(
      new THREE.BoxGeometry(R * 1.52, 0.02, depth * 0.92),
      new THREE.MeshStandardMaterial({ color: '#FF6677', roughness: 0.45 })
    );
    topCut.position.set(0, R + 0.035, 0);
    group.add(topCut);

    return { group, motionType: 'rock_stop', radius: R };
  }

  // --- 3. やきゅう グローブ（5本指・親指・網ウェブ・ポケット・革ひもを立体造形！） ---
  if (kind === 'glove') {
    const leatherMat = new THREE.MeshStandardMaterial({ color: '#C97A40', roughness: 0.58 });
    const pocketMat = new THREE.MeshStandardMaterial({ color: '#9C5221', roughness: 0.72 });
    const laceMat = new THREE.MeshStandardMaterial({ color: '#F7DFC2', roughness: 0.5 });

    const gloveRig = new THREE.Group();

    // 手のひらの土台（丸みのある革パッド）
    const palm = new THREE.Mesh(new THREE.SphereGeometry(0.56, 24, 20), leatherMat);
    palm.scale.set(1.05, 0.95, 0.42);
    palm.position.set(0.04, 0.56, 0);
    palm.castShadow = true;
    gloveRig.add(palm);

    // ボールを受けるポケット（くぼみ表現）
    const pocket = new THREE.Mesh(new THREE.SphereGeometry(0.36, 20, 16), pocketMat);
    pocket.scale.set(1.0, 0.95, 0.22);
    pocket.position.set(-0.02, 0.58, 0.17);
    gloveRig.add(pocket);

    // 4本の丸い指（人差し指〜小指：手前へ少しカーブした立体カプセル）
    const fingerSpecs = [
      { x: -0.22, y: 1.05, len: 0.46, r: 0.125, rz: 0.14 },
      { x: 0.03, y: 1.12, len: 0.5, r: 0.125, rz: 0.03 },
      { x: 0.27, y: 1.06, len: 0.46, r: 0.12, rz: -0.1 },
      { x: 0.47, y: 0.92, len: 0.38, r: 0.11, rz: -0.24 },
    ];
    for (const f of fingerSpecs) {
      const finger = new THREE.Mesh(new THREE.CapsuleGeometry(f.r, f.len, 10, 16), leatherMat);
      finger.position.set(f.x, f.y, 0.06);
      finger.rotation.z = f.rz;
      finger.rotation.x = 0.22; // 手前にお椀型にカーブ
      finger.castShadow = true;
      gloveRig.add(finger);
    }

    // 親指（左側にしっかり開いた太い革）
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.44, 10, 16), leatherMat);
    thumb.position.set(-0.56, 0.72, 0.08);
    thumb.rotation.z = 0.62;
    thumb.rotation.x = 0.24;
    thumb.castShadow = true;
    gloveRig.add(thumb);

    // 親指と人差し指をつなぐ「網（ウェブ）」の革パーツ＆ステッチ
    const webBar1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.075, 0.07), pocketMat);
    webBar1.position.set(-0.42, 0.96, 0.09);
    webBar1.rotation.z = 0.32;
    gloveRig.add(webBar1);

    const webBar2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.065, 0.06), laceMat);
    webBar2.position.set(-0.4, 0.84, 0.1);
    webBar2.rotation.z = 0.28;
    gloveRig.add(webBar2);

    const webVert = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.28, 0.06), pocketMat);
    webVert.position.set(-0.41, 0.88, 0.095);
    webVert.rotation.z = 0.22;
    gloveRig.add(webVert);

    // 指先をつなぐクリーム色の革ひもライン
    const tipLace = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.028, 8, 22, Math.PI * 0.75), laceMat);
    tipLace.position.set(0.08, 0.88, 0.12);
    tipLace.rotation.z = 0.35;
    gloveRig.add(tipLace);

    // 手首ベルト＆ステッチ
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.36), leatherMat);
    cuff.position.set(0.04, 0.13, 0);
    cuff.castShadow = true;
    gloveRig.add(cuff);

    const wristLace = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.38), laceMat);
    wristLace.position.set(0.04, 0.21, 0);
    gloveRig.add(wristLace);

    // 少し寝かせて正面から手のひらと5本指がよく見える角度に調整
    gloveRig.rotation.x = -0.35;
    gloveRig.position.y = 0.04;
    group.add(gloveRig);

    return { group, motionType: 'plop' };
  }

  // --- 4. くつ / スニーカー（曲線ソール・丸いつま先・靴ひも・黄色ライン付き！） ---
  if (kind === 'sneaker') {
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#FFFDF8', roughness: 0.45 });
    const blueMat = new THREE.MeshStandardMaterial({ color: '#4EA5F5', roughness: 0.45 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: '#FFD166', roughness: 0.4 });
    const navyMat = new THREE.MeshStandardMaterial({ color: '#2B5B8C', roughness: 0.5 });

    // 丸角スニーカー底（白ソール）
    const sole = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.82, 10, 18), whiteMat);
    sole.rotation.z = Math.PI / 2;
    sole.scale.set(0.48, 1.0, 1.05);
    sole.position.set(0, 0.13, 0);
    sole.castShadow = true;
    group.add(sole);

    // アッパー（青い靴本体：かかと側）
    const heel = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.56, 20), blueMat);
    heel.position.set(-0.34, 0.44, 0);
    heel.castShadow = true;
    group.add(heel);

    // 履き口の丸いリング
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.06, 10, 20), navyMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(-0.34, 0.72, 0);
    group.add(collar);

    // 甲の部分（なだらかな青いドーム）
    const vamp = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), blueMat);
    vamp.scale.set(1.55, 0.85, 0.88);
    vamp.position.set(0.08, 0.34, 0);
    vamp.castShadow = true;
    group.add(vamp);

    // 白いつま先ガード
    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 14), whiteMat);
    toeCap.scale.set(1.05, 0.72, 0.96);
    toeCap.position.set(0.46, 0.24, 0);
    toeCap.castShadow = true;
    group.add(toeCap);

    // サイドの黄色いライン（かかとからはみ出さないようにフィット配置）
    for (const side of [1, -1]) {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.085, 0.045), yellowMat);
      stripe.position.set(0.06, 0.33, side * 0.255);
      stripe.rotation.z = -0.14;
      group.add(stripe);
    }

    // 白い靴ひも3本（甲の上にくっきり見える立体ひも）
    for (let i = 0; i < 3; i++) {
      const lace = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.34, 6, 12), whiteMat);
      lace.rotation.x = Math.PI / 2;
      lace.position.set(-0.02 + i * 0.13, 0.59 - i * 0.055, 0);
      group.add(lace);
    }

    return { group, motionType: 'plop' };
  }

  // --- 5. まる（立体の木のコイン型） ---
  if (kind === 'circle') {
    const R = 0.62;
    const faceTex = createShapeFaceTexture('#FF9F43', '#FFB85C', 'circle');
    const sideMat = new THREE.MeshStandardMaterial({ color: '#FF9436', roughness: 0.4 });
    const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.35 });
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.26, 36), [sideMat, faceMat, faceMat]);
    disc.rotation.x = Math.PI / 2;
    disc.castShadow = true;
    group.add(disc);
    return { group, motionType: 'wheel', radius: R };
  }

  // --- 6. かんづめ / びん / えんぴつ / まるいつつ（円柱グループ） ---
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

    // 上下の金属リム
    const rimMat = new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.25, metalness: 0.5 });
    for (const sy of [H / 2, -H / 2]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.032, 10, 32), rimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = sy;
      group.add(rim);
    }
    return { group, motionType: 'cylinder', radius: R, length: H };
  }

  if (kind === 'bottle') {
    const R = 0.38;
    const bodyH = 1.05;
    const labelTex = createBottleLabelTexture();
    const greenGlass = new THREE.MeshStandardMaterial({ color: '#47AD7F', roughness: 0.22, metalness: 0.08 });
    const capTex = createSpinningCapTexture('#47AD7F', '#2E7D5A');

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

    const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(0.16, R, 0.34, 28), greenGlass);
    shoulder.position.y = 0.47;
    shoulder.castShadow = true;
    group.add(shoulder);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.36, 24), greenGlass);
    neck.position.y = 0.8;
    neck.castShadow = true;
    group.add(neck);

    const yellowCap = createSpinningCapTexture('#FFB830', '#D97706');
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.175, 0.18, 24),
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

    const ferrule = new THREE.Mesh(
      new THREE.CylinderGeometry(R * 1.02, R * 1.02, 0.18, 24),
      new THREE.MeshStandardMaterial({ color: '#CBD5E1', roughness: 0.3, metalness: 0.45 })
    );
    ferrule.position.y = 0.75;
    ferrule.castShadow = true;
    group.add(ferrule);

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

    const wood = new THREE.Mesh(
      new THREE.ConeGeometry(R, 0.42, 24),
      new THREE.MeshStandardMaterial({ color: '#F6D1A7', roughness: 0.65 })
    );
    wood.rotation.z = Math.PI;
    wood.position.y = -0.87;
    wood.castShadow = true;
    group.add(wood);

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

  // --- 7. とんがり（円すい）：底面（index 2）もしっかり塗って丸い底の回転を見せる！ ---
  if (kind === 'cone') {
    const R = 0.58;
    const H = 1.56;
    const sideTex = createConeStripeTexture();
    const baseTex = createSpinningCapTexture('#FFE699', '#FF8243');
    const sideMat = new THREE.MeshStandardMaterial({ map: sideTex, roughness: 0.38 });
    const baseMat = new THREE.MeshStandardMaterial({ map: baseTex, roughness: 0.38 });
    // Three.js の ConeGeometry は CylinderGeometry 継承のため、底面キャップは material index = 2
    const coneMesh = new THREE.Mesh(
      new THREE.ConeGeometry(R, H, 36, 1, false),
      [sideMat, sideMat, baseMat]
    );
    coneMesh.position.y = -H / 2;
    coneMesh.castShadow = true;
    group.add(coneMesh);

    // 底面の丸いふちどりリング（円すいの丸い底がよりクッキリわかる！）
    const baseRim = new THREE.Mesh(
      new THREE.TorusGeometry(R, 0.028, 10, 36),
      new THREE.MeshStandardMaterial({ color: '#FF9457', roughness: 0.4 })
    );
    baseRim.rotation.x = Math.PI / 2;
    baseRim.position.y = -H;
    group.add(baseRim);

    const pom = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 18, 14),
      new THREE.MeshStandardMaterial({ color: '#FF6B8B', roughness: 0.4 })
    );
    pom.position.y = 0.02;
    pom.castShadow = true;
    group.add(pom);

    return { group, motionType: 'cone', radius: R, coneHeight: H };
  }

  // --- 8. まないた（木目＋丸角＋本物の持ち手穴あき！） ---
  if (kind === 'cutting_board') {
    const w = 1.48;
    const d = 0.94;
    const r = 0.14;
    const boardShape = new THREE.Shape();
    boardShape.moveTo(-w / 2 + r, -d / 2);
    boardShape.lineTo(w / 2 - r, -d / 2);
    boardShape.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
    boardShape.lineTo(w / 2, d / 2 - r);
    boardShape.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
    boardShape.lineTo(-w / 2 + r, d / 2);
    boardShape.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
    boardShape.lineTo(-w / 2, -d / 2 + r);
    boardShape.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);

    // 持ち手の穴を本当にくり抜く！
    const hole = new THREE.Path();
    hole.absellipse(-w / 2 + 0.2, 0, 0.065, 0.22, 0, Math.PI * 2, true, 0);
    boardShape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(boardShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, 0.025, 0);
    const woodTex = createWoodBoardTexture();
    woodTex.wrapS = THREE.RepeatWrapping;
    woodTex.wrapT = THREE.RepeatWrapping;
    const board = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.58 })
    );
    board.castShadow = true;
    group.add(board);
    return { group, motionType: 'plop' };
  }

  // --- 9. さんかく じょうぎ（中央くり抜き穴＋くっきり目盛り！） ---
  if (kind === 'triangle_ruler') {
    const outer = new THREE.Shape();
    outer.moveTo(-0.62, 0);
    outer.lineTo(0.64, 0);
    outer.lineTo(-0.62, 1.2);
    outer.closePath();

    const hole = new THREE.Path();
    hole.moveTo(-0.42, 0.2);
    hole.lineTo(0.18, 0.2);
    hole.lineTo(-0.42, 0.78);
    hole.closePath();
    outer.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(outer, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    geo.translate(0, 0.02, -0.07);
    const ruler = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: '#7DD3FC',
        roughness: 0.25,
        metalness: 0.08,
        transparent: true,
        opacity: 0.92,
      })
    );
    ruler.castShadow = true;
    group.add(ruler);

    // 目盛りバー（底辺＆左辺に青い目盛りを立体配置）
    const tickMat = new THREE.MeshStandardMaterial({ color: '#1D4ED8', roughness: 0.4 });
    for (let i = 0; i < 6; i++) {
      const tBottom = new THREE.Mesh(new THREE.BoxGeometry(0.024, i % 2 === 0 ? 0.12 : 0.08, 0.19), tickMat);
      tBottom.position.set(-0.46 + i * 0.18, 0.06, 0);
      group.add(tBottom);

      const tLeft = new THREE.Mesh(new THREE.BoxGeometry(i % 2 === 0 ? 0.12 : 0.08, 0.024, 0.19), tickMat);
      tLeft.position.set(-0.56, 0.2 + i * 0.16, 0);
      group.add(tLeft);
    }

    return { group, motionType: 'plop' };
  }

  // --- 10. ぎゅうにゅう パック ---
  if (kind === 'milk_carton') {
    const milkTex = createMilkTexture();
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.45 });
    const faceMat = new THREE.MeshStandardMaterial({ map: milkTex, roughness: 0.45 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.04, 0.76), [
      faceMat,
      faceMat,
      whiteMat,
      whiteMat,
      faceMat,
      faceMat,
    ]);
    body.position.y = 0.52;
    body.castShadow = true;
    group.add(body);

    const roofShape = new THREE.Shape();
    roofShape.moveTo(-0.38, 0);
    roofShape.lineTo(0.38, 0);
    roofShape.lineTo(0, 0.34);
    roofShape.closePath();
    const roofGeo = new THREE.ExtrudeGeometry(roofShape, { depth: 0.76, bevelEnabled: false });
    roofGeo.translate(0, 1.04, -0.38);
    const roof = new THREE.Mesh(roofGeo, new THREE.MeshStandardMaterial({ color: '#8ED0FA', roughness: 0.45 }));
    roof.castShadow = true;
    group.add(roof);

    // てっぺんの折り目タブ
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.76), whiteMat);
    tab.position.set(0, 1.4, 0);
    tab.castShadow = true;
    group.add(tab);

    return { group, motionType: 'plop' };
  }

  // --- 11. しかく（にっこり3D四角タイル） ---
  if (kind === 'square') {
    const faceTex = createShapeFaceTexture('#58B4F5', '#82CAFF', 'square');
    const sideMat = new THREE.MeshStandardMaterial({ color: '#45A2E8', roughness: 0.4 });
    const faceMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.38 });
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.06, 0.28), [
      sideMat,
      sideMat,
      sideMat,
      sideMat,
      faceMat,
      faceMat,
    ]);
    plate.position.y = 0.53;
    plate.castShadow = true;
    group.add(plate);
    return { group, motionType: 'plop' };
  }

  // --- 12. しかくの はこ（立方体ブロック） ---
  if (kind === 'cube') {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(1.04, 1.04, 1.04),
      new THREE.MeshStandardMaterial({ color: '#58B4F5', roughness: 0.38 })
    );
    box.position.y = 0.52;
    box.castShadow = true;
    group.add(box);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.045, 1.045, 1.045)),
      new THREE.LineBasicMaterial({ color: '#1E6AA8' })
    );
    edges.position.y = 0.52;
    group.add(edges);
    return { group, motionType: 'plop' };
  }

  // --- 13. さんかく / さんかくの はこ（三角柱） ---
  const triShape = new THREE.Shape();
  triShape.moveTo(-0.58, 0);
  triShape.lineTo(0.58, 0);
  triShape.lineTo(-0.58, 1.08);
  triShape.closePath();
  const isPrism = kind === 'triangular_prism';
  const depth = isPrism ? 0.88 : 0.26;
  const color = isPrism ? '#A78BFA' : '#5CD68D';
  const edgeColor = isPrism ? '#5B3CC4' : '#248F52';
  const geo = new THREE.ExtrudeGeometry(triShape, { depth, bevelEnabled: false });
  geo.translate(0, 0, -depth / 2);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.4 }));
  mesh.castShadow = true;
  group.add(mesh);

  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial({ color: edgeColor })
  );
  group.add(edges);

  // さんかく（平面図形）にはかわいいにっこり目＆口を配置
  if (!isPrism) {
    const eyeMat = new THREE.MeshBasicMaterial({ color: '#3A2E2E' });
    for (const ex of [-0.34, -0.08]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), eyeMat);
      eye.position.set(ex, 0.34, depth / 2 + 0.01);
      group.add(eye);
    }
  }

  return { group, motionType: 'plop' };
}

/**
 * 選択カード用の高精細3Dサムネイル画像をオフスクリーンレンダラー1台で生成・キャッシュ
 * → 選択カードと3Dステージが【100%同じ造形】になり、2歳児が迷いません！
 */
const thumbCache = new Map();
let sharedThumbRenderer = null;

function getSharedThumbRenderer() {
  if (sharedThumbRenderer) return sharedThumbRenderer;
  try {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    r.setPixelRatio(1);
    r.setSize(240, 240);
    sharedThumbRenderer = r;
    return r;
  } catch (_) {
    return null;
  }
}

export function getItem3DThumbnail(kind) {
  if (typeof window === 'undefined' || !kind) return null;
  if (thumbCache.has(kind)) return thumbCache.get(kind);

  const renderer = getSharedThumbRenderer();
  if (!renderer) return null;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);

  const hemi = new THREE.HemisphereLight('#FFFFFF', '#FFE8D2', 1.25);
  scene.add(hemi);
  const key = new THREE.DirectionalLight('#FFFDF7', 1.2);
  key.position.set(3.2, 5.2, 4.8);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#E0F4FF', 0.45);
  rim.position.set(-3.5, 2.5, -2.5);
  scene.add(rim);

  const built = buildItem3D(kind);
  const model = built.group;

  // アイテムごとにいちばん分かりやすく可愛い撮影アングルに設定
  if (kind === 'cone') {
    model.position.y = 0.78;
    model.rotation.y = 0.25;
  } else if (kind === 'pencil') {
    model.rotation.z = -0.68;
    model.rotation.y = 0.3;
  } else if (kind === 'bottle') {
    model.position.y = -0.22;
    model.rotation.y = 0.35;
  } else if (kind === 'cube' || kind === 'triangular_prism' || kind === 'milk_carton') {
    model.rotation.y = 0.48;
  } else if (kind === 'cutting_board') {
    model.rotation.x = 0.72;
    model.rotation.y = -0.18;
  } else if (kind === 'sneaker') {
    model.rotation.y = -0.35;
  } else if (kind === 'glove') {
    model.rotation.x = 0.22;
    model.rotation.y = 0.12;
  } else if (kind === 'watermelon_cut') {
    model.rotation.y = 0.12;
  } else if (kind === 'tomato_can' || kind === 'cylinder') {
    model.rotation.y = 0.35;
  } else if (kind === 'watermelon_whole' || kind === 'baseball' || kind === 'soccer_ball') {
    model.rotation.y = 0.4;
    model.rotation.x = 0.18;
  }

  scene.add(model);

  // バウンディングボックスから自動で中央＆ベスト距離にフレーミング
  const box = new THREE.Box3().setFromObject(model);
  const center = box.getCenter(new THREE.Vector3());
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const radius = Math.max(sphere.radius, 0.55);
  const dist = (radius / Math.sin((camera.fov * Math.PI) / 360)) * 1.18;

  camera.position.set(center.x, center.y + radius * 0.22, center.z + dist);
  camera.lookAt(center);

  renderer.clear();
  renderer.render(scene, camera);
  const dataUrl = renderer.domElement.toDataURL('image/png');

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

  thumbCache.set(kind, dataUrl);
  return dataUrl;
}
