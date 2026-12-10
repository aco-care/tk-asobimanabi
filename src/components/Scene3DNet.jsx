import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { sfx } from '../utils/speech';

/**
 * テキストブック p.30 準拠「3Dてんかいず おりたたみ体験」
 * 立方体(cube)・正四面体(tetra)・四角柱(rect_prism)・円柱(cylinder)・円錐(cone) の5立体すべてを、
 * スライダーとワンボタンで「ひらいた展開図(0%) ⇔ くみたてた立体(100%)」にリアルタイム変形できます。
 */

function normalizeSolidType(raw) {
  if (raw === 'tetra' || raw === 'tetrahedron') return 'tetra';
  if (raw === 'rect_prism' || raw === 'square_prism') return 'rect_prism';
  if (raw === 'cylinder') return 'cylinder';
  if (raw === 'cone') return 'cone';
  return 'cube';
}

function addBorderedPlane(w, h, color, parent, offsetX, offsetZ) {
  const geom = new THREE.PlaneGeometry(w, h);
  geom.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.position.set(offsetX, 0, offsetZ);
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geom),
    new THREE.LineBasicMaterial({ color: '#2D3142' })
  );
  mesh.add(edges);
  parent.add(mesh);
  return mesh;
}

function createEquilateralTriangleMesh(side, color, flipZ = false) {
  const h = (side * Math.sqrt(3)) / 2;
  const dir = flipZ ? -1 : 1;
  const verts = new Float32Array([
    -side / 2, 0, 0,
    side / 2, 0, 0,
    0, 0, dir * h,
  ]);
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geom.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geom, mat);
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(geom),
    new THREE.LineBasicMaterial({ color: '#2D3142' })
  );
  mesh.add(edges);
  return mesh;
}

function buildFoldingRig(rawSolidType) {
  const solidType = normalizeSolidType(rawSolidType);
  const root = new THREE.Group();
  let updateFold = () => {};

  if (solidType === 'cube') {
    // p.30 の階段型展開図（正方形6枚）
    const s = 1.15;
    addBorderedPlane(s, s, '#4BB6F0', root, 0, 0);

    const backPivot = new THREE.Group();
    backPivot.position.set(0, 0, -s / 2);
    root.add(backPivot);
    addBorderedPlane(s, s, '#7DD3FC', backPivot, 0, -s / 2);

    const topPivot = new THREE.Group();
    topPivot.position.set(0, 0, -s);
    backPivot.add(topPivot);
    addBorderedPlane(s, s, '#38BDF8', topPivot, 0, -s / 2);

    const rightPivot = new THREE.Group();
    rightPivot.position.set(s / 2, 0, -s / 2);
    topPivot.add(rightPivot);
    addBorderedPlane(s, s, '#FFB830', rightPivot, s / 2, 0);

    const frontPivot = new THREE.Group();
    frontPivot.position.set(0, 0, s / 2);
    root.add(frontPivot);
    addBorderedPlane(s, s, '#7DD3FC', frontPivot, 0, s / 2);

    const leftPivot = new THREE.Group();
    leftPivot.position.set(-s / 2, 0, s / 2);
    frontPivot.add(leftPivot);
    addBorderedPlane(s, s, '#FFB830', leftPivot, -s / 2, 0);

    updateFold = (t) => {
      const a = (Math.PI / 2) * t;
      backPivot.rotation.x = a;
      topPivot.rotation.x = a;
      rightPivot.rotation.z = a;
      frontPivot.rotation.x = -a;
      leftPivot.rotation.z = -a;
      root.position.y = -0.35 * t;
      root.position.z = 0.5 * s * (1 - t);
    };
  } else if (solidType === 'tetra') {
    // p.30 正四面体（正三角形4枚）
    const s = 1.65;
    const h = (s * Math.sqrt(3)) / 2;
    const r = h / 3;

    const baseTri = new THREE.BufferGeometry();
    const v0 = [-s / 2, 0, r];
    const v1 = [s / 2, 0, r];
    const v2 = [0, 0, -2 * r];
    baseTri.setAttribute('position', new THREE.Float32BufferAttribute([...v0, ...v1, ...v2], 3));
    baseTri.computeVertexNormals();
    const baseMesh = new THREE.Mesh(
      baseTri,
      new THREE.MeshStandardMaterial({ color: '#FFB830', roughness: 0.45, side: THREE.DoubleSide })
    );
    baseMesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(baseTri), new THREE.LineBasicMaterial({ color: '#2D3142' })));
    root.add(baseMesh);

    const pivots = [];
    const angles = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
    const colors = ['#FDE047', '#FBBF24', '#FB923C'];

    angles.forEach((ang, idx) => {
      const holder = new THREE.Group();
      holder.rotation.y = ang;
      root.add(holder);

      const hinge = new THREE.Group();
      hinge.position.set(0, 0, r);
      holder.add(hinge);

      const flap = createEquilateralTriangleMesh(s, colors[idx], false);
      hinge.add(flap);
      pivots.push(hinge);
    });

    const maxFold = Math.PI - Math.acos(1 / 3); // 109.47°
    updateFold = (t) => {
      pivots.forEach((p) => {
        p.rotation.x = -maxFold * t;
      });
      root.position.y = -0.38 * t;
    };
  } else if (solidType === 'rect_prism') {
    // p.30 四角柱の十字型展開図（長方形4枚＋正方形2枚）
    const w = 1.0;
    const l = 1.62;
    addBorderedPlane(w, l, '#48C774', root, 0, 0);

    const leftCap = new THREE.Group();
    leftCap.position.set(-w / 2, 0, 0);
    root.add(leftCap);
    addBorderedPlane(w, l, '#86EFAC', leftCap, -w / 2, 0);

    const rightSide = new THREE.Group();
    rightSide.position.set(w / 2, 0, 0);
    root.add(rightSide);
    addBorderedPlane(w, l, '#86EFAC', rightSide, w / 2, 0);

    const backSide = new THREE.Group();
    backSide.position.set(w, 0, 0);
    rightSide.add(backSide);
    addBorderedPlane(w, l, '#4ADE80', backSide, w / 2, 0);

    const topCap = new THREE.Group();
    topCap.position.set(0, 0, -l / 2);
    root.add(topCap);
    addBorderedPlane(w, w, '#FDE047', topCap, 0, -w / 2);

    const botCap = new THREE.Group();
    botCap.position.set(0, 0, l / 2);
    root.add(botCap);
    addBorderedPlane(w, w, '#FDE047', botCap, 0, w / 2);

    const wrapper = new THREE.Group();
    wrapper.add(root);
    updateFold = (t) => {
      const a = (Math.PI / 2) * t;
      leftCap.rotation.z = -a;
      rightSide.rotation.z = a;
      backSide.rotation.z = a;
      topCap.rotation.x = a;
      botCap.rotation.x = -a;
      root.rotation.x = (Math.PI / 2) * t;
      root.position.z = -(w / 2) * t;
      root.position.x = -(w / 2) * (1 - t);
      wrapper.rotation.y = (Math.PI / 2) * (1 - t);
    };
    return { root: wrapper, updateFold };
  } else if (solidType === 'cylinder') {
    // p.30 円柱：長方形16分割ロール＋両わきの円2枚
    const R = 0.65;
    const H = 1.55;
    const segs = 16;
    const segW = 2 * R * Math.sin(Math.PI / segs);

    const stripRoot = new THREE.Group();
    root.add(stripRoot);

    const segPivots = [];
    addBorderedPlane(segW, H, '#FF6B8B', stripRoot, 0, 0);

    let prevR = stripRoot;
    for (let i = 0; i < segs / 2; i++) {
      const p = new THREE.Group();
      p.position.set(i === 0 ? segW / 2 : segW, 0, 0);
      prevR.add(p);
      addBorderedPlane(segW, H, i % 2 === 0 ? '#FF85A1' : '#FF6B8B', p, segW / 2, 0);
      segPivots.push({ pivot: p, dir: 1 });
      prevR = p;
    }

    let prevL = stripRoot;
    for (let i = 0; i < segs / 2 - 1; i++) {
      const p = new THREE.Group();
      p.position.set(i === 0 ? -segW / 2 : -segW, 0, 0);
      prevL.add(p);
      addBorderedPlane(segW, H, i % 2 === 0 ? '#FF85A1' : '#FF6B8B', p, -segW / 2, 0);
      segPivots.push({ pivot: p, dir: -1 });
      prevL = p;
    }

    const makeLid = (zPos, zOffset) => {
      const lidPivot = new THREE.Group();
      lidPivot.position.set(0, 0, zPos);
      stripRoot.add(lidPivot);
      const circleGeo = new THREE.CircleGeometry(R, 32);
      circleGeo.rotateX(-Math.PI / 2);
      const lidMesh = new THREE.Mesh(
        circleGeo,
        new THREE.MeshStandardMaterial({ color: '#FFE4E6', roughness: 0.4, side: THREE.DoubleSide })
      );
      lidMesh.position.set(0, 0, zOffset);
      lidMesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(circleGeo), new THREE.LineBasicMaterial({ color: '#2D3142' })));
      lidPivot.add(lidMesh);
      return lidPivot;
    };

    const topLid = makeLid(-H / 2, -R);
    const botLid = makeLid(H / 2, R);

    const wrapper = new THREE.Group();
    wrapper.add(root);

    updateFold = (t) => {
      const stepAngle = ((2 * Math.PI) / segs) * t;
      segPivots.forEach(({ pivot, dir }) => {
        pivot.rotation.z = dir * stepAngle;
      });
      topLid.rotation.x = (Math.PI / 2) * t;
      botLid.rotation.x = -(Math.PI / 2) * t;
      root.rotation.x = (Math.PI / 2) * t;
      root.position.z = -R * t;
      wrapper.rotation.y = (Math.PI / 2) * (1 - t);
    };
    return { root: wrapper, updateFold };
  } else if (solidType === 'cone') {
    // p.30 円錐：扇形がクルッと巻いて円錐に＋底面の円
    const R = 0.78;
    const L = 1.85;
    const segs = 16;
    const sectorTotal = (2 * Math.PI * R) / L;

    const coneGroup = new THREE.Group();
    root.add(coneGroup);

    const matSide = new THREE.MeshStandardMaterial({
      color: '#A78BFA',
      roughness: 0.42,
      side: THREE.DoubleSide,
    });
    const matBase = new THREE.MeshStandardMaterial({
      color: '#DDD6FE',
      roughness: 0.45,
      side: THREE.DoubleSide,
    });
    const edgeMat = new THREE.LineBasicMaterial({ color: '#2D3142' });

    const sideGeom = new THREE.BufferGeometry();
    const positions = new Float32Array((segs + 1) * 2 * 3);
    const indices = [];
    for (let i = 0; i < segs; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, d, a, d, c);
    }
    sideGeom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    sideGeom.setIndex(indices);
    const sideMesh = new THREE.Mesh(sideGeom, matSide);
    coneGroup.add(sideMesh);

    const rimGeom = new THREE.BufferGeometry();
    const rimPos = new Float32Array((segs + 3) * 3);
    rimGeom.setAttribute('position', new THREE.BufferAttribute(rimPos, 3));
    const rimLine = new THREE.Line(rimGeom, edgeMat);
    coneGroup.add(rimLine);

    const basePivot = new THREE.Group();
    coneGroup.add(basePivot);
    const baseGeo = new THREE.CircleGeometry(R, 32);
    baseGeo.rotateX(-Math.PI / 2);
    const baseMesh = new THREE.Mesh(baseGeo, matBase);
    baseMesh.position.set(0, 0, R);
    baseMesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(baseGeo), edgeMat));
    basePivot.add(baseMesh);

    const coneH = Math.sqrt(Math.max(0.01, L * L - R * R));

    updateFold = (t) => {
      const posArr = sideGeom.attributes.position.array;
      const rArr = rimGeom.attributes.position.array;

      const curAngleTotal = sectorTotal + (2 * Math.PI - sectorTotal) * t;
      const curRadius = L * (sectorTotal / curAngleTotal);
      const curApexY = Math.sqrt(Math.max(0, L * L - curRadius * curRadius));

      for (let i = 0; i <= segs; i++) {
        const u = i / segs - 0.5;
        const ang = u * curAngleTotal;
        const bx = Math.sin(ang) * curRadius;
        const bz = (Math.cos(ang) - 1) * curRadius;
        const apexZ = -curRadius;

        const idx = i * 6;
        posArr[idx] = 0;
        posArr[idx + 1] = curApexY;
        posArr[idx + 2] = apexZ;
        posArr[idx + 3] = bx;
        posArr[idx + 4] = 0;
        posArr[idx + 5] = bz;

        rArr[(i + 1) * 3] = bx;
        rArr[(i + 1) * 3 + 1] = 0;
        rArr[(i + 1) * 3 + 2] = bz;
      }
      rArr[0] = 0; rArr[1] = curApexY; rArr[2] = -curRadius;
      rArr[(segs + 2) * 3] = 0; rArr[(segs + 2) * 3 + 1] = curApexY; rArr[(segs + 2) * 3 + 2] = -curRadius;

      sideGeom.attributes.position.needsUpdate = true;
      sideGeom.computeVertexNormals();
      rimGeom.attributes.position.needsUpdate = true;

      basePivot.position.set(0, 0, 0);
      basePivot.rotation.x = Math.PI * t;
      coneGroup.position.set(0, -coneH * 0.42 * t, curRadius * t + (1 - t) * (L * 0.35));
    };
  }

  return { root, updateFold };
}

export default function Scene3DNet({ solidType = 'cube', revealed = false }) {
  const normType = normalizeSolidType(solidType);
  const mountRef = useRef(null);
  const foldRef = useRef(1.0);
  const targetFoldRef = useRef(1.0);
  const [foldUi, setFoldUi] = useState(100);
  const [autoFoldState, setAutoFoldState] = useState('folded');

  useEffect(() => {
    foldRef.current = 1.0;
    targetFoldRef.current = 1.0;
    setFoldUi(100);
    setAutoFoldState('folded');
  }, [normType]);

  useEffect(() => {
    if (revealed) {
      targetFoldRef.current = 0.0;
      setFoldUi(0);
      setAutoFoldState('open');
    } else {
      foldRef.current = 1.0;
      targetFoldRef.current = 1.0;
      setFoldUi(100);
      setAutoFoldState('folded');
    }
  }, [revealed, normType]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 255;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#FFFBF0');

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xfef3c7, 1.05));
    const dir = new THREE.DirectionalLight(0xffffff, 0.85);
    dir.position.set(4, 9, 6);
    scene.add(dir);

    const { root, updateFold } = buildFoldingRig(normType);
    foldRef.current = 1.0;
    updateFold(1.0);
    scene.add(root);

    let theta = 0.55;
    let phi = 0.82;
    const baseRadius = normType === 'cube' ? 7.4 : normType === 'rect_prism' ? 7.4 : normType === 'cylinder' ? 6.8 : 6.4;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const dom = renderer.domElement;
    dom.style.touchAction = 'none';
    dom.style.cursor = 'grab';

    const onDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.style.cursor = 'grabbing';
    };
    const onMove = (e) => {
      if (!dragging) return;
      theta -= (e.clientX - lastX) * 0.012;
      phi = Math.max(0.12, Math.min(1.45, phi - (e.clientY - lastY) * 0.012));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
      dom.style.cursor = 'grab';
    };

    dom.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    let rafId;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      foldRef.current += (targetFoldRef.current - foldRef.current) * 0.1;
      updateFold(foldRef.current);

      if (!dragging) {
        theta += 0.004;
      }
      const radius = baseRadius + (1 - foldRef.current) * 1.45;
      camera.position.set(
        radius * Math.sin(phi) * Math.sin(theta),
        radius * Math.cos(phi) + 0.3,
        radius * Math.sin(phi) * Math.cos(theta)
      );
      camera.lookAt(0, 0.1, 0);
      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 255;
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
  }, [normType]);

  const handleSlider = (e) => {
    const val = Number(e.target.value);
    setFoldUi(val);
    targetFoldRef.current = val / 100;
    setAutoFoldState(val < 50 ? 'open' : 'folded');
  };

  const toggleFold = () => {
    sfx.pop();
    if (autoFoldState === 'folded') {
      setFoldUi(0);
      targetFoldRef.current = 0;
      setAutoFoldState('open');
    } else {
      setFoldUi(100);
      targetFoldRef.current = 1;
      setAutoFoldState('folded');
    }
  };

  return (
    <div className="scene3d-shell">
      <div ref={mountRef} className="scene3d-canvas-wrap" aria-label="3Dてんかいずビューア" />
      <div className="scene3d-controls net-controls">
        {revealed ? (
          <>
            <button type="button" className="pill-btn active" onClick={toggleFold}>
              {autoFoldState === 'folded' ? 'パタッと ひらく！' : 'くるっと くみたてる！'}
            </button>
            <label className="fold-slider-wrap">
              <span>ひらく</span>
              <input
                type="range"
                min="0"
                max="100"
                value={foldUi}
                onChange={handleSlider}
                className="fold-slider"
                aria-label="おりたたみスライダー"
              />
              <span>くみたて</span>
            </label>
          </>
        ) : (
          <span className="scene3d-tip">
            ゆびで ぐるぐる まわして かんがえよう！（こたえあわせの あとに パタッと ひらけるよ）
          </span>
        )}
      </div>
    </div>
  );
}
