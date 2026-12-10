import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { sfx } from '../utils/speech';

/**
 * テキストブック p.32 準拠「3Dつみき（うえからみよう！）」
 * - カラフルな知育木製積み木パレット（形×段数で直感識別）
 * - 垂直三角柱(prism_ne/nw/sw/se)と横置きスロープ(ramp_w/e/n/s)を数学的に厳密分離
 * - 「まうえから みる！」では準正射影（低FOV）で2D上面図とミリ単位で一致！
 */

function getBlockColor(b) {
  if (b.color) return b.color;
  if (b.shape === 'cylinder') return '#FF6B8B';
  if (b.shape && b.shape.startsWith('prism_')) {
    return (b.y || 0) >= 1 ? '#A3E635' : '#34D399';
  }
  if (b.shape && b.shape.startsWith('ramp_')) {
    return '#FB923C';
  }
  return (b.y || 0) >= 1 ? '#FBBF24' : '#60A5FA';
}

/** 垂直三角柱（上面・底面とも直角三角形、3つの垂直壁） */
function createVerticalPrismGeometry(kind, height = 0.98) {
  const h = 0.49;
  const hh = height / 2;
  const TL = [-h, -h];
  const TR = [h, -h];
  const BR = [h, h];
  const BL = [-h, h];

  // TopViewBlocksSVG（+X右, +Z下）と100%一致する頂点順（反時計回り・上面から見て）
  let pts;
  if (kind === 'prism_ne') {
    pts = [TL, BR, TR]; // ◥ (BL欠け、斜辺 TL-BR)
  } else if (kind === 'prism_nw') {
    pts = [TL, BL, TR]; // ◤ (BR欠け、斜辺 TR-BL)
  } else if (kind === 'prism_sw') {
    pts = [TL, BL, BR]; // ◣ (TR欠け、斜辺 TL-BR)
  } else {
    pts = [TR, BL, BR]; // ◢ (TL欠け、斜辺 TR-BL)
  }

  const [p0, p1, p2] = pts;
  const b = (p) => [p[0], -hh, p[1]];
  const t = (p) => [p[0], hh, p[1]];

  const verts = [
    // 上面 (y = +hh)
    ...t(p0), ...t(p1), ...t(p2),
    // 底面 (y = -hh)
    ...b(p0), ...b(p2), ...b(p1),
    // 壁 0-1
    ...b(p0), ...b(p1), ...t(p1),
    ...b(p0), ...t(p1), ...t(p0),
    // 壁 1-2
    ...b(p1), ...b(p2), ...t(p2),
    ...b(p1), ...t(p2), ...t(p1),
    // 壁 2-0
    ...b(p2), ...b(p0), ...t(p0),
    ...b(p2), ...t(p0), ...t(p2),
  ];

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geom.computeVertexNormals();
  return geom;
}

/** 横置きスロープ（底面は1×1正方形、指定側へ高さ1→0に下る。真上からは正方形！） */
function createRampGeometry(kind, height = 0.98) {
  const h = 0.49;
  const hh = height / 2;
  const TL = [-h, -h];
  const TR = [h, -h];
  const BR = [h, h];
  const BL = [-h, h];

  // high1, high2 が高さ +hh、low1, low2 が高さ -hh
  let hi1, hi2, lo1, lo2;
  if (kind === 'ramp_w') {
    // 左(-X)が低い、右(+X)が高い
    hi1 = TR; hi2 = BR; lo1 = TL; lo2 = BL;
  } else if (kind === 'ramp_e') {
    // 右(+X)が低い、左(-X)が高い
    hi1 = BL; hi2 = TL; lo1 = BR; lo2 = TR;
  } else if (kind === 'ramp_n') {
    // 奥(-Z)が低い、手前(+Z)が高い
    hi1 = BR; hi2 = BL; lo1 = TR; lo2 = TL;
  } else {
    // ramp_s: 手前(+Z)が低い、奥(-Z)が高い
    hi1 = TL; hi2 = TR; lo1 = BL; lo2 = BR;
  }

  const b = (p) => [p[0], -hh, p[1]];
  const t = (p) => [p[0], hh, p[1]];

  const verts = [
    // 斜面 (hi1_t, hi2_t, lo2_b, lo1_b)
    ...t(hi1), ...t(hi2), ...b(lo2),
    ...t(hi1), ...b(lo2), ...b(lo1),
    // 底面
    ...b(hi1), ...b(lo1), ...b(lo2),
    ...b(hi1), ...b(lo2), ...b(hi2),
    // 高い方の垂直背面
    ...b(hi1), ...b(hi2), ...t(hi2),
    ...b(hi1), ...t(hi2), ...t(hi1),
    // 側面三角1
    ...b(hi1), ...t(hi1), ...b(lo1),
    // 側面三角2
    ...b(hi2), ...b(lo2), ...t(hi2),
  ];

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geom.computeVertexNormals();
  return geom;
}

const ISO_CAM = { theta: -0.42, phi: 0.94, radius: 6.8, fov: 36 };
const TOP_CAM = { theta: 0.0, phi: 0.002, radius: 14.2, fov: 16.5 };

export default function Scene3DBlocks({ blocks = [], examMode = false, revealed = false }) {
  const mountRef = useRef(null);
  const cameraTargetRef = useRef({ ...ISO_CAM });
  const [viewMode, setViewMode] = useState('iso'); // 'iso' | 'top' | 'free'

  useEffect(() => {
    if (revealed) {
      cameraTargetRef.current = { ...TOP_CAM };
      setViewMode('top');
    } else {
      cameraTargetRef.current = { ...ISO_CAM };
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

    const camera = new THREE.PerspectiveCamera(ISO_CAM.fov, width / height, 0.1, 120);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xffffff, 0xe0f2fe, 1.05);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xfffdf5, 0.92);
    dir.position.set(5, 11, 6);
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    scene.add(dir);

    const xs = blocks.map((b) => b.x);
    const zs = blocks.map((b) => b.z);
    const cx = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : 0;
    const cz = zs.length ? (Math.min(...zs) + Math.max(...zs)) / 2 : 0;

    // 温かなプレイマット台座
    const baseGeo = new THREE.CylinderGeometry(3.25, 3.45, 0.22, 48);
    const baseMat = new THREE.MeshStandardMaterial({ color: '#FFFBF0', roughness: 0.72 });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.set(0, -0.11, 0);
    baseMesh.receiveShadow = true;
    scene.add(baseMesh);

    const ringGeo = new THREE.RingGeometry(2.96, 3.1, 48);
    const ringMat = new THREE.MeshBasicMaterial({ color: '#BAE6FD', side: THREE.DoubleSide });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    scene.add(ring);

    const group = new THREE.Group();
    const edgeMat = new THREE.LineBasicMaterial({ color: '#2D3142' });

    for (const b of blocks) {
      const bh = b.height || 0.98;
      let geom;
      if (b.shape === 'cylinder') {
        geom = new THREE.CylinderGeometry(0.42, 0.42, bh, 32);
      } else if (b.shape && b.shape.startsWith('prism_')) {
        geom = createVerticalPrismGeometry(b.shape, bh);
      } else if (b.shape && b.shape.startsWith('ramp_')) {
        geom = createRampGeometry(b.shape, bh);
      } else {
        geom = new THREE.BoxGeometry(0.98, bh, 0.98);
      }

      const mat = new THREE.MeshStandardMaterial({
        color: getBlockColor(b),
        roughness: 0.46,
        metalness: 0.02,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(b.x - cx, (b.y || 0) + bh / 2, b.z - cz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const edges = new THREE.EdgesGeometry(geom, 24);
      mesh.add(new THREE.LineSegments(edges, edgeMat));

      // 円柱の台座プレート（真上から正方形枠＋丸が2Dと一致するように）
      if (b.shape === 'cylinder' && (b.y || 0) === 0) {
        const padGeom = new THREE.BoxGeometry(0.96, 0.05, 0.96);
        const padMat = new THREE.MeshStandardMaterial({ color: '#FFF1F2', roughness: 0.6 });
        const pad = new THREE.Mesh(padGeom, padMat);
        pad.position.set(b.x - cx, 0.025, b.z - cz);
        pad.add(new THREE.LineSegments(new THREE.EdgesGeometry(padGeom), edgeMat));
        group.add(pad);
      }

      group.add(mesh);
    }
    scene.add(group);

    const cur = { ...cameraTargetRef.current };
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const onDown = (e) => {
      if (examMode && !revealed) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      cameraTargetRef.current.fov = 36;
      cameraTargetRef.current.radius = 6.8;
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
      cur.theta += (t.theta - cur.theta) * 0.14;
      cur.phi += (t.phi - cur.phi) * 0.14;
      cur.radius += (t.radius - cur.radius) * 0.14;
      cur.fov += (t.fov - cur.fov) * 0.14;

      if (Math.abs(camera.fov - cur.fov) > 0.05) {
        camera.fov = cur.fov;
        camera.updateProjectionMatrix();
      }

      const sinPhi = Math.sin(cur.phi);
      const camX = cur.radius * sinPhi * Math.sin(cur.theta);
      const camY = cur.radius * Math.cos(cur.phi) + 0.45;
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
    cameraTargetRef.current = { ...TOP_CAM };
    setViewMode('top');
  };

  const setIsoView = () => {
    sfx.tap();
    cameraTargetRef.current = { ...ISO_CAM };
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
              まうえから みる！
            </button>
            <button
              type="button"
              className={`pill-btn ${viewMode === 'iso' ? 'active' : ''}`}
              onClick={setIsoView}
            >
              ななめから みる
            </button>
            <span className="scene3d-tip">ゆびで ぐるぐる まわせるよ！</span>
          </>
        ) : (
          <span className="scene3d-exam-lock">
            にゅうしモードちゅう！あたまで そうぞうして えらんでみよう（こたえあわせの ときに うえから みられるよ！）
          </span>
        )}
      </div>
    </div>
  );
}
