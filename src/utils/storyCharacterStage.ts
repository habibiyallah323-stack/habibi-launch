// Animated stylized storybook character & live phone screen renderer
// for the Muslim Habibi 3D Story Video Exporter (pure Canvas 2D, zero taint).

export type CharacterRole =
  | 'guide'
  | 'traveler'
  | 'elder'
  | 'pilgrim'
  | 'father'
  | 'mother'
  | 'friend-brother'
  | 'friend-sister'
  | 'kid-boy'
  | 'kid-girl'
  | 'merchant'
  | 'global-friend';

export interface DrawCharacterOpts {
  role: CharacterRole;
  x: number;
  y: number; // ground foot baseline Y
  scale?: number;
  facing?: 1 | -1; // 1 = right, -1 = left
  walkCycle?: number; // radians; 0 = standing still
  isWalking?: boolean;
  talkEnergy?: number; // 0..1 live audio amplitude
  t: number; // global timeline seconds
  wave?: boolean;
  holdingPhone?: boolean;
  phoneSceneIdx?: number;
  nod?: number; // 0..1 gentle happy nod/bounce
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function roundRect(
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

interface Palette {
  skin: string;
  skinShade: string;
  tunic: string;
  tunicShade: string;
  trim: string;
  accent: string;
  headwear: 'kufi' | 'hijab' | 'ihram' | 'none';
  headwearColor: string;
  beard?: string;
  heightMul: number;
  glasses?: boolean;
}

function getPalette(role: CharacterRole): Palette {
  switch (role) {
    case 'guide':
      return {
        skin: '#d9a47c',
        skinShade: '#b87f58',
        tunic: '#f4efe2',
        tunicShade: '#d8ceb8',
        trim: '#dfb15b',
        accent: '#125c42', // emerald waistcoat
        headwear: 'kufi',
        headwearColor: '#f8f4ea',
        beard: '#2e241d',
        heightMul: 1.0,
      };
    case 'traveler':
      return {
        skin: '#c98e68',
        skinShade: '#a46b47',
        tunic: '#1d4d3e',
        tunicShade: '#123328',
        trim: '#dfb15b',
        accent: '#8a5d3b', // satchel strap
        headwear: 'kufi',
        headwearColor: '#e6d8bd',
        beard: '#3a2d24',
        heightMul: 0.96,
      };
    case 'elder':
      return {
        skin: '#deb08e',
        skinShade: '#bd8a67',
        tunic: '#e9e3d5',
        tunicShade: '#c9bfa9',
        trim: '#b8944f',
        accent: '#2c4a3e',
        headwear: 'kufi',
        headwearColor: '#ffffff',
        beard: '#e8e8ea',
        heightMul: 0.93,
        glasses: true,
      };
    case 'pilgrim':
      return {
        skin: '#b77d56',
        skinShade: '#8f5d3d',
        tunic: '#f8f7f3',
        tunicShade: '#dad7cf',
        trim: '#e4c887',
        accent: '#f0eee8',
        headwear: 'ihram',
        headwearColor: '#ffffff',
        beard: '#29201a',
        heightMul: 0.98,
      };
    case 'friend-brother':
      return {
        skin: '#a9704c',
        skinShade: '#845233',
        tunic: '#23425c',
        tunicShade: '#172d40',
        trim: '#dfb15b',
        accent: '#2f5a7a',
        headwear: 'kufi',
        headwearColor: '#1b354b',
        beard: '#221a15',
        heightMul: 0.97,
      };
    case 'friend-sister':
      return {
        skin: '#e0b08d',
        skinShade: '#be8a68',
        tunic: '#1c5444',
        tunicShade: '#11382c',
        trim: '#f0cf88',
        accent: '#b66e77', // dusty rose hijab
        headwear: 'hijab',
        headwearColor: '#b66e77',
        heightMul: 0.94,
      };
    case 'kid-boy':
      return {
        skin: '#d6a078',
        skinShade: '#b47c55',
        tunic: '#247f6b',
        tunicShade: '#17594a',
        trim: '#fce09b',
        accent: '#34d399',
        headwear: 'kufi',
        headwearColor: '#fce09b',
        heightMul: 0.64,
      };
    case 'kid-girl':
      return {
        skin: '#e3b695',
        skinShade: '#c2906f',
        tunic: '#21614c',
        tunicShade: '#154234',
        trim: '#fce09b',
        accent: '#f2e4c9',
        headwear: 'hijab',
        headwearColor: '#f2e4c9',
        heightMul: 0.6,
      };
    case 'father':
      return {
        skin: '#cfa078',
        skinShade: '#aa7a54',
        tunic: '#1d4459',
        tunicShade: '#122c3a',
        trim: '#dfb15b',
        accent: '#285e7a',
        headwear: 'kufi',
        headwearColor: '#f6efe0',
        beard: '#33261d',
        heightMul: 1.0,
      };
    case 'mother':
      return {
        skin: '#e2b390',
        skinShade: '#bf8d6a',
        tunic: '#1b5a46',
        tunicShade: '#113b2e',
        trim: '#fce09b',
        accent: '#d6a496',
        headwear: 'hijab',
        headwearColor: '#c9888c',
        heightMul: 0.94,
      };
    case 'merchant':
      return {
        skin: '#c48960',
        skinShade: '#9e6844',
        tunic: '#5a3d2e',
        tunicShade: '#3d281e',
        trim: '#dfb15b',
        accent: '#dfb15b', // apron trim
        headwear: 'kufi',
        headwearColor: '#3a6653',
        beard: '#332419',
        heightMul: 0.97,
      };
    case 'global-friend':
      return {
        skin: '#8f5d3c',
        skinShade: '#6d4429',
        tunic: '#b47b35',
        tunicShade: '#885920',
        trim: '#fce09b',
        accent: '#154f3d',
        headwear: 'kufi',
        headwearColor: '#f4e8cd',
        beard: '#1c1511',
        heightMul: 0.98,
      };
  }
}

// Mini animated UI drawn inside the glowing smartphone held by the guide
export function drawPhoneMiniScreen(
  ctx: CanvasRenderingContext2D,
  sceneIdx: number,
  x: number,
  y: number,
  w: number,
  h: number,
  t: number
) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 4);
  const bg = ctx.createLinearGradient(x, y, x, y + h);
  bg.addColorStop(0, '#072a1d');
  bg.addColorStop(1, '#0d402c');
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.clip();

  // Top gold status bar
  ctx.fillStyle = '#dfb15b';
  ctx.fillRect(x + 4, y + 3, w - 8, 2.5);

  const cx = x + w / 2;
  const cy = y + h / 2 + 2;

  switch (sceneIdx) {
    case 0: {
      // Prayer Times list bars + crescent
      ctx.fillStyle = '#fce09b';
      ctx.beginPath();
      ctx.arc(cx, y + 12, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#072a1d';
      ctx.beginPath();
      ctx.arc(cx + 2, y + 11, 3.8, 0, Math.PI * 2);
      ctx.fill();

      for (let i = 0; i < 4; i++) {
        const active = Math.floor(t * 1.4) % 4 === i;
        ctx.fillStyle = active ? '#dfb15b' : 'rgba(133, 227, 179, 0.35)';
        roundRect(ctx, x + 5, y + 20 + i * 7, w - 10, 4.2, 2);
        ctx.fill();
      }
      break;
    }
    case 1: {
      // Aliyah Memories Quran audio recitation & Tajweed waveform UI
      ctx.fillStyle = '#fce09b';
      ctx.beginPath();
      ctx.arc(cx, y + 12, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#072a1d';
      ctx.beginPath();
      ctx.arc(cx + 1.8, y + 11, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Animated reciter voice waveform bars
      for (let i = 0; i < 5; i++) {
        const barH = 4 + Math.abs(Math.sin(t * 4.4 + i * 0.9)) * 13;
        ctx.fillStyle = i === 2 ? '#fce09b' : '#85e3b3';
        roundRect(ctx, x + 5 + i * 4.5, cy + 1 - barH / 2, 3, barH, 1.5);
        ctx.fill();
      }

      // Ayah progress line
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      roundRect(ctx, x + 5, y + h - 10, w - 10, 3, 1.5);
      ctx.fill();
      const progressW = 6 + ((t * 0.22) % 1) * (w - 16);
      ctx.fillStyle = '#dfb15b';
      roundRect(ctx, x + 5, y + h - 10, progressW, 3, 1.5);
      ctx.fill();
      break;
    }
    case 2: {
      // Spinning Qibla compass + golden needle
      ctx.strokeStyle = '#dfb15b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, 11.5, 0, Math.PI * 2);
      ctx.stroke();

      const ang = -Math.PI / 3 + Math.sin(t * 1.8) * 0.35;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.fillStyle = '#fce09b';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(3.5, 2);
      ctx.lineTo(-3.5, 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.moveTo(0, 9);
      ctx.lineTo(3, 2);
      ctx.lineTo(-3, 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }
    case 3: {
      // NoorTalk scrolling feed cards + glowing dots
      const scroll = (t * 14) % 18;
      for (let i = 0; i < 3; i++) {
        const cardY = y + 9 + i * 16 - scroll * 0.65;
        ctx.fillStyle = 'rgba(255,255,255,0.14)';
        roundRect(ctx, x + 5, cardY, w - 10, 12, 3);
        ctx.fill();
        ctx.fillStyle = '#fce09b';
        ctx.beginPath();
        ctx.arc(x + 9.5, cardY + 6, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#85e3b3';
        roundRect(ctx, x + 15, cardY + 4, w - 23, 2.6, 1);
        ctx.fill();
      }
      break;
    }
    case 4: {
      // Kids Corner playful bouncing stars
      for (let i = 0; i < 3; i++) {
        const bx = x + 9 + i * 9;
        const by = cy + Math.sin(t * 4.5 + i * 1.4) * 6;
        ctx.fillStyle = i % 2 === 0 ? '#fce09b' : '#85e3b3';
        ctx.beginPath();
        ctx.arc(bx, by, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#f8f4ea';
      roundRect(ctx, x + 6, y + h - 10, w - 12, 4, 2);
      ctx.fill();
      break;
    }
    case 5: {
      // Halal Marketplace mini grid
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 2; col++) {
          const tx = x + 5 + col * 14;
          const ty = y + 11 + row * 15;
          ctx.fillStyle = (row + col) % 2 === 0 ? '#dfb15b' : '#34d399';
          roundRect(ctx, tx, ty, 11, 11, 2.5);
          ctx.fill();
          ctx.fillStyle = 'rgba(7,30,22,0.5)';
          roundRect(ctx, tx + 2, ty + 7, 7, 2.5, 1);
          ctx.fill();
        }
      }
      break;
    }
    case 6: {
      // Unity Chat pulsing speech bubbles
      const pulse = 0.8 + 0.2 * Math.sin(t * 3.5);
      ctx.fillStyle = `rgba(133, 227, 179, ${pulse})`;
      roundRect(ctx, x + 5, y + 11, 18, 9, 4);
      ctx.fill();
      ctx.fillStyle = '#fce09b';
      roundRect(ctx, x + w - 23, y + 23, 18, 9, 4);
      ctx.fill();
      ctx.fillStyle = `rgba(255,255,255,0.65)`;
      roundRect(ctx, x + 5, y + 35, 20, 8, 4);
      ctx.fill();
      break;
    }
    default: {
      // 1-Month Free Pass golden card shimmer
      const shimmer = 0.78 + 0.22 * Math.sin(t * 4);
      ctx.fillStyle = `rgba(252, 224, 155, ${shimmer})`;
      roundRect(ctx, x + 4, y + 12, w - 8, h - 22, 4);
      ctx.fill();
      ctx.fillStyle = '#07241a';
      ctx.fillRect(x + 8, y + 18, w - 16, 3);
      ctx.fillRect(x + 11, y + 25, w - 22, 3);
      break;
    }
  }

  ctx.restore();
}

export function drawCharacter(ctx: CanvasRenderingContext2D, opts: DrawCharacterOpts) {
  const {
    role,
    x,
    y,
    scale = 1,
    facing = 1,
    walkCycle = 0,
    isWalking = false,
    talkEnergy = 0,
    t,
    wave = false,
    holdingPhone = false,
    phoneSceneIdx = 0,
    nod = 0,
  } = opts;

  const pal = getPalette(role);
  const s = scale * pal.heightMul;

  // Natural breathing / walk bob / happy bounce
  const walkBob = isWalking ? Math.abs(Math.sin(walkCycle)) * 8 : 0;
  const idleBob = isWalking ? 0 : Math.sin(t * 2.4 + x * 0.02) * 2.5;
  const nodBounce = nod * Math.abs(Math.sin(t * 4.2 + x * 0.03)) * 6;
  const legSwing = isWalking ? Math.sin(walkCycle) * 18 : 0;
  const armSwing = isWalking ? -Math.sin(walkCycle) * 14 : 0;

  ctx.save();
  ctx.translate(x, y);

  // Soft grounded contact shadow
  ctx.save();
  const shadowScale = 1 - clamp01(walkBob / 20) * 0.22;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 32 * s * shadowScale, 8.5 * s * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Apply facing direction and character scale
  ctx.scale(facing * s, s);
  ctx.translate(0, -walkBob - idleBob - nodBounce);

  // Legs / shoes (subtle peek under modest tunic/thobe)
  const drawShoe = (lx: number) => {
    ctx.fillStyle = '#251a14';
    roundRect(ctx, lx - 8, -10, 18, 10, 5);
    ctx.fill();
  };
  drawShoe(-9 + legSwing * 0.72);
  drawShoe(4 - legSwing * 0.72);

  // Flowing modest tunic / thobe body with warm 3D gradient shading
  const bodyGrad = ctx.createLinearGradient(-26, -126, 26, -8);
  bodyGrad.addColorStop(0, pal.tunic);
  bodyGrad.addColorStop(0.65, pal.tunic);
  bodyGrad.addColorStop(1, pal.tunicShade);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-20, -118);
  ctx.quadraticCurveTo(0, -126, 20, -118);
  ctx.lineTo(28 + (isWalking ? Math.sin(walkCycle) * 4 : 0), -10);
  ctx.quadraticCurveTo(0, -4, -28 - (isWalking ? Math.sin(walkCycle) * 4 : 0), -10);
  ctx.closePath();
  ctx.fill();

  // Subtle rim highlight along tunic edge
  ctx.strokeStyle = 'rgba(255, 244, 210, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Gold embroidered vertical front placket
  ctx.fillStyle = pal.trim;
  ctx.fillRect(2, -118, 3.2, 54);

  // Role-specific vest / apron / satchel strap
  if (role === 'guide') {
    // Open emerald sanctuary vest panels
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.moveTo(-21, -118);
    ctx.lineTo(-4, -118);
    ctx.lineTo(-6, -54);
    ctx.lineTo(-24, -56);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(7, -118);
    ctx.lineTo(21, -118);
    ctx.lineTo(24, -56);
    ctx.lineTo(9, -54);
    ctx.closePath();
    ctx.fill();

    // Gold trim along vest
    ctx.strokeStyle = '#dfb15b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, -118);
    ctx.lineTo(-6, -54);
    ctx.moveTo(7, -118);
    ctx.lineTo(9, -54);
    ctx.stroke();
  } else if (role === 'merchant') {
    // Artisan apron
    ctx.fillStyle = '#184b38';
    roundRect(ctx, -16, -92, 32, 62, 6);
    ctx.fill();
    ctx.fillStyle = '#dfb15b';
    roundRect(ctx, -12, -88, 24, 3, 1.5);
    ctx.fill();
  } else if (role === 'traveler') {
    // Cross-body leather satchel strap
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-16, -116);
    ctx.lineTo(20, -68);
    ctx.stroke();
    ctx.fillStyle = '#73492c';
    roundRect(ctx, 10, -76, 16, 18, 4);
    ctx.fill();
  } else if (role === 'pilgrim') {
    // Soft draped Ihram shoulder sash
    ctx.fillStyle = '#ece9e1';
    ctx.beginPath();
    ctx.moveTo(-21, -118);
    ctx.lineTo(22, -78);
    ctx.lineTo(22, -52);
    ctx.lineTo(-22, -96);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(200,194,180,0.6)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }

  // Back arm (gesturing or swinging)
  ctx.save();
  ctx.translate(-16, -108);
  const backAngle = wave ? -2.2 + Math.sin(t * 7) * 0.35 : -0.15 + armSwing * 0.03;
  ctx.rotate(backAngle);
  ctx.fillStyle = pal.tunicShade;
  roundRect(ctx, -6, 0, 12, 42, 6);
  ctx.fill();
  ctx.fillStyle = pal.skinShade;
  ctx.beginPath();
  ctx.arc(0, 44, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Head & expressive face
  ctx.save();
  const headTilt = talkEnergy * 0.06 * Math.sin(t * 6) + (isWalking ? Math.sin(walkCycle) * 0.03 : 0);
  ctx.translate(0, -142);
  ctx.rotate(headTilt);

  // Back hijab drape if sister / kid-girl
  if (pal.headwear === 'hijab') {
    ctx.fillStyle = pal.headwearColor;
    ctx.beginPath();
    ctx.ellipse(-2, 4, 27, 29, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-25, 4);
    ctx.lineTo(-28, 38);
    ctx.quadraticCurveTo(0, 48, 22, 32);
    ctx.lineTo(18, 8);
    ctx.closePath();
    ctx.fill();
  }

  // Neck
  ctx.fillStyle = pal.skinShade;
  ctx.fillRect(-6, 12, 12, 14);

  // Head shape with warm 3D cheek glow
  const headGrad = ctx.createRadialGradient(6, -6, 4, 0, 0, 26);
  headGrad.addColorStop(0, pal.skin);
  headGrad.addColorStop(1, pal.skinShade);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(2, -2, 20, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Phone-light warm golden glow reflecting on face when holding phone
  if (holdingPhone) {
    const faceGlow = ctx.createRadialGradient(20, 2, 1, 18, 0, 22);
    faceGlow.addColorStop(0, 'rgba(252, 224, 155, 0.34)');
    faceGlow.addColorStop(1, 'rgba(252, 224, 155, 0)');
    ctx.fillStyle = faceGlow;
    ctx.beginPath();
    ctx.arc(16, 0, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // Kufi cap
  if (pal.headwear === 'kufi') {
    ctx.fillStyle = pal.headwearColor;
    ctx.beginPath();
    ctx.moveTo(-18, -10);
    ctx.quadraticCurveTo(0, -34, 21, -10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = pal.trim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-17, -10);
    ctx.lineTo(20, -10);
    ctx.stroke();
  }

  // Neat sculpted beard
  if (pal.beard) {
    ctx.fillStyle = pal.beard;
    ctx.beginPath();
    ctx.moveTo(-14, 2);
    ctx.quadraticCurveTo(-12, 20, 4, 22);
    ctx.quadraticCurveTo(21, 20, 20, 2);
    ctx.quadraticCurveTo(14, 10, 4, 10);
    ctx.quadraticCurveTo(-6, 10, -14, 2);
    ctx.closePath();
    ctx.fill();
  }

  // Eyes (blinking periodically!)
  const blinkPhase = (t + x * 0.01) % 3.8;
  const isBlinking = blinkPhase > 3.64;
  ctx.fillStyle = '#1b1410';
  if (isBlinking) {
    ctx.strokeStyle = '#1b1410';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-4, -3);
    ctx.lineTo(2, -3);
    ctx.moveTo(8, -3);
    ctx.lineTo(14, -3);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(-1, -3, 2.3, 2.9, 0, 0, Math.PI * 2);
    ctx.ellipse(11, -3, 2.3, 2.9, 0, 0, Math.PI * 2);
    ctx.fill();
    // Friendly eye glint
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -4.2, 0.9, 0, Math.PI * 2);
    ctx.arc(12, -4.2, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Warm elder glasses
  if (pal.glasses) {
    ctx.strokeStyle = '#dfb15b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(-1, -3, 5.2, 0, Math.PI * 2);
    ctx.arc(11, -3, 5.2, 0, Math.PI * 2);
    ctx.moveTo(4.2, -3);
    ctx.lineTo(5.8, -3);
    ctx.stroke();
  }

  // Friendly smile — animates open softly while narrating!
  const mouthOpen = holdingPhone ? talkEnergy * 4.5 : 0;
  ctx.strokeStyle = pal.beard === '#2e241d' || pal.beard === '#e8e8ea' ? '#5c2d23' : '#6e362b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  if (mouthOpen > 1.2) {
    ctx.fillStyle = '#6e362b';
    ctx.ellipse(6, 7, 5, 2.2 + mouthOpen * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f8f4ea';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(3, 5.8);
    ctx.lineTo(9, 5.8);
    ctx.stroke();
  } else {
    ctx.arc(6, 5, 5.2, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }

  // Hijab soft brow frame
  if (pal.headwear === 'hijab') {
    ctx.strokeStyle = 'rgba(255,244,225,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(4, -2, 20, -Math.PI * 0.85, Math.PI * 0.35);
    ctx.stroke();
  }

  ctx.restore(); // end head

  // Front arm (either holding glowing smartphone OR gesturing warmly)
  ctx.save();
  ctx.translate(14, -108);
  if (holdingPhone) {
    const gestureLift = -1.08 + Math.sin(t * 2.2) * 0.05 - talkEnergy * 0.12;
    ctx.rotate(gestureLift);
    ctx.fillStyle = pal.tunic;
    roundRect(ctx, -6, 0, 13, 46, 6);
    ctx.fill();
    // Hand
    ctx.fillStyle = pal.skin;
    ctx.beginPath();
    ctx.arc(0, 46, 6.8, 0, Math.PI * 2);
    ctx.fill();

    // Glowing smartphone held outward toward the listener!
    ctx.save();
    ctx.translate(4, 48);
    ctx.rotate(1.0); // keep screen upright & tilted nicely toward viewer/listener

    // Volumetric emerald-gold light cone shining from phone screen
    const beam = ctx.createRadialGradient(18, -22, 4, 24, -24, 92);
    beam.addColorStop(0, 'rgba(252, 224, 155, 0.42)');
    beam.addColorStop(0.5, 'rgba(52, 211, 153, 0.18)');
    beam.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.arc(20, -22, 92, 0, Math.PI * 2);
    ctx.fill();

    // Phone bezel (dark emerald metal + crisp gold glow rim, zero slow shadowBlur)
    ctx.fillStyle = 'rgba(252, 224, 155, 0.22)';
    roundRect(ctx, -22, -52, 46, 70, 10);
    ctx.fill();
    ctx.fillStyle = '#071712';
    roundRect(ctx, -18, -48, 38, 62, 7);
    ctx.fill();
    ctx.strokeStyle = '#dfb15b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Live animated feature screen inside the phone!
    drawPhoneMiniScreen(ctx, phoneSceneIdx, -14, -42, 30, 50, t);
    ctx.restore();
  } else {
    const frontAngle = wave
      ? -2.35 + Math.sin(t * 6.5) * 0.35
      : 0.18 - armSwing * 0.03 - nod * 0.35;
    ctx.rotate(frontAngle);
    ctx.fillStyle = pal.tunic;
    roundRect(ctx, -6, 0, 12, 42, 6);
    ctx.fill();
    ctx.fillStyle = pal.skin;
    ctx.beginPath();
    ctx.arc(0, 44, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore(); // end character
}

// Charming wooden Halal Marketplace stall prop for Chapter 6
export function drawMarketStall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Back wooden frame poles
  ctx.fillStyle = '#4e3322';
  ctx.fillRect(-72, -162, 10, 162);
  ctx.fillRect(62, -162, 10, 162);

  // Striped emerald & gold awning canopy
  const stripes = 6;
  const awW = 164;
  const sW = awW / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#145c42' : '#dfb15b';
    ctx.beginPath();
    ctx.moveTo(-82 + i * sW, -164);
    ctx.lineTo(-82 + (i + 1) * sW, -164);
    ctx.lineTo(-82 + (i + 1) * sW + (i === stripes - 1 ? 6 : 0), -134);
    ctx.arc(-82 + (i + 0.5) * sW, -134, sW / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }

  // Lower counter
  const counterGrad = ctx.createLinearGradient(-74, -64, 74, 0);
  counterGrad.addColorStop(0, '#6c4730');
  counterGrad.addColorStop(1, '#3f281a');
  ctx.fillStyle = counterGrad;
  roundRect(ctx, -74, -64, 148, 64, 6);
  ctx.fill();
  ctx.strokeStyle = '#dfb15b';
  ctx.lineWidth = 2;
  ctx.strokeRect(-68, -58, 136, 52);

  // Cute handcrafted goods displayed on counter (books, perfume vial, gift box)
  ctx.fillStyle = '#34d399';
  roundRect(ctx, -50, -82, 22, 18, 3);
  ctx.fill();
  ctx.fillStyle = '#fce09b';
  ctx.fillRect(-42, -82, 6, 18);

  ctx.fillStyle = '#1b5e47';
  roundRect(ctx, -18, -88, 14, 24, 2);
  ctx.fill();
  ctx.fillStyle = '#b66e77';
  roundRect(ctx, -2, -84, 14, 20, 2);
  ctx.fill();

  // Golden lantern jar
  ctx.fillStyle = '#fce09b';
  ctx.beginPath();
  ctx.arc(38, -76, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Floating glowing mini globe for Chapter 7 (Global Ummah)
export function drawFloatingGlobe(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  t: number,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y + Math.sin(t * 2) * 8);

  const glow = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.9);
  glow.addColorStop(0, 'rgba(52, 211, 153, 0.35)');
  glow.addColorStop(1, 'rgba(52, 211, 153, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.9, 0, Math.PI * 2);
  ctx.fill();

  const sphere = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 4, 0, 0, r);
  sphere.addColorStop(0, '#34d399');
  sphere.addColorStop(0.65, '#0f5c41');
  sphere.addColorStop(1, '#06261a');
  ctx.fillStyle = sphere;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(252, 224, 155, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Rotating meridian ellipses
  ctx.strokeStyle = 'rgba(252, 224, 155, 0.4)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    const rx = Math.abs(Math.cos(t * 0.6 + (i * Math.PI) / 3)) * r;
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(2, rx), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Equator line
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.28, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

// Draws the entire animated storytelling cast strolling in the garden!
export function drawChapterCast(
  ctx: CanvasRenderingContext2D,
  sceneIdx: number,
  localT: number,
  t: number,
  talkEnergy: number,
  alpha: number,
  groundY: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;

  // Guide smoothly walks along the curving garden walkway to greet the chapter character(s)
  const walkDuration = 2.6;
  const walkProgress = clamp01(localT / walkDuration);
  const easedWalk = 1 - Math.pow(1 - walkProgress, 3);
  const startX = 635;
  const stopX = sceneIdx === 5 ? 862 : 842;

  // Gentle strolling sway after arriving so he feels truly alive walking around the garden
  const strollOffset =
    localT > walkDuration ? Math.sin((localT - walkDuration) * 0.65) * 26 : 0;
  const guideX = startX + (stopX - startX) * easedWalk + strollOffset;
  const pathCurveY = -Math.sin(clamp01((guideX - 580) / 620) * Math.PI) * 14;
  const guideY = groundY + pathCurveY;

  const isWalking =
    localT < walkDuration || Math.abs(Math.cos((localT - walkDuration) * 0.65)) > 0.72;
  const walkCycle = localT < walkDuration ? localT * 7.2 : localT * 4.2;

  // Warm lantern-lit ground spotlight beneath the strolling cast
  const spot = ctx.createRadialGradient(975, groundY - 12, 24, 975, groundY - 12, 260);
  spot.addColorStop(0, 'rgba(252, 224, 155, 0.2)');
  spot.addColorStop(0.55, 'rgba(52, 211, 153, 0.08)');
  spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(640, groundY - 290, 620, 330);

  // Draw chapter-specific props behind characters
  if (sceneIdx === 5) {
    drawMarketStall(ctx, 1085, groundY - 8, 0.96, alpha);
  } else if (sceneIdx === 6) {
    drawFloatingGlobe(ctx, 1018, groundY - 238, 34, t, alpha);
  }

  // Draw chapter-specific listening characters on the garden path!
  const nodAmount = localT > walkDuration * 0.55 ? 0.85 : 0.2;
  switch (sceneIdx) {
    case 0:
      drawCharacter(ctx, {
        role: 'traveler',
        x: 1055,
        y: groundY - 6,
        scale: 1.05,
        facing: -1,
        t,
        nod: nodAmount,
      });
      break;
    case 1: {
      // Gentle golden Quran recitation soundwave ripples rising above the listening terrace
      for (let ri = 0; ri < 3; ri++) {
        const rp = (t * 0.45 + ri / 3) % 1;
        ctx.save();
        ctx.strokeStyle = `rgba(252, 224, 155, ${(1 - rp) * 0.42})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(978, groundY - 196, 18 + rp * 54, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();
        ctx.restore();
      }
      drawCharacter(ctx, {
        role: 'elder',
        x: 1060,
        y: groundY - 6,
        scale: 1.06,
        facing: -1,
        t,
        nod: nodAmount,
      });
      break;
    }
    case 2:
      drawCharacter(ctx, {
        role: 'pilgrim',
        x: 1055,
        y: groundY - 6,
        scale: 1.06,
        facing: -1,
        t,
        nod: nodAmount,
      });
      break;
    case 3:
      drawCharacter(ctx, {
        role: 'friend-brother',
        x: 1028,
        y: groundY - 10,
        scale: 0.96,
        facing: -1,
        t,
        nod: nodAmount * 0.7,
      });
      drawCharacter(ctx, {
        role: 'friend-sister',
        x: 1122,
        y: groundY - 2,
        scale: 0.96,
        facing: -1,
        t: t + 0.6,
        nod: nodAmount,
      });
      break;
    case 4:
      // Loving parents standing behind their joyful bouncing kids for Kids Corner!
      drawCharacter(ctx, {
        role: 'father',
        x: 1030,
        y: groundY - 22,
        scale: 0.94,
        facing: -1,
        t,
        nod: nodAmount * 0.7,
      });
      drawCharacter(ctx, {
        role: 'mother',
        x: 1122,
        y: groundY - 20,
        scale: 0.93,
        facing: -1,
        t: t + 0.35,
        nod: nodAmount * 0.85,
      });
      drawCharacter(ctx, {
        role: 'kid-boy',
        x: 1002,
        y: groundY + 4,
        scale: 0.96,
        facing: -1,
        t,
        nod: 1.25,
        wave: localT > 1.8,
      });
      drawCharacter(ctx, {
        role: 'kid-girl',
        x: 1086,
        y: groundY + 8,
        scale: 0.94,
        facing: -1,
        t: t + 0.45,
        nod: 1.15,
      });
      break;
    case 5:
      drawCharacter(ctx, {
        role: 'merchant',
        x: 1085,
        y: groundY - 4,
        scale: 1.0,
        facing: -1,
        t,
        nod: nodAmount,
      });
      break;
    case 6:
      drawCharacter(ctx, {
        role: 'global-friend',
        x: 1018,
        y: groundY - 10,
        scale: 0.95,
        facing: -1,
        t,
        nod: nodAmount,
      });
      drawCharacter(ctx, {
        role: 'friend-sister',
        x: 1122,
        y: groundY,
        scale: 0.95,
        facing: -1,
        t: t + 0.5,
        nod: nodAmount,
        wave: true,
      });
      break;
    default: {
      // Chapter 8 Celebration: parents & smiling child waving together!
      drawCharacter(ctx, {
        role: 'father',
        x: 1020,
        y: groundY - 20,
        scale: 0.93,
        facing: -1,
        t,
        nod: 0.8,
        wave: true,
      });
      drawCharacter(ctx, {
        role: 'mother',
        x: 1118,
        y: groundY - 18,
        scale: 0.92,
        facing: -1,
        t: t + 0.3,
        nod: 0.9,
        wave: true,
      });
      drawCharacter(ctx, {
        role: 'kid-boy',
        x: 1068,
        y: groundY + 6,
        scale: 0.95,
        facing: -1,
        t: t + 0.4,
        nod: 1.3,
        wave: true,
      });

      const floatCardY = groundY - 258 + Math.sin(t * 2.8) * 9;
      ctx.save();
      ctx.translate(975, floatCardY);
      ctx.rotate(Math.sin(t * 2.0) * 0.08);
      ctx.fillStyle = 'rgba(252, 224, 155, 0.28)';
      roundRect(ctx, -50, -28, 100, 56, 12);
      ctx.fill();
      ctx.fillStyle = '#dfb15b';
      roundRect(ctx, -44, -22, 88, 44, 8);
      ctx.fill();
      ctx.strokeStyle = '#fff5d4';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#07241a';
      ctx.font = '800 13px system-ui, -apple-system, sans-serif';
      ctx.fillText('1 MONTH', 0, -2);
      ctx.font = '700 11px system-ui, -apple-system, sans-serif';
      ctx.fillText('FREE PASS', 0, 13);
      ctx.restore();
      break;
    }
  }

  // Draw the narrating guide strolling along the garden path holding the glowing Muslim Habibi phone!
  drawCharacter(ctx, {
    role: 'guide',
    x: guideX,
    y: guideY,
    scale: 1.09,
    facing: 1,
    isWalking,
    walkCycle,
    talkEnergy,
    t,
    holdingPhone: true,
    phoneSceneIdx: sceneIdx,
  });

  ctx.restore();
}
