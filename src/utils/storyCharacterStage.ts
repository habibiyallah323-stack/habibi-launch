// Animated 3D-shaded storybook character cast, everyday Muslim life props & live phone renderer
// for the Muslim Habibi 1080p Story Video Exporter (pure Canvas 2D, zero taint, zero shadowBlur).

export type CharacterRole =
  | 'guide'
  | 'traveler'
  | 'elder'
  | 'elder-woman'
  | 'scholar'
  | 'pilgrim'
  | 'pilgrim-woman'
  | 'father'
  | 'mother'
  | 'friend-brother'
  | 'friend-sister'
  | 'youth-brother'
  | 'girl-reader'
  | 'kid-boy'
  | 'kid-girl'
  | 'merchant'
  | 'tea-vendor'
  | 'woman-shopper'
  | 'global-friend';

export type CharacterPose = 'stand' | 'walk' | 'sit' | 'dua';

export type CharacterProp =
  | 'none'
  | 'tasbih'
  | 'mat'
  | 'quran'
  | 'basket'
  | 'gift'
  | 'umbrella'
  | 'tea'
  | 'balloon'
  | 'kite'
  | 'book'
  | 'lantern'
  | 'phone';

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
  pose?: CharacterPose;
  prop?: CharacterProp;
  dimAlpha?: number; // optional atmospheric depth dimming for distant walkers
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
  tunicHi: string;
  trim: string;
  accent: string;
  headwear: 'kufi' | 'hijab' | 'ihram' | 'turban' | 'none';
  headwearColor: string;
  headwearShade?: string;
  beard?: string;
  heightMul: number;
  glasses?: boolean;
}

function getPalette(role: CharacterRole): Palette {
  switch (role) {
    case 'guide':
      return {
        skin: '#d9a47c',
        skinShade: '#b47a52',
        tunic: '#f6f1e4',
        tunicShade: '#d5cbb4',
        tunicHi: '#fffdf7',
        trim: '#dfb15b',
        accent: '#125c42',
        headwear: 'kufi',
        headwearColor: '#f8f4ea',
        beard: '#2e241d',
        heightMul: 1.0,
      };
    case 'traveler':
      return {
        skin: '#c98e68',
        skinShade: '#9f6541',
        tunic: '#1f5342',
        tunicShade: '#103025',
        tunicHi: '#348067',
        trim: '#dfb15b',
        accent: '#8a5d3b',
        headwear: 'kufi',
        headwearColor: '#e6d8bd',
        beard: '#3a2d24',
        heightMul: 0.96,
      };
    case 'scholar':
      return {
        skin: '#d8aa86',
        skinShade: '#b27f59',
        tunic: '#234a3d',
        tunicShade: '#122b23',
        tunicHi: '#3a725f',
        trim: '#fce09b',
        accent: '#634328',
        headwear: 'turban',
        headwearColor: '#f4eee0',
        headwearShade: '#cbbca0',
        beard: '#d8d8dc',
        heightMul: 0.98,
        glasses: true,
      };
    case 'elder':
      return {
        skin: '#deb08e',
        skinShade: '#b98561',
        tunic: '#ece6d8',
        tunicShade: '#c6bba3',
        tunicHi: '#fffbf0',
        trim: '#b8944f',
        accent: '#2c4a3e',
        headwear: 'kufi',
        headwearColor: '#ffffff',
        beard: '#e8e8ea',
        heightMul: 0.93,
        glasses: true,
      };
    case 'elder-woman':
      return {
        skin: '#e0b494',
        skinShade: '#ba8969',
        tunic: '#244b48',
        tunicShade: '#132b29',
        tunicHi: '#3a736e',
        trim: '#e4c278',
        accent: '#dfd3c0',
        headwear: 'hijab',
        headwearColor: '#dfd3c0',
        headwearShade: '#b4a38d',
        heightMul: 0.9,
        glasses: true,
      };
    case 'pilgrim':
      return {
        skin: '#b77d56',
        skinShade: '#8b5938',
        tunic: '#faf9f5',
        tunicShade: '#d5d2c8',
        tunicHi: '#ffffff',
        trim: '#e4c887',
        accent: '#f0eee8',
        headwear: 'ihram',
        headwearColor: '#ffffff',
        beard: '#29201a',
        heightMul: 0.98,
      };
    case 'pilgrim-woman':
      return {
        skin: '#cfa07b',
        skinShade: '#a47350',
        tunic: '#f7f4ec',
        tunicShade: '#d0cabd',
        tunicHi: '#ffffff',
        trim: '#dfb15b',
        accent: '#e5ded0',
        headwear: 'hijab',
        headwearColor: '#f5f1e7',
        headwearShade: '#cfc8b8',
        heightMul: 0.93,
      };
    case 'youth-brother':
      return {
        skin: '#c48962',
        skinShade: '#986342',
        tunic: '#2c6b66',
        tunicShade: '#19413e',
        tunicHi: '#42968f',
        trim: '#fce09b',
        accent: '#e5cfab',
        headwear: 'kufi',
        headwearColor: '#e8dec8',
        heightMul: 0.88,
      };
    case 'friend-brother':
      return {
        skin: '#a9704c',
        skinShade: '#804e30',
        tunic: '#244662',
        tunicShade: '#152b3e',
        tunicHi: '#3d6e96',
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
        skinShade: '#ba8460',
        tunic: '#1c5444',
        tunicShade: '#103429',
        tunicHi: '#318068',
        trim: '#f0cf88',
        accent: '#b66e77',
        headwear: 'hijab',
        headwearColor: '#b66e77',
        headwearShade: '#8b4d55',
        heightMul: 0.94,
      };
    case 'woman-shopper':
      return {
        skin: '#d9a47e',
        skinShade: '#b07a56',
        tunic: '#5c3c55',
        tunicShade: '#392235',
        tunicHi: '#85597c',
        trim: '#fce09b',
        accent: '#e4be73',
        headwear: 'hijab',
        headwearColor: '#d9b882',
        headwearShade: '#a88a59',
        heightMul: 0.94,
      };
    case 'girl-reader':
      return {
        skin: '#e2b695',
        skinShade: '#bc8d6b',
        tunic: '#2a6b73',
        tunicShade: '#184247',
        tunicHi: '#4295a0',
        trim: '#fce09b',
        accent: '#f4b6c2',
        headwear: 'hijab',
        headwearColor: '#f4b6c2',
        headwearShade: '#c68390',
        heightMul: 0.72,
      };
    case 'kid-boy':
      return {
        skin: '#d6a078',
        skinShade: '#b07850',
        tunic: '#247f6b',
        tunicShade: '#155446',
        tunicHi: '#3ea890',
        trim: '#fce09b',
        accent: '#34d399',
        headwear: 'kufi',
        headwearColor: '#fce09b',
        heightMul: 0.64,
      };
    case 'kid-girl':
      return {
        skin: '#e3b695',
        skinShade: '#bf8c69',
        tunic: '#21614c',
        tunicShade: '#133d30',
        tunicHi: '#368a6e',
        trim: '#fce09b',
        accent: '#f2e4c9',
        headwear: 'hijab',
        headwearColor: '#f2e4c9',
        headwearShade: '#cbb99b',
        heightMul: 0.6,
      };
    case 'father':
      return {
        skin: '#cfa078',
        skinShade: '#a67650',
        tunic: '#1d4459',
        tunicShade: '#102836',
        tunicHi: '#346985',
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
        skinShade: '#bc8865',
        tunic: '#1b5a46',
        tunicShade: '#0f362a',
        tunicHi: '#328268',
        trim: '#fce09b',
        accent: '#d6a496',
        headwear: 'hijab',
        headwearColor: '#c9888c',
        headwearShade: '#985f63',
        heightMul: 0.94,
      };
    case 'merchant':
      return {
        skin: '#c48960',
        skinShade: '#98613d',
        tunic: '#5a3d2e',
        tunicShade: '#382419',
        tunicHi: '#855c47',
        trim: '#dfb15b',
        accent: '#dfb15b',
        headwear: 'kufi',
        headwearColor: '#3a6653',
        beard: '#332419',
        heightMul: 0.97,
      };
    case 'tea-vendor':
      return {
        skin: '#d49a70',
        skinShade: '#a8714a',
        tunic: '#8a4c2d',
        tunicShade: '#592e18',
        tunicHi: '#b56a45',
        trim: '#fce09b',
        accent: '#e5d4b3',
        headwear: 'turban',
        headwearColor: '#e8c47c',
        headwearShade: '#b59049',
        beard: '#2b2019',
        heightMul: 0.96,
      };
    case 'global-friend':
      return {
        skin: '#8f5d3c',
        skinShade: '#664026',
        tunic: '#b47b35',
        tunicShade: '#7d521d',
        tunicHi: '#d99c4e',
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

  ctx.fillStyle = '#dfb15b';
  ctx.fillRect(x + 4, y + 3, w - 8, 2.5);

  const cx = x + w / 2;
  const cy = y + h / 2 + 2;

  switch (sceneIdx) {
    case 0: {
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
      // Aliyah Memorize: live green (correct) & coral (mistake) ayah highlighting!
      const highlightIdx = Math.floor(t * 1.1) % 4;
      const rowColors = ['#34d399', '#34d399', '#f87171', '#34d399'];
      for (let i = 0; i < 4; i++) {
        const isCurrent = i === highlightIdx;
        ctx.fillStyle = isCurrent
          ? rowColors[i]
          : i < highlightIdx
          ? 'rgba(52, 211, 153, 0.5)'
          : 'rgba(255, 255, 255, 0.22)';
        roundRect(ctx, x + 4.5, y + 10 + i * 7.2, w - 9, 4.6, 2);
        ctx.fill();
      }
      // Subtle recitation mic waveform bar
      for (let i = 0; i < 5; i++) {
        const barH = 2.5 + Math.abs(Math.sin(t * 5.2 + i * 0.9)) * 6;
        ctx.fillStyle = highlightIdx === 2 ? '#fca5a5' : '#fce09b';
        roundRect(ctx, x + 5.5 + i * 4.2, y + h - 8.5 - barH / 2, 2.5, barH, 1.2);
        ctx.fill();
      }
      break;
    }
    case 8: {
      // Quran Recitation: golden Surah header, soft progressing ayah lines & calm audio waves
      ctx.fillStyle = 'rgba(252, 224, 155, 0.85)';
      roundRect(ctx, x + 5, y + 6.5, w - 10, 4, 2);
      ctx.fill();
      const activeLine = Math.floor(t * 0.9) % 3;
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = i === activeLine ? '#85e3b3' : 'rgba(255, 255, 255, 0.28)';
        roundRect(ctx, x + 4.5, y + 14 + i * 6.5, w - 9, 3.8, 1.8);
        ctx.fill();
      }
      // Audio playback waveform bars
      for (let i = 0; i < 6; i++) {
        const barH = 3 + Math.abs(Math.sin(t * 4.4 + i * 0.75)) * 7;
        ctx.fillStyle = i % 2 === 0 ? '#dfb15b' : '#34d399';
        roundRect(ctx, x + 4.5 + i * 3.7, y + h - 8.5 - barH / 2, 2.2, barH, 1.1);
        ctx.fill();
      }
      break;
    }
    case 2: {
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
      const pulse = 0.8 + 0.2 * Math.sin(t * 3.5);
      ctx.fillStyle = `rgba(133, 227, 179, ${pulse})`;
      roundRect(ctx, x + 5, y + 11, 18, 9, 4);
      ctx.fill();
      ctx.fillStyle = '#fce09b';
      roundRect(ctx, x + w - 23, y + 23, 18, 9, 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      roundRect(ctx, x + 5, y + 35, 20, 8, 4);
      ctx.fill();
      break;
    }
    default: {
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

// Helper to draw small handheld everyday Muslim props in character local coordinates
function drawHandheldProp(
  ctx: CanvasRenderingContext2D,
  prop: CharacterProp,
  t: number
) {
  if (prop === 'none') return;
  ctx.save();
  if (prop === 'tasbih') {
    ctx.strokeStyle = '#dfb15b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 12, 9, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + t * 0.4;
      ctx.fillStyle = i % 2 === 0 ? '#fce09b' : '#b88835';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 9, 12 + Math.sin(a) * 9, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (prop === 'mat') {
    // Rolled emerald & gold prayer mat (sajjadah) under arm
    ctx.rotate(0.5);
    ctx.fillStyle = '#186446';
    roundRect(ctx, -6, -24, 12, 48, 5);
    ctx.fill();
    ctx.fillStyle = '#dfb15b';
    ctx.fillRect(-6, -16, 12, 4);
    ctx.fillRect(-6, 12, 12, 4);
  } else if (prop === 'quran' || prop === 'book') {
    // Open illuminated Mushaf / storybook
    ctx.fillStyle = prop === 'quran' ? '#145c42' : '#c45a65';
    roundRect(ctx, -14, -10, 28, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#fff9eb';
    roundRect(ctx, -12, -8, 11, 16, 1.5);
    ctx.fill();
    roundRect(ctx, 1, -8, 11, 16, 1.5);
    ctx.fill();
    if (prop === 'quran') {
      ctx.fillStyle = 'rgba(223,177,91,0.7)';
      ctx.fillRect(-10, -4, 7, 1.6);
      ctx.fillRect(-10, 0, 7, 1.6);
      ctx.fillRect(3, -4, 7, 1.6);
      ctx.fillRect(3, 0, 7, 1.6);
    }
  } else if (prop === 'basket') {
    // Woven market basket filled with dates & fruit
    ctx.fillStyle = '#9c6e3b';
    ctx.beginPath();
    ctx.moveTo(-13, 2);
    ctx.lineTo(13, 2);
    ctx.lineTo(10, 18);
    ctx.lineTo(-10, 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c99b5d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 2, 10, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(-4, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dfb15b';
    ctx.beginPath();
    ctx.arc(4, 1, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop === 'gift') {
    // Wrapped charity / marketplace gift parcel with ribbon
    ctx.fillStyle = '#186e50';
    roundRect(ctx, -11, -9, 22, 20, 3);
    ctx.fill();
    ctx.fillStyle = '#fce09b';
    ctx.fillRect(-2.5, -9, 5, 20);
    ctx.fillRect(-11, -1, 22, 4);
    ctx.beginPath();
    ctx.arc(-4, -10, 4, 0, Math.PI * 2);
    ctx.arc(4, -10, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (prop === 'umbrella') {
    // White sun umbrella for Hajj/Umrah pilgrims
    ctx.strokeStyle = '#6f5a44';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -68);
    ctx.stroke();
    ctx.fillStyle = '#f8f6f0';
    ctx.beginPath();
    ctx.arc(0, -64, 38, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#dfb15b';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (prop === 'tea') {
    // Warm cup of mint tea
    ctx.fillStyle = '#fce8b2';
    roundRect(ctx, -6, -4, 12, 12, 3);
    ctx.fill();
    ctx.fillStyle = '#c4863c';
    ctx.fillRect(-4, -2, 8, 3);
  } else if (prop === 'lantern') {
    // Handheld brass fanous lantern with warm glow halo
    ctx.fillStyle = 'rgba(252, 224, 155, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 14, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b98b3c';
    ctx.fillRect(-7, 4, 14, 4);
    ctx.fillStyle = '#fff2be';
    ctx.fillRect(-6, 8, 12, 14);
    ctx.fillStyle = '#b98b3c';
    ctx.fillRect(-7, 22, 14, 3);
  } else if (prop === 'balloon') {
    // Festive floating golden balloon on string
    const sway = Math.sin(t * 2.4) * 5;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(sway * 0.5, -26, sway, -54);
    ctx.stroke();
    ctx.fillStyle = '#e5bd67';
    ctx.beginPath();
    ctx.ellipse(sway, -68, 13, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath();
    ctx.ellipse(sway - 4, -74, 3, 5, 0.3, 0, Math.PI * 2);
    ctx.fill();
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
    pose = 'stand',
    prop = 'none',
    dimAlpha = 1,
  } = opts;

  const pal = getPalette(role);
  const s = scale * pal.heightMul;
  const isSeated = pose === 'sit';
  const isDua = pose === 'dua';

  const walkBob = isWalking ? Math.abs(Math.sin(walkCycle)) * 8 : 0;
  const idleBob = isWalking ? 0 : Math.sin(t * 2.3 + x * 0.02) * (isSeated ? 1.8 : 2.5);
  const nodBounce = nod * Math.abs(Math.sin(t * 4.2 + x * 0.03)) * (isSeated ? 3.5 : 6);
  const legSwing = isWalking ? Math.sin(walkCycle) * 18 : 0;
  const armSwing = isWalking ? -Math.sin(walkCycle) * 14 : 0;
  const seatDrop = isSeated ? 36 : 0;

  ctx.save();
  if (dimAlpha < 1) ctx.globalAlpha *= dimAlpha;
  ctx.translate(x, y);

  // Soft 3D ground contact shadow ellipse
  ctx.save();
  const shadowScale = (isSeated ? 1.18 : 1) * (1 - clamp01(walkBob / 20) * 0.22);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 33 * s * shadowScale, 8.8 * s * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.scale(facing * s, s);
  ctx.translate(0, -walkBob - idleBob - nodBounce + seatDrop);

  // Shoes / legs
  if (!isSeated) {
    const drawShoe = (lx: number) => {
      ctx.fillStyle = '#251a14';
      roundRect(ctx, lx - 8, -10, 18, 10, 5);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(lx - 5, -8, 10, 2);
    };
    drawShoe(-9 + legSwing * 0.72);
    drawShoe(4 - legSwing * 0.72);
  } else {
    // Seated modest folded base skirt/legs cushion silhouette
    ctx.fillStyle = pal.tunicShade;
    ctx.beginPath();
    ctx.ellipse(4, -36, 32, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flowing modest tunic / thobe / abaya with rich 3D cylindrical volume gradient
  const bodyBottomY = isSeated ? -38 : -10;
  const bodyGrad = ctx.createLinearGradient(-28, -126, 28, bodyBottomY);
  bodyGrad.addColorStop(0, pal.tunicHi);
  bodyGrad.addColorStop(0.28, pal.tunic);
  bodyGrad.addColorStop(0.75, pal.tunic);
  bodyGrad.addColorStop(1, pal.tunicShade);

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-21, -118);
  ctx.quadraticCurveTo(0, -127, 21, -118);
  ctx.lineTo(
    (isSeated ? 30 : 28) + (isWalking ? Math.sin(walkCycle) * 4 : 0),
    bodyBottomY
  );
  ctx.quadraticCurveTo(
    0,
    bodyBottomY + 6,
    (isSeated ? -30 : -28) - (isWalking ? Math.sin(walkCycle) * 4 : 0),
    bodyBottomY
  );
  ctx.closePath();
  ctx.fill();

  // Subtle 3D cloth drapery fold lines for sculptural depth
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-10, -88);
  ctx.quadraticCurveTo(-12, -55, -14, bodyBottomY - 4);
  ctx.moveTo(10, -86);
  ctx.quadraticCurveTo(13, -55, 16, bodyBottomY - 4);
  ctx.stroke();

  // Crisp sunlit rim highlight
  ctx.strokeStyle = 'rgba(255, 244, 210, 0.25)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-21, -118);
  ctx.quadraticCurveTo(0, -127, 21, -118);
  ctx.stroke();

  // Gold embroidered front placket
  ctx.fillStyle = pal.trim;
  ctx.fillRect(2, -118, 3.2, isSeated ? 48 : 54);

  // Role-specific layered garments (vest, apron, satchel, ihram sash, scholar shawl)
  if (role === 'guide') {
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.moveTo(-22, -118);
    ctx.lineTo(-4, -118);
    ctx.lineTo(-6, -54);
    ctx.lineTo(-24, -56);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(7, -118);
    ctx.lineTo(22, -118);
    ctx.lineTo(24, -56);
    ctx.lineTo(9, -54);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#dfb15b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-4, -118);
    ctx.lineTo(-6, -54);
    ctx.moveTo(7, -118);
    ctx.lineTo(9, -54);
    ctx.stroke();
  } else if (role === 'scholar') {
    // Draped brown/gold scholar shoulder shawl
    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.moveTo(-23, -118);
    ctx.quadraticCurveTo(0, -104, 23, -118);
    ctx.lineTo(26, -86);
    ctx.quadraticCurveTo(0, -76, -26, -86);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = pal.trim;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  } else if (role === 'merchant' || role === 'tea-vendor') {
    ctx.fillStyle = role === 'tea-vendor' ? '#dfd0b4' : '#184b38';
    roundRect(ctx, -16, -92, 32, 58, 6);
    ctx.fill();
    ctx.fillStyle = '#dfb15b';
    roundRect(ctx, -12, -88, 24, 3, 1.5);
    ctx.fill();
  } else if (role === 'traveler') {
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

  // Back arm
  ctx.save();
  ctx.translate(-16, -108);
  const backAngle = isDua
    ? -1.2 + Math.sin(t * 1.8) * 0.04
    : wave
      ? -2.2 + Math.sin(t * 7) * 0.35
      : -0.15 + armSwing * 0.03;
  ctx.rotate(backAngle);
  ctx.fillStyle = pal.tunicShade;
  roundRect(ctx, -6, 0, 12, 42, 6);
  ctx.fill();
  // Cuff detail
  ctx.fillStyle = pal.trim;
  ctx.fillRect(-6, 35, 12, 3);
  ctx.fillStyle = pal.skinShade;
  ctx.beginPath();
  ctx.arc(0, 44, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Head & expressive face
  ctx.save();
  const headTilt =
    talkEnergy * 0.06 * Math.sin(t * 6) +
    (isWalking ? Math.sin(walkCycle) * 0.03 : 0) +
    (isDua ? -0.08 : 0);
  ctx.translate(0, -142);
  ctx.rotate(headTilt);

  // Back hijab drape if sister / mother / elder-woman / pilgrim-woman / shopper / kid-girl
  if (pal.headwear === 'hijab') {
    const hjGrad = ctx.createLinearGradient(-26, -24, 24, 38);
    hjGrad.addColorStop(0, pal.headwearColor);
    hjGrad.addColorStop(1, pal.headwearShade || pal.headwearColor);
    ctx.fillStyle = hjGrad;
    ctx.beginPath();
    ctx.ellipse(-2, 4, 27, 29, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-25, 4);
    ctx.lineTo(-29, 39);
    ctx.quadraticCurveTo(0, 49, 23, 33);
    ctx.lineTo(18, 8);
    ctx.closePath();
    ctx.fill();
  }

  // Neck
  ctx.fillStyle = pal.skinShade;
  ctx.fillRect(-6, 12, 12, 14);

  // Head shape with 3D spherical shading
  const headGrad = ctx.createRadialGradient(6, -6, 3, 0, 0, 26);
  headGrad.addColorStop(0, pal.skin);
  headGrad.addColorStop(1, pal.skinShade);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.ellipse(2, -2, 20, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Soft warm cheek blush for lively storybook appeal
  ctx.fillStyle = 'rgba(220, 115, 105, 0.16)';
  ctx.beginPath();
  ctx.ellipse(-5, 4, 4.5, 2.8, 0, 0, Math.PI * 2);
  ctx.ellipse(14, 4, 4.5, 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm phone/lantern glow reflecting on face
  if (holdingPhone || prop === 'lantern') {
    const faceGlow = ctx.createRadialGradient(20, 2, 1, 18, 0, 23);
    faceGlow.addColorStop(0, 'rgba(252, 224, 155, 0.36)');
    faceGlow.addColorStop(1, 'rgba(252, 224, 155, 0)');
    ctx.fillStyle = faceGlow;
    ctx.beginPath();
    ctx.arc(16, 0, 23, 0, Math.PI * 2);
    ctx.fill();
  }

  // Kufi cap OR layered scholar/vendor turban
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
  } else if (pal.headwear === 'turban') {
    ctx.fillStyle = pal.headwearColor;
    ctx.beginPath();
    ctx.ellipse(0, -18, 25, 16, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = pal.headwearShade || '#cbbca0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -17, 19, Math.PI * 1.08, Math.PI * 1.92);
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
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -4.2, 0.9, 0, Math.PI * 2);
    ctx.arc(12, -4.2, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }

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

  const mouthOpen = holdingPhone ? talkEnergy * 4.5 : 0;
  ctx.strokeStyle = '#6e362b';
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

  if (pal.headwear === 'hijab') {
    ctx.strokeStyle = 'rgba(255,244,225,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(4, -2, 20, -Math.PI * 0.85, Math.PI * 0.35);
    ctx.stroke();
  }

  ctx.restore(); // end head

  // Front arm (holding glowing guide phone, prop, dua palms, or waving)
  ctx.save();
  ctx.translate(14, -108);
  if (holdingPhone) {
    const gestureLift = -1.08 + Math.sin(t * 2.2) * 0.05 - talkEnergy * 0.12;
    ctx.rotate(gestureLift);
    ctx.fillStyle = pal.tunic;
    roundRect(ctx, -6, 0, 13, 46, 6);
    ctx.fill();
    ctx.fillStyle = pal.trim;
    ctx.fillRect(-6, 38, 13, 3);
    ctx.fillStyle = pal.skin;
    ctx.beginPath();
    ctx.arc(0, 46, 6.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(4, 48);
    ctx.rotate(1.0);

    const beam = ctx.createRadialGradient(18, -22, 4, 24, -24, 92);
    beam.addColorStop(0, 'rgba(252, 224, 155, 0.42)');
    beam.addColorStop(0.5, 'rgba(52, 211, 153, 0.18)');
    beam.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.arc(20, -22, 92, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(252, 224, 155, 0.22)';
    roundRect(ctx, -22, -52, 46, 70, 10);
    ctx.fill();
    ctx.fillStyle = '#071712';
    roundRect(ctx, -18, -48, 38, 62, 7);
    ctx.fill();
    ctx.strokeStyle = '#dfb15b';
    ctx.lineWidth = 2;
    ctx.stroke();

    drawPhoneMiniScreen(ctx, phoneSceneIdx, -14, -42, 30, 50, t);
    ctx.restore();
  } else {
    const frontAngle = isDua
      ? -1.25 + Math.sin(t * 1.8 + 0.5) * 0.04
      : prop === 'umbrella' || prop === 'lantern' || prop === 'kite' || prop === 'balloon'
        ? -0.82
        : prop === 'quran' || prop === 'book' || prop === 'tea' || prop === 'gift' || prop === 'phone'
          ? -0.68
          : wave
            ? -2.35 + Math.sin(t * 6.5) * 0.35
            : 0.18 - armSwing * 0.03 - nod * 0.35;
    ctx.rotate(frontAngle);
    ctx.fillStyle = pal.tunic;
    roundRect(ctx, -6, 0, 12, 42, 6);
    ctx.fill();
    ctx.fillStyle = pal.trim;
    ctx.fillRect(-6, 35, 12, 3);
    ctx.fillStyle = pal.skin;
    ctx.beginPath();
    ctx.arc(0, 44, 6.5, 0, Math.PI * 2);
    ctx.fill();

    if (prop === 'phone') {
      // Casual sister/friend smartphone glowing softly
      ctx.save();
      ctx.translate(2, 45);
      ctx.rotate(-frontAngle);
      ctx.fillStyle = '#071712';
      roundRect(ctx, -8, -14, 16, 26, 3);
      ctx.fill();
      ctx.fillStyle = '#85e3b3';
      roundRect(ctx, -6, -11, 12, 20, 2);
      ctx.fill();
      ctx.restore();
    } else if (prop !== 'none' && prop !== 'kite') {
      ctx.save();
      ctx.translate(0, 44);
      ctx.rotate(-frontAngle);
      drawHandheldProp(ctx, prop, t);
      ctx.restore();
    }
  }
  ctx.restore();

  ctx.restore();
}

// Wooden X-shaped Quran stand (Rahal) with softly glowing open Mushaf for Aliyah Memorize!
function drawRahalStand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  t: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Soft warm Quran light glow
  ctx.fillStyle = `rgba(252, 224, 155, ${0.14 + Math.sin(t * 2.4) * 0.04})`;
  ctx.beginPath();
  ctx.arc(0, -32, 34, 0, Math.PI * 2);
  ctx.fill();

  // Crossed dark walnut legs
  ctx.strokeStyle = '#6f4526';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(18, -32);
  ctx.moveTo(22, 0);
  ctx.lineTo(-18, -32);
  ctx.stroke();

  // Gold filigree highlight dot at pivot
  ctx.fillStyle = '#dfb15b';
  ctx.beginPath();
  ctx.arc(0, -16, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Open Mushaf pages resting on top
  ctx.fillStyle = '#145c42';
  ctx.beginPath();
  ctx.moveTo(-22, -30);
  ctx.lineTo(0, -24);
  ctx.lineTo(22, -30);
  ctx.lineTo(20, -24);
  ctx.lineTo(0, -18);
  ctx.lineTo(-20, -24);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fff9eb';
  ctx.beginPath();
  ctx.moveTo(-19, -31);
  ctx.lineTo(-1, -26);
  ctx.lineTo(-1, -38);
  ctx.lineTo(-18, -42);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(19, -31);
  ctx.lineTo(1, -26);
  ctx.lineTo(1, -38);
  ctx.lineTo(18, -42);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// Soaring diamond kite tied via live curved string to the kid's hand!
function drawFlyingKite(
  ctx: CanvasRenderingContext2D,
  handX: number,
  handY: number,
  t: number
) {
  const kx = handX + 58 + Math.sin(t * 1.4) * 26;
  const ky = handY - 210 + Math.cos(t * 1.8) * 18;
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 248, 232, 0.72)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(handX + 18, handY - 95, kx, ky + 24);
  ctx.stroke();

  // Flowing ribbon tail
  ctx.strokeStyle = '#fce09b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(kx, ky + 24);
  ctx.bezierCurveTo(
    kx - 14 + Math.sin(t * 6) * 8,
    ky + 46,
    kx + 18 + Math.cos(t * 5.2) * 10,
    ky + 68,
    kx + Math.sin(t * 4.5) * 14,
    ky + 90
  );
  ctx.stroke();

  // Kite diamond body
  ctx.translate(kx, ky);
  ctx.rotate(Math.sin(t * 1.8) * 0.16);
  ctx.fillStyle = '#e5bd67';
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(18, 0);
  ctx.lineTo(0, 24);
  ctx.lineTo(-18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c95c68';
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(18, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.moveTo(0, 24);
  ctx.lineTo(-18, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fff9eb';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(0, 24);
  ctx.moveTo(-18, 0);
  ctx.lineTo(18, 0);
  ctx.stroke();
  ctx.restore();
}

// Charming wooden Halal Marketplace stall prop for Chapter 6
export function drawMarketStall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  alpha: number,
  variant: 'goods' | 'tea' = 'goods'
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Back wooden poles
  ctx.fillStyle = '#4e3322';
  ctx.fillRect(-72, -162, 10, 162);
  ctx.fillRect(62, -162, 10, 162);

  // Striped awning canopy
  const stripes = 6;
  const awW = 164;
  const sW = awW / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle =
      variant === 'tea'
        ? i % 2 === 0
          ? '#8c4232'
          : '#f2e0ba'
        : i % 2 === 0
          ? '#145c42'
          : '#dfb15b';
    ctx.beginPath();
    ctx.moveTo(-82 + i * sW, -164);
    ctx.lineTo(-82 + (i + 1) * sW, -164);
    ctx.lineTo(-82 + (i + 1) * sW + (i === stripes - 1 ? 6 : 0), -134);
    ctx.arc(-82 + (i + 0.5) * sW, -134, sW / 2, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  }

  // Counter
  const counterGrad = ctx.createLinearGradient(-74, -64, 74, 0);
  counterGrad.addColorStop(0, '#6c4730');
  counterGrad.addColorStop(1, '#3f281a');
  ctx.fillStyle = counterGrad;
  roundRect(ctx, -74, -64, 148, 64, 6);
  ctx.fill();
  ctx.strokeStyle = '#dfb15b';
  ctx.lineWidth = 2;
  ctx.strokeRect(-68, -58, 136, 52);

  if (variant === 'tea') {
    // Gleaming brass tea samovar + tiny spice bowls
    ctx.fillStyle = '#e5bd67';
    ctx.beginPath();
    ctx.ellipse(-20, -82, 14, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-26, -106, 12, 8);
    ctx.fillStyle = '#b98b3c';
    ctx.fillRect(-30, -68, 20, 4);
    // Tiny cups
    [12, 28, 44].forEach((cx) => {
      ctx.fillStyle = '#fce8b2';
      roundRect(ctx, cx, -74, 9, 10, 2);
      ctx.fill();
    });
  } else {
    // Books, attar vials, gift box & glowing jar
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
    ctx.fillStyle = '#fce09b';
    ctx.beginPath();
    ctx.arc(38, -76, 9, 0, Math.PI * 2);
    ctx.fill();
  }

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
  glow.addColorStop(0, 'rgba(52, 211, 153, 0.38)');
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
  ctx.strokeStyle = 'rgba(252, 224, 155, 0.72)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(252, 224, 155, 0.42)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    const rx = Math.abs(Math.cos(t * 0.6 + (i * Math.PI) / 3)) * r;
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(2, rx), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.28, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

// Draws the entire lively everyday-life storytelling cast for all chapters!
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

  // Guide smoothly strolls along the garden walkway on the right side (x >= 625 so captions stay clear!)
  const walkDuration = 2.6;
  const walkProgress = clamp01(localT / walkDuration);
  const easedWalk = 1 - Math.pow(1 - walkProgress, 3);
  const startX = 635;
  const stopX = sceneIdx === 5 ? 812 : sceneIdx === 4 ? 792 : 806;

  const strollOffset =
    localT > walkDuration ? Math.sin((localT - walkDuration) * 0.65) * 18 : 0;
  const guideX = startX + (stopX - startX) * easedWalk + strollOffset;
  const pathCurveY = -Math.sin(clamp01((guideX - 580) / 620) * Math.PI) * 14;
  const guideY = groundY + pathCurveY;

  const isWalking =
    localT < walkDuration || Math.abs(Math.cos((localT - walkDuration) * 0.65)) > 0.72;
  const walkCycle = localT < walkDuration ? localT * 7.2 : localT * 4.2;

  // Warm lantern-lit ground spotlight beneath the active community
  const spot = ctx.createRadialGradient(990, groundY - 12, 24, 990, groundY - 12, 290);
  spot.addColorStop(0, 'rgba(252, 224, 155, 0.2)');
  spot.addColorStop(0.55, 'rgba(52, 211, 153, 0.08)');
  spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(620, groundY - 290, 660, 330);

  // Subtle background everyday passersby depth layer for rich living worlds
  const bgWalkX = 680 + ((t * 28) % 520);
  if (sceneIdx === 0) {
    // Distant worshipper walking to Fajr prayer carrying a rolled prayer mat
    drawCharacter(ctx, {
      role: 'youth-brother',
      x: bgWalkX,
      y: groundY - 78,
      scale: 0.64,
      facing: 1,
      isWalking: true,
      walkCycle: t * 5.8,
      t,
      prop: 'mat',
      dimAlpha: 0.76,
    });
  } else if (sceneIdx === 5) {
    // Second warm tea samovar stall on the left flank + bustling shopper behind
    drawMarketStall(ctx, 985, groundY - 48, 0.76, alpha * 0.96, 'tea');
    drawCharacter(ctx, {
      role: 'tea-vendor',
      x: 985,
      y: groundY - 46,
      scale: 0.78,
      facing: -1,
      t,
      prop: 'tea',
      nod: 0.4,
    });
    // Main artisan goods stall right side
    drawMarketStall(ctx, 1142, groundY - 8, 0.92, alpha, 'goods');
  } else if (sceneIdx === 6) {
    drawFloatingGlobe(ctx, 1018, groundY - 242, 36, t, alpha);
  }

  const nodAmount = localT > walkDuration * 0.55 ? 0.85 : 0.25;

  switch (sceneIdx) {
    case 0: {
      // CH 1: Everyday Worship — Fajr Dawn Garden
      // Seated elder on wooden bench counting glowing tasbih beads
      drawCharacter(ctx, {
        role: 'elder',
        x: 1144,
        y: groundY - 48,
        scale: 0.84,
        facing: -1,
        t,
        pose: 'sit',
        prop: 'tasbih',
        nod: 0.35,
      });
      // Sister raising hands peacefully in morning du'a
      drawCharacter(ctx, {
        role: 'friend-sister',
        x: 970,
        y: groundY - 24,
        scale: 0.92,
        facing: 1,
        t: t + 0.5,
        pose: 'dua',
      });
      // Traveler listening warmly with rolled prayer mat
      drawCharacter(ctx, {
        role: 'traveler',
        x: 1055,
        y: groundY - 4,
        scale: 1.04,
        facing: -1,
        t,
        prop: 'mat',
        nod: nodAmount,
      });
      break;
    }

    case 1: {
      // CH 2: Aliyah Memorize — Moonlit Quran Recitation Terrace!
      // Rising golden soundwaves above learners
      for (let ri = 0; ri < 3; ri++) {
        const rp = (t * 0.45 + ri / 3) % 1;
        ctx.save();
        ctx.strokeStyle = `rgba(252, 224, 155, ${(1 - rp) * 0.45})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(1025, groundY - 196, 18 + rp * 58, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();
        ctx.restore();
      }
      // Scholar standing warmly teaching
      drawCharacter(ctx, {
        role: 'scholar',
        x: 1152,
        y: groundY - 26,
        scale: 0.96,
        facing: -1,
        t,
        prop: 'quran',
        nod: 0.55,
      });
      // Two seated learners reciting from glowing wooden rahals!
      drawCharacter(ctx, {
        role: 'youth-brother',
        x: 988,
        y: groundY - 12,
        scale: 0.86,
        facing: 1,
        t: t + 0.3,
        pose: 'sit',
        nod: 0.9,
      });
      drawRahalStand(ctx, 1022, groundY - 16, 0.95, t);
      drawCharacter(ctx, {
        role: 'girl-reader',
        x: 1085,
        y: groundY - 8,
        scale: 0.88,
        facing: -1,
        t: t + 0.8,
        pose: 'sit',
        nod: 0.8,
      });
      drawRahalStand(ctx, 1054, groundY - 10, 0.82, t + 1);
      break;
    }

    case 2: {
      // CH 3: Footsteps to Makkah — Hajj, Umrah & Qibla
      // Distant pilgrim walking with white sun umbrella
      drawCharacter(ctx, {
        role: 'pilgrim-woman',
        x: 922 + Math.sin(t * 0.6) * 20,
        y: groundY - 34,
        scale: 0.86,
        facing: 1,
        isWalking: true,
        walkCycle: t * 4.2,
        t,
        prop: 'umbrella',
      });
      // Pilgrim paused peacefully raising hands in du'a facing the Kaaba
      drawCharacter(ctx, {
        role: 'pilgrim',
        x: 1148,
        y: groundY - 22,
        scale: 0.94,
        facing: -1,
        t: t + 0.4,
        pose: 'dua',
      });
      // Foreground pilgrim listening warmly holding du'a booklet
      drawCharacter(ctx, {
        role: 'pilgrim',
        x: 1044,
        y: groundY - 2,
        scale: 1.05,
        facing: -1,
        t,
        prop: 'book',
        nod: nodAmount,
      });
      break;
    }

    case 3: {
      // CH 4: NoorTalk Feed — Friends sharing tea & uplifting posts on a garden bench
      drawCharacter(ctx, {
        role: 'friend-brother',
        x: 1048,
        y: groundY - 14,
        scale: 0.92,
        facing: 1,
        t,
        pose: 'sit',
        prop: 'tea',
        nod: 0.6,
      });
      drawCharacter(ctx, {
        role: 'elder',
        x: 1118,
        y: groundY - 14,
        scale: 0.9,
        facing: -1,
        t: t + 0.5,
        pose: 'sit',
        prop: 'tea',
        nod: 0.75,
      });
      // Sister happily scrolling NoorTalk on her glowing phone
      drawCharacter(ctx, {
        role: 'friend-sister',
        x: 965,
        y: groundY - 2,
        scale: 0.96,
        facing: 1,
        t: t + 0.25,
        prop: 'phone',
        nod: nodAmount,
      });
      // Youth brother walking by smiling with a journal book
      drawCharacter(ctx, {
        role: 'youth-brother',
        x: 1196,
        y: groundY - 6,
        scale: 0.9,
        facing: -1,
        t: t + 0.9,
        prop: 'book',
        wave: localT > 1.5,
      });
      break;
    }

    case 4: {
      // CH 5: Kids Corner — Joyful Family Picnic, Flying Kite, Balloon & Storybook!
      // Father & mother watching happily by the picnic blanket
      drawCharacter(ctx, {
        role: 'father',
        x: 1106,
        y: groundY - 30,
        scale: 0.92,
        facing: -1,
        t,
        nod: nodAmount * 0.65,
      });
      drawCharacter(ctx, {
        role: 'mother',
        x: 1172,
        y: groundY - 26,
        scale: 0.9,
        facing: -1,
        t: t + 0.35,
        prop: 'tea',
        nod: nodAmount * 0.8,
      });
      // Kid boy joyfully flying a soaring diamond kite!
      const boyX = 955 + Math.sin(t * 1.1) * 14;
      const boyY = groundY + 4;
      drawCharacter(ctx, {
        role: 'kid-boy',
        x: boyX,
        y: boyY,
        scale: 0.96,
        facing: 1,
        t,
        prop: 'kite',
        nod: 1.1,
      });
      drawFlyingKite(ctx, boyX + 26, boyY - 82, t);
      // Young girl sitting on the picnic blanket reading an open colorful storybook
      drawCharacter(ctx, {
        role: 'girl-reader',
        x: 1034,
        y: groundY - 4,
        scale: 0.82,
        facing: -1,
        t: t + 0.6,
        pose: 'sit',
        prop: 'book',
        nod: 0.9,
      });
      // Cheerful little girl bouncing with a golden balloon!
      drawCharacter(ctx, {
        role: 'kid-girl',
        x: 1138,
        y: groundY + 8,
        scale: 0.92,
        facing: -1,
        t: t + 0.45,
        prop: 'balloon',
        nod: 1.25,
      });
      break;
    }

    case 5: {
      // CH 6: Halal Marketplace — Bustling Lantern Souq with Two Stalls & Shoppers!
      drawCharacter(ctx, {
        role: 'merchant',
        x: 1142,
        y: groundY - 8,
        scale: 0.96,
        facing: -1,
        t,
        prop: 'gift',
        nod: nodAmount,
      });
      drawCharacter(ctx, {
        role: 'woman-shopper',
        x: 1054,
        y: groundY + 4,
        scale: 0.94,
        facing: 1,
        t: t + 0.35,
        prop: 'basket',
        nod: 0.7,
      });
      // Brother strolling with a glowing brass lantern & gift box
      drawCharacter(ctx, {
        role: 'friend-brother',
        x: 924 + Math.sin(t * 0.7) * 14,
        y: groundY + 2,
        scale: 0.9,
        facing: 1,
        t: t + 0.8,
        prop: 'lantern',
        nod: 0.5,
      });
      break;
    }

    case 6: {
      // CH 7: One Global Ummah — Diverse International Community around the Glowing Globe!
      drawCharacter(ctx, {
        role: 'scholar',
        x: 926,
        y: groundY - 34,
        scale: 0.84,
        facing: 1,
        t: t + 0.2,
        prop: 'lantern',
      });
      drawCharacter(ctx, {
        role: 'global-friend',
        x: 998,
        y: groundY - 12,
        scale: 0.96,
        facing: -1,
        t,
        wave: true,
        nod: nodAmount,
      });
      drawCharacter(ctx, {
        role: 'woman-shopper',
        x: 1076,
        y: groundY - 18,
        scale: 0.92,
        facing: -1,
        t: t + 0.5,
        prop: 'gift',
      });
      drawCharacter(ctx, {
        role: 'friend-sister',
        x: 1152,
        y: groundY - 2,
        scale: 0.95,
        facing: -1,
        t: t + 0.7,
        wave: true,
        nod: nodAmount,
      });
      drawCharacter(ctx, {
        role: 'elder-woman',
        x: 1216,
        y: groundY - 22,
        scale: 0.86,
        facing: -1,
        t: t + 1.0,
        prop: 'tasbih',
      });
      break;
    }

    default: {
      // CH 8: Joyful Whole-Community Celebration & Free 1-Month Pass!
      drawCharacter(ctx, {
        role: 'elder',
        x: 940,
        y: groundY - 34,
        scale: 0.86,
        facing: 1,
        t,
        wave: true,
        nod: 0.7,
      });
      drawCharacter(ctx, {
        role: 'father',
        x: 1004,
        y: groundY - 22,
        scale: 0.92,
        facing: -1,
        t,
        nod: 0.85,
        wave: true,
      });
      drawCharacter(ctx, {
        role: 'mother',
        x: 1122,
        y: groundY - 22,
        scale: 0.91,
        facing: -1,
        t: t + 0.3,
        prop: 'lantern',
        nod: 0.9,
      });
      drawCharacter(ctx, {
        role: 'friend-sister',
        x: 1192,
        y: groundY - 26,
        scale: 0.88,
        facing: -1,
        t: t + 0.6,
        wave: true,
        nod: 0.8,
      });
      drawCharacter(ctx, {
        role: 'kid-boy',
        x: 1054,
        y: groundY + 6,
        scale: 0.96,
        facing: -1,
        t: t + 0.4,
        nod: 1.35,
        wave: true,
      });
      drawCharacter(ctx, {
        role: 'kid-girl',
        x: 1146,
        y: groundY + 8,
        scale: 0.9,
        facing: -1,
        t: t + 0.8,
        prop: 'balloon',
        nod: 1.25,
      });

      // Shimmering floating golden 1-MONTH FREE PASS ticket card with orbiting sparkles
      const floatCardY = groundY - 262 + Math.sin(t * 2.8) * 9;
      ctx.save();
      ctx.translate(998, floatCardY);
      ctx.rotate(Math.sin(t * 2.0) * 0.08);
      ctx.fillStyle = 'rgba(252, 224, 155, 0.28)';
      roundRect(ctx, -58, -32, 116, 64, 14);
      ctx.fill();
      ctx.fillStyle = '#dfb15b';
      roundRect(ctx, -50, -25, 100, 50, 9);
      ctx.fill();
      ctx.strokeStyle = '#fff5d4';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#07241a';
      ctx.font = '800 14px system-ui, -apple-system, sans-serif';
      ctx.fillText('1 MONTH', 0, -2);
      ctx.font = '700 11.5px system-ui, -apple-system, sans-serif';
      ctx.fillText('FREE PASS', 0, 14);
      // Orbiting sparkles around ticket
      for (let sp = 0; sp < 4; sp++) {
        const sa = t * 2.4 + (sp / 4) * Math.PI * 2;
        ctx.fillStyle = '#fff7da';
        ctx.beginPath();
        ctx.arc(Math.cos(sa) * 62, Math.sin(sa) * 34, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 8: {
      // QURAN RECITATION: Serene seated Qari reciting with family listening peacefully under lanterns
      // Soft glowing recitation arc waves radiating from the rahal
      for (let ri = 0; ri < 3; ri++) {
        const rp = (t * 0.4 + ri / 3) % 1;
        ctx.save();
        ctx.strokeStyle = `rgba(252, 224, 155, ${(1 - rp) * 0.5})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(1010, groundY - 120, 26 + rp * 74, -Math.PI * 0.92, -Math.PI * 0.08);
        ctx.stroke();
        ctx.restore();
      }

      // Seated Qari / Scholar reading aloud from illuminated Mushaf on wooden rahal
      drawCharacter(ctx, {
        role: 'scholar',
        x: 966,
        y: groundY - 10,
        scale: 0.96,
        facing: 1,
        t,
        pose: 'sit',
        nod: 0.85,
      });
      drawRahalStand(ctx, 1008, groundY - 12, 1.05, t);

      // Gentle brass lantern glowing beside the rahal
      ctx.save();
      ctx.fillStyle = 'rgba(252, 224, 155, 0.18)';
      ctx.beginPath();
      ctx.arc(925, groundY - 26, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dfb15b';
      ctx.fillRect(919, groundY - 18, 12, 18);
      ctx.fillStyle = '#fff5cf';
      ctx.fillRect(921, groundY - 15, 8, 11);
      ctx.restore();

      // Elder woman listening peacefully with tasbih
      drawCharacter(ctx, {
        role: 'elder-woman',
        x: 1094,
        y: groundY - 14,
        scale: 0.9,
        facing: -1,
        t: t + 0.5,
        pose: 'sit',
        prop: 'tasbih',
        nod: 0.55,
      });

      // Young reader holding a mushaf beside her mother
      drawCharacter(ctx, {
        role: 'girl-reader',
        x: 1152,
        y: groundY - 4,
        scale: 0.86,
        facing: -1,
        t: t + 0.9,
        pose: 'sit',
        nod: 0.72,
      });

      // Father standing warmly behind with his Quran listening quietly
      drawCharacter(ctx, {
        role: 'father',
        x: 1178,
        y: groundY - 34,
        scale: 0.92,
        facing: -1,
        t: t + 0.25,
        prop: 'quran',
        nod: 0.45,
      });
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
