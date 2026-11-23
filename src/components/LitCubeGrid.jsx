import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

/**
 * LitCubeGrid
 *
 * Ultra-high-performance 3D interactive isometric Lit Cube Grid inspired by @FrankyHungDev.
 * Features:
 * - Single THREE.InstancedMesh with 1 draw call (60+ FPS on 4K displays).
 * - Real-time distance-based elevation spring physics.
 * - Active cube blinding-white bloom emission + surrounding electric cyan/violet radial gradient.
 * - Dynamic PointLight casting physical specular highlights on neighboring beveled cube faces.
 * - UnrealBloomPass post-processing for radiant neon glow aura.
 * - Propagating ripple shockwaves on click/tap/touch.
 * - Multiple camera angles (Isometric 45°, Top-Down Matrix, Horizon Skyline).
 * - Dark & Light mode support.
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
    style = {},
    onTriggerShockwave = null
  },
  ref
) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const triggerRippleRef = useRef(null);

  // Expose triggerShockwave to parent via ref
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

    // Viewport-based grid density
    const width = window.innerWidth;
    const isMobile = width < 768;
    const is4K = width >= 2560;

    // Grid dimensions
    const GRID_SIZE = isMobile ? 22 : is4K ? 38 : 32;
    const CUBE_SIZE = 0.88;
    const CUBE_HEIGHT = 2.4;
    const SPACING = 1.0;
    const TOTAL_COUNT = GRID_SIZE * GRID_SIZE;

    // Scene & Background
    const scene = new THREE.Scene();
    const bgColor = new THREE.Color(isDark ? '#030712' : '#f8fafc');
    scene.background = bgColor;

    // Camera setup based on cameraAngle prop
    const aspect = window.innerWidth / window.innerHeight;
    const camera = new THREE.PerspectiveCamera(38, aspect, 0.1, 160);

    const updateCameraPreset = (angle) => {
      if (angle === 'topDown') {
        camera.position.set(0, 24, 0.01);
        camera.lookAt(0, 0, 0);
      } else if (angle === 'horizon') {
        camera.position.set(0, 5, 24);
        camera.lookAt(0, 0.5, 0);
      } else {
        // Isometric 45° (Classic Franky Hung diagonal view)
        camera.position.set(0, 16.5, 21);
        camera.lookAt(0, -0.6, 0);
      }
    };
    updateCameraPreset(cameraAngle);

    // Renderer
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
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = isDark ? 1.35 : 1.15;

    // Post-processing Effect Composer with Bloom
    let composer = null;
    let bloomPass = null;
    try {
      composer = new EffectComposer(renderer);
      const renderPass = new RenderPass(scene, camera);
      composer.addPass(renderPass);

      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        isDark ? bloomIntensity : bloomIntensity * 0.7,
        0.42,
        isDark ? 0.68 : 0.82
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
      metalness: isDark ? 0.38 : 0.16,
      flatShading: false
    });

    // InstancedMesh for 1 draw call
    const instancedMesh = new THREE.InstancedMesh(geometry, material, TOTAL_COUNT);
    instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    gridGroup.add(instancedMesh);

    // Cube state arrays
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

        // Initial default color
        if (isDark) {
          tempColor.setRGB(0.04, 0.065, 0.12);
        } else {
          tempColor.setRGB(0.88, 0.91, 0.95);
        }
        instancedMesh.setColorAt(index, tempColor);
        index++;
      }
    }
    instancedMesh.instanceMatrix.needsUpdate = true;
    if (instancedMesh.instanceColor) instancedMesh.instanceColor.needsUpdate = true;

    // Lighting
    const ambientLight = new THREE.AmbientLight(
      isDark ? 0x070b16 : 0xf1f5f9,
      isDark ? 0.95 : 1.6
    );
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(
      isDark ? 0x38bdf8 : 0x0284c7,
      isDark ? 1.5 : 1.1
    );
    dirLight1.position.set(-14, 22, 14);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(
      isDark ? 0x818cf8 : 0xf59e0b,
      isDark ? 0.85 : 0.55
    );
    dirLight2.position.set(14, 12, -14);
    scene.add(dirLight2);

    // Hero Point Light that follows active cube / cursor
    const heroPointLight = new THREE.PointLight(
      isDark ? 0x93c5fd : 0x38bdf8,
      isDark ? 24 : 15,
      8.8,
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

    // Click / Tap Ripples shockwave queue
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

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('touchmove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handlePointerDown, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('mouseleave', handlePointerLeave, { passive: true });

    // Window Resize Handler
    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      renderer.setSize(w, h);
      if (composer) {
        composer.setSize(w, h);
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

      // If user is idle for >2.5s, let the cursor gently wander in a smooth figure-eight
      const isIdle = (now - lastUserInteraction) > 2500;
      if (isIdle || !isCursorActive) {
        targetCursor.x = Math.sin(time * 0.8) * 4.8;
        targetCursor.z = Math.cos(time * 0.6) * 4.8;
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

      // Dynamic update of all cube heights & colors
      const HOVER_RADIUS = isMobile ? 3.6 : 4.5;
      let highestY = 0;

      for (let i = 0; i < TOTAL_COUNT; i++) {
        const cube = cubes[i];
        const distToCursor = Math.hypot(cube.x - localCursor.x, cube.z - localCursor.z);

        // 1. Interactive cursor elevation
        let targetY = 0;
        if (distToCursor < HOVER_RADIUS) {
          const normDist = distToCursor / HOVER_RADIUS;
          targetY = Math.cos(normDist * Math.PI * 0.5) * (isMobile ? 1.3 : 1.7);
        }

        // 2. Ambient subtle breathing wave
        const ambientWave =
          Math.sin(cube.x * 0.32 + time * 1.6) *
          Math.cos(cube.z * 0.32 + time * 1.3) *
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
            // Active Center Cube: Blinding White Bloom
            tempColor.setRGB(2.6, 2.7, 3.0);
          } else if (distToCursor < HOVER_RADIUS) {
            // Surrounding lit cubes: neon cyan/indigo gradient with bloom falloff
            const ratio = (distToCursor - 0.95) / (HOVER_RADIUS - 0.95);
            const intensity = Math.pow(1 - ratio, 1.6);
            tempColor.r = THREE.MathUtils.lerp(0.04, 0.25, intensity);
            tempColor.g = THREE.MathUtils.lerp(0.065, 0.65, intensity);
            tempColor.b = THREE.MathUtils.lerp(0.12, 1.45, intensity);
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
          // Light Mode
          if (distToCursor < 0.95) {
            tempColor.setRGB(1.8, 1.9, 2.0); // Bright white bloom
          } else if (distToCursor < HOVER_RADIUS) {
            const ratio = (distToCursor - 0.95) / (HOVER_RADIUS - 0.95);
            const intensity = Math.pow(1 - ratio, 1.5);
            tempColor.r = THREE.MathUtils.lerp(0.88, 0.45, intensity);
            tempColor.g = THREE.MathUtils.lerp(0.91, 0.75, intensity);
            tempColor.b = THREE.MathUtils.lerp(0.95, 1.2, intensity);
          } else {
            tempColor.setRGB(0.86, 0.89, 0.93);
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

      // Subtle camera parallax tilt following mouse
      if (isCursorActive && cameraAngle === 'isometric') {
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, mouseNdc.x * 1.8, 0.04);
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, 16.5 - mouseNdc.y * 1.2, 0.04);
        camera.lookAt(0, -0.6, 0);
      }

      // Render with Bloom
      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      animId = requestAnimationFrame(animate);
    };

    // Pause when tab is hidden to save battery & CPU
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
        background: isDark ? '#030712' : '#f8fafc',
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
            ? 'radial-gradient(circle at 50% 50%, transparent 40%, rgba(3, 7, 18, 0.75) 100%)'
            : 'radial-gradient(circle at 50% 50%, transparent 45%, rgba(248, 250, 252, 0.6) 100%)',
          transition: 'background 0.5s ease'
        }}
      />
    </div>
  );
});

export default LitCubeGrid;
