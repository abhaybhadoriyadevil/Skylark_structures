import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const LAYER_ORDER = [
  'Foundation',
  'Flooring',
  'Plumbing',
  'Electrical',
  'Walls',
  'Doors',
  'Windows',
  'Bathroom',
  'Ceiling',
  'Exterior',
  'Roof',
];

const LAYER_EXPLODE_OFFSET = {
  Foundation: -2.2,
  Flooring: -1.45,
  Plumbing: -0.95,
  Electrical: -0.35,
  Walls: 0.05,
  Doors: 0.35,
  Windows: 0.55,
  Bathroom: 0.9,
  Ceiling: 1.55,
  Exterior: 1.95,
  Roof: 2.75,
};

export default function BuildingExplorer3D({ activeLayer, onSelectLayer, exploded }) {
  const containerRef = useRef(null);
  const stateRef = useRef({ activeLayer, exploded });

  useEffect(() => {
    stateRef.current = { activeLayer, exploded };
  }, [activeLayer, exploded]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x17191b);

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 520;
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    camera.position.set(10.8, 7.6, 11.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minDistance = 6;
    controls.maxDistance = 24;
    controls.target.set(0, 1.8, 0);

    // Lighting
    scene.add(new THREE.HemisphereLight(0xf7f5f0, 0x202326, 0.8));
    const dirLight = new THREE.DirectionalLight(0xffe8b8, 2.0);
    dirLight.position.set(10, 16, 10);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const rim = new THREE.DirectionalLight(0x8bb6e0, 0.7);
    rim.position.set(-10, 8, -10);
    scene.add(rim);

    const grid = new THREE.GridHelper(26, 26, 0x3d4247, 0x23262a);
    grid.position.y = -0.3;
    scene.add(grid);

    const layerGroups = {};
    const clickableMeshes = [];

    const makeMat = (color, opts = {}) =>
      new THREE.MeshStandardMaterial({
        color,
        roughness: opts.roughness ?? 0.65,
        metalness: opts.metalness ?? 0.1,
        transparent: true,
        opacity: opts.opacity ?? 1,
        emissive: new THREE.Color(0x000000),
        emissiveIntensity: 0,
      });

    const addPart = (layerKey, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
      if (!layerGroups[layerKey]) {
        const g = new THREE.Group();
        g.userData.layerKey = layerKey;
        g.userData.baseY = 0;
        layerGroups[layerKey] = g;
        scene.add(g);
      }
      const mesh = new THREE.Mesh(geo, mat.clone());
      mesh.position.set(x, y, z);
      mesh.rotation.set(rx, ry, rz);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.userData.layerKey = layerKey;
      mesh.userData.baseOpacity = mat.opacity;
      layerGroups[layerKey].add(mesh);
      clickableMeshes.push(mesh);
      return mesh;
    };

    // 1. Foundation
    addPart('Foundation', new THREE.BoxGeometry(6.8, 0.45, 5.2), makeMat(0x52575d, { roughness: 0.9 }), 0, 0.0, 0);
    addPart('Foundation', new THREE.BoxGeometry(6.2, 0.25, 4.6), makeMat(0x88847c, { roughness: 0.85 }), 0, 0.35, 0);

    // 2. Flooring
    addPart('Flooring', new THREE.BoxGeometry(5.9, 0.14, 4.3), makeMat(0xd8d3c9, { roughness: 0.4 }), 0, 0.54, 0);
    // Tile seam accents
    [-1.5, 0, 1.5].forEach((tx) => {
      addPart('Flooring', new THREE.BoxGeometry(0.03, 0.15, 4.3), makeMat(0x9a9488), tx, 0.54, 0);
    });

    // 3. Plumbing (pipes along floor & vertical riser)
    const pipeMat = makeMat(0x4ea3c4, { roughness: 0.35, metalness: 0.5 });
    addPart('Plumbing', new THREE.CylinderGeometry(0.09, 0.09, 4.8, 12), pipeMat, -0.4, 0.72, -1.6, 0, 0, Math.PI / 2);
    addPart('Plumbing', new THREE.CylinderGeometry(0.09, 0.09, 3.0, 12), pipeMat, -2.1, 0.72, -0.2, Math.PI / 2, 0, 0);
    addPart('Plumbing', new THREE.CylinderGeometry(0.08, 0.08, 2.2, 12), pipeMat, -2.1, 1.75, -1.6);

    // 4. Electrical (conduit runs & glowing nodes)
    const elecMat = makeMat(0xe5a52c, { roughness: 0.35, metalness: 0.6 });
    addPart('Electrical', new THREE.BoxGeometry(0.12, 0.12, 3.6), elecMat, 2.2, 2.85, 0);
    addPart('Electrical', new THREE.BoxGeometry(4.4, 0.12, 0.12), elecMat, 0.1, 2.85, -1.7);
    addPart('Electrical', new THREE.BoxGeometry(0.32, 0.42, 0.12), elecMat, 2.65, 1.6, -1.85);

    // 5. Walls
    const wallMat = makeMat(0xf0ece3, { roughness: 0.78 });
    addPart('Walls', new THREE.BoxGeometry(5.8, 2.6, 0.24), wallMat, 0, 1.9, -2.02);
    addPart('Walls', new THREE.BoxGeometry(0.24, 2.6, 4.2), wallMat, -2.8, 1.9, 0);
    addPart('Walls', new THREE.BoxGeometry(0.22, 2.6, 2.2), wallMat, -0.4, 1.9, -0.8);
    addPart('Walls', new THREE.BoxGeometry(0.24, 2.6, 4.2), wallMat, 2.8, 1.9, 0);

    // 6. Doors
    const doorMat = makeMat(0x8d5e3a, { roughness: 0.55 });
    addPart('Doors', new THREE.BoxGeometry(0.98, 2.1, 0.12), doorMat, -1.6, 1.65, 2.02);
    addPart('Doors', new THREE.BoxGeometry(0.08, 0.24, 0.18), makeMat(0xffd54f, { metalness: 0.9, roughness: 0.2 }), -1.25, 1.55, 2.08);

    // 7. Windows
    const glassMat = makeMat(0x8ecae6, { roughness: 0.1, metalness: 0.2, opacity: 0.55 });
    addPart('Windows', new THREE.BoxGeometry(3.2, 2.15, 0.08), glassMat, 0.9, 1.85, 2.02);
    addPart('Windows', new THREE.BoxGeometry(0.08, 2.15, 2.2), glassMat, 2.94, 1.85, 0.4);

    // 8. Bathroom
    const bathMat = makeMat(0xf5f5f5, { roughness: 0.22, metalness: 0.08 });
    addPart('Bathroom', new THREE.BoxGeometry(1.4, 0.58, 0.8), bathMat, -1.85, 0.9, -1.35);
    addPart('Bathroom', new THREE.CylinderGeometry(0.32, 0.24, 0.16, 20), bathMat, -1.9, 1.38, -0.25);
    addPart('Bathroom', new THREE.BoxGeometry(0.08, 0.35, 0.08), makeMat(0xffd54f, { metalness: 0.9, roughness: 0.2 }), -2.18, 1.52, -0.25);

    // 9. Ceiling
    addPart('Ceiling', new THREE.BoxGeometry(6.0, 0.22, 4.4), makeMat(0xe6e2da, { roughness: 0.65 }), 0, 3.25, 0);
    addPart('Ceiling', new THREE.BoxGeometry(4.2, 0.05, 0.16), makeMat(0xffe082), 0, 3.12, 0.8);

    // 10. Exterior cladding louvers
    const extMat = makeMat(0xa57046, { roughness: 0.65 });
    for (let i = 0; i < 6; i++) {
      addPart('Exterior', new THREE.BoxGeometry(0.09, 2.6, 0.26), extMat, 3.06, 1.9, -1.6 + i * 0.34);
    }

    // 11. Roof
    addPart('Roof', new THREE.BoxGeometry(6.8, 0.3, 5.2), makeMat(0x2e3236, { roughness: 0.6 }), 0, 3.55, 0);
    addPart('Roof', new THREE.BoxGeometry(6.88, 0.07, 5.28), makeMat(0xffd54f, { metalness: 0.8, roughness: 0.25 }), 0, 3.4, 0);

    // Raycaster for clicking layers in 3D
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return; // ignore drags
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0 && onSelectLayer) {
        onSelectLayer(hits[0].object.userData.layerKey);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize observer
    const ro = new ResizeObserver(() => {
      if (!container) return;
      const cw = container.clientWidth || 720;
      const ch = container.clientHeight || 520;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    });
    ro.observe(container);

    let rafId = 0;
    const goldColor = new THREE.Color(0xffd54f);
    const blackColor = new THREE.Color(0x000000);

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const { activeLayer: active, exploded: isExploded } = stateRef.current;

      for (const key of LAYER_ORDER) {
        const g = layerGroups[key];
        if (!g) continue;

        const targetY = isExploded ? LAYER_EXPLODE_OFFSET[key] : 0;
        g.position.y += (targetY - g.position.y) * 0.1;

        const isActive = key === active;
        g.children.forEach((mesh) => {
          const mat = mesh.material;
          if (!mat) return;
          const baseOp = mesh.userData.baseOpacity ?? 1;
          const targetOp = isActive ? baseOp : isExploded ? baseOp * 0.55 : baseOp * 0.42;
          mat.opacity += (targetOp - mat.opacity) * 0.12;
          mat.emissive.lerp(isActive ? goldColor : blackColor, 0.12);
          mat.emissiveIntensity += ((isActive ? 0.34 : 0) - mat.emissiveIntensity) * 0.12;
        });
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onSelectLayer]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[380px] lg:min-h-[560px] cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D Building Explorer — drag to rotate, scroll to zoom, click any layer"
    />
  );
}
