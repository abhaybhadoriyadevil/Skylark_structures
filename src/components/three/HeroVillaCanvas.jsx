import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function phaseProgress(p, start, end) {
  return clamp01((p - start) / (end - start));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Adds a mesh with subtle golden architectural edge lines that highlight during assembly.
 */
function addArchBox(parent, w, h, d, x, y, z, material, wireMat, phaseStart, phaseEnd, options = {}) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = options.castShadow !== false;
  mesh.receiveShadow = options.receiveShadow !== false;

  const edges = new THREE.EdgesGeometry(geo);
  const wire = new THREE.LineSegments(edges, wireMat);

  const group = new THREE.Group();
  group.add(mesh);
  group.add(wire);
  group.position.set(x, y, z);

  group.userData = {
    basePos: new THREE.Vector3(x, y, z),
    phaseStart,
    phaseEnd,
    fromOffset: options.fromOffset || new THREE.Vector3(0, 1.4, 0),
    scaleAxis: options.scaleAxis || null, // 'y' | 'x' | 'z' | null
    mesh,
    wire,
  };

  parent.add(group);
  return group;
}

export default function HeroVillaCanvas({ progress = 0 }) {
  const containerRef = useRef(null);
  const targetProgressRef = useRef(progress);

  useEffect(() => {
    targetProgressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x17191b);
    scene.fog = new THREE.FogExp2(0x17191b, 0.022);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 120);
    camera.position.set(13.5, 7.6, 15.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Lighting — moody architectural golden-hour studio
    const hemiLight = new THREE.HemisphereLight(0xf7f5f0, 0x202326, 0.7);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe9b5, 2.2);
    keyLight.position.set(14, 22, 12);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 55;
    const d = 14;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88b4e6, 0.75);
    rimLight.position.set(-14, 10, -12);
    scene.add(rimLight);

    const warmInteriorLight = new THREE.PointLight(0xffcb66, 0, 14, 1.6);
    warmInteriorLight.position.set(0.4, 2.1, 0.2);
    scene.add(warmInteriorLight);

    const upperInteriorLight = new THREE.PointLight(0xcb8905, 0, 12, 1.6);
    upperInteriorLight.position.set(-1.1, 5.1, 0.0);
    scene.add(upperInteriorLight);

    // Architectural site grid & ground
    const grid = new THREE.GridHelper(48, 48, 0x3d4247, 0x23262a);
    grid.position.y = -0.02;
    scene.add(grid);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 80),
      new THREE.MeshStandardMaterial({
        color: 0x17191b,
        roughness: 0.95,
        metalness: 0.05,
      })
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.03;
    ground.receiveShadow = true;
    scene.add(ground);

    // Materials
    const matConcrete = new THREE.MeshStandardMaterial({
      color: 0xc9c3b8,
      roughness: 0.88,
      metalness: 0.04,
      transparent: true,
      opacity: 1,
    });
    const matConcreteDark = new THREE.MeshStandardMaterial({
      color: 0x3a3f44,
      roughness: 0.75,
      metalness: 0.12,
      transparent: true,
      opacity: 1,
    });
    const matIvoryWall = new THREE.MeshStandardMaterial({
      color: 0xf0ece3,
      roughness: 0.78,
      metalness: 0.02,
      transparent: true,
      opacity: 1,
    });
    const matSteel = new THREE.MeshStandardMaterial({
      color: 0x24282c,
      roughness: 0.35,
      metalness: 0.85,
      transparent: true,
      opacity: 1,
    });
    const matGold = new THREE.MeshStandardMaterial({
      color: 0xcb8905,
      roughness: 0.28,
      metalness: 0.8,
      emissive: 0x3a2a00,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 1,
    });
    const matCedar = new THREE.MeshStandardMaterial({
      color: 0x9c6b43,
      roughness: 0.68,
      metalness: 0.05,
      transparent: true,
      opacity: 1,
    });
    const matGlass = new THREE.MeshPhysicalMaterial({
      color: 0x9fd0e8,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.35,
      transparent: true,
      opacity: 0.42,
    });
    const matWater = new THREE.MeshStandardMaterial({
      color: 0x1e6f8c,
      roughness: 0.12,
      metalness: 0.35,
      emissive: 0x0b2a36,
      emissiveIntensity: 0.4,
      transparent: true,
      opacity: 0.82,
    });
    const matGlowPanel = new THREE.MeshBasicMaterial({
      color: 0xffe4a0,
      transparent: true,
      opacity: 0,
    });

    const wireMat = new THREE.LineBasicMaterial({
      color: 0xcb8905,
      transparent: true,
      opacity: 0.45,
    });

    // Master villa container (shifted slightly right on wide screens so left hero text stays unobstructed)
    const villa = new THREE.Group();
    scene.add(villa);

    const animatedParts = [];
    const register = (g) => {
      animatedParts.push(g);
      return g;
    };

    // --- PHASE 1: FOUNDATION & STRUCTURAL FRAME (0.00 - 0.38) ---
    // Footings & main plinth
    register(
      addArchBox(villa, 10.6, 0.38, 7.6, 0, 0.19, 0, matConcreteDark, wireMat, 0.0, 0.14, {
        fromOffset: new THREE.Vector3(0, -0.8, 0),
      })
    );
    register(
      addArchBox(villa, 9.6, 0.24, 6.6, -0.1, 0.5, -0.1, matConcrete, wireMat, 0.05, 0.18, {
        fromOffset: new THREE.Vector3(0, -0.5, 0),
      })
    );

    // Swimming pool terrace deck
    register(
      addArchBox(villa, 4.4, 0.26, 2.5, 2.6, 0.13, 4.9, matConcreteDark, wireMat, 0.08, 0.22, {
        fromOffset: new THREE.Vector3(0, -0.6, 0.8),
      })
    );
    register(
      addArchBox(villa, 3.8, 0.14, 1.9, 2.6, 0.22, 4.9, matWater, wireMat, 0.72, 0.9, {
        fromOffset: new THREE.Vector3(0, -0.3, 0),
      })
    );

    // Ground floor steel columns
    const colPositions = [
      [-4.4, -2.9],
      [-1.0, -2.9],
      [2.6, -2.9],
      [4.2, -2.9],
      [-4.4, 2.7],
      [-1.0, 2.7],
      [2.6, 2.7],
      [4.2, 2.7],
    ];
    colPositions.forEach(([cx, cz], idx) => {
      register(
        addArchBox(
          villa,
          0.22,
          2.9,
          0.22,
          cx,
          2.07,
          cz,
          idx % 3 === 0 ? matGold : matSteel,
          wireMat,
          0.12 + idx * 0.015,
          0.28 + idx * 0.015,
          { scaleAxis: 'y', fromOffset: new THREE.Vector3(0, 0, 0) }
        )
      );
    });

    // Upper floor cantilevered slab
    register(
      addArchBox(villa, 11.2, 0.36, 7.6, -0.3, 3.7, 0.25, matConcrete, wireMat, 0.22, 0.38, {
        fromOffset: new THREE.Vector3(0, 1.8, 0),
      })
    );

    // --- PHASE 2: WALLS, SYSTEMS & EXTERIOR (0.33 - 0.70) ---
    // Ground floor core walls
    register(
      addArchBox(villa, 8.8, 2.9, 0.32, -0.1, 2.07, -2.9, matIvoryWall, wireMat, 0.28, 0.45, {
        fromOffset: new THREE.Vector3(0, 1.2, -1.2),
      })
    );
    register(
      addArchBox(villa, 0.34, 2.9, 5.7, -4.4, 2.07, -0.1, matIvoryWall, wireMat, 0.32, 0.48, {
        fromOffset: new THREE.Vector3(-1.4, 0.6, 0),
      })
    );
    register(
      addArchBox(villa, 0.3, 2.9, 3.8, -1.0, 2.07, -1.0, matConcreteDark, wireMat, 0.34, 0.5, {
        fromOffset: new THREE.Vector3(0, 1.0, 0),
      })
    );

    // Upper floor structural volume
    register(
      addArchBox(villa, 6.4, 2.6, 0.3, -1.6, 5.18, -2.6, matIvoryWall, wireMat, 0.38, 0.56, {
        fromOffset: new THREE.Vector3(0, 1.8, -1.0),
      })
    );
    register(
      addArchBox(villa, 0.34, 2.6, 5.8, -4.65, 5.18, 0.2, matIvoryWall, wireMat, 0.42, 0.58, {
        fromOffset: new THREE.Vector3(-1.6, 1.0, 0),
      })
    );
    register(
      addArchBox(villa, 0.34, 2.6, 4.4, 1.5, 5.18, -0.5, matConcreteDark, wireMat, 0.44, 0.6, {
        fromOffset: new THREE.Vector3(1.2, 1.0, 0),
      })
    );
    register(
      addArchBox(villa, 3.6, 2.6, 0.3, 3.2, 5.18, -2.1, matIvoryWall, wireMat, 0.46, 0.62, {
        fromOffset: new THREE.Vector3(1.2, 1.5, 0),
      })
    );

    // Glazing curtain walls
    register(
      addArchBox(villa, 5.0, 2.86, 0.08, 1.65, 2.05, 2.7, matGlass, wireMat, 0.48, 0.64, {
        castShadow: false,
        fromOffset: new THREE.Vector3(0, 0, 1.5),
      })
    );
    register(
      addArchBox(villa, 3.3, 2.86, 0.08, -2.7, 2.05, 2.7, matGlass, wireMat, 0.5, 0.66, {
        castShadow: false,
        fromOffset: new THREE.Vector3(0, 0, 1.5),
      })
    );
    register(
      addArchBox(villa, 5.9, 2.55, 0.08, -1.55, 5.16, 2.9, matGlass, wireMat, 0.54, 0.7, {
        castShadow: false,
        fromOffset: new THREE.Vector3(0, 0, 1.6),
      })
    );

    // Vertical dark steel mullions
    [-3.6, -2.2, -0.8, 0.6, 2.0, 3.4].forEach((mx, i) => {
      register(
        addArchBox(villa, 0.07, 2.9, 0.12, mx, 2.07, 2.74, matSteel, wireMat, 0.56 + i * 0.01, 0.7, {
          fromOffset: new THREE.Vector3(0, 0.8, 0.6),
        })
      );
    });

    // Warm cedar architectural louver screen (exterior accent)
    for (let i = 0; i < 8; i++) {
      register(
        addArchBox(
          villa,
          0.1,
          2.6,
          0.32,
          2.0 + i * 0.34,
          5.18,
          1.4,
          matCedar,
          wireMat,
          0.6 + i * 0.015,
          0.76 + i * 0.01,
          { fromOffset: new THREE.Vector3(0.8, 1.2, 0.5) }
        )
      );
    }

    // Gold cantilevered balcony rail
    register(
      addArchBox(villa, 6.2, 0.1, 0.08, 1.9, 4.48, 3.92, matGold, wireMat, 0.66, 0.82, {
        fromOffset: new THREE.Vector3(0, 0.8, 1.0),
      })
    );

    // --- PHASE 3: ROOF, INTERIOR GLOW & VILLA REVEAL (0.68 - 1.00) ---
    // Cantilevered floating roof slab
    register(
      addArchBox(villa, 12.2, 0.36, 8.2, -0.1, 6.66, 0.25, matConcreteDark, wireMat, 0.68, 0.86, {
        fromOffset: new THREE.Vector3(0, 2.8, 0),
      })
    );
    // Roof gold fascia trim
    register(
      addArchBox(villa, 12.28, 0.09, 8.28, -0.1, 6.49, 0.25, matGold, wireMat, 0.76, 0.92, {
        fromOffset: new THREE.Vector3(0, 2.2, 0),
      })
    );

    // Exterior architectural entry steps
    [0, 1, 2].forEach((step) => {
      register(
        addArchBox(
          villa,
          2.2,
          0.14,
          0.55,
          -2.4,
          0.07 + step * 0.14,
          4.15 - step * 0.45,
          matConcrete,
          wireMat,
          0.74 + step * 0.03,
          0.88 + step * 0.02,
          { fromOffset: new THREE.Vector3(0, -0.3, 0.7) }
        )
      );
    });

    // Subtle glowing warm interior planes
    const glowGround = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2.3), matGlowPanel);
    glowGround.position.set(0.2, 2.0, -2.55);
    villa.add(glowGround);

    const glowUpper = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.1), matGlowPanel);
    glowUpper.position.set(-1.5, 5.1, -2.25);
    villa.add(glowUpper);

    // Mouse parallax
    const pointer = { x: 0, y: 0 };
    const handlePointerMove = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    // Resize handler
    const updateLayout = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      // Push villa slightly right on desktop so left hero headline reads cleanly
      villa.position.x = w >= 1024 ? 2.1 : 0;
    };
    updateLayout();
    const ro = new ResizeObserver(updateLayout);
    ro.observe(container);

    // Animation loop
    let currentP = targetProgressRef.current;
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smoothly interpolate toward scroll progress
      currentP += (targetProgressRef.current - currentP) * 0.085;

      // Update each architectural element based on scroll progress
      // At p=0, keep foundation & wireframe ghost visible so frame 0 looks iconic!
      const buildP = Math.max(0.18, currentP);

      for (const g of animatedParts) {
        const { basePos, phaseStart, phaseEnd, fromOffset, scaleAxis, wire } = g.userData;
        const rawT = phaseProgress(buildP, phaseStart, phaseEnd);
        const t = easeOutCubic(rawT);

        g.visible = rawT > 0.001;
        g.position.set(
          basePos.x + fromOffset.x * (1 - t),
          basePos.y + fromOffset.y * (1 - t),
          basePos.z + fromOffset.z * (1 - t)
        );

        if (scaleAxis === 'y') {
          g.scale.set(1, Math.max(0.01, t), 1);
        } else {
          g.scale.setScalar(0.92 + 0.08 * t);
        }

        // Crisp golden edges fade down once the building finishes
        wire.visible = rawT > 0.01;
      }

      // Wireframe opacity peaks during construction, settles subtly on completion
      wireMat.opacity = currentP > 0.85 ? 0.14 : 0.42;

      // Interior warm architectural lighting blooms in Phase 3
      const glowT = phaseProgress(currentP, 0.58, 0.96);
      matGlowPanel.opacity = glowT * 0.58;
      warmInteriorLight.intensity = glowT * 18;
      upperInteriorLight.intensity = glowT * 14;

      // Slow cinematic camera orbit tied to scroll progress + subtle pointer parallax
      const baseAngle = 0.62 + currentP * 1.15 + Math.sin(elapsed * 0.16) * 0.06;
      const radius = 18.8 - currentP * 2.2;
      const camY = 7.4 + Math.sin(currentP * Math.PI) * 1.6 + pointer.y * -0.6;
      const targetX = villa.position.x + Math.cos(baseAngle) * radius + pointer.x * 1.1;
      const targetZ = Math.sin(baseAngle) * radius;

      camera.position.x += (targetX - camera.position.x) * 0.05;
      camera.position.y += (camY - camera.position.y) * 0.05;
      camera.position.z += (targetZ - camera.position.z) * 0.05;
      camera.lookAt(villa.position.x * 0.85, 2.55, 0);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="construction-canvas-wrap"
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
