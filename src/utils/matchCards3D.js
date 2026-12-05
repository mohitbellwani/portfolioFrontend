import * as THREE from 'three';

export const CARD_THEMES = [
  { id: 'unicorn', label: 'Unicorn', border: '#f472b6', bgGlow: '#fce7f3' },
  { id: 'rainbow', label: 'Rainbow', border: '#38bdf8', bgGlow: '#e0f2fe' },
  { id: 'crown', label: 'Crown', border: '#fbbf24', bgGlow: '#fef3c7' },
  { id: 'butterfly', label: 'Butterfly', border: '#c084fc', bgGlow: '#f3e8ff' },
  { id: 'cupcake', label: 'Cupcake', border: '#fb7185', bgGlow: '#ffe4e6' },
  { id: 'gem', label: 'Diamond', border: '#2dd4bf', bgGlow: '#ccfbf1' },
  { id: 'star', label: 'Star', border: '#f59e0b', bgGlow: '#fef9c3' },
  { id: 'flower', label: 'Flower', border: '#f472b6', bgGlow: '#fdf2f8' },
  { id: 'kitty', label: 'Kitty', border: '#a78bfa', bgGlow: '#ede9fe' },
  { id: 'moon', label: 'Moon', border: '#818cf8', bgGlow: '#e0e7ff' },
  { id: 'icecream', label: 'Ice Cream', border: '#fb923c', bgGlow: '#ffedd5' },
  { id: 'wand', label: 'Magic Wand', border: '#e879f9', bgGlow: '#fae8ff' },
];

export function createRoundedRectShape(width, height, radius) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  return shape;
}

export function createRoundedFaceGeometry(width, height, radius) {
  const shape = createRoundedRectShape(width, height, radius);
  const geom = new THREE.ShapeGeometry(shape, 16);
  const pos = geom.attributes.position;
  const uv = new Float32Array(pos.count * 2);

  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    uv[i * 2] = (px + width / 2) / width;
    uv[i * 2 + 1] = (py + height / 2) / height;
  }

  geom.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geom;
}

export function createSoftGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.25, 'rgba(255, 255, 255, 0.85)');
  grad.addColorStop(0.6, 'rgba(255, 240, 250, 0.28)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawStarPath(ctx, cx, cy, spikes, outerR, innerR) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
}

function drawSparkle(ctx, cx, cy, size, color = '#fffbeb') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.quadraticCurveTo(cx, cy, cx + size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy + size);
  ctx.quadraticCurveTo(cx, cy, cx - size, cy);
  ctx.quadraticCurveTo(cx, cy, cx, cy - size);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function createCardBackTexture(
  maxAnisotropy = 16,
  cardBackColors = ['#f9a8d4', '#e879f9', '#c084fc', '#f472b6']
) {
  const w = 512;
  const h = 704;
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Iridescent pastel gradient base
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, cardBackColors[0]);
  bg.addColorStop(0.35, cardBackColors[1]);
  bg.addColorStop(0.7, cardBackColors[2]);
  bg.addColorStop(1, cardBackColors[3]);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Diagonal holographic shimmer bands
  ctx.save();
  for (let i = -2; i < 6; i++) {
    const grad = ctx.createLinearGradient(i * 120, 0, i * 120 + 220, h);
    grad.addColorStop(0, 'rgba(255,255,255,0)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.14)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();

  // Golden / pearlescent outer border frame
  const goldGrad = ctx.createLinearGradient(0, 0, w, h);
  goldGrad.addColorStop(0, '#fef08a');
  goldGrad.addColorStop(0.5, '#f59e0b');
  goldGrad.addColorStop(1, '#fde047');

  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 10;
  roundRectPath(ctx, 26, 26, w - 52, h - 52, 34);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.lineWidth = 4;
  roundRectPath(ctx, 42, 42, w - 84, h - 84, 24);
  ctx.stroke();

  // Filigree corner swirls & sparkles
  const corners = [
    [76, 76],
    [w - 76, 76],
    [76, h - 76],
    [w - 76, h - 76],
  ];
  corners.forEach(([cx, cy]) => {
    drawSparkle(ctx, cx, cy, 20, '#fef9c3');
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Central medallion glow
  const medGlow = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, 170);
  medGlow.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  medGlow.addColorStop(0.6, 'rgba(253, 224, 71, 0.25)');
  medGlow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = medGlow;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 170, 0, Math.PI * 2);
  ctx.fill();

  // Decorative filigree rings
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 132, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 114, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Central golden star
  drawStarPath(ctx, w / 2, h / 2 + 8, 5, 76, 34);
  ctx.fillStyle = goldGrad;
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Tiny crown above the star
  ctx.save();
  ctx.translate(w / 2, h / 2 - 86);
  ctx.fillStyle = '#fde047';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-34, 16);
  ctx.lineTo(-40, -14);
  ctx.lineTo(-16, 2);
  ctx.lineTo(0, -24);
  ctx.lineTo(16, 2);
  ctx.lineTo(40, -14);
  ctx.lineTo(34, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Scattered fairy dust dots
  const dots = [
    [130, 160, 6], [382, 160, 6], [115, 352, 5], [397, 352, 5],
    [130, 544, 6], [382, 544, 6], [256, 118, 8], [256, 586, 8],
  ];
  dots.forEach(([dx, dy, r]) => {
    drawSparkle(ctx, dx, dy, r * 2.2, '#ffffff');
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createCardFrontTexture(theme, maxAnisotropy = 16) {
  const w = 512;
  const h = 704;
  const scale = 2;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);

  // Glossy pearl-cream background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#fffdf9');
  bg.addColorStop(0.55, '#fff9fb');
  bg.addColorStop(1, '#fdf2f8');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft pastel radial glow in the center
  const glow = ctx.createRadialGradient(w / 2, h / 2 - 20, 20, w / 2, h / 2 - 20, 210);
  glow.addColorStop(0, theme.bgGlow);
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2 - 20, 210, 0, Math.PI * 2);
  ctx.fill();

  // Pastel rounded border
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = 14;
  roundRectPath(ctx, 22, 22, w - 44, h - 44, 34);
  ctx.stroke();

  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 4;
  roundRectPath(ctx, 38, 38, w - 76, h - 76, 24);
  ctx.stroke();

  // Corner sparkles
  drawSparkle(ctx, 74, 74, 15, theme.border);
  drawSparkle(ctx, w - 74, 74, 15, theme.border);
  drawSparkle(ctx, 74, h - 74, 15, '#fbbf24');
  drawSparkle(ctx, w - 74, h - 74, 15, '#fbbf24');

  // Draw the adorable central icon
  ctx.save();
  ctx.translate(w / 2, h / 2 - 26);
  drawThemeIllustration(ctx, theme.id);
  ctx.restore();

  // Cute friendly label at the bottom
  ctx.save();
  ctx.font = 'bold 38px "Quicksand", "Nunito", "Comic Sans MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#6b21a8';
  ctx.fillText(theme.label, w / 2, h - 86);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function drawCuteEyesAndBlush(ctx, lx, rx, ey, by, r = 9) {
  ctx.fillStyle = '#3b0764';
  ctx.beginPath();
  ctx.arc(lx, ey, r, 0, Math.PI * 2);
  ctx.arc(rx, ey, r, 0, Math.PI * 2);
  ctx.fill();

  // Eye shine
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(lx - r * 0.3, ey - r * 0.3, r * 0.36, 0, Math.PI * 2);
  ctx.arc(rx - r * 0.3, ey - r * 0.3, r * 0.36, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks
  ctx.fillStyle = 'rgba(244, 114, 182, 0.55)';
  ctx.beginPath();
  ctx.ellipse(lx - 18, by, 14, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(rx + 18, by, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny smile
  ctx.strokeStyle = '#4c1d95';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, ey + 14, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
}

function drawThemeIllustration(ctx, id) {
  switch (id) {
    case 'unicorn': {
      // Pastel mane curls
      const maneColors = ['#f472b6', '#c084fc', '#60a5fa', '#fde047'];
      maneColors.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(-68 + i * 10, -45 + i * 32, 34, 0, Math.PI * 2);
        ctx.fill();
      });

      // Unicorn head & snout
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(0, 10, 82, 74, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pink snout
      ctx.fillStyle = '#fbcfe8';
      ctx.beginPath();
      ctx.ellipse(18, 48, 50, 34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ears
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-54, -46);
      ctx.lineTo(-76, -98);
      ctx.lineTo(-22, -64);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Golden horn
      const hornGrad = ctx.createLinearGradient(-15, -148, 15, -54);
      hornGrad.addColorStop(0, '#fef08a');
      hornGrad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = hornGrad;
      ctx.beginPath();
      ctx.moveTo(-18, -56);
      ctx.lineTo(0, -150);
      ctx.lineTo(18, -56);
      ctx.closePath();
      ctx.fill();

      // Cute eye & blush
      ctx.fillStyle = '#3b0764';
      ctx.beginPath();
      ctx.arc(22, -6, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(19, -9, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(244,114,182,0.5)';
      ctx.beginPath();
      ctx.ellipse(-6, 16, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'rainbow': {
      const bands = [
        { r: 126, col: '#fb7185' },
        { r: 106, col: '#fbbf24' },
        { r: 86, col: '#4ade80' },
        { r: 66, col: '#38bdf8' },
        { r: 46, col: '#c084fc' },
      ];
      bands.forEach((b) => {
        ctx.strokeStyle = b.col;
        ctx.lineWidth = 21;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 36, b.r, Math.PI, 0);
        ctx.stroke();
      });

      // Fluffy clouds
      const drawCloud = (cx, cy) => {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#bae6fd';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx - 26, cy + 6, 26, 0, Math.PI * 2);
        ctx.arc(cx, cy - 10, 32, 0, Math.PI * 2);
        ctx.arc(cx + 28, cy + 6, 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      };
      drawCloud(-96, 48);
      drawCloud(96, 48);
      drawSparkle(ctx, 0, -118, 18, '#fbbf24');
      break;
    }

    case 'crown': {
      const crownGrad = ctx.createLinearGradient(0, -100, 0, 80);
      crownGrad.addColorStop(0, '#fef08a');
      crownGrad.addColorStop(0.6, '#fbbf24');
      crownGrad.addColorStop(1, '#f59e0b');

      ctx.fillStyle = crownGrad;
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-110, 68);
      ctx.lineTo(-124, -56);
      ctx.lineTo(-56, 4);
      ctx.lineTo(0, -92);
      ctx.lineTo(56, 4);
      ctx.lineTo(124, -56);
      ctx.lineTo(110, 68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Base band
      ctx.fillStyle = '#f59e0b';
      roundRectPath(ctx, -112, 46, 224, 30, 12);
      ctx.fill();
      ctx.stroke();

      // Jewels on crown tips & center
      const jewels = [
        { x: -124, y: -62, r: 14, c: '#f472b6' },
        { x: 0, y: -98, r: 17, c: '#38bdf8' },
        { x: 124, y: -62, r: 14, c: '#f472b6' },
        { x: 0, y: 20, r: 18, c: '#ec4899' },
        { x: -60, y: 26, r: 12, c: '#a855f7' },
        { x: 60, y: 26, r: 12, c: '#a855f7' },
      ];
      jewels.forEach((j) => {
        ctx.fillStyle = j.c;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(j.x, j.y, j.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      break;
    }

    case 'butterfly': {
      // Upper wings
      const wingGrad = ctx.createRadialGradient(0, -10, 10, 0, -10, 140);
      wingGrad.addColorStop(0, '#f472b6');
      wingGrad.addColorStop(1, '#c084fc');
      ctx.fillStyle = wingGrad;
      ctx.strokeStyle = '#9333ea';
      ctx.lineWidth = 5;

      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.ellipse(dir * 66, -34, 68, 52, dir * -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fbcfe8';
        ctx.beginPath();
        ctx.ellipse(dir * 52, 44, 48, 38, dir * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Wing dots
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(dir * 72, -38, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = wingGrad;
      });

      // Body
      ctx.fillStyle = '#581c87';
      roundRectPath(ctx, -14, -66, 28, 134, 14);
      ctx.fill();

      // Antennae
      ctx.strokeStyle = '#581c87';
      ctx.lineWidth = 5;
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 6, -64);
        ctx.quadraticCurveTo(dir * 24, -104, dir * 40, -96);
        ctx.stroke();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(dir * 42, -96, 8, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'cupcake': {
      // Wrapper
      ctx.fillStyle = '#f472b6';
      ctx.strokeStyle = '#db2777';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-78, 12);
      ctx.lineTo(-56, 102);
      ctx.lineTo(56, 102);
      ctx.lineTo(78, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Wrapper stripes
      ctx.strokeStyle = '#fbcfe8';
      ctx.lineWidth = 5;
      [-34, 0, 34].forEach((sx) => {
        ctx.beginPath();
        ctx.moveTo(sx * 1.3, 18);
        ctx.lineTo(sx, 96);
        ctx.stroke();
      });

      // Swirled frosting
      ctx.fillStyle = '#fff1f2';
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.ellipse(0, 6, 94, 42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, -32, 70, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, -64, 42, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cherry on top
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(0, -98, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-7, -105, 6, 0, Math.PI * 2);
      ctx.fill();

      // Sprinkles
      const sprinkles = [
        [-42, 4, '#38bdf8'], [38, 10, '#fbbf24'], [0, -28, '#a855f7'],
        [-30, -36, '#4ade80'], [32, -34, '#fb7185'],
      ];
      sprinkles.forEach(([sx, sy, col]) => {
        ctx.fillStyle = col;
        roundRectPath(ctx, sx - 8, sy - 4, 16, 8, 4);
        ctx.fill();
      });
      break;
    }

    case 'gem': {
      const gemGrad = ctx.createLinearGradient(-100, -100, 100, 110);
      gemGrad.addColorStop(0, '#67e8f9');
      gemGrad.addColorStop(0.5, '#f472b6');
      gemGrad.addColorStop(1, '#a855f7');

      ctx.fillStyle = gemGrad;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-72, -84);
      ctx.lineTo(72, -84);
      ctx.lineTo(118, -22);
      ctx.lineTo(0, 112);
      ctx.lineTo(-118, -22);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Facet lines
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-118, -22);
      ctx.lineTo(118, -22);
      ctx.moveTo(-72, -84);
      ctx.lineTo(-42, -22);
      ctx.lineTo(0, 112);
      ctx.moveTo(72, -84);
      ctx.lineTo(42, -22);
      ctx.lineTo(0, 112);
      ctx.stroke();

      drawSparkle(ctx, -64, -98, 18, '#fef08a');
      drawSparkle(ctx, 86, -78, 14, '#ffffff');
      break;
    }

    case 'star': {
      const starGrad = ctx.createRadialGradient(0, -10, 15, 0, 0, 130);
      starGrad.addColorStop(0, '#fef08a');
      starGrad.addColorStop(1, '#f59e0b');
      drawStarPath(ctx, 0, 0, 5, 126, 58);
      ctx.fillStyle = starGrad;
      ctx.fill();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 6;
      ctx.stroke();

      drawCuteEyesAndBlush(ctx, -26, 26, -6, 12, 9);
      break;
    }

    case 'flower': {
      const petalColors = ['#f472b6', '#fb7185', '#f472b6', '#fb7185', '#f472b6', '#fb7185'];
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        const px = Math.cos(angle) * 66;
        const py = Math.sin(angle) * 66;
        ctx.fillStyle = petalColors[i];
        ctx.strokeStyle = '#db2777';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(px, py, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      drawCuteEyesAndBlush(ctx, -18, 18, -6, 10, 7);
      break;
    }

    case 'kitty': {
      // Ears
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-78, -28);
      ctx.lineTo(-92, -106);
      ctx.lineTo(-24, -68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(78, -28);
      ctx.lineTo(92, -106);
      ctx.lineTo(24, -68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Head
      ctx.beginPath();
      ctx.ellipse(0, 8, 96, 80, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pink bow
      ctx.fillStyle = '#ec4899';
      ctx.beginPath();
      ctx.ellipse(46, -66, 22, 14, -0.3, 0, Math.PI * 2);
      ctx.ellipse(82, -52, 22, 14, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f9a8d4';
      ctx.beginPath();
      ctx.arc(64, -59, 10, 0, Math.PI * 2);
      ctx.fill();

      drawCuteEyesAndBlush(ctx, -34, 34, 2, 22, 9);

      // Whiskers
      ctx.strokeStyle = '#8b5cf6';
      ctx.lineWidth = 4;
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 54, 14);
        ctx.lineTo(dir * 102, 4);
        ctx.moveTo(dir * 54, 28);
        ctx.lineTo(dir * 102, 32);
        ctx.stroke();
      });
      break;
    }

    case 'moon': {
      // Crescent moon
      ctx.save();
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(0, 0, 108, 0.35 * Math.PI, 1.65 * Math.PI, false);
      ctx.arc(46, -12, 86, 1.52 * Math.PI, 0.48 * Math.PI, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Tiny stars
      drawStarPath(ctx, 64, -54, 5, 24, 11);
      ctx.fillStyle = '#f472b6';
      ctx.fill();
      drawStarPath(ctx, 82, 26, 5, 16, 7);
      ctx.fillStyle = '#c084fc';
      ctx.fill();
      break;
    }

    case 'icecream': {
      // Cone
      ctx.fillStyle = '#fdba74';
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-58, 12);
      ctx.lineTo(0, 124);
      ctx.lineTo(58, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Scoops
      ctx.fillStyle = '#f9a8d4';
      ctx.strokeStyle = '#db2777';
      ctx.beginPath();
      ctx.arc(-28, -12, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#a5f3fc';
      ctx.strokeStyle = '#0891b2';
      ctx.beginPath();
      ctx.arc(28, -12, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(0, -64, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cherry
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(0, -114, 16, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'wand': {
      // Wand stick
      ctx.save();
      ctx.rotate(-0.35);
      ctx.fillStyle = '#f472b6';
      ctx.strokeStyle = '#db2777';
      ctx.lineWidth = 4;
      roundRectPath(ctx, -10, -24, 20, 152, 10);
      ctx.fill();
      ctx.stroke();

      // Star tip
      const wandGrad = ctx.createRadialGradient(0, -56, 10, 0, -56, 76);
      wandGrad.addColorStop(0, '#fef9c3');
      wandGrad.addColorStop(1, '#fbbf24');
      drawStarPath(ctx, 0, -56, 5, 72, 32);
      ctx.fillStyle = wandGrad;
      ctx.fill();
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.restore();

      drawSparkle(ctx, -72, -78, 18, '#e879f9');
      drawSparkle(ctx, 78, -42, 16, '#38bdf8');
      drawSparkle(ctx, 56, 36, 14, '#fbbf24');
      break;
    }

    default:
      break;
  }
}
