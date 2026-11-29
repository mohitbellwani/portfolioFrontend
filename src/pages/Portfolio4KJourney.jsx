import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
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
  ChevronLeft,
  ChevronRight,
  Navigation
} from 'lucide-react';
import { INITIAL_RESUME_DATA } from '../data/resumeData';
import { createSpaceAudioEngine } from '../utils/spaceAudio';
import { buildSmoothFlightSpline, easeQuinticInOut } from '../utils/flightSplines';
import {
  createCosmicEnvironment,
  createProceduralStarfighter,
  createLandingPlatform,
  buildSectorArchitecture,
  createWingtipTrails
} from '../utils/spaceScene4k';

/**
 * Portfolio4KJourney
 *
 * Pure Procedural 4K Aerospace Career Odyssey.
 * - Procedural Starfighter & Architectural Landmarks + HDR UnrealBloom & PBR Reflections.
 * - C1/G1 Arc-Length Catmull-Rom Spline Autopilot with quintic easing & smooth chase cam.
 * - Tilted Orbital Tech-Stack Asteroid Belt cleanly framed from Tech Pad.
 * - Continuous Web Audio turbine + space drone + kinetic SFX decoupled from Three.js lifecycle.
 */
export default function Portfolio4KJourney() {
  const mountRef = useRef(null);
  const joystickThumbRef = useRef(null);
  const audioEngineRef = useRef(null);

  const [navMode, setNavMode] = useState('auto');
  const [currentChapter, setCurrentChapter] = useState(0);
  const [isTourPlaying, setIsTourPlaying] = useState(true);
  const [tourTimeLeft, setTourTimeLeft] = useState(8);
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const [isDocked, setIsDocked] = useState(true);
  const [activeStation, setActiveStation] = useState(null);
  const [isMuted, setIsMuted] = useState(true);
  const [speedKnots, setSpeedKnots] = useState(0);
  const [isBoosting, setIsBoosting] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showFsBanner, setShowFsBanner] = useState(false);

  const { profile } = INITIAL_RESUME_DATA;

  // Refs synced without restarting the WebGL scene
  const hasAttemptedAutoFsRef = useRef(false);
  const fsTimerRef = useRef(null);
  const carouselSwipeStartXRef = useRef(null);
  const warpToSectorRef = useRef(null);
  const landNowRef = useRef(null);
  const currentChapterRef = useRef(0);
  const isTourPlayingRef = useRef(true);
  const navModeRef = useRef('auto');
  const isDockedRef = useRef(true);
  const isMutedRef = useRef(true);
  const userExplicitMuteRef = useRef(false);

  useEffect(() => { currentChapterRef.current = currentChapter; }, [currentChapter]);
  useEffect(() => { isTourPlayingRef.current = isTourPlaying; }, [isTourPlaying]);
  useEffect(() => { navModeRef.current = navMode; }, [navMode]);
  useEffect(() => { isDockedRef.current = isDocked; }, [isDocked]);
  useEffect(() => { isMutedRef.current = isMuted; }, [isMuted]);

  const touchStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    vectorX: 0,
    vectorY: 0,
    boost: false,
    brake: false
  });

  // Chapters & Aligned Landing Platform Coordinates
  const chapters = useMemo(
    () => [
      {
        id: 'prologue',
        title: 'Mohit Bellwani',
        subtitle: 'Applied AI Engineer & Application Support Specialist',
        coord: { x: 0, z: 22, yaw: Math.PI },
        facilityCoord: { x: 0, z: -26 },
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
        coord: { x: -92, z: -92, yaw: -Math.PI * 0.75 },
        facilityCoord: { x: -138, z: -138 },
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
        coord: { x: 92, z: -92, yaw: Math.PI * 0.75 },
        facilityCoord: { x: 138, z: -138 },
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
        coord: { x: -92, z: 92, yaw: -Math.PI * 0.25 },
        facilityCoord: { x: -138, z: 138 },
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
        // Positioned in expanded North sector at Z=-84 facing inclined Asteroid Belt (-140)
        coord: { x: 0, z: -84, yaw: Math.PI },
        facilityCoord: { x: 0, z: -140 },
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
        coord: { x: 92, z: 92, yaw: Math.PI * 0.25 },
        facilityCoord: { x: 138, z: 138 },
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

  // Dynamic card side placement
  const [userPreferredSide, setUserPreferredSide] = useState(null);
  const [isCardMinimized, setIsCardMinimized] = useState(false);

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

  // Initialize / Unlock Web Audio safely without touching Three.js lifecycle
  const ensureAudioInitialized = async (autoUnmute = false) => {
    if (!audioEngineRef.current) {
      audioEngineRef.current = createSpaceAudioEngine();
    }
    const eng = audioEngineRef.current;
    if (!eng) return null;
    if (autoUnmute && !userExplicitMuteRef.current && isMutedRef.current) {
      await eng.setMuted(false);
      isMutedRef.current = false;
      setIsMuted(false);
      eng.playStartup();
    }
    return eng;
  };

  const toggleSound = async () => {
    const eng = await ensureAudioInitialized(false);
    if (!eng) return;
    if (isMuted) {
      userExplicitMuteRef.current = false;
      await eng.setMuted(false);
      isMutedRef.current = false;
      setIsMuted(false);
      eng.playStartup();
    } else {
      userExplicitMuteRef.current = true;
      await eng.setMuted(true);
      isMutedRef.current = true;
      setIsMuted(true);
    }
  };

  // Dwell countdown while docked on platform
  useEffect(() => {
    if (navMode !== 'auto' || !isTourPlaying || !isDocked) return;
    const timer = setInterval(() => {
      setTourTimeLeft((prev) => {
        if (prev <= 1) {
          setIsDocked(false);
          setCurrentChapter((curr) => (curr + 1) % chapters.length);
          return 8;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [navMode, isTourPlaying, isDocked, chapters.length]);

  // Helper to navigate smoothly via top HUD or cards
  const navigateToStation = (idx) => {
    ensureAudioInitialized(true);
    if (currentChapter === idx && isDocked && navMode === 'auto') return;
    setNavMode('auto');
    setIsTourPlaying(true);
    setIsDocked(false);
    setTourTimeLeft(8);
    setCurrentChapter(idx);
  };

  // ═════ MAIN THREE.JS PROCEDURAL 4K ENGINE (Does NOT depend on isMuted!) ═════
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMob = width < 768;
    setIsMobile(isMob);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02040a);
    scene.fog = new THREE.FogExp2(0x02040a, 0.0022);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1400);
    camera.position.set(0, 6.2, 26.5);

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

    // Balanced pixel ratio (~44% lighter GPU fill-rate on 4K/Retina screens while preserving crisp edges)
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.86;
    container.appendChild(renderer.domElement);

    // Subtle PBR metallic reflection environment (dialed down to prevent harsh white glare)
    let envRT = null;
    try {
      const pmrem = new THREE.PMREMGenerator(renderer);
      envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envRT.texture;
      scene.environmentIntensity = 0.28;
      pmrem.dispose();
    } catch {
      // Optional reflection fallback
    }

    // Minimal crisp HDR bloom with WebGL2 MSAA render target to preserve sharp text & edges
    let composer = null;
    let composerRT = null;
    let bloomPass = null;
    try {
      composerRT = new THREE.WebGLRenderTarget(
        Math.max(1, Math.floor(width * dpr)),
        Math.max(1, Math.floor(height * dpr)),
        {
          type: THREE.HalfFloatType,
          samples: 2
        }
      );
      composer = new EffectComposer(renderer, composerRT);
      composer.setPixelRatio(dpr);
      composer.setSize(width, height);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.16, 0.24, 0.94);
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    } catch {
      composer = null;
    }

    // Balanced Studio Lighting
    scene.add(new THREE.AmbientLight(0x1e293b, 0.95));
    const keySun = new THREE.DirectionalLight(0xfffbeb, 1.45);
    keySun.position.set(-80, 95, 65);
    scene.add(keySun);

    const rimCyan = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rimCyan.position.set(85, 25, -85);
    scene.add(rimCyan);

    // 1. Volumetric Nebula Sky, Soft Starfield, Parallax Dust & Radial Tactical Floor
    const { starField, cosmicDust, nebulaUniforms } = createCosmicEnvironment(scene, isMob);

    // 2. Procedural Starfighter + Wingtip Plasma Contrils
    const {
      shipGroup,
      exhaustLeft,
      exhaustRight,
      innerCoreLeft,
      innerCoreRight,
      exhaustMat,
      innerCoreMat,
      engineLight
    } = createProceduralStarfighter();
    shipGroup.position.set(0, 0.72, 22);
    scene.add(shipGroup);

    const wingtipTrails = createWingtipTrails(scene);

    // 3. Dedicated Sculpted Landing Platforms (Expanded Deep-Space Runway Grid)
    const landingPads = [
      createLandingPlatform(0, 22, 0x38bdf8, '01 LAUNCH ALPHA'),
      createLandingPlatform(-92, -92, 0x10b981, '02 CITADEL PAD'),
      createLandingPlatform(92, -92, 0x06b6d4, '03 RELAY PAD'),
      createLandingPlatform(-92, 92, 0x8b5cf6, '04 FOUNDRY PAD'),
      createLandingPlatform(0, -84, 0xf59e0b, '05 ORBITAL DECK'),
      createLandingPlatform(92, 92, 0x38bdf8, '06 NEXUS TERMINAL')
    ];
    landingPads.forEach((pad) => scene.add(pad.padGroup));

    // 4. Procedural Monuments + Tilted Tech Asteroid Belt
    const { asteroids, beltCenter, beltTiltX, updateArchitecture } = buildSectorArchitecture(scene);

    // Instant load ready — zero external GLB bottlenecks!
    setIsLoaded(true);

    // 5. Collision Sparks
    const sparkCount = 90;
    const sparkGeo = new THREE.BufferGeometry();
    const sparkPositions = new Float32Array(sparkCount * 3);
    const sparkVelocities = new Float32Array(sparkCount * 3);
    const sparkLifetimes = new Float32Array(sparkCount);
    for (let i = 0; i < sparkCount; i++) sparkPositions[i * 3 + 1] = -999;
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
    const sparkMesh = new THREE.Points(
      sparkGeo,
      new THREE.PointsMaterial({
        size: 2.2,
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending
      })
    );
    scene.add(sparkMesh);

    const triggerSparks = (x, y, z) => {
      for (let i = 0; i < 22; i++) {
        const idx = Math.floor(Math.random() * sparkCount);
        sparkPositions[idx * 3] = x;
        sparkPositions[idx * 3 + 1] = y;
        sparkPositions[idx * 3 + 2] = z;
        sparkVelocities[idx * 3] = (Math.random() - 0.5) * 14;
        sparkVelocities[idx * 3 + 1] = (Math.random() - 0.5) * 9;
        sparkVelocities[idx * 3 + 2] = (Math.random() - 0.5) * 14;
        sparkLifetimes[idx] = 0.55 + Math.random() * 0.4;
      }
      sparkGeo.attributes.position.needsUpdate = true;
    };

    // Static Obstacles aligned strictly with expanded landmarks
    const staticObstacles = [
      { x: 0, z: -26, radius: 7.5 },      // Stargate Complex
      { x: -138, z: -138, radius: 14.5 }, // SPIT Citadel
      { x: 138, z: -138, radius: 13.5 },  // Arka Telecom Relay
      { x: -138, z: 138, radius: 14.0 },  // SMB AI Core
      { x: 0, z: -140, radius: 16.0 },    // Tech Asteroid Belt Singularity Core
      { x: 138, z: 138, radius: 14.5 }    // Nexus Vault
    ];

    const SHIP_DOCK_Y = 0.72;
    const flightState = {
      x: 0,
      y: SHIP_DOCK_Y,
      z: 22.0,
      vx: 0,
      vz: 0,
      yaw: Math.PI,
      roll: 0,
      pitch: 0,
      speed: 0
    };

    let flightPhase = 'docked'; // 'docked' | 'spline_transit'
    let trackedChapter = 0;
    let activeSpline = null; // { curve, totalLength, duration, elapsed, targetYaw }
    let prevYaw = Math.PI;
    let wasBoosting = false;

    const keys = { forward: false, backward: false, left: false, right: false, boost: false };

    const handleKeyDown = (e) => {
      ensureAudioInitialized(true);
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        if (navModeRef.current === 'auto') {
          setNavMode('free');
        }
        if (isDockedRef.current) {
          setIsDocked(false);
          flightPhase = 'free';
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

    // Instant Skip-to-Dock (Land Now button during flight)
    const landNow = (targetIndex = null) => {
      const idx = targetIndex !== null ? targetIndex : currentChapterRef.current;
      const targetPad = chapters[idx];
      if (!targetPad) return;
      flightState.x = targetPad.coord.x;
      flightState.z = targetPad.coord.z;
      flightState.y = SHIP_DOCK_Y;
      flightState.yaw = targetPad.coord.yaw;
      flightState.vx = 0;
      flightState.vz = 0;
      flightState.roll = 0;
      flightState.pitch = 0;
      flightState.speed = 0;
      prevYaw = flightState.yaw;
      activeSpline = null;
      flightPhase = 'docked';
      trackedChapter = idx;
      setIsDocked(true);
      setTourTimeLeft(8);
      triggerSparks(flightState.x, SHIP_DOCK_Y, flightState.z);
      if (audioEngineRef.current && !isMutedRef.current) {
        audioEngineRef.current.playDocking();
      }
    };
    landNowRef.current = landNow;
    warpToSectorRef.current = (tx, tz) => {
      const idx = chapters.findIndex((c) => Math.hypot(c.coord.x - tx, c.coord.z - tz) < 15);
      landNow(idx !== -1 ? idx : currentChapterRef.current);
    };

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMob = width < 768;
      setIsMobile(isMob);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      if (composer) composer.setSize(width, height);
    };
    window.addEventListener('resize', handleResize);

    // Reusable vectors for zero GC churn per frame
    const splinePos = new THREE.Vector3();
    const splineTan = new THREE.Vector3();
    const camLookTarget = new THREE.Vector3(0, 2.8, -14);
    const desiredCamPos = new THREE.Vector3();
    const desiredLookAt = new THREE.Vector3();

    let animId = null;
    const clock = new THREE.Clock();
    const FREE_MAX_SPD = 62.0;
    // Adaptive post-processing toggle: automatically falls back to lightweight single-pass render on slow GPUs
    let slowFramesCount = 0;
    let usePostFX = Boolean(composer);

    const animate = () => {
      const delta = Math.min(clock.getDelta(), 0.06);
      const time = clock.getElapsedTime();

      nebulaUniforms.uTime.value = time;
      updateArchitecture(time);

      const isAuto = navModeRef.current === 'auto';
      const touch = touchStateRef.current;

      let throttle = 0;
      let activeBoost = false;

      if (isAuto) {
        // Trigger smooth Catmull-Rom flight spline whenever chapter changes or auto tour resumes mid-air
        const needsTransit =
          trackedChapter !== currentChapterRef.current ||
          (flightPhase !== 'docked' && !activeSpline);

        if (needsTransit) {
          const fromIdx = trackedChapter;
          const toIdx = currentChapterRef.current;
          trackedChapter = toIdx;

          activeSpline = {
            ...buildSmoothFlightSpline({
              startPos: { x: flightState.x, y: flightState.y, z: flightState.z },
              startYaw: flightState.yaw,
              fromIdx,
              toIdx,
              chapters,
              obstacles: staticObstacles,
              dockY: SHIP_DOCK_Y,
              cruiseY: 4.4
            }),
            elapsed: 0
          };
          flightPhase = 'spline_transit';
          setIsDocked(false);
          if (audioEngineRef.current && !isMutedRef.current) {
            audioEngineRef.current.playLiftoff();
          }
        }

        const targetChapter = chapters[currentChapterRef.current];

        if (flightPhase === 'docked') {
          flightState.x = targetChapter.coord.x;
          flightState.z = targetChapter.coord.z;
          flightState.yaw = targetChapter.coord.yaw;
          flightState.y = SHIP_DOCK_Y + Math.sin(time * 2.4) * 0.025;
          flightState.vx = 0;
          flightState.vz = 0;
          flightState.speed = 0;
          flightState.roll *= Math.exp(-8 * delta);
          flightState.pitch *= Math.exp(-8 * delta);
          prevYaw = flightState.yaw;
          throttle = 0;
          setSpeedKnots(0);
        } else if (activeSpline) {
          activeSpline.elapsed += delta;
          const rawT = Math.min(1.0, activeSpline.elapsed / activeSpline.duration);

          if (rawT >= 1.0) {
            flightState.x = targetChapter.coord.x;
            flightState.z = targetChapter.coord.z;
            flightState.y = SHIP_DOCK_Y;
            flightState.yaw = targetChapter.coord.yaw;
            flightState.vx = 0;
            flightState.vz = 0;
            flightState.speed = 0;
            activeSpline = null;
            flightPhase = 'docked';
            setIsDocked(true);
            setTourTimeLeft(8);
            triggerSparks(flightState.x, SHIP_DOCK_Y, flightState.z);
            if (audioEngineRef.current && !isMutedRef.current) {
              audioEngineRef.current.playDocking();
            }
          } else {
            // Strictly clamp u inside [0, 0.9995] so Three.js Curve.getPointAt never indexes undefined past end
            const u = THREE.MathUtils.clamp(easeQuinticInOut(rawT), 0.0, 0.9995);

            activeSpline.curve.getPointAt(u, splinePos);
            activeSpline.curve.getTangentAt(u, splineTan);

            const prevX = flightState.x;
            const prevZ = flightState.z;
            flightState.x = splinePos.x;
            flightState.y = splinePos.y;
            flightState.z = splinePos.z;

            const invDt = delta > 0.0005 ? 1 / delta : 60;
            flightState.vx = (flightState.x - prevX) * invDt;
            flightState.vz = (flightState.z - prevZ) * invDt;
            flightState.speed = Math.hypot(flightState.vx, flightState.vz);
            setSpeedKnots(Math.round(flightState.speed * 4.2));

            // Smooth nose heading alignment: follows curve tangent during flight and glides straight down final 38m runway
            const pathYaw = Math.atan2(splineTan.x, splineTan.z);
            const finalBlend = THREE.MathUtils.smoothstep(rawT, 0.92, 0.995);
            let yawDelta = activeSpline.targetYaw - pathYaw;
            while (yawDelta > Math.PI) yawDelta -= Math.PI * 2;
            while (yawDelta < -Math.PI) yawDelta += Math.PI * 2;
            const desiredYaw = pathYaw + yawDelta * finalBlend;

            let diffYaw = desiredYaw - flightState.yaw;
            while (diffYaw > Math.PI) diffYaw -= Math.PI * 2;
            while (diffYaw < -Math.PI) diffYaw += Math.PI * 2;
            const yawAlpha = 1 - Math.exp(-7.5 * delta);
            flightState.yaw += diffYaw * yawAlpha;

            // Curvature-driven aerodynamic banking roll + climb/flare pitch
            let frameTurn = flightState.yaw - prevYaw;
            while (frameTurn > Math.PI) frameTurn -= Math.PI * 2;
            while (frameTurn < -Math.PI) frameTurn += Math.PI * 2;
            prevYaw = flightState.yaw;
            const angularVel = frameTurn * invDt;
            const targetRoll = THREE.MathUtils.clamp(-angularVel * 0.34, -0.48, 0.48) * (1 - finalBlend * 0.9);
            const targetPitch = THREE.MathUtils.clamp(-splineTan.y * 0.72, -0.25, 0.25);
            const attAlpha = 1 - Math.exp(-7.5 * delta);
            flightState.roll += (targetRoll - flightState.roll) * attAlpha;
            flightState.pitch += (targetPitch - flightState.pitch) * attAlpha;

            throttle = rawT < 0.85 ? Math.sin(rawT * Math.PI) : 0.08;
            activeBoost = rawT > 0.16 && rawT < 0.7 && activeSpline.totalLength > 35;
          }
        }
      } else {
        // ─── MANUAL FREE ROAM PHYSICS ───
        activeSpline = null;
        let steer = 0;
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

        flightState.y = 2.4 + Math.sin(time * 3.4) * 0.12;

        const ACCEL = activeBoost ? 105.0 : 54.0;
        const MAX_SPD = activeBoost ? FREE_MAX_SPD : 34.0;
        const TURN_RATE = 3.0;
        const DRAG = 0.948;

        flightState.yaw += steer * TURN_RATE * delta;
        if (throttle > 0.05) {
          flightState.vx += Math.sin(flightState.yaw) * throttle * ACCEL * delta;
          flightState.vz += Math.cos(flightState.yaw) * throttle * ACCEL * delta;
        } else if (throttle < -0.05) {
          flightState.vx += Math.sin(flightState.yaw) * throttle * ACCEL * 0.6 * delta;
          flightState.vz += Math.cos(flightState.yaw) * throttle * ACCEL * 0.6 * delta;
        }

        const forwardX = Math.sin(flightState.yaw);
        const forwardZ = Math.cos(flightState.yaw);
        const rightX = forwardZ;
        const rightZ = -forwardX;

        const vFwd = flightState.vx * forwardX + flightState.vz * forwardZ;
        const vLat = (flightState.vx * rightX + flightState.vz * rightZ) * Math.pow(0.84, delta * 60);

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

        const WORLD_BOUND = 260;
        if (Math.abs(flightState.x) > WORLD_BOUND) {
          flightState.x = Math.sign(flightState.x) * WORLD_BOUND;
          flightState.vx *= -0.5;
        }
        if (Math.abs(flightState.z) > WORLD_BOUND) {
          flightState.z = Math.sign(flightState.z) * WORLD_BOUND;
          flightState.vz *= -0.5;
        }

        const attAlpha = 1 - Math.exp(-8.0 * delta);
        flightState.roll += (-steer * 0.44 - flightState.roll) * attAlpha;
        flightState.pitch += ((throttle > 0 ? -0.11 : throttle < 0 ? 0.09 : 0) - flightState.pitch) * attAlpha;

        // Manual docking near any pad at low speed
        let nearestPad = null;
        for (let i = 0; i < chapters.length; i++) {
          const ch = chapters[i];
          if (Math.hypot(flightState.x - ch.coord.x, flightState.z - ch.coord.z) < 8.0) {
            nearestPad = ch;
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

        // Free-Roam Static Obstacle Collision
        const shipColRadius = 1.6;
        for (let i = 0; i < staticObstacles.length; i++) {
          const obs = staticObstacles[i];
          const dx = flightState.x - obs.x;
          const dz = flightState.z - obs.z;
          const dist = Math.hypot(dx, dz);
          const minDist = obs.radius + shipColRadius;
          if (dist < minDist && dist > 0.001) {
            const nx = dx / dist;
            const nz = dz / dist;
            flightState.x += nx * (minDist - dist);
            flightState.z += nz * (minDist - dist);
            const vDotN = flightState.vx * nx + flightState.vz * nz;
            if (vDotN < 0) {
              flightState.vx -= nx * vDotN * 1.3;
              flightState.vz -= nz * vDotN * 1.3;
              triggerSparks(flightState.x, flightState.y, flightState.z);
              if (audioEngineRef.current && !isMutedRef.current) audioEngineRef.current.playThud();
            }
          }
        }
      }

      if (activeBoost && !wasBoosting && audioEngineRef.current && !isMutedRef.current) {
        audioEngineRef.current.playBoost();
      }
      wasBoosting = activeBoost;
      setIsBoosting(activeBoost);

      // Apply ship transform cleanly (Euler YXZ prevents gimbal roll distortion!)
      shipGroup.position.set(flightState.x, flightState.y, flightState.z);
      shipGroup.rotation.order = 'YXZ';
      shipGroup.rotation.set(flightState.pitch, flightState.yaw, flightState.roll);

      // Thruster plumes & contrails
      const isLanded = flightPhase === 'docked' && isAuto;
      const speedRatio = Math.min(1.0, flightState.speed / 30.0);
      const thrustIntensity = isLanded ? 0.12 : Math.min(1.0, speedRatio + (throttle > 0 ? 0.35 : 0));
      const stretchZ = isLanded ? 0.22 : 0.45 + thrustIntensity * 1.45;
      const stretchRad = isLanded ? 0.45 : 0.78 + thrustIntensity * 0.32;

      exhaustLeft.scale.set(stretchRad, stretchRad, stretchZ);
      exhaustRight.scale.set(stretchRad, stretchRad, stretchZ);
      innerCoreLeft.scale.set(stretchRad * 0.85, stretchRad * 0.85, stretchZ * 1.05);
      innerCoreRight.scale.set(stretchRad * 0.85, stretchRad * 0.85, stretchZ * 1.05);

      exhaustMat.color.setHex(activeBoost ? 0xf59e0b : 0x00f0ff);
      innerCoreMat.color.setHex(activeBoost ? 0xfff7ed : 0xffffff);
      engineLight.color.setHex(activeBoost ? 0xf59e0b : 0x00f0ff);
      engineLight.intensity = isLanded ? 0.3 : 1.0 + thrustIntensity * 1.4;

      wingtipTrails.update(shipGroup, speedRatio, activeBoost, isLanded);

      // Live procedural sound modulation (passes both speed and active acceleration throttle)
      if (audioEngineRef.current && !isMutedRef.current) {
        audioEngineRef.current.updateFlightTelemetry({
          speedRatio,
          throttle: Math.max(0, throttle),
          activeBoost,
          isLanded
        });
      }

      // Inclined Orbital Asteroid Revolution & Free-Roam Collision
      const shipColRadius = 1.6;
      for (let i = 0; i < asteroids.length; i++) {
        const ast = asteroids[i];
        const curAngle = ast.baseAngle + time * 0.055;
        const localX = Math.cos(curAngle) * ast.semiX;
        const localZ = Math.sin(curAngle) * ast.semiZ;

        const orbitX = beltCenter.x + localX;
        const orbitY = beltCenter.y - localZ * Math.sin(beltTiltX);
        const orbitZ = beltCenter.z + localZ * Math.cos(beltTiltX);

        ast.offsetX += ast.vx * delta;
        ast.offsetZ += ast.vz * delta;
        ast.vx *= Math.pow(0.9, delta * 60);
        ast.vz *= Math.pow(0.9, delta * 60);
        ast.offsetX *= Math.pow(0.94, delta * 60);
        ast.offsetZ *= Math.pow(0.94, delta * 60);

        ast.x = orbitX + ast.offsetX;
        ast.z = orbitZ + ast.offsetZ;
        ast.y = orbitY + Math.sin(time * 2.0 + i) * 0.28;

        ast.mesh.position.set(ast.x, ast.y, ast.z);
        ast.mesh.rotation.x += ast.rotSpeedX;
        ast.mesh.rotation.y += ast.rotSpeedY;
        ast.sprite.position.set(ast.x, ast.y + ast.radius + 1.1, ast.z);

        // Dynamic impact only when manually flying near belt
        if (!isAuto) {
          const dx = flightState.x - ast.x;
          const dz = flightState.z - ast.z;
          const dy = flightState.y - ast.y;
          const dist3D = Math.hypot(dx, dy, dz);
          const minDist = ast.radius + shipColRadius;
          if (dist3D < minDist && dist3D > 0.001) {
            const nx = dx / dist3D;
            const nz = dz / dist3D;
            ast.offsetX -= nx * (minDist - dist3D) * 0.6;
            ast.offsetZ -= nz * (minDist - dist3D) * 0.6;
            ast.vx -= nx * 12;
            ast.vz -= nz * 12;
            triggerSparks(ast.x, ast.y, ast.z);
            if (audioEngineRef.current && !isMutedRef.current) audioEngineRef.current.playThud();
          }
        }
      }

      // Sparks update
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

      landingPads.forEach((pad) => {
        pad.ringMesh.rotation.z += 0.006;
        pad.innerRing.rotation.z -= 0.012;
      });

      // ─── ASPECT-AWARE CINEMATIC CHASE CAMERA (Full Monument + Full Pad + Clear Card Framing) ───
      const isTechStation = isLanded && currentChapterRef.current === 4;
      const aspect = width / Math.max(1, height);
      const portraitBoostFov = aspect < 0.82 ? THREE.MathUtils.clamp(68 + (0.65 - aspect) * 28, 60, 78) : 58;
      const baseFov = isMob ? portraitBoostFov : isTechStation ? 50 : 48;
      const targetFov = baseFov + speedRatio * 7.0 + (activeBoost ? 4.0 : 0);
      camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-5.0 * delta));
      camera.updateProjectionMatrix();

      const camDistance = isLanded
        ? isMob
          ? isTechStation
            ? 25.0
            : 28.5
          : isTechStation
          ? 18.0
          : 23.0
        : (isMob ? 23.5 : 17.5) + speedRatio * 3.8;

      const camHeight = isLanded
        ? isMob
          ? isTechStation
            ? 6.6
            : 8.2
          : isTechStation
          ? 5.8
          : 7.0
        : (isMob ? 8.6 : 6.0) + speedRatio * 1.4;

      desiredCamPos.set(
        flightState.x - Math.sin(flightState.yaw) * camDistance,
        flightState.y + camHeight,
        flightState.z - Math.cos(flightState.yaw) * camDistance
      );

      // Gentle camera obstruction guard against monumental buildings
      for (let i = 0; i < staticObstacles.length; i++) {
        const obs = staticObstacles[i];
        const cdx = desiredCamPos.x - obs.x;
        const cdz = desiredCamPos.z - obs.z;
        const cdist = Math.hypot(cdx, cdz);
        const minCamDist = obs.radius + 3.2;
        if (cdist < minCamDist && cdist > 0.001) {
          const push = minCamDist - cdist;
          desiredCamPos.x += (cdx / cdist) * push;
          desiredCamPos.z += (cdz / cdist) * push;
          desiredCamPos.y = Math.max(desiredCamPos.y, 7.5);
        }
      }

      const camFollowAlpha = 1 - Math.exp(-6.5 * delta);
      camera.position.lerp(desiredCamPos, camFollowAlpha);

      // LookAt framing keeps entire octagon pad, ship, monument & holographic label inside safe zone
      const lookDist = isTechStation ? 28.0 : isLanded ? 26.0 : 6.5 + speedRatio * 2.5;
      const targetLookY = isTechStation
        ? isMob
          ? 2.8
          : 5.4
        : isMob
        ? isLanded
          ? flightState.y + 1.8
          : flightState.y + 0.25
        : isLanded
        ? flightState.y + 4.2
        : flightState.y + 0.9;

      desiredLookAt.set(
        flightState.x + Math.sin(flightState.yaw) * lookDist,
        targetLookY,
        flightState.z + Math.cos(flightState.yaw) * lookDist
      );
      camLookTarget.lerp(desiredLookAt, 1 - Math.exp(-8.5 * delta));
      camera.lookAt(camLookTarget);
      camera.rotateZ(-flightState.roll * 0.16);

      starField.rotation.y = time * 0.002;
      cosmicDust.rotation.y = time * 0.004;

      if (usePostFX && delta > 0.045) {
        slowFramesCount++;
        if (slowFramesCount > 35) {
          usePostFX = false;
        }
      } else if (slowFramesCount > 0) {
        slowFramesCount = Math.max(0, slowFramesCount - 1);
      }

      if (usePostFX && composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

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

      if (audioEngineRef.current) {
        audioEngineRef.current.dispose();
        audioEngineRef.current = null;
      }
      if (envRT) envRT.dispose();
      if (composerRT) composerRT.dispose();
      if (composer) composer.dispose();
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [chapters]);

  // Mobile Virtual Joystick Handlers (direct DOM transform on thumb for lag-free visual feedback)
  const updateThumbVisual = (vx, vy) => {
    if (joystickThumbRef.current) {
      joystickThumbRef.current.style.transform = `translate(${vx * 35}px, ${-vy * 35}px)`;
    }
  };

  const handleJoystickStart = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    ensureAudioInitialized(true);
    if (navMode === 'auto') setNavMode('free');
    if (isDocked) setIsDocked(false);
    const touch = e.touches[0];
    touchStateRef.current = {
      ...touchStateRef.current,
      active: true,
      startX: touch.clientX,
      startY: touch.clientY,
      vectorX: 0,
      vectorY: 0
    };
    updateThumbVisual(0, 0);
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

    const vx = (Math.cos(angle) * dist) / maxRadius;
    const vy = (-Math.sin(angle) * dist) / maxRadius;
    touchStateRef.current.vectorX = vx;
    touchStateRef.current.vectorY = vy;
    updateThumbVisual(vx, vy);
  };

  const handleJoystickEnd = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    touchStateRef.current = {
      ...touchStateRef.current,
      active: false,
      vectorX: 0,
      vectorY: 0
    };
    updateThumbVisual(0, 0);
  };

  const requestFullscreenSafe = () => {
    const el = document.documentElement;
    if (el.requestFullscreen && !document.fullscreenElement) {
      el.requestFullscreen().catch(() => {});
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (active) {
        setShowFsBanner(true);
        if (fsTimerRef.current) clearTimeout(fsTimerRef.current);
        fsTimerRef.current = setTimeout(() => setShowFsBanner(false), 4500);
      } else {
        setShowFsBanner(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);

    // Best-effort fullscreen on initial load + automatic engage on first real user gesture (browsers require gesture)
    if (!hasAttemptedAutoFsRef.current) {
      requestFullscreenSafe();
    }
    const engageOnFirstGesture = () => {
      if (!hasAttemptedAutoFsRef.current) {
        hasAttemptedAutoFsRef.current = true;
        requestFullscreenSafe();
      }
      window.removeEventListener('pointerdown', engageOnFirstGesture);
      window.removeEventListener('keydown', engageOnFirstGesture);
    };
    window.addEventListener('pointerdown', engageOnFirstGesture, { passive: true });
    window.addEventListener('keydown', engageOnFirstGesture, { passive: true });

    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('pointerdown', engageOnFirstGesture);
      window.removeEventListener('keydown', engageOnFirstGesture);
      if (fsTimerRef.current) clearTimeout(fsTimerRef.current);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      hasAttemptedAutoFsRef.current = true;
      requestFullscreenSafe();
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

      {/* Minimal Startup Fade */}
      {!isLoaded && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#02040a]/95 backdrop-blur-md">
          <div className="flex items-center gap-3 text-cyan-400 font-mono text-sm tracking-widest animate-pulse">
            <Rocket size={20} className="animate-bounce" />
            <span>INITIALIZING SPACE JOURNEY MODE...</span>
          </div>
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
                ensureAudioInitialized(true);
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
                ensureAudioInitialized(true);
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
              onClick={() => navigateToStation(idx)}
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
            className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
              !isMuted
                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-sm shadow-cyan-500/20'
                : 'bg-slate-900/80 border-slate-700/60 text-slate-300 hover:text-white hover:border-cyan-500/50'
            }`}
            title={isMuted ? 'Enable Spatial Synth Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            <span className="hidden lg:inline">{isMuted ? 'Sound Off' : 'Sound On'}</span>
          </button>

          <button
            onClick={toggleFullscreen}
            className={`p-1.5 sm:p-2 rounded-xl border transition-all flex items-center gap-1 ${
              isFullscreen
                ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-300'
                : 'border-slate-700/60 bg-slate-900/80 text-slate-300 hover:text-white'
            }`}
            title={isFullscreen ? 'Exit Fullscreen (ESC)' : 'Enter Fullscreen (ESC to exit)'}
          >
            {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          </button>
        </div>
      </header>

      {/* Mobile Station Carousel (Zero-scroll centered prev / active / next carousel + 6 direct pips + swipe) */}
      <div
        className="md:hidden absolute top-[48px] left-0 right-0 z-20 px-2.5 py-1.5 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/60"
        onTouchStart={(e) => {
          if (e.touches && e.touches[0]) carouselSwipeStartXRef.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (carouselSwipeStartXRef.current === null || !e.changedTouches || !e.changedTouches[0]) return;
          const dx = e.changedTouches[0].clientX - carouselSwipeStartXRef.current;
          carouselSwipeStartXRef.current = null;
          if (dx > 36) {
            navigateToStation(currentChapter > 0 ? currentChapter - 1 : chapters.length - 1);
          } else if (dx < -36) {
            navigateToStation((currentChapter + 1) % chapters.length);
          }
        }}
      >
        {(() => {
          const shortNames = ['01 Intro', '02 SPIT', '03 Arka', '04 SMB AI', '05 Tech', '06 Nexus'];
          const prevIdx = currentChapter > 0 ? currentChapter - 1 : chapters.length - 1;
          const nextIdx = (currentChapter + 1) % chapters.length;
          const curCh = chapters[currentChapter];
          return (
            <>
              <div className="flex items-center justify-between gap-1.5">
                <button
                  onClick={() => navigateToStation(prevIdx)}
                  className="flex items-center gap-0.5 px-2 py-1 rounded-full bg-slate-900/75 border border-slate-800 text-[10px] font-medium text-slate-400 active:scale-95 transition-all min-w-[72px]"
                  aria-label="Previous station"
                >
                  <ChevronLeft size={12} className="text-slate-300 flex-shrink-0" />
                  <span className="truncate">{shortNames[prevIdx]}</span>
                </button>

                <button
                  onClick={() => navigateToStation(currentChapter)}
                  className="flex items-center justify-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/95 border text-[11px] font-bold text-white shadow-sm transition-all flex-1 max-w-[168px]"
                  style={{ borderColor: `${curCh.color}88` }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0 animate-pulse"
                    style={{ backgroundColor: curCh.color }}
                  />
                  <span className="truncate">{shortNames[currentChapter]}</span>
                  <span className="text-[9px] font-mono text-slate-400">
                    {currentChapter + 1}/{chapters.length}
                  </span>
                </button>

                <button
                  onClick={() => navigateToStation(nextIdx)}
                  className="flex items-center justify-end gap-0.5 px-2 py-1 rounded-full bg-slate-900/75 border border-slate-800 text-[10px] font-medium text-slate-400 active:scale-95 transition-all min-w-[72px]"
                  aria-label="Next station"
                >
                  <span className="truncate">{shortNames[nextIdx]}</span>
                  <ChevronRight size={12} className="text-slate-300 flex-shrink-0" />
                </button>
              </div>

              <div className="flex items-center justify-center gap-1.5 mt-1.5">
                {chapters.map((ch, idx) => {
                  const active = currentChapter === idx;
                  return (
                    <button
                      key={ch.id}
                      onClick={() => navigateToStation(idx)}
                      aria-label={`Jump to ${shortNames[idx]}`}
                      className={`h-1.5 rounded-full transition-all ${
                        active ? 'w-5' : 'w-1.5 bg-slate-700 hover:bg-slate-500'
                      }`}
                      style={active ? { backgroundColor: ch.color } : undefined}
                    />
                  );
                })}
              </div>
            </>
          );
        })()}
      </div>

      {/* Flight Telemetry Dashboard (Desktop only) */}
      <div className="hidden sm:flex absolute top-18 left-8 z-10 flex-col gap-1 p-2.5 rounded-xl border border-slate-800/40 bg-slate-950/30 backdrop-blur-md text-xs font-mono shadow-md">
        <div className="flex items-center justify-between gap-4 text-slate-400">
          <span>STATUS:</span>
          <span className={isDocked ? 'text-emerald-400 font-bold' : 'text-cyan-400 font-bold'}>
            {isDocked ? 'DOCKED ON PLATFORM' : isBoosting ? 'HYPER-CRUISE' : 'EN ROUTE'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4 text-slate-400">
          <span>VELOCITY:</span>
          <span className="text-white font-bold">{speedKnots} KTS</span>
        </div>
      </div>

      {/* Fullscreen Exit Notice Toast / Persistent Subtle Hint when active */}
      {(showFsBanner || isFullscreen) && (
        <div
          className={`hidden sm:flex absolute top-14 left-1/2 -translate-x-1/2 z-30 items-center gap-2 px-3.5 py-1.5 rounded-full border border-cyan-500/40 bg-slate-950/85 backdrop-blur-md text-xs font-mono text-cyan-200 shadow-lg transition-opacity duration-500 ${
            showFsBanner ? 'opacity-100' : 'opacity-70 hover:opacity-100'
          }`}
        >
          <span>FULLSCREEN MODE</span>
          <span className="text-slate-500">•</span>
          <span>
            Press <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-600 text-white font-bold">ESC</kbd> to exit
          </span>
        </div>
      )}

      {/* ═════ IN-FLIGHT TRANSIT STATUS PILL ═════ */}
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

      {/* ═════ DOCKED PLATFORM CHAPTER CARD ═════ */}
      {navMode === 'auto' && activeTourChapter && (
        <div
          className={`absolute z-20 transition-all duration-700 ease-out bottom-3 left-3 right-3 sm:bottom-5 sm:w-[350px] md:w-[385px] lg:w-[410px] ${
            dynamicSide === 'left' ? 'sm:left-5 sm:right-auto' : 'sm:right-5 sm:left-auto'
          } ${isDocked ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' : 'opacity-0 translate-y-8 scale-95 pointer-events-none'}`}
        >
          <div className="p-3.5 sm:p-5 rounded-2xl border border-cyan-500/25 bg-slate-950/85 sm:bg-slate-950/35 backdrop-blur-xl sm:backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.5)] relative overflow-hidden transition-all duration-500 max-h-[58vh] sm:max-h-none flex flex-col">
            <div
              className="absolute top-0 left-0 right-0 h-1 transition-all duration-500"
              style={{ background: activeTourChapter.color }}
            />

            {/* Row 1: Single-line Eyebrow Badge + Counter + Controls (never wraps 3/6 across lines) */}
            <div className="flex items-center justify-between gap-2 pb-2 mb-2.5 border-b border-slate-800/60">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span className="text-[10px] font-mono tracking-wider uppercase text-cyan-400 whitespace-nowrap truncate">
                  {activeTourChapter.badge}
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border border-slate-700/60 bg-slate-900/60 text-slate-200 whitespace-nowrap flex-shrink-0">
                  {currentChapter + 1}/{chapters.length}
                </span>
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
                    ensureAudioInitialized(true);
                    setNavMode('free');
                    setIsDocked(false);
                  }}
                  className="flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-amber-400 hover:border-amber-400 text-xs font-medium whitespace-nowrap transition-all"
                  title="Take manual flight controls"
                >
                  <Rocket size={12} />
                  <span className="text-[11px] sm:text-xs">Fly</span>
                </button>
              </div>
            </div>

            {/* Row 2: Station Icon + Full Title & Subtitle (no cramped truncation) */}
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center border text-white flex-shrink-0"
                style={{
                  backgroundColor: `${activeTourChapter.color}15`,
                  borderColor: `${activeTourChapter.color}40`
                }}
              >
                <activeTourChapter.icon size={18} style={{ color: activeTourChapter.color }} />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-xs sm:text-[15px] font-bold text-white leading-tight">
                  {activeTourChapter.title}
                </h2>
                {!isCardMinimized && (
                  <p className="text-[11px] sm:text-xs font-medium text-cyan-300 mt-0.5 leading-snug">
                    {activeTourChapter.subtitle}
                  </p>
                )}
              </div>
            </div>

            {isCardMinimized ? (
              <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => navigateToStation(currentChapter > 0 ? currentChapter - 1 : chapters.length - 1)}
                    className="p-1 rounded-md border border-slate-700/50 bg-slate-900/40 text-slate-300 hover:text-white"
                    title="Previous Chapter"
                  >
                    <SkipBack size={12} />
                  </button>
                  <button
                    onClick={() => setIsTourPlaying(!isTourPlaying)}
                    className="flex items-center gap-1 px-2 py-1 rounded-md border border-cyan-500/30 bg-cyan-500/15 text-cyan-300 text-xs font-semibold whitespace-nowrap"
                  >
                    {isTourPlaying ? <Pause size={11} /> : <Play size={11} className="fill-current" />}
                    <span>{isTourPlaying ? `${tourTimeLeft}s` : 'Paused'}</span>
                  </button>
                  <button
                    onClick={() => navigateToStation((currentChapter + 1) % chapters.length)}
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
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold no-underline border border-slate-700/50 bg-slate-800/40 text-slate-200 hover:border-cyan-400 hover:text-cyan-300 transition-all whitespace-nowrap"
                >
                  <Download size={11} />
                  <span>Resume</span>
                </a>
              </div>
            ) : (
              <>
                <p className={`text-xs text-slate-300 mt-2 leading-relaxed ${mobileExpanded ? 'block' : 'hidden sm:block'}`}>
                  {activeTourChapter.desc}
                </p>

                <div className={`mt-2 pt-2 border-t border-slate-800/60 space-y-1 overflow-y-auto max-h-[140px] sm:max-h-none ${mobileExpanded ? 'block' : 'hidden sm:block'}`}>
                  {activeTourChapter.metrics.map((metric, idx) => (
                    <div key={idx} className="flex items-start gap-1.5 text-[11px] sm:text-xs text-slate-300">
                      <CheckCircle2 size={12} className="text-cyan-400 flex-shrink-0 mt-0.5" />
                      <span>{metric}</span>
                    </div>
                  ))}
                </div>

                <button
                  onClick={() => setMobileExpanded(!mobileExpanded)}
                  className="sm:hidden w-full mt-1.5 py-1 flex items-center justify-center gap-1 text-[11px] font-medium text-slate-400 hover:text-cyan-300 border-t border-slate-800/60 transition-colors"
                >
                  <span>{mobileExpanded ? 'Hide Details' : 'View Achievements & Details'}</span>
                  {mobileExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                </button>

                <div className="mt-2.5 sm:mt-3 pt-2 sm:pt-2.5 border-t border-slate-800/60 flex items-center justify-between gap-1.5 sm:gap-2">
                  <div className="flex items-center gap-1 sm:gap-1.5">
                    <button
                      onClick={() => navigateToStation(currentChapter > 0 ? currentChapter - 1 : chapters.length - 1)}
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
                      onClick={() => navigateToStation((currentChapter + 1) % chapters.length)}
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
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 p-2.5 px-4 rounded-full border border-slate-700/40 bg-slate-950/35 backdrop-blur-md text-xs font-mono text-slate-300 flex items-center gap-4 shadow-lg pointer-events-auto">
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

              <div
                onTouchStart={handleJoystickStart}
                onTouchMove={handleJoystickMove}
                onTouchEnd={handleJoystickEnd}
                onTouchCancel={handleJoystickEnd}
                className="absolute bottom-6 left-5 z-30 w-28 h-28 rounded-full border-2 border-cyan-500/40 bg-slate-950/50 backdrop-blur-md flex items-center justify-center touch-none select-none shadow-xl"
              >
                <div
                  ref={joystickThumbRef}
                  className="w-12 h-12 rounded-full bg-cyan-400/55 border border-cyan-300 shadow-lg pointer-events-none"
                />
              </div>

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
