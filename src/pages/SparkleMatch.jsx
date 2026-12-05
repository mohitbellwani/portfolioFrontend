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
} from 'lucide-react';
import { cuteAudio } from '../utils/cuteAudio';
import {
  CARD_THEMES,
  createRoundedRectShape,
  createRoundedFaceGeometry,
  createCardBackTexture,
  createCardFrontTexture,
  createSoftGlowTexture,
} from '../utils/matchCards3D';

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

export default function SparkleMatch() {
  const mountRef = useRef(null);

  const [difficulty, setDifficulty] = useState('easy');
  const [pairsFound, setPairsFound] = useState(0);
  const [moves, setMoves] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [toast, setToast] = useState(null);
  const [gameSeed, setGameSeed] = useState(0);

  const audioStartedRef = useRef(false);
  const toastTimerRef = useRef(null);
  const mismatchTimerRef = useRef(null);

  const totalPairs = DIFFICULTIES[difficulty].pairs;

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

  const handleRestart = (nextDiff = difficulty) => {
    triggerAudioStart();
    cuteAudio.playClick();
    if (mismatchTimerRef.current) {
      clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    setDifficulty(nextDiff);
    setPairsFound(0);
    setMoves(0);
    setGameWon(false);
    setToast(null);
    setGameSeed((s) => s + 1);
  };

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

    // 3. Dreamy Pastel Twilight Sky Dome
    const skyGeo = new THREE.SphereGeometry(55, 32, 32);
    const skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uTop: { value: new THREE.Color('#c4b5fd') },     // soft lavender
        uMid: { value: new THREE.Color('#fbcfe8') },     // rose pink
        uBottom: { value: new THREE.Color('#bae6fd') },  // sky blue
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
    const ambientLight = new THREE.AmbientLight('#fff1f2', 1.35);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight('#fffbeb', 2.0);
    keyLight.position.set(4, 7, 10);
    scene.add(keyLight);

    const pinkFill = new THREE.PointLight('#f472b6', 2.2, 30);
    pinkFill.position.set(-7, -3, 7);
    scene.add(pinkFill);

    const lavenderRim = new THREE.PointLight('#c084fc', 2.0, 30);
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
    const bokehColors = ['#fbcfe8', '#e9d5ff', '#bae6fd', '#fef08a'];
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
    const cardBackTex = createCardBackTexture(maxAnisotropy);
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
        color: '#f9a8d4',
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

      // Fit entire grid comfortably with space for top HUD
      const vFov = THREE.MathUtils.degToRad(camera.fov);
      const distV = (gridH * 1.32) / (2 * Math.tan(vFov / 2));
      const distH = (gridW * 1.18) / (2 * Math.tan(vFov / 2) * camera.aspect);
      camera.position.set(0, 0.22, Math.max(distV, distH, 7.5));
      camera.lookAt(0, 0.15, 0);
    };

    updateLayout();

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
      triggerAudioStart();
    };

    const handlePointerUp = (e) => {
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
      setMoves((m) => m + 1);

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

    const domEl = renderer.domElement;
    domEl.addEventListener('pointermove', handlePointerMove);
    domEl.addEventListener('pointerdown', handlePointerDown);
    domEl.addEventListener('pointerup', handlePointerUp);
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
      window.removeEventListener('resize', updateLayout);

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
  }, [difficulty, totalPairs, gameSeed, showEncouragement, triggerAudioStart]);

  const nextDifficultyKey = difficulty === 'easy' ? 'medium' : difficulty === 'medium' ? 'hard' : null;

  return (
    <div
      className="relative w-screen h-screen overflow-hidden select-none"
      style={{
        background: 'linear-gradient(160deg, #e9d5ff 0%, #fbcfe8 50%, #bae6fd 100%)',
        fontFamily: '"Nunito", "Quicksand", system-ui, sans-serif',
      }}
    >
      {/* Full-screen 3D Three.js Canvas */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full touch-none" />

      {/* Kid-Friendly Top HUD */}
      <header className="relative z-10 pointer-events-none flex flex-wrap items-center justify-between gap-2 px-3 py-3 sm:px-6 sm:py-4">
        {/* Title Badge */}
        <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-md px-4 py-2 shadow-lg border-2 border-pink-200">
          <Sparkles className="w-5 h-5 text-pink-500 animate-pulse" />
          <span className="font-extrabold text-base sm:text-lg bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent">
            Match
          </span>
        </div>

        {/* Difficulty Selector Pills */}
        <div className="pointer-events-auto flex items-center gap-1.5 rounded-full bg-white/80 backdrop-blur-md p-1.5 shadow-lg border-2 border-purple-200">
          {Object.values(DIFFICULTIES).map((d) => {
            const active = difficulty === d.key;
            return (
              <button
                key={d.key}
                type="button"
                onClick={() => handleRestart(d.key)}
                className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-pink-400 to-purple-500 text-white shadow-md scale-105'
                    : 'text-purple-700 hover:bg-pink-100/80'
                }`}
              >
                {d.label} <span className="hidden sm:inline opacity-85">({d.badge})</span>
              </button>
            );
          })}
        </div>

        {/* Stats & Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-md px-3.5 py-2 shadow-md border-2 border-amber-200 text-purple-800 font-bold text-xs sm:text-sm">
            <Heart className="w-4 h-4 text-pink-500 fill-pink-400" />
            <span>
              {pairsFound} / {totalPairs}
            </span>
          </div>

          <div className="hidden xs:flex sm:flex items-center gap-1.5 rounded-full bg-white/85 backdrop-blur-md px-3.5 py-2 shadow-md border-2 border-sky-200 text-purple-800 font-bold text-xs sm:text-sm">
            <Star className="w-4 h-4 text-amber-400 fill-amber-300" />
            <span>Moves: {moves}</span>
          </div>

          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Unmute music and sounds' : 'Mute music and sounds'}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 shadow-md border-2 font-bold text-xs sm:text-sm transition-transform active:scale-95 cursor-pointer ${
              isMuted
                ? 'bg-white/85 border-slate-200 text-slate-500'
                : 'bg-gradient-to-r from-amber-300 to-pink-300 border-white text-purple-900'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span className="hidden md:inline">{isMuted ? 'Muted' : 'Music On'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleRestart(difficulty)}
            aria-label="New Game"
            className="flex items-center gap-1.5 rounded-full bg-white/90 hover:bg-pink-50 px-3.5 py-2 shadow-md border-2 border-pink-200 text-purple-700 font-bold text-xs sm:text-sm transition-transform active:scale-95 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-pink-500" />
            <span className="hidden sm:inline">New Game</span>
          </button>
        </div>
      </header>

      {/* Positive Encouragement Floating Toast */}
      {toast && !gameWon && (
        <div
          key={toast.id}
          className="pointer-events-none fixed top-20 left-1/2 -translate-x-1/2 z-20 animate-bounce"
        >
          <div className="rounded-full bg-gradient-to-r from-pink-400 via-purple-400 to-amber-400 p-[2px] shadow-xl">
            <div className="rounded-full bg-white/95 px-6 py-2 text-lg sm:text-2xl font-extrabold text-purple-700">
              {toast.text}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Bottom Hint */}
      {pairsFound === 0 && moves === 0 && !gameWon && (
        <div className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 z-10">
          <div className="rounded-full bg-white/80 backdrop-blur-md px-5 py-2 text-xs sm:text-sm font-bold text-purple-700 shadow-md border border-pink-200">
            Tap any two sparkly cards to find a match! ✨
          </div>
        </div>
      )}

      {/* Victory Celebration Modal */}
      {gameWon && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-purple-950/35 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-md rounded-3xl bg-gradient-to-b from-white via-pink-50 to-purple-50 p-7 text-center shadow-2xl border-4 border-amber-300">
            <div className="mx-auto mb-3 flex items-center justify-center gap-3">
              <Star className="w-10 h-10 text-amber-400 fill-amber-300 animate-bounce" />
              <Crown className="w-14 h-14 text-pink-500 fill-amber-300 animate-pulse" />
              <Star
                className="w-10 h-10 text-amber-400 fill-amber-300 animate-bounce"
                style={{ animationDelay: '0.15s' }}
              />
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-pink-500 via-purple-500 to-amber-500 bg-clip-text text-transparent">
              You Did It! 🎉
            </h2>
            <p className="mt-2 text-purple-700 font-bold text-base sm:text-lg">
              You found all {totalPairs} magical pairs!
            </p>

            <div className="mt-5 flex justify-center gap-4">
              <div className="rounded-2xl bg-white px-4 py-3 shadow-sm border-2 border-pink-200">
                <div className="text-xs font-bold uppercase tracking-wide text-pink-400">
                  Pairs
                </div>
                <div className="text-2xl font-extrabold text-purple-700">
                  {pairsFound} ✨
                </div>
              </div>
              <div className="rounded-2xl bg-white px-4 py-3 shadow-sm border-2 border-purple-200">
                <div className="text-xs font-bold uppercase tracking-wide text-purple-400">
                  Moves
                </div>
                <div className="text-2xl font-extrabold text-purple-700">{moves}</div>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => handleRestart(difficulty)}
                className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 px-6 py-3.5 text-white font-extrabold text-base shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer"
              >
                <Trophy className="w-5 h-5" />
                Play Again!
              </button>

              {nextDifficultyKey && (
                <button
                  type="button"
                  onClick={() => handleRestart(nextDifficultyKey)}
                  className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-pink-400 px-6 py-3.5 text-purple-950 font-extrabold text-base shadow-lg hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  <Sparkles className="w-5 h-5" />
                  Try {DIFFICULTIES[nextDifficultyKey].label}!
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
