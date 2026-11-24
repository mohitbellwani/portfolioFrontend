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
  Download,
  Linkedin,
  Github,
  Maximize2,
  Minimize2,
  ArrowRightToLine,
  ArrowLeftToLine,
  Shield,
  GraduationCap,
  Sparkles,
  Rocket,
  Layers,
  CheckCircle2,
  ChevronUp,
  ChevronDown,
  Navigation
} from 'lucide-react';
import { INITIAL_RESUME_DATA } from '../data/resumeData';

/**
 * Portfolio4KJourney
 *
 * Designed 4K Aerospace Career Odyssey.
 * - Dedicated 3D Landing Platforms at each station.
 * - Precision Docking State Machine: Ship actually lifts off, cruises along corridors,
 *   approaches, and lands ON the platform deck before the chapter card is presented.
 * - Non-intrusive flight transit HUD during interplanetary travel.
 * - Pure cinematic Chase camera with safe building clearance.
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

  // Docking State: true when vessel is rested ON a landing platform
  const [isDocked, setIsDocked] = useState(true);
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
  const landNowRef = useRef(null);
  const currentChapterRef = useRef(0);
  const isTourPlayingRef = useRef(true);
  const navModeRef = useRef('auto');
  const isDockedRef = useRef(true);

  useEffect(() => {
    currentChapterRef.current = currentChapter;
  }, [currentChapter]);

  useEffect(() => {
    isTourPlayingRef.current = isTourPlaying;
  }, [isTourPlaying]);

  useEffect(() => {
    navModeRef.current = navMode;
  }, [navMode]);

  useEffect(() => {
    isDockedRef.current = isDocked;
  }, [isDocked]);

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

  // Tour Chapters & Landing Platform Waypoints (Dedicated Landing Platform Coordinates)
  const chapters = useMemo(
    () => [
      {
        id: 'prologue',
        title: 'Mohit Bellwani',
        subtitle: 'Applied AI Engineer & Application Support Specialist',
        coord: { x: 0, z: 6, yaw: 0 }, // Launch Pad Alpha at Stargate
        facilityCoord: { x: 0, z: -12 },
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
        coord: { x: -48, z: -48, yaw: -Math.PI * 0.75 }, // Landing Platform 1 facing Citadel (-68, -68)
        facilityCoord: { x: -68, z: -68 },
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
        coord: { x: 48, z: -48, yaw: Math.PI * 0.75 }, // Landing Platform 2 facing Dish (68, -68)
        facilityCoord: { x: 68, z: -68 },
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
        coord: { x: -48, z: 48, yaw: -Math.PI * 0.25 }, // Landing Platform 3 facing Plasma Generator (-68, 68)
        facilityCoord: { x: -68, z: 68 },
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
        coord: { x: 0, z: -30, yaw: Math.PI }, // Orbital Observation Deck facing rotating Tech Asteroids (0, -58)
        facilityCoord: { x: 0, z: -58 },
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
        coord: { x: 48, z: 48, yaw: Math.PI * 0.25 }, // Landing Platform 5 facing Nexus Command Pad (68, 68)
        facilityCoord: { x: 68, z: 68 },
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
    ],
    []
  );

  // Dynamic Side Positioning & Opacity Management
  const [userPreferredSide, setUserPreferredSide] = useState(null); // 'left' | 'right' | null
  const [isCardMinimized, setIsCardMinimized] = useState(false);

  // Dynamic side calculation:
  // In Auto Tour: alternate left/right across chapters so the card never obstructs the landed ship or background landmark
  const dynamicSide = useMemo(() => {
    if (userPreferredSide) return userPreferredSide;
    if (navMode === 'auto') {
      return currentChapter % 2 === 0 ? 'left' : 'right';
    }
    if (activeStation) {
      return activeStation.coord.x < 0 ? 'right' : 'left';
    }
    return 'left';
  }, [userPreferredSide, navMode, currentChapter, activeStation]);

  useEffect(() => {
    setUserPreferredSide(null);
    setMobileExpanded(false);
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

  // Dwell Countdown Timer (Only runs when vessel is safely docked on the platform!)
  useEffect(() => {
    if (navMode !== 'auto' || !isTourPlaying || !isDocked) return;

    const timer = setInterval(() => {
      setTourTimeLeft((prev) => {
        if (prev <= 1) {
          // Liftoff and navigate to next chapter!
          setIsDocked(false);
          setCurrentChapter((curr) => (curr + 1) % chapters.length);
          return 8;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [navMode, isTourPlaying, isDocked, chapters.length]);

  // Main Three.js Scene Setup
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMob = width < 768;
    setIsMobile(isMob);

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02040a);
    scene.fog = new THREE.FogExp2(0x02040a, 0.005);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 800);
    camera.position.set(0, 16, 24);

    // 2. WebGL Renderer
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

    const dpr = isMob ? Math.min(window.devicePixelRatio || 1, 1.75) : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    container.appendChild(renderer.domElement);

    // 3. Cosmic Lighting
    const ambientLight = new THREE.AmbientLight(0x1e293b, 1.6);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 2.0);
    sunLight.position.set(-50, 75, 40);
    scene.add(sunLight);

    const nebulaFill = new THREE.DirectionalLight(0x38bdf8, 0.8);
    nebulaFill.position.set(50, -20, -40);
    scene.add(nebulaFill);

    // 4. Starfield & Cosmic Dust
    const starCount = isMob ? 1400 : 2800;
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
      size: isMob ? 1.6 : 2.2,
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

    // 5. The Player Vessel
    const shipGroup = new THREE.Group();
    shipGroup.position.set(0, 0.72, 6);
    scene.add(shipGroup);

    // Fallback procedural hull
    const shipBodyGeo = new THREE.ConeGeometry(0.85, 2.6, 5);
    shipBodyGeo.rotateX(Math.PI / 2);
    const fallbackShipMesh = new THREE.Mesh(
      shipBodyGeo,
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.35 })
    );
    shipGroup.add(fallbackShipMesh);

    // Dual Flush-Mounted Rear Plasma Thrusters
    const exhaustGeo = new THREE.CylinderGeometry(0.005, 0.075, 0.55, 16);
    exhaustGeo.rotateX(-Math.PI / 2);
    exhaustGeo.translate(0, 0, -0.275);

    const exhaustMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.85
    });

    const innerCoreGeo = new THREE.CylinderGeometry(0.002, 0.042, 0.38, 16);
    innerCoreGeo.rotateX(-Math.PI / 2);
    innerCoreGeo.translate(0, 0, -0.19);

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

    const engineLight = new THREE.PointLight(0x00f0ff, 0.4, 2.5);
    engineLight.position.set(0, -0.12, -1.8);
    shipGroup.add(engineLight);

    // 6. DEDICATED 3D LANDING PLATFORMS (Physical Landing Facilities)
    const landingPads = [];

    const createLandingPlatform = (x, z, colorHex, label) => {
      const padGroup = new THREE.Group();
      padGroup.position.set(x, 0, z);

      // Elevated octagonal landing pad deck
      const deckGeo = new THREE.CylinderGeometry(7.0, 7.4, 0.45, 8);
      const deckMat = new THREE.MeshStandardMaterial({
        color: 0x0a0f1d,
        metalness: 0.85,
        roughness: 0.25
      });
      const deckMesh = new THREE.Mesh(deckGeo, deckMat);
      deckMesh.position.y = 0.225;
      padGroup.add(deckMesh);

      // Outer safety trim
      const trimGeo = new THREE.TorusGeometry(6.9, 0.08, 8, 8);
      const trimMat = new THREE.MeshBasicMaterial({ color: 0x334155 });
      const trimMesh = new THREE.Mesh(trimGeo, trimMat);
      trimMesh.rotation.x = Math.PI / 2;
      trimMesh.position.y = 0.46;
      padGroup.add(trimMesh);

      // Primary glowing perimeter ring
      const ringGeo = new THREE.TorusGeometry(5.2, 0.12, 16, 48);
      const ringMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        emissive: colorHex,
        emissiveIntensity: 2.2,
        roughness: 0.1,
        metalness: 0.9
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      ringMesh.position.y = 0.48;
      padGroup.add(ringMesh);

      // Inner approach guide circle
      const innerRingGeo = new THREE.TorusGeometry(2.8, 0.06, 12, 32);
      const innerRing = new THREE.Mesh(innerRingGeo, ringMat);
      innerRing.rotation.x = Math.PI / 2;
      innerRing.position.y = 0.48;
      padGroup.add(innerRing);

      // Illuminated Landing "H" Decal
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 256, 256);
      ctx.strokeStyle = `#${colorHex.toString(16).padStart(6, '0')}`;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(128, 128, 100, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = `#${colorHex.toString(16).padStart(6, '0')}`;
      ctx.font = 'bold 84px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('H', 128, 128);

      const decalTexture = new THREE.CanvasTexture(canvas);
      const decalMat = new THREE.MeshBasicMaterial({
        map: decalTexture,
        transparent: true,
        opacity: 0.85
      });
      const decalMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4), decalMat);
      decalMesh.rotation.x = -Math.PI / 2;
      decalMesh.position.y = 0.49;
      padGroup.add(decalMesh);

      // 4 corner approach beacons
      const lightAngles = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];
      lightAngles.forEach((a) => {
        const lx = Math.cos(a) * 6.0;
        const lz = Math.sin(a) * 6.0;
        const markerGeo = new THREE.CylinderGeometry(0.12, 0.18, 0.35, 8);
        const markerMat = new THREE.MeshBasicMaterial({ color: colorHex });
        const marker = new THREE.Mesh(markerGeo, markerMat);
        marker.position.set(lx, 0.48, lz);
        padGroup.add(marker);
      });

      // Ambient Beacon Light illuminating landed ship
      const beaconLight = new THREE.PointLight(colorHex, 6, 20);
      beaconLight.position.set(0, 3.2, 0);
      padGroup.add(beaconLight);

      scene.add(padGroup);
      landingPads.push({ x, z, ringMesh, innerRing, label, colorHex });
      return padGroup;
    };

    // Instantiate physical platforms
    createLandingPlatform(0, 6, 0x38bdf8, '01 LAUNCH ALPHA');
    createLandingPlatform(-48, -48, 0x10b981, '02 CITADEL PAD');
    createLandingPlatform(48, -48, 0x06b6d4, '03 RELAY PAD');
    createLandingPlatform(-48, 48, 0x8b5cf6, '04 FOUNDRY PAD');
    createLandingPlatform(0, -30, 0xf59e0b, '05 ORBITAL DECK');
    createLandingPlatform(48, 48, 0x38bdf8, '06 NEXUS TERMINAL');

    // 7. GLTF Asset Loader (Landmark Architecture)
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

        model.traverse((child) => {
          if (child.isMesh && child.material) {
            child.material.metalness = 0.35;
            child.material.roughness = 0.65;
          }
        });

        const box = new THREE.Box3().setFromObject(model);
        const center = new THREE.Vector3();
        box.getCenter(center);

        const shipInner = new THREE.Group();
        shipInner.add(model);
        model.position.sub(center);

        shipInner.rotation.y = Math.PI;
        shipInner.scale.set(1.35, 1.35, 1.35);
        shipGroup.add(shipInner);

        checkAllLoaded();
      },
      undefined,
      () => checkAllLoaded()
    );

    // Stargate Complex behind Launch Pad Alpha
    gltfLoader.load(
      '/models/space/gate_complex.glb',
      (gltf) => {
        const gate = gltf.scene;
        gate.scale.set(3.2, 3.2, 3.2);
        gate.position.set(0, 0, -12);
        scene.add(gate);
        checkAllLoaded();
      },
      undefined,
      () => checkAllLoaded()
    );

    // Sector 1: SPIT Mumbai Citadel Hangar behind Pad 1
    gltfLoader.load(
      '/models/space/hangar_roundA.glb',
      (gltf) => {
        const hangar = gltf.scene;
        hangar.scale.set(4.5, 4.5, 4.5);
        hangar.position.set(-68, 0, -68);
        hangar.rotation.y = Math.PI / 4;
        scene.add(hangar);
        checkAllLoaded();
      },
      undefined,
      () => checkAllLoaded()
    );

    // Sector 2: Arka Fincap LOS Satellite Dish behind Pad 2
    gltfLoader.load(
      '/models/space/satelliteDish_detailed.glb',
      (gltf) => {
        const dish = gltf.scene;
        dish.scale.set(3.8, 3.8, 3.8);
        dish.position.set(68, 0, -68);
        dish.rotation.y = -Math.PI / 4;
        scene.add(dish);
        checkAllLoaded();
      },
      undefined,
      () => checkAllLoaded()
    );

    // Sector 3: SMB Catalyst Machine Generator behind Pad 3
    gltfLoader.load(
      '/models/space/machine_generatorLarge.glb',
      (gltf) => {
        const gen = gltf.scene;
        gen.scale.set(4.0, 4.0, 4.0);
        gen.position.set(-68, 0, 68);
        gen.rotation.y = -Math.PI / 4;
        scene.add(gen);
        checkAllLoaded();
      },
      undefined,
      () => checkAllLoaded()
    );

    // Sector 5: The Command Nexus Large Platform behind Pad 5
    gltfLoader.load(
      '/models/space/platform_large.glb',
      (gltf) => {
        const pad = gltf.scene;
        pad.scale.set(4.2, 4.2, 4.2);
        pad.position.set(68, 0, 68);
        pad.rotation.y = Math.PI / 4;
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
    beamMesh.position.set(68, 25, -68);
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
    coreOrbMesh.position.set(-68, 4.5, 68);
    scene.add(coreOrbMesh);

    // 8. Holographic 3D Facility Billboards
    const createHoloBillboard = (title, subtitle, colorHex) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 135;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = 'rgba(6, 11, 25, 0.88)';
      ctx.strokeStyle = colorHex;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.roundRect(6, 6, 500, 123, 20);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = colorHex;
      ctx.fillRect(16, 16, 8, 8);
      ctx.fillRect(488, 16, 8, 8);

      ctx.fillStyle = colorHex;
      ctx.font = 'bold 30px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(title, 256, 50);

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
    spitBoard.position.set(-68, 14, -68);
    scene.add(spitBoard);

    const arkaBoard = createHoloBillboard('ARKA FINCAP LOS RELAY', '20% MTTR Reduction • Pod Analysis', '#06b6d4');
    arkaBoard.position.set(68, 14, -68);
    scene.add(arkaBoard);

    const smbBoard = createHoloBillboard('SMB CATALYST AI CORE', 'Smart Cataloging • Vikram Tea', '#8b5cf6');
    smbBoard.position.set(-68, 14, 68);
    scene.add(smbBoard);

    const techBoard = createHoloBillboard('TECH ARSENAL BELT', 'Production Microservices & Pipelines', '#f59e0b');
    techBoard.position.set(0, 14, -58);
    scene.add(techBoard);

    const nexusBoard = createHoloBillboard('THE COMMAND NEXUS', 'Verified Resume (V13) Vault • Contact', '#38bdf8');
    nexusBoard.position.set(68, 14, 68);
    scene.add(nexusBoard);

    // 9. Asteroid Belt (Dedicated Orbit around Z = -58 in Sector 4)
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
          const z = -58 + Math.sin(angle) * dist;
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

    // 9.5 Navigational Master Hubs & Curated Aerospace Corridors
    // Guarantees 100% collision-free transit around the Stargate (0, -12),
    // Asteroid Belt (Z in [-84, -32]), and Facility superstructures.
    const NAV_HUBS = {
      P0: { x: 0, z: 6 },          // Launch Alpha
      P1: { x: -48, z: -48 },      // SPIT Citadel Pad
      P2: { x: 48, z: -48 },       // Arka LOS Relay Pad
      P3: { x: -48, z: 48 },       // SMB AI Foundry Pad
      P4: { x: 0, z: -30 },        // Orbital Tech Deck
      P5: { x: 48, z: 48 },        // Nexus Terminal Pad
      // Intermediate Safe Transit Corridors
      HUB_S: { x: 0, z: 22 },      // Safe southern open meridian
      HUB_W: { x: -24, z: 0 },     // Safe west corridor
      HUB_E: { x: 24, z: 0 },      // Safe east corridor
      HUB_SW: { x: -24, z: 24 },   // Safe southwest approach
      HUB_SE: { x: 24, z: 24 },    // Safe southeast approach
      HUB_NW: { x: -26, z: -18 },  // Safe northwest approach (south of Asteroids)
      HUB_NE: { x: 26, z: -18 },   // Safe northeast approach (south of Asteroids)
      P4_W: { x: -16, z: -26 },    // Safe west gate into Orbital Deck 4
      P4_E: { x: 16, z: -26 }      // Safe east gate into Orbital Deck 4
    };

    const CORRIDORS = {
      '0->1': [NAV_HUBS.HUB_W, NAV_HUBS.HUB_NW, NAV_HUBS.P1],
      '0->2': [NAV_HUBS.HUB_E, NAV_HUBS.HUB_NE, NAV_HUBS.P2],
      '0->3': [NAV_HUBS.HUB_S, NAV_HUBS.HUB_SW, NAV_HUBS.P3],
      '0->4': [NAV_HUBS.HUB_W, NAV_HUBS.P4_W, NAV_HUBS.P4],
      '0->5': [NAV_HUBS.HUB_S, NAV_HUBS.HUB_SE, NAV_HUBS.P5],

      '1->0': [NAV_HUBS.HUB_NW, NAV_HUBS.HUB_W, NAV_HUBS.P0],
      '1->2': [NAV_HUBS.HUB_NW, NAV_HUBS.HUB_W, NAV_HUBS.HUB_S, NAV_HUBS.HUB_E, NAV_HUBS.HUB_NE, NAV_HUBS.P2],
      '1->3': [NAV_HUBS.HUB_W, NAV_HUBS.HUB_SW, NAV_HUBS.P3],
      '1->4': [NAV_HUBS.HUB_NW, NAV_HUBS.P4_W, NAV_HUBS.P4],
      '1->5': [NAV_HUBS.HUB_W, NAV_HUBS.HUB_S, NAV_HUBS.HUB_SE, NAV_HUBS.P5],

      '2->0': [NAV_HUBS.HUB_NE, NAV_HUBS.HUB_E, NAV_HUBS.P0],
      '2->1': [NAV_HUBS.HUB_NE, NAV_HUBS.HUB_E, NAV_HUBS.HUB_S, NAV_HUBS.HUB_W, NAV_HUBS.HUB_NW, NAV_HUBS.P1],
      '2->3': [NAV_HUBS.HUB_NE, NAV_HUBS.HUB_E, NAV_HUBS.HUB_S, NAV_HUBS.HUB_SW, NAV_HUBS.P3],
      '2->4': [NAV_HUBS.HUB_NE, NAV_HUBS.P4_E, NAV_HUBS.P4],
      '2->5': [NAV_HUBS.HUB_E, NAV_HUBS.HUB_SE, NAV_HUBS.P5],

      '3->0': [NAV_HUBS.HUB_SW, NAV_HUBS.HUB_S, NAV_HUBS.P0],
      '3->1': [NAV_HUBS.HUB_SW, NAV_HUBS.HUB_W, NAV_HUBS.HUB_NW, NAV_HUBS.P1],
      '3->2': [NAV_HUBS.HUB_SW, NAV_HUBS.HUB_S, NAV_HUBS.HUB_E, NAV_HUBS.HUB_NE, NAV_HUBS.P2],
      '3->4': [NAV_HUBS.HUB_W, NAV_HUBS.P4_W, NAV_HUBS.P4],
      '3->5': [NAV_HUBS.HUB_SW, NAV_HUBS.HUB_S, NAV_HUBS.HUB_SE, NAV_HUBS.P5],

      '4->0': [NAV_HUBS.P4_W, NAV_HUBS.HUB_W, NAV_HUBS.P0],
      '4->1': [NAV_HUBS.P4_W, NAV_HUBS.HUB_NW, NAV_HUBS.P1],
      '4->2': [NAV_HUBS.P4_E, NAV_HUBS.HUB_NE, NAV_HUBS.P2],
      '4->3': [NAV_HUBS.P4_W, NAV_HUBS.HUB_W, NAV_HUBS.HUB_SW, NAV_HUBS.P3],
      '4->5': [NAV_HUBS.P4_E, NAV_HUBS.HUB_E, NAV_HUBS.HUB_SE, NAV_HUBS.P5],

      '5->0': [NAV_HUBS.HUB_SE, NAV_HUBS.HUB_S, NAV_HUBS.P0],
      '5->1': [NAV_HUBS.HUB_SE, NAV_HUBS.HUB_S, NAV_HUBS.HUB_W, NAV_HUBS.HUB_NW, NAV_HUBS.P1],
      '5->2': [NAV_HUBS.HUB_SE, NAV_HUBS.HUB_E, NAV_HUBS.HUB_NE, NAV_HUBS.P2],
      '5->3': [NAV_HUBS.HUB_SE, NAV_HUBS.HUB_S, NAV_HUBS.HUB_SW, NAV_HUBS.P3],
      '5->4': [NAV_HUBS.HUB_SE, NAV_HUBS.HUB_E, NAV_HUBS.P4_E, NAV_HUBS.P4]
    };

    const getSafeRoute = (fromIdx, toIdx, currentPos) => {
      const destPad = chapters[toIdx].coord;
      if (fromIdx === toIdx) {
        return [{ x: destPad.x, z: destPad.z }];
      }
      const key = `${fromIdx}->${toIdx}`;
      let waypoints = CORRIDORS[key]
        ? CORRIDORS[key].map((w) => ({ x: w.x, z: w.z }))
        : [{ x: destPad.x, z: destPad.z }];

      // If already airborne or off-pad, find the closest forward waypoint in this corridor
      if (
        currentPos &&
        Math.hypot(currentPos.x - chapters[fromIdx].coord.x, currentPos.z - chapters[fromIdx].coord.z) > 10.0
      ) {
        let bestIdx = 0;
        let bestDist = Infinity;
        for (let i = 0; i < waypoints.length; i++) {
          const d = Math.hypot(waypoints[i].x - currentPos.x, waypoints[i].z - currentPos.z);
          if (d < bestDist) {
            bestDist = d;
            bestIdx = i;
          }
        }
        waypoints = waypoints.slice(bestIdx);
      }
      return waypoints.length > 0 ? waypoints : [{ x: destPad.x, z: destPad.z }];
    };

    // Static Obstacles Definition (Structures situated behind platforms)
    const staticObstacles = [
      { x: 0, z: -12, radius: 5.5 },    // Stargate Complex
      { x: -68, z: -68, radius: 10.5 }, // SPIT Citadel Hangar
      { x: 68, z: -68, radius: 9.0 },   // Arka Telecom Dish
      { x: -68, z: 68, radius: 9.0 },   // SMB AI Generator
      { x: 68, z: 68, radius: 10.5 }    // Nexus Complex
    ];

    let routeWaypoints = [];

    // 10. Flight State & Dynamic Landing State Machine
    const SHIP_DOCK_Y = 0.72; // Resting altitude on platform surface
    const SHIP_CRUISE_Y = 3.2; // Cruising altitude during transit

    const flightState = {
      x: 0,
      y: SHIP_DOCK_Y,
      z: 6.0,
      vx: 0,
      vz: 0,
      yaw: 0,
      roll: 0,
      pitch: 0,
      speed: 0
    };

    let flightPhase = 'docked'; // 'docked' | 'liftoff' | 'cruise' | 'approach'
    let phaseTimer = 0;
    let trackedChapter = 0;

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
        if (isDockedRef.current) {
          setIsDocked(false);
          flightPhase = 'liftoff';
          phaseTimer = 0;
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

    // Immediate Landing Command
    const landNow = (targetIndex = null) => {
      initAudio();
      if (audioCtxRef.current) audioCtxRef.current.playChime();
      const idx = targetIndex !== null ? targetIndex : currentChapterRef.current;
      const targetPad = chapters[idx];
      if (targetPad) {
        flightState.x = targetPad.coord.x;
        flightState.z = targetPad.coord.z;
        flightState.y = SHIP_DOCK_Y;
        flightState.yaw = targetPad.coord.yaw;
        flightState.vx = 0;
        flightState.vz = 0;
        flightState.roll = 0;
        flightState.pitch = 0;
        flightState.speed = 0;
        flightPhase = 'docked';
        trackedChapter = idx;
        routeWaypoints = [];
        setIsDocked(true);
        setTourTimeLeft(8);
        triggerSparks(flightState.x, SHIP_DOCK_Y, flightState.z);
      }
    };
    landNowRef.current = landNow;
    warpToSectorRef.current = (tx, tz) => {
      // Find matching chapter
      const idx = chapters.findIndex((c) => Math.hypot(c.coord.x - tx, c.coord.z - tz) < 15);
      landNow(idx !== -1 ? idx : currentChapterRef.current);
    };

    // Resize Handler
    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMob = width < 768;
      setIsMobile(isMob);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // 11. Animation & Flight Loop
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

      // ─── STATE SYNCHRONIZATION ───
      if (isAuto) {
        // Detect chapter change from user click or timer expiration
        if (trackedChapter !== currentChapterRef.current) {
          const fromIdx = trackedChapter;
          const toIdx = currentChapterRef.current;
          trackedChapter = toIdx;
          routeWaypoints = getSafeRoute(fromIdx, toIdx, flightState);

          if (flightPhase === 'docked') {
            flightPhase = 'liftoff';
            phaseTimer = 0;
          } else {
            flightPhase = 'cruise';
          }
          setIsDocked(false);
          if (audioCtxRef.current && !isMuted) audioCtxRef.current.playChime();
        }

        const targetChapter = chapters[currentChapterRef.current];
        const destX = targetChapter.coord.x;
        const destZ = targetChapter.coord.z;
        const targetHeading = targetChapter.coord.yaw;

        const distToPad = Math.hypot(destX - flightState.x, destZ - flightState.z);

        if (!routeWaypoints || routeWaypoints.length === 0) {
          routeWaypoints = [{ x: destX, z: destZ }];
        }

        // ─── FLIGHT STATE MACHINE ───
        if (flightPhase === 'docked') {
          // Resting securely on the platform
          flightState.x = destX;
          flightState.z = destZ;
          flightState.yaw = targetHeading;
          flightState.y = SHIP_DOCK_Y + Math.sin(time * 2.5) * 0.025; // Subtle platform hover lock
          flightState.vx = 0;
          flightState.vz = 0;
          flightState.speed = 0;
          throttle = 0;
          steer = 0;
          activeBoost = false;
        } else if (flightPhase === 'liftoff') {
          // Vertical liftoff phase (spooling thrusters and rising to cruising altitude)
          phaseTimer += delta;
          const liftT = Math.min(1.0, phaseTimer / 0.85);
          flightState.y = SHIP_DOCK_Y + liftT * (SHIP_CRUISE_Y - SHIP_DOCK_Y);
          throttle = liftT * 0.35;

          if (phaseTimer >= 0.85) {
            flightPhase = 'cruise';
            phaseTimer = 0;
          }
        } else {
          // Transit Phase: 'cruise' & 'approach'
          // Advance intermediate waypoints when within passing distance
          if (routeWaypoints.length > 1) {
            const distToWp = Math.hypot(routeWaypoints[0].x - flightState.x, routeWaypoints[0].z - flightState.z);
            if (distToWp < 7.5) {
              routeWaypoints.shift();
            }
          }

          const currentTarget = routeWaypoints[0] || { x: destX, z: destZ };
          const aimX = currentTarget.x;
          const aimZ = currentTarget.z;
          const dx = aimX - flightState.x;
          const dz = aimZ - flightState.z;
          const distToAim = Math.hypot(dx, dz);

          let desiredYaw = Math.atan2(dx, dz);

          // Transition to approach when on final leg and within approach perimeter
          const isFinalLeg = routeWaypoints.length === 1;
          if (isFinalLeg && distToPad < 16.0) {
            flightPhase = 'approach';
          }

          let angleDiff = desiredYaw - flightState.yaw;
          while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
          while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;

          steer = Math.max(-1.0, Math.min(1.0, angleDiff * 3.0));

          // Proactive dynamic obstacle deflection
          for (let i = 0; i < staticObstacles.length; i++) {
            const obs = staticObstacles[i];
            const odx = obs.x - flightState.x;
            const odz = obs.z - flightState.z;
            const odist = Math.hypot(odx, odz);
            const avoidRadius = obs.radius + 7.5;
            if (odist < avoidRadius && odist > 0.01) {
              const pushStrength = (1.0 - odist / avoidRadius) * 2.0;
              const fwdX = Math.sin(flightState.yaw);
              const fwdZ = Math.cos(flightState.yaw);
              const cross = fwdX * odz - fwdZ * odx;
              steer += cross > 0 ? -pushStrength : pushStrength;
              steer = Math.max(-1.0, Math.min(1.0, steer));
            }
          }

          const alignment = Math.max(0, Math.cos(angleDiff));

          if (flightPhase === 'approach') {
            const approachT = Math.min(1.0, Math.max(0.0, distToPad / 16.0));
            flightState.y = SHIP_DOCK_Y + approachT * (SHIP_CRUISE_Y - SHIP_DOCK_Y);

            if (distToPad > 5.5) {
              throttle = Math.min(0.65, distToPad / 18.0) * alignment;
              activeBoost = false;
            } else {
              // Direct velocity vector targeting center of platform deck
              const toDestX = destX - flightState.x;
              const toDestZ = destZ - flightState.z;
              const remainDist = Math.hypot(toDestX, toDestZ);

              if (remainDist > 0.001) {
                const dockSpeed = Math.min(8.0, Math.max(1.6, remainDist * 2.2));
                flightState.vx = (toDestX / remainDist) * dockSpeed;
                flightState.vz = (toDestZ / remainDist) * dockSpeed;
              }

              // Smoothly align yaw to face landmark
              let headingDiff = targetHeading - flightState.yaw;
              while (headingDiff > Math.PI) headingDiff -= Math.PI * 2;
              while (headingDiff < -Math.PI) headingDiff += Math.PI * 2;
              flightState.yaw += headingDiff * 0.14;

              throttle = 0;
              activeBoost = false;

              // Touchdown lock onto center of platform
              if (remainDist < 0.55) {
                flightState.x = destX;
                flightState.z = destZ;
                flightState.y = SHIP_DOCK_Y;
                flightState.yaw = targetHeading;
                flightState.vx = 0;
                flightState.vz = 0;
                flightState.speed = 0;
                flightPhase = 'docked';
                routeWaypoints = [];
                setIsDocked(true);
                setTourTimeLeft(8);
                if (audioCtxRef.current && !isMuted) audioCtxRef.current.playChime();
              }
            }
          } else {
            // Cruise flight
            flightState.y = SHIP_CRUISE_Y;
            const speedTarget = isFinalLeg ? Math.min(1.0, distToAim / 25.0) : 0.85;
            throttle = speedTarget * Math.pow(Math.max(0.25, alignment), 1.4);
            activeBoost = distToAim > 35.0 && Math.abs(angleDiff) < 0.3;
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

        // In free roam, ship cruises at Y = 2.4 with hover bobbing
        flightState.y = 2.4 + Math.sin(time * 3.6) * 0.12;

        // Detect landing platform proximity for manual docking
        let nearestPad = null;
        for (let i = 0; i < chapters.length; i++) {
          const ch = chapters[i];
          const dist = Math.hypot(flightState.x - ch.coord.x, flightState.z - ch.coord.z);
          if (dist < 8.0) {
            nearestPad = ch;
            // If hovering at very low speed, dock on the pad
            if (flightState.speed < 4.0 && !keys.forward) {
              flightState.x = ch.coord.x;
              flightState.z = ch.coord.z;
              flightState.y = SHIP_DOCK_Y;
              flightState.yaw = ch.coord.yaw;
              flightState.vx = 0;
              flightState.vz = 0;
              setIsDocked(true);
            }
          }
        }
        setActiveStation(nearestPad);
      }

      setIsBoosting(activeBoost);

      // Physics Constants
      const ACCEL = activeBoost ? 72.0 : 36.0;
      const MAX_SPD = activeBoost ? 44.0 : 24.0;
      const TURN_RATE = 3.2;
      const DRAG = 0.945;

      if (flightPhase !== 'docked' || !isAuto) {
        flightState.yaw += steer * TURN_RATE * delta;

        if (throttle > 0.05) {
          flightState.vx += Math.sin(flightState.yaw) * throttle * ACCEL * delta;
          flightState.vz += Math.cos(flightState.yaw) * throttle * ACCEL * delta;
        } else if (throttle < -0.05) {
          flightState.vx += Math.sin(flightState.yaw) * throttle * ACCEL * 0.6 * delta;
          flightState.vz += Math.cos(flightState.yaw) * throttle * ACCEL * 0.6 * delta;
        }

        // Aerodynamic Lateral Stabilization (counteracts drift like a jet/aerospace craft)
        const forwardX = Math.sin(flightState.yaw);
        const forwardZ = Math.cos(flightState.yaw);
        const rightX = forwardZ;
        const rightZ = -forwardX;

        const vFwd = flightState.vx * forwardX + flightState.vz * forwardZ;
        let vLat = flightState.vx * rightX + flightState.vz * rightZ;
        const latDamp = isAuto ? 0.70 : 0.85;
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
      } else {
        flightState.roll *= 0.85;
        flightState.pitch *= 0.85;
        setSpeedKnots(0);
      }

      shipGroup.position.set(flightState.x, flightState.y, flightState.z);
      shipGroup.rotation.set(flightState.pitch, flightState.yaw, flightState.roll);

      // Jet exhaust scaling
      const isLanded = flightPhase === 'docked' && isAuto;
      const thrustIntensity = isLanded ? 0.15 : Math.min(1.0, flightState.speed / MAX_SPD + (throttle > 0 ? 0.35 : 0.0));
      const stretchZ = isLanded ? 0.25 : 0.45 + thrustIntensity * 1.35;
      const stretchRad = isLanded ? 0.5 : 0.8 + thrustIntensity * 0.3;

      exhaustLeft.scale.set(stretchRad, stretchRad, stretchZ);
      exhaustRight.scale.set(stretchRad, stretchRad, stretchZ);
      innerCoreLeft.scale.set(stretchRad * 0.85, stretchRad * 0.85, stretchZ * 1.05);
      innerCoreRight.scale.set(stretchRad * 0.85, stretchRad * 0.85, stretchZ * 1.05);

      exhaustMat.color.setHex(activeBoost ? 0xf59e0b : 0x00f0ff);
      innerCoreMat.color.setHex(activeBoost ? 0xfff7ed : 0xffffff);
      engineLight.color.setHex(activeBoost ? 0xf59e0b : 0x00f0ff);
      engineLight.intensity = isLanded ? 0.2 : 0.3 + thrustIntensity * 0.9;

      // Audio engine modulation
      if (audioCtxRef.current && !isMuted) {
        const { engineOsc, engineFilter, engineGain } = audioCtxRef.current;
        const targetFreq = 42 + flightState.speed * 4.5 + (activeBoost ? 45 : 0);
        engineOsc.frequency.setTargetAtTime(targetFreq, audioCtxRef.current.ctx.currentTime, 0.08);
        engineFilter.frequency.setTargetAtTime(120 + flightState.speed * 15, audioCtxRef.current.ctx.currentTime, 0.08);
        engineGain.gain.setTargetAtTime(isLanded ? 0.015 : 0.035 + (flightState.speed / MAX_SPD) * 0.06, audioCtxRef.current.ctx.currentTime, 0.08);
      }

      // Static Obstacles Collision (Structures situated behind platforms)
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

          flightState.x += nx * overlap;
          flightState.z += nz * overlap;

          const vDotN = flightState.vx * nx + flightState.vz * nz;
          if (vDotN < 0) {
            const bounce = 1.2;
            flightState.vx -= nx * vDotN * bounce;
            flightState.vz -= nz * vDotN * bounce;

            triggerSparks(flightState.x, flightState.y, flightState.z);
            if (audioCtxRef.current && !isMuted) audioCtxRef.current.playThud();
          }
        }
      }

      // Asteroids Harmonic Orbital Revolution in Sector 4
      for (let i = 0; i < asteroids.length; i++) {
        const ast = asteroids[i];
        const curAngle = ast.baseAngle + time * 0.035;
        const orbitX = Math.cos(curAngle) * ast.baseDist * 1.5;
        const orbitZ = -58 + Math.sin(curAngle) * ast.baseDist;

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

          flightState.x += nx * overlap * 0.7;
          flightState.z += nz * overlap * 0.7;
          ast.offsetX -= nx * overlap * 0.3;
          ast.offsetZ -= nz * overlap * 0.3;

          const relVx = flightState.vx - ast.vx;
          const relVz = flightState.vz - ast.vz;
          const vDotN = relVx * nx + relVz * nz;

          if (vDotN < 0) {
            const impulse = -(1 + 1.4) * vDotN;
            flightState.vx += nx * impulse * 0.65;
            flightState.vz += nz * impulse * 0.65;
            ast.vx -= nx * impulse * 0.45;
            ast.vz -= nz * impulse * 0.45;

            triggerSparks(flightState.x, flightState.y, flightState.z);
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

      // Pulsing Lights & Beams
      coreOrbMesh.scale.setScalar(1.0 + Math.sin(time * 4.0) * 0.08);
      beamMat.opacity = 0.45 + Math.sin(time * 5.0) * 0.15;

      // Platform Ring Rotation
      landingPads.forEach((pad) => {
        pad.ringMesh.rotation.z += 0.006;
        pad.innerRing.rotation.z -= 0.012;
      });

      // 12. PURE CINEMATIC CHASE CAMERA (Framing Vessel on Landing Platform)
      const speedRatio = flightState.speed / MAX_SPD;
      const targetFov = (isMob ? 52 : 42) + speedRatio * 8.0 + (activeBoost ? 5.0 : 0);
      camera.fov += (targetFov - camera.fov) * 0.08;
      camera.updateProjectionMatrix();

      // Camera distance and elevation
      const camDistance = isLanded ? (isMob ? 19.5 : 14.5) : (isMob ? 21.0 : 15.0) + speedRatio * 3.5;
      const camHeight = isLanded ? (isMob ? 7.0 : 4.8) : (isMob ? 8.2 : 5.8) + speedRatio * 1.4;

      const targetCamX = flightState.x - Math.sin(flightState.yaw) * camDistance;
      const targetCamZ = flightState.z - Math.cos(flightState.yaw) * camDistance;
      const targetCamY = flightState.y + camHeight;

      camera.position.x += (targetCamX - camera.position.x) * 0.085;
      camera.position.y += (targetCamY - camera.position.y) * 0.085;
      camera.position.z += (targetCamZ - camera.position.z) * 0.085;

      // Safe clearance guard for chase camera against buildings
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

      camera.rotation.z = -flightState.roll * 0.18;

      // LookAt Target
      const lookDist = isLanded ? 6.0 : 5.0 + speedRatio * 2.5;
      // In mobile portrait, offset lookAt slightly downward so the vessel and platform sit comfortably in the upper half of screen, clear above the bottom card
      const targetLookY = isMob ? (isLanded ? flightState.y - 0.45 : flightState.y + 0.1) : flightState.y + 0.6;
      camera.lookAt(
        flightState.x + Math.sin(flightState.yaw) * lookDist,
        targetLookY,
        flightState.z + Math.cos(flightState.yaw) * lookDist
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
  }, [isMuted, chapters]);

  // Mobile Touch Handlers
  const handleJoystickStart = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    initAudio();
    if (navMode === 'auto') setNavMode('free');
    if (isDocked) setIsDocked(false);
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
    if (e && e.stopPropagation) e.stopPropagation();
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

  const handleJoystickEnd = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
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
      className="fixed inset-0 w-full h-[100dvh] overflow-hidden select-none bg-[#02040a] text-slate-100 font-sans touch-none overscroll-none"
      style={{
        fontFamily: "'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif",
        WebkitTouchCallout: 'none',
        WebkitUserSelect: 'none'
      }}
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
          <p className="text-slate-500 text-xs mt-3 font-mono">Loading Spacecraft Platforms & Flight Engine...</p>
        </div>
      )}

      {/* ═════ Top HUD Navigation Bar ═════ */}
      <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-3 sm:px-8 py-2 sm:py-2.5 backdrop-blur-md bg-slate-950/85 border-b border-slate-800/80">
        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="/"
            className="flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold no-underline border border-slate-700 bg-slate-900/80 text-slate-200 hover:border-cyan-400 hover:text-cyan-300 shadow-md transition-all active:scale-95"
          >
            <ArrowLeft size={14} />
            <span className="hidden sm:inline">Main Portfolio</span>
            <span className="sm:hidden text-[11px]">Back</span>
          </a>

          {/* DUAL MODE SWITCHER */}
          <div className="flex items-center p-0.5 sm:p-1 rounded-xl border border-slate-700 bg-slate-900/90 shadow-inner">
            <button
              onClick={() => {
                setNavMode('auto');
                setIsTourPlaying(true);
                setIsDocked(false);
                setTourTimeLeft(8);
              }}
              className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs font-semibold transition-all ${
                navMode === 'auto'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Play size={11} className={navMode === 'auto' ? 'fill-white' : ''} />
              <span>Tour</span>
            </button>
            <button
              onClick={() => {
                setNavMode('free');
                setIsDocked(false);
              }}
              className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-xs font-semibold transition-all ${
                navMode === 'free'
                  ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Rocket size={11} />
              <span>Fly</span>
            </button>
          </div>
        </div>

        {/* Center: Tour Chapter Timeline Selector (Desktop & Tablet) */}
        <div className="hidden md:flex items-center gap-1 p-1 rounded-xl border border-slate-800 bg-slate-950/80 text-xs">
          {chapters.map((ch, idx) => (
            <button
              key={ch.id}
              onClick={() => {
                if (currentChapter === idx && isDocked) return;
                setNavMode('auto');
                setIsTourPlaying(true);
                setIsDocked(false);
                setTourTimeLeft(8);
                setCurrentChapter(idx);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                currentChapter === idx
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
              }`}
            >
              {idx === 0 ? '01 Intro' : idx === 1 ? '02 Education' : idx === 2 ? '03 Arka LOS' : idx === 3 ? '04 SMB AI' : idx === 4 ? '05 Tech' : '06 Nexus'}
            </button>
          ))}
        </div>

        {/* Right: Audio FX & Fullscreen */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={toggleSound}
            className={`p-1.5 sm:p-2 rounded-xl border transition-all ${
              !isMuted ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300' : 'bg-slate-900/80 border-slate-700/60 text-slate-400 hover:text-white'
            }`}
            title={isMuted ? 'Enable Sound FX' : 'Mute Sound'}
          >
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>

          <button
            onClick={toggleFullscreen}
            className="hidden sm:flex p-2 rounded-xl border border-slate-700/60 bg-slate-900/80 text-slate-300 hover:text-white transition-all"
            title="Toggle Fullscreen"
          >
            <Maximize2 size={15} />
          </button>
        </div>
      </header>

      {/* Mobile Station Strip (Horizontal swipeable quick-jump bar for phones) */}
      <div className="md:hidden absolute top-[48px] left-0 right-0 z-20 flex items-center gap-1.5 px-2.5 py-1.5 overflow-x-auto no-scrollbar bg-slate-950/75 backdrop-blur-md border-b border-slate-800/60">
        {chapters.map((ch, idx) => {
          const isCurrent = currentChapter === idx;
          const shortNames = ['01 Intro', '02 SPIT', '03 Arka', '04 SMB AI', '05 Tech', '06 Nexus'];
          return (
            <button
              key={ch.id}
              onClick={() => {
                if (currentChapter === idx && isDocked) return;
                setNavMode('auto');
                setIsTourPlaying(true);
                setIsDocked(false);
                setTourTimeLeft(8);
                setCurrentChapter(idx);
              }}
              className={`flex-shrink-0 px-2.5 py-1 rounded-full text-[11px] font-medium tracking-wide transition-all active:scale-95 flex items-center gap-1.5 ${
                isCurrent
                  ? 'bg-cyan-500/25 text-cyan-300 border border-cyan-400/60 shadow-sm shadow-cyan-500/20 font-semibold'
                  : 'text-slate-400 bg-slate-900/60 border border-slate-800/80 hover:text-slate-200'
              }`}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: isCurrent ? ch.color : '#64748b' }}
              />
              <span>{shortNames[idx] || ch.title}</span>
            </button>
          );
        })}
      </div>

      {/* Flight Telemetry Dashboard (Desktop only) */}
      <div className="hidden sm:flex absolute top-18 left-8 z-10 flex-col gap-1 p-2.5 rounded-xl border border-slate-800/40 bg-slate-950/20 backdrop-blur-md text-xs font-mono shadow-md">
        <div className="flex items-center justify-between gap-4 text-slate-400">
          <span>STATUS:</span>
          <span className={isDocked ? 'text-emerald-400 font-bold' : 'text-cyan-400 font-bold'}>
            {isDocked ? 'DOCKED ON PLATFORM' : 'EN ROUTE'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 text-slate-400">
          <span>VELOCITY:</span>
          <span className="text-white font-bold">{speedKnots} KTS</span>
        </div>
      </div>

      {/* ═════ IN-FLIGHT TRANSIT STATUS PILL (Shows during flight instead of blocking card) ═════ */}
      {navMode === 'auto' && !isDocked && (
        <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center justify-between gap-2 sm:gap-3 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-full border border-cyan-500/40 bg-slate-950/85 backdrop-blur-md shadow-2xl font-mono text-xs text-slate-200 max-w-[calc(100vw-24px)] w-auto">
          <div className="flex items-center gap-2 min-w-0">
            <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5 flex-shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-cyan-500"></span>
            </span>
            <span className="hidden sm:inline text-slate-400 font-sans font-medium text-[11px] uppercase tracking-wider flex-shrink-0">
              Cruising To:
            </span>
            <span className="text-white font-bold font-sans text-xs truncate max-w-[140px] sm:max-w-[200px]">
              {activeTourChapter?.title}
            </span>
          </div>

          <div className="h-3 w-[1px] bg-slate-700 flex-shrink-0" />
          <span className="text-cyan-400 font-bold flex-shrink-0">{speedKnots} KTS</span>

          <button
            onClick={() => landNowRef.current && landNowRef.current()}
            className="flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-full bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-500/40 text-cyan-300 font-sans font-semibold text-[11px] transition-all active:scale-95 ml-0.5 sm:ml-1 flex-shrink-0"
          >
            <Navigation size={11} className="fill-current" />
            <span>Land</span>
          </button>
        </div>
      )}

      {/* ═════ DOCKED PLATFORM CHAPTER CARD (Only displays when ship is safely on the platform) ═════ */}
      {navMode === 'auto' && activeTourChapter && (
        <div
          className={`absolute z-20 transition-all duration-700 ease-out bottom-3 left-3 right-3 sm:bottom-6 sm:w-[430px] sm:max-w-[430px] ${
            dynamicSide === 'left' ? 'sm:left-6 sm:right-auto' : 'sm:right-6 sm:left-auto'
          } ${isDocked ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' : 'opacity-0 translate-y-8 scale-95 pointer-events-none'}`}
        >
          <div className="p-3.5 sm:p-5 rounded-2xl border border-cyan-500/25 bg-slate-950/85 sm:bg-slate-950/20 backdrop-blur-xl sm:backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.5)] relative overflow-hidden transition-all duration-500 max-h-[58vh] sm:max-h-none flex flex-col">
            <div
              className="absolute top-0 left-0 right-0 h-1 transition-all duration-500"
              style={{ background: activeTourChapter.color }}
            />

            {/* Header */}
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                <div
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border text-white flex-shrink-0"
                  style={{
                    backgroundColor: `${activeTourChapter.color}15`,
                    borderColor: `${activeTourChapter.color}40`
                  }}
                >
                  <activeTourChapter.icon size={18} style={{ color: activeTourChapter.color }} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <span className="text-[9px] sm:text-[10px] font-mono tracking-widest uppercase text-cyan-400">
                      {activeTourChapter.badge}
                    </span>
                    <span className="px-1.5 sm:px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold border border-slate-700/50 bg-slate-900/40 text-slate-300">
                      {currentChapter + 1} / {chapters.length}
                    </span>
                  </div>
                  <h2 className="text-xs sm:text-base font-bold text-white mt-0.5 line-clamp-1">
                    {activeTourChapter.title}
                  </h2>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  onClick={() => setUserPreferredSide(dynamicSide === 'left' ? 'right' : 'left')}
                  className="hidden sm:flex p-1.5 rounded-lg border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 text-xs transition-all"
                  title={`Dock to ${dynamicSide === 'left' ? 'right' : 'left'} side`}
                >
                  {dynamicSide === 'left' ? <ArrowRightToLine size={13} /> : <ArrowLeftToLine size={13} />}
                </button>

                <button
                  onClick={() => setIsCardMinimized(!isCardMinimized)}
                  className="p-1.5 rounded-lg border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-white text-xs transition-all"
                  title={isCardMinimized ? 'Expand details' : 'Minimize card'}
                >
                  {isCardMinimized ? <Maximize2 size={13} /> : <Minimize2 size={13} />}
                </button>

                <button
                  onClick={() => {
                    setNavMode('free');
                    setIsDocked(false);
                  }}
                  className="flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-amber-400 hover:border-amber-400 text-xs font-medium transition-all"
                  title="Take manual flight controls"
                >
                  <Rocket size={12} />
                  <span className="text-[11px] sm:text-xs">Fly</span>
                </button>
              </div>
            </div>

            {/* Minimized View */}
            {isCardMinimized ? (
              <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setIsDocked(false);
                      setCurrentChapter((prev) => (prev > 0 ? prev - 1 : chapters.length - 1));
                      setTourTimeLeft(8);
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
                      setIsDocked(false);
                      setCurrentChapter((prev) => (prev + 1) % chapters.length);
                      setTourTimeLeft(8);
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
                <p className="text-xs font-semibold text-cyan-300 mt-1 sm:mt-1.5 line-clamp-1">{activeTourChapter.subtitle}</p>
                <p className={`text-xs text-slate-300 mt-1 leading-relaxed ${mobileExpanded ? 'block' : 'hidden sm:block'}`}>
                  {activeTourChapter.desc}
                </p>

                {/* Metrics */}
                <div className={`mt-2 pt-2 border-t border-slate-800/60 space-y-1 overflow-y-auto max-h-[140px] sm:max-h-none ${mobileExpanded ? 'block' : 'hidden sm:block'}`}>
                  {activeTourChapter.metrics.map((metric, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-[11px] sm:text-xs text-slate-300">
                      <CheckCircle2 size={12} className="text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span>{metric}</span>
                    </div>
                  ))}
                </div>

                {/* Mobile Expand / Collapse Button */}
                <button
                  onClick={() => setMobileExpanded(!mobileExpanded)}
                  className="sm:hidden w-full mt-1.5 py-1 flex items-center justify-center gap-1 text-[11px] font-medium text-slate-400 hover:text-cyan-300 border-t border-slate-800/60 transition-colors"
                >
                  <span>{mobileExpanded ? 'Hide Details' : 'View Achievements & Details'}</span>
                  {mobileExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </button>

                {/* Controls Bar */}
                <div className="mt-2.5 sm:mt-3 pt-2 sm:pt-2.5 border-t border-slate-800/60 flex items-center justify-between gap-1.5 sm:gap-2">
                  <div className="flex items-center gap-1 sm:gap-1.5">
                    <button
                      onClick={() => {
                        setIsDocked(false);
                        setCurrentChapter((prev) => (prev > 0 ? prev - 1 : chapters.length - 1));
                        setTourTimeLeft(8);
                      }}
                      className="p-1.5 rounded-lg border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-white active:scale-95 transition-all"
                      title="Previous Platform"
                    >
                      <SkipBack size={13} />
                    </button>

                    <button
                      onClick={() => setIsTourPlaying(!isTourPlaying)}
                      className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg border border-cyan-500/30 bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 text-xs font-semibold active:scale-95 transition-all"
                    >
                      {isTourPlaying ? <Pause size={12} /> : <Play size={12} className="fill-current" />}
                      <span>{isTourPlaying ? `${tourTimeLeft}s` : 'Paused'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setIsDocked(false);
                        setCurrentChapter((prev) => (prev + 1) % chapters.length);
                        setTourTimeLeft(8);
                      }}
                      className="p-1.5 rounded-lg border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-white active:scale-95 transition-all"
                      title="Next Platform"
                    >
                      <SkipForward size={13} />
                    </button>
                  </div>

                  <div className="flex items-center gap-1 sm:gap-1.5 ml-auto">
                    <a
                      href={profile.resume}
                      download={profile.resumeFilename || 'Mohit_Bellwani_Resume_V13.pdf'}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold no-underline border border-slate-700/50 bg-slate-800/40 text-slate-200 hover:border-cyan-400 hover:text-cyan-300 active:scale-95 transition-all"
                    >
                      <Download size={12} />
                      <span className="hidden sm:inline">Resume (V13)</span>
                      <span className="sm:hidden">Resume</span>
                    </a>

                    <a
                      href={profile.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg border border-slate-700/50 bg-slate-800/40 text-slate-300 hover:text-white active:scale-95 transition-all"
                      title="LinkedIn Profile"
                    >
                      <Linkedin size={13} />
                    </a>

                    <a
                      href={profile.github}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg border border-slate-700/50 bg-slate-800/40 text-slate-300 hover:text-white active:scale-95 transition-all"
                      title="GitHub Profile"
                    >
                      <Github size={13} />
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
                  setIsDocked(false);
                  setTourTimeLeft(8);
                }}
                className="ml-2 text-cyan-400 hover:underline font-sans font-medium"
              >
                Resume Tour →
              </button>
            </div>
          )}

          {isMobile && (
            <>
              {/* Floating Resume Tour Pill for Mobile */}
              <div className="absolute top-[96px] left-1/2 -translate-x-1/2 z-20">
                <button
                  onClick={() => {
                    setNavMode('auto');
                    setIsTourPlaying(true);
                    setIsDocked(false);
                    setTourTimeLeft(8);
                  }}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-cyan-500/50 bg-slate-950/85 backdrop-blur-md text-cyan-300 font-sans text-xs font-semibold shadow-lg shadow-cyan-500/10 active:scale-95 transition-all"
                >
                  <Play size={11} className="fill-current" />
                  <span>Resume Auto Tour</span>
                </button>
              </div>

              {/* Virtual Joystick */}
              <div
                onTouchStart={handleJoystickStart}
                onTouchMove={handleJoystickMove}
                onTouchEnd={handleJoystickEnd}
                onTouchCancel={handleJoystickEnd}
                className="absolute bottom-6 left-5 z-30 w-28 h-28 rounded-full border-2 border-cyan-500/40 bg-slate-950/50 backdrop-blur-md flex items-center justify-center touch-none select-none shadow-xl"
              >
                <div
                  className="w-12 h-12 rounded-full bg-cyan-400/50 border border-cyan-300 shadow-lg pointer-events-none transition-transform"
                  style={{
                    transform: `translate(${touchStateRef.current.vectorX * 35}px, ${-touchStateRef.current.vectorY * 35}px)`
                  }}
                />
              </div>

              {/* Action Thrust / Brake Buttons */}
              <div className="absolute bottom-6 right-5 z-30 flex flex-col gap-2.5">
                <button
                  onTouchStart={(e) => { if (e && e.stopPropagation) e.stopPropagation(); touchStateRef.current.boost = true; }}
                  onTouchEnd={(e) => { if (e && e.stopPropagation) e.stopPropagation(); touchStateRef.current.boost = false; }}
                  onTouchCancel={(e) => { if (e && e.stopPropagation) e.stopPropagation(); touchStateRef.current.boost = false; }}
                  className="w-14 h-14 rounded-full border border-amber-400/50 bg-amber-500/25 active:bg-amber-500/60 backdrop-blur-md text-amber-300 flex items-center justify-center font-bold text-xs select-none shadow-lg active:scale-95 transition-all"
                >
                  BOOST
                </button>
                <button
                  onTouchStart={(e) => { if (e && e.stopPropagation) e.stopPropagation(); touchStateRef.current.brake = true; }}
                  onTouchEnd={(e) => { if (e && e.stopPropagation) e.stopPropagation(); touchStateRef.current.brake = false; }}
                  onTouchCancel={(e) => { if (e && e.stopPropagation) e.stopPropagation(); touchStateRef.current.brake = false; }}
                  className="w-14 h-14 rounded-full border border-slate-600 bg-slate-900/70 active:bg-slate-700 backdrop-blur-md text-slate-300 flex items-center justify-center font-bold text-xs select-none shadow-lg active:scale-95 transition-all"
                >
                  BRAKE
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
