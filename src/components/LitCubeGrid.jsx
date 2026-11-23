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

    // Grid dimension sized generously so it stretches beyond the viewport frustum in all directions
    // 32 on mobile portrait, 48 on desktop, 54 on 4K ultrawide
    const GRID_SIZE = isMobile ? 32 : is4K ? 54 : 48;
    const CUBE_SIZE = 0.88;
    const CUBE_HEIGHT = 2.4;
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
        // Isometric 45° view
        if (asp < 1.0) {
          // Mobile portrait: adjust FOV & position so vertical height is fully covered
          camera.fov = 44;
          camera.position.set(0, 18, 22);
        } else if (asp > 2.0) {
          // Ultrawide
          camera.fov = 34;
          camera.position.set(0, 15, 19);
        } else {
          // Standard desktop / laptop
          camera.fov = 36;
          camera.position.set(0, 15.5, 19.5);
        }
        camera.lookAt(0, -0.6, 0);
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

    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    // Dark: reduced by ~12% to eliminate glare blowout; Light: boosted by 5% for warm balance
    renderer.toneMappingExposure = isDark ? 1.19 : 1.21;

    // Post-processing Effect Composer with Bloom
    let composer = null;
    let bloomPass = null;
    try {
      composer = new EffectComposer(renderer);
      const renderPass = new RenderPass(scene, camera);
      composer.addPass(renderPass);

      // In Light Mode, threshold MUST be > 1.0 so the light background never blooms!
      const bloomThreshold = isDark ? 0.72 : 1.05;
      const bloomStrength = isDark ? bloomIntensity * 0.88 : bloomIntensity * 0.58;

      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        bloomStrength,
        isDark ? 0.38 : 0.35,
        bloomThreshold
      );
      composer.addPass(bloomPass);

      const outputPass = new OutputPass();
      composer.addPass(outputPass);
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

    // Lighting Setup: Dark lowered by 10-15% (smooth classy blue), Light boosted by 5%
    const ambientLight = new THREE.AmbientLight(
      isDark ? 0x070b16 : 0xfef3c7,
      isDark ? 0.88 : 1.365
    );
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(
      isDark ? 0x38bdf8 : 0xffedd5,
      isDark ? 1.32 : 1.47
    );
    dirLight1.position.set(-14, 24, 14);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(
      isDark ? 0x818cf8 : 0xbfdbfe,
      isDark ? 0.75 : 0.735
    );
    dirLight2.position.set(14, 12, -14);
    scene.add(dirLight2);

    // Hero Point Light that follows the active elevated cube
    const heroPointLight = new THREE.PointLight(
      isDark ? 0x93c5fd : 0xf59e0b,
      isDark ? 21.0 : 18.9,
      9.0,
      1.7
    );
    heroPointLight.position.set(0, 2, 0);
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

    const animate = () => {
      const delta = Math.min(clock.getDelta(), 0.1);
      const time = clock.getElapsedTime() * waveSpeed;
      const now = performance.now();

      // Smooth damp of scroll velocity
      scrollVelocity *= 0.92;

      // Idle figure-eight wandering when user is inactive
      const isIdle = (now - lastUserInteraction) > 2400;
      if (isIdle || !isCursorActive) {
        targetCursor.x = Math.sin(time * 0.75) * 5.2;
        targetCursor.z = Math.cos(time * 0.55) * 5.2;
      }

      // Smooth lerp cursor position
      localCursor.lerp(targetCursor, isIdle ? 0.05 : 0.14);

      // Update ripples
      for (let r = ripples.length - 1; r >= 0; r--) {
        ripples[r].age += delta;
        if (ripples[r].age > 2.4) {
          ripples.splice(r, 1);
        }
      }

      // Dynamic height & color updates
      const HOVER_RADIUS = isMobile ? 3.8 : 4.6;
      let highestY = 0;

      for (let i = 0; i < TOTAL_COUNT; i++) {
        const cube = cubes[i];
        const distToCursor = Math.hypot(cube.x - localCursor.x, cube.z - localCursor.z);

        // 1. Interactive cursor elevation
        let targetY = 0;
        if (distToCursor < HOVER_RADIUS) {
          const normDist = distToCursor / HOVER_RADIUS;
          targetY = Math.cos(normDist * Math.PI * 0.5) * (isMobile ? 1.35 : 1.75);
        }

        // 2. Ambient subtle breathing wave + scroll wave offset
        const ambientWave =
          Math.sin(cube.x * 0.32 + time * 1.5 + scrollVelocity * 2.0) *
          Math.cos(cube.z * 0.32 + time * 1.2) *
          0.22;
        targetY += ambientWave;

        // 3. Ripple shockwaves
        for (let r = 0; r < ripples.length; r++) {
          const rip = ripples[r];
          const rDist = Math.hypot(cube.x - rip.x, cube.z - rip.z);
          const wavefront = rip.age * 8.8;
          const relDist = rDist - wavefront;
          const envelope = Math.exp(-(relDist * relDist) / 3.8) * Math.exp(-rip.age * 1.2);
          targetY += Math.sin(relDist * 2.2) * envelope * 0.9;
        }

        // Spring interpolation toward target height
        cube.currentY += (targetY - cube.currentY) * 0.16;

        if (cube.currentY > highestY) {
          highestY = cube.currentY;
        }

        // Update instance matrix
        dummy.position.set(cube.x, cube.currentY, cube.z);
        dummy.updateMatrix();
        instancedMesh.setMatrixAt(i, dummy.matrix);

        // 4. Color modulation matching Franky Hung's Lit Cube Grid
        if (isDark) {
          if (distToCursor < 0.95) {
            // Active Center Cube: Balanced Luminous Cyan/White (reduced by 12% to eliminate glare blowout)
            tempColor.setRGB(2.28, 2.37, 2.64);
          } else if (distToCursor < HOVER_RADIUS) {
            // Surrounding lit cubes: neon cyan/indigo gradient with balanced falloff (-12% glare)
            const ratio = (distToCursor - 0.95) / (HOVER_RADIUS - 0.95);
            const intensity = Math.pow(1 - ratio, 1.6);
            tempColor.r = THREE.MathUtils.lerp(0.04, 0.22, intensity);
            tempColor.g = THREE.MathUtils.lerp(0.065, 0.57, intensity);
            tempColor.b = THREE.MathUtils.lerp(0.12, 1.28, intensity);
          } else {
            // Resting background cubes: deep obsidian / midnight navy
            const waveGlow = Math.max(0, ambientWave * 0.04);
            tempColor.setRGB(
              0.035 + waveGlow,
              0.055 + waveGlow * 1.2,
              0.10 + waveGlow * 2.0
            );
          }
        } else {
          // Light Mode: Clean Warm Alabaster Ceramic with Golden Amber Solar Crest (+5% illumination balance)
          if (distToCursor < 0.95) {
            // Active Center Cube in Light Mode: Solar Golden-Amber (+5% intensity boost)
            tempColor.setRGB(1.47, 1.10, 0.37);
          } else if (distToCursor < HOVER_RADIUS) {
            const ratio = (distToCursor - 0.95) / (HOVER_RADIUS - 0.95);
            const intensity = Math.pow(1 - ratio, 1.4);
            // Blend from radiant golden amber (0.96, 0.65, 0.15) to warm alabaster ceramic (0.93, 0.91, 0.87)
            tempColor.r = THREE.MathUtils.lerp(0.93, 0.96, intensity);
            tempColor.g = THREE.MathUtils.lerp(0.91, 0.68, intensity);
            tempColor.b = THREE.MathUtils.lerp(0.87, 0.22, intensity);
          } else {
            // Resting cubes: warm alabaster with subtle ambient wave shading
            const waveShade = ambientWave * 0.02;
            tempColor.setRGB(
              0.93 + waveShade,
              0.91 + waveShade,
              0.87 + waveShade
            );
          }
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
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, mouseNdc.x * 1.6, 0.04);
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, (width < 768 ? 18 : 15.5) - mouseNdc.y * 1.2, 0.04);
        camera.lookAt(0, -0.6, 0);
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
      {/* Subtle vignette darkening towards edges */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          background: isDark
            ? 'radial-gradient(circle at 50% 50%, transparent 45%, rgba(8, 9, 14, 0.72) 100%)'
            : 'radial-gradient(circle at 50% 50%, transparent 50%, rgba(245, 240, 232, 0.6) 100%)',
          transition: 'background 0.5s ease'
        }}
      />
    </div>
  );
});

export default LitCubeGrid;
