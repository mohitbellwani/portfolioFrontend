import * as THREE from 'three';

/**
 * Shared sci-fi metal and accent materials keyed consistently across procedural structures.
 */
function createMaterialPalette() {
  return {
    hullLight: new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.72,
      roughness: 0.32,
      envMapIntensity: 0.95
    }),
    hullDark: new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.85,
      roughness: 0.32,
      envMapIntensity: 0.85
    }),
    titanium: new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.78,
      roughness: 0.3,
      envMapIntensity: 0.9
    }),
    canopy: new THREE.MeshPhysicalMaterial({
      color: 0x082f49,
      metalness: 0.2,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.4,
      transparent: true,
      opacity: 0.92
    }),
    makeEmissive: (hex, intensity = 1.4) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: intensity,
        roughness: 0.2,
        metalness: 0.45
      })
  };
}

/**
 * Create soft circular glow sprite texture for crisp stars & bokeh particles.
 */
function createStarSpriteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  grad.addColorStop(0.28, 'rgba(224,242,254,0.85)');
  grad.addColorStop(0.6, 'rgba(56,189,248,0.22)');
  grad.addColorStop(1.0, 'rgba(0,0,0,0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

/**
 * Create volumetric deep-space GLSL nebula sky dome + layered soft starfield.
 */
export function createCosmicEnvironment(scene, isMob) {
  // Custom GLSL Nebula Dome (Expanded deep-space horizon)
  const nebulaUniforms = {
    uTime: { value: 0 }
  };
  const skyGeo = new THREE.SphereGeometry(720, 48, 32);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: nebulaUniforms,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vWorldDir;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }

      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = p * 2.04 + vec3(1.7, 9.2, 4.1);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float band = exp(-abs(dir.y * 1.4 - dir.x * 0.35) * 3.2);
        float n1 = fbm(dir * 2.4 + vec3(uTime * 0.008, 0.0, 0.0));
        float n2 = fbm(dir * 4.8 - vec3(0.0, uTime * 0.006, 0.0));

        vec3 base = vec3(0.008, 0.014, 0.035);
        vec3 cyanNeb = vec3(0.02, 0.18, 0.32) * smoothstep(0.35, 0.85, n1) * (0.45 + band);
        vec3 violetNeb = vec3(0.14, 0.05, 0.28) * smoothstep(0.42, 0.88, n2) * (0.35 + band);
        vec3 goldDust = vec3(0.22, 0.13, 0.03) * smoothstep(0.62, 0.92, n1 * n2 * 1.6) * band;

        vec3 col = base + cyanNeb + violetNeb + goldDust;
        gl_FragColor = vec4(col, 1.0);
      }
    `
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyDome);

  // Soft Glowing Starfield (Expanded deep space shell)
  const starCount = isMob ? 1800 : 3400;
  const starGeo = new THREE.BufferGeometry();
  const starPositions = new Float32Array(starCount * 3);
  const starColors = new Float32Array(starCount * 3);

  for (let i = 0; i < starCount; i++) {
    const radius = 340 + Math.random() * 290;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);

    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    starPositions[i * 3 + 2] = radius * Math.cos(phi);

    const pick = Math.random();
    if (pick > 0.78) {
      starColors[i * 3] = 0.25; starColors[i * 3 + 1] = 0.85; starColors[i * 3 + 2] = 1.0;
    } else if (pick > 0.58) {
      starColors[i * 3] = 0.72; starColors[i * 3 + 1] = 0.55; starColors[i * 3 + 2] = 1.0;
    } else if (pick > 0.42) {
      starColors[i * 3] = 1.0; starColors[i * 3 + 1] = 0.86; starColors[i * 3 + 2] = 0.5;
    } else {
      starColors[i * 3] = 0.95; starColors[i * 3 + 1] = 0.98; starColors[i * 3 + 2] = 1.0;
    }
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));

  const starSprite = createStarSpriteTexture();
  const starMat = new THREE.PointsMaterial({
    size: isMob ? 2.4 : 2.8,
    map: starSprite,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const starField = new THREE.Points(starGeo, starMat);
  scene.add(starField);

  // Near-Field Parallax Space Micro-Dust across expanded sector
  const dustCount = isMob ? 550 : 1200;
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 440;
    dustPos[i * 3 + 1] = 0.6 + Math.random() * 34;
    dustPos[i * 3 + 2] = (Math.random() - 0.5) * 440;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    size: 0.72,
    map: starSprite,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const cosmicDust = new THREE.Points(dustGeo, dustMat);
  scene.add(cosmicDust);

  // Expanded Sleek Radial Radar Grid Floor (smooth radial fade across 520x520 expanse)
  const floorGeo = new THREE.PlaneGeometry(520, 520);
  floorGeo.rotateX(-Math.PI / 2);
  const floorMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uTime: nebulaUniforms.uTime
    },
    vertexShader: /* glsl */ `
      varying vec3 vPos;
      void main() {
        vPos = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vPos;
      void main() {
        float dist = length(vPos.xz);
        float radialFade = 1.0 - smoothstep(85.0, 245.0, dist);

        // Clean fine Cartesian grid lines
        vec2 grid = abs(fract(vPos.xz / 14.0 - 0.5) - 0.5) / fwidth(vPos.xz / 14.0);
        float line = 1.0 - min(min(grid.x, grid.y), 1.0);

        // Subtle orbital range rings every 45m
        float ringDist = abs(fract(dist / 45.0) - 0.5) * 45.0;
        float ring = 1.0 - smoothstep(0.0, 0.55, ringDist);

        // Soft pulse sweep outward
        float sweep = 0.5 + 0.5 * sin(dist * 0.09 - uTime * 1.2);

        vec3 gridCol = vec3(0.05, 0.2, 0.36) * line * 0.36;
        vec3 ringCol = vec3(0.1, 0.48, 0.74) * ring * (0.14 + 0.1 * sweep);
        float alpha = (line * 0.28 + ring * 0.2) * radialFade;
        gl_FragColor = vec4(gridCol + ringCol, alpha);
      }
    `
  });
  const tacticalFloor = new THREE.Mesh(floorGeo, floorMat);
  tacticalFloor.position.y = -0.04;
  scene.add(tacticalFloor);

  return { starField, cosmicDust, nebulaUniforms };
}

/**
 * Pure Procedural Sleek Aerospace Starfighter (replaces blocky craft_speederA.glb).
 * Nose faces +Z local axis.
 */
export function createProceduralStarfighter() {
  const mat = createMaterialPalette();
  const cyanGlow = mat.makeEmissive(0x00f0ff, 2.4);
  const wingTrim = mat.makeEmissive(0x38bdf8, 1.8);
  const navStrobeMat = mat.makeEmissive(0xf59e0b, 2.6);

  const shipGroup = new THREE.Group();

  // 1. Sleek Sculpted Central Fuselage (Extruded & beveled spine extending Z: -1.65 -> +2.15)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(0, 2.2);
  hullShape.lineTo(0.42, 0.55);
  hullShape.lineTo(0.56, -1.2);
  hullShape.lineTo(0.32, -1.62);
  hullShape.lineTo(-0.32, -1.62);
  hullShape.lineTo(-0.56, -1.2);
  hullShape.lineTo(-0.42, 0.55);
  hullShape.closePath();

  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 3
  });
  hullGeo.rotateX(Math.PI / 2);
  hullGeo.translate(0, 0.16, 0);
  const hullMesh = new THREE.Mesh(hullGeo, mat.hullLight);
  shipGroup.add(hullMesh);

  // Dark armor dorsal spine inset
  const spineGeo = new THREE.BoxGeometry(0.42, 0.2, 2.35);
  const spineMesh = new THREE.Mesh(spineGeo, mat.hullDark);
  spineMesh.position.set(0, 0.24, -0.35);
  shipGroup.add(spineMesh);

  // Aerodynamic Needle Nose Cone
  const noseGeo = new THREE.ConeGeometry(0.28, 1.05, 16);
  noseGeo.rotateX(Math.PI / 2);
  const noseMesh = new THREE.Mesh(noseGeo, mat.titanium);
  noseMesh.position.set(0, 0.02, 2.45);
  shipGroup.add(noseMesh);

  // 2. Curved Tinted Glass Cockpit Canopy + Glowing Pilot Console
  const canopyGeo = new THREE.SphereGeometry(0.46, 24, 16);
  canopyGeo.scale(0.78, 0.62, 2.15);
  const canopyMesh = new THREE.Mesh(canopyGeo, mat.canopy);
  canopyMesh.position.set(0, 0.32, 0.45);
  shipGroup.add(canopyMesh);

  const canopyFrameGeo = new THREE.TorusGeometry(0.36, 0.028, 8, 20, Math.PI);
  const canopyFrame = new THREE.Mesh(canopyFrameGeo, mat.hullDark);
  canopyFrame.position.set(0, 0.26, 0.32);
  shipGroup.add(canopyFrame);

  // 3. Swept Delta Main Wings (Symmetric left & right with glowing leading strips)
  const buildWing = (sideSign) => {
    const wingGroup = new THREE.Group();
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0.42 * sideSign, 0.45);
    wingShape.lineTo(2.15 * sideSign, -1.12);
    wingShape.lineTo(2.15 * sideSign, -1.52);
    wingShape.lineTo(0.48 * sideSign, -1.18);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.04,
      bevelSegments: 2
    });
    wingGeo.rotateX(Math.PI / 2);
    const wingMesh = new THREE.Mesh(wingGeo, mat.hullLight);
    wingMesh.position.y = 0.04;
    wingGroup.add(wingMesh);

    // Underslung dark wing strake
    const strakeGeo = new THREE.BoxGeometry(1.1, 0.06, 0.55);
    const strakeMesh = new THREE.Mesh(strakeGeo, mat.hullDark);
    strakeMesh.position.set(1.05 * sideSign, -0.05, -0.95);
    strakeMesh.rotation.y = sideSign * -0.58;
    wingGroup.add(strakeMesh);

    // Wingtip stabilizer pylon + strobe beacon
    const tipGeo = new THREE.BoxGeometry(0.08, 0.36, 0.65);
    const tipMesh = new THREE.Mesh(tipGeo, mat.hullDark);
    tipMesh.position.set(2.16 * sideSign, 0.08, -1.28);
    tipMesh.rotation.z = sideSign * -0.22;
    wingGroup.add(tipMesh);

    const strobeGeo = new THREE.SphereGeometry(0.055, 8, 8);
    const strobe = new THREE.Mesh(strobeGeo, navStrobeMat);
    strobe.position.set(2.2 * sideSign, 0.24, -1.3);
    wingGroup.add(strobe);

    // Leading edge cyan energy seam
    const stripGeo = new THREE.BoxGeometry(0.04, 0.03, 2.25);
    const stripMesh = new THREE.Mesh(stripGeo, wingTrim);
    stripMesh.position.set(1.26 * sideSign, 0.07, -0.32);
    stripMesh.rotation.y = sideSign * -0.82;
    wingGroup.add(stripMesh);

    return wingGroup;
  };
  shipGroup.add(buildWing(1));
  shipGroup.add(buildWing(-1));

  // 4. Forward Canard Stabilizers
  const canardGeo = new THREE.BoxGeometry(1.45, 0.04, 0.28);
  const canard = new THREE.Mesh(canardGeo, mat.titanium);
  canard.position.set(0, 0.02, 1.38);
  shipGroup.add(canard);

  // 5. Twin Canted Tail Fins
  [-1, 1].forEach((sideSign) => {
    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0);
    finShape.lineTo(0.65, 0);
    finShape.lineTo(0.22, 0.72);
    finShape.lineTo(-0.18, 0.72);
    finShape.closePath();

    const finGeo = new THREE.ExtrudeGeometry(finShape, {
      depth: 0.045,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2
    });
    finGeo.rotateY(Math.PI / 2);
    const fin = new THREE.Mesh(finGeo, mat.hullDark);
    fin.position.set(0.45 * sideSign, 0.22, -1.45);
    fin.rotation.z = sideSign * -0.32;
    shipGroup.add(fin);
  });

  // 6. Twin Rear Engine Nacelles + Flush Thruster Plumes
  const nozzleGeo = new THREE.CylinderGeometry(0.22, 0.27, 0.72, 16);
  nozzleGeo.rotateX(Math.PI / 2);
  const ringGeo = new THREE.TorusGeometry(0.21, 0.03, 10, 20);

  const exhaustGeo = new THREE.ConeGeometry(0.18, 1.35, 16, 1, true);
  exhaustGeo.rotateX(-Math.PI / 2);
  exhaustGeo.translate(0, 0, -0.68);
  const exhaustMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const innerCoreGeo = new THREE.ConeGeometry(0.095, 0.9, 12);
  innerCoreGeo.rotateX(-Math.PI / 2);
  innerCoreGeo.translate(0, 0, -0.45);
  const innerCoreMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const engineOffsetX = 0.44;
  const nozzleLeft = new THREE.Mesh(nozzleGeo, mat.titanium);
  nozzleLeft.position.set(-engineOffsetX, 0.02, -1.52);
  shipGroup.add(nozzleLeft);

  const ringLeft = new THREE.Mesh(ringGeo, cyanGlow);
  ringLeft.position.set(-engineOffsetX, 0.02, -1.88);
  shipGroup.add(ringLeft);

  const exhaustLeft = new THREE.Mesh(exhaustGeo, exhaustMat);
  exhaustLeft.position.set(-engineOffsetX, 0.02, -1.86);
  shipGroup.add(exhaustLeft);

  const innerCoreLeft = new THREE.Mesh(innerCoreGeo, innerCoreMat);
  innerCoreLeft.position.set(-engineOffsetX, 0.02, -1.86);
  shipGroup.add(innerCoreLeft);

  const nozzleRight = new THREE.Mesh(nozzleGeo, mat.titanium);
  nozzleRight.position.set(engineOffsetX, 0.02, -1.52);
  shipGroup.add(nozzleRight);

  const ringRight = new THREE.Mesh(ringGeo, cyanGlow);
  ringRight.position.set(engineOffsetX, 0.02, -1.88);
  shipGroup.add(ringRight);

  const exhaustRight = new THREE.Mesh(exhaustGeo, exhaustMat);
  exhaustRight.position.set(engineOffsetX, 0.02, -1.86);
  shipGroup.add(exhaustRight);

  const innerCoreRight = new THREE.Mesh(innerCoreGeo, innerCoreMat);
  innerCoreRight.position.set(engineOffsetX, 0.02, -1.86);
  shipGroup.add(innerCoreRight);

  // Ventral Magnetic Repulsor Pad Glow
  const repulsorGeo = new THREE.RingGeometry(0.18, 0.34, 20);
  repulsorGeo.rotateX(-Math.PI / 2);
  const repulsorMesh = new THREE.Mesh(repulsorGeo, cyanGlow);
  repulsorMesh.position.set(0, -0.05, 0.05);
  shipGroup.add(repulsorMesh);

  const engineLight = new THREE.PointLight(0x00f0ff, 2.2, 10);
  engineLight.position.set(0, 0.1, -2.35);
  shipGroup.add(engineLight);

  return {
    shipGroup,
    exhaustLeft,
    exhaustRight,
    innerCoreLeft,
    innerCoreRight,
    exhaustMat,
    innerCoreMat,
    engineLight
  };
}

/**
 * Create Floating Holographic Billboard Sprite for Landmarks.
 */
export function createHoloBillboard(title, subtitle, colorHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = 'rgba(4, 9, 22, 0.86)';
  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(8, 8, 624, 144, 22);
  ctx.fill();
  ctx.stroke();

  // Accent corner brackets
  ctx.fillStyle = colorHex;
  ctx.fillRect(22, 22, 10, 10);
  ctx.fillRect(608, 22, 10, 10);

  ctx.fillStyle = colorHex;
  ctx.font = 'bold 34px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 320, 62);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '500 22px "Space Grotesk", sans-serif';
  ctx.fillText(subtitle, 320, 110);

  const texture = new THREE.CanvasTexture(canvas);
  const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true, opacity: 0.94 });
  const sprite = new THREE.Sprite(spriteMat);
  sprite.scale.set(9.2, 2.4, 1);
  return sprite;
}

/**
 * Create Sleek Octagonal Landing Platform with buttresses, neon guidance rings & H pad decal.
 */
export function createLandingPlatform(x, z, colorHex, label) {
  const padGroup = new THREE.Group();
  padGroup.position.set(x, 0, z);

  // Sculpted chamfered octagonal deck
  const deckGeo = new THREE.CylinderGeometry(7.1, 7.8, 0.48, 8);
  const deckMat = new THREE.MeshStandardMaterial({
    color: 0x0b1222,
    metalness: 0.88,
    roughness: 0.22,
    envMapIntensity: 1.3
  });
  const deckMesh = new THREE.Mesh(deckGeo, deckMat);
  deckMesh.position.y = 0.24;
  padGroup.add(deckMesh);

  // Outer armor trim
  const trimGeo = new THREE.TorusGeometry(7.05, 0.1, 8, 8);
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.8, roughness: 0.25 });
  const trimMesh = new THREE.Mesh(trimGeo, trimMat);
  trimMesh.rotation.x = Math.PI / 2;
  trimMesh.rotation.z = Math.PI / 8;
  trimMesh.position.y = 0.48;
  padGroup.add(trimMesh);

  // Primary glowing perimeter ring (crisp, controlled HDR emissive to minimize glare)
  const ringGeo = new THREE.TorusGeometry(5.2, 0.08, 16, 48);
  const ringMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.72,
    roughness: 0.25,
    metalness: 0.7
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 0.49;
  padGroup.add(ringMesh);

  // Inner approach guide ring
  const innerRingGeo = new THREE.TorusGeometry(2.85, 0.055, 12, 36);
  const innerRing = new THREE.Mesh(innerRingGeo, ringMat);
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = 0.49;
  padGroup.add(innerRing);

  // Illuminated Landing "H" Decal
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const hexStr = `#${colorHex.toString(16).padStart(6, '0')}`;
  ctx.strokeStyle = hexStr;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(128, 128, 102, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([14, 12]);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 82, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = hexStr;
  ctx.font = 'bold 82px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('H', 128, 128);

  const decalTexture = new THREE.CanvasTexture(canvas);
  const decalMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(5.4, 5.4),
    new THREE.MeshBasicMaterial({ map: decalTexture, transparent: true, opacity: 0.88 })
  );
  decalMesh.rotation.x = -Math.PI / 2;
  decalMesh.position.y = 0.5;
  padGroup.add(decalMesh);

  // 4 corner illuminated stanchions
  [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4].forEach((a) => {
    const lx = Math.cos(a) * 6.05;
    const lz = Math.sin(a) * 6.05;
    const marker = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.18, 0.42, 8),
      new THREE.MeshStandardMaterial({ color: colorHex, emissive: colorHex, emissiveIntensity: 2.0 })
    );
    marker.position.set(lx, 0.5, lz);
    padGroup.add(marker);
  });

  const beaconLight = new THREE.PointLight(colorHex, 2.4, 22);
  beaconLight.position.set(0, 3.6, 0);
  padGroup.add(beaconLight);

  return { padGroup, ringMesh, innerRing, label, x, z, colorHex };
}

/**
 * Build all 5 Procedural 4K Architectural Landmarks + Animated Sector Tech Asteroid Belt.
 */
export function buildSectorArchitecture(scene) {
  const mat = createMaterialPalette();
  const animators = [];

  // ── 01. STARGATE WARP ARCHWAY (0, 0, -22) behind Launch Alpha ──
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, -22);
  gateGroup.scale.setScalar(1.22);

  const gateBase = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.2, 0.9, 8), mat.hullDark);
  gateBase.position.y = 0.45;
  gateGroup.add(gateBase);

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.48, 16, 56), mat.titanium);
  outerRing.position.y = 6.8;
  gateGroup.add(outerRing);

  const neonChevrons = new THREE.Mesh(
    new THREE.TorusGeometry(5.55, 0.12, 12, 48),
    mat.makeEmissive(0x38bdf8, 1.05)
  );
  neonChevrons.position.y = 6.8;
  gateGroup.add(neonChevrons);

  // Inner Counter-Rotating Chevron Gyro
  const innerGyro = new THREE.Mesh(
    new THREE.TorusGeometry(6.75, 0.1, 8, 24),
    mat.makeEmissive(0x0ea5e9, 0.95)
  );
  innerGyro.position.y = 6.8;
  gateGroup.add(innerGyro);

  // Angled side buttress pylons
  [-1, 1].forEach((s) => {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.2, 1.5), mat.hullDark);
    pylon.position.set(s * 5.8, 3.2, 0);
    pylon.rotation.z = s * 0.2;
    gateGroup.add(pylon);
  });

  // Animated Plasma Event Horizon Shader
  const portalUniforms = { uTime: { value: 0 } };
  const portalDisc = new THREE.Mesh(
    new THREE.CircleGeometry(5.35, 48),
    new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: portalUniforms,
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vUv;
        void main() {
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          float angle = atan(p.y, p.x);
          float ripple = sin(r * 16.0 - uTime * 3.5 + sin(angle * 4.0 + uTime) * 0.6);
          float glow = (1.0 - smoothstep(0.0, 1.0, r)) * (0.45 + 0.35 * ripple);
          float rim = smoothstep(0.75, 0.98, r) * (1.0 - smoothstep(0.98, 1.0, r));
          vec3 col = mix(vec3(0.04, 0.55, 0.95), vec3(0.45, 0.92, 1.0), rim + 0.3 * ripple);
          gl_FragColor = vec4(col, clamp(glow + rim * 0.9, 0.0, 0.85));
        }
      `
    })
  );
  portalDisc.position.y = 6.8;
  gateGroup.add(portalDisc);
  scene.add(gateGroup);

  animators.push((t) => {
    portalUniforms.uTime.value = t;
    innerGyro.rotation.z = t * 0.25;
  });

  // ── 02. SPIT MUMBAI ACADEMIC CITADEL (-115, 0, -115) ──
  const spitGroup = new THREE.Group();
  spitGroup.position.set(-115, 0, -115);
  spitGroup.scale.setScalar(1.25);
  const emeraldGlow = mat.makeEmissive(0x10b981, 1.05);

  const spitBase = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 9.6, 1.2, 8), mat.hullDark);
  spitBase.position.y = 0.6;
  spitGroup.add(spitBase);

  // Tapered central pedestal ending cleanly below hovering geodesic sphere
  const citadelCore = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.8, 7.0, 8), mat.titanium);
  citadelCore.position.y = 4.5;
  spitGroup.add(citadelCore);

  // Observatory Emitter Cradle Ring at Pillar Crown (y = 8.1)
  const cradleRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.22, 12, 32), mat.hullDark);
  cradleRing.rotation.x = Math.PI / 2;
  cradleRing.position.y = 8.1;
  spitGroup.add(cradleRing);

  const cradleGlow = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.08, 10, 32), emeraldGlow);
  cradleGlow.rotation.x = Math.PI / 2;
  cradleGlow.position.y = 8.2;
  spitGroup.add(cradleGlow);

  // Levitating Geodesic Crystalline Dome floating cleanly ABOVE the cradle (no Z-fighting / clipping)
  const domePivot = new THREE.Group();
  domePivot.position.y = 12.6;

  const domeCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.9, 2),
    mat.canopy
  );
  domePivot.add(domeCore);

  const domeLattice = new THREE.Mesh(
    new THREE.IcosahedronGeometry(3.08, 1),
    new THREE.MeshBasicMaterial({ color: 0x10b981, wireframe: true, transparent: true, opacity: 0.78 })
  );
  domePivot.add(domeLattice);

  const spitOrbitRing = new THREE.Mesh(new THREE.TorusGeometry(4.9, 0.1, 12, 48), emeraldGlow);
  spitOrbitRing.rotation.x = Math.PI / 2 + 0.28;
  domePivot.add(spitOrbitRing);
  spitGroup.add(domePivot);

  // 4 Outer Buttress Pylons framing the hovering orb symmetrically
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group();
    arm.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(1.1, 7.8, 1.8), mat.hullLight);
    rib.position.set(5.8, 4.4, 0);
    arm.add(rib);

    const spireLight = new THREE.Mesh(new THREE.BoxGeometry(0.16, 7.0, 0.16), emeraldGlow);
    spireLight.position.set(6.42, 4.4, 0);
    arm.add(spireLight);
    spitGroup.add(arm);
  }
  scene.add(spitGroup);

  animators.push((t) => {
    domePivot.position.y = 12.6 + Math.sin(t * 1.8) * 0.35;
    domeCore.rotation.y = -t * 0.15;
    domeLattice.rotation.y = t * 0.35;
    spitOrbitRing.rotation.z = t * 0.5;
  });

  // ── 03. ARKA FINCAP LOS TELECOM RELAY (115, 0, -115) ──
  const arkaGroup = new THREE.Group();
  arkaGroup.position.set(115, 0, -115);
  arkaGroup.scale.setScalar(1.25);
  const cyanGlow = mat.makeEmissive(0x06b6d4, 1.15);

  const relayBase = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.4, 1.4, 8), mat.hullDark);
  relayBase.position.y = 0.7;
  arkaGroup.add(relayBase);

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 3.2, 6.0, 12), mat.titanium);
  pedestal.position.y = 4.2;
  arkaGroup.add(pedestal);

  // Gimbal swivel ball joint connecting pedestal to tilting parabolic dish cleanly
  const gimbalBall = new THREE.Mesh(new THREE.SphereGeometry(1.45, 16, 16), mat.hullDark);
  gimbalBall.position.y = 7.2;
  arkaGroup.add(gimbalBall);

  // Sleek Parabolic Dish via LatheGeometry
  const dishPoints = [];
  for (let i = 0; i <= 14; i++) {
    const r = (i / 14) * 5.6;
    dishPoints.push(new THREE.Vector2(r, 0.08 * r * r));
  }
  const dishGeo = new THREE.LatheGeometry(dishPoints, 36);
  const dishPivot = new THREE.Group();
  dishPivot.position.set(0, 7.2, 0);

  const dishMat = mat.hullLight.clone();
  dishMat.side = THREE.DoubleSide;
  const dishMesh = new THREE.Mesh(dishGeo, dishMat);
  dishMesh.rotation.x = 0.45;
  dishPivot.add(dishMesh);

  const dishRim = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.14, 12, 48), cyanGlow);
  dishRim.position.set(0, 2.5, 0);
  dishRim.rotation.x = Math.PI / 2;
  dishMesh.add(dishRim);

  // Feed horn Spire
  const feedStem = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 4.2, 10), mat.hullDark);
  feedStem.position.y = 2.1;
  dishMesh.add(feedStem);

  const emitterTip = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), cyanGlow);
  emitterTip.position.y = 4.2;
  dishMesh.add(emitterTip);

  arkaGroup.add(dishPivot);

  // Vertical Data Laser Beam + Pulsing Uplink Rings
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x06b6d4,
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending
  });
  const beamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 34, 16), beamMat);
  beamMesh.position.set(0, 21, 0);
  arkaGroup.add(beamMesh);

  const pulseRings = [];
  for (let i = 0; i < 3; i++) {
    const pr = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.06, 8, 24), cyanGlow);
    pr.rotation.x = Math.PI / 2;
    pr.position.y = 10 + i * 10;
    arkaGroup.add(pr);
    pulseRings.push(pr);
  }
  scene.add(arkaGroup);

  animators.push((t) => {
    dishPivot.rotation.y = Math.sin(t * 0.35) * 0.4 - Math.PI / 4;
    beamMat.opacity = 0.38 + Math.sin(t * 5.0) * 0.14;
    pulseRings.forEach((pr, idx) => {
      const cycle = ((t * 0.55 + idx * 0.33) % 1.0);
      pr.position.y = 9.0 + cycle * 26.0;
      const sc = 0.7 + cycle * 1.4;
      pr.scale.set(sc, sc, 1);
    });
  });

  // ── 04. SMB CATALYST APPLIED AI CORE (-115, 0, 115) ──
  const smbGroup = new THREE.Group();
  smbGroup.position.set(-115, 0, 115);
  smbGroup.scale.setScalar(1.25);
  const violetGlow = mat.makeEmissive(0x8b5cf6, 1.15);

  const foundryBase = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 8.6, 1.3, 6), mat.hullDark);
  foundryBase.position.y = 0.65;
  smbGroup.add(foundryBase);

  // 4 Radially-Aligned Inward-Tilted Capacitor Pylons (properly nested so all 4 tilt toward core)
  for (let i = 0; i < 4; i++) {
    const arm = new THREE.Group();
    arm.rotation.y = (i * Math.PI) / 2;
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(1.1, 6.8, 1.4), mat.titanium);
    pylon.position.set(5.8, 3.8, 0);
    pylon.rotation.z = 0.22;
    arm.add(pylon);

    const glowStrip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 5.2, 0.22), violetGlow);
    glowStrip.position.set(5.15, 3.9, 0);
    glowStrip.rotation.z = 0.22;
    arm.add(glowStrip);
    smbGroup.add(arm);
  }

  // Dyson Gyro Rings + Plasma Reactor Core elevated cleanly inside pylons
  const gyroA = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.13, 14, 48), violetGlow);
  gyroA.position.y = 8.4;
  smbGroup.add(gyroA);

  const gyroB = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.11, 14, 42), mat.hullLight);
  gyroB.position.y = 8.4;
  smbGroup.add(gyroB);

  const plasmaCore = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55, 2), violetGlow);
  plasmaCore.position.y = 8.4;
  smbGroup.add(plasmaCore);

  const plasmaAura = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 24, 24),
    new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending })
  );
  plasmaAura.position.y = 8.4;
  smbGroup.add(plasmaAura);
  scene.add(smbGroup);

  animators.push((t) => {
    gyroA.rotation.x = t * 0.7;
    gyroA.rotation.y = t * 0.4;
    gyroB.rotation.y = -t * 0.9;
    gyroB.rotation.z = t * 0.55;
    plasmaCore.rotation.y = -t * 0.8;
    const pulse = 1.0 + Math.sin(t * 4.2) * 0.09;
    plasmaCore.scale.setScalar(pulse);
    plasmaAura.scale.setScalar(1.0 + Math.sin(t * 4.2) * 0.16);
  });

  // ── 06. THE COMMAND NEXUS VAULT (115, 0, 115) ──
  const nexusGroup = new THREE.Group();
  nexusGroup.position.set(115, 0, 115);
  nexusGroup.scale.setScalar(1.25);
  const nexusGlow = mat.makeEmissive(0x38bdf8, 1.1);
  const goldGlow = mat.makeEmissive(0xf59e0b, 1.05);

  const nexusBase = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 9.4, 1.3, 6), mat.hullDark);
  nexusBase.position.y = 0.65;
  nexusGroup.add(nexusBase);

  // 6 Monolith Telemetry Pillars
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 8.0, 1.2), mat.titanium);
    pillar.position.set(Math.cos(a) * 5.8, 4.5, Math.sin(a) * 5.8);
    pillar.rotation.y = -a;
    nexusGroup.add(pillar);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.16, 6.8, 0.16), nexusGlow);
    trim.position.set(Math.cos(a) * 5.15, 4.5, Math.sin(a) * 5.15);
    nexusGroup.add(trim);
  }

  // Levitating Diamond Crystal Vault Core cleanly suspended inside crown halo
  const crystalCore = new THREE.Mesh(new THREE.OctahedronGeometry(1.95, 0), nexusGlow);
  crystalCore.position.y = 7.4;
  nexusGroup.add(crystalCore);

  const crownRing = new THREE.Mesh(new THREE.TorusGeometry(4.6, 0.12, 12, 48), goldGlow);
  crownRing.rotation.x = Math.PI / 2;
  crownRing.position.y = 11.4;
  nexusGroup.add(crownRing);
  scene.add(nexusGroup);

  animators.push((t) => {
    crystalCore.rotation.y = t * 0.6;
    crystalCore.position.y = 7.4 + Math.sin(t * 2.2) * 0.45;
    crownRing.rotation.z = -t * 0.4;
  });

  // ── 05. TECH-STACK ASTEROID BELT (Centered at (0, 8.8, -120), inclined 22 deg toward Orbital Deck!) ──
  const beltCenter = new THREE.Vector3(0, 8.8, -120);
  const beltTiltX = 0.38; // ~22 degrees inclined orbital plane facing Tech Deck (0, -76)

  // Refined Amber Singularity Anchor inside Asteroid Belt (toned emissive to prevent center glare)
  const amberGlow = mat.makeEmissive(0xf59e0b, 0.95);
  const beltAnchorGroup = new THREE.Group();
  beltAnchorGroup.position.copy(beltCenter);

  const singCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.1, 2),
    new THREE.MeshStandardMaterial({
      color: 0xb45309,
      emissive: 0xd97706,
      emissiveIntensity: 0.72,
      roughness: 0.35,
      metalness: 0.65
    })
  );
  beltAnchorGroup.add(singCore);

  const accretionRingA = new THREE.Mesh(new THREE.TorusGeometry(5.6, 0.11, 12, 48), amberGlow);
  accretionRingA.rotation.x = Math.PI / 2 - beltTiltX;
  beltAnchorGroup.add(accretionRingA);

  const accretionRingB = new THREE.Mesh(
    new THREE.TorusGeometry(8.6, 0.06, 10, 56),
    mat.makeEmissive(0x38bdf8, 0.85)
  );
  accretionRingB.rotation.x = Math.PI / 2 - beltTiltX;
  beltAnchorGroup.add(accretionRingB);
  scene.add(beltAnchorGroup);

  // Build 3 Distinct Procedural Cratered Asteroid Geometries (zero blocky low-poly repeats!)
  const makeProceduralAsteroidGeometry = (seed) => {
    const geo = new THREE.IcosahedronGeometry(1.0, 2);
    const pos = geo.attributes.position;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n =
        0.24 * Math.sin(v.x * 3.1 + seed) * Math.cos(v.y * 2.7 - seed) +
        0.14 * Math.cos(v.z * 5.2 + seed * 1.7) +
        0.08 * Math.sin((v.x + v.y + v.z) * 8.1);
      v.multiplyScalar(1.0 + n);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    return geo;
  };

  const asteroidGeos = [
    makeProceduralAsteroidGeometry(1.1),
    makeProceduralAsteroidGeometry(3.7),
    makeProceduralAsteroidGeometry(6.4)
  ];
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.62,
    roughness: 0.72,
    envMapIntensity: 0.9
  });
  const oreMat = mat.makeEmissive(0xf59e0b, 1.4);

  const techTags = [
    'FastAPI', 'Python', 'React', 'Docker', 'PyTorch',
    'PostgreSQL', 'Tailwind', 'OCI Cloud', 'Redis', 'QStash',
    'Kubernetes', 'MongoDB', 'Temporal', 'Blazor', 'TypeScript'
  ];

  const asteroids = [];
  const asteroidCount = 15;
  for (let i = 0; i < asteroidCount; i++) {
    const astPivot = new THREE.Group();
    const rockScale = 1.45 + (i % 3) * 0.45;
    const rockMesh = new THREE.Mesh(asteroidGeos[i % 3], rockMat);
    rockMesh.scale.setScalar(rockScale);
    astPivot.add(rockMesh);

    // Subtle mineral crystal seam glowing inside each asteroid
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(rockScale * 0.52, 0), oreMat);
    crystal.position.set(rockScale * 0.45, rockScale * 0.35, 0);
    astPivot.add(crystal);

    const angle = (i / asteroidCount) * Math.PI * 2;
    const semiX = 15.2 + (i % 3) * 3.1;
    const semiZ = 10.2 + (i % 3) * 2.2;

    // Orbital incline calculation
    const localX = Math.cos(angle) * semiX;
    const localZ = Math.sin(angle) * semiZ;
    const x = beltCenter.x + localX;
    const y = beltCenter.y - localZ * Math.sin(beltTiltX);
    const z = beltCenter.z + localZ * Math.cos(beltTiltX);

    astPivot.position.set(x, y, z);
    scene.add(astPivot);

    const tag = techTags[i];
    const cBadge = document.createElement('canvas');
    cBadge.width = 256;
    cBadge.height = 76;
    const bCtx = cBadge.getContext('2d');
    bCtx.fillStyle = 'rgba(6, 12, 28, 0.88)';
    bCtx.strokeStyle = i % 2 === 0 ? '#f59e0b' : '#38bdf8';
    bCtx.lineWidth = 4;
    bCtx.beginPath();
    bCtx.roundRect(6, 6, 244, 64, 16);
    bCtx.fill();
    bCtx.stroke();
    bCtx.fillStyle = '#f8fafc';
    bCtx.font = 'bold 28px "Space Grotesk", sans-serif';
    bCtx.textAlign = 'center';
    bCtx.textBaseline = 'middle';
    bCtx.fillText(tag, 128, 38);

    const badgeSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cBadge), transparent: true })
    );
    badgeSprite.scale.set(4.5, 1.35, 1);
    badgeSprite.position.set(x, y + rockScale + 1.15, z);
    scene.add(badgeSprite);

    asteroids.push({
      mesh: astPivot,
      sprite: badgeSprite,
      radius: rockScale * 1.15,
      baseAngle: angle,
      semiX,
      semiZ,
      x,
      y,
      z,
      offsetX: 0,
      offsetZ: 0,
      vx: 0,
      vz: 0,
      rotSpeedX: (Math.random() - 0.5) * 0.014,
      rotSpeedY: (Math.random() - 0.5) * 0.018
    });
  }

  animators.push((t) => {
    singCore.rotation.y = t * 0.4;
    accretionRingA.rotation.z = t * 0.35;
    accretionRingB.rotation.z = -t * 0.25;
  });

  // Holographic Facility Labels positioned cleanly above scaled monuments (1.25x scale)
  const holoBoards = [
    { pos: [-115, 22.6, -115], args: ['SPIT MUMBAI CITADEL', '9.53 CGPA • 3rd Rank in University', '#10b981'] },
    { pos: [115, 19.6, -115], args: ['ARKA FINCAP LOS RELAY', '20% MTTR Reduction • Pod Analysis', '#06b6d4'] },
    { pos: [-115, 19.8, 115], args: ['SMB CATALYST AI CORE', 'Smart Cataloging • Vikram Tea', '#8b5cf6'] },
    { pos: [0, 20.4, -120], args: ['TECH ARSENAL BELT', 'Production Microservices & AI Pipelines', '#f59e0b'] },
    { pos: [115, 19.4, 115], args: ['THE COMMAND NEXUS', 'Verified Resume (V13) Vault • Contact', '#38bdf8'] }
  ];
  holoBoards.forEach(({ pos, args }) => {
    const board = createHoloBillboard(...args);
    board.scale.set(8.0, 2.05, 1);
    board.position.set(...pos);
    scene.add(board);
  });

  return {
    asteroids,
    beltCenter,
    beltTiltX,
    updateArchitecture: (time) => {
      for (let i = 0; i < animators.length; i++) {
        animators[i](time);
      }
    }
  };
}

/**
 * Dual glowing wingtip plasma contrails for tactile aerial flow during curves and boost.
 */
export function createWingtipTrails(scene) {
  const MAX_POINTS = 32;
  const makeRibbon = () => {
    const positions = new Float32Array(MAX_POINTS * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending
    });
    const line = new THREE.Line(geo, mat);
    line.frustumCulled = false;
    scene.add(line);
    return { line, geo, positions, mat, history: [] };
  };

  const left = makeRibbon();
  const right = makeRibbon();
  const tmpLeft = new THREE.Vector3();
  const tmpRight = new THREE.Vector3();

  const updateTrail = (ribbon, worldPt) => {
    ribbon.history.unshift(worldPt.clone());
    if (ribbon.history.length > MAX_POINTS) ribbon.history.pop();
    for (let i = 0; i < MAX_POINTS; i++) {
      const p = ribbon.history[Math.min(i, ribbon.history.length - 1)] || worldPt;
      ribbon.positions[i * 3] = p.x;
      ribbon.positions[i * 3 + 1] = p.y;
      ribbon.positions[i * 3 + 2] = p.z;
    }
    ribbon.geo.attributes.position.needsUpdate = true;
  };

  return {
    update: (shipGroup, speedRatio, activeBoost, isLanded) => {
      if (isLanded && left.history.length > 0) {
        left.mat.opacity = Math.max(0, left.mat.opacity - 0.04);
        right.mat.opacity = Math.max(0, right.mat.opacity - 0.04);
        if (left.mat.opacity <= 0.01) {
          left.history.length = 0;
          right.history.length = 0;
          left.line.visible = false;
          right.line.visible = false;
        }
        return;
      }

      const opacity = Math.min(0.65, speedRatio * 0.55 + (activeBoost ? 0.25 : 0));
      left.line.visible = opacity > 0.05;
      right.line.visible = opacity > 0.05;
      left.mat.opacity = opacity;
      right.mat.opacity = opacity;
      left.mat.color.setHex(activeBoost ? 0xf59e0b : 0x38bdf8);
      right.mat.color.setHex(activeBoost ? 0xf59e0b : 0x38bdf8);

      shipGroup.updateMatrixWorld();
      tmpLeft.set(-2.18, 0.14, -1.45).applyMatrix4(shipGroup.matrixWorld);
      tmpRight.set(2.18, 0.14, -1.45).applyMatrix4(shipGroup.matrixWorld);
      updateTrail(left, tmpLeft);
      updateTrail(right, tmpRight);
    }
  };
}
