import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Compass,
  Zap,
  Download,
  Mail,
  Linkedin,
  Github,
  Maximize2,
  ExternalLink,
  Shield,
  GraduationCap,
  Sparkles,
  Rocket,
  Layers,
  CheckCircle2,
  X
} from 'lucide-react';
import { INITIAL_RESUME_DATA } from '../data/resumeData';

/**
 * Portfolio4KJourney
 *
 * Full-scale 3D interactive Space Exploration Journey inspired by Bruno Simon.
 * Features:
 * - Real-time arcade spaceflight dynamics (thrust, drift, banking, braking, turbo boost).
 * - Authentic 3D GLB models from Kenney Space Kit loaded via Three.js GLTFLoader.
 * - Interactive Celestial Stations representing Mohit Bellwani's career, education, and achievements.
 * - Dynamic collision physics with floating tech-stack asteroids that bounce on impact.
 * - Responsive flight controls: Desktop (WASD/Arrows/Space) + Mobile Virtual Joystick & Touch Boost.
 * - Trailing chase camera with dynamic speed zoom & camera angle switcher.
 * - Holographic station briefing modals with live resume telemetry & quick warp jump.
 * - Synthesized procedural Web Audio soundscape (engine hum, warp jump, dock chime).
 */
export default function Portfolio4KJourney() {
  const mountRef = useRef(null);
  const audioCtxRef = useRef(null);

  // UI state
  const [activeStation, setActiveStation] = useState(null);
  const [isMuted, setIsMuted] = useState(true);
  const [speedKnots, setSpeedKnots] = useState(0);
  const [isBoosting, setIsBoosting] = useState(false);
  const [cameraMode, setCameraMode] = useState('chase'); // 'chase' | 'isometric' | 'topDown'
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const { profile, education, experience, skills } = INITIAL_RESUME_DATA;

  // Warp trigger ref to warp from UI
  const warpToSectorRef = useRef(null);

  // Mobile virtual joystick state
  const touchStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    vectorX: 0,
    vectorY: 0,
    boost: false,
    brake: false
  });

  // Station definitions
  const stations = [
    {
      id: 'spit-mumbai',
      title: 'SPIT Mumbai Orbital Citadel',
      tag: 'ACADEMIC EXCELLENCE',
      badge: '3rd Rank Merit Holder',
      coord: { x: -65, z: -65 },
      color: 0x10b981,
      accentColor: '#10b981',
      icon: GraduationCap,
      summary: "Master of Computer Applications at Bharatiya Vidya Bhavan's Sardar Patel Institute of Technology (SPIT Mumbai). Certificate of Merit Holder (University 3rd Rank, 9.53 CGPA).",
      details: [
        'Certificate of Merit Holder (3rd Rank in University, 9.53 CGPA)',
        'Core Focus: Distributed Systems, Advanced Databases, Machine Learning Algorithms',
        'Academic Projects: SMS GPS Security Gateway & Educational 3D Game Engines'
      ]
    },
    {
      id: 'arka-fincap',
      title: 'Arka Fincap LOS Telecom Relay',
      tag: 'ENTERPRISE PRODUCTION RESILIENCE',
      badge: 'L1/L2 Production Support',
      coord: { x: 65, z: -65 },
      color: 0x06b6d4,
      accentColor: '#06b6d4',
      icon: Shield,
      summary: 'Senior Executive Application Support for mission-critical Loan Origination System (LOS), troubleshooting live financial pipelines and resolving production incidents.',
      details: [
        'Cut incident resolution time by 20%, lowering MTTR from 8 to 6 hours via pod-level Kubernetes analysis',
        'Automated MongoDB to Excel reporting using Python scripts & Netcore API, improving cadence by 50%',
        'Developed custom Razorpay payment link automation with Google AppScript, cutting prep time by 40%'
      ]
    },
    {
      id: 'smb-catalyst',
      title: 'SMB Catalyst Applied AI Core',
      tag: 'APPLIED AI & PIPELINES',
      badge: 'AI & Systems Engineer',
      coord: { x: -65, z: 65 },
      color: 0x8b5cf6,
      accentColor: '#8b5cf6',
      icon: Sparkles,
      summary: 'Architecting AI-enabled applications and enterprise workflow automations, including the Smart Visual Cataloging system and low-latency inference pipelines.',
      details: [
        'Built Smart Cataloging system reducing client presentation prep time by 80% & quotation generation by 90%',
        'Engineered distributed AI catalog processing for Vikram Tea with automated background job scheduling',
        'Integrated multi-channel CRM capabilities across web, Android, and iOS mobile deployments'
      ]
    },
    {
      id: 'command-nexus',
      title: 'The Command Nexus',
      tag: 'CENTRAL STARPORT & TERMINAL',
      badge: 'Direct Action Hub',
      coord: { x: 65, z: 65 },
      color: 0x38bdf8,
      accentColor: '#38bdf8',
      icon: Rocket,
      summary: 'Direct communication terminal and credential repository. Download verified resume, access source repositories, or connect directly with Mohit Bellwani.',
      details: [
        'Applied AI Engineer & Full Stack Systems Specialist (Mumbai, India)',
        '10+ Production Deployments across FinTech, E-Commerce, and Business Automation',
        'Certified in Oracle Generative AI & Microsoft Azure Fundamentals'
      ]
    }
  ];

  // Procedural Web Audio Synthesizer
  const initAudio = () => {
    if (audioCtxRef.current) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();

      // Master Gain
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.connect(ctx.destination);

      // Engine Thruster Dual Oscillator
      const engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.setValueAtTime(50, ctx.currentTime);

      const subOsc = ctx.createOscillator();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(32, ctx.currentTime);

      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.setValueAtTime(140, ctx.currentTime);
      engineFilter.Q.setValueAtTime(3, ctx.currentTime);

      const engineGain = ctx.createGain();
      engineGain.gain.setValueAtTime(0.04, ctx.currentTime);

      engineOsc.connect(engineFilter);
      subOsc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(masterGain);

      engineOsc.start();
      subOsc.start();

      audioCtxRef.current = {
        ctx,
        masterGain,
        engineOsc,
        engineFilter,
        engineGain,
        playChime: () => {
          try {
            const now = ctx.currentTime;
            const chimeOsc = ctx.createOscillator();
            const chimeGain = ctx.createGain();
            chimeOsc.type = 'sine';
            chimeOsc.frequency.setValueAtTime(523.25, now); // C5
            chimeOsc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.3); // C6
            chimeGain.gain.setValueAtTime(0.12, now);
            chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
            chimeOsc.connect(chimeGain);
            chimeGain.connect(masterGain);
            chimeOsc.start(now);
            chimeOsc.stop(now + 1.3);
          } catch {}
        },
        playThud: () => {
          try {
            const now = ctx.currentTime;
            const thudOsc = ctx.createOscillator();
            const thudGain = ctx.createGain();
            thudOsc.type = 'triangle';
            thudOsc.frequency.setValueAtTime(120, now);
            thudOsc.frequency.exponentialRampToValueAtTime(30, now + 0.25);
            thudGain.gain.setValueAtTime(0.18, now);
            thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
            thudOsc.connect(thudGain);
            thudGain.connect(masterGain);
            thudOsc.start(now);
            thudOsc.stop(now + 0.32);
          } catch {}
        }
      };
    } catch (e) {
      console.warn('Web Audio init skipped:', e);
    }
  };

  const toggleSound = () => {
    initAudio();
    if (!audioCtxRef.current) return;
    const { ctx, masterGain } = audioCtxRef.current;
    if (isMuted) {
      ctx.resume();
      masterGain.gain.setTargetAtTime(0.8, ctx.currentTime, 0.1);
      setIsMuted(false);
    } else {
      masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.1);
      setIsMuted(true);
    }
  };

  // Main Three.js Interactive Cosmos Loop
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const mobile = width < 768;
    setIsMobile(mobile);

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02040a);
    scene.fog = new THREE.FogExp2(0x02040a, 0.006);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 800);
    camera.position.set(0, 12, 16);

    // 2. WebGL Renderer
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !mobile,
        powerPreference: 'high-performance',
        alpha: false
      });
    } catch (e) {
      console.error('WebGL init error:', e);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);

    // 3. Post-Processing Bloom
    let composer = null;
    try {
      composer = new EffectComposer(renderer);
      const renderPass = new RenderPass(scene, camera);
      composer.addPass(renderPass);

      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        1.3,   // bloom strength
        0.4,   // radius
        0.65   // threshold
      );
      composer.addPass(bloomPass);

      const outputPass = new OutputPass();
      composer.addPass(outputPass);
    } catch {
      composer = null;
    }

    // 4. Cosmic Lighting
    const ambientLight = new THREE.AmbientLight(0x0e172a, 1.4);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 2.4);
    sunLight.position.set(-60, 90, 50);
    scene.add(sunLight);

    const nebulaFill = new THREE.DirectionalLight(0x4338ca, 0.9);
    nebulaFill.position.set(60, -30, -50);
    scene.add(nebulaFill);

    // 5. Procedural Starfield & Cosmic Dust
    const starCount = mobile ? 1500 : 3000;
    const starGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount; i++) {
      const radius = 250 + Math.random() * 200;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = radius * Math.cos(phi);

      const colorChoice = Math.random();
      if (colorChoice > 0.8) {
        starColors[i * 3] = 0.2; starColors[i * 3 + 1] = 0.85; starColors[i * 3 + 2] = 1.0; // cyan
      } else if (colorChoice > 0.6) {
        starColors[i * 3] = 0.7; starColors[i * 3 + 1] = 0.5; starColors[i * 3 + 2] = 1.0; // violet
      } else if (colorChoice > 0.4) {
        starColors[i * 3] = 1.0; starColors[i * 3 + 1] = 0.85; starColors[i * 3 + 2] = 0.4; // gold
      } else {
        starColors[i * 3] = 1.0; starColors[i * 3 + 1] = 1.0; starColors[i * 3 + 2] = 1.0; // pure white
      }
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

    const starMat = new THREE.PointsMaterial({
      size: mobile ? 1.6 : 2.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.95
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // Floating Stardust Particles
    const dustCount = mobile ? 250 : 500;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount * 3; i += 3) {
      dustPos[i] = (Math.random() - 0.5) * 220;
      dustPos[i + 1] = Math.random() * 8 - 1;
      dustPos[i + 2] = (Math.random() - 0.5) * 220;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 1.2,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.4
    });
    const dustField = new THREE.Points(dustGeo, dustMat);
    scene.add(dustField);

    // 6. Flight Grid / Reference Plane (Subtle space matrix coordinates)
    const gridHelper = new THREE.GridHelper(260, 52, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -0.05;
    scene.add(gridHelper);

    // 7. Spacecraft Object (Player Vessel)
    const shipGroup = new THREE.Group();
    shipGroup.position.set(0, 1.0, 0);
    scene.add(shipGroup);

    // Fallback procedural ship mesh while loading GLTF
    const shipBodyGeo = new THREE.ConeGeometry(0.85, 2.6, 5);
    shipBodyGeo.rotateX(Math.PI / 2);
    const shipBodyMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.85,
      roughness: 0.2
    });
    const fallbackShipMesh = new THREE.Mesh(shipBodyGeo, shipBodyMat);
    shipGroup.add(fallbackShipMesh);

    // Twin Ion Engine Exhaust Glows
    const engineLight = new THREE.PointLight(0x00f0ff, 8, 12);
    engineLight.position.set(0, 0, -1.2);
    shipGroup.add(engineLight);

    const exhaustGeo = new THREE.CylinderGeometry(0.08, 0.28, 1.2, 8);
    exhaustGeo.rotateX(Math.PI / 2);
    const exhaustMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.9
    });
    const exhaustLeft = new THREE.Mesh(exhaustGeo, exhaustMat);
    exhaustLeft.position.set(-0.35, 0, -1.3);
    shipGroup.add(exhaustLeft);

    const exhaustRight = new THREE.Mesh(exhaustGeo, exhaustMat);
    exhaustRight.position.set(0.35, 0, -1.3);
    shipGroup.add(exhaustRight);

    // 8. GLTF Asset Loader (Loading Kenney Space Models)
    const gltfLoader = new GLTFLoader();
    let modelsLoadedCount = 0;
    const totalModels = 6;

    const checkAllLoaded = () => {
      modelsLoadedCount++;
      setLoadingProgress(Math.floor((modelsLoadedCount / totalModels) * 100));
      if (modelsLoadedCount >= totalModels) {
        setIsLoaded(true);
      }
    };

    // Load Player Ship Model
    gltfLoader.load(
      '/models/space/craft_speederA.glb',
      (gltf) => {
        fallbackShipMesh.visible = false;
        const model = gltf.scene;
        model.scale.set(1.4, 1.4, 1.4);
        model.rotation.y = Math.PI; // Face forward (+Z direction)
        shipGroup.add(model);
        checkAllLoaded();
      },
      undefined,
      () => checkAllLoaded()
    );

    // Load Stargate at Origin (Spawn Nexus)
    gltfLoader.load(
      '/models/space/gate_complex.glb',
      (gltf) => {
        const gate = gltf.scene;
        gate.scale.set(3.2, 3.2, 3.2);
        gate.position.set(0, 0, -8);
        scene.add(gate);
        checkAllLoaded();
      },
      undefined,
      () => checkAllLoaded()
    );

    // Build Celestial Stations
    const stationMeshes = [];

    // Helper: Build illuminated neon docking ring
    const createDockingRing = (color, radius = 7) => {
      const ringGroup = new THREE.Group();
      const ringGeo = new THREE.TorusGeometry(radius, 0.12, 16, 64);
      const ringMat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 1.8,
        roughness: 0.1,
        metalness: 0.9
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringGroup.add(ringMesh);

      // Rotating inner dashed ring
      const innerRingGeo = new THREE.TorusGeometry(radius * 0.75, 0.06, 12, 32);
      const innerRing = new THREE.Mesh(innerRingGeo, ringMat);
      innerRing.rotation.x = Math.PI / 2;
      ringGroup.add(innerRing);

      // Beacon Point Light
      const beaconLight = new THREE.PointLight(color, 12, 28);
      beaconLight.position.y = 3;
      ringGroup.add(beaconLight);

      return { group: ringGroup, ringMesh, innerRing };
    };

    // Station 1: SPIT Mumbai
    const spitDock = createDockingRing(0x10b981, 8.5);
    spitDock.group.position.set(-65, 0, -65);
    scene.add(spitDock.group);
    stationMeshes.push({ ...spitDock, id: 'spit-mumbai' });

    gltfLoader.load(
      '/models/space/hangar_roundA.glb',
      (gltf) => {
        const hangar = gltf.scene;
        hangar.scale.set(4.5, 4.5, 4.5);
        hangar.position.set(-65, 0, -65);
        scene.add(hangar);
        checkAllLoaded();
      },
      undefined,
      () => checkAllLoaded()
    );

    // Station 2: Arka Fincap LOS Relay
    const arkaDock = createDockingRing(0x06b6d4, 8.5);
    arkaDock.group.position.set(65, 0, -65);
    scene.add(arkaDock.group);
    stationMeshes.push({ ...arkaDock, id: 'arka-fincap' });

    gltfLoader.load(
      '/models/space/satelliteDish_detailed.glb',
      (gltf) => {
        const dish = gltf.scene;
        dish.scale.set(3.8, 3.8, 3.8);
        dish.position.set(65, 0, -65);
        scene.add(dish);
        checkAllLoaded();
      },
      undefined,
      () => checkAllLoaded()
    );

    // Station 3: SMB Catalyst AI Foundry
    const smbDock = createDockingRing(0x8b5cf6, 8.5);
    smbDock.group.position.set(-65, 0, 65);
    scene.add(smbDock.group);
    stationMeshes.push({ ...smbDock, id: 'smb-catalyst' });

    gltfLoader.load(
      '/models/space/machine_generatorLarge.glb',
      (gltf) => {
        const gen = gltf.scene;
        gen.scale.set(4.0, 4.0, 4.0);
        gen.position.set(-65, 0, 65);
        scene.add(gen);
        checkAllLoaded();
      },
      undefined,
      () => checkAllLoaded()
    );

    // Station 4: The Command Nexus
    const nexusDock = createDockingRing(0x38bdf8, 8.5);
    nexusDock.group.position.set(65, 0, 65);
    scene.add(nexusDock.group);
    stationMeshes.push({ ...nexusDock, id: 'command-nexus' });

    gltfLoader.load(
      '/models/space/platform_large.glb',
      (gltf) => {
        const pad = gltf.scene;
        pad.scale.set(4.2, 4.2, 4.2);
        pad.position.set(65, 0, 65);
        scene.add(pad);
        checkAllLoaded();
      },
      undefined,
      () => checkAllLoaded()
    );

    // 9. Floating Tech-Stack Asteroids (Interactive Collision Physics)
    const techTags = [
      'FastAPI', 'Python', 'React', 'Docker', 'PyTorch',
      'PostgreSQL', 'Tailwind', 'OCI Cloud', 'Redis', 'QStash',
      'Kubernetes', 'MongoDB', 'Temporal', 'Blazor', 'TypeScript'
    ];
    const asteroids = [];
    const asteroidCount = 20;

    gltfLoader.load(
      '/models/space/meteor_detailed.glb',
      (gltf) => {
        const baseMeteor = gltf.scene.children[0] || gltf.scene;

        for (let i = 0; i < asteroidCount; i++) {
          const astMesh = baseMeteor.clone();
          const scale = 1.8 + Math.random() * 2.2;
          astMesh.scale.set(scale, scale, scale);

          // Position in asteroid lanes between stations
          const angle = (i / asteroidCount) * Math.PI * 2;
          const dist = 32 + Math.random() * 28;
          const x = Math.cos(angle) * dist + (Math.random() - 0.5) * 12;
          const z = Math.sin(angle) * dist + (Math.random() - 0.5) * 12;
          const y = 0.8 + Math.random() * 1.5;

          astMesh.position.set(x, y, z);
          scene.add(astMesh);

          // 3D Text Badge Sprite
          const tag = techTags[i % techTags.length];
          const canvasBadge = document.createElement('canvas');
          canvasBadge.width = 256;
          canvasBadge.height = 80;
          const ctxBadge = canvasBadge.getContext('2d');
          ctxBadge.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctxBadge.strokeStyle = '#00f0ff';
          ctxBadge.lineWidth = 4;
          ctxBadge.beginPath();
          ctxBadge.roundRect(6, 6, 244, 68, 16);
          ctxBadge.fill();
          ctxBadge.stroke();
          ctxBadge.fillStyle = '#ffffff';
          ctxBadge.font = 'bold 28px "Space Grotesk", sans-serif';
          ctxBadge.textAlign = 'center';
          ctxBadge.textBaseline = 'middle';
          ctxBadge.fillText(tag, 128, 40);

          const badgeTexture = new THREE.CanvasTexture(canvasBadge);
          const badgeMat = new THREE.SpriteMaterial({ map: badgeTexture, transparent: true });
          const badgeSprite = new THREE.Sprite(badgeMat);
          badgeSprite.scale.set(4.2, 1.35, 1);
          badgeSprite.position.set(x, y + scale + 1.2, z);
          scene.add(badgeSprite);

          asteroids.push({
            mesh: astMesh,
            sprite: badgeSprite,
            radius: scale * 1.2,
            x,
            y,
            z,
            vx: (Math.random() - 0.5) * 0.4,
            vz: (Math.random() - 0.5) * 0.4,
            rotSpeedX: (Math.random() - 0.5) * 0.02,
            rotSpeedY: (Math.random() - 0.5) * 0.02,
            tag
          });
        }
        checkAllLoaded();
      },
      undefined,
      () => checkAllLoaded()
    );

    // 10. Spark Particle Emitter on Asteroid Collision
    const sparkCount = 80;
    const sparkGeo = new THREE.BufferGeometry();
    const sparkPositions = new Float32Array(sparkCount * 3);
    const sparkVelocities = new Float32Array(sparkCount * 3);
    const sparkLifetimes = new Float32Array(sparkCount);

    for (let i = 0; i < sparkCount; i++) {
      sparkPositions[i * 3 + 1] = -999; // hide initially
      sparkLifetimes[i] = 0;
    }
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
    const sparkMat = new THREE.PointsMaterial({
      size: 2.5,
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending
    });
    const sparkMesh = new THREE.Points(sparkGeo, sparkMat);
    scene.add(sparkMesh);

    const triggerSparks = (x, y, z) => {
      for (let i = 0; i < 20; i++) {
        const idx = Math.floor(Math.random() * sparkCount);
        sparkPositions[idx * 3] = x;
        sparkPositions[idx * 3 + 1] = y;
        sparkPositions[idx * 3 + 2] = z;
        sparkVelocities[idx * 3] = (Math.random() - 0.5) * 12;
        sparkVelocities[idx * 3 + 1] = (Math.random() - 0.5) * 8;
        sparkVelocities[idx * 3 + 2] = (Math.random() - 0.5) * 12;
        sparkLifetimes[idx] = 0.6 + Math.random() * 0.4;
      }
      sparkGeo.attributes.position.needsUpdate = true;
    };

    // 11. Flight Physics Engine State
    const flightState = {
      x: 0,
      z: 0,
      vx: 0,
      vz: 0,
      yaw: 0,
      roll: 0,
      pitch: 0,
      speed: 0
    };

    // Keyboard Input Listeners
    const keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      boost: false
    };

    const handleKeyDown = (e) => {
      initAudio();
      if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.forward = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.backward = true;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.right = true;
      if (e.code === 'Space') keys.boost = true;
    };

    const handleKeyUp = (e) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') keys.forward = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') keys.backward = false;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') keys.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') keys.right = false;
      if (e.code === 'Space') keys.boost = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Warp Function Exposed to UI
    const warpToSector = (targetX, targetZ) => {
      initAudio();
      if (audioCtxRef.current) audioCtxRef.current.playChime();
      triggerSparks(flightState.x, 1.2, flightState.z);

      // Hyperspace warp: smoothly reposition craft right at station perimeter
      flightState.x = targetX + 12;
      flightState.z = targetZ + 12;
      flightState.vx = -Math.sin(flightState.yaw) * 4;
      flightState.vz = -Math.cos(flightState.yaw) * 4;
      triggerSparks(flightState.x, 1.2, flightState.z);
    };
    warpToSectorRef.current = warpToSector;

    // Window Resize Handler
    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      if (composer) composer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // 12. Main 60-FPS Animation & Physics Loop
    let animId = null;
    const clock = new THREE.Clock();

    const animate = () => {
      const delta = Math.min(clock.getDelta(), 0.08);
      const time = clock.getElapsedTime();

      // Gather input from Keyboard + Mobile Virtual Joystick
      const touch = touchStateRef.current;
      let throttle = 0;
      let steer = 0;

      if (keys.forward) throttle += 1.0;
      if (keys.backward) throttle -= 0.6;
      if (keys.left) steer += 1.0;
      if (keys.right) steer -= 1.0;

      // Combine with touch controls if active
      if (touch.active) {
        throttle += touch.vectorY; // -1 to +1
        steer -= touch.vectorX * 1.2;
      }
      if (touch.brake) throttle -= 0.8;

      const activeBoost = keys.boost || touch.boost;
      setIsBoosting(activeBoost);

      // Physics Constants
      const ACCEL = activeBoost ? 78.0 : 36.0;
      const MAX_SPD = activeBoost ? 46.0 : 24.0;
      const TURN_RATE = 3.2;
      const DRAG = 0.945;

      // 1. Steering & Yaw Rotation
      flightState.yaw += steer * TURN_RATE * delta;

      // 2. Thrust & Velocity Integration
      if (throttle > 0.05) {
        flightState.vx += Math.sin(flightState.yaw) * throttle * ACCEL * delta;
        flightState.vz += Math.cos(flightState.yaw) * throttle * ACCEL * delta;
      } else if (throttle < -0.05) {
        flightState.vx += Math.sin(flightState.yaw) * throttle * ACCEL * 0.6 * delta;
        flightState.vz += Math.cos(flightState.yaw) * throttle * ACCEL * 0.6 * delta;
      }

      // 3. Inertia & Drag
      flightState.vx *= Math.pow(DRAG, delta * 60);
      flightState.vz *= Math.pow(DRAG, delta * 60);

      // Clamp speed
      const curSpeed = Math.hypot(flightState.vx, flightState.vz);
      if (curSpeed > MAX_SPD) {
        const factor = MAX_SPD / curSpeed;
        flightState.vx *= factor;
        flightState.vz *= factor;
      }
      flightState.speed = curSpeed;
      setSpeedKnots(Math.round(curSpeed * 4.2));

      // 4. Position Update & World Boundary Clamping
      flightState.x += flightState.vx * delta;
      flightState.z += flightState.vz * delta;

      const WORLD_BOUND = 120;
      if (flightState.x > WORLD_BOUND) { flightState.x = WORLD_BOUND; flightState.vx = -flightState.vx * 0.6; }
      if (flightState.x < -WORLD_BOUND) { flightState.x = -WORLD_BOUND; flightState.vx = -flightState.vx * 0.6; }
      if (flightState.z > WORLD_BOUND) { flightState.z = WORLD_BOUND; flightState.vz = -flightState.vz * 0.6; }
      if (flightState.z < -WORLD_BOUND) { flightState.z = -WORLD_BOUND; flightState.vz = -flightState.vz * 0.6; }

      // 5. Aeronautical Banking & Pitching Interpolation
      const targetRoll = -steer * 0.42;
      flightState.roll += (targetRoll - flightState.roll) * 0.14;

      const targetPitch = throttle > 0 ? -0.15 : throttle < 0 ? 0.12 : 0;
      flightState.pitch += (targetPitch - flightState.pitch) * 0.14;

      // Levitation Hover Bobbing
      const hoverY = 1.0 + Math.sin(time * 3.6) * 0.14;

      // Apply Transform to Spaceship Group
      shipGroup.position.set(flightState.x, hoverY, flightState.z);
      shipGroup.rotation.set(flightState.pitch, flightState.yaw, flightState.roll);

      // Engine Thruster Exhaust Flame Animation
      const thrustIntensity = Math.min(1.0, (curSpeed / MAX_SPD) + (throttle > 0 ? 0.4 : 0));
      exhaustLeft.scale.set(1 + thrustIntensity * 0.6, 1 + thrustIntensity * 2.2, 1 + thrustIntensity * 0.6);
      exhaustRight.scale.copy(exhaustLeft.scale);
      engineLight.intensity = 4 + thrustIntensity * 16;
      engineLight.color.setHex(activeBoost ? 0xf59e0b : 0x00f0ff);
      exhaustMat.color.setHex(activeBoost ? 0xf59e0b : 0x00f0ff);

      // Sound Engine Pitch Modulation
      if (audioCtxRef.current && !isMuted) {
        const { engineOsc, engineFilter, engineGain } = audioCtxRef.current;
        const targetFreq = 42 + curSpeed * 4.5 + (activeBoost ? 45 : 0);
        engineOsc.frequency.setTargetAtTime(targetFreq, audioCtxRef.current.ctx.currentTime, 0.08);
        engineFilter.frequency.setTargetAtTime(120 + curSpeed * 15, audioCtxRef.current.ctx.currentTime, 0.08);
        engineGain.gain.setTargetAtTime(0.04 + (curSpeed / MAX_SPD) * 0.08, audioCtxRef.current.ctx.currentTime, 0.08);
      }

      // 6. Asteroid Dynamics & Ship Collisions
      for (let i = 0; i < asteroids.length; i++) {
        const ast = asteroids[i];
        ast.x += ast.vx * delta;
        ast.z += ast.vz * delta;
        ast.vx *= 0.985;
        ast.vz *= 0.985;

        ast.mesh.position.set(ast.x, ast.y, ast.z);
        ast.mesh.rotation.x += ast.rotSpeedX;
        ast.mesh.rotation.y += ast.rotSpeedY;
        ast.sprite.position.set(ast.x, ast.y + ast.radius + 1.2, ast.z);

        // Collision Check with Ship
        const distToShip = Math.hypot(flightState.x - ast.x, flightState.z - ast.z);
        if (distToShip < (ast.radius + 1.2)) {
          // Collision Bounce Physics
          const normalX = (flightState.x - ast.x) / distToShip;
          const normalZ = (flightState.z - ast.z) / distToShip;

          flightState.vx = normalX * (curSpeed + 6.0) * 0.5;
          flightState.vz = normalZ * (curSpeed + 6.0) * 0.5;
          ast.vx -= normalX * (curSpeed + 4.0) * 0.4;
          ast.vz -= normalZ * (curSpeed + 4.0) * 0.4;

          triggerSparks(flightState.x, hoverY, flightState.z);
          if (audioCtxRef.current && !isMuted) audioCtxRef.current.playThud();
        }
      }

      // 7. Update Collision Sparks
      for (let i = 0; i < sparkCount; i++) {
        if (sparkLifetimes[i] > 0) {
          sparkLifetimes[i] -= delta;
          sparkPositions[i * 3] += sparkVelocities[i * 3] * delta;
          sparkPositions[i * 3 + 1] += sparkVelocities[i * 3 + 1] * delta;
          sparkPositions[i * 3 + 2] += sparkVelocities[i * 3 + 2] * delta;
        } else {
          sparkPositions[i * 3 + 1] = -999;
        }
      }
      sparkGeo.attributes.position.needsUpdate = true;

      // 8. Station Proximity Detection & Modal Trigger
      let detectedStation = null;
      for (let i = 0; i < stations.length; i++) {
        const st = stations[i];
        const dist = Math.hypot(flightState.x - st.coord.x, flightState.z - st.coord.z);

        // Spin station docking rings
        if (stationMeshes[i]) {
          stationMeshes[i].ringMesh.rotation.z += 0.008;
          stationMeshes[i].innerRing.rotation.z -= 0.015;
        }

        if (dist < 13.0) {
          detectedStation = st;
        }
      }
      setActiveStation(detectedStation);

      // 9. Camera Smoothing & Tracking
      if (cameraMode === 'chase') {
        // Dynamic third-person chase camera
        const camDistance = 13.0 + (curSpeed / MAX_SPD) * 5.0;
        const camHeight = 6.2 + (curSpeed / MAX_SPD) * 2.2;
        const targetCamX = flightState.x - Math.sin(flightState.yaw) * camDistance;
        const targetCamZ = flightState.z - Math.cos(flightState.yaw) * camDistance;
        const targetCamY = hoverY + camHeight;

        camera.position.x += (targetCamX - camera.position.x) * 0.08;
        camera.position.y += (targetCamY - camera.position.y) * 0.08;
        camera.position.z += (targetCamZ - camera.position.z) * 0.08;
        camera.lookAt(flightState.x, hoverY + 0.6, flightState.z);
      } else if (cameraMode === 'isometric') {
        // Classic Bruno Simon 45° Isometric Trailing View
        const isoX = flightState.x + 18;
        const isoY = hoverY + 22;
        const isoZ = flightState.z + 18;

        camera.position.x += (isoX - camera.position.x) * 0.08;
        camera.position.y += (isoY - camera.position.y) * 0.08;
        camera.position.z += (isoZ - camera.position.z) * 0.08;
        camera.lookAt(flightState.x, hoverY, flightState.z);
      } else {
        // Top-Down Tactical Overview
        camera.position.set(flightState.x, 55, flightState.z + 0.1);
        camera.lookAt(flightState.x, hoverY, flightState.z);
      }

      // Slowly rotate starfield for subtle cosmic drift
      starField.rotation.y = time * 0.002;

      // Render Scene
      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    // Tab Visibility Handler to conserve CPU & battery
    const handleVisibility = () => {
      if (document.hidden) {
        if (animId) cancelAnimationFrame(animId);
      } else {
        clock.start();
        animId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // Cleanup on unmount
    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);

      renderer.dispose();
      if (composer) composer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [cameraMode, isMuted]);

  // Mobile Virtual Joystick Touch Handlers
  const handleJoystickStart = (e) => {
    initAudio();
    const touch = e.touches[0];
    touchStateRef.current = {
      ...touchStateRef.current,
      active: true,
      startX: touch.clientX,
      startY: touch.clientY,
      currentX: touch.clientX,
      currentY: touch.clientY,
      vectorX: 0,
      vectorY: 0
    };
  };

  const handleJoystickMove = (e) => {
    if (!touchStateRef.current.active) return;
    const touch = e.touches[0];
    const dx = touch.clientX - touchStateRef.current.startX;
    const dy = touch.clientY - touchStateRef.current.startY;
    const maxRadius = 45;
    const dist = Math.min(maxRadius, Math.hypot(dx, dy));
    const angle = Math.atan2(dy, dx);

    const normX = (Math.cos(angle) * dist) / maxRadius;
    const normY = (-Math.sin(angle) * dist) / maxRadius; // invert Y so up is forward

    touchStateRef.current.vectorX = normX;
    touchStateRef.current.vectorY = normY;
    touchStateRef.current.currentX = touchStateRef.current.startX + Math.cos(angle) * dist;
    touchStateRef.current.currentY = touchStateRef.current.startY + Math.sin(angle) * dist;
  };

  const handleJoystickEnd = () => {
    touchStateRef.current = {
      ...touchStateRef.current,
      active: false,
      vectorX: 0,
      vectorY: 0
    };
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <div
      className="relative w-screen h-screen overflow-hidden select-none bg-[#02040a] text-slate-100 font-sans"
      style={{ fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* 3D WebGL Canvas Mount */}
      <div ref={mountRef} className="absolute inset-0 z-0" />

      {/* Loading Overlay */}
      {!isLoaded && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#02040a]/95 backdrop-blur-md">
          <div className="flex items-center gap-3 text-cyan-400 font-mono text-sm tracking-widest animate-pulse mb-3">
            <Rocket size={20} className="animate-bounce" />
            <span>INITIALIZING 4K COSMIC SECTOR...</span>
          </div>
          <div className="w-64 h-1.5 bg-slate-800 rounded-full overflow-hidden border border-cyan-500/30">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-sky-400 to-indigo-500 transition-all duration-300"
              style={{ width: `${Math.max(15, loadingProgress)}%` }}
            />
          </div>
          <p className="text-slate-500 text-xs mt-3 font-mono">Loading Kenney Space Assets & Physical Engine...</p>
        </div>
      )}

      {/* ═════ Top HUD Navigation Bar ═════ */}
      <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 sm:px-8 py-3.5 backdrop-blur-md bg-slate-950/60 border-b border-slate-800/80">
        {/* Left: Return to 2D portfolio & sector badge */}
        <div className="flex items-center gap-3">
          <a
            href="/"
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold no-underline border border-slate-700 bg-slate-900/80 text-slate-200 hover:border-cyan-400 hover:text-cyan-300 shadow-md transition-all active:scale-95"
          >
            <ArrowLeft size={16} />
            <span>Main Portfolio</span>
          </a>

          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
            <span>4K SPACE ODYSSEY • BRUNO SIMON INSPIRED</span>
          </div>
        </div>

        {/* Center: Quick Warp Jump Selector */}
        <div className="hidden lg:flex items-center gap-1.5 p-1 rounded-xl border border-slate-800 bg-slate-950/80 text-xs">
          <span className="text-slate-500 px-2 font-mono text-[11px]">WARP TO:</span>
          {stations.map((s) => (
            <button
              key={s.id}
              onClick={() => warpToSectorRef.current && warpToSectorRef.current(s.coord.x, s.coord.z)}
              className="px-2.5 py-1 rounded-lg text-slate-300 hover:text-cyan-300 hover:bg-cyan-500/15 transition-all text-xs font-medium"
            >
              {s.id === 'spit-mumbai' ? 'SPIT Rank 3' : s.id === 'arka-fincap' ? 'Arka LOS' : s.id === 'smb-catalyst' ? 'SMB AI' : 'Nexus'}
            </button>
          ))}
        </div>

        {/* Right: Camera Mode, Audio & Fullscreen */}
        <div className="flex items-center gap-2">
          {/* Camera View Selector */}
          <div className="flex items-center p-1 rounded-xl border border-slate-800 bg-slate-900/80 text-xs">
            <button
              onClick={() => setCameraMode('chase')}
              className={`px-2 py-1 rounded-lg transition-all ${
                cameraMode === 'chase' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-white'
              }`}
              title="Third-Person Chase Camera"
            >
              Chase
            </button>
            <button
              onClick={() => setCameraMode('isometric')}
              className={`px-2 py-1 rounded-lg transition-all ${
                cameraMode === 'isometric' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-white'
              }`}
              title="Bruno Simon Isometric 45°"
            >
              Isometric
            </button>
            <button
              onClick={() => setCameraMode('topDown')}
              className={`px-2 py-1 rounded-lg transition-all ${
                cameraMode === 'topDown' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-white'
              }`}
              title="Top-Down Tactical View"
            >
              Top-Down
            </button>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={toggleSound}
            className={`p-2 rounded-xl border transition-all ${
              !isMuted ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
            }`}
            title={isMuted ? 'Enable Sound FX' : 'Mute Sound'}
          >
            {isMuted ? <VolumeX size={17} /> : <Volume2 size={17} />}
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={toggleFullscreen}
            className="hidden sm:flex p-2 rounded-xl border border-slate-700 bg-slate-900 text-slate-300 hover:text-white transition-all"
            title="Toggle Fullscreen"
          >
            <Maximize2 size={17} />
          </button>
        </div>
      </header>

      {/* Flight Telemetry Dashboard (Top Left) */}
      <div className="absolute top-20 left-4 sm:left-8 z-10 flex flex-col gap-1 p-3 rounded-xl border border-slate-800/80 bg-slate-950/70 backdrop-blur-md text-xs font-mono">
        <div className="flex items-center justify-between gap-4 text-slate-400">
          <span>VELOCITY:</span>
          <span className="text-cyan-400 font-bold text-sm">{speedKnots} KTS</span>
        </div>
        <div className="flex items-center justify-between gap-4 text-slate-400">
          <span>THRUSTER:</span>
          <span className={isBoosting ? 'text-amber-400 font-bold' : 'text-slate-300'}>
            {isBoosting ? 'HYPER-BOOST' : 'CRUISE'}
          </span>
        </div>
        <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden mt-1">
          <div
            className={`h-full transition-all duration-100 ${
              isBoosting ? 'bg-amber-400' : 'bg-cyan-400'
            }`}
            style={{ width: `${Math.min(100, (speedKnots / 190) * 100)}%` }}
          />
        </div>
      </div>

      {/* Flight Controls Prompt (Desktop Bottom Left) */}
      {!isMobile && (
        <div className="absolute bottom-6 left-8 z-10 p-3 rounded-xl border border-slate-800/80 bg-slate-950/70 backdrop-blur-md text-xs font-mono text-slate-400 flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="px-1.5 py-0.5 rounded border border-slate-700 bg-slate-800 text-slate-200">W</span>
            <span className="px-1.5 py-0.5 rounded border border-slate-700 bg-slate-800 text-slate-200">A</span>
            <span className="px-1.5 py-0.5 rounded border border-slate-700 bg-slate-800 text-slate-200">S</span>
            <span className="px-1.5 py-0.5 rounded border border-slate-700 bg-slate-800 text-slate-200">D</span>
            <span className="text-slate-300 ml-1">Fly & Steer</span>
          </div>
          <div className="flex items-center gap-1.5 border-l border-slate-700 pl-4">
            <span className="px-2 py-0.5 rounded border border-slate-700 bg-slate-800 text-slate-200">SPACE</span>
            <span className="text-amber-400 font-bold">Hyper-Boost</span>
          </div>
        </div>
      )}

      {/* Mobile Virtual Joystick & Touch Flight Controls */}
      {isMobile && (
        <>
          {/* Virtual Joystick Touch Base (Bottom-Left) */}
          <div
            onTouchStart={handleJoystickStart}
            onTouchMove={handleJoystickMove}
            onTouchEnd={handleJoystickEnd}
            className="absolute bottom-6 left-6 z-30 w-32 h-32 rounded-full border-2 border-cyan-500/30 bg-slate-950/50 backdrop-blur-md flex items-center justify-center touch-none"
          >
            <div className="w-12 h-12 rounded-full bg-cyan-400/40 border border-cyan-400 animate-pulse pointer-events-none" />
            <span className="absolute -top-6 text-[10px] font-mono text-cyan-400">TOUCH TO STEER</span>
          </div>

          {/* Boost & Brake Touch Buttons (Bottom-Right) */}
          <div className="absolute bottom-6 right-6 z-30 flex flex-col gap-3">
            <button
              onTouchStart={() => (touchStateRef.current.boost = true)}
              onTouchEnd={() => (touchStateRef.current.boost = false)}
              className="w-16 h-16 rounded-full border-2 border-amber-400/60 bg-amber-500/20 text-amber-300 font-bold text-xs flex flex-col items-center justify-center active:scale-95 shadow-[0_0_20px_rgba(245,158,11,0.3)]"
            >
              <Zap size={18} />
              <span>BOOST</span>
            </button>
            <button
              onTouchStart={() => (touchStateRef.current.brake = true)}
              onTouchEnd={() => (touchStateRef.current.brake = false)}
              className="w-16 h-16 rounded-full border-2 border-red-500/40 bg-red-500/15 text-red-300 font-bold text-xs flex items-center justify-center active:scale-95"
            >
              BRAKE
            </button>
          </div>
        </>
      )}

      {/* ═════ Holographic Station Proximity Modal ═════ */}
      {activeStation && (
        <div className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-20 w-[94%] sm:w-auto sm:min-w-[540px] max-w-xl transition-all duration-300 animate-in fade-in slide-in-from-bottom-6">
          <div className="p-5 sm:p-6 rounded-2xl border border-cyan-500/40 bg-slate-950/90 backdrop-blur-2xl shadow-[0_0_50px_rgba(6,182,212,0.25)] relative overflow-hidden">
            {/* Ambient Station Glow Line */}
            <div
              className="absolute top-0 left-0 right-0 h-1"
              style={{ background: activeStation.accentColor }}
            />

            {/* Header */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center border text-white"
                  style={{
                    backgroundColor: `${activeStation.accentColor}20`,
                    borderColor: `${activeStation.accentColor}50`
                  }}
                >
                  <activeStation.icon size={22} style={{ color: activeStation.accentColor }} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono tracking-widest uppercase text-cyan-400">
                      {activeStation.tag}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border border-slate-700 bg-slate-800 text-slate-200">
                      {activeStation.badge}
                    </span>
                  </div>
                  <h2 className="text-base sm:text-lg font-bold text-white mt-0.5">
                    {activeStation.title}
                  </h2>
                </div>
              </div>

              <button
                onClick={() => setActiveStation(null)}
                className="p-1 rounded-lg border border-slate-800 hover:border-slate-600 text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            {/* Summary */}
            <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
              {activeStation.summary}
            </p>

            {/* Accomplishment Telemetry Bullets */}
            <div className="mt-3.5 pt-3 border-t border-slate-800/80 space-y-1.5">
              {activeStation.details.map((detail, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs text-slate-400">
                  <CheckCircle2 size={14} className="text-cyan-400 flex-shrink-0 mt-0.5" />
                  <span>{detail}</span>
                </div>
              ))}
            </div>

            {/* Action Bar */}
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
              <span className="text-[11px] text-slate-500 font-mono hidden sm:inline">
                DOCK ENGAGED • ELEVATION HOLD
              </span>

              <div className="flex items-center gap-2 ml-auto">
                <a
                  href={profile.resume}
                  download={profile.resumeFilename || 'Mohit_Bellwani_Resume_V13.pdf'}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold no-underline border border-slate-700 bg-slate-800 text-slate-200 hover:border-cyan-400 hover:text-cyan-300 transition-all"
                >
                  <Download size={14} />
                  <span>Resume (V13)</span>
                </a>

                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white hover:border-slate-500 transition-all"
                  title="LinkedIn Profile"
                >
                  <Linkedin size={15} />
                </a>

                <a
                  href={profile.github}
                  target="_blank"
                  rel="noreferrer"
                  className="p-2 rounded-lg border border-slate-700 bg-slate-800 text-slate-300 hover:text-white hover:border-slate-500 transition-all"
                  title="GitHub Profile"
                >
                  <Github size={15} />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
