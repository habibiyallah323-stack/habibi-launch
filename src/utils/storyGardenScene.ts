// 8 distinct, storybook-illustrated sanctuary worlds for Muslim Habibi 1080p Story Video.
// Uses pre-renderable static background layers + lightweight per-frame accents
// so every frame renders in ~3-5ms with ZERO freezing during 1080p recording.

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

const PETALS: Petal[] = Array.from({ length: 24 }, (_, i) => ({
  x: (i * 173 + 29) % 1280,
  y: (i * 97 + 17) % 720,
  r: 3 + (i % 4) * 1.1,
  speedX: -14 - (i % 5) * 4,
  speedY: 16 + (i % 6) * 4,
  swayPhase: i * 0.7,
  rot: i * 0.5,
  spin: (i % 2 === 0 ? 1 : -1) * 1.3,
  color: i % 3 === 0 ? '#fce09b' : i % 3 === 1 ? '#f7f1e3' : '#d6f5e3',
}));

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
  ctx.fillStyle = '#3d281c';
  ctx.fillRect(-width * 0.14, -height * 0.14, width * 0.28, height * 0.16);
  const grad = ctx.createLinearGradient(-width, -height, width, 0);
  grad.addColorStop(0, highlight);
  grad.addColorStop(0.6, shade);
  grad.addColorStop(1, '#082118');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -height * 0.1);
  ctx.bezierCurveTo(-width * 1.05, -height * 0.26, -width * 0.65, -height * 0.72, 0, -height);
  ctx.bezierCurveTo(width * 0.65, -height * 0.72, width * 1.05, -height * 0.26, 0, -height * 0.1);
  ctx.closePath();
  ctx.fill();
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
  ctx.strokeStyle = '#4e3524';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.quadraticCurveTo(x + lean * 0.35, groundY - height * 0.55, topX, topY);
  ctx.stroke();

  const frondAngles = [-2.6, -2.05, -1.45, -0.85, -0.35, 0.25];
  frondAngles.forEach((a, idx) => {
    const len = 54 + (idx % 2) * 14;
    const endX = topX + Math.cos(a) * len;
    const endY = topY + Math.sin(a) * len * 0.7 + 22;
    const cpX = topX + Math.cos(a) * (len * 0.55);
    const cpY = topY + Math.sin(a) * (len * 0.6) - 18;
    ctx.strokeStyle = idx % 2 === 0 ? '#1b6b4c' : '#2c8f68';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(cpX, cpY, endX, endY);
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
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x - w / 2, baseY - height, w, height);
  // Balcony ring
  ctx.fillRect(x - w * 0.72, baseY - height * 0.72, w * 1.44, 6);
  ctx.fillRect(x - w * 0.65, baseY - height * 0.38, w * 1.3, 5);
  // Pointed top dome + crescent finial
  ctx.beginPath();
  ctx.moveTo(x - w * 0.55, baseY - height);
  ctx.quadraticCurveTo(x, baseY - height - w * 1.8, x + w * 0.55, baseY - height);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#dfb15b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, baseY - height - w * 1.5);
  ctx.lineTo(x, baseY - height - w * 2.3);
  ctx.stroke();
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

  // Soft horizon glow
  const hg = ctx.createRadialGradient(glowX, glowY, 20, glowX, glowY, 440);
  hg.addColorStop(0, glowColor);
  hg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, w, h);

  // Static subtle stars
  for (let i = 0; i < 36; i++) {
    const sx = ((i * 197 + 43) % (w - 40)) + 20;
    const sy = ((i * 89 + 21) % Math.round(h * 0.42)) + 14;
    const sr = 0.8 + (i % 3) * 0.55;
    ctx.fillStyle = `rgba(255, 246, 214, ${0.35 + (i % 4) * 0.12})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  if (showMoon) {
    ctx.save();
    ctx.translate(1155, 112);
    ctx.fillStyle = 'rgba(252, 232, 178, 0.2)';
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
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

  ctx.strokeStyle = 'rgba(252, 224, 155, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.87);
  ctx.bezierCurveTo(w * 0.28, h * 0.79, w * 0.62, h * 0.77, w, h * 0.84);
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const px = 75 + i * 105;
    const py = h * 0.895 - Math.sin((i / 11) * Math.PI) * 34;
    ctx.fillStyle = 'rgba(255, 248, 232, 0.28)';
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
    { x: 668, y: 626, r: 40 },
    { x: 722, y: 634, r: 34 },
    { x: 1150, y: 628, r: 46 },
    { x: 1214, y: 634, r: 52 },
  ];
  hedges.forEach((hg) => {
    const hgGrad = ctx.createRadialGradient(hg.x - 10, hg.y - 14, 4, hg.x, hg.y, hg.r);
    hgGrad.addColorStop(0, '#37a176');
    hgGrad.addColorStop(0.6, '#155c42');
    hgGrad.addColorStop(1, '#092d20');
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
    [640, 618], [682, 626], [726, 620],
    [1140, 624], [1178, 616], [1218, 632], [1246, 620],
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
  sceneIdx: number, // -1 for intro/outro sanctuary garden, 0..7 for chapters
  w: number,
  h: number
): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = w;
  off.height = h;
  const ctx = off.getContext('2d')!;

  if (sceneIdx === 2) {
    // 🕋 CHAPTER 3: HOLY MAKKAH — Masjid al-Haram & The Holy Kaaba!
    drawStaticSky(ctx, w, h, '#071326', '#102944', '#264d5f', w * 0.74, h * 0.44, 'rgba(252, 224, 155, 0.34)', true);

    // Distant Makkah hills
    ctx.fillStyle = '#0d2230';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.56);
    ctx.quadraticCurveTo(w * 0.25, h * 0.44, w * 0.5, h * 0.53);
    ctx.quadraticCurveTo(w * 0.78, h * 0.6, w, h * 0.47);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Haram colonnade arches in cream marble
    ctx.fillStyle = '#ddd3be';
    ctx.fillRect(620, h * 0.46, 660, 128);
    ctx.fillStyle = '#8b7e68';
    for (let ax = 635; ax < 1265; ax += 44) {
      ctx.beginPath();
      ctx.arc(ax + 15, h * 0.52, 15, Math.PI, 0);
      ctx.lineTo(ax + 30, h * 0.62);
      ctx.lineTo(ax, h * 0.62);
      ctx.closePath();
      ctx.fill();
    }

    // Twin iconic Masjid al-Haram minarets
    drawMinaret(ctx, 718, h * 0.56, 235, 18, '#e8dfd0');
    drawMinaret(ctx, 1185, h * 0.56, 255, 20, '#e8dfd0');

    // Gleaming white marble Mataf courtyard
    const marble = ctx.createLinearGradient(0, h * 0.62, 0, h);
    marble.addColorStop(0, '#f3efe6');
    marble.addColorStop(0.55, '#e2dacb');
    marble.addColorStop(1, '#b8ae9c');
    ctx.fillStyle = marble;
    ctx.fillRect(0, h * 0.62, w, h * 0.38);

    // Subtle concentric Tawaf marble guidance rings
    ctx.strokeStyle = 'rgba(223, 177, 91, 0.32)';
    ctx.lineWidth = 2;
    [100, 155, 215].forEach((rx) => {
      ctx.beginPath();
      ctx.ellipse(980, h * 0.67, rx, rx * 0.16, 0, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Stylized respectful Holy Kaaba in the sanctuary center-right!
    const kx = 980;
    const ky = h * 0.565;
    // Soft warm glow behind Kaaba
    const kGlow = ctx.createRadialGradient(kx, ky + 10, 10, kx, ky + 10, 130);
    kGlow.addColorStop(0, 'rgba(252, 224, 155, 0.32)');
    kGlow.addColorStop(1, 'rgba(252, 224, 155, 0)');
    ctx.fillStyle = kGlow;
    ctx.fillRect(kx - 130, ky - 120, 260, 240);

    // Left shaded face
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.moveTo(kx - 58, ky - 42);
    ctx.lineTo(kx - 4, ky - 58);
    ctx.lineTo(kx - 4, ky + 48);
    ctx.lineTo(kx - 58, ky + 56);
    ctx.closePath();
    ctx.fill();

    // Right lit face
    ctx.fillStyle = '#25252a';
    ctx.beginPath();
    ctx.moveTo(kx - 4, ky - 58);
    ctx.lineTo(kx + 56, ky - 42);
    ctx.lineTo(kx + 56, ky + 56);
    ctx.lineTo(kx - 4, ky + 48);
    ctx.closePath();
    ctx.fill();

    // Golden Kiswah embroidered belt (Hizam)
    ctx.fillStyle = '#dfb15b';
    ctx.beginPath();
    ctx.moveTo(kx - 58, ky - 22);
    ctx.lineTo(kx - 4, ky - 36);
    ctx.lineTo(kx + 56, ky - 22);
    ctx.lineTo(kx + 56, ky - 10);
    ctx.lineTo(kx - 4, ky - 24);
    ctx.lineTo(kx - 58, ky - 10);
    ctx.closePath();
    ctx.fill();

    // Golden Kaaba door highlight
    ctx.fillStyle = '#e5bd67';
    ctx.fillRect(kx + 18, ky - 2, 16, 30);

    // Left emerald haze keeps left text column harmonious with app branding
    const leftFade = ctx.createLinearGradient(0, 0, w * 0.62, 0);
    leftFade.addColorStop(0, 'rgba(4, 24, 17, 0.92)');
    leftFade.addColorStop(0.75, 'rgba(6, 32, 23, 0.62)');
    leftFade.addColorStop(1, 'rgba(6, 32, 23, 0)');
    ctx.fillStyle = leftFade;
    ctx.fillRect(0, 0, w * 0.65, h);
    return off;
  }

  if (sceneIdx === 4) {
    // 🌟 CHAPTER 5: KIDS CORNER — Bright Joyful Family Blossom Garden & Play Pavilion!
    drawStaticSky(ctx, w, h, '#0b3840', '#16615d', '#3a9b7b', w * 0.72, h * 0.48, 'rgba(252, 236, 178, 0.42)', true);

    // Rolling cheerful green hills
    ctx.fillStyle = '#186246';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.59);
    ctx.quadraticCurveTo(w * 0.3, h * 0.48, w * 0.58, h * 0.58);
    ctx.quadraticCurveTo(w * 0.85, h * 0.49, w, h * 0.56);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Charming wooden garden gazebo pavilion in the background
    ctx.fillStyle = '#145c42';
    ctx.beginPath();
    ctx.moveTo(860, 392);
    ctx.quadraticCurveTo(985, 310, 1110, 392);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fce09b';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#80573a';
    ctx.fillRect(884, 390, 9, 108);
    ctx.fillRect(1077, 390, 9, 108);

    // Cheerful blooming garden meadow
    const meadow = ctx.createLinearGradient(0, h * 0.65, 0, h);
    meadow.addColorStop(0, '#2b8a61');
    meadow.addColorStop(0.6, '#1b6446');
    meadow.addColorStop(1, '#0e3d2a');
    ctx.fillStyle = meadow;
    ctx.fillRect(0, h * 0.65, w, h * 0.35);

    drawCypressStatic(ctx, 710, h * 0.66, 165, 24, '#145c42', '#34a374');
    drawCypressStatic(ctx, 1205, h * 0.67, 195, 28, '#145c42', '#34a374');
    drawWalkway(ctx, w, h, '#e3d1ae', '#f3e7cf', '#c4ad84');
    drawGardenHedgesAndFlowers(ctx, ['#fce09b', '#ffadc6', '#98f5d2', '#ffffff']);
    return off;
  }

  if (sceneIdx === 5) {
    // 🛍️ CHAPTER 6: HALAL MARKETPLACE — Warm Golden Lantern Souq Courtyard!
    drawStaticSky(ctx, w, h, '#141722', '#263434', '#5c4b34', w * 0.72, h * 0.48, 'rgba(252, 206, 120, 0.36)', true);

    // Warm sandstone souq arch wall
    ctx.fillStyle = '#5e4532';
    ctx.fillRect(620, h * 0.38, 660, 220);
    ctx.fillStyle = '#332318';
    for (let ax = 660; ax < 1260; ax += 118) {
      ctx.beginPath();
      ctx.arc(ax + 38, h * 0.48, 38, Math.PI, 0);
      ctx.lineTo(ax + 76, h * 0.66);
      ctx.lineTo(ax, h * 0.66);
      ctx.closePath();
      ctx.fill();
    }

    // String lights across souq courtyard
    ctx.strokeStyle = 'rgba(252, 224, 155, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(640, 220);
    ctx.quadraticCurveTo(960, 290, 1270, 210);
    ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const lx = 680 + i * 68;
      const tP = i / 8;
      const ly = (1 - tP) * (1 - tP) * 220 + 2 * (1 - tP) * tP * 290 + tP * tP * 210;
      ctx.fillStyle = '#fce8b2';
      ctx.beginPath();
      ctx.arc(lx, ly + 4, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm cobblestone bazaar path
    const ground = ctx.createLinearGradient(0, h * 0.64, 0, h);
    ground.addColorStop(0, '#967652');
    ground.addColorStop(1, '#4c3824');
    ctx.fillStyle = ground;
    ctx.fillRect(0, h * 0.64, w, h * 0.36);

    drawWalkway(ctx, w, h, '#c9aa7c', '#e5cfab', '#a8875b');
    const leftFade = ctx.createLinearGradient(0, 0, w * 0.62, 0);
    leftFade.addColorStop(0, 'rgba(4, 22, 16, 0.92)');
    leftFade.addColorStop(0.75, 'rgba(6, 28, 20, 0.6)');
    leftFade.addColorStop(1, 'rgba(6, 28, 20, 0)');
    ctx.fillStyle = leftFade;
    ctx.fillRect(0, 0, w * 0.64, h);
    return off;
  }

  if (sceneIdx === 1) {
    // 🎧 CHAPTER 2: ALIYAH MEMORIES — Serene Moonlit Quran Recitation Terrace
    drawStaticSky(ctx, w, h, '#071a22', '#0f3632', '#2b5e4a', w * 0.72, h * 0.5, 'rgba(252, 224, 155, 0.34)', true);
    ctx.fillStyle = '#123e30';
    ctx.beginPath();
    ctx.moveTo(0, h * 0.56);
    ctx.quadraticCurveTo(w * 0.5, h * 0.45, w, h * 0.56);
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Warm arched Quran recitation pavilion silhouette
    ctx.save();
    const px = 980;
    const py = h * 0.67;
    const archGlow = ctx.createRadialGradient(px, py - 95, 16, px, py - 95, 130);
    archGlow.addColorStop(0, 'rgba(252, 224, 155, 0.24)');
    archGlow.addColorStop(1, 'rgba(252, 224, 155, 0)');
    ctx.fillStyle = archGlow;
    ctx.beginPath();
    ctx.arc(px, py - 95, 130, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#144234';
    ctx.strokeStyle = 'rgba(223, 177, 91, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px - 115, py);
    ctx.lineTo(px - 115, py - 115);
    ctx.quadraticCurveTo(px, py - 190, px + 115, py - 115);
    ctx.lineTo(px + 115, py);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner glowing pointed arch opening
    ctx.fillStyle = '#0d2f24';
    ctx.beginPath();
    ctx.moveTo(px - 76, py);
    ctx.lineTo(px - 76, py - 96);
    ctx.quadraticCurveTo(px, py - 156, px + 76, py - 96);
    ctx.lineTo(px + 76, py);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(252, 224, 155, 0.35)';
    ctx.stroke();
    ctx.restore();

    drawMinaret(ctx, 1148, h * 0.62, 210, 18, '#1b5743');
    drawDatePalmStatic(ctx, 730, h * 0.68, 190, 22);
    drawCypressStatic(ctx, 1215, h * 0.69, 200, 30, '#0e4532', '#267f5c');
    const lawn = ctx.createLinearGradient(0, h * 0.66, 0, h);
    lawn.addColorStop(0, '#1c6548');
    lawn.addColorStop(1, '#08261b');
    ctx.fillStyle = lawn;
    ctx.fillRect(0, h * 0.66, w, h * 0.34);
    drawWalkway(ctx, w, h, '#cbb896', '#e8dbc1', '#b6a17e');
    drawGardenHedgesAndFlowers(ctx, ['#fce09b', '#f8f4ea', '#9ed8bb']);
    return off;
  }

  if (sceneIdx === 0) {
    // 🌅 CHAPTER 1: FAJR DAWN GARDEN with Distant Mosque Minarets
    drawStaticSky(ctx, w, h, '#0c2330', '#1c4d4a', '#4d8267', w * 0.74, h * 0.52, 'rgba(255, 214, 148, 0.4)', true);
    ctx.fillStyle = '#123f32';
    ctx.beginPath();
    ctx.arc(960, h * 0.58, 72, Math.PI, 0);
    ctx.fill();
    drawMinaret(ctx, 868, h * 0.6, 175, 14, '#154d3c');
    drawMinaret(ctx, 1052, h * 0.6, 175, 14, '#154d3c');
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
    isCelebration ? 'rgba(252, 224, 155, 0.34)' : 'rgba(133, 227, 179, 0.25)',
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
  drawGardenHedgesAndFlowers(ctx);
  return off;
}

// Fast animated overlays drawn each frame over the cached static backdrop (~1ms!)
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

  // Animated sparkling courtyard fountain on garden scenes (skip on Makkah/Souq/Kids gazebo)
  if (sceneIdx === -1 || sceneIdx === 0 || sceneIdx === 1 || sceneIdx === 3 || sceneIdx === 7) {
    const fx = 972;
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
    ctx.strokeStyle = 'rgba(220, 255, 240, 0.78)';
    ctx.lineWidth = 2;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(0, -35);
      ctx.quadraticCurveTo(dir * 18, -64 - Math.sin(t * 5) * 3, dir * 30, -3);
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
      ctx.strokeStyle = 'rgba(223, 177, 91, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, ln.len);
      ctx.stroke();
      // Simple cheap glow circle instead of expensive radial gradient per frame
      ctx.fillStyle = 'rgba(252, 224, 155, 0.16)';
      ctx.beginPath();
      ctx.arc(0, ln.len + 18, 28, 0, Math.PI * 2);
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
