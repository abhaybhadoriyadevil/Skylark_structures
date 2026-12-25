import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function buildDivisionModel(division) {
  const group = new THREE.Group();

  const matGold = new THREE.MeshStandardMaterial({
    color: 0xcb8905,
    roughness: 0.25,
    metalness: 0.86,
  });
  const matObsidian = new THREE.MeshStandardMaterial({
    color: 0x262a2e,
    roughness: 0.35,
    metalness: 0.7,
  });
  const matIvory = new THREE.MeshStandardMaterial({
    color: 0xf4f1ea,
    roughness: 0.55,
    metalness: 0.05,
  });
  const matConcrete = new THREE.MeshStandardMaterial({
    color: 0xc2bcb2,
    roughness: 0.82,
    metalness: 0.05,
  });
  const matWood = new THREE.MeshStandardMaterial({
    color: 0x9b6b42,
    roughness: 0.6,
    metalness: 0.05,
  });
  const matCopper = new THREE.MeshStandardMaterial({
    color: 0xd07c4f,
    roughness: 0.28,
    metalness: 0.9,
  });
  const matWaterBlue = new THREE.MeshStandardMaterial({
    color: 0x2e86ab,
    roughness: 0.2,
    metalness: 0.4,
  });

  if (division === 'paint') {
    // Sleek paint canister + floating layered architectural colour swatches
    const can = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 2.1, 48), matObsidian);
    can.position.set(-0.6, 0, 0);
    group.add(can);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.06, 16, 48), matGold);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(-0.6, 1.05, 0);
    group.add(rim);

    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 48), matGold);
    lid.position.set(-0.6, 1.08, 0);
    group.add(lid);

    const swatches = [0xf7f5f0, 0xd8d3c9, 0x8ea4a0, 0xa86f00, 0x45494e];
    swatches.forEach((hex, i) => {
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 2.1, 0.07),
        new THREE.MeshStandardMaterial({ color: hex, roughness: 0.55 })
      );
      card.position.set(1.05 + i * 0.14, 0.08 * i - 0.15, -0.5 + i * 0.3);
      card.rotation.y = -0.35 + i * 0.16;
      group.add(card);
    });
  } else if (division === 'hardware') {
    // Solid brass architectural door lever & escutcheon lockset
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.05, 3.1, 0.22), matObsidian);
    group.add(plate);

    const bevel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 3.18, 0.12), matGold);
    bevel.position.z = -0.08;
    group.add(bevel);

    const spindle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.55, 32), matGold);
    spindle.rotation.x = Math.PI / 2;
    spindle.position.set(0, 0.45, 0.32);
    group.add(spindle);

    const lever = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.22, 0.16), matGold);
    lever.position.set(0.95, 0.45, 0.6);
    group.add(lever);

    const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.26, 24), matGold);
    keyhole.rotation.x = Math.PI / 2;
    keyhole.position.set(0, -0.75, 0.08);
    group.add(keyhole);
  } else if (division === 'flooring') {
    // Floating stacked large-format architectural material slabs
    const slabs = [
      { mat: matConcrete, y: -0.9, rot: 0.08, x: -0.25 },
      { mat: matIvory, y: -0.25, rot: -0.1, x: 0.18 },
      { mat: matWood, y: 0.4, rot: 0.12, x: -0.15 },
      { mat: matObsidian, y: 1.05, rot: -0.06, x: 0.2 },
    ];
    slabs.forEach((s) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 2.2), s.mat);
      m.position.set(s.x, s.y, 0);
      m.rotation.y = s.rot;
      group.add(m);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.04, 2.24), matGold);
      trim.position.set(s.x, s.y - 0.12, 0);
      trim.rotation.y = s.rot;
      group.add(trim);
    });
  } else if (division === 'electrical') {
    // Minimalist modular switch plate + copper conduit rings
    const frame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.1, 0.24), matObsidian);
    group.add(frame);

    const border = new THREE.Mesh(new THREE.BoxGeometry(3.3, 2.2, 0.12), matGold);
    border.position.z = -0.1;
    group.add(border);

    [-0.9, 0, 0.9].forEach((x, idx) => {
      const toggle = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.15, 0.22), matIvory);
      toggle.position.set(x, 0, 0.18);
      toggle.rotation.x = idx === 1 ? -0.12 : 0.1;
      group.add(toggle);

      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.05, 0.04),
        new THREE.MeshBasicMaterial({ color: 0xcb8905 })
      );
      led.position.set(x, -0.35, 0.3);
      group.add(led);
    });

    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.055, 16, 64), matCopper);
    ring.rotation.x = Math.PI / 2.6;
    group.add(ring);
  } else if (division === 'plumbing') {
    // Precision piping elbow assembly with brass ball valve
    const pipeV = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 3.0, 32), matObsidian);
    pipeV.position.set(-1.1, -0.1, 0);
    group.add(pipeV);

    const pipeH = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 3.0, 32), matWaterBlue);
    pipeH.rotation.z = Math.PI / 2;
    pipeH.position.set(0.35, 0.35, 0);
    group.add(pipeH);

    const flange1 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.18, 32), matGold);
    flange1.position.set(-1.1, 0.9, 0);
    group.add(flange1);

    const flange2 = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.18, 32), matGold);
    flange2.rotation.z = Math.PI / 2;
    flange2.position.set(1.2, 0.35, 0);
    group.add(flange2);

    const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.85, 32), matGold);
    valve.position.set(0.25, 0.35, 0);
    group.add(valve);

    const handle = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.2), matCopper);
    handle.position.set(0.25, 1.02, 0);
    group.add(handle);
  } else {
    // bathroom: sculptural pedestal basin & tall minimalist gold faucet
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.92, 1.7, 48), matIvory);
    pedestal.position.set(0, -0.75, 0);
    group.add(pedestal);

    const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 0.82, 0.72, 48), matIvory);
    basin.position.set(0, 0.32, 0);
    group.add(basin);

    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.04, 16, 48), matGold);
    innerRim.rotation.x = Math.PI / 2;
    innerRim.position.set(0, 0.68, 0);
    group.add(innerRim);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 1.65, 24), matGold);
    stem.position.set(0, 1.15, -1.25);
    group.add(stem);

    const spout = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 1.15), matGold);
    spout.position.set(0, 1.88, -0.72);
    group.add(spout);
  }

  return group;
}

export default function ProductShowcase3D({ division }) {
  const containerRef = useRef(null);
  const modelHolderRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x17191b);

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 420;
    const camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 60);
    camera.position.set(0, 1.6, 6.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enableZoom = false;
    controls.enablePan = false;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x202326, 0.85));
    const key = new THREE.DirectionalLight(0xffe9b5, 2.2);
    key.position.set(6, 8, 6);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0x8bb8e8, 1.1);
    rim.position.set(-6, 4, -5);
    scene.add(rim);

    // Subtle circular podium disc
    const podium = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.75, 0.1, 64),
      new THREE.MeshStandardMaterial({ color: 0x202326, roughness: 0.55, metalness: 0.4 })
    );
    podium.position.y = -1.75;
    scene.add(podium);

    const podiumRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.62, 0.02, 12, 64),
      new THREE.MeshBasicMaterial({ color: 0xcb8905, transparent: true, opacity: 0.5 })
    );
    podiumRing.rotation.x = Math.PI / 2;
    podiumRing.position.y = -1.7;
    scene.add(podiumRing);

    const holder = new THREE.Group();
    scene.add(holder);
    modelHolderRef.current = holder;

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const cw = container.clientWidth || 640;
      const ch = container.clientHeight || 420;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    });
    ro.observe(container);

    let rafId = 0;
    const clock = new THREE.Clock();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      holder.rotation.y = t * 0.35;
      holder.position.y = Math.sin(t * 1.4) * 0.08;
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    const holder = modelHolderRef.current;
    if (!holder) return;
    while (holder.children.length > 0) {
      holder.remove(holder.children[0]);
    }
    const model = buildDivisionModel(division);
    holder.add(model);
  }, [division]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full min-h-[340px] lg:min-h-[440px] cursor-grab active:cursor-grabbing"
      aria-label={`Interactive 3D showcase for ${division}`}
    />
  );
}
