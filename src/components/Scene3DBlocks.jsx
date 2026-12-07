import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { sfx } from '../utils/speech';

/**
 * テキストブック p.32 準拠「3Dつみき（うえからみよう！）」
 * Three.js で本物の木製風3D積み木を描画。
 * 指・マウスで360度ぐるぐる回転でき、「うえから みる！」ボタンでカメラが真上へ移動して
 * 正解の2D上面図と1対1で一致する感動体験を提供します。
 */

function createPrismGeometry(kind) {
  // 1x1x1 の空間に収まる斜め三角柱（ランプ型）
  // 真上から見ると 1x1 の正方形＋対角線1本になる
  const h = 0.5;
  // 4つの底面頂点 (x, z)
  const TL = [-h, -h];
  const TR = [h, -h];
  const BR = [h, h];
  const BL = [-h, h];

  // lowCorner が高さ0、残り3角が高さ1（上面の直角三角形を形成）
  let p0, p1, p2, low;
  if (kind === 'prism_ne') {
    // 対角線 TL-BR、左下(BL)が高い、右上(TR)が低い
    p0 = TL; p1 = BL; p2 = BR; low = TR;
  } else if (kind === 'prism_nw') {
    // 対角線 TR-BL、右下(BR)が高い、左上(TL)が低い
    p0 = TR; p1 = BR; p2 = BL; low = TL;
  } else if (kind === 'prism_sw') {
    // 対角線 TL-BR、右上(TR)が高い、左下(BL)が低い
    p0 = BR; p1 = TR; p2 = TL; low = BL;
  } else {
    // prism_se: 対角線 TR-BL、左上(TL)が高い、右下(BR)が低い
    p0 = BL; p1 = TL; p2 = TR; low = BR;
  }

  const b = (p) => [p[0], -h, p[1]];
  const t = (p) => [p[0], h, p[1]];

  const verts = [
    // 上面の水平三角形 (y = +h)
    ...t(p0), ...t(p1), ...t(p2),
    // 斜面 (p0_top, p2_top, low_bot)
    ...t(p0), ...t(p2), ...b(low),
    // 底面 (2枚の三角形)
    ...b(p0), ...b(p2), ...b(p1),
    ...b(p0), ...b(low), ...b(p2),
    // 垂直壁1 (p0 - p1)
    ...b(p0), ...b(p1), ...t(p1),
    ...b(p0), ...t(p1), ...t(p0),
    // 垂直壁2 (p1 - p2)
    ...b(p1), ...b(p2), ...t(p2),
    ...b(p1), ...t(p2), ...t(p1),
    // 側面三角1 (p0 - low)
    ...b(p0), ...t(p0), ...b(low),
    // 側面三角2 (p2 - low)
    ...b(p2), ...b(low), ...t(p2),
  ];

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geom.computeVertexNormals();
  return geom;
}

export default function Scene3DBlocks({ blocks = [], examMode = false, revealed = false }) {
  const mountRef = useRef(null);
  const cameraTargetRef = useRef({ theta: 0.48, phi: 0.96, radius: 6.6 });
  const [viewMode, setViewMode] = useState('iso'); // 'iso' | 'top' | 'free'

  // 正解表示時（revealed）は自動で真上カメラに動かして答え合わせ！
  useEffect(() => {
    if (revealed) {
      cameraTargetRef.current = { theta: 0.0, phi: 0.02, radius: 6.2 };
      setViewMode('top');
    } else {
      cameraTargetRef.current = { theta: 0.45, phi: 0.96, radius: 6.6 };
      setViewMode('iso');
    }
  }, [revealed, blocks]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 260;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#F0F9FF');

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // 明るくやさしい絵本風ライティング
    const hemi = new THREE.HemisphereLight(0xffffff, 0xdbeafe, 0.95);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xfffbeb, 0.95);
    dir.position.set(5, 10, 6);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    scene.add(dir);

    // ブロック群の重心を計算して中央配置
    const xs = blocks.map((b) => b.x);
    const zs = blocks.map((b) => b.z);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    const cz = (Math.min(...zs) + Math.max(...zs)) / 2;

    // 温かな木製プレイマット（グリッド台座）
    const baseGeo = new THREE.CylinderGeometry(3.2, 3.4, 0.22, 48);
    const baseMat = new THREE.MeshStandardMaterial({ color: '#FFF8E7', roughness: 0.7 });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.set(0, -0.11, 0);
    baseMesh.receiveShadow = true;
    scene.add(baseMesh);

    const ringGeo = new THREE.RingGeometry(2.9, 3.05, 48);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#BAE6FD', side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    scene.add(ring);

    const group = new THREE.Group();
    const edgeMat = new THREE.LineBasicMaterial({ color: '#2D3142' });

    for (const b of blocks) {
      let geom;
      if (b.shape === 'cylinder') {
        geom = new THREE.CylinderGeometry(0.42, 0.42, 1.0, 28);
      } else if (b.shape && b.shape.startsWith('prism_')) {
        geom = createPrismGeometry(b.shape);
      } else {
        geom = new THREE.BoxGeometry(0.98, 0.98, 0.98);
      }

      const mat = new THREE.MeshStandardMaterial({
        color: b.color || '#FFB830',
        roughness: 0.42,
        metalness: 0.04,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(b.x - cx, b.y + 0.5, b.z - cz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      // 輪郭線をくっきり描いて5歳児にも形がすぐわかるように
      const edges = new THREE.EdgesGeometry(geom, 24);
      const line = new THREE.LineSegments(edges, edgeMat);
      mesh.add(line);

      // 円柱の台座に薄い正方形プレートを敷いて上面図と一貫させる
      if (b.shape === 'cylinder' && b.y === 0) {
        const padGeom = new THREE.BoxGeometry(0.96, 0.06, 0.96);
        const padMat = new THREE.MeshStandardMaterial({ color: '#FFE4E6', roughness: 0.6 });
        const pad = new THREE.Mesh(padGeom, padMat);
        pad.position.set(b.x - cx, 0.03, b.z - cz);
        const padEdges = new THREE.LineSegments(new THREE.EdgesGeometry(padGeom), edgeMat);
        pad.add(padEdges);
        group.add(pad);
      }

      group.add(mesh);
    }
    scene.add(group);

    // スムーズ軌道カメラ
    const cur = { ...cameraTargetRef.current };
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (e) => {
      if (examMode && !revealed) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      setViewMode('free');
      container.style.cursor = 'grabbing';
    };
    const onMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      cameraTargetRef.current.theta -= dx * 0.011;
      cameraTargetRef.current.phi = Math.max(
        0.02,
        Math.min(1.42, cameraTargetRef.current.phi - dy * 0.011)
      );
    };
    const onUp = () => {
      dragging = false;
      container.style.cursor = examMode && !revealed ? 'default' : 'grab';
    };

    const dom = renderer.domElement;
    dom.style.touchAction = 'none';
    dom.style.cursor = examMode && !revealed ? 'default' : 'grab';
    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let rafId;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = cameraTargetRef.current;
      cur.theta += (t.theta - cur.theta) * 0.12;
      cur.phi += (t.phi - cur.phi) * 0.12;
      cur.radius += (t.radius - cur.radius) * 0.12;

      const sinPhi = Math.sin(cur.phi);
      const camX = cur.radius * sinPhi * Math.sin(cur.theta);
      const camY = cur.radius * Math.cos(cur.phi) + 0.5;
      const camZ = cur.radius * sinPhi * Math.cos(cur.theta);

      camera.position.set(camX, camY, camZ);
      camera.lookAt(0, 0.45, 0);
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 260;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [blocks, examMode, revealed]);

  const setTopView = () => {
    sfx.tap();
    cameraTargetRef.current = { theta: 0.0, phi: 0.02, radius: 6.2 };
    setViewMode('top');
  };

  const setIsoView = () => {
    sfx.tap();
    cameraTargetRef.current = { theta: 0.45, phi: 0.96, radius: 6.6 };
    setViewMode('iso');
  };

  const canInteract = !examMode || revealed;

  return (
    <div className="scene3d-shell">
      <div ref={mountRef} className="scene3d-canvas-wrap" aria-label="3Dつみきビューア" />
      <div className="scene3d-controls">
        {canInteract ? (
          <>
            <button
              type="button"
              className={`pill-btn ${viewMode === 'top' ? 'active' : ''}`}
              onClick={setTopView}
            >
              🦅 まうえから みる！
            </button>
            <button
              type="button"
              className={`pill-btn ${viewMode === 'iso' ? 'active' : ''}`}
              onClick={setIsoView}
            >
              🔄 ななめから みる
            </button>
            <span className="scene3d-tip">👆 ゆびで ぐるぐる まわせるよ！</span>
          </>
        ) : (
          <span className="scene3d-exam-lock">
            🎯 にゅうしモードちゅう！あたまで そうぞうして えらんでみよう（こたえあわせの ときに うえから みられるよ！）
          </span>
        )}
      </div>
    </div>
  );
}
