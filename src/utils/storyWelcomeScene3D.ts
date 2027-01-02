// Spectacular 3D-projected opening welcoming scene for the Muslim Habibi / Habibi Sanctuary story video.
// Uses pre-rendered offscreen geometric mandala & glowing crescent moon sprites + pure Canvas 2D
// so offline WebCodecs exports stay blazing fast and 100% freeze-free with zero WebGL taint.

import { drawCharacter, type CharacterProp, type CharacterRole } from './storyCharacterStage';
import { drawAnimatedSceneOverlays } from './storyGardenScene';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeOutQuart(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u * u;
}

function easeOutBack(t: number, overshoot = 1.45): number {
  const x = clamp01(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c3 = overshoot + 1;
  return Math.max(0, 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2));
}

function easeOutBounce(t: number): number {
  let x = clamp01(t);
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) {
    x -= 1.5 / d1;
    return n1 * x * x + 0.75;
  }
  if (x < 2.5 / d1) {
    x -= 2.25 / d1;
    return n1 * x * x + 0.9375;
  }
  x -= 2.625 / d1;
  return n1 * x * x + 0.984375;
}

function quadBezier(p0: number, p1: number, p2: number, t: number): number {
  const u = 1 - t;
  return u * u * p0 + 2 * u * t * p1 + t * t * p2;
}

interface FlyingActorSpec {
  role: CharacterRole;
  // Flying start -> control arc -> final welcoming position
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  endX: number;
  endY: number;
  // 3D depth sorting (higher = further away, rendered behind)
  startZ: number;
  endZ: number;
  baseScale: number;
  facing: 1 | -1;
  delay: number; // seconds after start of intro
  duration: number; // flight duration in seconds
  bankDeg: number; // subtle tilt during swoop
  wave: boolean;
  nod: number;
  prop?: CharacterProp;
  holdingPhone?: boolean;
  phoneSceneIdx?: number;
  hoverAmp: number;
  phase: number;
  dimAlpha?: number;
}

// 12 friendly Muslim men, women in elegant hijabs, and children flying in from ALL directions:
// sides (left/right), top, bottom, and distant horizon — layered across 3 rich 3D depth planes.
const WELCOME_CAST: FlyingActorSpec[] = [
  // ---- FAR DEPTH LAYER (behind emblem rings & mid-cast) ----
  {
    role: 'scholar',
    startX: 320,
    startY: -220,
    ctrlX: 390,
    ctrlY: 160,
    endX: 430,
    endY: 500,
    startZ: 340,
    endZ: 240,
    baseScale: 0.62,
    facing: 1,
    delay: 0.12,
    duration: 1.55,
    bankDeg: 10,
    wave: false,
    nod: 0.8,
    prop: 'lantern',
    hoverAmp: 5,
    phase: 0.4,
    dimAlpha: 0.62,
  },
  {
    role: 'pilgrim-woman',
    startX: 980,
    startY: -220,
    ctrlX: 890,
    ctrlY: 150,
    endX: 865,
    endY: 505,
    startZ: 340,
    endZ: 235,
    baseScale: 0.62,
    facing: -1,
    delay: 0.18,
    duration: 1.55,
    bankDeg: -10,
    wave: true,
    nod: 0.75,
    hoverAmp: 5,
    phase: 1.3,
    dimAlpha: 0.62,
  },
  {
    role: 'youth-brother',
    startX: 525,
    startY: 880,
    ctrlX: 500,
    ctrlY: 600,
    endX: 515,
    endY: 515,
    startZ: 380,
    endZ: 260,
    baseScale: 0.56,
    facing: 1,
    delay: 0.34,
    duration: 1.45,
    bankDeg: 6,
    wave: true,
    nod: 0.9,
    hoverAmp: 4,
    phase: 2.1,
    dimAlpha: 0.54,
  },
  {
    role: 'friend-sister',
    startX: 760,
    startY: 880,
    ctrlX: 790,
    ctrlY: 590,
    endX: 775,
    endY: 515,
    startZ: 380,
    endZ: 255,
    baseScale: 0.56,
    facing: -1,
    delay: 0.38,
    duration: 1.45,
    bankDeg: -6,
    wave: true,
    nod: 0.9,
    hoverAmp: 4,
    phase: 2.8,
    dimAlpha: 0.54,
  },

  // ---- MID DEPTH LAYER (framing the glowing sanctuary courtyard) ----
  {
    role: 'elder',
    startX: -190,
    startY: 360,
    ctrlX: 25,
    ctrlY: 420,
    endX: 118,
    endY: 595,
    startZ: 180,
    endZ: 115,
    baseScale: 0.82,
    facing: 1,
    delay: 0.08,
    duration: 1.5,
    bankDeg: 11,
    wave: false,
    nod: 0.9,
    prop: 'tasbih',
    hoverAmp: 4.5,
    phase: 0.9,
    dimAlpha: 0.84,
  },
  {
    role: 'elder-woman',
    startX: 1470,
    startY: 350,
    ctrlX: 1260,
    ctrlY: 420,
    endX: 1165,
    endY: 595,
    startZ: 180,
    endZ: 115,
    baseScale: 0.82,
    facing: -1,
    delay: 0.14,
    duration: 1.5,
    bankDeg: -11,
    wave: true,
    nod: 0.85,
    prop: 'tasbih',
    hoverAmp: 4.5,
    phase: 1.7,
    dimAlpha: 0.84,
  },
  {
    role: 'father',
    startX: 180,
    startY: 940,
    ctrlX: 200,
    ctrlY: 540,
    endX: 332,
    endY: 605,
    startZ: 140,
    endZ: 92,
    baseScale: 0.8,
    facing: 1,
    delay: 0.28,
    duration: 1.55,
    bankDeg: 8,
    wave: true,
    nod: 0.95,
    hoverAmp: 4,
    phase: 2.3,
    dimAlpha: 0.86,
  },
  {
    role: 'mother',
    startX: 1110,
    startY: 940,
    ctrlX: 1080,
    ctrlY: 540,
    endX: 952,
    endY: 605,
    startZ: 140,
    endZ: 92,
    baseScale: 0.8,
    facing: -1,
    delay: 0.32,
    duration: 1.55,
    bankDeg: -8,
    wave: true,
    nod: 0.95,
    hoverAmp: 4,
    phase: 3.1,
    dimAlpha: 0.86,
  },

  // ---- FOREGROUND HERO LAYER (closest to camera — vivid parallax & joyful welcome) ----
  {
    role: 'guide',
    startX: -220,
    startY: 650,
    ctrlX: 80,
    ctrlY: 510,
    endX: 222,
    endY: 668,
    startZ: 40,
    endZ: -45,
    baseScale: 1.0,
    facing: 1,
    delay: 0.0,
    duration: 1.45,
    bankDeg: 9,
    wave: true,
    nod: 0.95,
    holdingPhone: true,
    phoneSceneIdx: 0,
    hoverAmp: 5.5,
    phase: 0.0,
  },
  {
    role: 'friend-brother',
    startX: 1500,
    startY: 640,
    ctrlX: 1200,
    ctrlY: 500,
    endX: 1060,
    endY: 668,
    startZ: 40,
    endZ: -45,
    baseScale: 0.98,
    facing: -1,
    delay: 0.06,
    duration: 1.48,
    bankDeg: -9,
    wave: true,
    nod: 1.0,
    hoverAmp: 5.5,
    phase: 1.1,
  },
  {
    role: 'kid-boy',
    startX: 120,
    startY: -220,
    ctrlX: 300,
    ctrlY: 280,
    endX: 398,
    endY: 676,
    startZ: -20,
    endZ: -65,
    baseScale: 0.92,
    facing: 1,
    delay: 0.22,
    duration: 1.5,
    bankDeg: 16,
    wave: true,
    nod: 1.25,
    prop: 'balloon',
    hoverAmp: 7.5,
    phase: 1.9,
  },
  {
    role: 'kid-girl',
    startX: 1160,
    startY: -220,
    ctrlX: 980,
    ctrlY: 280,
    endX: 882,
    endY: 676,
    startZ: -20,
    endZ: -65,
    baseScale: 0.92,
    facing: -1,
    delay: 0.26,
    duration: 1.5,
    bankDeg: -16,
    wave: true,
    nod: 1.25,
    hoverAmp: 7.5,
    phase: 2.6,
  },
];

interface SparkleStar {
  x: number;
  y: number;
  size: number;
  speed: number;
  phase: number;
  color: string;
}

const WELCOME_STARS: SparkleStar[] = Array.from({ length: 34 }, (_, i) => ({
  x: ((i * 197 + 41) % 1220) + 30,
  y: ((i * 113 + 23) % 410) + 18,
  size: 2.8 + (i % 4) * 1.45,
  speed: 2.4 + (i % 5) * 0.75,
  phase: i * 0.85,
  color: i % 3 === 0 ? '#fff5cf' : i % 3 === 1 ? '#fce09b' : '#b7f5d8',
}));

export interface WelcomeSceneAssets {
  mandalaCanvas: HTMLCanvasElement;
  crescentCanvas: HTMLCanvasElement;
  raysCanvas: HTMLCanvasElement;
}

export function buildWelcomeSceneAssets(): WelcomeSceneAssets {
  // 1. Pre-rendered Islamic 8-pointed Rub el Hizb geometric mandala lattice (zero per-frame stroke cost)
  const mSize = 560;
  const mandalaCanvas = document.createElement('canvas');
  mandalaCanvas.width = mSize;
  mandalaCanvas.height = mSize;
  const mctx = mandalaCanvas.getContext('2d');
  if (mctx) {
    const c = mSize / 2;
    mctx.translate(c, c);

    // Outer filigree rings
    mctx.strokeStyle = 'rgba(252, 224, 155, 0.24)';
    mctx.lineWidth = 1.6;
    [258, 240, 206, 156, 112].forEach((r, idx) => {
      mctx.beginPath();
      mctx.arc(0, 0, r, 0, Math.PI * 2);
      mctx.lineWidth = idx === 0 ? 2 : 1.1;
      mctx.stroke();
    });

    // 16-pointed outer star rosettes
    const drawStarPoly = (rOuter: number, rInner: number, pts: number, stroke: string, fill: string, lw: number) => {
      mctx.beginPath();
      for (let i = 0; i < pts * 2; i++) {
        const a = (i * Math.PI) / pts - Math.PI / 2;
        const r = i % 2 === 0 ? rOuter : rInner;
        if (i === 0) mctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else mctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      mctx.closePath();
      mctx.fillStyle = fill;
      mctx.fill();
      mctx.strokeStyle = stroke;
      mctx.lineWidth = lw;
      mctx.stroke();
    };

    drawStarPoly(236, 162, 8, 'rgba(252, 224, 155, 0.36)', 'rgba(223, 177, 91, 0.045)', 1.8);
    mctx.save();
    mctx.rotate(Math.PI / 8);
    drawStarPoly(236, 162, 8, 'rgba(133, 227, 179, 0.28)', 'rgba(52, 211, 153, 0.03)', 1.4);
    mctx.restore();

    drawStarPoly(180, 118, 12, 'rgba(252, 224, 155, 0.32)', 'rgba(252, 224, 155, 0.03)', 1.4);

    // Subtle radial lace petals
    mctx.strokeStyle = 'rgba(252, 224, 155, 0.26)';
    mctx.lineWidth = 1.2;
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8;
      mctx.beginPath();
      mctx.moveTo(Math.cos(a) * 112, Math.sin(a) * 112);
      mctx.lineTo(Math.cos(a) * 240, Math.sin(a) * 240);
      mctx.stroke();

      mctx.fillStyle = '#fce09b';
      mctx.beginPath();
      mctx.arc(Math.cos(a) * 249, Math.sin(a) * 249, 2.8, 0, Math.PI * 2);
      mctx.fill();
    }
  }

  // 2. Pre-rendered luminous golden crescent moon sprite
  const cSize = 180;
  const crescentCanvas = document.createElement('canvas');
  crescentCanvas.width = cSize;
  crescentCanvas.height = cSize;
  const cctx = crescentCanvas.getContext('2d');
  if (cctx) {
    const cx = cSize / 2;
    const cy = cSize / 2;
    const halo = cctx.createRadialGradient(cx, cy, 12, cx, cy, 86);
    halo.addColorStop(0, 'rgba(255, 244, 200, 0.52)');
    halo.addColorStop(0.45, 'rgba(223, 177, 91, 0.22)');
    halo.addColorStop(1, 'rgba(223, 177, 91, 0)');
    cctx.fillStyle = halo;
    cctx.fillRect(0, 0, cSize, cSize);

    // Draw outer luminous disk then cut out inner offset circle for crisp glowing crescent
    const moonLayer = document.createElement('canvas');
    moonLayer.width = cSize;
    moonLayer.height = cSize;
    const ml = moonLayer.getContext('2d');
    if (ml) {
      const mg = ml.createLinearGradient(cx - 42, cy - 42, cx + 42, cy + 42);
      mg.addColorStop(0, '#fff9df');
      mg.addColorStop(0.55, '#fce09b');
      mg.addColorStop(1, '#d39f40');
      ml.fillStyle = mg;
      ml.beginPath();
      ml.arc(cx, cy, 42, 0, Math.PI * 2);
      ml.fill();
      ml.globalCompositeOperation = 'destination-out';
      ml.beginPath();
      ml.arc(cx + 16, cy - 11, 34, 0, Math.PI * 2);
      ml.fill();
      cctx.drawImage(moonLayer, 0, 0);
    }

    // Companion star nestled gracefully near crescent curve
    const sx = cx + 22;
    const sy = cy - 10;
    cctx.fillStyle = '#fff9df';
    cctx.beginPath();
    cctx.moveTo(sx, sy - 11);
    cctx.lineTo(sx + 3.2, sy - 3.2);
    cctx.lineTo(sx + 11, sy);
    cctx.lineTo(sx + 3.2, sy + 3.2);
    cctx.lineTo(sx, sy + 11);
    cctx.lineTo(sx - 3.2, sy + 3.2);
    cctx.lineTo(sx - 11, sy);
    cctx.lineTo(sx - 3.2, sy - 3.2);
    cctx.closePath();
    cctx.fill();
  }

  // 3. Pre-rendered warm cinematic god-rays fanning down from the sanctuary arch/sky
  const raysCanvas = document.createElement('canvas');
  raysCanvas.width = 1280;
  raysCanvas.height = 720;
  const rctx = raysCanvas.getContext('2d');
  if (rctx) {
    const rays = [
      { topX: 540, wTop: 80, botX: 160, wBot: 260, a: 0.085 },
      { topX: 640, wTop: 110, botX: 640, wBot: 420, a: 0.11 },
      { topX: 740, wTop: 80, botX: 1120, wBot: 260, a: 0.085 },
      { topX: 460, wTop: 50, botX: -40, wBot: 210, a: 0.06 },
      { topX: 820, wTop: 50, botX: 1320, wBot: 210, a: 0.06 },
    ];
    for (const ray of rays) {
      const rg = rctx.createLinearGradient(ray.topX, -20, ray.botX, 720);
      rg.addColorStop(0, `rgba(252, 224, 155, ${ray.a * 1.4})`);
      rg.addColorStop(0.55, `rgba(223, 177, 91, ${ray.a * 0.65})`);
      rg.addColorStop(1, 'rgba(52, 211, 153, 0)');
      rctx.fillStyle = rg;
      rctx.beginPath();
      rctx.moveTo(ray.topX - ray.wTop / 2, -20);
      rctx.lineTo(ray.topX + ray.wTop / 2, -20);
      rctx.lineTo(ray.botX + ray.wBot / 2, 720);
      rctx.lineTo(ray.botX - ray.wBot / 2, 720);
      rctx.closePath();
      rctx.fill();
    }
  }

  return { mandalaCanvas, crescentCanvas, raysCanvas };
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.28, -r * 0.28);
  ctx.lineTo(r, 0);
  ctx.lineTo(r * 0.28, r * 0.28);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.28, r * 0.28);
  ctx.lineTo(-r, 0);
  ctx.lineTo(-r * 0.28, -r * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFlyingActor(
  ctx: CanvasRenderingContext2D,
  spec: FlyingActorSpec,
  t: number,
  speechEnergy: number,
  globalAlpha: number,
  glowSprite: HTMLCanvasElement
) {
  const rawFlight = clamp01((t - spec.delay) / spec.duration);
  if (rawFlight <= 0.001) return;

  const p = easeOutQuart(rawFlight);
  const settle = rawFlight >= 1 ? 1 : easeOutCubic(rawFlight);

  const curX = quadBezier(spec.startX, spec.ctrlX, spec.endX, p);
  const curY = quadBezier(spec.startY, spec.ctrlY, spec.endY, p);

  // Subtle depth push from further Z toward final Z plane
  const z = spec.startZ + (spec.endZ - spec.startZ) * p;
  const depthScale = 560 / Math.max(260, 560 + z * 0.55);

  // Gentle hover/breathing once arriving so everyone feels alive and warm
  const hoverY =
    Math.sin(t * 2.1 + spec.phase) * spec.hoverAmp * (0.35 + settle * 0.65);

  // Graceful bank tilt during flight, smoothing cleanly to upright (0 rad) on arrival
  const bankRad = ((spec.bankDeg * Math.PI) / 180) * (1 - p);

  // Soft golden stardust trail behind flying characters while swooping in
  if (rawFlight < 0.94) {
    const trailAlpha = (1 - rawFlight) * 0.65 * globalAlpha;
    for (let ti = 1; ti <= 4; ti++) {
      const tp = Math.max(0, p - ti * 0.055);
      const tx = quadBezier(spec.startX, spec.ctrlX, spec.endX, tp);
      const ty = quadBezier(spec.startY, spec.ctrlY, spec.endY, tp) - 70 * spec.baseScale * depthScale;
      const tr = (16 - ti * 2.6) * spec.baseScale * depthScale;
      ctx.save();
      ctx.globalAlpha = trailAlpha * (1 - ti * 0.2);
      ctx.drawImage(glowSprite, tx - tr, ty - tr, tr * 2, tr * 2);
      ctx.restore();
    }
  }

  // Soft golden aura halo on arrival for hero foreground characters
  if (spec.endZ < 0) {
    const auraR = 76 * spec.baseScale;
    ctx.save();
    ctx.globalAlpha = (0.28 + settle * 0.14) * globalAlpha;
    ctx.drawImage(glowSprite, curX - auraR, curY - 102 * spec.baseScale + hoverY - auraR, auraR * 2, auraR * 2);
    ctx.restore();
  }

  const finalAlpha = Math.min(1, clamp01(rawFlight / 0.22)) * globalAlpha;

  ctx.save();
  ctx.globalAlpha = finalAlpha;
  ctx.translate(curX, curY + hoverY);
  if (Math.abs(bankRad) > 0.002) {
    ctx.rotate(bankRad);
  }

  drawCharacter(ctx, {
    role: spec.role,
    x: 0,
    y: 0,
    scale: spec.baseScale * depthScale * (0.94 + settle * 0.06),
    facing: spec.facing,
    isWalking: false,
    talkEnergy: spec.holdingPhone ? Math.max(0.22, speechEnergy) : 0,
    t: t + spec.phase * 0.4,
    wave: spec.wave,
    nod: spec.nod,
    prop: spec.prop,
    holdingPhone: spec.holdingPhone,
    phoneSceneIdx: spec.phoneSceneIdx,
    dimAlpha: spec.dimAlpha,
  });

  ctx.restore();
}

export interface DrawWelcomeSceneParams {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  t: number;
  introSec: number;
  smoothEnergy: number;
  speechEnergy: number;
  introBackdrop: HTMLCanvasElement;
  glowSprite: HTMLCanvasElement;
  assets: WelcomeSceneAssets;
  draw3DExtrudedStar: (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    outerR: number,
    depth: number,
    rx: number,
    ry: number,
    rz: number,
    alpha: number,
    pulseScale?: number
  ) => void;
  draw3DAstrolabeRings: (
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    t: number,
    alpha: number,
    pulse?: number,
    beadSprite?: HTMLCanvasElement | null
  ) => void;
  draw3DParticles: (t: number, energy: number, alpha?: number) => void;
  draw3DFlipEmblem: (
    cx: number,
    cy: number,
    size: number,
    t: number,
    bounceScale: number,
    tiltAngle: number,
    energy: number,
    alpha: number
  ) => void;
}

export function drawHabibiWelcomeScene3D(params: DrawWelcomeSceneParams): void {
  const {
    ctx,
    W,
    H,
    t,
    introSec,
    smoothEnergy,
    speechEnergy,
    introBackdrop,
    glowSprite,
    assets,
    draw3DExtrudedStar,
    draw3DAstrolabeRings,
    draw3DParticles,
    draw3DFlipEmblem,
  } = params;

  const fadeIn = easeOutCubic(clamp01(t / 0.42));
  const fadeOut = t > introSec - 0.55 ? clamp01((introSec - t) / 0.55) : 1;
  const alpha = fadeIn * fadeOut;

  // Smooth 3D cinematic camera push-in (1.07 -> 1.0)
  const camZoom = 1.07 - 0.07 * easeOutCubic(clamp01(t / introSec));
  const camDriftX = Math.sin(t * 0.6) * 8;
  const camDriftY = Math.cos(t * 0.5) * 4;

  ctx.save();
  ctx.translate(W / 2 + camDriftX, H / 2 + camDriftY);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-W / 2, -H / 2);

  // 1. Original Habibi Sanctuary dawn courtyard backdrop (preserved!)
  ctx.drawImage(introBackdrop, 0, 0, W, H);

  // 2. Cinematic golden sunbeams descending gently
  ctx.save();
  ctx.globalAlpha = (0.72 + Math.sin(t * 1.4) * 0.14) * alpha;
  ctx.drawImage(assets.raysCanvas, 0, 0, W, H);
  ctx.restore();

  // 3. Rotating Islamic geometric mandala lattice behind the sanctuary emblem
  const mandalaScale = Math.max(0.01, easeOutBack(clamp01(t / 1.3), 1.15));
  ctx.save();
  ctx.globalAlpha = 0.68 * alpha;
  ctx.translate(W / 2, H / 2 - 86);
  ctx.rotate(t * 0.11);
  ctx.scale(mandalaScale, mandalaScale);
  const ms = assets.mandalaCanvas.width;
  ctx.drawImage(assets.mandalaCanvas, -ms / 2, -ms / 2, ms, ms);
  ctx.restore();

  // 4. Glowing crescent moons gliding smoothly in from left & right skies
  const moonEnter = easeOutQuart(clamp01((t - 0.1) / 1.45));
  const mainMoonX = W - 180 + (1 - moonEnter) * 140;
  const mainMoonY = 128 + (1 - moonEnter) * -90 + Math.sin(t * 1.2) * 8;
  ctx.save();
  ctx.globalAlpha = moonEnter * alpha * 0.96;
  ctx.drawImage(assets.crescentCanvas, mainMoonX - 90, mainMoonY - 90, 180, 180);
  ctx.restore();

  const echoMoonX = 165 - (1 - moonEnter) * 120;
  const echoMoonY = 148 + (1 - moonEnter) * -70 + Math.cos(t * 1.1) * 6;
  ctx.save();
  ctx.globalAlpha = moonEnter * alpha * 0.56;
  ctx.translate(echoMoonX, echoMoonY);
  ctx.scale(-0.62, 0.62);
  ctx.drawImage(assets.crescentCanvas, -90, -90, 180, 180);
  ctx.restore();

  // 5. Sparkling 4-pointed diamond stars twinkling across the sky
  for (let i = 0; i < WELCOME_STARS.length; i++) {
    const s = WELCOME_STARS[i];
    const twinkle = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * s.speed + s.phase), 2);
    drawFourPointStar(ctx, s.x, s.y, s.size * (0.78 + twinkle * 0.42), s.color, twinkle * alpha * 0.9);
  }

  // 6. Existing animated garden overlays (fountain, petals, birds)
  drawAnimatedSceneOverlays(ctx, -1, W, H, t, alpha);

  // 7. 3D Extruded Rub el Hizb Star + Orbiting Astrolabe Rings behind logo
  const ringP = clamp01(t / 1.15);
  draw3DExtrudedStar(
    ctx,
    W / 2,
    H / 2 - 86,
    158,
    34,
    0.35 + Math.sin(t * 1.0) * 0.26,
    t * 0.78,
    t * 0.16,
    0.42 * alpha,
    Math.max(0.01, easeOutBack(ringP, 1.45) * (1 + smoothEnergy * 0.1))
  );
  draw3DAstrolabeRings(ctx, W / 2, H / 2 - 86, 150, t, 0.78 * alpha, Math.max(0.01, easeOutBack(ringP, 1.25)), glowSprite);

  // 8. Far-depth flying Muslim characters (behind logo & mid cast)
  for (let i = 0; i < WELCOME_CAST.length; i++) {
    if (WELCOME_CAST[i].endZ >= 200) {
      drawFlyingActor(ctx, WELCOME_CAST[i], t, speechEnergy, alpha, glowSprite);
    }
  }

  // 9. Mid-depth golden floating particles
  draw3DParticles(t, smoothEnergy, alpha * 0.85);

  // 10. Mid-depth flying Muslim men & women in elegant hijabs
  for (let i = 0; i < WELCOME_CAST.length; i++) {
    const z = WELCOME_CAST[i].endZ;
    if (z >= 0 && z < 200) {
      drawFlyingActor(ctx, WELCOME_CAST[i], t, speechEnergy, alpha, glowSprite);
    }
  }

  // 11. Subtle dark emerald center vignette so the logo & title pop with cinema contrast
  ctx.save();
  ctx.globalAlpha = 0.34 * alpha;
  ctx.fillStyle = '#03150e';
  ctx.beginPath();
  ctx.ellipse(W / 2, H / 2 - 42, 345, 225, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 12. UNCHANGED Existing Habibi Sanctuary / Muslim Habibi Emblem & Branding
  const emblemBounce = easeOutBounce(clamp01((t - 0.12) / 1.05));
  const emblemTilt = (1 - easeOutCubic(clamp01((t - 0.12) / 1.1))) * Math.PI * 1.15;
  draw3DFlipEmblem(
    W / 2,
    H / 2 - 144 + (1 - emblemBounce) * -125,
    158,
    t,
    0.58 + emblemBounce * 0.42,
    emblemTilt,
    smoothEnergy,
    alpha
  );

  const bismillahBounce = easeOutBack(clamp01((t - 0.45) / 0.65), 1.85);
  const titleBounce = easeOutBack(clamp01((t - 0.62) / 0.72), 1.85);
  const subBounce = easeOutBack(clamp01((t - 0.92) / 0.65), 1.55);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';

  // Arabic Bismillah
  ctx.save();
  ctx.translate(W / 2, H / 2 - 4 + (1 - bismillahBounce) * 28);
  ctx.scale(0.84 + 0.16 * bismillahBounce, 0.84 + 0.16 * bismillahBounce);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.font = '500 31px Georgia, serif';
  ctx.fillText('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 0, 2);
  ctx.fillStyle = '#fce09b';
  ctx.fillText('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 0, 0);
  ctx.restore();

  // Existing Muslim Habibi Brand Title
  ctx.save();
  ctx.translate(W / 2, H / 2 + 72 + (1 - titleBounce) * 40);
  ctx.scale(0.76 + 0.24 * titleBounce, 0.76 + 0.24 * titleBounce);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.font = '800 68px system-ui, -apple-system, sans-serif';
  ctx.fillText('Muslim Habibi', 0, 4);
  ctx.fillStyle = '#f8f4ea';
  ctx.fillText('Muslim Habibi', 0, 0);
  ctx.restore();

  // Welcoming Sanctuary Subtitle
  ctx.save();
  ctx.translate(W / 2, H / 2 + 122 + (1 - subBounce) * 24);
  ctx.fillStyle = '#9ed8bb';
  ctx.font = '600 22px system-ui, -apple-system, sans-serif';
  ctx.fillText('Welcome to Habibi Sanctuary · Web & Google Play', 0, 0);
  ctx.restore();

  ctx.restore();

  // 13. Foreground Hero Flying Cast (closest to camera — rich 3D parallax & joy!)
  for (let i = 0; i < WELCOME_CAST.length; i++) {
    if (WELCOME_CAST[i].endZ < 0) {
      drawFlyingActor(ctx, WELCOME_CAST[i], t, speechEnergy, alpha, glowSprite);
    }
  }

  // 14. Smooth diagonal golden light sweep leading seamlessly into Chapter 1
  if (t > introSec - 0.85) {
    const sp = clamp01((t - (introSec - 0.85)) / 0.85);
    const sweepX = -260 + sp * (W + 520);
    const sweepA = Math.sin(sp * Math.PI) * 0.36;
    ctx.save();
    ctx.fillStyle = `rgba(252, 224, 155, ${sweepA})`;
    ctx.transform(1, 0, -0.32, 1, 0, 0);
    ctx.fillRect(sweepX - 110, -40, 220, H + 80);
    ctx.restore();
  }

  ctx.restore();
}
