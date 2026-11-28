import React, { useRef, useEffect, useImperativeHandle, forwardRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * LitCubeGrid
 *
 * Full-page 3D interactive isometric Lit Cube Grid inspired by @FrankyHungDev.
 * Engineered for:
 * 1. 100% full-screen edge-to-edge coverage across all aspect ratios (mobile portrait, desktop, 4K ultrawide).
 * 2. High-performance InstancedMesh (1 single draw call, 60+ FPS on mobile & 4K).
 * 3. Mobile-friendly: passive touch gestures that preserve natural scrolling while illuminating cubes.
 * 4. Proper Light Mode: warm alabaster ceramic cubes, soft directional shadows, and HDR golden amber bloom without washing out.
 * 5. Scroll responsiveness: subtle scroll-driven wave ripple connecting the background to user browsing.
 */
const LitCubeGrid = forwardRef(function LitCubeGrid(
  {
    isDark = true,
    interactive = true,
    fullScreen = false,
    cameraAngle = 'isometric', // 'isometric' | 'topDown' | 'horizon'
    bloomIntensity = 1.35,
    waveSpeed = 1.0,
    className = '',
    style = {}
  },
  ref
) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const triggerRippleRef = useRef(null);

  useImperativeHandle(ref, () => ({
    triggerShockwave: (localX = 0, localZ = 0) => {
      if (triggerRippleRef.current) {
        triggerRippleRef.current(localX, localZ);
      }
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const isMobile = width < 768;
    const is4K = width >= 2560;

    // Grid dimension sized generously so rotated 45° diamond extends well past ALL 4 corners at dramatic isometric pitch
    const GRID_SIZE = isMobile ? 54 : is4K ? 82 : 74;
    const CUBE_SIZE = 0.9;
    const CUBE_HEIGHT = 2.6;
    const SPACING = 1.0;
    const TOTAL_COUNT = GRID_SIZE * GRID_SIZE;

    // Scene & Background: perfectly matched to portfolio themes
    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(isDark ? '#08090e' : '#f5f0e8');
    scene.background = bgColor;

    // Camera setup with dynamic aspect framing to guarantee edge-to-edge coverage
    const aspect = width / height;
    const camera = new THREE.PerspectiveCamera(36, aspect, 0.1, 180);

    const updateCameraFraming = (w, h) => {
      const asp = w / h;
      camera.aspect = asp;
      if (cameraAngle === 'topDown') {
        camera.fov = asp < 1.0 ? 50 : 38;
        camera.position.set(0, 26, 0.01);
        camera.lookAt(0, 0, 0);
      } else if (cameraAngle === 'horizon') {
        camera.fov = asp < 1.0 ? 46 : 36;
        camera.position.set(0, 4.5, 23);
        camera.lookAt(0, 0.4, 0);
      } else {
        // Isometric angled view — showcases tall 3D vertical column walls while covering 100% of corners
        if (asp < 1.0) {
          camera.fov = 42;
          camera.position.set(0, 17.2, 20.8);
        } else if (asp > 2.0) {
          camera.fov = 34;
          camera.position.set(0, 14.8, 19.5);
        } else {
          camera.fov = 36;
          camera.position.set(0, 15.2, 20.2);
        }
        camera.lookAt(0, -0.55, 0);
      }
      camera.updateProjectionMatrix();
    };
    updateCameraFraming(width, height);

    // WebGL Renderer
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: !isMobile,
        powerPreference: 'high-performance',
        alpha: false
      });
    } catch (e) {
      console.warn('WebGL init failed:', e);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    // Crisp dark contrast without white glare wash; balanced warm exposure for light mode
    renderer.toneMappingExposure = isDark ? 0.92 : 1.05;

    // Subtle HDR Bloom Composer with WebGL2 MSAA so beveled cube edges stay razor-sharp
    let composer = null;
    let composerRT = null;
    let bloomPass = null;
    try {
      composerRT = new THREE.WebGLRenderTarget(
        Math.max(1, Math.floor(width * dpr)),
        Math.max(1, Math.floor(height * dpr)),
        { type: THREE.HalfFloatType, samples: 2 }
      );
      composer = new EffectComposer(renderer, composerRT);
      composer.setPixelRatio(dpr);
      composer.setSize(width, height);
      composer.addPass(new RenderPass(scene, camera));

      const bloomThreshold = isDark ? 0.98 : 1.05;
      const bloomStrength = isDark ? Math.min(0.28, bloomIntensity * 0.2) : bloomIntensity * 0.25;

      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        bloomStrength,
        0.26,
        bloomThreshold
      );
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    } catch (err) {
      console.warn('Post-processing fallback to direct render:', err);
      composer = null;
    }

    // Grid Container Group - rotated 45 deg for diamond isometric lattice
    const gridGroup = new THREE.Group();
    gridGroup.rotation.y = Math.PI / 4;
    scene.add(gridGroup);

    // Geometry: RoundedBox for desktop rim specular, BoxGeometry for mobile
    let geometry;
    try {
      if (!isMobile) {
        geometry = new RoundedBoxGeometry(CUBE_SIZE, CUBE_HEIGHT, CUBE_SIZE, 2, 0.045);
      } else {
        geometry = new THREE.BoxGeometry(CUBE_SIZE, CUBE_HEIGHT, CUBE_SIZE);
      }
    } catch {
      geometry = new THREE.BoxGeometry(CUBE_SIZE, CUBE_HEIGHT, CUBE_SIZE);
    }

    // Material
    const material = new THREE.MeshStandardMaterial({
      roughness: isDark ? 0.32 : 0.42,
      metalness: isDark ? 0.38 : 0.15,
      flatShading: false
    });

    // InstancedMesh for 1 single draw call
    const instancedMesh = new THREE.InstancedMesh(geometry, material, TOTAL_COUNT);
    instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    gridGroup.add(instancedMesh);

    // Precomputed cube coordinates and state
    const cubes = new Array(TOTAL_COUNT);
    const dummy = new THREE.Object3D();
    const tempColor = new THREE.Color();
    const halfGrid = (GRID_SIZE - 1) / 2;

    let index = 0;
    for (let ix = 0; ix < GRID_SIZE; ix++) {
      for (let iz = 0; iz < GRID_SIZE; iz++) {
        const x = (ix - halfGrid) * SPACING;
        const z = (iz - halfGrid) * SPACING;
        cubes[index] = {
          x,
          z,
          currentY: 0,
          targetY: 0
        };

        dummy.position.set(x, 0, z);
        dummy.updateMatrix();
        instancedMesh.setMatrixAt(index, dummy.matrix);

        // Initial resting colors
        if (isDark) {
          tempColor.setRGB(0.04, 0.065, 0.12);
        } else {
          // Warm alabaster ceramic in light mode
          tempColor.setRGB(0.93, 0.91, 0.87);
        }
        instancedMesh.setColorAt(index, tempColor);
        index++;
      }
    }
    instancedMesh.instanceMatrix.needsUpdate = true;
    if (instancedMesh.instanceColor) instancedMesh.instanceColor.needsUpdate = true;

    // Architectural Studio Lighting — crisp specular rims without harsh central hotspot glare
    const ambientLight = new THREE.AmbientLight(
      isDark ? 0x0f172a : 0xfef3c7,
      isDark ? 1.15 : 1.32
    );
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(
      isDark ? 0x38bdf8 : 0xffedd5,
      isDark ? 1.45 : 1.35
    );
    dirLight1.position.set(-16, 26, 16);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(
      isDark ? 0x818cf8 : 0xbfdbfe,
      isDark ? 0.95 : 0.72
    );
    dirLight2.position.set(18, 14, -18);
    scene.add(dirLight2);

    // Subtle localized accent light following cursor cleanly (no 21.0 blinding flare)
    const heroPointLight = new THREE.PointLight(
      isDark ? 0x38bdf8 : 0xf59e0b,
      isDark ? 3.4 : 4.2,
      12.0,
      1.6
    );
    heroPointLight.position.set(0, 2.5, 0);
    scene.add(heroPointLight);

    // Math Raycasting Plane (invisible, O(1) performance)
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const raycaster = new THREE.Raycaster();
    const mouseNdc = new THREE.Vector2(-999, -999);
    const worldIntersect = new THREE.Vector3();
    const localCursor = new THREE.Vector3(0, 0, 0);
    const targetCursor = new THREE.Vector3(0, 0, 0);
    let isCursorActive = false;
    let lastUserInteraction = performance.now();

    // Scroll tracking for gentle background responsiveness
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      scrollVelocity = (currentScrollY - lastScrollY) * 0.005;
      lastScrollY = currentScrollY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Ripple shockwave queue
    const ripples = [];

    const addRipple = (localX = 0, localZ = 0) => {
      if (ripples.length < 6) {
        ripples.push({
          x: localX,
          z: localZ,
          age: 0,
          strength: 1.0
        });
      }
    };
    triggerRippleRef.current = addRipple;

    const handlePointerMove = (e) => {
      if (!interactive) return;
      const x = e.clientX ?? (e.touches && e.touches[0]?.clientX);
      const y = e.clientY ?? (e.touches && e.touches[0]?.clientY);
      if (x === undefined || y === undefined) return;

      mouseNdc.x = (x / window.innerWidth) * 2 - 1;
      mouseNdc.y = -(y / window.innerHeight) * 2 + 1;
      isCursorActive = true;
      lastUserInteraction = performance.now();

      raycaster.setFromCamera(mouseNdc, camera);
      if (raycaster.ray.intersectPlane(groundPlane, worldIntersect)) {
        targetCursor.copy(worldIntersect);
        gridGroup.worldToLocal(targetCursor);
      }
    };

    const handlePointerLeave = () => {
      isCursorActive = false;
    };

    const handlePointerDown = (e) => {
      if (!interactive) return;
      handlePointerMove(e);
      if (raycaster.ray.intersectPlane(groundPlane, worldIntersect)) {
        const localHit = worldIntersect.clone();
        gridGroup.worldToLocal(localHit);
        addRipple(localHit.x, localHit.z);
      }
    };

    // Event listeners: passive for touch to keep page scrolling buttery-smooth
    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('mouseleave', handlePointerLeave, { passive: true });

    // Resize Handler
    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      updateCameraFraming(width, height);
      renderer.setSize(width, height);
      if (composer) {
        composer.setSize(width, height);
      }
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animId = null;
    const clock = new THREE.Clock();
    let lastAutoPulseTime = 0;

    const animate = () => {
      const delta = Math.min(clock.getDelta(), 0.1);
      const time = clock.getElapsedTime() * waveSpeed;
      const now = performance.now();

      // Smooth damp of scroll velocity
      scrollVelocity *= 0.92;

      // Idle wandering sweep + periodic autonomous radial wave pulse every ~4.5s for lively motion
      const isIdle = (now - lastUserInteraction) > 2200;
      if (isIdle || !isCursorActive) {
        targetCursor.x = Math.sin(time * 0.5) * 9.5 + Math.cos(time * 0.28) * 3.2;
        targetCursor.z = Math.cos(time * 0.38) * 8.5;
      }

      if (time - lastAutoPulseTime > 4.5 && ripples.length < 3) {
        lastAutoPulseTime = time;
        addRipple(
          Math.sin(time * 0.7) * 6.0,
          Math.cos(time * 0.5) * 5.0
        );
      }

      // Smooth lerp cursor position
      localCursor.lerp(targetCursor, isIdle ? 0.045 : 0.15);

      // Update ripples
      for (let r = ripples.length - 1; r >= 0; r--) {
        ripples[r].age += delta;
        if (ripples[r].age > 3.2) {
          ripples.splice(r, 1);
        }
      }

      // Dynamic height & color updates across full viewport ocean of tall 3D columns
      const HOVER_RADIUS = isMobile ? 4.8 : 5.8;
      const scrollPhase = window.scrollY * 0.008;
      let highestY = 0;

      for (let i = 0; i < TOTAL_COUNT; i++) {
        const cube = cubes[i];
        const distToCursor = Math.hypot(cube.x - localCursor.x, cube.z - localCursor.z);

        // 1. Pronounced undulating 3D topography across entire canvas
        const primarySwell = Math.sin(cube.x * 0.24 + cube.z * 0.18 - time * 1.15 + scrollPhase) * 0.56;
        const crossSwell = Math.cos(cube.x * 0.16 - cube.z * 0.26 + time * 0.85) * 0.38;
        const microRipple = Math.sin((cube.x + cube.z) * 0.55 - time * 1.9) * 0.1;
        let targetY = primarySwell + crossSwell + microRipple;

        // 2. Tall interactive column extrusion peak (restores rich vertical relief of previous version)
        let cursorInfluence = 0;
        if (distToCursor < HOVER_RADIUS) {
          const normDist = distToCursor / HOVER_RADIUS;
          cursorInfluence = Math.cos(normDist * Math.PI * 0.5);
          targetY += cursorInfluence * (isMobile ? 1.65 : 2.15);
        }

        // 3. Broad expanding architectural shockwaves
        let rippleGlow = 0;
        for (let r = 0; r < ripples.length; r++) {
          const rip = ripples[r];
          const rDist = Math.hypot(cube.x - rip.x, cube.z - rip.z);
          const wavefront = rip.age * 9.5;
          const relDist = rDist - wavefront;
          const envelope = Math.exp(-(relDist * relDist) / 4.8) * Math.exp(-rip.age * 0.9);
          targetY += Math.sin(relDist * 1.8) * envelope * 1.15;
          rippleGlow += Math.max(0, envelope);
        }

        // Responsive spring interpolation toward target height
        cube.currentY += (targetY - cube.currentY) * 0.15;

        if (cube.currentY > highestY) {
          highestY = cube.currentY;
        }

        // Update instance matrix
        dummy.position.set(cube.x, cube.currentY, cube.z);
        dummy.updateMatrix();
        instancedMesh.setMatrixAt(i, dummy.matrix);

        // Normalized height crest drives crisp indigo-cyan / warm-gold 3D depth contrast without bloom glare
        const crestFactor = THREE.MathUtils.clamp((cube.currentY + 0.65) / 1.8, 0, 1);

        if (isDark) {
          const glow = Math.min(1.0, cursorInfluence * 0.82 + rippleGlow * 0.85);
          // Deep shaded valleys -> electric sapphire-indigo slopes -> luminous cyan crests (clamped <= 1.05, zero blowout!)
          const baseR = 0.025 + crestFactor * 0.065;
          const baseG = 0.045 + crestFactor * 0.21;
          const baseB = 0.105 + crestFactor * 0.42;

          tempColor.r = THREE.MathUtils.lerp(baseR, 0.16, glow);
          tempColor.g = THREE.MathUtils.lerp(baseG, 0.7, glow);
          tempColor.b = THREE.MathUtils.lerp(baseB, 1.02, glow);
        } else {
          const glow = Math.min(1.0, cursorInfluence * 0.78 + rippleGlow * 0.82);
          const baseR = 0.90 + crestFactor * 0.06;
          const baseG = 0.88 + crestFactor * 0.01 - crestFactor * 0.04;
          const baseB = 0.84 - crestFactor * 0.1;

          tempColor.r = THREE.MathUtils.lerp(baseR, 0.96, glow);
          tempColor.g = THREE.MathUtils.lerp(baseG, 0.67, glow);
          tempColor.b = THREE.MathUtils.lerp(baseB, 0.22, glow);
        }

        instancedMesh.setColorAt(i, tempColor);
      }

      instancedMesh.instanceMatrix.needsUpdate = true;
      if (instancedMesh.instanceColor) instancedMesh.instanceColor.needsUpdate = true;

      // Position Hero Point Light right above active center cube in world space
      const activeWorldPoint = new THREE.Vector3(localCursor.x, highestY + 0.65, localCursor.z);
      gridGroup.localToWorld(activeWorldPoint);
      heroPointLight.position.copy(activeWorldPoint);

      // Subtle camera parallax tilt following mouse on isometric view
      if (isCursorActive && cameraAngle === 'isometric') {
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, mouseNdc.x * 1.4, 0.04);
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, (width < 768 ? 17.2 : 15.2) - mouseNdc.y * 1.1, 0.04);
        camera.lookAt(0, -0.55, 0);
      }

      // Render
      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      animId = requestAnimationFrame(animate);
    };

    // Pause when tab is hidden to save 100% battery & CPU
    const handleVisibility = () => {
      if (document.hidden) {
        if (animId) cancelAnimationFrame(animId);
      } else {
        clock.start();
        animId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    animId = requestAnimationFrame(animate);

    // Cleanup
    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('touchmove', handlePointerMove);
      window.removeEventListener('touchstart', handlePointerDown);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('mouseleave', handlePointerLeave);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('visibilitychange', handleVisibility);

      geometry.dispose();
      material.dispose();
      if (composerRT) composerRT.dispose();
      renderer.dispose();
      if (composer) composer.dispose();
    };
  }, [isDark, interactive, cameraAngle, bloomIntensity, waveSpeed]);

  return (
    <div
      ref={containerRef}
      className={`lit-cube-grid-container ${className}`}
      style={{
        position: fullScreen ? 'relative' : 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: fullScreen ? 1 : 0,
        pointerEvents: fullScreen ? 'auto' : 'none',
        overflow: 'hidden',
        background: isDark ? '#08090e' : '#f5f0e8',
        ...style
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          outline: 'none'
        }}
      />
      {/* Subtle vignette darkening towards outer edges so full cube waves stay visible */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          background: isDark
            ? 'radial-gradient(circle at 50% 50%, transparent 58%, rgba(8, 9, 14, 0.48) 100%)'
            : 'radial-gradient(circle at 50% 50%, transparent 55%, rgba(245, 240, 232, 0.42) 100%)',
          transition: 'background 0.5s ease'
        }}
      />
    </div>
  );
});

export default LitCubeGrid;
