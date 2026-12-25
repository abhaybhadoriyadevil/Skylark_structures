import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import vertexShader from '../../shaders/liquidVertex.glsl?raw';
import fragmentShader from '../../shaders/liquidFragment.glsl?raw';
import { LIQUID_CONFIG, SERVICES_LIST } from '../../data/services.js';

/**
 * Single shared WebGL liquid distortion image preview.
 * Renders all service hovers on one fixed transparent canvas with one 48x32 ShaderMaterial plane.
 */
const LiquidImagePreview = forwardRef(function LiquidImagePreview(
  { webglEnabled, isTablet, sectionRef },
  ref
) {
  const canvasRef = useRef(null);
  const fallbackWrapRef = useRef(null);
  const fallbackImgRef = useRef(null);
  const apiRef = useRef({
    activate: () => {},
    deactivate: () => {},
    updatePointer: () => {},
    updateScrollDelta: () => {},
  });

  useImperativeHandle(ref, () => ({
    activate: (svc, clientX, clientY) => apiRef.current.activate(svc, clientX, clientY),
    deactivate: (immediate = false) => apiRef.current.deactivate(immediate),
    updatePointer: (x, y) => apiRef.current.updatePointer(x, y),
    updateScrollDelta: (dy) => apiRef.current.updateScrollDelta(dy),
  }));

  // -------------------------------------------------------
  // WEBGL IMPLEMENTATION (Three.js + Custom GLSL Shaders)
  // -------------------------------------------------------
  useEffect(() => {
    if (!webglEnabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    canvas.style.visibility = 'hidden';
    canvas.style.opacity = '0';

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 2;

    const computePlaneDims = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scaleFactor = vw < 1200 ? LIQUID_CONFIG.tabletScale : 1;
      let w = Math.min(
        LIQUID_CONFIG.maxWidth,
        Math.max(LIQUID_CONFIG.minWidth, vw * LIQUID_CONFIG.vwRatio)
      ) * scaleFactor;
      let h = w / LIQUID_CONFIG.aspectRatio;
      const maxH = vh * LIQUID_CONFIG.maxHeightVh;
      if (h > maxH) {
        h = maxH;
        w = h * LIQUID_CONFIG.aspectRatio;
      }
      return { w, h, vw, vh };
    };

    let dims = computePlaneDims();
    const updateCameraAndRenderer = () => {
      dims = computePlaneDims();
      const dpr = Math.min(window.devicePixelRatio || 1, LIQUID_CONFIG.maxDpr);
      renderer.setPixelRatio(dpr);
      renderer.setSize(dims.vw, dims.vh, false);
      camera.left = -dims.vw / 2;
      camera.right = dims.vw / 2;
      camera.top = dims.vh / 2;
      camera.bottom = -dims.vh / 2;
      camera.updateProjectionMatrix();
      material.uniforms.uResolution.value.set(dims.vw, dims.vh);
      material.uniforms.uPlaneSize.value.set(dims.w, dims.h);
      mesh.scale.set(dims.w, dims.h, 1);
    };

    // Fallback 1x1 dark transparent pixel texture until real service texture loads
    const emptyTex = new THREE.DataTexture(new Uint8Array([23, 25, 27, 255]), 1, 1);
    emptyTex.colorSpace = THREE.SRGBColorSpace;
    emptyTex.needsUpdate = true;

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: {
        uTexture: { value: emptyTex },
        uNextTexture: { value: emptyTex },
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uVelocity: { value: new THREE.Vector2(0, 0) },
        uProgress: { value: 0 },
        uTransition: { value: 1 },
        uOpacity: { value: 0 },
        uStrength: { value: 0 },
        uResolution: { value: new THREE.Vector2(dims.vw, dims.vh) },
        uImageSize: { value: new THREE.Vector2(16, 9) },
        uNextImageSize: { value: new THREE.Vector2(16, 9) },
        uPlaneSize: { value: new THREE.Vector2(dims.w, dims.h) },
        uRippleOrigin: { value: new THREE.Vector2(0.5, 0.5) },
        uRippleAge: { value: 5.0 },
      },
    });

    const geometry = new THREE.PlaneGeometry(
      1,
      1,
      LIQUID_CONFIG.planeSegmentsX,
      LIQUID_CONFIG.planeSegmentsY
    );
    const mesh = new THREE.Mesh(geometry, material);
    mesh.scale.set(dims.w, dims.h, 1);
    scene.add(mesh);

    updateCameraAndRenderer();

    // Texture cache & eager preload
    const loader = new THREE.TextureLoader();
    const texCache = new Map();
    const loadPromises = new Map();

    const getTexture = (url) => {
      if (texCache.has(url)) return Promise.resolve(texCache.get(url));
      if (loadPromises.has(url)) return loadPromises.get(url);
      const p = new Promise((resolve) => {
        loader.load(
          url,
          (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            tex.minFilter = THREE.LinearFilter;
            tex.magFilter = THREE.LinearFilter;
            tex.wrapS = THREE.ClampToEdgeWrapping;
            tex.wrapT = THREE.ClampToEdgeWrapping;
            tex.needsUpdate = true;
            texCache.set(url, tex);
            loadPromises.delete(url);
            resolve(tex);
          },
          undefined,
          () => {
            loadPromises.delete(url);
            resolve(null);
          }
        );
      });
      loadPromises.set(url, p);
      return p;
    };

    // Preload all service images so first hover is instantaneous
    SERVICES_LIST.forEach((svc) => getTexture(svc.image));

    // Animation state (all refs — zero React re-renders!)
    let activeId = null;
    let isVisible = false;
    let inViewport = true;
    let tabVisible = !document.hidden;
    let rafId = null;
    let lastTime = performance.now();
    let elapsedTime = 0;

    // Pointer & inertial follow state
    let pointerX = dims.vw * 0.5;
    let pointerY = dims.vh * 0.5;
    let lastPointerX = pointerX;
    let lastPointerY = pointerY;
    let currentX = pointerX;
    let currentY = pointerY;
    let targetVelX = 0;
    let targetVelY = 0;
    let smoothVelX = 0;
    let smoothVelY = 0;
    let currentRotZ = 0;
    let currentScale = 0.92;
    let flipAbove = false;

    // GSAP tweens
    const anim = {
      opacity: 0,
      scale: 0.92,
      transition: 1,
      surgeStrength: 0,
      rippleAge: 5,
    };
    let opacityTween = null;
    let transTween = null;
    let surgeTween = null;
    let exitTimer = null;

    const getTexSize = (tex) => {
      if (tex && tex.image && tex.image.width && tex.image.height) {
        return { w: tex.image.width, h: tex.image.height };
      }
      return { w: 16, h: 9 };
    };

    const computeTargetPosition = (px, py) => {
      const pad = LIQUID_CONFIG.viewportPadding;
      const halfW = dims.w * 0.5;
      const halfH = dims.h * 0.5;

      // On desktop, keep the floating image in the open side lanes so the centered
      // service titles are NEVER covered or hidden by the preview image.
      let tx;
      if (dims.vw >= 1024) {
        const rightLaneX = Math.min(dims.vw - halfW - pad, dims.vw * 0.8);
        const leftLaneX = Math.max(halfW + pad, dims.vw * 0.2);
        // Float gently in the opposite open lane relative to the cursor so middle text stays clear
        const laneTarget = px >= dims.vw * 0.55 ? leftLaneX : rightLaneX;
        const subtleTrack = (px - dims.vw * 0.5) * 0.08;
        tx = Math.max(halfW + pad, Math.min(dims.vw - halfW - pad, laneTarget + subtleTrack));
      } else {
        tx = px + LIQUID_CONFIG.cursorOffsetX + halfW;
        if (tx + halfW > dims.vw - pad) {
          tx = px - LIQUID_CONFIG.cursorOffsetX - halfW;
        }
        tx = Math.max(halfW + pad, Math.min(dims.vw - halfW - pad, tx));
      }

      // Smooth vertical tracking centered slightly beside the pointer (clamped to viewport)
      let ty = py;
      ty = Math.max(halfH + pad, Math.min(dims.vh - halfH - pad, ty));
      return { tx, ty };
    };

    const ensureRunning = () => {
      if (rafId !== null || !inViewport || !tabVisible) return;
      lastTime = performance.now();
      rafId = requestAnimationFrame(render);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const triggerRipple = (px, py) => {
      const u = (px - (currentX - dims.w * 0.5)) / Math.max(dims.w, 1);
      const v = 1 - (py - (currentY - dims.h * 0.5)) / Math.max(dims.h, 1);
      material.uniforms.uRippleOrigin.value.set(
        Math.max(0, Math.min(1, u)),
        Math.max(0, Math.min(1, v))
      );
      anim.rippleAge = 0;
    };

    const render = (now) => {
      rafId = null;
      if (!inViewport || !tabVisible) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsedTime += dt;

      // Frame-rate-independent smoothing factors
      const dtFactor = dt * 60;
      const posLerp = 1 - Math.pow(1 - LIQUID_CONFIG.positionSmoothing, dtFactor);
      const velLerp = 1 - Math.pow(1 - LIQUID_CONFIG.velocitySmoothing, dtFactor);
      const velDecay = Math.pow(LIQUID_CONFIG.velocityDecay, dtFactor);

      const { tx, ty } = computeTargetPosition(pointerX, pointerY);
      currentX += (tx - currentX) * posLerp;
      currentY += (ty - currentY) * posLerp;

      // Smooth velocity + natural decay to 0 when resting
      smoothVelX += (targetVelX - smoothVelX) * velLerp;
      smoothVelY += (targetVelY - smoothVelY) * velLerp;
      targetVelX *= velDecay;
      targetVelY *= velDecay;

      const velMag = Math.hypot(smoothVelX, smoothVelY);
      const tabletMul = isTablet ? 0.65 : 1;
      const dynamicStrength = Math.min(
        LIQUID_CONFIG.maxStrength,
        (velMag * 0.068 + anim.surgeStrength) * tabletMul
      );

      // Subtle tilt & movement scale
      const targetRot = Math.max(
        -LIQUID_CONFIG.maxRotationDeg,
        Math.min(LIQUID_CONFIG.maxRotationDeg, smoothVelX * 2.2)
      );
      currentRotZ += (targetRot - currentRotZ) * 0.1;

      const moveScaleBoost = Math.min(
        LIQUID_CONFIG.maxMovementScale - 1,
        velMag * 0.028
      );
      currentScale += (anim.scale + moveScaleBoost - currentScale) * 0.14;

      // Position mesh in orthographic screen coordinates
      mesh.position.set(currentX - dims.vw * 0.5, dims.vh * 0.5 - currentY, 0);
      mesh.rotation.z = THREE.MathUtils.degToRad(-currentRotZ);
      mesh.scale.set(dims.w * currentScale, dims.h * currentScale, 1);

      // Age ripple
      anim.rippleAge = Math.min(6, anim.rippleAge + dt);

      // Update uniforms
      material.uniforms.uTime.value = elapsedTime;
      material.uniforms.uVelocity.value.set(smoothVelX, -smoothVelY);
      material.uniforms.uOpacity.value = anim.opacity;
      material.uniforms.uTransition.value = anim.transition;
      material.uniforms.uStrength.value = dynamicStrength;
      material.uniforms.uRippleAge.value = anim.rippleAge;

      renderer.render(scene, camera);

      // Stop loop completely when fully hidden and idle
      if (!isVisible && anim.opacity <= 0.002 && velMag < 0.005) {
        renderer.clear();
        canvas.style.visibility = 'hidden';
        canvas.style.opacity = '0';
        return;
      }
      rafId = requestAnimationFrame(render);
    };

    const activate = (svc, clientX, clientY) => {
      if (exitTimer) {
        clearTimeout(exitTimer);
        exitTimer = null;
      }
      const nextId = svc.num;
      if (typeof clientX === 'number' && typeof clientY === 'number') {
        pointerX = clientX;
        pointerY = clientY;
        lastPointerX = clientX;
        lastPointerY = clientY;
        if (!isVisible) {
          const { tx, ty } = computeTargetPosition(clientX, clientY);
          currentX = tx;
          currentY = ty;
        }
      }

      const wasVisible = isVisible;
      isVisible = true;
      activeId = nextId;
      canvas.style.visibility = 'visible';
      canvas.style.opacity = '1';
      ensureRunning();

      getTexture(svc.image).then((tex) => {
        // Guard against stale async callbacks during rapid hover switching
        if (!tex || activeId !== nextId) return;
        const size = getTexSize(tex);

        if (!wasVisible) {
          // Liquid entrance reveal
          material.uniforms.uTexture.value = tex;
          material.uniforms.uNextTexture.value = tex;
          material.uniforms.uImageSize.value.set(size.w, size.h);
          material.uniforms.uNextImageSize.value.set(size.w, size.h);
          anim.transition = 1;

          triggerRipple(pointerX, pointerY);
          opacityTween?.kill();
          surgeTween?.kill();
          anim.surgeStrength = LIQUID_CONFIG.entranceStrength;

          opacityTween = gsap.to(anim, {
            opacity: 1,
            scale: 1,
            duration: LIQUID_CONFIG.entranceDuration,
            ease: 'power3.out',
          });
          surgeTween = gsap.to(anim, {
            surgeStrength: 0,
            duration: LIQUID_CONFIG.entranceDuration * 1.15,
            ease: 'power2.out',
          });
        } else {
          // Continuous liquid morph between services on the same plane
          const prevTex = material.uniforms.uNextTexture.value || tex;
          const prevSize = material.uniforms.uNextImageSize.value.clone();
          material.uniforms.uTexture.value = prevTex;
          material.uniforms.uImageSize.value.copy(prevSize);
          material.uniforms.uNextTexture.value = tex;
          material.uniforms.uNextImageSize.value.set(size.w, size.h);

          triggerRipple(pointerX, pointerY);
          transTween?.kill();
          opacityTween?.kill();
          surgeTween?.kill();

          anim.transition = 0;
          anim.surgeStrength = LIQUID_CONFIG.transitionStrength;

          // Ensure opacity recovers if re-entered mid-exit
          opacityTween = gsap.to(anim, {
            opacity: 1,
            scale: 1,
            duration: 0.35,
            ease: 'power3.out',
          });
          transTween = gsap.to(anim, {
            transition: 1,
            duration: LIQUID_CONFIG.transitionDuration,
            ease: 'power2.inOut',
          });
          surgeTween = gsap.to(anim, {
            surgeStrength: 0,
            duration: LIQUID_CONFIG.transitionDuration * 1.1,
            ease: 'power3.out',
          });
        }
      });
    };

    const deactivate = (immediate = false) => {
      if (exitTimer) {
        clearTimeout(exitTimer);
        exitTimer = null;
      }
      const runExit = () => {
        isVisible = false;
        activeId = null;
        opacityTween?.kill();
        surgeTween?.kill();
        ensureRunning();

        if (immediate) {
          opacityTween = gsap.to(anim, {
            opacity: 0,
            scale: 0.92,
            duration: 0.22,
            ease: 'power2.out',
          });
          return;
        }

        surgeTween = gsap.to(anim, {
          surgeStrength: LIQUID_CONFIG.exitStrength,
          duration: 0.16,
          ease: 'power2.out',
          onComplete: () => {
            gsap.to(anim, { surgeStrength: 0, duration: 0.3, ease: 'power2.out' });
          },
        });
        opacityTween = gsap.to(anim, {
          opacity: 0,
          scale: 0.92,
          duration: LIQUID_CONFIG.exitDuration,
          ease: 'power3.inOut',
        });
      };

      if (immediate) runExit();
      else exitTimer = setTimeout(runExit, LIQUID_CONFIG.exitGraceMs);
    };

    const updatePointer = (x, y) => {
      const dx = x - lastPointerX;
      const dy = y - lastPointerY;
      lastPointerX = x;
      lastPointerY = y;
      pointerX = x;
      pointerY = y;

      targetVelX = Math.max(-1.35, Math.min(1.35, dx * LIQUID_CONFIG.velocityFactor * 16));
      targetVelY = Math.max(-1.35, Math.min(1.35, dy * LIQUID_CONFIG.velocityFactor * 16));

      if (Math.hypot(dx, dy) > 4 && anim.rippleAge > 0.14) {
        triggerRipple(x, y);
      }
      if (isVisible) ensureRunning();
    };

    const updateScrollDelta = (dy) => {
      if (!isVisible) return;
      targetVelY = Math.max(-1.1, Math.min(1.1, targetVelY + dy * 0.015));
      ensureRunning();
    };

    apiRef.current = { activate, deactivate, updatePointer, updateScrollDelta };

    // Resize, viewport visibility, and tab visibility guards
    const onResize = () => {
      updateCameraAndRenderer();
      if (isVisible) ensureRunning();
    };
    window.addEventListener('resize', onResize, { passive: true });

    const onVisibility = () => {
      tabVisible = !document.hidden;
      if (!tabVisible) stopLoop();
      else if (isVisible) ensureRunning();
    };
    document.addEventListener('visibilitychange', onVisibility);

    let io = null;
    if (sectionRef?.current && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(
        (entries) => {
          inViewport = entries[0]?.isIntersecting ?? true;
          if (!inViewport) {
            // Immediately clear canvas so preview can NEVER stay stuck on screen outside #services
            if (exitTimer) {
              clearTimeout(exitTimer);
              exitTimer = null;
            }
            isVisible = false;
            activeId = null;
            opacityTween?.kill();
            transTween?.kill();
            surgeTween?.kill();
            anim.opacity = 0;
            anim.scale = 0.92;
            anim.surgeStrength = 0;
            renderer.clear();
            canvas.style.visibility = 'hidden';
            canvas.style.opacity = '0';
            stopLoop();
          } else if (isVisible) {
            ensureRunning();
          }
        },
        { threshold: 0 }
      );
      io.observe(sectionRef.current);
    }

    return () => {
      stopLoop();
      if (exitTimer) clearTimeout(exitTimer);
      opacityTween?.kill();
      transTween?.kill();
      surgeTween?.kill();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      io?.disconnect();
      texCache.forEach((tex) => tex.dispose());
      texCache.clear();
      emptyTex.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    };
  }, [webglEnabled, isTablet, sectionRef]);

  // -------------------------------------------------------
  // LIGHTWEIGHT CSS FALLBACK (when WebGL is unavailable)
  // -------------------------------------------------------
  useEffect(() => {
    if (webglEnabled) return;
    const wrap = fallbackWrapRef.current;
    const img = fallbackImgRef.current;
    if (!wrap || !img) return;

    apiRef.current = {
      activate: (svc, x, y) => {
        img.src = svc.image;
        wrap.style.opacity = '1';
        wrap.style.transform = `translate3d(${x + 24}px, ${y + 24}px, 0) scale(1)`;
      },
      deactivate: () => {
        wrap.style.opacity = '0';
        wrap.style.transform = `${wrap.style.transform.split('scale')[0]} scale(0.94)`;
      },
      updatePointer: (x, y) => {
        wrap.style.transform = `translate3d(${x + 24}px, ${y + 24}px, 0) scale(1)`;
      },
      updateScrollDelta: () => {},
    };
  }, [webglEnabled]);

  if (!webglEnabled) {
    return (
      <div
        ref={fallbackWrapRef}
        aria-hidden="true"
        className="fixed top-0 left-0 z-30 pointer-events-none opacity-0 transition-opacity duration-300"
        style={{
          width: 'clamp(340px, 32vw, 560px)',
          aspectRatio: '16 / 9',
          maxHeight: '40vh',
        }}
      >
        <img
          ref={fallbackImgRef}
          alt=""
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-screen h-screen z-30 pointer-events-none"
      style={{ visibility: 'hidden', opacity: 0 }}
    />
  );
});

export default LiquidImagePreview;
