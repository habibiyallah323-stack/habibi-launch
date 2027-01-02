// 8 distinct, storybook-illustrated 3D-like sanctuary worlds for Muslim Habibi 1080p Story Video.
// Heavy static architecture, depth layers, rugs, benches, and lighting are pre-rendered ONCE
// into offscreen canvases; lightweight per-frame overlays (Tawaf pilgrims, birds, kites,
// butterflies, tea steam, lanterns, soundwaves, sky arcs) run in ~2-4ms with ZERO freezing.

interface Petal {
  x: number;
  y: number;
  r: number;
  speedX: number;
  speedY: number;
  swayPhase: number;
  rot: number;
  spin: number;
  color: string;
}

const PETALS: Petal[] = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 173 + 29) % 1280,
  y: (i * 97 + 17) % 720,
  r: 2.8 + (i % 4) * 1.15,
  speedX: -14 - (i % 5) * 4,
  speedY: 14 + (i % 6) * 4,
  swayPhase: i * 0.7,
  rot: i * 0.5,
  spin: (i % 2 === 0 ? 1 : -1) * 1.3,
  color: i % 3 === 0 ? '#fce09b' : i % 3 === 1 ? '#f7f1e3' : '#d6f5e3',
}));

const CONFETTI = Array.from({ length: 24 }, (_, i) => ({
  x: 620 + ((i * 79) % 640),
  y: (i * 53) % 700,
  w: 6 + (i % 3) * 2.5,
  h: 3.2 + (i % 2) * 1.6,
  speedY: 22 + (i % 5) * 8,
  sway: 16 + (i % 4) * 7,
  phase: i * 0.85,
  spin: (i % 2 === 0 ? 1 : -1) * (1.8 + (i % 3) * 0.7),
  color: i % 4 === 0 ? '#fce09b' : i % 4 === 1 ? '#34d399' : i % 4 === 2 ? '#f8f4ea' : '#f4b6c2',
}));

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawCypressStatic(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  height: number,
  width: number,
  shade: string,
  highlight: string
) {
  ctx.save();
  ctx.translate(x, groundY);
  // Grounded contact shadow
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(6, 2, width * 0.9, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3d281c';
  ctx.fillRect(-width * 0.14, -height * 0.14, width * 0.28, height * 0.16);

  const grad = ctx.createLinearGradient(-width, -height, width, 0);
  grad.addColorStop(0, highlight);
  grad.addColorStop(0.55, shade);
  grad.addColorStop(1, '#061a12');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -height * 0.08);
  ctx.bezierCurveTo(-width * 1.1, -height * 0.24, -width * 0.68, -height * 0.72, 0, -height);
  ctx.bezierCurveTo(width * 0.68, -height * 0.72, width * 1.1, -height * 0.24, 0, -height * 0.08);
  ctx.closePath();
  ctx.fill();

  // Warm rim highlight on right foliage edge
  ctx.strokeStyle = 'rgba(252, 232, 178, 0.14)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(width * 0.1, -height * 0.92);
  ctx.quadraticCurveTo(width * 0.78, -height * 0.56, width * 0.45, -height * 0.16);
  ctx.stroke();
  ctx.restore();
}

function drawDatePalmStatic(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  height: number,
  lean: number
) {
  const topX = x + lean;
  const topY = groundY - height;
  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath();
  ctx.ellipse(x + lean * 0.3, groundY + 2, 28, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Segmented trunk texture
  const trunkGrad = ctx.createLinearGradient(x - 8, groundY, topX + 8, topY);
  trunkGrad.addColorStop(0, '#3a2618');
  trunkGrad.addColorStop(0.5, '#6a4932');
  trunkGrad.addColorStop(1, '#4a3120');
  ctx.strokeStyle = trunkGrad;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.quadraticCurveTo(x + lean * 0.35, groundY - height * 0.55, topX, topY);
  ctx.stroke();

  // Subtle trunk rings
  ctx.strokeStyle = 'rgba(255,220,175,0.16)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 8; i++) {
    const f = i / 8;
    const rx = (1 - f) * (1 - f) * x + 2 * (1 - f) * f * (x + lean * 0.35) + f * f * topX;
    const ry = (1 - f) * (1 - f) * groundY + 2 * (1 - f) * f * (groundY - height * 0.55) + f * f * topY;
    ctx.beginPath();
    ctx.moveTo(rx - 5, ry);
    ctx.lineTo(rx + 5, ry);
    ctx.stroke();
  }

  // Date cluster
  ctx.fillStyle = '#c48c3c';
  ctx.beginPath();
  ctx.arc(topX - 6, topY + 10, 5, 0, Math.PI * 2);
  ctx.arc(topX + 6, topY + 10, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const frondAngles = [-2.7, -2.2, -1.7, -1.2, -0.7, -0.25, 0.2];
  frondAngles.forEach((a, idx) => {
    const len = 56 + (idx % 2) * 16;
    const endX = topX + Math.cos(a) * len;
    const endY = topY + Math.sin(a) * len * 0.68 + 24;
    const cpX = topX + Math.cos(a) * (len * 0.55);
    const cpY = topY + Math.sin(a) * (len * 0.62) - 20;
    ctx.strokeStyle = idx % 2 === 0 ? '#186446' : '#319c71';
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(220, 248, 224, 0.18)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });
  ctx.restore();
}

function drawMinaret(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  height: number,
  w: number,
  color: string,
  litWindow = true
) {
  ctx.save();
  // Shaded cylinder gradient for 3D cylindrical volume
  const g = ctx.createLinearGradient(x - w / 2, baseY, x + w / 2, baseY);
  g.addColorStop(0, '#0f2d26');
  g.addColorStop(0.28, color);
  g.addColorStop(0.7, color);
  g.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = g;
  ctx.fillRect(x - w / 2, baseY - height, w, height);

  // Subtle carved balconies with gold edge trim
  [0.72, 0.42].forEach((frac) => {
    ctx.fillStyle = color;
    ctx.fillRect(x - w * 0.78, baseY - height * frac, w * 1.56, 7);
    ctx.fillStyle = '#dfb15b';
    ctx.fillRect(x - w * 0.78, baseY - height * frac, w * 1.56, 2);
  });

  if (litWindow) {
    ctx.fillStyle = 'rgba(252, 224, 155, 0.78)';
    ctx.beginPath();
    ctx.arc(x, baseY - height * 0.85, w * 0.18, Math.PI, 0);
    ctx.lineTo(x + w * 0.18, baseY - height * 0.85 + 7);
    ctx.lineTo(x - w * 0.18, baseY - height * 0.85 + 7);
    ctx.closePath();
    ctx.fill();
  }

  // Pointed spire dome + gold crescent finial
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.56, baseY - height);
  ctx.quadraticCurveTo(x, baseY - height - w * 1.95, x + w * 0.56, baseY - height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#dfb15b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x, baseY - height - w * 1.55);
  ctx.lineTo(x, baseY - height - w * 2.45);
  ctx.stroke();
  ctx.fillStyle = '#fce09b';
  ctx.beginPath();
  ctx.arc(x, baseY - height - w * 2.55, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWoodenBench(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 62, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cast-iron legs
  ctx.fillStyle = '#1f2421';
  ctx.fillRect(-48, -28, 7, 28);
  ctx.fillRect(41, -28, 7, 28);
  ctx.fillRect(-48, -56, 6, 30);
  ctx.fillRect(42, -56, 6, 30);
  // Wooden backrest slats with 3D rim light
  const wood = ctx.createLinearGradient(0, -56, 0, -34);
  wood.addColorStop(0, '#966541');
  wood.addColorStop(1, '#5e3c24');
  ctx.fillStyle = wood;
  drawRoundRect(ctx, -56, -54, 112, 10, 3);
  ctx.fill();
  drawRoundRect(ctx, -56, -41, 112, 9, 3);
  ctx.fill();
  // Seat plank
  ctx.fillStyle = '#8b5c3a';
  drawRoundRect(ctx, -58, -26, 116, 10, 3);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 232, 190, 0.25)';
  ctx.fillRect(-56, -26, 112, 2);
  ctx.restore();
}

function drawPottedPlant(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  blossomColor = '#fce09b'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(2, 2, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Terracotta pot with 3D shading
  const potGrad = ctx.createLinearGradient(-15, -24, 15, 0);
  potGrad.addColorStop(0, '#c8734b');
  potGrad.addColorStop(0.55, '#9d5131');
  potGrad.addColorStop(1, '#612d1a');
  ctx.fillStyle = potGrad;
  ctx.beginPath();
  ctx.moveTo(-14, -22);
  ctx.lineTo(14, -22);
  ctx.lineTo(10, 0);
  ctx.lineTo(-10, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#cf7f58';
  drawRoundRect(ctx, -16, -26, 32, 6, 2);
  ctx.fill();
  // Leaves + tiny blossoms
  ctx.fillStyle = '#1b6d4d';
  [-12, -5, 2, 9].forEach((ox, idx) => {
    ctx.beginPath();
    ctx.ellipse(ox, -36 - (idx % 2) * 5, 8, 12, (idx - 1.5) * 0.26, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = blossomColor;
  ctx.beginPath();
  ctx.arc(-8, -42, 3.2, 0, Math.PI * 2);
  ctx.arc(4, -46, 3.5, 0, Math.PI * 2);
  ctx.arc(10, -37, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStaticSky(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  topColor: string,
  midColor: string,
  horizonColor: string,
  glowX: number,
  glowY: number,
  glowColor: string,
  showMoon = true
) {
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.68);
  sky.addColorStop(0, topColor);
  sky.addColorStop(0.55, midColor);
  sky.addColorStop(1, horizonColor);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Volumetric horizon aura
  const hg = ctx.createRadialGradient(glowX, glowY, 20, glowX, glowY, 470);
  hg.addColorStop(0, glowColor);
  hg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, w, h);

  // Soft layered atmospheric clouds
  ctx.fillStyle = 'rgba(255, 244, 224, 0.06)';
  [
    [820, 120, 120, 22],
    [1040, 155, 95, 18],
    [940, 95, 80, 16],
  ].forEach(([cx, cy, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Static subtle stars
  for (let i = 0; i < 46; i++) {
    const sx = ((i * 197 + 43) % (w - 40)) + 20;
    const sy = ((i * 89 + 21) % Math.round(h * 0.44)) + 14;
    const sr = 0.75 + (i % 3) * 0.6;
    ctx.fillStyle = `rgba(255, 246, 214, ${0.32 + (i % 4) * 0.14})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  if (showMoon) {
    ctx.save();
    ctx.translate(1158, 108);
    ctx.fillStyle = 'rgba(252, 232, 178, 0.14)';
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(252, 232, 178, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fce8b2';
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = topColor;
    ctx.beginPath();
    ctx.arc(10, -5, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawWalkway(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  topCol: string,
  midCol: string,
  botCol: string
) {
  const pathGrad = ctx.createLinearGradient(0, h * 0.74, 0, h);
  pathGrad.addColorStop(0, topCol);
  pathGrad.addColorStop(0.5, midCol);
  pathGrad.addColorStop(1, botCol);
  ctx.fillStyle = pathGrad;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.87);
  ctx.bezierCurveTo(w * 0.28, h * 0.79, w * 0.62, h * 0.77, w, h * 0.84);
  ctx.lineTo(w, h * 0.96);
  ctx.bezierCurveTo(w * 0.62, h * 0.92, w * 0.28, h * 0.95, 0, h * 0.99);
  ctx.closePath();
  ctx.fill();

  // Golden beveled sandstone border
  ctx.strokeStyle = 'rgba(252, 224, 155, 0.5)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.87);
  ctx.bezierCurveTo(w * 0.28, h * 0.79, w * 0.62, h * 0.77, w, h * 0.84);
  ctx.stroke();

  // Perspective stepping stones with soft 3D edge bevel
  for (let i = 0; i < 12; i++) {
    const px = 75 + i * 105;
    const py = h * 0.895 - Math.sin((i / 11) * Math.PI) * 34;
    ctx.fillStyle = 'rgba(90, 68, 42, 0.16)';
    ctx.beginPath();
    ctx.ellipse(px + 2, py + 3, 25, 6.5, -0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 248, 232, 0.34)';
    ctx.beginPath();
    ctx.ellipse(px, py, 24, 6, -0.04, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGardenHedgesAndFlowers(
  ctx: CanvasRenderingContext2D,
  colors: string[] = ['#fce09b', '#f8f4ea', '#f4b6c2']
) {
  const hedges = [
    { x: 48, y: 636, r: 44 },
    { x: 112, y: 644, r: 50 },
    { x: 184, y: 648, r: 38 },
    { x: 658, y: 626, r: 42 },
    { x: 718, y: 634, r: 36 },
    { x: 1150, y: 628, r: 46 },
    { x: 1218, y: 634, r: 54 },
  ];
  hedges.forEach((hg) => {
    const hgGrad = ctx.createRadialGradient(hg.x - 10, hg.y - 14, 4, hg.x, hg.y, hg.r);
    hgGrad.addColorStop(0, '#3ca97d');
    hgGrad.addColorStop(0.55, '#155c42');
    hgGrad.addColorStop(1, '#08291d');
    ctx.fillStyle = hgGrad;
    ctx.beginPath();
    ctx.arc(hg.x, hg.y, hg.r, Math.PI, 0, false);
    ctx.lineTo(hg.x + hg.r, hg.y + 18);
    ctx.lineTo(hg.x - hg.r, hg.y + 18);
    ctx.closePath();
    ctx.fill();
  });

  const spots = [
    [52, 632], [88, 642], [132, 636], [182, 644],
    [634, 618], [678, 626], [724, 620],
    [1138, 624], [1176, 616], [1216, 632], [1248, 620],
  ];
  spots.forEach(([fx, fy], i) => {
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(fx, fy, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dfb15b';
    ctx.beginPath();
    ctx.arc(fx, fy, 1.9, 0, Math.PI * 2);
    ctx.fill();
  });
}

// ---------------------------------------------------------------------------
// Scene-specific custom backdrops (pre-rendered ONCE into offscreen canvas!)
// ---------------------------------------------------------------------------
export function buildStaticSceneBackdrop(
  sceneIdx: number, // -1 for intro/outro sanctuary garden, 0..8 for chapters
  w: number,
  h: number
): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d')!;

  if (sceneIdx === 2) {
    // CHAPTER 3: HOLY MAKKAH — Masjid al-Haram, Colonnade, Twin Minarets & Holy Kaaba
    drawStaticSky(ctx, w, h, '#061124', '#0f2744', '#2d5366', w * 0.76, h * 0.42, 'rgba(252, 224, 155, 0.38)', true);

    // Distant Makkah granite hills
    ctx.fillStyle = '#0d202e';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.56);
    ctx.quadraticCurveTo(w * 0.25, h * 0.44, w * 0.5, h * 0.53);
    ctx.quadraticCurveTo(w * 0.78, h * 0.58, w, h * 0.45);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Haram colonnade arches with warm illuminated interiors
    const colGrad = ctx.createLinearGradient(0, h * 0.44, 0, h * 0.63);
    colGrad.addColorStop(0, '#eee5d5');
    colGrad.addColorStop(1, '#c7b89c');
    ctx.fillStyle = colGrad;
    ctx.fillRect(620, h * 0.45, 660, 134);
    for (let ax = 632; ax < 1265; ax += 42) {
      const archInt = ctx.createLinearGradient(ax, h * 0.49, ax, h * 0.62);
      archInt.addColorStop(0, '#f7d893');
      archInt.addColorStop(0.6, '#7a6952');
      archInt.addColorStop(1, '#3d3326');
      ctx.fillStyle = archInt;
      ctx.beginPath();
      ctx.arc(ax + 14, h * 0.52, 14, Math.PI, 0);
      ctx.lineTo(ax + 28, h * 0.62);
      ctx.lineTo(ax, h * 0.62);
      ctx.closePath();
      ctx.fill();
    }
    // Roof parapet trim
    ctx.fillStyle = '#f5eedf';
    ctx.fillRect(620, h * 0.44, 660, 9);
    ctx.fillStyle = '#dfb15b';
    ctx.fillRect(620, h * 0.455, 660, 2);

    // Three stately minarets for deeper perspective
    drawMinaret(ctx, 704, h * 0.56, 238, 18, '#ede3d1', true);
    drawMinaret(ctx, 1188, h * 0.56, 260, 21, '#ede3d1', true);
    drawMinaret(ctx, 1252, h * 0.56, 175, 13, '#cfc3ae', false);

    // Gleaming reflective white marble Mataf courtyard
    const marble = ctx.createLinearGradient(0, h * 0.62, 0, h);
    marble.addColorStop(0, '#f6f2ea');
    marble.addColorStop(0.55, '#e2dacb');
    marble.addColorStop(1, '#b6ab96');
    ctx.fillStyle = marble;
    ctx.fillRect(0, h * 0.62, w, h * 0.38);

    // Concentric golden marble Tawaf rings
    ctx.strokeStyle = 'rgba(218, 170, 82, 0.36)';
    ctx.lineWidth = 2;
    [94, 134, 178, 224].forEach((rx) => {
      ctx.beginPath();
      ctx.ellipse(980, h * 0.665, rx, rx * 0.155, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Semi-circular Hijr Ismail low marble wall on left of Kaaba
    ctx.strokeStyle = '#efe8db';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(904, h * 0.642, 26, 9, 0, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();

    // Soft marble shadow directly under Kaaba
    const kx = 980;
    const ky = h * 0.565;
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(kx, ky + 56, 76, 13, 0, 0, Math.PI * 2);
    ctx.fill();

    // Warm golden aura around Holy Kaaba
    const kGlow = ctx.createRadialGradient(kx, ky + 8, 12, kx, ky + 8, 148);
    kGlow.addColorStop(0, 'rgba(252, 224, 155, 0.4)');
    kGlow.addColorStop(1, 'rgba(252, 224, 155, 0)');
    ctx.fillStyle = kGlow;
    ctx.fillRect(kx - 148, ky - 140, 296, 280);

    // Left shaded Kiswah face
    ctx.fillStyle = '#141418';
    ctx.beginPath();
    ctx.moveTo(kx - 58, ky - 42);
    ctx.lineTo(kx - 4, ky - 58);
    ctx.lineTo(kx - 4, ky + 48);
    ctx.lineTo(kx - 58, ky + 56);
    ctx.closePath();
    ctx.fill();
    // Right lit Kiswah face
    ctx.fillStyle = '#25252b';
    ctx.beginPath();
    ctx.moveTo(kx - 4, ky - 58);
    ctx.lineTo(kx + 56, ky - 42);
    ctx.lineTo(kx + 56, ky + 56);
    ctx.lineTo(kx - 4, ky + 48);
    ctx.closePath();
    ctx.fill();
    // Top roof trim
    ctx.strokeStyle = '#3a3a42';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(kx - 58, ky - 42);
    ctx.lineTo(kx - 4, ky - 58);
    ctx.lineTo(kx + 56, ky - 42);
    ctx.stroke();

    // Golden embroidered Hizam Kiswah belt
    ctx.fillStyle = '#e5bd67';
    ctx.beginPath();
    ctx.moveTo(kx - 58, ky - 22);
    ctx.lineTo(kx - 4, ky - 36);
    ctx.lineTo(kx + 56, ky - 22);
    ctx.lineTo(kx + 56, ky - 9);
    ctx.lineTo(kx - 4, ky - 23);
    ctx.lineTo(kx - 58, ky - 9);
    ctx.closePath();
    ctx.fill();
    // Fine embroidered medallions
    ctx.fillStyle = '#fff0c4';
    for (let m = -44; m <= 42; m += 18) {
      const my = ky - 16 - (1 - Math.abs(m) / 60) * 10;
      ctx.beginPath();
      ctx.arc(kx + m, my, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Golden Kaaba door + Maqam Ibrahim tiny golden dome
    ctx.fillStyle = '#ecc570';
    ctx.fillRect(kx + 18, ky - 2, 16, 31);
    ctx.strokeStyle = '#996f21';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(kx + 18, ky - 2, 16, 31);

    // Maqam Ibrahim glass/gold kiosk
    ctx.fillStyle = '#e5bd67';
    ctx.beginPath();
    ctx.arc(kx + 88, ky + 40, 8, Math.PI, 0);
    ctx.lineTo(kx + 96, ky + 56);
    ctx.lineTo(kx + 80, ky + 56);
    ctx.closePath();
    ctx.fill();

    // Left emerald haze harmonizes caption contrast
    const leftFade = ctx.createLinearGradient(0, 0, w * 0.62, 0);
    leftFade.addColorStop(0, 'rgba(4, 24, 17, 0.94)');
    leftFade.addColorStop(0.75, 'rgba(6, 32, 23, 0.62)');
    leftFade.addColorStop(1, 'rgba(6, 32, 23, 0)');
    ctx.fillStyle = leftFade;
    ctx.fillRect(0, 0, w * 0.65, h);
    return off;
  }

  if (sceneIdx === 4) {
    // CHAPTER 5: KIDS CORNER — Bright Joyful Family Blossom Garden, Gazebo & Picnic Blanket!
    drawStaticSky(ctx, w, h, '#0b3840', '#16615d', '#3a9b7b', w * 0.72, h * 0.48, 'rgba(252, 236, 178, 0.46)', true);

    ctx.fillStyle = '#186246';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.59);
    ctx.quadraticCurveTo(w * 0.3, h * 0.48, w * 0.58, h * 0.58);
    ctx.quadraticCurveTo(w * 0.85, h * 0.49, w, h * 0.56);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Charming garden gazebo pavilion with string pennants
    ctx.fillStyle = '#145c42';
    ctx.beginPath();
    ctx.moveTo(855, 394);
    ctx.quadraticCurveTo(985, 304, 1115, 394);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fce09b';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#80573a';
    ctx.fillRect(884, 392, 9, 108);
    ctx.fillRect(1077, 392, 9, 108);
    // Festive colorful bunting flags
    const buntingCols = ['#fce09b', '#f4b6c2', '#34d399', '#9ed8bb', '#f8f4ea'];
    for (let i = 0; i < 8; i++) {
      const bx = 894 + i * 23;
      ctx.fillStyle = buntingCols[i % buntingCols.length];
      ctx.beginPath();
      ctx.moveTo(bx, 396);
      ctx.lineTo(bx + 18, 396);
      ctx.lineTo(bx + 9, 412);
      ctx.closePath();
      ctx.fill();
    }

    const meadow = ctx.createLinearGradient(0, h * 0.65, 0, h);
    meadow.addColorStop(0, '#2e9166');
    meadow.addColorStop(0.6, '#1b6446');
    meadow.addColorStop(1, '#0e3d2a');
    ctx.fillStyle = meadow;
    ctx.fillRect(0, h * 0.65, w, h * 0.35);

    drawCypressStatic(ctx, 710, h * 0.66, 168, 24, '#145c42', '#34a374');
    drawCypressStatic(ctx, 1205, h * 0.67, 198, 28, '#145c42', '#34a374');
    drawWalkway(ctx, w, h, '#e3d1ae', '#f3e7cf', '#c4ad84');

    // Patterned family picnic blanket laid on the lush lawn
    ctx.save();
    ctx.translate(1058, h * 0.855);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 8, 120, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c95c68';
    ctx.beginPath();
    ctx.moveTo(-114, 4);
    ctx.lineTo(114, 4);
    ctx.lineTo(86, -24);
    ctx.lineTo(-86, -24);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fce09b';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    // Subtle diamond weave motif
    ctx.strokeStyle = 'rgba(255,244,214,0.4)';
    ctx.lineWidth = 1.4;
    for (let dx = -70; dx <= 70; dx += 35) {
      ctx.beginPath();
      ctx.moveTo(dx, -22);
      ctx.lineTo(dx + 16, 2);
      ctx.moveTo(dx, -22);
      ctx.lineTo(dx - 16, 2);
      ctx.stroke();
    }
    // Cute ceramic teapot on blanket corner
    ctx.fillStyle = '#fce09b';
    ctx.beginPath();
    ctx.arc(62, -14, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(58, -26, 8, 5);
    ctx.restore();

    drawPottedPlant(ctx, 875, h * 0.72, 0.9, '#ffadc6');
    drawGardenHedgesAndFlowers(ctx, ['#fce09b', '#ffadc6', '#98f5d2', '#ffffff']);
    return off;
  }

  if (sceneIdx === 5) {
    // CHAPTER 6: HALAL MARKETPLACE — Warm Golden Lantern Souq Courtyard!
    drawStaticSky(ctx, w, h, '#141722', '#263434', '#5c4b34', w * 0.72, h * 0.48, 'rgba(252, 206, 120, 0.4)', true);

    // Warm sandstone souq arch wall with lit merchant interiors
    const wallGrad = ctx.createLinearGradient(0, h * 0.36, 0, h * 0.66);
    wallGrad.addColorStop(0, '#78573d');
    wallGrad.addColorStop(1, '#4a3423');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(620, h * 0.38, 660, 224);
    // Decorative crenellated roof edge
    for (let cx = 626; cx < 1270; cx += 24) {
      ctx.fillStyle = '#8b6547';
      ctx.fillRect(cx, h * 0.365, 14, 14);
    }
    for (let ax = 656; ax < 1260; ax += 118) {
      const aGrad = ctx.createLinearGradient(ax, h * 0.44, ax, h * 0.66);
      aGrad.addColorStop(0, '#c28d48');
      aGrad.addColorStop(0.35, '#593b25');
      aGrad.addColorStop(1, '#22160d');
      ctx.fillStyle = aGrad;
      ctx.beginPath();
      ctx.arc(ax + 38, h * 0.48, 38, Math.PI, 0);
      ctx.lineTo(ax + 76, h * 0.66);
      ctx.lineTo(ax, h * 0.66);
      ctx.closePath();
      ctx.fill();
    }

    // Hanging woven rugs/tapestries on sandstone piers
    const rugColors = ['#145c42', '#9b424c', '#1c4b66'];
    [628, 746, 864, 982, 1100].forEach((rx, i) => {
      ctx.fillStyle = rugColors[i % rugColors.length];
      ctx.fillRect(rx, h * 0.47, 22, 62);
      ctx.strokeStyle = '#dfb15b';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx + 3, h * 0.48, 16, 54);
    });

    // Overhead wire for swaying fairy lights (drawn animated in overlays)
    ctx.strokeStyle = 'rgba(252, 224, 155, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(640, 214);
    ctx.quadraticCurveTo(960, 286, 1270, 206);
    ctx.stroke();

    // Warm cobblestone bazaar floor
    const ground = ctx.createLinearGradient(0, h * 0.64, 0, h);
    ground.addColorStop(0, '#9a7852');
    ground.addColorStop(1, '#443220');
    ctx.fillStyle = ground;
    ctx.fillRect(0, h * 0.64, w, h * 0.36);

    drawWalkway(ctx, w, h, '#c9aa7c', '#e5cfab', '#a8875b');
    drawPottedPlant(ctx, 738, h * 0.72, 0.92, '#fce09b');

    const leftFade = ctx.createLinearGradient(0, 0, w * 0.62, 0);
    leftFade.addColorStop(0, 'rgba(4, 22, 16, 0.92)');
    leftFade.addColorStop(0.75, 'rgba(6, 28, 20, 0.6)');
    leftFade.addColorStop(1, 'rgba(6, 28, 20, 0)');
    ctx.fillStyle = leftFade;
    ctx.fillRect(0, 0, w * 0.64, h);
    return off;
  }

  if (sceneIdx === 1) {
    // CHAPTER 2: ALIYAH MEMORIZE — Serene Moonlit Quran Recitation Terrace & Bookshelves
    drawStaticSky(ctx, w, h, '#071a22', '#0f3632', '#2b5e4a', w * 0.72, h * 0.5, 'rgba(252, 224, 155, 0.36)', true);
    ctx.fillStyle = '#123e30';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.56);
    ctx.quadraticCurveTo(w * 0.5, h * 0.45, w, h * 0.56);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Warm arched Quran recitation pavilion silhouette with wooden library shelves inside
    ctx.save();
    const px = 980;
    const py = h * 0.67;
    const archGlow = ctx.createRadialGradient(px, py - 95, 16, px, py - 95, 155);
    archGlow.addColorStop(0, 'rgba(252, 224, 155, 0.32)');
    archGlow.addColorStop(1, 'rgba(252, 224, 155, 0)');
    ctx.fillStyle = archGlow;
    ctx.beginPath();
    ctx.arc(px, py - 95, 155, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#144234';
    ctx.strokeStyle = 'rgba(223, 177, 91, 0.6)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(px - 122, py);
    ctx.lineTo(px - 122, py - 118);
    ctx.quadraticCurveTo(px, py - 196, px + 122, py - 118);
    ctx.lineTo(px + 122, py);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner glowing pointed arch opening
    const innGrad = ctx.createLinearGradient(px, py - 150, px, py);
    innGrad.addColorStop(0, '#1e4a38');
    innGrad.addColorStop(1, '#0b261d');
    ctx.fillStyle = innGrad;
    ctx.beginPath();
    ctx.moveTo(px - 80, py);
    ctx.lineTo(px - 80, py - 98);
    ctx.quadraticCurveTo(px, py - 160, px + 80, py - 98);
    ctx.lineTo(px + 80, py);
    ctx.closePath();
    ctx.fill();

    // Warm miniature Quran bookshelf rows inside pavilion
    for (let row = 0; row < 3; row++) {
      const sy = py - 88 + row * 28;
      ctx.fillStyle = '#5e3d24';
      ctx.fillRect(px - 58, sy + 14, 116, 4);
      for (let b = 0; b < 9; b++) {
        ctx.fillStyle = b % 3 === 0 ? '#dfb15b' : b % 3 === 1 ? '#2c8a66' : '#8d4d53';
        ctx.fillRect(px - 54 + b * 12, sy, 8, 14);
      }
    }
    ctx.restore();

    drawMinaret(ctx, 1152, h * 0.62, 210, 18, '#1b5743', true);
    drawDatePalmStatic(ctx, 730, h * 0.68, 190, 22);
    drawCypressStatic(ctx, 1218, h * 0.69, 200, 30, '#0e4532', '#267f5c');

    const lawn = ctx.createLinearGradient(0, h * 0.66, 0, h);
    lawn.addColorStop(0, '#1c6548');
    lawn.addColorStop(1, '#08261b');
    ctx.fillStyle = lawn;
    ctx.fillRect(0, h * 0.66, w, h * 0.34);

    // Emerald prayer terrace carpet laid out on the lawn for seated reciters
    ctx.save();
    ctx.translate(1030, h * 0.85);
    ctx.fillStyle = '#114d37';
    ctx.beginPath();
    ctx.moveTo(-155, 8);
    ctx.lineTo(155, 8);
    ctx.lineTo(120, -28);
    ctx.lineTo(-120, -28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#dfb15b';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.restore();

    drawWalkway(ctx, w, h, '#cbb896', '#e8dbc1', '#b6a17e');
    drawPottedPlant(ctx, 845, h * 0.72, 0.86, '#fce09b');
    drawGardenHedgesAndFlowers(ctx, ['#fce09b', '#f8f4ea', '#9ed8bb']);
    return off;
  }

  if (sceneIdx === 8) {
    // QURAN RECITATION: Candlelit Courtyard Mihrab Pavilion & Illuminated Carpet
    drawStaticSky(ctx, w, h, '#06141b', '#0d2e2b', '#225947', w * 0.76, h * 0.44, 'rgba(252, 224, 155, 0.42)', true);

    // Distant serene rolling garden hills & cypress silhouette
    ctx.fillStyle = '#0e3429';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.58);
    ctx.quadraticCurveTo(w * 0.45, h * 0.47, w, h * 0.57);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Grand gold-trimmed mihrab archway framing warm lantern sanctuary
    const ax = 988;
    const ay = h * 0.68;
    ctx.save();
    const sanctGlow = ctx.createRadialGradient(ax, ay - 110, 20, ax, ay - 110, 210);
    sanctGlow.addColorStop(0, 'rgba(252, 224, 155, 0.36)');
    sanctGlow.addColorStop(0.55, 'rgba(52, 211, 153, 0.14)');
    sanctGlow.addColorStop(1, 'rgba(252, 224, 155, 0)');
    ctx.fillStyle = sanctGlow;
    ctx.beginPath();
    ctx.arc(ax, ay - 110, 210, 0, Math.PI * 2);
    ctx.fill();

    // Outer emerald marble arch frame
    ctx.fillStyle = '#123e31';
    ctx.strokeStyle = 'rgba(223, 177, 91, 0.78)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ax - 150, ay);
    ctx.lineTo(ax - 150, ay - 135);
    ctx.quadraticCurveTo(ax, ay - 240, ax + 150, ay - 135);
    ctx.lineTo(ax + 150, ay);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner luminous pointed arch opening
    const innerArch = ctx.createLinearGradient(ax, ay - 190, ax, ay);
    innerArch.addColorStop(0, '#2a5942');
    innerArch.addColorStop(0.55, '#174333');
    innerArch.addColorStop(1, '#092219');
    ctx.fillStyle = innerArch;
    ctx.beginPath();
    ctx.moveTo(ax - 106, ay);
    ctx.lineTo(ax - 106, ay - 112);
    ctx.quadraticCurveTo(ax, ay - 196, ax + 106, ay - 112);
    ctx.lineTo(ax + 106, ay);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(252, 224, 155, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Subtle geometric lattice window glow inside the mihrab
    ctx.strokeStyle = 'rgba(252, 224, 155, 0.28)';
    ctx.lineWidth = 1.2;
    for (let gy = ay - 140; gy < ay - 18; gy += 24) {
      ctx.beginPath();
      ctx.moveTo(ax - 76, gy);
      ctx.lineTo(ax + 76, gy);
      ctx.stroke();
    }
    for (let gx = ax - 60; gx <= ax + 60; gx += 30) {
      ctx.beginPath();
      ctx.moveTo(gx, ay - 148);
      ctx.lineTo(gx, ay - 18);
      ctx.stroke();
    }

    // Twin carved gilded columns flanking the arch
    [-128, 128].forEach((offset) => {
      ctx.fillStyle = '#d9b56c';
      ctx.fillRect(ax + offset - 7, ay - 135, 14, 135);
      ctx.fillStyle = '#fce8b0';
      ctx.fillRect(ax + offset - 10, ay - 142, 20, 9);
      ctx.fillRect(ax + offset - 11, ay - 10, 22, 10);
    });
    ctx.restore();

    drawMinaret(ctx, 792, h * 0.63, 215, 17, '#164d3b', true);
    drawDatePalmStatic(ctx, 1218, h * 0.7, 210, -24);
    drawCypressStatic(ctx, 718, h * 0.68, 185, 28, '#0c3b2a', '#237555');

    // Deep emerald courtyard lawn + marble walkway
    const lawn = ctx.createLinearGradient(0, h * 0.66, 0, h);
    lawn.addColorStop(0, '#165840');
    lawn.addColorStop(1, '#061f16');
    ctx.fillStyle = lawn;
    ctx.fillRect(0, h * 0.66, w, h * 0.34);

    // Ornate emerald & gold recitation carpet laid symmetrically in the courtyard
    ctx.save();
    ctx.translate(1010, h * 0.86);
    ctx.fillStyle = '#0f4734';
    ctx.beginPath();
    ctx.moveTo(-195, 16);
    ctx.lineTo(195, 16);
    ctx.lineTo(148, -42);
    ctx.lineTo(-148, -42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#dfb15b';
    ctx.lineWidth = 2.8;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(252, 224, 155, 0.5)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-172, 8);
    ctx.lineTo(172, 8);
    ctx.lineTo(132, -34);
    ctx.lineTo(-132, -34);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    drawWalkway(ctx, w, h, '#cbb792', '#e8dbb9', '#b29d76');
    drawPottedPlant(ctx, 816, h * 0.73, 0.9, '#fce09b');
    drawPottedPlant(ctx, 1185, h * 0.74, 0.92, '#85e3b3');
    drawGardenHedgesAndFlowers(ctx, ['#fce09b', '#f8f4ea', '#85e3b3']);
    return off;
  }

  if (sceneIdx === 0) {
    // CHAPTER 1: FAJR DAWN GARDEN with glowing sunrise Mosque Domes & Minarets
    drawStaticSky(ctx, w, h, '#0c2330', '#1c4d4a', '#558a6b', w * 0.75, h * 0.52, 'rgba(255, 214, 148, 0.48)', true);

    // Soft glowing mosque silhouette
    ctx.fillStyle = '#144234';
    ctx.beginPath();
    ctx.arc(960, h * 0.58, 76, Math.PI, 0);
    ctx.fill();
    // Lit arched mosque windows
    ctx.fillStyle = 'rgba(252, 224, 155, 0.58)';
    for (let wx = 918; wx <= 1002; wx += 28) {
      ctx.beginPath();
      ctx.arc(wx, h * 0.57, 6, Math.PI, 0);
      ctx.lineTo(wx + 6, h * 0.595);
      ctx.lineTo(wx - 6, h * 0.595);
      ctx.closePath();
      ctx.fill();
    }
    drawMinaret(ctx, 868, h * 0.6, 180, 14, '#185442', true);
    drawMinaret(ctx, 1052, h * 0.6, 180, 14, '#185442', true);
    drawDatePalmStatic(ctx, 118, h * 0.72, 205, 22);
    drawCypressStatic(ctx, 64, h * 0.73, 180, 26, '#0f4733', '#237857');
    drawCypressStatic(ctx, 735, h * 0.66, 185, 28, '#11513a', '#298762');
    drawDatePalmStatic(ctx, 1235, h * 0.72, 225, -30);

    const lawn = ctx.createLinearGradient(0, h * 0.66, 0, h);
    lawn.addColorStop(0, '#1e6e4f');
    lawn.addColorStop(1, '#09291d');
    ctx.fillStyle = lawn;
    ctx.fillRect(0, h * 0.66, w, h * 0.34);

    drawWalkway(ctx, w, h, '#d8c5a0', '#efe2c7', '#bca57f');
    drawWoodenBench(ctx, 1142, h * 0.78, 0.85);
    drawPottedPlant(ctx, 855, h * 0.74, 0.9, '#f8f4ea');
    drawGardenHedgesAndFlowers(ctx);
    return off;
  }

  // Default lush Sanctuary Garden (Intro, Outro, NoorTalk Feed, Unity & Chat, 1-Month Free Pass)
  const isCelebration = sceneIdx === 7 || sceneIdx === -1;
  drawStaticSky(
    ctx,
    w,
    h,
    sceneIdx === 3 ? '#081d26' : '#041712',
    sceneIdx === 6 ? '#0d3b38' : '#0a3326',
    isCelebration ? '#26694a' : '#1b5740',
    w * 0.72,
    h * 0.48,
    isCelebration ? 'rgba(252, 224, 155, 0.4)' : 'rgba(133, 227, 179, 0.28)',
    true
  );

  // Rolling distant hills
  ctx.fillStyle = '#0f3d2d';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.58);
  ctx.quadraticCurveTo(w * 0.22, h * 0.46, w * 0.48, h * 0.55);
  ctx.quadraticCurveTo(w * 0.78, h * 0.62, w, h * 0.49);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Subtle global city/minaret horizon silhouette for Unity & Chat (Chapter 7)
  if (sceneIdx === 6) {
    ctx.fillStyle = '#0b2c25';
    for (let sx = 640; sx < 1260; sx += 38) {
      const sh = 24 + ((sx * 17) % 44);
      ctx.fillRect(sx, h * 0.56 - sh, 28, sh + 40);
      if ((sx / 38) % 3 === 0) {
        ctx.beginPath();
        ctx.arc(sx + 14, h * 0.56 - sh, 12, Math.PI, 0);
        ctx.fill();
      }
      // Warm tiny window dots
      ctx.fillStyle = 'rgba(252, 224, 155, 0.5)';
      ctx.fillRect(sx + 6, h * 0.56 - sh + 10, 4, 4);
      ctx.fillRect(sx + 16, h * 0.56 - sh + 18, 4, 4);
      ctx.fillStyle = '#0b2c25';
    }
  }

  ctx.fillStyle = '#144c37';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.64);
  ctx.quadraticCurveTo(w * 0.34, h * 0.54, w * 0.62, h * 0.63);
  ctx.quadraticCurveTo(w * 0.86, h * 0.52, w, h * 0.6);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  drawDatePalmStatic(ctx, 118, h * 0.72, 210, 24);
  drawCypressStatic(ctx, 64, h * 0.73, 185, 28, '#0f4733', '#237857');
  drawCypressStatic(ctx, 650, h * 0.64, 155, 24, '#0e4230', '#1f6c4e');
  drawCypressStatic(ctx, 735, h * 0.65, 195, 30, '#11513a', '#298762');
  drawCypressStatic(ctx, 1190, h * 0.69, 220, 34, '#0e4532', '#267f5c');
  drawDatePalmStatic(ctx, 1235, h * 0.72, 235, -34);

  const lawn = ctx.createLinearGradient(0, h * 0.66, 0, h);
  lawn.addColorStop(0, '#1c6548');
  lawn.addColorStop(0.55, '#114834');
  lawn.addColorStop(1, '#08261b');
  ctx.fillStyle = lawn;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.68);
  ctx.quadraticCurveTo(w * 0.5, h * 0.62, w, h * 0.68);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  drawWalkway(ctx, w, h, '#cbb896', '#e8dbc1', '#b6a17e');

  // Carved wooden garden bench for NoorTalk Feed friends (Chapter 4)
  if (sceneIdx === 3) {
    drawWoodenBench(ctx, 1082, h * 0.855, 1.08);
    drawPottedPlant(ctx, 945, h * 0.82, 0.88, '#f4b6c2');
  } else if (sceneIdx === 7) {
    drawPottedPlant(ctx, 845, h * 0.74, 0.9, '#fce09b');
    drawPottedPlant(ctx, 1185, h * 0.76, 0.92, '#ffadc6');
  }
  drawGardenHedgesAndFlowers(ctx);
  return off;
}

// Fast animated everyday-life overlays (~2-4ms per frame, ZERO shadowBlur!)
function drawFlyingBird(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  flap: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  const wy = Math.sin(flap) * 6;
  ctx.beginPath();
  ctx.moveTo(-10, wy);
  ctx.quadraticCurveTo(-4, -5 - wy * 0.3, 0, 0);
  ctx.quadraticCurveTo(4, -5 - wy * 0.3, 10, wy);
  ctx.stroke();
  ctx.restore();
}

function drawTawafRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  count: number,
  t: number,
  speed: number,
  frontHalf: boolean
) {
  for (let i = 0; i < count; i++) {
    // Counter-clockwise Tawaf direction around the Holy Kaaba!
    const angle = (i / count) * Math.PI * 2 - t * speed;
    const isFront = Math.sin(angle) >= 0;
    if (isFront !== frontHalf) continue;
    const px = cx + Math.cos(angle) * rx;
    const py = cy + Math.sin(angle) * ry;
    const bob = Math.abs(Math.sin(t * 7 + i * 1.4)) * 1.8;
    const sc = frontHalf ? 1.02 + Math.sin(angle) * 0.16 : 0.76 + Math.sin(angle) * 0.08;

    ctx.save();
    ctx.translate(px, py);
    ctx.scale(sc, sc);
    // Soft marble shadow
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 1, 5, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    // White Ihram / modest robe
    ctx.fillStyle = i % 5 === 0 ? '#184434' : frontHalf ? '#fbfaf6' : '#dcd8ce';
    ctx.beginPath();
    ctx.moveTo(-4, -14 - bob);
    ctx.lineTo(4, -14 - bob);
    ctx.lineTo(5.5, 0);
    ctx.lineTo(-5.5, 0);
    ctx.closePath();
    ctx.fill();
    // Head
    ctx.fillStyle = i % 3 === 0 ? '#c9936d' : '#a9704c';
    ctx.beginPath();
    ctx.arc(0, -17 - bob, 3.2, 0, Math.PI * 2);
    ctx.fill();
    if (i % 5 === 0) {
      ctx.fillStyle = '#f3e7cf';
      ctx.beginPath();
      ctx.arc(0, -18 - bob, 3.4, Math.PI, 0);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawAnimatedSceneOverlays(
  ctx: CanvasRenderingContext2D,
  sceneIdx: number,
  w: number,
  h: number,
  t: number,
  alpha = 1
) {
  ctx.save();
  ctx.globalAlpha = alpha;

  // SCENE 0 (Fajr Dawn Garden): Warm rising sun rays + gliding morning birds
  if (sceneIdx === 0) {
    ctx.save();
    ctx.globalAlpha = alpha * 0.14;
    for (let i = 0; i < 4; i++) {
      const ang = -0.55 + i * 0.28 + Math.sin(t * 0.3 + i) * 0.04;
      ctx.fillStyle = '#fce09b';
      ctx.beginPath();
      ctx.moveTo(960, h * 0.52);
      ctx.lineTo(960 + Math.cos(ang - 0.06) * 520, h * 0.52 + Math.sin(ang - 0.06) * 520);
      ctx.lineTo(960 + Math.cos(ang + 0.06) * 520, h * 0.52 + Math.sin(ang + 0.06) * 520);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    for (let b = 0; b < 5; b++) {
      const bx = 680 + ((t * (26 + b * 6) + b * 135) % 620);
      const by = 148 + b * 22 + Math.sin(t * 2 + b) * 9;
      drawFlyingBird(ctx, bx, by, 0.72 + (b % 3) * 0.18, t * 7 + b * 1.4, '#e9e1cf');
    }
  }

  // SCENE 1 (Aliyah Memorize): Floating luminous golden soundwave motes & glowing lantern halos
  if (sceneIdx === 1) {
    for (let m = 0; m < 8; m++) {
      const mp = (t * 0.28 + m / 8) % 1;
      const mx = 935 + Math.sin(t * 1.4 + m * 1.9) * 58 + (m % 2 === 0 ? -12 : 12);
      const my = h * 0.74 - mp * 235;
      ctx.fillStyle = `rgba(252, 224, 155, ${(1 - mp) * 0.65})`;
      ctx.beginPath();
      ctx.arc(mx, my, 2.5 + (1 - mp) * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // SCENE 2 (Holy Makkah): Light beam + Live Animated Tawaf Pilgrims + White Doves!
  if (sceneIdx === 2) {
    const kx = 980;
    const kBaseY = h * 0.665;
    // Soft shimmering golden beam above the Kaaba
    const beamAlpha = 0.08 + Math.sin(t * 1.4) * 0.025;
    ctx.fillStyle = `rgba(252, 224, 155, ${beamAlpha})`;
    ctx.beginPath();
    ctx.moveTo(kx - 42, 0);
    ctx.lineTo(kx + 42, 0);
    ctx.lineTo(kx + 88, kBaseY);
    ctx.lineTo(kx - 88, kBaseY);
    ctx.closePath();
    ctx.fill();

    // Front semicircle of Tawaf pilgrims circling smoothly around the Kaaba
    drawTawafRing(ctx, kx, kBaseY, 108, 18, 12, t, 0.36, true);
    drawTawafRing(ctx, kx, kBaseY, 152, 24, 14, t, 0.28, true);

    // Graceful white doves circling overhead near the minarets
    for (let d = 0; d < 6; d++) {
      const ang = t * 0.45 + (d / 6) * Math.PI * 2;
      const dx = kx + Math.cos(ang) * (130 + d * 14);
      const dy = 180 + Math.sin(ang) * 24 + Math.cos(t * 2 + d) * 6;
      drawFlyingBird(ctx, dx, dy, 0.8 + (d % 2) * 0.18, t * 8.5 + d * 1.1, '#ffffff');
    }
  }

  // SCENE 3 (NoorTalk Feed): Gently rising heart/message/light orbs from friends & phones
  if (sceneIdx === 3) {
    for (let o = 0; o < 7; o++) {
      const p = (t * 0.32 + o / 7) % 1;
      const ox = 980 + ((o * 41) % 180) + Math.sin(t * 2 + o) * 12;
      const oy = h * 0.72 - p * 220;
      ctx.fillStyle =
        o % 3 === 0
          ? `rgba(244, 182, 194, ${(1 - p) * 0.7})`
          : o % 3 === 1
            ? `rgba(252, 224, 155, ${(1 - p) * 0.7})`
            : `rgba(133, 227, 179, ${(1 - p) * 0.7})`;
      ctx.beginPath();
      ctx.arc(ox, oy, 4 + (1 - p) * 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // SCENE 4 (Kids Corner): Fluttering colorful butterflies + shimmering bubbles!
  if (sceneIdx === 4) {
    const bfColors = ['#fce09b', '#ffadc6', '#7ef2c8'];
    for (let b = 0; b < 3; b++) {
      const bx = 910 + b * 95 + Math.sin(t * (1.5 + b * 0.3) + b) * 48;
      const by = 430 + Math.cos(t * (1.9 + b * 0.2) + b * 2) * 36;
      const wing = Math.abs(Math.sin(t * 14 + b * 2));
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(Math.sin(t * 2 + b) * 0.25);
      ctx.fillStyle = bfColors[b % bfColors.length];
      ctx.beginPath();
      ctx.ellipse(-5 * wing, -3, 6 * wing + 1, 4.5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(5 * wing, -3, 6 * wing + 1, 4.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Gentle floating soap bubbles
    for (let s = 0; s < 5; s++) {
      const sp = (t * 0.22 + s / 5) % 1;
      const sx = 950 + ((s * 67) % 210) + Math.sin(t * 2 + s) * 14;
      const sy = h * 0.78 - sp * 280;
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - sp) * 0.55})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(sx, sy, 5 + (s % 3) * 2.5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // SCENE 5 (Halal Marketplace): Twinkling fairy lights garland + aromatic tea steam wisps!
  if (sceneIdx === 5) {
    for (let i = 0; i < 9; i++) {
      const lx = 680 + i * 68;
      const tP = i / 8;
      const ly = (1 - tP) * (1 - tP) * 214 + 2 * (1 - tP) * tP * 286 + tP * tP * 206;
      const pulse = 0.68 + 0.32 * Math.sin(t * 3.8 + i * 1.3);
      ctx.fillStyle = `rgba(252, 224, 155, ${0.22 * pulse})`;
      ctx.beginPath();
      ctx.arc(lx, ly + 4, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 241, 193, ${pulse})`;
      ctx.beginPath();
      ctx.arc(lx, ly + 4, 4.8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Gentle tea steam curling above brass samovar
    for (let s = 0; s < 4; s++) {
      const sp = (t * 0.45 + s / 4) % 1;
      const sx = 988 + Math.sin(t * 2.8 + s * 1.5) * 9;
      const sy = h * 0.76 - sp * 46;
      ctx.fillStyle = `rgba(255, 248, 232, ${(1 - sp) * 0.32})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 4 + sp * 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // SCENE 6 (Global Ummah): Rising golden sky lanterns + glowing prayer arcs to globe!
  if (sceneIdx === 6) {
    // Soft arched glowing connection rays from diverse friends to floating globe
    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -t * 26;
    ctx.lineWidth = 1.6;
    const globeX = 1018;
    const globeY = h - 56 - 242;
    [
      [780, h - 180],
      [920, h - 170],
      [1130, h - 175],
      [1215, h - 165],
    ].forEach(([fx, fy], idx) => {
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(252, 224, 155, 0.42)' : 'rgba(133, 227, 179, 0.4)';
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.quadraticCurveTo((fx + globeX) / 2, globeY - 40, globeX, globeY);
      ctx.stroke();
    });
    ctx.restore();

    // Floating warm sky lanterns rising gracefully
    for (let l = 0; l < 6; l++) {
      const lp = (t * 0.08 + l / 6) % 1;
      const lx = 680 + ((l * 113) % 560) + Math.sin(t * 0.9 + l * 2) * 18;
      const ly = h * 0.66 - lp * 410;
      ctx.fillStyle = `rgba(252, 204, 118, ${(1 - lp * 0.6) * 0.24})`;
      ctx.beginPath();
      ctx.arc(lx, ly, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 232, 165, ${1 - lp * 0.5})`;
      drawRoundRect(ctx, lx - 5, ly - 7, 10, 14, 3);
      ctx.fill();
    }
  }

  // SCENE 7 / Intro / Outro: Celebratory drifting golden confetti ribbons
  if (sceneIdx === 7 || sceneIdx === -1) {
    for (const c of CONFETTI) {
      const cx = c.x + Math.sin(t * 1.6 + c.phase) * c.sway;
      const cy = ((c.y + t * c.speedY) % (h + 24)) - 12;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * c.spin + c.phase);
      ctx.fillStyle = c.color;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }
  }

  // SCENE 8 (Quran Recitation): Peaceful expanding golden recitation waves & warm floating motes
  if (sceneIdx === 8) {
    const cx = 988;
    const cy = h * 0.54;
    for (let ring = 0; ring < 3; ring++) {
      const rp = (t * 0.34 + ring / 3) % 1;
      ctx.save();
      ctx.strokeStyle = `rgba(252, 224, 155, ${(1 - rp) * 0.42})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(cx, cy, 28 + rp * 115, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (let m = 0; m < 8; m++) {
      const mx = cx + Math.sin(t * 0.85 + m * 1.45) * 115;
      const my = cy - 45 + Math.cos(t * 1.05 + m * 1.1) * 58;
      const mr = 1.8 + (m % 3) * 0.7;
      ctx.fillStyle = m % 2 === 0 ? 'rgba(252, 224, 155, 0.72)' : 'rgba(133, 227, 179, 0.65)';
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Animated sparkling courtyard fountain on garden scenes
  if (sceneIdx === -1 || sceneIdx === 0 || sceneIdx === 1 || sceneIdx === 3 || sceneIdx === 7) {
    const fx = sceneIdx === 3 ? 912 : 972;
    const fy = h * 0.74;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.fillStyle = '#e5dac3';
    ctx.beginPath();
    ctx.ellipse(0, 0, 66, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#187c5f';
    ctx.beginPath();
    ctx.ellipse(0, -2, 54, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 2; i++) {
      const rp = (t * 0.65 + i * 0.5) % 1;
      ctx.strokeStyle = `rgba(252, 224, 155, ${(1 - rp) * 0.55})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, -2, 10 + rp * 40, 2.5 + rp * 7.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#e5dac3';
    ctx.fillRect(-6, -34, 12, 32);
    ctx.fillStyle = '#fce09b';
    ctx.beginPath();
    ctx.ellipse(0, -35, 11, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220, 255, 240, 0.8)';
    ctx.lineWidth = 2;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(0, -35);
      ctx.quadraticCurveTo(dir * 18, -66 - Math.sin(t * 5) * 3, dir * 31, -3);
      ctx.stroke();
    });
    ctx.restore();
  }

  // Gently swaying brass lanterns overhead (skip on open Makkah sky)
  if (sceneIdx !== 2) {
    const lanterns = [
      { x: 795, len: 44, phase: 0.2 },
      { x: 1085, len: 36, phase: 1.4 },
      { x: 1218, len: 58, phase: 2.5 },
    ];
    for (const ln of lanterns) {
      const swing = Math.sin(t * 1.2 + ln.phase) * 0.08;
      ctx.save();
      ctx.translate(ln.x, 0);
      ctx.rotate(swing);
      ctx.strokeStyle = 'rgba(223, 177, 91, 0.78)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, ln.len);
      ctx.stroke();
      ctx.fillStyle = 'rgba(252, 224, 155, 0.16)';
      ctx.beginPath();
      ctx.arc(0, ln.len + 18, 29, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dfb15b';
      ctx.fillRect(-8, ln.len + 6, 16, 4);
      ctx.fillStyle = '#fff1c1';
      ctx.fillRect(-7, ln.len + 10, 14, 16);
      ctx.fillStyle = '#b98b3c';
      ctx.fillRect(-8, ln.len + 26, 16, 4);
      ctx.restore();
    }
  }

  // Gentle drifting jasmine petals / golden sparkles
  for (const p of PETALS) {
    const x = (((p.x + t * p.speedX + Math.sin(t * 1.3 + p.swayPhase) * 24) % w) + w) % w;
    const y = (((p.y + t * p.speedY) % h) + h) % h;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.rot + t * p.spin);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r, p.r * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}
