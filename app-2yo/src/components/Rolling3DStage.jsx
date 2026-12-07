import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { buildItem3D, createGrassTexture } from '../utils/models3d';

/**
 * 2歳児向け「ころがる のは どっち？」リアル3D物理アニメーションステージ（Three.js）
 * - models3d.js の共通3Dモデルを使用するため、選択カードと100%同じ姿で動きます
 * - 球・丸・円柱（びん/缶/えんぴつ/つつ）・円すい（とんがり）をすべて非スリップ物理で回転
 * - 転がらない物は「ごとん！ぺたっ！」または「ゆらゆら… とまるね！」のリアルな静止挙動
 */
export default function Rolling3DStage({ item, animKey, onReplay }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !item) return undefined;

    const width = Math.max(container.clientWidth || 340, 200);
    const height = Math.max(container.clientHeight || 190, 140);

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
      camera.position.set(0, 2.25, 5.05);
      camera.lookAt(0, 0.52, 0);
    }

    // 明るい絵本のスタジオ光
    const hemi = new THREE.HemisphereLight('#FFFFFF', '#94E0A8', 1.2);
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

    // 共通ビルダーから3Dモデルを構築
    const built = buildItem3D(item.illustration);
    const { group: itemMesh, motionType, radius = 0.5, coneHeight = 1.56 } = built;

    const rootRig = new THREE.Group();
    scene.add(rootRig);

    let spinNode = null;
    let tiltNode = null;
    let orbitNode = null;
    let moveNode = null;
    let dustRing = null;

    if (motionType === 'sphere' || motionType === 'wheel') {
      moveNode = new THREE.Group();
      moveNode.position.set(-2.1, radius, 0);
      spinNode = new THREE.Group();
      spinNode.add(itemMesh);
      moveNode.add(spinNode);
      rootRig.add(moveNode);
    } else if (motionType === 'cylinder') {
      rootRig.rotation.y = -0.42;
      moveNode = new THREE.Group();
      moveNode.position.set(-1.95, 0, 0);
      tiltNode = new THREE.Group();
      spinNode = new THREE.Group();
      spinNode.add(itemMesh);
      tiltNode.add(spinNode);
      moveNode.add(tiltNode);
      rootRig.add(moveNode);
    } else if (motionType === 'cone') {
      const L = Math.sqrt(radius * radius + coneHeight * coneHeight);
      const trackRing = new THREE.Mesh(
        new THREE.RingGeometry(L - 0.055, L + 0.055, 64),
        new THREE.MeshBasicMaterial({ color: '#FFFFFF', side: THREE.DoubleSide, transparent: true, opacity: 0.88 })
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
      // plop / rock_stop（転がらない物）
      moveNode = new THREE.Group();
      moveNode.position.set(0, 0, 0);
      tiltNode = new THREE.Group();
      // サムネイルと統一感のある少し斜め正面アングル
      if (item.illustration === 'cube' || item.illustration === 'triangular_prism' || item.illustration === 'milk_carton') {
        itemMesh.rotation.y = 0.35;
      } else if (item.illustration === 'sneaker') {
        itemMesh.rotation.y = -0.25;
      }
      tiltNode.add(itemMesh);
      moveNode.add(tiltNode);
      rootRig.add(moveNode);

      dustRing = new THREE.Mesh(
        new THREE.RingGeometry(0.55, 0.72, 32),
        new THREE.MeshBasicMaterial({ color: '#FFFFFF', side: THREE.DoubleSide, transparent: true, opacity: 0 })
      );
      dustRing.rotation.x = -Math.PI / 2;
      dustRing.position.y = 0.018;
      scene.add(dustRing);
    }

    let rafId = 0;
    const startTime = performance.now();
    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
    const easeInOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

    const animate = (now) => {
      const elapsed = (now - startTime) / 1000;
      // 画面アスペクト比から横の安全範囲を算出し、スマホ縦でも右端で見切れないようにする
      const vHalfH = Math.tan((camera.fov * Math.PI) / 360) * 5.05;
      const vHalfW = vHalfH * camera.aspect;
      const safeMargin = motionType === 'cylinder' ? 0.92 : 0.72;
      const maxX = Math.max(0.85, Math.min(2.05, vHalfW - safeMargin));
      const startX = -maxX;
      const travelDist = maxX * 2;

      if (motionType === 'sphere' || motionType === 'wheel') {
        const dur = 2.05;
        const p = Math.min(elapsed / dur, 1);
        const eased = easeOutCubic(p);
        const dist = travelDist * eased;
        const theta = dist / radius;
        moveNode.position.x = startX + dist;
        moveNode.position.y = radius;
        spinNode.rotation.z = -theta;
      } else if (motionType === 'cylinder') {
        const tipDur = 0.42;
        const standY = (built.length || 1.2) * 0.5;
        if (elapsed < tipDur) {
          const tp = easeInOutSine(elapsed / tipDur);
          tiltNode.rotation.x = tp * (Math.PI / 2);
          moveNode.position.y = standY * (1 - tp) + radius * tp;
          moveNode.position.x = startX;
          spinNode.rotation.y = 0;
        } else {
          tiltNode.rotation.x = Math.PI / 2;
          moveNode.position.y = radius;
          const rollDur = 2.15;
          const rp = Math.min((elapsed - tipDur) / rollDur, 1);
          const eased = easeOutCubic(rp);
          const dist = travelDist * eased;
          const theta = dist / radius;
          moveNode.position.x = startX + dist;
          spinNode.rotation.y = -theta;
        }
      } else if (motionType === 'cone') {
        const L = Math.sqrt(radius * radius + coneHeight * coneHeight);
        const halfApex = Math.atan2(radius, coneHeight);
        const targetTilt = Math.PI / 2 + halfApex;

        const tipDur = 0.45;
        if (elapsed < tipDur) {
          const tp = easeInOutSine(elapsed / tipDur);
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
          const phi = eased * Math.PI * 2;
          orbitNode.rotation.y = -0.35 + phi;
          spinNode.rotation.y = (L / radius) * phi;
        }
      } else if (motionType === 'rock_stop') {
        // きったスイカ：半月底でゆらゆら揺れるけど転がり去らず、その場で止まる！
        const dur = 1.35;
        const p = Math.min(elapsed / dur, 1);
        const decay = Math.exp(-3.2 * p);
        const rockAngle = -0.44 * Math.sin(p * Math.PI * 3.5) * decay;
        tiltNode.rotation.z = rockAngle;
        moveNode.position.x = -rockAngle * 0.42;
        moveNode.position.y = 0;
        if (dustRing) {
          dustRing.material.opacity = p < 0.4 ? 0.55 * (1 - p / 0.4) : 0;
          dustRing.scale.setScalar(0.85 + p * 0.5);
        }
      } else {
        // plop：右へ押されて少し傾くが、角・平らな面で「ごとん！ぺたっ！」と戻って止まる
        if (elapsed < 0.28) {
          const p = easeOutCubic(elapsed / 0.28);
          tiltNode.rotation.z = -0.28 * p;
          moveNode.position.x = 0.14 * p;
          moveNode.position.y = 0.08 * p;
        } else if (elapsed < 0.56) {
          const p = (elapsed - 0.28) / 0.28;
          tiltNode.rotation.z = -0.28 * (1 - p) + 0.08 * Math.sin(p * Math.PI);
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
