import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import {
  ArrowLeft,
  Volume2,
  VolumeX,
  Play,
  Pause,
  SkipForward,
  SkipBack,
  Compass,
  Zap,
  Download,
  Mail,
  Linkedin,
  Github,
  Maximize2,
  Minimize2,
  ArrowRightToLine,
  ArrowLeftToLine,
  ExternalLink,
  Shield,
  GraduationCap,
  Sparkles,
  Rocket,
  Layers,
  CheckCircle2,
  X,
  ChevronUp,
  ChevronDown
} from 'lucide-react';
import { INITIAL_RESUME_DATA } from '../data/resumeData';

/**
 * Portfolio4KJourney
 *
 * Professional 4K Interactive Space Career Odyssey inspired by Bruno Simon.
 * - Precision-centered 3D spaceship model with dual flush-mounted rear plasma thrusters.
 * - Cinematic Auto-Play Tour mode with autonomous flight trajectory connecting chapters.
 * - Free Roam mode with manual flight controls (WASD/Arrows + Mobile Virtual Joystick).
 * - Calibrated post-processing & lighting for crisp, aerospace-grade visuals without bloom blowout.
 * - Responsive, non-intrusive HUD with compact mobile presentation.
 */
export default function Portfolio4KJourney() {
  const mountRef = useRef(null);
  const audioCtxRef = useRef(null);

  // Navigation mode: 'auto' (Guided Tour) vs 'free' (Manual Free Roam)
  const [navMode, setNavMode] = useState('auto');
  const [currentChapter, setCurrentChapter] = useState(0);
  const [isTourPlaying, setIsTourPlaying] = useState(true);
  const [tourTimeLeft, setTourTimeLeft] = useState(8);
  const [mobileExpanded, setMobileExpanded] = useState(false);

  // Flight & UI state
  const [activeStation, setActiveStation] = useState(null);
  const [isMuted, setIsMuted] = useState(true);
  const [speedKnots, setSpeedKnots] = useState(0);
  const [isBoosting, setIsBoosting] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const { profile } = INITIAL_RESUME_DATA;

  // Refs for animation loop synchronization
  const warpToSectorRef = useRef(null);
  const currentChapterRef = useRef(0);
  const isTourPlayingRef = useRef(true);
  const navModeRef = useRef('auto');

  useEffect(() => {
    currentChapterRef.current = currentChapter;
  }, [currentChapter]);

  useEffect(() => {
    isTourPlayingRef.current = isTourPlaying;
  }, [isTourPlaying]);

  useEffect(() => {
    navModeRef.current = navMode;
  }, [navMode]);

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

  // Tour Chapters (Guided Storyline across the Mohit Cosmos)
  const chapters = [
    {
      id: 'prologue',
      title: 'Mohit Bellwani',
      subtitle: 'Applied AI Engineer & Application Support Specialist',
      coord: { x: 0, z: 20 }, // Safe cruise forward into deep space in front of Stargate
      color: '#38bdf8',
      icon: Rocket,
      badge: 'PROLOGUE',
      desc: 'Based in Mumbai, India. Specialized in building AI-enabled applications, automating enterprise workflows, and delivering production support across mission-critical financial systems.',
      metrics: [
        'Applied AI & Full Stack Systems Specialist',
        'Certified in Oracle Generative AI & Azure Fundamentals',
        '10+ Production Deployments across Fintech & Business Automation'
      ]
    },
    {
      id: 'education',
      title: 'SPIT Mumbai Academic Citadel',
      subtitle: 'Bhartiya Vidya Bhavan’s Sardar Patel Institute of Technology',
      coord: { x: -48, z: -48 }, // Scenic approach overlooking Citadel entrance & hangar (-65, -65)
      color: '#10b981',
      icon: GraduationCap,
      badge: 'EDUCATION & MERIT',
      desc: 'Master of Computer Applications (Dec 2022). Awarded Certificate of Merit Holder (University 3rd Rank, 9.53 CGPA). Rigorous foundation in distributed architecture, advanced algorithms, and systems engineering.',
      metrics: [
        'Certificate of Merit Holder (3rd Rank in University, 9.53 CGPA)',
        'B.Sc. Computer Science at Vivekanand College (First Class, Oct 2020)',
        'Engineered SMS GPS Security Broadcast Gateway & Educational Game Engines'
      ]
    },
    {
      id: 'arka-fincap',
      title: 'Arka Fincap LOS Telecom Relay',
      subtitle: 'Senior Executive Application Support',
      coord: { x: 48, z: -48 }, // Scenic approach facing Dish & Laser beam (65, -65)
      color: '#06b6d4',
      icon: Shield,
      badge: 'PRODUCTION RESILIENCE',
      desc: 'Delivered L1/L2 application support for the core Loan Origination System (LOS), troubleshooting live production pipelines and resolving high-impact incidents across financial workflows.',
      metrics: [
        'Reduced incident resolution time by 20% (lowering MTTR from 8 to 6 hours) via pod-level Kubernetes analysis',
        'Automated MongoDB to Excel reporting using Python scripts & Netcore API, improving reporting cadence by 50%',
        'Developed custom Razorpay payment link automation with Google AppScript, cutting prep time by 40%'
      ]
    },
    {
      id: 'smb-catalyst',
      title: 'SMB Catalyst Applied AI Core',
      subtitle: 'Applied AI Engineer (Mar 2026 - Present)',
      coord: { x: -48, z: 48 }, // Scenic approach facing Plasma generator (-65, 65)
      color: '#8b5cf6',
      icon: Sparkles,
      badge: 'APPLIED AI & PIPELINES',
      desc: 'Architecting AI-enabled applications and business workflow automations. Built the Smart Cataloging system and low-latency inference pipelines connecting distributed workers with mobile apps.',
      metrics: [
        'Engineered Smart Cataloging system reducing client presentation prep time by 80% & quotation generation by 90%',
        'Architected visual catalog processing for Vikram Tea with background orchestration and multi-format exports',
        'Integrated CRM lead capture and client follow-up pipelines across Web, Android, and iOS deployments'
      ]
    },
    {
      id: 'tech-stack',
      title: 'Tech-Stack Asteroid Belt',
      subtitle: 'Battle-Tested Technical Arsenal',
      coord: { x: 0, z: -30 }, // Panoramic approach facing orbiting tech meteors (0, -55)
      color: '#f59e0b',
      icon: Layers,
      badge: 'SKILLS & INFRASTRUCTURE',
      desc: 'Hands-on production expertise spanning backend microservices, modern frontend applications, cloud databases, and workflow orchestration tools.',
      metrics: [
        'Languages: Python, C#, SQL, JavaScript, HTML5/CSS3',
        'Frameworks & Libraries: FastAPI, React, Blazor, ASP.NET Core, Django REST',
        'Databases & Cloud: PostgreSQL, MongoDB, MySQL, Redis, Supabase, OCI Cloud, Docker'
      ]
    },
    {
      id: 'nexus',
      title: 'The Command Nexus',
      subtitle: 'Direct Action Terminal & Verified Credentials',
      coord: { x: 48, z: 48 }, // Scenic approach facing command platform pad (65, 65)
      color: '#38bdf8',
      icon: Rocket,
      badge: 'DIRECT CONTACT & VAULT',
      desc: 'The mission continues. Download Mohit’s verified Resume (V13), explore code repositories, or initiate direct contact for software engineering and applied AI opportunities.',
      metrics: [
        'Available for Applied AI, Full-Stack, and Application Support roles',
        'Direct Email: bellwanimohit@gmail.com | Phone: +91 9552201705',
        'Full portfolio, case studies, and live architecture available on main site'
      ]
    }
  ];

  // Dynamic Side Positioning & Opacity Management
  const [userPreferredSide, setUserPreferredSide] = useState(null); // 'left' | 'right' | null (auto)
  const [isCardMinimized, setIsCardMinimized] = useState(false);

  // Dynamic side calculation:
  // In Auto Tour: alternate left/right across chapters (Ch 0: left, Ch 1: right, Ch 2: left, Ch 3: right, etc.)
  // This guarantees the card smoothly glides across the screen throughout the guided tour!
  // In Free Roam: position on opposite side of active station (station on left -> card on right; station on right -> card on left)
  const dynamicSide = useMemo(() => {
    if (userPreferredSide) return userPreferredSide;
    if (navMode === 'auto') {
      return (currentChapter % 2 === 0) ? 'left' : 'right';
    }
    if (activeStation) {
      return activeStation.coord.x < 0 ? 'right' : 'left';
    }
    return 'left';
  }, [userPreferredSide, navMode, currentChapter, activeStation]);

  // Reset manual side override on chapter progression so the tour flows dynamically
  useEffect(() => {
    setUserPreferredSide(null);
  }, [currentChapter]);

  // Procedural Web Audio Synthesizer
  const initAudio = () => {
    if (audioCtxRef.current) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.connect(ctx.destination);

      const engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.setValueAtTime(46, ctx.currentTime);

      const subOsc = ctx.createOscillator();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(28, ctx.currentTime);

      const engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.setValueAtTime(130, ctx.currentTime);
      engineFilter.Q.setValueAtTime(2.5, ctx.currentTime);

      const engineGain = ctx.createGain();
      engineGain.gain.setValueAtTime(0.035, ctx.currentTime);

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
            chimeOsc.frequency.setValueAtTime(587.33, now);
            chimeOsc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.35);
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
            thudOsc.frequency.setValueAtTime(110, now);
            thudOsc.frequency.exponentialRampToValueAtTime(28, now + 0.25);
            thudGain.gain.setValueAtTime(0.15, now);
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

  // Auto-Play Tour Timer
  useEffect(() => {
    if (navMode !== 'auto' || !isTourPlaying) return;

    const timer = setInterval(() => {
      setTourTimeLeft((prev) => {
        if (prev <= 1) {
          setCurrentChapter((curr) => (curr + 1) % chapters.length);
          return 9;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navMode, isTourPlaying, chapters.length]);

  // Main Three.js Scene Setup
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
    scene.fog = new THREE.FogExp2(0x02040a, 0.005);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 800);
    camera.position.set(0, 16, 24);

    // 2. WebGL Renderer (Pristine native anti-aliasing & crisp Bruno Simon vehicle aesthetics)
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false
      });
    } catch (e) {
      console.error('WebGL init error:', e);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    // 3. Balanced Cosmic Lighting (Key Sun + Cyan Rim + Deep Space Ambient)
    const ambientLight = new THREE.AmbientLight(0x1e293b, 1.6);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 2.0);
    sunLight.position.set(-50, 75, 40);
    scene.add(sunLight);

    const nebulaFill = new THREE.DirectionalLight(0x38bdf8, 0.8);
    nebulaFill.position.set(50, -20, -40);
    scene.add(nebulaFill);

    // 5. Starfield & Cosmic Dust
    const starCount = mobile ? 1400 : 2800;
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
        starColors[i * 3] = 0.2; starColors[i * 3 + 1] = 0.85; starColors[i * 3 + 2] = 1.0;
      } else if (colorChoice > 0.6) {
        starColors[i * 3] = 0.7; starColors[i * 3 + 1] = 0.5; starColors[i * 3 + 2] = 1.0;
      } else if (colorChoice > 0.4) {
        starColors[i * 3] = 1.0; starColors[i * 3 + 1] = 0.85; starColors[i * 3 + 2] = 0.4;
      } else {
        starColors[i * 3] = 1.0; starColors[i * 3 + 1] = 1.0; starColors[i * 3 + 2] = 1.0;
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

    // Reference Grid Matrix
    const gridHelper = new THREE.GridHelper(260, 52, 0x1e293b, 0x0f172a);
    gridHelper.position.y = -0.05;
    scene.add(gridHelper);

    // 6. The Player Vessel with PRECISION Centered Geometry & Engine Mounts
    const shipGroup = new THREE.Group();
    shipGroup.position.set(0, 1.0, 0);
    scene.add(shipGroup);

    // Fallback procedural hull while loading GLTF
    const shipBodyGeo = new THREE.ConeGeometry(0.85, 2.6, 5);
    shipBodyGeo.rotateX(Math.PI / 2);
    const fallbackShipMesh = new THREE.Mesh(
      shipBodyGeo,
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.35 })
    );
    shipGroup.add(fallbackShipMesh);

    // Precision Twin Rear Exhaust Assemblies
    // Sleek aerodynamic jet flame cones (wide base locked at Z=0 against engine nozzle, tapering backwards along -Z)
    const exhaustGeo = new THREE.CylinderGeometry(0.005, 0.075, 0.55, 16);
    exhaustGeo.rotateX(-Math.PI / 2);
    exhaustGeo.translate(0, 0, -0.275); // Base locked at Z = 0, tip extends to -0.55

    const exhaustMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.85
    });

    const innerCoreGeo = new THREE.CylinderGeometry(0.002, 0.042, 0.38, 16);
    innerCoreGeo.rotateX(-Math.PI / 2);
    innerCoreGeo.translate(0, 0, -0.19); // Base locked at Z = 0, tip extends to -0.38

    const innerCoreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.95
    });

    const exhaustLeft = new THREE.Mesh(exhaustGeo, exhaustMat);
    exhaustLeft.position.set(-0.49, -0.12, -1.45);
    shipGroup.add(exhaustLeft);

    const innerCoreLeft = new THREE.Mesh(innerCoreGeo, innerCoreMat);
    innerCoreLeft.position.set(-0.49, -0.12, -1.45);
    shipGroup.add(innerCoreLeft);

    const exhaustRight = new THREE.Mesh(exhaustGeo, exhaustMat);
    exhaustRight.position.set(0.49, -0.12, -1.45);
    shipGroup.add(exhaustRight);

    const innerCoreRight = new THREE.Mesh(innerCoreGeo, innerCoreMat);
    innerCoreRight.position.set(0.49, -0.12, -1.45);
    shipGroup.add(innerCoreRight);

    // Subtle engine glow light positioned BEHIND nozzles
    const engineLight = new THREE.PointLight(0x00f0ff, 0.4, 2.5);
    engineLight.position.set(0, -0.12, -1.8);
    shipGroup.add(engineLight);

    // 7. GLTF Asset Loader (Kenney Models)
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

    // Load & Center Player Ship
    gltfLoader.load(
      '/models/space/craft_speederA.glb',
      (gltf) => {
        fallbackShipMesh.visible = false;
        const model = gltf.scene;

        // Apply clean, matte/satin aerospace materials (Bruno Simon style)
        model.traverse((child) => {
          if (child.isMesh && child.material) {
            child.material.metalness = 0.35;
            child.material.roughness = 0.65;
          }
        });

        // Exact geometric centering
        const box = new THREE.Box3().setFromObject(model);
        const center = new THREE.Vector3();
        box.getCenter(center);

        const shipInner = new THREE.Group();
        shipInner.add(model);
        model.position.sub(center); // Centers model at (0,0,0)

        // Rotate 180° so nose faces +Z (flight forward)
        shipInner.rotation.y = Math.PI;
        shipInner.scale.set(1.35, 1.35, 1.35);
        shipGroup.add(shipInner);

        checkAllLoaded();
      },
      undefined,
      () => checkAllLoaded()
    );

    // Load Stargate at Origin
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

    // Celestial Stations
    const stationMeshes = [];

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

      const innerRingGeo = new THREE.TorusGeometry(radius * 0.75, 0.06, 12, 32);
      const innerRing = new THREE.Mesh(innerRingGeo, ringMat);
      innerRing.rotation.x = Math.PI / 2;
      ringGroup.add(innerRing);

      const beaconLight = new THREE.PointLight(color, 10, 24);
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

    // Arka Fincap Vertical Data Laser Beam
    const beamGeo = new THREE.CylinderGeometry(0.12, 0.12, 50, 16);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending
    });
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.position.set(65, 25, -65);
    scene.add(beamMesh);

    // SMB Catalyst Pulsing Plasma Reactor Core
    const coreOrbGeo = new THREE.SphereGeometry(1.6, 24, 24);
    const coreOrbMat = new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending
    });
    const coreOrbMesh = new THREE.Mesh(coreOrbGeo, coreOrbMat);
    coreOrbMesh.position.set(-65, 3.8, 65);
    scene.add(coreOrbMesh);

    // 8. Holographic 3D Signboards (Bruno Simon Styled High-Elevation Waypoints)
    const createHoloBillboard = (title, subtitle, colorHex) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 135;
      const ctx = canvas.getContext('2d');

      // Rounded container
      ctx.fillStyle = 'rgba(6, 11, 25, 0.88)';
      ctx.strokeStyle = colorHex;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(6, 6, 500, 123, 20);
      ctx.fill();
      ctx.stroke();

      // Holographic corner accents
      ctx.fillStyle = colorHex;
      ctx.fillRect(16, 16, 8, 8);
      ctx.fillRect(488, 16, 8, 8);

      // Title
      ctx.fillStyle = colorHex;
      ctx.font = 'bold 30px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, 256, 50);

      // Subtitle
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 20px "Space Grotesk", sans-serif';
      ctx.fillText(subtitle, 256, 92);

      const texture = new THREE.CanvasTexture(canvas);
      const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.95 });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.scale.set(7.8, 2.15, 1);
      return sprite;
    };

    const spitBoard = createHoloBillboard('SPIT MUMBAI CITADEL', '9.53 CGPA • 3rd Rank in University', '#10b981');
    spitBoard.position.set(-65, 10.5, -65);
    scene.add(spitBoard);

    const arkaBoard = createHoloBillboard('ARKA FINCAP LOS RELAY', '20% MTTR Reduction • Pod Analysis', '#06b6d4');
    arkaBoard.position.set(65, 10.5, -65);
    scene.add(arkaBoard);

    const smbBoard = createHoloBillboard('SMB CATALYST AI CORE', 'Smart Cataloging • Vikram Tea', '#8b5cf6');
    smbBoard.position.set(-65, 10.5, 65);
    scene.add(smbBoard);

    const techBoard = createHoloBillboard('TECH ARSENAL BELT', 'Production Microservices & Pipelines', '#f59e0b');
    techBoard.position.set(0, 10.5, -55);
    scene.add(techBoard);

    const nexusBoard = createHoloBillboard('THE COMMAND NEXUS', 'Verified Resume (V13) Vault • Contact', '#38bdf8');
    nexusBoard.position.set(65, 10.5, 65);
    scene.add(nexusBoard);

    // 9. Asteroid Belt (Dedicated to Sector 5 around Z = -55)
    const techTags = [
      'FastAPI', 'Python', 'React', 'Docker', 'PyTorch',
      'PostgreSQL', 'Tailwind', 'OCI Cloud', 'Redis', 'QStash',
      'Kubernetes', 'MongoDB', 'Temporal', 'Blazor', 'TypeScript'
    ];
    const asteroids = [];
    const asteroidCount = 18;

    gltfLoader.load(
      '/models/space/meteor_detailed.glb',
      (gltf) => {
        const baseMeteor = gltf.scene.children[0] || gltf.scene;

        for (let i = 0; i < asteroidCount; i++) {
          const astMesh = baseMeteor.clone();
          const scale = 1.8 + Math.random() * 2.2;
          astMesh.scale.set(scale, scale, scale);

          const angle = (i / asteroidCount) * Math.PI * 2;
          const dist = 14 + (i % 3) * 6;
          const x = Math.cos(angle) * dist * 1.5;
          const z = -55 + Math.sin(angle) * dist;
          const y = 1.0 + Math.random() * 2.5;

          astMesh.position.set(x, y, z);
          scene.add(astMesh);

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
            baseAngle: angle,
            baseDist: dist,
            baseY: y,
            x,
            y,
            z,
            offsetX: 0,
            offsetZ: 0,
            vx: 0,
            vz: 0,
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

    // Collision Sparks
    const sparkCount = 80;
    const sparkGeo = new THREE.BufferGeometry();
    const sparkPositions = new Float32Array(sparkCount * 3);
    const sparkVelocities = new Float32Array(sparkCount * 3);
    const sparkLifetimes = new Float32Array(sparkCount);

    for (let i = 0; i < sparkCount; i++) {
      sparkPositions[i * 3 + 1] = -999;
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

    // 9. Flight Physics State (Ship starts in front of Stargate facing into space)
    const flightState = {
      x: 0,
      z: 4.0,
      vx: 0,
      vz: 6.0,
      yaw: 0,
      roll: 0,
      pitch: 0,
      speed: 6.0
    };

    // Keyboard Listeners
    const keys = {
      forward: false,
      backward: false,
      left: false,
      right: false,
      boost: false
    };

    const handleKeyDown = (e) => {
      initAudio();
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        if (navModeRef.current === 'auto') {
          setNavMode('free');
        }
      }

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

    // Warp Function
    const warpToSector = (targetX, targetZ) => {
      initAudio();
      if (audioCtxRef.current) audioCtxRef.current.playChime();
      triggerSparks(flightState.x, 1.2, flightState.z);

      flightState.x = targetX + 11;
      flightState.z = targetZ + 11;
      flightState.vx = -Math.sin(flightState.yaw) * 3;
      flightState.vz = -Math.cos(flightState.yaw) * 3;
      triggerSparks(flightState.x, 1.2, flightState.z);
    };
    warpToSectorRef.current = warpToSector;

    // Resize Handler
    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // 10. Animation & Flight Loop
    let animId = null;
    const clock = new THREE.Clock();

    const animate = () => {
      const delta = Math.min(clock.getDelta(), 0.08);
      const time = clock.getElapsedTime();

      const isAuto = navModeRef.current === 'auto';
      const touch = touchStateRef.current;

      let throttle = 0;
      let steer = 0;
      let activeBoost = false;

      // ─── AUTOPILOT NAVIGATION ───
      if (isAuto) {
        const targetChapter = chapters[currentChapterRef.current];
        if (targetChapter) {
          let targetX = targetChapter.coord.x;
          let targetZ = targetChapter.coord.z;

          // Safe Aerospace Corridors: curve around obstacles during interplanetary transit
          if (targetChapter.id === 'arka-fincap' && flightState.x < 15 && flightState.z < -25) {
            targetX = 0;
            targetZ = -18; // Sweep southward clear of tech asteroid belt
          } else if (targetChapter.id === 'smb-catalyst' && flightState.x > -15 && flightState.z < 25) {
            targetX = 15;
            targetZ = 12; // Sweep south clear of central Stargate
          }

          const dx = targetX - flightState.x;
          const dz = targetZ - flightState.z;
          const distToTarget = Math.hypot(dx, dz);

          // When docked at station waypoint, smoothly turn nose to face the landmark directly
          let desiredYaw;
          if (distToTarget < 7.0) {
            // Desired heading to face landmark from approach waypoint
            let landmarkX = targetX;
            let landmarkZ = targetZ;
            if (targetChapter.id === 'education') { landmarkX = -65; landmarkZ = -65; }
            else if (targetChapter.id === 'arka-fincap') { landmarkX = 65; landmarkZ = -65; }
            else if (targetChapter.id === 'smb-catalyst') { landmarkX = -65; landmarkZ = 65; }
            else if (targetChapter.id === 'tech-stack') { landmarkX = 0; landmarkZ = -55; }
            else if (targetChapter.id === 'nexus') { landmarkX = 65; landmarkZ = 65; }
            else { landmarkX = 0; landmarkZ = 40; }
            desiredYaw = Math.atan2(landmarkX - flightState.x, landmarkZ - flightState.z);
          } else {
            desiredYaw = Math.atan2(dx, dz);
          }

          let angleDiff = desiredYaw - flightState.yaw;
          while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
          while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

          steer = Math.max(-1.0, Math.min(1.0, angleDiff * 2.8));

          // Alignment dampener: ship only applies high forward thrust once nose is aligned toward waypoint
          const alignment = Math.max(0, Math.cos(angleDiff));

          if (distToTarget > 12.0) {
            throttle = Math.min(1.0, distToTarget / 28.0) * Math.pow(alignment, 1.8);
            activeBoost = distToTarget > 42.0 && Math.abs(angleDiff) < 0.4;
          } else {
            // Smooth braking into docking point
            throttle = (distToTarget - 3.5) * 0.08 * alignment;
            flightState.vx *= 0.88;
            flightState.vz *= 0.88;
          }
        }
      } else {
        // ─── FREE ROAM NAVIGATION ───
        if (keys.forward) throttle += 1.0;
        if (keys.backward) throttle -= 0.6;
        if (keys.left) steer += 1.0;
        if (keys.right) steer -= 1.0;

        if (touch.active) {
          throttle += touch.vectorY;
          steer -= touch.vectorX * 1.2;
        }
        if (touch.brake) throttle -= 0.8;
        activeBoost = keys.boost || touch.boost;
      }

      setIsBoosting(activeBoost);

      // Physics Constants
      const ACCEL = activeBoost ? 72.0 : 36.0;
      const MAX_SPD = activeBoost ? 44.0 : 24.0;
      const TURN_RATE = 3.2;
      const DRAG = 0.945;

      flightState.yaw += steer * TURN_RATE * delta;

      if (throttle > 0.05) {
        flightState.vx += Math.sin(flightState.yaw) * throttle * ACCEL * delta;
        flightState.vz += Math.cos(flightState.yaw) * throttle * ACCEL * delta;
      } else if (throttle < -0.05) {
        flightState.vx += Math.sin(flightState.yaw) * throttle * ACCEL * 0.6 * delta;
        flightState.vz += Math.cos(flightState.yaw) * throttle * ACCEL * 0.6 * delta;
      }

      // Aerodynamic lateral stabilization (cancels drift and prevents sideways sliding)
      const forwardX = Math.sin(flightState.yaw);
      const forwardZ = Math.cos(flightState.yaw);
      const rightX = forwardZ;
      const rightZ = -forwardX;

      const vFwd = flightState.vx * forwardX + flightState.vz * forwardZ;
      let vLat = flightState.vx * rightX + flightState.vz * rightZ;
      const latDamp = isAuto ? 0.72 : 0.86;
      vLat *= Math.pow(latDamp, delta * 60);

      flightState.vx = (forwardX * vFwd + rightX * vLat) * Math.pow(DRAG, delta * 60);
      flightState.vz = (forwardZ * vFwd + rightZ * vLat) * Math.pow(DRAG, delta * 60);

      const curSpeed = Math.hypot(flightState.vx, flightState.vz);
      if (curSpeed > MAX_SPD) {
        const factor = MAX_SPD / curSpeed;
        flightState.vx *= factor;
        flightState.vz *= factor;
      }
      flightState.speed = curSpeed;
      setSpeedKnots(Math.round(curSpeed * 4.2));

      flightState.x += flightState.vx * delta;
      flightState.z += flightState.vz * delta;

      const WORLD_BOUND = 120;
      if (flightState.x > WORLD_BOUND) { flightState.x = WORLD_BOUND; flightState.vx = -flightState.vx * 0.6; }
      if (flightState.x < -WORLD_BOUND) { flightState.x = -WORLD_BOUND; flightState.vx = -flightState.vx * 0.6; }
      if (flightState.z > WORLD_BOUND) { flightState.z = WORLD_BOUND; flightState.vz = -flightState.vz * 0.6; }
      if (flightState.z < -WORLD_BOUND) { flightState.z = -WORLD_BOUND; flightState.vz = -flightState.vz * 0.6; }

      const targetRoll = -steer * 0.42;
      flightState.roll += (targetRoll - flightState.roll) * 0.14;

      const targetPitch = throttle > 0 ? -0.12 : throttle < 0 ? 0.1 : 0;
      flightState.pitch += (targetPitch - flightState.pitch) * 0.14;

      const hoverY = 1.0 + Math.sin(time * 3.6) * 0.12;

      shipGroup.position.set(flightState.x, hoverY, flightState.z);
      shipGroup.rotation.set(flightState.pitch, flightState.yaw, flightState.roll);

      // Jet exhaust scaling (base is anchored at nozzle exit Z=0, flame tip extends backwards along -Z)
      const thrustIntensity = Math.min(1.0, (curSpeed / MAX_SPD) + (throttle > 0 ? 0.35 : 0.0));
      const stretchZ = 0.45 + thrustIntensity * 1.35;
      const stretchRad = 0.8 + thrustIntensity * 0.3;

      exhaustLeft.scale.set(stretchRad, stretchRad, stretchZ);
      exhaustRight.scale.set(stretchRad, stretchRad, stretchZ);
      innerCoreLeft.scale.set(stretchRad * 0.85, stretchRad * 0.85, stretchZ * 1.05);
      innerCoreRight.scale.set(stretchRad * 0.85, stretchRad * 0.85, stretchZ * 1.05);

      exhaustMat.color.setHex(activeBoost ? 0xf59e0b : 0x00f0ff);
      innerCoreMat.color.setHex(activeBoost ? 0xfff7ed : 0xffffff);
      engineLight.color.setHex(activeBoost ? 0xf59e0b : 0x00f0ff);
      engineLight.intensity = 0.3 + thrustIntensity * 0.9;

      // Audio engine modulation
      if (audioCtxRef.current && !isMuted) {
        const { engineOsc, engineFilter, engineGain } = audioCtxRef.current;
        const targetFreq = 42 + curSpeed * 4.5 + (activeBoost ? 45 : 0);
        engineOsc.frequency.setTargetAtTime(targetFreq, audioCtxRef.current.ctx.currentTime, 0.08);
        engineFilter.frequency.setTargetAtTime(120 + curSpeed * 15, audioCtxRef.current.ctx.currentTime, 0.08);
        engineGain.gain.setTargetAtTime(0.035 + (curSpeed / MAX_SPD) * 0.06, audioCtxRef.current.ctx.currentTime, 0.08);
      }

      // 1. Static Celestial Station Obstacle Collisions (Anti-penetration & Elastic Rebound)
      const staticObstacles = [
        { x: 0, z: -8, radius: 5.5 },     // Stargate Complex
        { x: -65, z: -65, radius: 11.5 }, // SPIT Citadel Hangar (true geometry bounds)
        { x: 65, z: -65, radius: 9.5 },   // Arka Telecom Dish Relay
        { x: -65, z: 65, radius: 9.5 },   // SMB AI Generator Core
        { x: 65, z: 65, radius: 11.0 }    // Command Nexus Platform
      ];

      const shipColRadius = 1.6;

      for (let i = 0; i < staticObstacles.length; i++) {
        const obs = staticObstacles[i];
        const dx = flightState.x - obs.x;
        const dz = flightState.z - obs.z;
        const dist = Math.hypot(dx, dz);
        const minDist = obs.radius + shipColRadius;

        if (dist < minDist && dist > 0.001) {
          const overlap = minDist - dist;
          const nx = dx / dist;
          const nz = dz / dist;

          // Push ship out immediately to eliminate clipping
          flightState.x += nx * overlap;
          flightState.z += nz * overlap;

          // Normal velocity check
          const vDotN = flightState.vx * nx + flightState.vz * nz;
          if (vDotN < 0) {
            const bounce = 1.35;
            flightState.vx -= nx * vDotN * bounce;
            flightState.vz -= nz * vDotN * bounce;

            triggerSparks(flightState.x, hoverY, flightState.z);
            if (audioCtxRef.current && !isMuted) audioCtxRef.current.playThud();
          }
        }
      }

      // 2. Asteroid Obstacle Revolving Orbit & Momentum Transfer
      for (let i = 0; i < asteroids.length; i++) {
        const ast = asteroids[i];

        // Smooth orbital revolution around (0, -55) in Sector 5
        const curAngle = ast.baseAngle + time * 0.035;
        const orbitX = Math.cos(curAngle) * ast.baseDist * 1.5;
        const orbitZ = -55 + Math.sin(curAngle) * ast.baseDist;

        // Dynamic collision offset decays smoothly with spring dampening
        ast.offsetX += ast.vx * delta;
        ast.offsetZ += ast.vz * delta;
        ast.vx *= Math.pow(0.90, delta * 60);
        ast.vz *= Math.pow(0.90, delta * 60);
        ast.offsetX *= Math.pow(0.94, delta * 60);
        ast.offsetZ *= Math.pow(0.94, delta * 60);

        ast.x = orbitX + ast.offsetX;
        ast.z = orbitZ + ast.offsetZ;
        ast.y = ast.baseY + Math.sin(time * 2.0 + i) * 0.25;

        ast.mesh.position.set(ast.x, ast.y, ast.z);
        ast.mesh.rotation.x += ast.rotSpeedX;
        ast.mesh.rotation.y += ast.rotSpeedY;
        ast.sprite.position.set(ast.x, ast.y + ast.radius + 1.2, ast.z);

        const dx = flightState.x - ast.x;
        const dz = flightState.z - ast.z;
        const distToShip = Math.hypot(dx, dz);
        const minDist = ast.radius + shipColRadius;

        if (distToShip < minDist && distToShip > 0.001) {
          const overlap = minDist - distToShip;
          const nx = dx / distToShip;
          const nz = dz / distToShip;

          // Push ship & asteroid apart (prevents sticking / clipping)
          flightState.x += nx * overlap * 0.7;
          flightState.z += nz * overlap * 0.7;
          ast.offsetX -= nx * overlap * 0.3;
          ast.offsetZ -= nz * overlap * 0.3;

          const relVx = flightState.vx - ast.vx;
          const relVz = flightState.vz - ast.vz;
          const vDotN = relVx * nx + relVz * nz;

          if (vDotN < 0) {
            const restitution = 1.4;
            const impulse = -(1 + restitution) * vDotN;

            flightState.vx += nx * impulse * 0.65;
            flightState.vz += nz * impulse * 0.65;
            ast.vx -= nx * impulse * 0.45;
            ast.vz -= nz * impulse * 0.45;

            triggerSparks(flightState.x, hoverY, flightState.z);
            if (audioCtxRef.current && !isMuted) audioCtxRef.current.playThud();
          }
        }
      }

      // Spark particles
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

      // Station rotation & proximity
      for (let i = 0; i < stationMeshes.length; i++) {
        stationMeshes[i].ringMesh.rotation.z += 0.008;
        stationMeshes[i].innerRing.rotation.z -= 0.015;
      }
      coreOrbMesh.scale.setScalar(1.0 + Math.sin(time * 4.0) * 0.08);
      beamMat.opacity = 0.45 + Math.sin(time * 5.0) * 0.15;

      if (!isAuto) {
        let detectedStation = null;
        for (let i = 0; i < chapters.length; i++) {
          const ch = chapters[i];
          const dist = Math.hypot(flightState.x - ch.coord.x, flightState.z - ch.coord.z);
          if (dist < 14.0) {
            detectedStation = ch;
          }
        }
        setActiveStation(detectedStation);
      }

      // 11. ENHANCED HIGH-PRECISION CHASE CAMERA (Bruno Simon Inspired Flight Dynamics)
      const speedRatio = curSpeed / MAX_SPD;

      // Dynamic Speed-Based FOV (Speed Warp effect when accelerating / hyper-boosting)
      const targetFov = (mobile ? 48 : 42) + speedRatio * 8.0 + (activeBoost ? 5.0 : 0);
      camera.fov += (targetFov - camera.fov) * 0.08;
      camera.updateProjectionMatrix();

      // Damped dynamic chase coordinates behind vessel
      const camDistance = (mobile ? 19.5 : 15.0) + speedRatio * 3.5;
      const camHeight = (mobile ? 7.2 : 5.8) + speedRatio * 1.4;
      const targetCamX = flightState.x - Math.sin(flightState.yaw) * camDistance;
      const targetCamZ = flightState.z - Math.cos(flightState.yaw) * camDistance;
      const targetCamY = hoverY + camHeight;

      camera.position.x += (targetCamX - camera.position.x) * 0.085;
      camera.position.y += (targetCamY - camera.position.y) * 0.085;
      camera.position.z += (targetCamZ - camera.position.z) * 0.085;

      // Obstacle penetration guard for chase camera (guarantees camera never clips inside buildings)
      for (let i = 0; i < staticObstacles.length; i++) {
        const obs = staticObstacles[i];
        const camDx = camera.position.x - obs.x;
        const camDz = camera.position.z - obs.z;
        const camDist = Math.hypot(camDx, camDz);
        const minCamDist = obs.radius + 3.5;
        if (camDist < minCamDist && camDist > 0.001) {
          const push = minCamDist - camDist;
          camera.position.x += (camDx / camDist) * push;
          camera.position.z += (camDz / camDist) * push;
          camera.position.y = Math.max(camera.position.y, 8.0);
        }
      }

      // Camera banking coupling (subtle cinematic cockpit roll with flight roll)
      camera.rotation.z = -flightState.roll * 0.18;

      // Dynamic forward lookAt framing
      const lookAheadDist = 5.0 + speedRatio * 2.5;
      camera.lookAt(
        flightState.x + Math.sin(flightState.yaw) * lookAheadDist,
        hoverY - 0.45,
        flightState.z + Math.cos(flightState.yaw) * lookAheadDist
      );

      starField.rotation.y = time * 0.002;
      renderer.render(scene, camera);

      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    const handleVisibility = () => {
      if (document.hidden) {
        if (animId) cancelAnimationFrame(animId);
      } else {
        clock.start();
        animId = requestAnimationFrame(animate);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);

      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isMuted]);

  // Mobile Touch Handlers
  const handleJoystickStart = (e) => {
    initAudio();
    if (navMode === 'auto') setNavMode('free');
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

    touchStateRef.current.vectorX = (Math.cos(angle) * dist) / maxRadius;
    touchStateRef.current.vectorY = (-Math.sin(angle) * dist) / maxRadius;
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

  const activeTourChapter = chapters[currentChapter];

  return (
    <div
      className="relative w-screen h-screen overflow-hidden select-none bg-[#02040a] text-slate-100 font-sans"
      style={{ fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* 3D WebGL Canvas */}
      <div ref={mountRef} className="absolute inset-0 z-0" />

      {/* Loading Overlay */}
      {!isLoaded && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#02040a]/95 backdrop-blur-md">
          <div className="flex items-center gap-3 text-cyan-400 font-mono text-sm tracking-widest animate-pulse mb-3">
            <Rocket size={20} className="animate-bounce" />
            <span>INITIALIZING 4K GUIDED ODYSSEY...</span>
          </div>
          <div className="w-64 h-1.5 bg-slate-800 rounded-full overflow-hidden border border-cyan-500/30">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 via-sky-400 to-indigo-500 transition-all duration-300"
              style={{ width: `${Math.max(15, loadingProgress)}%` }}
            />
          </div>
          <p className="text-slate-500 text-xs mt-3 font-mono">Loading 3D Models & Trajectory Engine...</p>
        </div>
      )}

      {/* ═════ Top HUD Navigation Bar ═════ */}
      <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-3 sm:px-8 py-2.5 sm:py-3 backdrop-blur-md bg-slate-950/75 border-b border-slate-800/80">
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="/"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold no-underline border border-slate-700 bg-slate-900/80 text-slate-200 hover:border-cyan-400 hover:text-cyan-300 shadow-md transition-all active:scale-95"
          >
            <ArrowLeft size={15} />
            <span className="hidden sm:inline">Main Portfolio</span>
          </a>

          {/* DUAL MODE SWITCHER: AUTO-PLAY TOUR vs FREE ROAM */}
          <div className="flex items-center p-0.5 sm:p-1 rounded-xl border border-slate-700 bg-slate-900/90 shadow-inner">
            <button
              onClick={() => {
                setNavMode('auto');
                setIsTourPlaying(true);
                setTourTimeLeft(8);
              }}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs font-semibold transition-all ${
                navMode === 'auto'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Play size={12} className={navMode === 'auto' ? 'fill-white' : ''} />
              <span>Auto Tour</span>
            </button>
            <button
              onClick={() => setNavMode('free')}
              className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs font-semibold transition-all ${
                navMode === 'free'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Rocket size={12} />
              <span>Free Roam</span>
            </button>
          </div>
        </div>

        {/* Center: Tour Chapter Timeline Selector (Desktop) */}
        <div className="hidden xl:flex items-center gap-1 p-1 rounded-xl border border-slate-800 bg-slate-950/80 text-xs">
          {chapters.map((ch, idx) => (
            <button
              key={ch.id}
              onClick={() => {
                setCurrentChapter(idx);
                setTourTimeLeft(9);
                if (navMode === 'free') {
                  warpToSectorRef.current && warpToSectorRef.current(ch.coord.x, ch.coord.z);
                }
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                currentChapter === idx
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {idx === 0 ? '01 Intro' : idx === 1 ? '02 Education' : idx === 2 ? '03 Arka LOS' : idx === 3 ? '04 SMB AI' : idx === 4 ? '05 Tech' : '06 Nexus'}
            </button>
          ))}
        </div>

        {/* Right: Audio FX & Fullscreen (Iso/Top removed to focus purely on high-grade cinematic Chase camera) */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={toggleSound}
            className={`p-1.5 sm:p-2 rounded-xl border transition-all ${
              !isMuted ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'bg-slate-900/80 border-slate-700/60 text-slate-400 hover:text-white'
            }`}
            title={isMuted ? 'Enable Sound FX' : 'Mute Sound'}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>

          <button
            onClick={toggleFullscreen}
            className="hidden sm:flex p-2 rounded-xl border border-slate-700/60 bg-slate-900/80 text-slate-300 hover:text-white transition-all"
            title="Toggle Fullscreen"
          >
            <Maximize2 size={16} />
          </button>
        </div>
      </header>

      {/* Flight Telemetry Dashboard (Desktop only, ultra-translucent 20% glass) */}
      <div className="hidden sm:flex absolute top-18 left-8 z-10 flex-col gap-1 p-2.5 rounded-xl border border-slate-800/40 bg-slate-950/20 backdrop-blur-md text-xs font-mono shadow-md">
        <div className="flex items-center justify-between gap-4 text-slate-400">
          <span>MODE:</span>
          <span className={navMode === 'auto' ? 'text-cyan-400 font-bold' : 'text-amber-400 font-bold'}>
            {navMode === 'auto' ? 'AUTOPILOT TOUR' : 'FREE ROAM'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 text-slate-400">
          <span>VELOCITY:</span>
          <span className="text-white font-bold">{speedKnots} KTS</span>
        </div>
      </div>

      {/* ═════ AUTOPILOT TOUR CONTROLLER & DYNAMIC SIDE CARD ═════ */}
      {/* Ultra-translucent 20% glass, dynamic alternating position (left/right) per chapter so the background and ship remain visible */}
      {navMode === 'auto' && activeTourChapter && (
        <div
          className={`absolute z-20 transition-all duration-700 ease-in-out bottom-3 left-3 right-3 sm:bottom-6 sm:w-[430px] sm:max-w-[430px] ${
            dynamicSide === 'left' ? 'sm:left-6 sm:right-auto' : 'sm:right-6 sm:left-auto'
          }`}
        >
          <div className="p-4 sm:p-5 rounded-2xl border border-cyan-500/20 bg-slate-950/20 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.35)] relative overflow-hidden transition-all duration-500">
            <div
              className="absolute top-0 left-0 right-0 h-1 transition-all duration-500"
              style={{ background: activeTourChapter.color }}
            />

            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border text-white flex-shrink-0"
                  style={{
                    backgroundColor: `${activeTourChapter.color}15`,
                    borderColor: `${activeTourChapter.color}40`
                  }}
                >
                  <activeTourChapter.icon size={20} style={{ color: activeTourChapter.color }} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono tracking-widest uppercase text-cyan-400">
                      {activeTourChapter.badge}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border border-slate-700/50 bg-slate-900/40 text-slate-300">
                      {currentChapter + 1} / {chapters.length}
                    </span>
                  </div>
                  <h2 className="text-sm sm:text-base font-bold text-white mt-0.5 line-clamp-1">
                    {activeTourChapter.title}
                  </h2>
                </div>
              </div>

              {/* Action Controls: Dock flip, Minimize, Free Flight */}
              <div className="flex items-center gap-1">
                {/* Flip Dock Side (Desktop only) */}
                <button
                  onClick={() => setUserPreferredSide(dynamicSide === 'left' ? 'right' : 'left')}
                  className="hidden sm:flex p-1.5 rounded-lg border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 text-xs transition-all"
                  title={`Dock to ${dynamicSide === 'left' ? 'right' : 'left'} side`}
                >
                  {dynamicSide === 'left' ? <ArrowRightToLine size={13} /> : <ArrowLeftToLine size={13} />}
                </button>

                {/* Minimize / Expand Toggle */}
                <button
                  onClick={() => setIsCardMinimized(!isCardMinimized)}
                  className="p-1.5 rounded-lg border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-white text-xs transition-all"
                  title={isCardMinimized ? 'Expand details' : 'Minimize card'}
                >
                  {isCardMinimized ? <Maximize2 size={13} /> : <Minimize2 size={13} />}
                </button>

                {/* Switch to Free Roam */}
                <button
                  onClick={() => setNavMode('free')}
                  className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-amber-400 hover:border-amber-400 text-xs font-medium transition-all"
                  title="Take manual flight controls"
                >
                  <Rocket size={12} />
                  <span className="hidden sm:inline">Fly</span>
                </button>
              </div>
            </div>

            {/* Minimized View: Ultra-Compact One-Liner */}
            {isCardMinimized ? (
              <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setCurrentChapter((prev) => (prev > 0 ? prev - 1 : chapters.length - 1));
                      setTourTimeLeft(9);
                    }}
                    className="p-1 rounded-md border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-white"
                    title="Previous Chapter"
                  >
                    <SkipBack size={12} />
                  </button>
                  <button
                    onClick={() => setIsTourPlaying(!isTourPlaying)}
                    className="flex items-center gap-1 px-2 py-1 rounded-md border border-cyan-500/30 bg-cyan-500/15 text-cyan-300 text-xs font-semibold"
                  >
                    {isTourPlaying ? <Pause size={11} /> : <Play size={11} className="fill-current" />}
                    <span>{isTourPlaying ? `${tourTimeLeft}s` : 'Paused'}</span>
                  </button>
                  <button
                    onClick={() => {
                      setCurrentChapter((prev) => (prev + 1) % chapters.length);
                      setTourTimeLeft(9);
                    }}
                    className="p-1 rounded-md border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-white"
                    title="Next Chapter"
                  >
                    <SkipForward size={12} />
                  </button>
                </div>

                <a
                  href={profile.resume}
                  download={profile.resumeFilename || 'Mohit_Bellwani_Resume_V13.pdf'}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold no-underline border border-slate-700/50 bg-slate-800/40 text-slate-200 hover:border-cyan-400 hover:text-cyan-300 transition-all"
                >
                  <Download size={11} />
                  <span>Resume</span>
                </a>
              </div>
            ) : (
              <>
                {/* Subtitle & Description */}
                <p className="text-xs font-semibold text-cyan-300 mt-1.5 line-clamp-1">{activeTourChapter.subtitle}</p>
                <p className={`text-xs text-slate-300 mt-1 leading-relaxed ${mobileExpanded ? 'block' : 'hidden sm:block'}`}>
                  {activeTourChapter.desc}
                </p>

                {/* Metrics */}
                <div className={`mt-2.5 pt-2 border-t border-slate-800/60 space-y-1 ${mobileExpanded ? 'block' : 'hidden sm:block'}`}>
                  {activeTourChapter.metrics.map((metric, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-300">
                      <CheckCircle2 size={13} className="text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span>{metric}</span>
                    </div>
                  ))}
                </div>

                {/* Mobile Expand / Collapse Chevron */}
                <button
                  onClick={() => setMobileExpanded(!mobileExpanded)}
                  className="sm:hidden w-full mt-2 py-1 flex items-center justify-center gap-1 text-[11px] text-slate-400 hover:text-cyan-300 border-t border-slate-800/60"
                >
                  <span>{mobileExpanded ? 'Hide Details' : 'View Achievements'}</span>
                  {mobileExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </button>

                {/* Controls Bar */}
                <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => {
                        setCurrentChapter((prev) => (prev > 0 ? prev - 1 : chapters.length - 1));
                        setTourTimeLeft(9);
                      }}
                      className="p-1.5 rounded-lg border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-white"
                      title="Previous Chapter"
                    >
                      <SkipBack size={14} />
                    </button>

                    <button
                      onClick={() => setIsTourPlaying(!isTourPlaying)}
                      className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 text-xs font-semibold"
                    >
                      {isTourPlaying ? <Pause size={13} /> : <Play size={13} className="fill-current" />}
                      <span>{isTourPlaying ? `${tourTimeLeft}s` : 'Paused'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setCurrentChapter((prev) => (prev + 1) % chapters.length);
                        setTourTimeLeft(9);
                      }}
                      className="p-1.5 rounded-lg border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-white"
                      title="Next Chapter"
                    >
                      <SkipForward size={14} />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5 ml-auto">
                    <a
                      href={profile.resume}
                      download={profile.resumeFilename || 'Mohit_Bellwani_Resume_V13.pdf'}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold no-underline border border-slate-700/50 bg-slate-800/40 text-slate-200 hover:border-cyan-400 hover:text-cyan-300 transition-all"
                    >
                      <Download size={13} />
                      <span>Resume (V13)</span>
                    </a>

                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg border border-slate-700/50 bg-slate-800/40 text-slate-300 hover:text-white transition-all"
                      title="LinkedIn Profile"
                    >
                      <Linkedin size={14} />
                    </a>

                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg border border-slate-700/50 bg-slate-800/40 text-slate-300 hover:text-white transition-all"
                      title="GitHub Profile"
                    >
                      <Github size={14} />
                    </a>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* ═════ FREE ROAM MODE CONTROLS ═════ */}
      {navMode === 'free' && (
        <>
          {/* Desktop Controls (Centered Bottom Floating Pill) */}
          {!isMobile && (
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 p-2.5 px-4 rounded-full border border-slate-700/40 bg-slate-950/25 backdrop-blur-md text-xs font-mono text-slate-300 flex items-center gap-4 shadow-lg pointer-events-auto">
              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded border border-slate-700/60 bg-slate-800/60 text-slate-200">W</span>
                <span className="px-1.5 py-0.5 rounded border border-slate-700/60 bg-slate-800/60 text-slate-200">A</span>
                <span className="px-1.5 py-0.5 rounded border border-slate-700/60 bg-slate-800/60 text-slate-200">S</span>
                <span className="px-1.5 py-0.5 rounded border border-slate-700/60 bg-slate-800/60 text-slate-200">D</span>
                <span className="text-slate-300 ml-1">Fly & Steer</span>
              </div>
              <div className="flex items-center gap-1.5 border-l border-slate-700/60 pl-4">
                <span className="px-2 py-0.5 rounded border border-slate-700/60 bg-slate-800/60 text-slate-200">SPACE</span>
                <span className="text-amber-400 font-bold">Hyper-Boost</span>
              </div>
              <button
                onClick={() => {
                  setNavMode('auto');
                  setIsTourPlaying(true);
                  setTourTimeLeft(8);
                }}
                className="ml-2 text-cyan-400 hover:underline font-sans font-medium"
              >
                Resume Tour →
              </button>
            </div>
          )}

          {/* Mobile Joystick & Boost */}
          {isMobile && (
            <>
              <div
                onTouchStart={handleJoystickStart}
                onTouchMove={handleJoystickMove}
                onTouchEnd={handleJoystickEnd}
                className="absolute bottom-6 left-6 z-30 w-28 h-28 rounded-full border-2 border-cyan-500/30 bg-slate-950/40 backdrop-blur-md flex items-center justify-center touch-none"
              >
                <div className="w-10 h-10 rounded-full bg-cyan-400/40 border border-cyan-400 animate-pulse pointer-events-none" />
                <span className="absolute -top-5 text-[9px] font-mono text-cyan-400">TOUCH TO FLY</span>
              </div>

              <div className="absolute bottom-6 right-6 z-30 flex flex-col gap-2.5">
                <button
                  onTouchStart={() => (touchStateRef.current.boost = true)}
                  onTouchEnd={() => (touchStateRef.current.boost = false)}
                  className="w-14 h-14 rounded-full border-2 border-amber-400/60 bg-amber-500/20 text-amber-300 font-bold text-xs flex flex-col items-center justify-center active:scale-95 shadow-[0_0_15px_rgba(245,158,11,0.25)]"
                >
                  <Zap size={16} />
                  <span>BOOST</span>
                </button>
                <button
                  onTouchStart={() => (touchStateRef.current.brake = true)}
                  onTouchEnd={() => (touchStateRef.current.brake = false)}
                  className="w-14 h-14 rounded-full border-2 border-red-500/40 bg-red-500/15 text-red-300 font-bold text-xs flex items-center justify-center active:scale-95"
                >
                  BRAKE
                </button>
              </div>
            </>
          )}

          {/* Station Proximity Modal in Free Roam (Ultra-translucent 20% glass, docked to side) */}
          {activeStation && (
            <div
              className={`absolute z-20 transition-all duration-700 ease-in-out bottom-3 left-3 right-3 sm:bottom-6 sm:w-[430px] sm:max-w-[430px] ${
                dynamicSide === 'left' ? 'sm:left-6 sm:right-auto' : 'sm:right-6 sm:left-auto'
              }`}
            >
              <div className="p-4 sm:p-5 rounded-2xl border border-cyan-500/20 bg-slate-950/20 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.35)] relative overflow-hidden">
                <div
                  className="absolute top-0 left-0 right-0 h-1"
                  style={{ background: activeStation.color }}
                />

                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center border text-white"
                      style={{
                        backgroundColor: `${activeStation.color}15`,
                        borderColor: `${activeStation.color}40`
                      }}
                    >
                      <activeStation.icon size={20} style={{ color: activeStation.color }} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono tracking-widest uppercase text-cyan-400">
                          {activeStation.badge}
                        </span>
                      </div>
                      <h2 className="text-sm sm:text-base font-bold text-white mt-0.5 line-clamp-1">
                        {activeStation.title}
                      </h2>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setUserPreferredSide(dynamicSide === 'left' ? 'right' : 'left')}
                      className="hidden sm:flex p-1 rounded-lg border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-cyan-300"
                      title="Dock to opposite side"
                    >
                      {dynamicSide === 'left' ? <ArrowRightToLine size={13} /> : <ArrowLeftToLine size={13} />}
                    </button>
                    <button
                      onClick={() => setActiveStation(null)}
                      className="p-1 rounded-lg border border-slate-700/50 bg-slate-900/40 text-slate-400 hover:text-white"
                      title="Dismiss"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>

                <p className="text-xs font-semibold text-cyan-300 mt-1.5">{activeStation.subtitle}</p>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">{activeStation.desc}</p>

                <div className="mt-2.5 pt-2 border-t border-slate-800/60 space-y-1">
                  {activeStation.metrics.map((metric, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-300">
                      <CheckCircle2 size={13} className="text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span>{metric}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-400 font-mono hidden sm:inline">
                    DOCK ENGAGED • ELEVATION HOLD
                  </span>

                  <div className="flex items-center gap-2 ml-auto">
                    <a
                      href={profile.resume}
                      download={profile.resumeFilename || 'Mohit_Bellwani_Resume_V13.pdf'}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold no-underline border border-slate-700/50 bg-slate-800/40 text-slate-200 hover:border-cyan-400 hover:text-cyan-300 transition-all"
                    >
                      <Download size={13} />
                      <span>Resume (V13)</span>
                    </a>

                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg border border-slate-700/50 bg-slate-800/40 text-slate-300 hover:text-white transition-all"
                      title="LinkedIn Profile"
                    >
                      <Linkedin size={14} />
                    </a>

                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg border border-slate-700/50 bg-slate-800/40 text-slate-300 hover:text-white transition-all"
                      title="GitHub Profile"
                    >
                      <Github size={14} />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
