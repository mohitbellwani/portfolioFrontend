import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import {
  Sparkles,
  Volume2,
  VolumeX,
  RotateCcw,
  Star,
  Heart,
  Crown,
  Trophy,
  Clock,
  ChevronDown,
  Play,
  History,
  Trash2,
  X,
  HelpCircle,
  Home,
} from 'lucide-react';
import { cuteAudio } from '../utils/cuteAudio';
import MatchWalkthrough from '../components/MatchWalkthrough';
import {
  CARD_THEMES,
  createRoundedRectShape,
  createRoundedFaceGeometry,
  createCardBackTexture,
  createCardFrontTexture,
  createSoftGlowTexture,
} from '../utils/matchCards3D';
import {
  VISUAL_THEMES,
  getVisualTheme,
  formatTimeClock,
  formatScoreTime,
  loadMatchHistory,
  saveMatchRun,
  clearMatchHistory,
} from '../utils/matchThemes';

const DIFFICULTIES = {
  easy: { key: 'easy', label: 'Easy', pairs: 6, badge: '3×4' },
  medium: { key: 'medium', label: 'Medium', pairs: 8, badge: '4×4' },
  hard: { key: 'hard', label: 'Hard', pairs: 10, badge: '4×5' },
};

const ENCOURAGEMENTS = [
  'Yay! ✨',
  'So Pretty! 💖',
  'Magic Match! 🦄',
  'Superstar! 🌟',
  'Sparkle Power! 🌈',
  'Amazing! 👑',
  'Sweet! 🧁',
];

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getGridDimensions(pairs, isPortrait) {
  if (pairs === 6) return isPortrait ? { cols: 3, rows: 4 } : { cols: 4, rows: 3 };
  if (pairs === 8) return { cols: 4, rows: 4 };
  return isPortrait ? { cols: 4, rows: 5 } : { cols: 5, rows: 4 };
}

function hasSeenWalkthrough(key) {
  try {
    return Boolean(localStorage.getItem(key));
  } catch {
    return false;
  }
}

function markWalkthroughSeen(key) {
  try {
    localStorage.setItem(key, '1');
  } catch {
    // Ignore storage errors
  }
}

export default function SparkleMatch() {
  const mountRef = useRef(null);
  const themeMenuRef = useRef(null);

  const [visualThemeId, setVisualThemeId] = useState('sparkle');
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [difficulty, setDifficulty] = useState('easy');
  const [gameStarted, setGameStarted] = useState(false);
  const [pairsFound, setPairsFound] = useState(0);
  const [moves, setMoves] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [finalTimeMs, setFinalTimeMs] = useState(null);
  const [isNewBest, setIsNewBest] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [walkthroughScreen, setWalkthroughScreen] = useState(() =>
    hasSeenWalkthrough('match_walkthrough_s1_v1') ? null : 'start'
  );
  const [history, setHistory] = useState(() => loadMatchHistory());
  const [toast, setToast] = useState(null);
  const [gameSeed, setGameSeed] = useState(0);

  const activeTheme = getVisualTheme(visualThemeId);

  const audioStartedRef = useRef(false);
  const toastTimerRef = useRef(null);
  const mismatchTimerRef = useRef(null);
  const gameStartedRef = useRef(false);
  const startTimeRef = useRef(0);
  const walkthroughPausedAtRef = useRef(null);
  const movesRef = useRef(0);

  const totalPairs = DIFFICULTIES[difficulty].pairs;

  useEffect(() => {
    gameStartedRef.current = gameStarted;
  }, [gameStarted]);

  useEffect(() => {
    movesRef.current = moves;
  }, [moves]);

  // Close theme dropdown when clicking outside
  useEffect(() => {
    if (!themeMenuOpen) return;
    const handleOutside = (e) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target)) {
        setThemeMenuOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, [themeMenuOpen]);

  // Live timer while game is active (pauses when walkthrough is open)
  useEffect(() => {
    if (!gameStarted || gameWon || walkthroughScreen) return;
    const interval = window.setInterval(() => {
      setElapsedMs(performance.now() - startTimeRef.current);
    }, 100);
    return () => window.clearInterval(interval);
  }, [gameStarted, gameWon, walkthroughScreen]);

  const triggerAudioStart = useCallback(() => {
    if (!audioStartedRef.current) {
      audioStartedRef.current = true;
      cuteAudio.ensureContext();
      cuteAudio.startBgm();
    }
  }, []);

  const showEncouragement = useCallback((streak) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    const base = ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
    const text = streak >= 2 ? `${base} (${streak}× Combo!)` : base;
    setToast({ id: Date.now(), text });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 1500);
  }, []);

  const handleToggleMute = () => {
    triggerAudioStart();
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    cuteAudio.setMuted(nextMuted);
    if (!nextMuted) {
      cuteAudio.playClick();
    }
  };

  const openWalkthrough = (screen) => {
    cuteAudio.playClick();
    if (gameStarted && !gameWon && walkthroughPausedAtRef.current === null) {
      walkthroughPausedAtRef.current = performance.now();
    }
    setWalkthroughScreen(screen);
  };

  const closeWalkthrough = () => {
    cuteAudio.playClick();
    if (walkthroughScreen === 'start') {
      markWalkthroughSeen('match_walkthrough_s1_v1');
    } else if (walkthroughScreen === 'play') {
      markWalkthroughSeen('match_walkthrough_s2_v1');
    }
    if (walkthroughPausedAtRef.current !== null && gameStarted && !gameWon) {
      startTimeRef.current += performance.now() - walkthroughPausedAtRef.current;
      walkthroughPausedAtRef.current = null;
    }
    setWalkthroughScreen(null);
  };

  const handleStartGame = () => {
    triggerAudioStart();
    cuteAudio.playClick();
    const now = performance.now();
    startTimeRef.current = now;
    setElapsedMs(0);
    setFinalTimeMs(null);
    setIsNewBest(false);
    setGameStarted(true);
    gameStartedRef.current = true;
    if (!hasSeenWalkthrough('match_walkthrough_s2_v1')) {
      walkthroughPausedAtRef.current = now;
      setWalkthroughScreen('play');
    }
  };

  const handleRestart = (nextDiff = difficulty, autoStart = false, nextThemeId = visualThemeId) => {
    triggerAudioStart();
    cuteAudio.playClick();
    if (mismatchTimerRef.current) {
      clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    setDifficulty(nextDiff);
    setVisualThemeId(nextThemeId);
    setPairsFound(0);
    setMoves(0);
    movesRef.current = 0;
    setElapsedMs(0);
    setFinalTimeMs(null);
    setIsNewBest(false);
    setGameWon(false);
    setToast(null);
    setGameStarted(autoStart);
    gameStartedRef.current = autoStart;
    walkthroughPausedAtRef.current = null;
    if (autoStart) {
      startTimeRef.current = performance.now();
    }
    setGameSeed((s) => s + 1);
  };

  const handleSelectTheme = (nextThemeId) => {
    setThemeMenuOpen(false);
    if (nextThemeId === visualThemeId) return;
    handleRestart(difficulty, false, nextThemeId);
  };

  const getBestTimeForDifficulty = useCallback(
    (diffKey) => {
      const matching = history.filter((h) => h.difficulty === diffKey);
      if (matching.length === 0) return null;
      return Math.min(...matching.map((h) => h.timeMs));
    },
    [history]
  );

  useEffect(() => {
    return () => {
      cuteAudio.stopBgm();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (mismatchTimerRef.current) clearTimeout(mismatchTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Renderer setup
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // 2. Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      0.1,
      120
    );

    const sceneTheme = getVisualTheme(visualThemeId);

    // 3. Dreamy Pastel Twilight Sky Dome
    const skyGeo = new THREE.SphereGeometry(55, 32, 32);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uTop: { value: new THREE.Color(sceneTheme.sky[0]) },
        uMid: { value: new THREE.Color(sceneTheme.sky[1]) },
        uBottom: { value: new THREE.Color(sceneTheme.sky[2]) },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uBottom;
        uniform float uTime;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y * 0.5 + 0.5;
          float wave = sin(vWorldPos.x * 0.08 + uTime * 0.25) * 0.04;
          float t = clamp(h + wave, 0.0, 1.0);
          vec3 col = mix(uBottom, uMid, smoothstep(0.05, 0.55, t));
          col = mix(col, uTop, smoothstep(0.48, 0.95, t));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    // 4. Lighting for Iridescent & Glossy Cards
    const ambientLight = new THREE.AmbientLight(sceneTheme.lights[0], 1.35);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#fffbeb', 2.0);
    keyLight.position.set(4, 7, 10);
    scene.add(keyLight);

    const pinkFill = new THREE.PointLight(sceneTheme.lights[1], 2.2, 30);
    pinkFill.position.set(-7, -3, 7);
    scene.add(pinkFill);

    const lavenderRim = new THREE.PointLight(sceneTheme.lights[2], 2.0, 30);
    lavenderRim.position.set(7, 4, 6);
    scene.add(lavenderRim);

    const glowTex = createSoftGlowTexture();

    // 5. Twinkling 3D Starfield & Fairy Dust
    const starCount = 160;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starPhases = new Float32Array(starCount);
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#fef08a'),
      new THREE.Color('#fbcfe8'),
      new THREE.Color('#bae6fd'),
      new THREE.Color('#e9d5ff'),
    ];

    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 32;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 22;
      starPositions[i * 3 + 2] = -4 - Math.random() * 16;
      const c = palette[i % palette.length];
      starColors[i * 3] = c.r;
      starColors[i * 3 + 1] = c.g;
      starColors[i * 3 + 2] = c.b;
      starPhases[i] = Math.random() * Math.PI * 2;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.42,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Floating Bokeh Orbs
    const bokehGroup = new THREE.Group();
    const bokehOrbs = [];
    const bokehGeo = new THREE.SphereGeometry(0.45, 16, 16);
    const bokehColors = sceneTheme.bokeh;
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: bokehColors[i % bokehColors.length],
        transparent: true,
        opacity: 0.18 + Math.random() * 0.14,
        depthWrite: false,
      });
      const orb = new THREE.Mesh(bokehGeo, mat);
      const scale = 0.6 + Math.random() * 1.4;
      orb.scale.setScalar(scale);
      orb.position.set(
        (Math.random() - 0.5) * 22,
        (Math.random() - 0.5) * 14,
        -3.5 - Math.random() * 8
      );
      bokehGroup.add(orb);
      bokehOrbs.push({
        mesh: orb,
        baseX: orb.position.x,
        baseY: orb.position.y,
        speed: 0.3 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
      });
    }
    scene.add(bokehGroup);

    // 6. Card Deck Creation
    const cardW = 1.56;
    const cardH = 2.12;
    const cardDepth = 0.08;
    const cornerRadius = 0.18;
    const bevelThickness = 0.035;

    const bodyShape = createRoundedRectShape(cardW, cardH, cornerRadius);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: cardDepth,
      bevelEnabled: true,
      bevelThickness,
      bevelSize: 0.035,
      bevelSegments: 4,
      curveSegments: 16,
    });
    bodyGeo.translate(0, 0, -cardDepth / 2);

    const faceGeo = createRoundedFaceGeometry(cardW * 0.96, cardH * 0.96, cornerRadius * 0.9);
    const auraGeo = createRoundedFaceGeometry(cardW * 1.12, cardH * 1.1, cornerRadius * 1.15);

    const maxAnisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
    const cardBackTex = createCardBackTexture(maxAnisotropy, sceneTheme.cardBack);
    const backMat = new THREE.MeshPhysicalMaterial({
      map: cardBackTex,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      roughness: 0.25,
      metalness: 0.15,
      iridescence: 0.8,
      iridescenceIOR: 1.3,
    });

    const selectedThemes = shuffleArray(CARD_THEMES).slice(0, totalPairs);
    const deckThemes = shuffleArray([...selectedThemes, ...selectedThemes]);

    const frontTextures = new Map();
    const frontMaterials = new Map();
    selectedThemes.forEach((theme) => {
      const tex = createCardFrontTexture(theme, maxAnisotropy);
      frontTextures.set(theme.id, tex);
      frontMaterials.set(
        theme.id,
        new THREE.MeshPhysicalMaterial({
          map: tex,
          clearcoat: 0.55,
          clearcoatRoughness: 0.18,
          roughness: 0.28,
          metalness: 0.04,
        })
      );
    });

    const cards = [];
    const hitMeshes = [];
    const boardGroup = new THREE.Group();
    scene.add(boardGroup);

    const frontZ = -(cardDepth / 2 + bevelThickness + 0.004);
    const backZ = cardDepth / 2 + bevelThickness + 0.004;

    deckThemes.forEach((theme, index) => {
      const cardGroup = new THREE.Group();

      // Pearlescent rimmed 3D body
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: sceneTheme.rimColor,
        emissive: '#000000',
        emissiveIntensity: 0,
        roughness: 0.22,
        metalness: 0.35,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        iridescence: 0.7,
      });
      const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
      bodyMesh.userData.cardIndex = index;
      cardGroup.add(bodyMesh);
      hitMeshes.push(bodyMesh);

      // Card Back (+Z when rotation.y === 0)
      const backMesh = new THREE.Mesh(faceGeo, backMat);
      backMesh.position.z = backZ;
      backMesh.userData.cardIndex = index;
      cardGroup.add(backMesh);
      hitMeshes.push(backMesh);

      // Card Front (-Z rotated 180° on Y so it faces +Z upright when flipped)
      const frontMesh = new THREE.Mesh(faceGeo, frontMaterials.get(theme.id));
      frontMesh.position.z = frontZ;
      frontMesh.rotation.y = Math.PI;
      frontMesh.userData.cardIndex = index;
      cardGroup.add(frontMesh);
      hitMeshes.push(frontMesh);

      // Soft golden/pink aura plane behind card for hover & matched glow
      const auraMat = new THREE.MeshBasicMaterial({
        color: '#fde047',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const auraMesh = new THREE.Mesh(auraGeo, auraMat);
      auraMesh.position.z = -cardDepth / 2 - bevelThickness - 0.02;
      cardGroup.add(auraMesh);

      boardGroup.add(cardGroup);

      cards.push({
        index,
        theme,
        group: cardGroup,
        bodyMat,
        auraMat,
        auraMesh,
        baseX: 0,
        baseY: 0,
        isFlipped: false,
        isMatched: false,
        flipProgress: 0, // 0 = face-down, 1 = face-up
        targetFlip: 0,
        hoverAmount: 0,
        tiltX: 0,
        tiltY: 0,
        wiggleTime: 0,
        celebrateTime: 0,
      });
    });

    // 7. Layout & Responsive Camera Framing
    const updateLayout = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      const isPortrait = w / h < 0.95;
      const { cols, rows } = getGridDimensions(totalPairs, isPortrait);

      const gapX = 0.28;
      const gapY = 0.28;
      const stepX = cardW + gapX;
      const stepY = cardH + gapY;

      const gridW = (cols - 1) * stepX + cardW;
      const gridH = (rows - 1) * stepY + cardH;

      cards.forEach((card, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        card.baseX = (col - (cols - 1) / 2) * stepX;
        card.baseY = ((rows - 1) / 2 - row) * stepY;
        card.group.position.x = card.baseX;
        card.group.position.y = card.baseY;
      });

      // Fit entire grid comfortably inside the <main> container with room for bottom hint
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const distV = (gridH * 1.26) / (2 * Math.tan(vFov / 2));
      const distH = (gridW * 1.14) / (2 * Math.tan(vFov / 2) * camera.aspect);
      camera.position.set(0, -0.12, Math.max(distV, distH, 7.2));
      camera.lookAt(0, -0.12, 0);
    };

    updateLayout();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateLayout) : null;
    if (resizeObserver) {
      resizeObserver.observe(container);
    }

    // 8. Celebratory 3D Sparkle Particle Bursts
    const burstParticles = [];
    const burstColors = ['#fde047', '#f472b6', '#38bdf8', '#c084fc', '#4ade80', '#ffffff'];

    const spawnBurst = (originPos, count = 28) => {
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);
      const velocities = [];

      for (let i = 0; i < count; i++) {
        positions[i * 3] = originPos.x;
        positions[i * 3 + 1] = originPos.y;
        positions[i * 3 + 2] = originPos.z + 0.3;

        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 3.4;
        velocities.push({
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed + 1.1,
          vz: (Math.random() - 0.2) * 2.5,
        });

        const col = new THREE.Color(burstColors[i % burstColors.length]);
        colors[i * 3] = col.r;
        colors[i * 3 + 1] = col.g;
        colors[i * 3 + 2] = col.b;
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const mat = new THREE.PointsMaterial({
        size: 0.36,
        map: glowTex,
        vertexColors: true,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const points = new THREE.Points(geo, mat);
      scene.add(points);
      burstParticles.push({ points, geo, mat, velocities, age: 0, maxAge: 1.15 });
    };

    // 9. Game State & Raycasting Interaction
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-99, -99);
    let hoveredCardIdx = -1;
    let firstSelectedIdx = null;
    let secondSelectedIdx = null;
    let isLocked = false;
    let localPairsFound = 0;
    let localStreak = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const getCardAtPointer = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        return hits[0].object.userData.cardIndex;
      }
      return -1;
    };

    const handlePointerMove = (e) => {
      if (!gameStartedRef.current) {
        hoveredCardIdx = -1;
        renderer.domElement.style.cursor = 'default';
        return;
      }
      const idx = getCardAtPointer(e.clientX, e.clientY);
      hoveredCardIdx = idx;
      if (idx !== -1 && !cards[idx].isFlipped && !cards[idx].isMatched && !isLocked) {
        renderer.domElement.style.cursor = 'pointer';
      } else {
        renderer.domElement.style.cursor = 'default';
      }
    };

    const handlePointerDown = (e) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      if (gameStartedRef.current) {
        triggerAudioStart();
      }
    };

    const handlePointerUp = (e) => {
      if (e.pointerType === 'touch') {
        hoveredCardIdx = -1;
      }
      if (!gameStartedRef.current) return;
      const dx = e.clientX - pointerDownPos.x;
      const dy = e.clientY - pointerDownPos.y;
      if (Math.hypot(dx, dy) > 14) return;

      if (isLocked) return;
      const idx = getCardAtPointer(e.clientX, e.clientY);
      if (idx === -1) return;

      const card = cards[idx];
      if (card.isFlipped || card.isMatched) return;

      // Flip card face-up
      card.isFlipped = true;
      card.targetFlip = 1;
      cuteAudio.playFlip();

      if (firstSelectedIdx === null) {
        firstSelectedIdx = idx;
        return;
      }

      // Second card flipped
      secondSelectedIdx = idx;
      isLocked = true;
      const nextMovesCount = movesRef.current + 1;
      movesRef.current = nextMovesCount;
      setMoves(nextMovesCount);

      const firstCard = cards[firstSelectedIdx];
      const secondCard = cards[secondSelectedIdx];

      if (firstCard.theme.id === secondCard.theme.id) {
        // Match!
        firstCard.isMatched = true;
        secondCard.isMatched = true;
        firstCard.celebrateTime = 0.001;
        secondCard.celebrateTime = 0.001;
        localPairsFound += 1;
        localStreak += 1;

        setPairsFound(localPairsFound);
        showEncouragement(localStreak);

        window.setTimeout(() => {
          cuteAudio.playMatch(localStreak);
          spawnBurst(firstCard.group.position, 30);
          spawnBurst(secondCard.group.position, 30);
        }, 220);

        firstSelectedIdx = null;
        secondSelectedIdx = null;
        isLocked = false;

        if (localPairsFound === totalPairs) {
          const completedMs = Math.max(100, performance.now() - startTimeRef.current);
          setElapsedMs(completedMs);
          setFinalTimeMs(completedMs);

          const prevBest = getBestTimeForDifficulty(difficulty);
          setIsNewBest(prevBest === null || completedMs < prevBest);

          const updatedHistory = saveMatchRun({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            themeId: sceneTheme.id,
            themeName: sceneTheme.name,
            themeEmoji: sceneTheme.emoji,
            difficulty,
            timeMs: completedMs,
            moves: nextMovesCount,
            playedAt: Date.now(),
          });
          setHistory(updatedHistory);

          window.setTimeout(() => {
            cuteAudio.playVictory();
            setGameWon(true);
            // Extra celebratory bursts across the board
            cards.forEach((c, i) => {
              window.setTimeout(() => spawnBurst(c.group.position, 18), i * 55);
            });
          }, 550);
        }
      } else {
        // Mismatch — gentle wiggle & flip back after ~900ms
        localStreak = 0;
        window.setTimeout(() => {
          firstCard.wiggleTime = 0.001;
          secondCard.wiggleTime = 0.001;
          cuteAudio.playMismatch();
        }, 320);

        mismatchTimerRef.current = window.setTimeout(() => {
          firstCard.isFlipped = false;
          firstCard.targetFlip = 0;
          secondCard.isFlipped = false;
          secondCard.targetFlip = 0;
          firstSelectedIdx = null;
          secondSelectedIdx = null;
          isLocked = false;
        }, 920);
      }
    };

    const handlePointerCancel = () => {
      hoveredCardIdx = -1;
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointermove', handlePointerMove);
    domEl.addEventListener('pointerdown', handlePointerDown);
    domEl.addEventListener('pointerup', handlePointerUp);
    domEl.addEventListener('pointercancel', handlePointerCancel);
    window.addEventListener('resize', updateLayout);

    // 10. Animation Loop
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      skyMat.uniforms.uTime.value = elapsed;

      // Subtle starfield drift & twinkle
      stars.rotation.z = elapsed * 0.012;
      starMat.opacity = 0.72 + Math.sin(elapsed * 1.8) * 0.16;

      // Floating bokeh orbs
      bokehOrbs.forEach((b) => {
        b.mesh.position.y = b.baseY + Math.sin(elapsed * b.speed + b.phase) * 0.55;
        b.mesh.position.x = b.baseX + Math.cos(elapsed * b.speed * 0.7 + b.phase) * 0.35;
      });

      // Animate cards
      cards.forEach((card) => {
        // Flip interpolation
        const flipSpeed = 6.2;
        card.flipProgress += (card.targetFlip - card.flipProgress) * Math.min(1, dt * flipSpeed);
        if (Math.abs(card.targetFlip - card.flipProgress) < 0.002) {
          card.flipProgress = card.targetFlip;
        }

        // Arc toward camera while flipping
        const arcZ = Math.sin(card.flipProgress * Math.PI) * 0.95;

        // Hover lift & tilt on face-down cards
        const isHovered = hoveredCardIdx === card.index && !card.isFlipped && !card.isMatched && !isLocked;
        card.hoverAmount += ((isHovered ? 1 : 0) - card.hoverAmount) * Math.min(1, dt * 10);

        const targetTiltX = isHovered ? -pointer.y * 0.16 : 0;
        const targetTiltY = isHovered ? pointer.x * 0.16 : 0;
        card.tiltX += (targetTiltX - card.tiltX) * Math.min(1, dt * 10);
        card.tiltY += (targetTiltY - card.tiltY) * Math.min(1, dt * 10);

        // Wiggle animation on mismatch
        let wiggleZ = 0;
        if (card.wiggleTime > 0) {
          card.wiggleTime += dt;
          if (card.wiggleTime < 0.45) {
            wiggleZ = Math.sin(card.wiggleTime * 34) * 0.11 * (1 - card.wiggleTime / 0.45);
          } else {
            card.wiggleTime = 0;
          }
        }

        // Celebratory bounce & spin on match
        let celebrateScale = 1;
        let celebrateSpin = 0;
        let celebrateZ = 0;
        if (card.celebrateTime > 0) {
          card.celebrateTime += dt;
          if (card.celebrateTime < 0.75) {
            const p = card.celebrateTime / 0.75;
            celebrateScale = 1 + Math.sin(p * Math.PI) * 0.16;
            celebrateSpin = Math.sin(p * Math.PI) * 0.25;
            celebrateZ = Math.sin(p * Math.PI) * 0.55;
          } else {
            card.celebrateTime = 0;
          }
        }

        const idleBob = Math.sin(elapsed * 1.6 + card.index * 0.55) * 0.03;

        card.group.position.x = card.baseX;
        card.group.position.y = card.baseY + idleBob + card.hoverAmount * 0.08;
        card.group.position.z = arcZ + card.hoverAmount * 0.28 + celebrateZ;

        card.group.rotation.y = card.flipProgress * Math.PI + card.tiltY + celebrateSpin;
        card.group.rotation.x = card.tiltX;
        card.group.rotation.z = wiggleZ;
        card.group.scale.setScalar(celebrateScale * (1 + card.hoverAmount * 0.04));

        // Rim glow & matched golden aura
        if (card.isMatched) {
          card.bodyMat.emissive.set('#fbbf24');
          card.bodyMat.emissiveIntensity = 0.25 + Math.sin(elapsed * 3 + card.index) * 0.08;
          card.auraMat.color.set('#fde047');
          card.auraMat.opacity = 0.32 + Math.sin(elapsed * 3 + card.index) * 0.1;
          card.auraMesh.position.z = cardDepth / 2 + bevelThickness + 0.015;
        } else if (card.hoverAmount > 0.02) {
          card.bodyMat.emissive.set('#f472b6');
          card.bodyMat.emissiveIntensity = card.hoverAmount * 0.38;
          card.auraMat.color.set('#fbcfe8');
          card.auraMat.opacity = card.hoverAmount * 0.35;
          card.auraMesh.position.z = -(cardDepth / 2 + bevelThickness + 0.015);
        } else {
          card.bodyMat.emissiveIntensity = 0;
          card.auraMat.opacity = 0;
        }
      });

      // Update sparkle burst particles
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const b = burstParticles[i];
        b.age += dt;
        if (b.age >= b.maxAge) {
          scene.remove(b.points);
          b.geo.dispose();
          b.mat.dispose();
          burstParticles.splice(i, 1);
          continue;
        }
        const posAttr = b.geo.attributes.position;
        for (let j = 0; j < b.velocities.length; j++) {
          const v = b.velocities[j];
          v.vy -= 3.2 * dt; // soft fairy gravity
          posAttr.setXYZ(
            j,
            posAttr.getX(j) + v.vx * dt,
            posAttr.getY(j) + v.vy * dt,
            posAttr.getZ(j) + v.vz * dt
          );
        }
        posAttr.needsUpdate = true;
        b.mat.opacity = 1 - b.age / b.maxAge;
      }

      renderer.render(scene, camera);
    };

    animate();

    // 11. Cleanup
    return () => {
      cancelAnimationFrame(animId);
      domEl.removeEventListener('pointermove', handlePointerMove);
      domEl.removeEventListener('pointerdown', handlePointerDown);
      domEl.removeEventListener('pointerup', handlePointerUp);
      domEl.removeEventListener('pointercancel', handlePointerCancel);
      window.removeEventListener('resize', updateLayout);
      if (resizeObserver) resizeObserver.disconnect();

      burstParticles.forEach((b) => {
        scene.remove(b.points);
        b.geo.dispose();
        b.mat.dispose();
      });

      cards.forEach((c) => {
        c.bodyMat.dispose();
        c.auraMat.dispose();
      });
      bodyGeo.dispose();
      faceGeo.dispose();
      auraGeo.dispose();
      skyGeo.dispose();
      skyMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      bokehGeo.dispose();
      bokehOrbs.forEach((b) => b.mesh.material.dispose());
      backMat.dispose();
      cardBackTex.dispose();
      glowTex.dispose();
      frontTextures.forEach((t) => t.dispose());
      frontMaterials.forEach((m) => m.dispose());

      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [difficulty, totalPairs, visualThemeId, gameSeed, showEncouragement, triggerAudioStart, getBestTimeForDifficulty]);

  const nextDifficultyKey = difficulty === 'easy' ? 'medium' : difficulty === 'medium' ? 'hard' : null;
  const currentBestMs = getBestTimeForDifficulty(difficulty);

  return (
    <div
      className="relative w-full h-[100dvh] overflow-hidden flex flex-col select-none"
      style={{
        background: activeTheme.pageBg,
        fontFamily: '"Nunito", "Quicksand", system-ui, sans-serif',
      }}
    >
      {/* Kid-Friendly Top HUD (non-overlapping flex header) */}
      <header className="relative z-30 shrink-0 px-2.5 pt-2.5 pb-1.5 sm:px-5 sm:pt-3.5 sm:pb-2 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          {/* Top-Left Theme Dropdown */}
          <div ref={themeMenuRef} data-tour="theme-dropdown" className="relative flex-1 md:flex-none min-w-0">
            <button
              type="button"
              onClick={() => {
                cuteAudio.playClick();
                setThemeMenuOpen((o) => !o);
              }}
              aria-expanded={themeMenuOpen}
              aria-label="Choose game theme"
              className="flex items-center gap-1.5 sm:gap-2 max-w-full rounded-full bg-white/90 hover:bg-white backdrop-blur-md px-2.5 py-1.5 sm:px-3.5 sm:py-2 shadow-lg border-2 border-pink-200 transition-transform active:scale-95 cursor-pointer"
            >
              <span className="text-base sm:text-lg leading-none shrink-0">
                {activeTheme.emoji}
              </span>
              <span
                className={`truncate font-extrabold text-xs sm:text-base bg-gradient-to-r ${activeTheme.accentGradient} bg-clip-text text-transparent`}
              >
                {activeTheme.name}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-purple-600 shrink-0 transition-transform ${
                  themeMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {themeMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setThemeMenuOpen(false)}
                />
                <div className="absolute left-0 mt-2 w-60 rounded-3xl bg-white/95 backdrop-blur-xl p-2 shadow-2xl border-2 border-pink-200 z-50">
                  <div className="px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-purple-400">
                    Choose Theme
                  </div>
                  <div className="space-y-1">
                    {VISUAL_THEMES.map((t) => {
                      const selected = t.id === visualThemeId;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleSelectTheme(t.id)}
                          className={`w-full flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-left text-sm font-bold transition-all cursor-pointer ${
                            selected
                              ? `bg-gradient-to-r ${t.buttonGradient} text-white shadow-md`
                              : 'text-purple-800 hover:bg-pink-50'
                          }`}
                        >
                          <span className="flex items-center gap-2">
                            <span className="text-base">{t.emoji}</span>
                            <span>{t.name}</span>
                          </span>
                          <span
                            className="w-4 h-4 rounded-full border border-white shadow-sm shrink-0"
                            style={{ background: t.swatch }}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Difficulty Selector Pills (iPad Landscape / Desktop >= 1024px) */}
          <div className="hidden lg:flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-md p-1.5 shadow-lg border-2 border-purple-200">
            {Object.values(DIFFICULTIES).map((d) => {
              const active = difficulty === d.key;
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => handleRestart(d.key, false)}
                  className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    active
                      ? `bg-gradient-to-r ${activeTheme.buttonGradient} text-white shadow-md scale-105`
                      : 'text-purple-700 hover:bg-pink-100/80'
                  }`}
                >
                  {d.label} <span className="opacity-85">({d.badge})</span>
                </button>
              );
            })}
          </div>

          {/* Right Controls & Desktop Stats */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div
              title="Time Taken"
              data-tour="play-timer"
              className="hidden sm:flex items-center gap-1.5 rounded-full bg-white/90 backdrop-blur-md px-3 py-2 shadow-md border-2 border-purple-200 text-purple-800 font-extrabold text-xs sm:text-sm tabular-nums"
            >
              <Clock className="w-4 h-4 text-purple-500" />
              <span>{formatTimeClock(elapsedMs)}</span>
            </div>

            <div
              data-tour="play-pairs"
              className="hidden sm:flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-md px-3 py-2 shadow-md border-2 border-amber-200 text-purple-800 font-bold text-xs sm:text-sm"
            >
              <Heart className="w-4 h-4 text-pink-500 fill-pink-400" />
              <span>
                {pairsFound}/{totalPairs}
              </span>
            </div>

            <div className="hidden lg:flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-md px-3 py-2 shadow-md border-2 border-sky-200 text-purple-800 font-bold text-xs sm:text-sm">
              <Star className="w-4 h-4 text-amber-400 fill-amber-300" />
              <span>{moves}</span>
            </div>

            <button
              type="button"
              onClick={() =>
                openWalkthrough(
                  showHistory
                    ? 'history'
                    : gameWon
                      ? 'victory'
                      : gameStarted
                        ? 'play'
                        : 'start'
                )
              }
              aria-label="How to Play Guide"
              className="flex items-center gap-1.5 rounded-full bg-white/90 hover:bg-purple-50 p-2 sm:px-3 sm:py-2 shadow-md border-2 border-purple-200 text-purple-700 font-bold text-xs sm:text-sm transition-transform active:scale-95 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-purple-500" />
              <span className="hidden xl:inline">Guide</span>
            </button>

            <button
              type="button"
              data-tour="history-btn"
              onClick={() => {
                cuteAudio.playClick();
                setShowHistory(true);
              }}
              aria-label="View Score History"
              className="flex items-center gap-1.5 rounded-full bg-white/90 hover:bg-amber-50 p-2 sm:px-3 sm:py-2 shadow-md border-2 border-amber-200 text-purple-800 font-bold text-xs sm:text-sm transition-transform active:scale-95 cursor-pointer"
            >
              <History className="w-4 h-4 text-amber-500" />
              <span className="hidden xl:inline">History</span>
            </button>

            <button
              type="button"
              data-tour="play-music"
              onClick={handleToggleMute}
              aria-label={isMuted ? 'Unmute music and sounds' : 'Mute music and sounds'}
              className={`flex items-center gap-1.5 rounded-full p-2 sm:px-3 sm:py-2 shadow-md border-2 font-bold text-xs sm:text-sm transition-transform active:scale-95 cursor-pointer ${
                isMuted
                  ? 'bg-white/85 border-slate-200 text-slate-500'
                  : 'bg-gradient-to-r from-amber-300 to-pink-300 border-white text-purple-900'
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span className="hidden xl:inline">{isMuted ? 'Muted' : 'Music'}</span>
            </button>

            {gameStarted && (
              <>
                <button
                  type="button"
                  onClick={() => handleRestart(difficulty, false)}
                  aria-label="Back to Start Screen"
                  className="flex lg:hidden items-center justify-center rounded-full bg-white/90 hover:bg-purple-50 p-2 shadow-md border-2 border-purple-200 text-purple-700 transition-transform active:scale-95 cursor-pointer"
                >
                  <Home className="w-4 h-4 text-purple-500" />
                </button>
                <button
                  type="button"
                  data-tour="play-restart"
                  onClick={() => handleRestart(difficulty, true)}
                  aria-label="Restart Game"
                  className="flex items-center gap-1.5 rounded-full bg-white/90 hover:bg-pink-50 p-2 sm:px-3 sm:py-2 shadow-md border-2 border-pink-200 text-purple-700 font-bold text-xs sm:text-sm transition-transform active:scale-95 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-pink-500" />
                  <span className="hidden lg:inline">Restart</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Mobile Compact Stats Row (only shown while playing on < sm screens) */}
        {gameStarted && (
          <div className="flex sm:hidden items-center justify-center gap-2">
            <div
              data-tour="play-timer"
              className="flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-md px-3 py-1 shadow-sm border border-purple-200 text-purple-800 font-extrabold text-xs tabular-nums"
            >
              <Clock className="w-3.5 h-3.5 text-purple-500" />
              <span>{formatTimeClock(elapsedMs)}</span>
            </div>
            <div
              data-tour="play-pairs"
              className="flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-md px-3 py-1 shadow-sm border border-amber-200 text-purple-800 font-bold text-xs"
            >
              <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-400" />
              <span>
                {pairsFound}/{totalPairs}
              </span>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-white/90 backdrop-blur-md px-3 py-1 shadow-sm border border-sky-200 text-purple-800 font-bold text-xs">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-300" />
              <span>{moves}</span>
            </div>
          </div>
        )}
      </header>

      {/* Main 3D Play Area (automatically fills remaining space below header) */}
      <main data-tour="play-board" className="relative flex-1 min-h-0 w-full">
        {/* Full-bleed Three.js Canvas */}
        <div ref={mountRef} className="absolute inset-0 w-full h-full touch-none" />

        {/* Page 1: Start Game Screen */}
        {!gameStarted && !gameWon && !showHistory && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-purple-950/20 backdrop-blur-[3px] p-3 overflow-y-auto pointer-events-auto">
            <div className="my-auto w-full max-w-md rounded-3xl bg-white/94 backdrop-blur-xl p-5 sm:p-8 text-center shadow-2xl border-4 border-pink-200">
              <div className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-3.5 py-1 border border-pink-200 text-xs sm:text-sm font-extrabold text-purple-700 mb-2">
                <span>{activeTheme.emoji}</span>
                <span>{activeTheme.name}</span>
              </div>

              <h1
                className={`text-3xl sm:text-5xl font-extrabold bg-gradient-to-r ${activeTheme.accentGradient} bg-clip-text text-transparent`}
              >
                Match ✨
              </h1>
              <p className="mt-1.5 text-purple-700 font-bold text-xs sm:text-base">
                Flip two sparkly cards to find every cute pair as fast as you can!
              </p>

              {/* Quick Difficulty Picker on Start Page */}
              <div data-tour="start-difficulty" className="mt-4 grid grid-cols-3 gap-2">
                {Object.values(DIFFICULTIES).map((d) => {
                  const active = difficulty === d.key;
                  return (
                    <button
                      key={d.key}
                      type="button"
                      onClick={() => handleRestart(d.key, false)}
                      className={`px-2.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer border-2 ${
                        active
                          ? `bg-gradient-to-r ${activeTheme.buttonGradient} text-white border-transparent shadow-md scale-[1.03]`
                          : 'bg-purple-50 text-purple-700 border-purple-100 hover:bg-pink-50'
                      }`}
                    >
                      <div>{d.label}</div>
                      <div className="text-[11px] opacity-85">{d.pairs} pairs</div>
                    </button>
                  );
                })}
              </div>

              {currentBestMs !== null && (
                <div className="mt-3.5 inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-3.5 py-1 text-xs sm:text-sm font-extrabold text-amber-700">
                  <Trophy className="w-4 h-4 text-amber-500" />
                  <span>
                    Best {DIFFICULTIES[difficulty].label}: {formatScoreTime(currentBestMs)}
                  </span>
                </div>
              )}

              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  data-tour="start-btn"
                  onClick={handleStartGame}
                  className={`w-full flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r ${activeTheme.buttonGradient} px-6 py-3.5 sm:py-4 text-white font-extrabold text-base sm:text-xl shadow-xl hover:scale-[1.03] active:scale-95 transition-transform cursor-pointer`}
                >
                  <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-white" />
                  Start Game!
                </button>

                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      cuteAudio.playClick();
                      setShowHistory(true);
                    }}
                    className="w-full flex items-center justify-center gap-2 rounded-full bg-purple-50 hover:bg-purple-100 px-5 py-2 text-purple-700 font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                  >
                    <History className="w-4 h-4" />
                    View Past Scores ({history.length})
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Positive Encouragement Floating Toast */}
        {toast && !gameWon && gameStarted && (
          <div
            key={toast.id}
            className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 z-20 animate-bounce"
          >
            <div className="rounded-full bg-gradient-to-r from-pink-400 via-purple-400 to-amber-400 p-[2px] shadow-xl">
              <div className="rounded-full bg-white/95 px-5 py-1.5 text-base sm:text-2xl font-extrabold text-purple-700 whitespace-nowrap">
                {toast.text}
              </div>
            </div>
          </div>
        )}

        {/* Subtle Bottom Hint */}
        {gameStarted && pairsFound === 0 && moves === 0 && !gameWon && (
          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 z-10">
            <div className="rounded-full bg-white/85 backdrop-blur-md px-4 py-1.5 text-xs sm:text-sm font-bold text-purple-700 shadow-md border border-pink-200 whitespace-nowrap">
              Tap any two sparkly cards to find a match! ✨
            </div>
          </div>
        )}
      </main>

      {/* Victory Celebration Modal */}
      {gameWon && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-purple-950/35 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
          <div className="my-auto relative w-full max-w-md rounded-3xl bg-gradient-to-b from-white via-pink-50 to-purple-50 p-5 sm:p-7 text-center shadow-2xl border-4 border-amber-300">
            <button
              type="button"
              onClick={() => openWalkthrough('victory')}
              aria-label="Score Screen Guide"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-purple-50 hover:bg-purple-100 text-purple-600 flex items-center justify-center cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <div className="mx-auto mb-3 flex items-center justify-center gap-3">
              <Star className="w-10 h-10 text-amber-400 fill-amber-300 animate-bounce" />
              <Crown className="w-14 h-14 text-pink-500 fill-amber-300 animate-pulse" />
              <Star
                className="w-10 h-10 text-amber-400 fill-amber-300 animate-bounce"
                style={{ animationDelay: '0.15s' }}
              />
            </div>

            <h2
              className={`text-3xl sm:text-4xl font-extrabold bg-gradient-to-r ${activeTheme.accentGradient} bg-clip-text text-transparent`}
            >
              You Did It! 🎉
            </h2>

            {isNewBest && (
              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-300/90 px-4 py-1 text-xs font-extrabold text-purple-950 shadow-sm animate-bounce">
                <Trophy className="w-3.5 h-3.5" />
                New Best Time!
              </div>
            )}

            <p className="mt-2 text-purple-700 font-bold text-base">
              You matched all {totalPairs} pairs!
            </p>

            <div data-tour="victory-score" className="mt-5 grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl bg-white px-3 py-3 shadow-sm border-2 border-amber-200">
                <div className="text-[11px] font-bold uppercase tracking-wide text-amber-500">
                  Time Score
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-purple-700">
                  {formatScoreTime(finalTimeMs ?? elapsedMs)}
                </div>
              </div>
              <div className="rounded-2xl bg-white px-3 py-3 shadow-sm border-2 border-pink-200">
                <div className="text-[11px] font-bold uppercase tracking-wide text-pink-400">
                  Pairs
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-purple-700">
                  {pairsFound} ✨
                </div>
              </div>
              <div className="rounded-2xl bg-white px-3 py-3 shadow-sm border-2 border-purple-200">
                <div className="text-[11px] font-bold uppercase tracking-wide text-purple-400">
                  Moves
                </div>
                <div className="text-xl sm:text-2xl font-extrabold text-purple-700">{moves}</div>
              </div>
            </div>

            <div data-tour="victory-actions" className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => handleRestart(difficulty, true)}
                className={`flex items-center justify-center gap-2 rounded-full bg-gradient-to-r ${activeTheme.buttonGradient} px-6 py-3.5 text-white font-extrabold text-base shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer`}
              >
                <Trophy className="w-5 h-5" />
                Play Again!
              </button>

              {nextDifficultyKey && (
                <button
                  type="button"
                  onClick={() => handleRestart(nextDifficultyKey, true)}
                  className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-pink-400 px-6 py-3.5 text-purple-950 font-extrabold text-base shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  <Sparkles className="w-5 h-5" />
                  Try {DIFFICULTIES[nextDifficultyKey].label}!
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                openWalkthrough(
                  showHistory
                    ? 'history'
                    : gameWon
                      ? 'victory'
                      : gameStarted
                        ? 'play'
                        : 'start'
                )
              }
              aria-label="How to Play Guide"
              className="flex items-center gap-1.5 rounded-full bg-white/90 hover:bg-purple-50 p-2 sm:px-3 sm:py-2 shadow-md border-2 border-purple-200 text-purple-700 font-bold text-xs sm:text-sm transition-transform active:scale-95 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-purple-500" />
              <span className="hidden xl:inline">Guide</span>
            </button>

            <button
              type="button"
              onClick={() => {
                cuteAudio.playClick();
                setShowHistory(true);
              }}
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-purple-600 hover:text-purple-800 cursor-pointer"
            >
              <History className="w-3.5 h-3.5" />
              View Score History
            </button>
          </div>
        </div>
      )}

      {/* Score & Game History Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-purple-950/40 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-lg max-h-[85vh] flex flex-col rounded-3xl bg-white/95 p-6 shadow-2xl border-4 border-purple-200">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-purple-100">
              <div className="flex items-center gap-2">
                <Trophy className="w-6 h-6 text-amber-500" />
                <h2 className="text-xl sm:text-2xl font-extrabold text-purple-800">
                  Best Times & History
                </h2>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => openWalkthrough('history')}
                  aria-label="History Guide"
                  className="rounded-full p-2 text-purple-500 hover:bg-purple-100 cursor-pointer"
                >
                  <HelpCircle className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowHistory(false)}
                  aria-label="Close History"
                  className="rounded-full p-2 text-purple-500 hover:bg-purple-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Best Times Summary */}
            <div data-tour="history-best" className="mt-4 grid grid-cols-3 gap-2.5">
              {Object.values(DIFFICULTIES).map((d) => {
                const best = getBestTimeForDifficulty(d.key);
                return (
                  <div
                    key={d.key}
                    className="rounded-2xl bg-gradient-to-b from-amber-50 to-pink-50 p-3 text-center border border-amber-200"
                  >
                    <div className="text-xs font-extrabold text-purple-500 uppercase">
                      {d.label}
                    </div>
                    <div className="mt-1 text-lg font-extrabold text-purple-800">
                      {best !== null ? formatScoreTime(best) : '—'}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Recent Runs List */}
            <div data-tour="history-list" className="mt-4 flex-1 overflow-y-auto pr-1 space-y-2">
              {history.length === 0 ? (
                <div className="py-10 text-center text-purple-400 font-bold text-sm">
                  No completed games yet — finish a round to save your first time score! ✨
                </div>
              ) : (
                history.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-purple-50/70 px-4 py-2.5 border border-purple-100"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xl shrink-0">{item.themeEmoji || '✨'}</span>
                      <div className="min-w-0">
                        <div className="font-extrabold text-sm text-purple-800 truncate">
                          {item.themeName || 'Sparkle Fairytale'}
                        </div>
                        <div className="text-xs font-bold text-purple-500">
                          {DIFFICULTIES[item.difficulty]?.label || item.difficulty} • {item.moves}{' '}
                          moves
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="font-extrabold text-base text-pink-600 tabular-nums">
                        {formatScoreTime(item.timeMs)}
                      </div>
                      <div className="text-[11px] font-semibold text-purple-400">
                        {new Date(item.playedAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-purple-100 flex items-center justify-between gap-2">
              {history.length > 0 ? (
                <button
                  type="button"
                  onClick={() => {
                    cuteAudio.playClick();
                    setHistory(clearMatchHistory());
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-rose-500 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear History
                </button>
              ) : (
                <span />
              )}

              <button
                type="button"
                data-tour="history-done"
                onClick={() => setShowHistory(false)}
                className={`rounded-full bg-gradient-to-r ${activeTheme.buttonGradient} px-6 py-2.5 text-white font-extrabold text-sm shadow-md cursor-pointer`}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Guided Walkthrough Modal for Start Screen & Game Screen */}
      <MatchWalkthrough
        isOpen={Boolean(walkthroughScreen)}
        screen={walkthroughScreen || (gameStarted ? 'play' : 'start')}
        onClose={closeWalkthrough}
        accentGradient={activeTheme.accentGradient}
        buttonGradient={activeTheme.buttonGradient}
      />
    </div>
  );
}
