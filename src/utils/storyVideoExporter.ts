import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import { CINEMA_SCENES, type NarratorStyle } from '../data/storyScenes';
import { MUSLIM_HABIBI_APP_ICON } from '../navigation';
import { drawChapterCast, drawCharacter } from './storyCharacterStage';
import { buildStaticSceneBackdrop, drawAnimatedSceneOverlays } from './storyGardenScene';

export interface VideoExportProgress {
  phase: 'preparing' | 'rendering' | 'encoding' | 'done';
  percent: number;
  currentScene: number;
  totalScenes: number;
  label: string;
}

export interface VideoExportOptions {
  style: NarratorStyle;
  includeAmbientPad: boolean;
  customMusicFile?: File | null;
  musicVolume?: number; // 0..1, defaults to 0.34 (ducked to 0.16 during speech)
  signal?: AbortSignal;
  onProgress?: (progress: VideoExportProgress) => void;
}

export interface VideoExportResult {
  blob: Blob;
  filename: string;
  mimeType: string;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Projected {
  x: number;
  y: number;
  scale: number;
  z: number;
}

// ---------------------------------------------------------------------------
// Elastic & Bounce Easing Curves
// ---------------------------------------------------------------------------
function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeOutBack(t: number, overshoot = 1.70158): number {
  const x = clamp01(t);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2);
}

function easeOutBounce(t: number): number {
  let x = clamp01(t);
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) {
    return n1 * x * x;
  } else if (x < 2 / d1) {
    x -= 1.5 / d1;
    return n1 * x * x + 0.75;
  } else if (x < 2.5 / d1) {
    x -= 2.25 / d1;
    return n1 * x * x + 0.9375;
  } else {
    x -= 2.625 / d1;
    return n1 * x * x + 0.984375;
  }
}

function wordPopBounce(progress: number): number {
  // Smooth juicy pop: 0 -> 1.18 -> 1.0 over word duration
  const p = clamp01(progress);
  if (p < 0.32) {
    return 1 + 0.19 * easeOutBack(p / 0.32, 2.2);
  }
  return 1.19 - 0.19 * easeOutCubic((p - 0.32) / 0.68);
}

// ---------------------------------------------------------------------------
// Lightweight 3D Projection Math (zero WebGL taint, crisp 2D+3D compositing)
// ---------------------------------------------------------------------------
function rotate3D(p: Vec3, rx: number, ry: number, rz: number): Vec3 {
  // Rotate around X
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const y1 = p.y * cx - p.z * sx;
  const z1 = p.y * sx + p.z * cx;

  // Rotate around Y
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  const x2 = p.x * cy + z1 * sy;
  const z2 = -p.x * sy + z1 * cy;

  // Rotate around Z
  const cz = Math.cos(rz);
  const sz = Math.sin(rz);
  return {
    x: x2 * cz - y1 * sz,
    y: x2 * sz + y1 * cz,
    z: z2,
  };
}

function project3D(
  p: Vec3,
  centerX: number,
  centerY: number,
  fov = 560,
  cameraZ = 520
): Projected {
  const denom = Math.max(40, cameraZ + p.z);
  const scale = fov / denom;
  return {
    x: centerX + p.x * scale,
    y: centerY + p.y * scale,
    scale,
    z: p.z,
  };
}

// Build vertices for an 8-pointed Rub el Hizb star prism
function createOctagramVertices(outerR: number, innerR: number, depth: number) {
  const points = 16;
  const front: Vec3[] = [];
  const back: Vec3[] = [];
  for (let i = 0; i < points; i++) {
    const angle = (i * Math.PI * 2) / points - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    front.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r, z: -depth / 2 });
    back.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r, z: depth / 2 });
  }
  return { front, back };
}

function draw3DExtrudedStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  depth: number,
  rx: number,
  ry: number,
  rz: number,
  alpha: number,
  pulseScale = 1
) {
  const scaledOuter = outerR * pulseScale;
  const innerR = scaledOuter * 0.68;
  const { front, back } = createOctagramVertices(scaledOuter, innerR, depth * pulseScale);

  const pf = front.map((v) => project3D(rotate3D(v, rx, ry, rz), cx, cy));
  const pb = back.map((v) => project3D(rotate3D(v, rx, ry, rz), cx, cy));

  ctx.save();
  ctx.globalAlpha = alpha;

  // Draw metallic extruded side quads sorted back-to-front by average Z
  const quads: Array<{ idx: number; avgZ: number }> = [];
  for (let i = 0; i < pf.length; i++) {
    const next = (i + 1) % pf.length;
    const avgZ = (pf[i].z + pf[next].z + pb[i].z + pb[next].z) / 4;
    quads.push({ idx: i, avgZ });
  }
  quads.sort((a, b) => b.avgZ - a.avgZ);

  for (const q of quads) {
    const i = q.idx;
    const n = (i + 1) % pf.length;
    const shade = clamp01(0.28 + ((160 - q.avgZ) / 320) * 0.62);
    const rCol = Math.round(135 + shade * 115);
    const gCol = Math.round(98 + shade * 115);
    const bCol = Math.round(35 + shade * 70);

    ctx.beginPath();
    ctx.moveTo(pf[i].x, pf[i].y);
    ctx.lineTo(pf[n].x, pf[n].y);
    ctx.lineTo(pb[n].x, pb[n].y);
    ctx.lineTo(pb[i].x, pb[i].y);
    ctx.closePath();
    ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, 0.42)`;
    ctx.fill();
    ctx.strokeStyle = `rgba(252, 224, 155, ${0.22 + shade * 0.35})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Determine front/back ordering for faces
  const frontAvgZ = pf.reduce((s, p) => s + p.z, 0) / pf.length;
  const backAvgZ = pb.reduce((s, p) => s + p.z, 0) / pb.length;
  const faces =
    frontAvgZ < backAvgZ
      ? [
          { pts: pb, isFront: false },
          { pts: pf, isFront: true },
        ]
      : [
          { pts: pf, isFront: true },
          { pts: pb, isFront: false },
        ];

  for (const face of faces) {
    ctx.beginPath();
    face.pts.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    const grad = ctx.createLinearGradient(
      cx - scaledOuter,
      cy - scaledOuter,
      cx + scaledOuter,
      cy + scaledOuter
    );
    if (face.isFront) {
      grad.addColorStop(0, 'rgba(252, 224, 155, 0.24)');
      grad.addColorStop(0.5, 'rgba(223, 177, 91, 0.14)');
      grad.addColorStop(1, 'rgba(52, 211, 153, 0.18)');
    } else {
      grad.addColorStop(0, 'rgba(20, 74, 56, 0.28)');
      grad.addColorStop(1, 'rgba(223, 177, 91, 0.08)');
    }
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = face.isFront
      ? 'rgba(252, 224, 155, 0.85)'
      : 'rgba(223, 177, 91, 0.35)';
    ctx.lineWidth = face.isFront ? 2.2 : 1.2;
    ctx.stroke();
  }

  // Inner glowing geometric center ring
  const centerProj = project3D(rotate3D({ x: 0, y: 0, z: -depth * 0.6 }, rx, ry, rz), cx, cy);
  const coreGlow = ctx.createRadialGradient(
    centerProj.x,
    centerProj.y,
    0,
    centerProj.x,
    centerProj.y,
    scaledOuter * 0.55
  );
  coreGlow.addColorStop(0, 'rgba(252, 224, 155, 0.45)');
  coreGlow.addColorStop(0.5, 'rgba(52, 211, 153, 0.14)');
  coreGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(centerProj.x, centerProj.y, scaledOuter * 0.55, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function draw3DAstrolabeRings(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  t: number,
  alpha: number,
  pulse = 1
) {
  const rings = [
    { rx: 0.95 + Math.sin(t * 0.5) * 0.22, ry: t * 0.55, rz: 0.35, color: '252, 224, 155', rMul: 1.0 },
    { rx: -0.78, ry: -t * 0.42 + 1.2, rz: Math.sin(t * 0.4) * 0.3, color: '133, 227, 179', rMul: 1.2 },
    { rx: 1.28 + Math.cos(t * 0.35) * 0.15, ry: t * 0.28 + 2.1, rz: -0.55, color: '223, 177, 91', rMul: 1.42 },
  ];

  const segments = 64;
  ctx.save();
  for (let ri = 0; ri < rings.length; ri++) {
    const ring = rings[ri];
    const r = radius * ring.rMul * pulse;
    const pts: Projected[] = [];
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const p3 = rotate3D({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: 0 }, ring.rx, ring.ry, ring.rz);
      pts.push(project3D(p3, cx, cy));
    }

    for (let i = 0; i < segments; i++) {
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const depthFade = clamp01(0.2 + ((200 - (p1.z + p2.z) * 0.5) / 400) * 0.72);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.strokeStyle = `rgba(${ring.color}, ${depthFade * 0.65 * alpha})`;
      ctx.lineWidth = (1.1 + depthFade * 1.9) * clamp01(p1.scale);
      ctx.stroke();
    }

    // Glowing orbiting pearl bead on each 3D ring
    const beadAngle = t * (1.1 + ri * 0.35) + ri * 2.1;
    const bead3D = rotate3D(
      { x: Math.cos(beadAngle) * r, y: Math.sin(beadAngle) * r, z: 0 },
      ring.rx,
      ring.ry,
      ring.rz
    );
    const beadP = project3D(bead3D, cx, cy);
    const br = (5 + ri * 1.2) * beadP.scale;
    const bg = ctx.createRadialGradient(beadP.x, beadP.y, 0, beadP.x, beadP.y, br * 3.4);
    bg.addColorStop(0, `rgba(255, 248, 220, ${0.95 * alpha})`);
    bg.addColorStop(0.35, `rgba(${ring.color}, ${0.55 * alpha})`);
    bg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(beadP.x, beadP.y, br * 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function draw3DPerspectiveFloor(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  alpha: number
) {
  const horizonY = h * 0.56;
  ctx.save();
  ctx.globalAlpha = alpha;

  // Soft horizon glow band
  const hg = ctx.createLinearGradient(0, horizonY - 90, 0, h);
  hg.addColorStop(0, 'rgba(52, 211, 153, 0)');
  hg.addColorStop(0.32, 'rgba(223, 177, 91, 0.12)');
  hg.addColorStop(1, 'rgba(3, 12, 9, 0.65)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, horizonY - 90, w, h - (horizonY - 90));

  // Perspective converging radial lines
  ctx.strokeStyle = 'rgba(223, 177, 91, 0.16)';
  ctx.lineWidth = 1.2;
  const cols = 14;
  for (let i = -cols; i <= cols; i++) {
    const bottomX = w / 2 + i * 118;
    ctx.beginPath();
    ctx.moveTo(w / 2 + i * 12, horizonY);
    ctx.lineTo(bottomX, h + 10);
    ctx.stroke();
  }

  // Advancing horizontal depth bars
  const rows = 9;
  const speed = (t * 0.65) % 1;
  for (let i = 0; i < rows; i++) {
    const depth = (i + speed) / rows;
    const curved = Math.pow(depth, 2.2);
    const y = horizonY + curved * (h - horizonY);
    ctx.strokeStyle = `rgba(252, 224, 155, ${0.04 + curved * 0.22})`;
    ctx.lineWidth = 1 + curved * 1.4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.restore();
}

function drawRoundedRectPath(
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

function drawAudioWaveBars(
  ctx: CanvasRenderingContext2D,
  x: number,
  yBottom: number,
  width: number,
  freqData: Uint8Array,
  alpha: number,
  t: number
) {
  const barCount = 32;
  const gap = 5;
  const barW = (width - gap * (barCount - 1)) / barCount;

  ctx.save();
  ctx.globalAlpha = alpha;
  for (let i = 0; i < barCount; i++) {
    // Mirror spectrum gently so wave peaks symmetrically like a sanctuary arch
    const mirrorIdx = i < barCount / 2 ? i : barCount - 1 - i;
    const bin = Math.min(freqData.length - 1, Math.floor(mirrorIdx * 2.2) + 2);
    const raw = (freqData[bin] || 0) / 255;
    const idle = 0.08 + 0.06 * Math.sin(t * 3.8 + i * 0.45);
    const amp = Math.max(idle, raw * 0.95);
    const h = 5 + amp * 34;
    const bx = x + i * (barW + gap);
    const by = yBottom - h;

    const bg = ctx.createLinearGradient(0, by, 0, yBottom);
    bg.addColorStop(0, '#fce09b');
    bg.addColorStop(0.55, '#dfb15b');
    bg.addColorStop(1, 'rgba(52, 211, 153, 0.55)');
    ctx.fillStyle = bg;
    drawRoundedRectPath(ctx, bx, by, barW, h, barW / 2);
    ctx.fill();
  }
  ctx.restore();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function pickBestMimeType(): { mimeType: string; ext: string } {
  // Prefer hardware-accelerated H.264 / VP8 over heavy software VP9 for zero-freeze 1080p recording
  const candidates = [
    { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
    { mimeType: 'video/mp4', ext: 'mp4' },
    { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mimeType: 'video/webm', ext: 'webm' },
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: 'video/webm', ext: 'webm' };
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// Splits chapter words into natural, readable 11-13 word caption beats so EVERY word is seen clearly
interface CaptionPage {
  startWord: number;
  endWord: number; // exclusive
  words: string[];
}

function buildCaptionPages(words: string[], maxWordsPerPage = 12): CaptionPage[] {
  const pages: CaptionPage[] = [];
  let start = 0;
  while (start < words.length) {
    let end = Math.min(words.length, start + maxWordsPerPage);
    // Prefer breaking cleanly right after a sentence/clause punctuation mark near the end of chunk
    if (end < words.length) {
      for (let k = end - 1; k >= Math.max(start + 6, end - 5); k--) {
        if (/[.!?…,;—]$/.test(words[k])) {
          end = k + 1;
          break;
        }
      }
    }
    pages.push({ startWord: start, endWord: end, words: words.slice(start, end) });
    start = end;
  }
  return pages;
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function fillSynthSpectrum(out: Uint8Array, energy: number, t: number): void {
  const e = clamp01(energy);
  for (let i = 0; i < out.length; i++) {
    const pos = i / Math.max(1, out.length - 1);
    const waveA = 0.55 + 0.45 * Math.sin(t * 7.2 + i * 0.42);
    const waveB = 0.55 + 0.45 * Math.cos(t * 11.4 - i * 0.28);
    const tilt = Math.max(0.22, 1 - pos * 0.65);
    const val = (0.1 + e * 0.9) * (0.42 + 0.58 * waveA * waveB) * tilt;
    out[i] = Math.min(255, Math.max(0, Math.round(val * 255)));
  }
}

interface TimelineEntry {
  sceneIdx: number;
  start: number;
  audioStart: number;
  audioEnd: number;
  end: number;
}

interface MixedAudioResult {
  buffer: AudioBuffer;
  frameEnergies: Float32Array;
  speechEnergies: Float32Array;
  totalFrames: number;
}

function computeSpeechEnvelope(
  sceneBuffers: AudioBuffer[],
  timeline: TimelineEntry[],
  totalFrames: number,
  fps: number
): Float32Array {
  const out = new Float32Array(totalFrames);
  let smooth = 0;
  for (let fi = 0; fi < totalFrames; fi++) {
    const t = fi / fps;
    const entry = timeline.find((e) => t >= e.audioStart && t < e.audioEnd);
    let target = 0;
    if (entry) {
      const buf = sceneBuffers[entry.sceneIdx];
      const sr = buf.sampleRate;
      const startSample = Math.max(0, Math.floor((t - entry.audioStart) * sr));
      const win = Math.max(1, Math.floor(sr / fps));
      const endSample = Math.min(buf.length, startSample + win);
      const ch = buf.getChannelData(0);
      let sumSq = 0;
      const count = Math.max(1, endSample - startSample);
      for (let s = startSample; s < endSample; s++) {
        const v = ch[s];
        sumSq += v * v;
      }
      const rms = Math.sqrt(sumSq / count);
      target = clamp01(rms * 4.4);
    }
    smooth += (target - smooth) * 0.36;
    out[fi] = smooth;
  }
  return out;
}

function computeMixedEnvelope(buffer: AudioBuffer, totalFrames: number, fps: number): Float32Array {
  const out = new Float32Array(totalFrames);
  const sr = buffer.sampleRate;
  const ch0 = buffer.getChannelData(0);
  const ch1 = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : ch0;
  let smooth = 0;
  for (let fi = 0; fi < totalFrames; fi++) {
    const startSample = Math.min(buffer.length, Math.floor((fi * sr) / fps));
    const endSample = Math.min(buffer.length, Math.floor(((fi + 1) * sr) / fps));
    const count = Math.max(1, endSample - startSample);
    let sumSq = 0;
    for (let s = startSample; s < endSample; s++) {
      const m = 0.5 * (ch0[s] + ch1[s]);
      sumSq += m * m;
    }
    const rms = Math.sqrt(sumSq / count);
    const target = clamp01(rms * 4.0);
    smooth += (target - smooth) * 0.34;
    out[fi] = smooth;
  }
  return out;
}

async function renderMixedAudioOffline(params: {
  sceneBuffers: AudioBuffer[];
  customMusicBuffer: AudioBuffer | null;
  includeAmbientPad: boolean;
  musicVolume: number;
  timeline: TimelineEntry[];
  introSec: number;
  outroSec: number;
  totalDuration: number;
  fps: number;
  sampleRate: number;
}): Promise<MixedAudioResult> {
  const {
    sceneBuffers,
    customMusicBuffer,
    includeAmbientPad,
    musicVolume,
    timeline,
    introSec,
    outroSec,
    totalDuration,
    fps,
    sampleRate,
  } = params;

  const totalFrames = Math.ceil(totalDuration * fps);
  const totalSamples = Math.ceil((totalDuration + 0.05) * sampleRate);
  const mixCtx = new OfflineAudioContext(2, totalSamples, sampleRate);

  const masterGain = mixCtx.createGain();
  masterGain.gain.value = 1.0;
  masterGain.connect(mixCtx.destination);

  // Optional serene built-in ambient harmonic pad (ducked cleanly during narration)
  if (includeAmbientPad && !customMusicBuffer) {
    const padGain = mixCtx.createGain();
    padGain.gain.setValueAtTime(0.001, 0);
    padGain.gain.linearRampToValueAtTime(0.068, 1.8);
    padGain.gain.linearRampToValueAtTime(0.032, introSec + 0.5);
    padGain.gain.setValueAtTime(0.032, Math.max(introSec + 0.6, totalDuration - outroSec - 0.5));
    padGain.gain.linearRampToValueAtTime(0.062, Math.max(introSec + 0.8, totalDuration - outroSec + 0.6));
    padGain.gain.exponentialRampToValueAtTime(0.0005, totalDuration);
    padGain.connect(masterGain);

    // Warm D-major pentatonic harmonic bed
    const pitches = [73.42, 110.0, 146.83, 185.0, 220.0];
    pitches.forEach((freq) => {
      const osc = mixCtx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, 0);
      osc.connect(padGain);
      osc.start(0);
      osc.stop(totalDuration);
    });
  }

  // Optional user-supplied theme song (looped, 16% intro/outro, ducked to 8% during narration)
  if (customMusicBuffer) {
    const musicSource = mixCtx.createBufferSource();
    musicSource.buffer = customMusicBuffer;
    musicSource.loop = true;

    const musicGain = mixCtx.createGain();
    const baseVol = Math.max(0.02, Math.min(0.6, musicVolume));
    const duckVol = Math.max(0.015, Math.min(baseVol * 0.5, 0.12));

    musicGain.gain.setValueAtTime(0.001, 0);
    musicGain.gain.linearRampToValueAtTime(baseVol, 1.2);
    musicGain.gain.linearRampToValueAtTime(duckVol, introSec + 0.3);
    musicGain.gain.setValueAtTime(duckVol, Math.max(introSec + 0.5, totalDuration - outroSec - 0.2));
    musicGain.gain.linearRampToValueAtTime(baseVol, Math.max(introSec + 0.7, totalDuration - outroSec + 0.8));
    musicGain.gain.linearRampToValueAtTime(0.001, totalDuration);

    musicSource.connect(musicGain);
    musicGain.connect(masterGain);
    musicSource.start(0);
    musicSource.stop(totalDuration);
  }

  // Schedule each studio narration chapter WAV at its exact offset
  timeline.forEach((entry) => {
    const src = mixCtx.createBufferSource();
    src.buffer = sceneBuffers[entry.sceneIdx];
    src.connect(masterGain);
    src.start(entry.audioStart);
  });

  const buffer = await mixCtx.startRendering();
  const frameEnergies = computeMixedEnvelope(buffer, totalFrames, fps);
  const speechEnergies = computeSpeechEnvelope(sceneBuffers, timeline, totalFrames, fps);

  return {
    buffer,
    frameEnergies,
    speechEnergies,
    totalFrames,
  };
}

interface WebCodecsSupportResult {
  supported: boolean;
  videoConfig: VideoEncoderConfig | null;
  audioConfig: AudioEncoderConfig | null;
}

async function detectWebCodecsMp4Support(
  width: number,
  height: number,
  fps: number,
  sampleRate: number
): Promise<WebCodecsSupportResult> {
  if (
    typeof VideoEncoder === 'undefined' ||
    typeof AudioEncoder === 'undefined' ||
    typeof VideoFrame === 'undefined' ||
    typeof AudioData === 'undefined'
  ) {
    return { supported: false, videoConfig: null, audioConfig: null };
  }

  const audioCandidates: AudioEncoderConfig[] = [
    {
      codec: 'mp4a.40.2',
      numberOfChannels: 2,
      sampleRate,
      bitrate: 128_000,
    },
    {
      codec: 'mp4a.40.2',
      numberOfChannels: 2,
      sampleRate,
      bitrate: 96_000,
    },
  ];

  let supportedAudio: AudioEncoderConfig | null = null;
  for (const cfg of audioCandidates) {
    try {
      const check = await AudioEncoder.isConfigSupported(cfg);
      if (check.supported) {
        supportedAudio = check.config || cfg;
        break;
      }
    } catch {
      // Try next AAC config
    }
  }
  if (!supportedAudio) {
    return { supported: false, videoConfig: null, audioConfig: null };
  }

  const h264Codecs = ['avc1.640028', 'avc1.4d0028', 'avc1.42002a', 'avc1.42E028'];
  let supportedVideo: VideoEncoderConfig | null = null;
  for (const codec of h264Codecs) {
    const variants: VideoEncoderConfig[] = [
      {
        codec,
        width,
        height,
        bitrate: 4_500_000,
        bitrateMode: 'variable',
        framerate: fps,
        latencyMode: 'quality',
        avc: { format: 'avc' },
      },
      {
        codec,
        width,
        height,
        bitrate: 4_200_000,
        framerate: fps,
        avc: { format: 'avc' },
      },
    ];
    for (const cfg of variants) {
      try {
        const check = await VideoEncoder.isConfigSupported(cfg);
        if (check.supported) {
          supportedVideo = { ...(check.config || cfg), avc: { format: 'avc' } };
          break;
        }
      } catch {
        // Try next H.264 profile/variant
      }
    }
    if (supportedVideo) break;
  }

  if (!supportedVideo) {
    return { supported: false, videoConfig: null, audioConfig: null };
  }

  return {
    supported: true,
    videoConfig: supportedVideo,
    audioConfig: supportedAudio,
  };
}

interface Particle3D {
  x: number;
  y: number;
  z: number;
  r: number;
  speedY: number;
  spin: number;
  phase: number;
  isDiamond: boolean;
}

export async function exportAnimatedStoryVideo(
  options: VideoExportOptions
): Promise<VideoExportResult> {
  const {
    style,
    includeAmbientPad,
    customMusicFile = null,
    musicVolume = 0.34,
    signal,
    onProgress,
  } = options;

  const W = 1280;
  const H = 720;
  const OUTPUT_W = 1920;
  const OUTPUT_H = 1080;
  const SCALE_X = OUTPUT_W / W;
  const SCALE_Y = OUTPUT_H / H;
  const FPS = 30;
  const SAMPLE_RATE = 48000;
  const FRAME_DURATION_US = Math.round(1_000_000 / FPS);

  const canvas = document.createElement('canvas');
  canvas.width = OUTPUT_W;
  canvas.height = OUTPUT_H;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    throw new Error('Could not initialize 1080p video renderer.');
  }

  // Wait for custom web fonts (display & Arabic) before rendering frame 1
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback system fonts if font loading fails
    }
  }

  if (typeof OfflineAudioContext === 'undefined') {
    throw new Error('Audio mixing is not supported in this browser. Try Chrome, Edge, or Firefox.');
  }

  onProgress?.({
    phase: 'preparing',
    percent: 4,
    currentScene: 0,
    totalScenes: CINEMA_SCENES.length,
    label: 'Loading 1080p storybook scenes…',
  });

  const iconImg = await loadImage(MUSLIM_HABIBI_APP_ICON);

  // Pre-render all bespoke static scene backdrops ONCE for blazing-fast 1080p rendering
  const introBackdrop = buildStaticSceneBackdrop(-1, W, H);
  const chapterBackdrops = CINEMA_SCENES.map((_, idx) => buildStaticSceneBackdrop(idx, W, H));

  if (signal?.aborted) throw new Error('Export cancelled.');

  // Decode all chapter WAVs using a lightweight OfflineAudioContext (zero live hardware lock)
  const decodeCtx = new OfflineAudioContext(1, 1, SAMPLE_RATE);
  const sceneBuffers: AudioBuffer[] = [];
  for (let i = 0; i < CINEMA_SCENES.length; i++) {
    if (signal?.aborted) throw new Error('Export cancelled.');
    const scene = CINEMA_SCENES[i];
    onProgress?.({
      phase: 'preparing',
      percent: 8 + Math.round(((i + 1) / CINEMA_SCENES.length) * 24),
      currentScene: i + 1,
      totalScenes: CINEMA_SCENES.length,
      label: `Preparing chapter ${i + 1} of ${CINEMA_SCENES.length} studio audio…`,
    });

    const fetchChapterAudioBytes = async (sceneId: number): Promise<ArrayBuffer> => {
      const candidates = [
        `/story-audio/scene-${sceneId}-${encodeURIComponent(style)}.mp3`,
        `/api/story/audio/${sceneId}?style=${encodeURIComponent(style)}`,
        `/story-audio/scene-${sceneId}-storyteller.mp3`,
      ];
      let lastErrMsg = `Could not load narration audio for chapter ${sceneId}.`;
      for (const candidateUrl of candidates) {
        try {
          const r = await fetch(candidateUrl);
          const ct = (r.headers.get('content-type') || '').toLowerCase();
          if (r.ok && !ct.includes('text/html')) {
            const buf = await r.arrayBuffer();
            if (buf.byteLength > 1000) return buf;
          } else if (!r.ok && candidateUrl.startsWith('/api/')) {
            const errBody = (await r.json().catch(() => null)) as { error?: string } | null;
            if (errBody?.error) lastErrMsg = errBody.error;
          }
        } catch {
          // Try next candidate
        }
      }
      throw new Error(lastErrMsg);
    };

    const arrayBuf = await fetchChapterAudioBytes(scene.id);
    const decoded = await decodeCtx.decodeAudioData(arrayBuf.slice(0));
    sceneBuffers.push(decoded);
  }

  // Optional custom user music file
  let customMusicBuffer: AudioBuffer | null = null;
  if (customMusicFile) {
    onProgress?.({
      phase: 'preparing',
      percent: 34,
      currentScene: CINEMA_SCENES.length,
      totalScenes: CINEMA_SCENES.length,
      label: 'Blending your theme song audio…',
    });
    const musicBytes = await customMusicFile.arrayBuffer();
    customMusicBuffer = await decodeCtx.decodeAudioData(musicBytes.slice(0));
  }

  if (signal?.aborted) throw new Error('Export cancelled.');

  // Compute exact chapter timeline (brisk intro + 8 chapters + outro)
  const INTRO_SEC = 1.9;
  const SCENE_GAP_SEC = 0.32;
  const OUTRO_SEC = 2.2;

  const timeline: TimelineEntry[] = [];
  let cursor = INTRO_SEC;
  for (let i = 0; i < CINEMA_SCENES.length; i++) {
    const dur = sceneBuffers[i].duration;
    const start = cursor;
    const audioStart = start + 0.12;
    const audioEnd = audioStart + dur;
    const end = audioEnd + SCENE_GAP_SEC;
    timeline.push({ sceneIdx: i, start, audioStart, audioEnd, end });
    cursor = end;
  }
  const TOTAL_DURATION = cursor + OUTRO_SEC;

  // Render full mixed 48kHz stereo soundtrack offline (takes < 1 second, zero clock drift)
  onProgress?.({
    phase: 'preparing',
    percent: 36,
    currentScene: CINEMA_SCENES.length,
    totalScenes: CINEMA_SCENES.length,
    label: 'Mastering stereo soundtrack…',
  });

  const mixedAudio = await renderMixedAudioOffline({
    sceneBuffers,
    customMusicBuffer,
    includeAmbientPad,
    musicVolume,
    timeline,
    introSec: INTRO_SEC,
    outroSec: OUTRO_SEC,
    totalDuration: TOTAL_DURATION,
    fps: FPS,
    sampleRate: SAMPLE_RATE,
  });

  if (signal?.aborted) throw new Error('Export cancelled.');

  // Deterministic 3D floating golden orbs & faceted diamond sparkles across depth
  const rand = seededRandom(202607);
  const particles: Particle3D[] = Array.from({ length: 68 }, (_, idx) => ({
    x: (rand() - 0.5) * 1450,
    y: (rand() - 0.5) * 860,
    z: (rand() - 0.5) * 460,
    r: 2.2 + rand() * 4.4,
    speedY: 22 + rand() * 38,
    spin: (rand() - 0.5) * 2.2,
    phase: rand() * Math.PI * 2,
    isDiamond: idx % 3 === 0,
  }));

  const draw3DParticles = (t: number, energy: number, alpha = 1) => {
    ctx.save();
    const sorted = particles
      .map((p) => {
        const yWrapped = (((p.y - t * p.speedY + 430) % 860) + 860) % 860 - 430;
        const xDrift = p.x + Math.sin(t * 0.65 + p.phase) * 32;
        const zOrbit = p.z + Math.cos(t * 0.5 + p.phase) * 44;
        const proj = project3D({ x: xDrift, y: yWrapped, z: zOrbit }, W / 2, H / 2);
        return { p, proj };
      })
      .sort((a, b) => b.proj.z - a.proj.z);

    for (const { p, proj } of sorted) {
      const depthAlpha = clamp01(0.18 + ((260 - proj.z) / 520) * 0.62) * alpha;
      const size = p.r * proj.scale * (1 + energy * 0.35);
      if (size < 0.8) continue;

      if (p.isDiamond) {
        ctx.save();
        ctx.translate(proj.x, proj.y);
        ctx.rotate(t * p.spin + p.phase);
        ctx.fillStyle = `rgba(252, 224, 155, ${depthAlpha * 0.9})`;
        ctx.beginPath();
        ctx.moveTo(0, -size * 1.4);
        ctx.lineTo(size * 0.95, 0);
        ctx.lineTo(0, size * 1.4);
        ctx.lineTo(-size * 0.95, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.fillStyle = `rgba(223, 177, 91, ${depthAlpha * 0.24})`;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, size * 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(255, 244, 200, ${depthAlpha * 0.9})`;
        ctx.beginPath();
        ctx.arc(proj.x, proj.y, size * 0.95, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  };

  const draw3DFlipEmblem = (
    cx: number,
    cy: number,
    size: number,
    t: number,
    bounceScale: number,
    tiltAngle: number,
    energy: number,
    alpha: number
  ) => {
    if (!iconImg) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy);

    const floatY = Math.sin(t * 2.2) * 8;
    ctx.translate(0, floatY);

    const scaleX = Math.max(0.2, Math.abs(Math.cos(tiltAngle)));
    const s = bounceScale * (1 + energy * 0.08);
    ctx.scale(scaleX * s, s);

    const haloR = size * (0.78 + energy * 0.22);
    ctx.fillStyle = 'rgba(252, 224, 155, 0.14)';
    ctx.beginPath();
    ctx.arc(0, 0, haloR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.26)';
    ctx.beginPath();
    ctx.ellipse(0, size * 0.56, size * 0.34, size * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.drawImage(iconImg, -size / 2, -size / 2, size, size);
    ctx.restore();
  };

  const drawGoldenSweepWipe = (progress: number) => {
    if (progress <= 0 || progress >= 1) return;
    const x = -320 + progress * (W + 640);
    const alpha = Math.sin(progress * Math.PI) * 0.38;
    ctx.save();
    const grad = ctx.createLinearGradient(x - 140, 0, x + 140, 0);
    grad.addColorStop(0, 'rgba(252, 224, 155, 0)');
    grad.addColorStop(0.5, `rgba(252, 224, 155, ${alpha})`);
    grad.addColorStop(1, 'rgba(52, 211, 153, 0)');
    ctx.fillStyle = grad;
    ctx.transform(1, 0, -0.32, 1, 0, 0);
    ctx.fillRect(x - 140, -40, 280, H + 80);
    ctx.restore();
  };

  const freqData = new Uint8Array(64);

  const drawFrameAtTime = (t: number, smoothEnergy: number, speechEnergy: number) => {
    fillSynthSpectrum(freqData, Math.max(smoothEnergy, speechEnergy * 0.9), t);

    ctx.save();
    ctx.scale(SCALE_X, SCALE_Y);

    // Deep emerald sanctuary sky gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#02100b');
    bg.addColorStop(0.5, '#062118');
    bg.addColorStop(1, '#03120c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    if (t < INTRO_SEC) {
      // -----------------------------------------------------------------
      // INTRO: Lush Garden Courtyard + Fountain + Bouncing Emblem + Guide
      // -----------------------------------------------------------------
      const p = clamp01(t / 1.05);
      const fadeOut = t > INTRO_SEC - 0.5 ? Math.max(0, (INTRO_SEC - t) / 0.5) : 1;
      const alpha = easeOutCubic(Math.min(1, t / 0.45)) * fadeOut;

      ctx.drawImage(introBackdrop, 0, 0, W, H);

      draw3DExtrudedStar(
        ctx,
        W / 2,
        H / 2 - 54,
        148,
        32,
        0.35 + Math.sin(t * 1.1) * 0.28,
        t * 0.9,
        t * 0.2,
        0.36 * alpha,
        easeOutBack(p, 1.5) * (1 + smoothEnergy * 0.12)
      );
      draw3DAstrolabeRings(ctx, W / 2, H / 2 - 54, 142, t, 0.72 * alpha, easeOutBack(p, 1.2));
      draw3DParticles(t, smoothEnergy, alpha * 0.85);
      drawAnimatedSceneOverlays(ctx, -1, W, H, t, alpha);

      const introWalkP = clamp01(t / 1.9);
      const introGuideX = 145 + (270 - 145) * easeOutCubic(introWalkP);
      drawCharacter(ctx, {
        role: 'guide',
        x: introGuideX,
        y: H - 56,
        scale: 1.04,
        facing: 1,
        isWalking: t < 1.9,
        walkCycle: t * 6.8,
        talkEnergy: speechEnergy,
        t,
        holdingPhone: true,
        phoneSceneIdx: 0,
      });
      drawCharacter(ctx, {
        role: 'kid-boy',
        x: W - 220,
        y: H - 64,
        scale: 1.04,
        facing: -1,
        t,
        wave: true,
        nod: 1.0,
      });

      const emblemBounce = easeOutBounce(clamp01(t / 0.95));
      const emblemTilt = (1 - easeOutCubic(clamp01(t / 1.0))) * Math.PI * 1.2;
      draw3DFlipEmblem(
        W / 2,
        H / 2 - 128 + (1 - emblemBounce) * -120,
        154,
        t,
        0.6 + emblemBounce * 0.4,
        emblemTilt,
        smoothEnergy,
        alpha
      );

      const titleBounce = easeOutBack(clamp01((t - 0.35) / 0.65), 1.9);
      const subBounce = easeOutBack(clamp01((t - 0.65) / 0.65), 1.6);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';

      ctx.save();
      ctx.translate(W / 2, H / 2 + 12 + (1 - titleBounce) * 32);
      ctx.scale(0.85 + 0.15 * titleBounce, 0.85 + 0.15 * titleBounce);
      ctx.fillStyle = '#fce09b';
      ctx.font = '500 30px Georgia, serif';
      ctx.fillText('بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', 0, 0);
      ctx.restore();

      ctx.save();
      ctx.translate(W / 2, H / 2 + 88 + (1 - titleBounce) * 44);
      ctx.scale(0.75 + 0.25 * titleBounce, 0.75 + 0.25 * titleBounce);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      ctx.font = '800 66px system-ui, -apple-system, sans-serif';
      ctx.fillText('Muslim Habibi', 0, 4);
      ctx.fillStyle = '#f8f4ea';
      ctx.fillText('Muslim Habibi', 0, 0);
      ctx.restore();

      ctx.save();
      ctx.translate(W / 2, H / 2 + 136 + (1 - subBounce) * 28);
      ctx.fillStyle = '#9ed8bb';
      ctx.font = '600 22px system-ui, -apple-system, sans-serif';
      ctx.fillText('The Sanctuary Story · Web & Google Play', 0, 0);
      ctx.restore();

      ctx.restore();
    } else if (t >= TOTAL_DURATION - OUTRO_SEC) {
      // -----------------------------------------------------------------
      // OUTRO: Bouncing Finale Card with Spinning 3D Star & Astrolabe
      // -----------------------------------------------------------------
      const localT = t - (TOTAL_DURATION - OUTRO_SEC);
      const fadeIn = easeOutCubic(Math.min(1, localT / 0.55));
      const fadeOut = localT > OUTRO_SEC - 0.5 ? Math.max(0, (OUTRO_SEC - localT) / 0.5) : 1;
      const alpha = fadeIn * fadeOut;
      const enterBounce = easeOutBack(clamp01(localT / 0.75), 1.8);

      ctx.drawImage(introBackdrop, 0, 0, W, H);

      draw3DExtrudedStar(
        ctx,
        W / 2,
        H / 2 - 36,
        165,
        34,
        0.42 + Math.sin(t * 0.9) * 0.25,
        -t * 0.78,
        -t * 0.18,
        0.34 * alpha,
        enterBounce * (1 + smoothEnergy * 0.1)
      );
      draw3DAstrolabeRings(ctx, W / 2, H / 2 - 36, 152, t, 0.68 * alpha, enterBounce);
      draw3DParticles(t, smoothEnergy, alpha * 0.85);
      drawAnimatedSceneOverlays(ctx, -1, W, H, t, alpha);

      drawCharacter(ctx, {
        role: 'guide',
        x: 240,
        y: H - 56,
        scale: 1.02,
        facing: 1,
        t,
        holdingPhone: true,
        phoneSceneIdx: 7,
        talkEnergy: speechEnergy,
      });
      drawCharacter(ctx, {
        role: 'elder',
        x: W - 295,
        y: H - 62,
        scale: 0.96,
        facing: -1,
        t,
        wave: true,
        nod: 0.8,
      });
      drawCharacter(ctx, {
        role: 'kid-girl',
        x: W - 205,
        y: H - 56,
        scale: 0.98,
        facing: -1,
        t: t + 0.5,
        wave: true,
        nod: 1.1,
      });

      draw3DFlipEmblem(
        W / 2,
        H / 2 - 118,
        140,
        t,
        enterBounce,
        Math.sin(localT * 1.4) * 0.22,
        smoothEnergy,
        alpha
      );

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.textAlign = 'center';

      ctx.save();
      ctx.translate(W / 2, H / 2 + 18 + (1 - enterBounce) * 34);
      ctx.scale(0.8 + 0.2 * enterBounce, 0.8 + 0.2 * enterBounce);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.font = '800 54px system-ui, -apple-system, sans-serif';
      ctx.fillText('Begin Your Sanctuary', 0, 3);
      ctx.fillStyle = '#f8f4ea';
      ctx.fillText('Begin Your Sanctuary', 0, 0);
      ctx.restore();

      ctx.fillStyle = '#fce09b';
      ctx.font = '700 28px system-ui, -apple-system, sans-serif';
      ctx.fillText('muslimhabibi.netlify.app', W / 2, H / 2 + 72);

      ctx.fillStyle = '#b7cfc2';
      ctx.font = '500 20px system-ui, -apple-system, sans-serif';
      ctx.fillText('Available on Web & Google Play · ALOHA Group & Firdaws Charity', W / 2, H / 2 + 116);
      ctx.restore();
    } else {
      // -----------------------------------------------------------------
      // ACTIVE CHAPTER: Custom World + Cast + 3D Star + Paged Captions + EQ
      // -----------------------------------------------------------------
      const active =
        timeline.find((e) => t >= e.start && t < e.end) || timeline[timeline.length - 1];
      const scene = CINEMA_SCENES[active.sceneIdx];
      const localT = t - active.start;
      const sceneDur = Math.max(0.1, active.end - active.start);
      const fadeIn = easeOutCubic(Math.min(1, localT / 0.42));
      const fadeOut = localT > sceneDur - 0.36 ? Math.max(0, (sceneDur - localT) / 0.36) : 1;
      const alpha = fadeIn * fadeOut;
      const bounceIn = easeOutBack(clamp01(localT / 0.65), 1.65);

      const cachedBg = chapterBackdrops[active.sceneIdx] || introBackdrop;
      ctx.drawImage(cachedBg, 0, 0, W, H);

      const leftScrim = ctx.createLinearGradient(0, 0, W * 0.58, 0);
      leftScrim.addColorStop(0, 'rgba(3, 18, 13, 0.62)');
      leftScrim.addColorStop(0.75, 'rgba(4, 24, 17, 0.28)');
      leftScrim.addColorStop(1, 'rgba(4, 24, 17, 0)');
      ctx.fillStyle = leftScrim;
      ctx.fillRect(0, 0, W * 0.62, H);

      const starCx = 972;
      const starCy = 180 + Math.sin(t * 1.4) * 7;
      draw3DAstrolabeRings(ctx, starCx, starCy, 72, t, 0.36 * alpha, bounceIn * (1 + smoothEnergy * 0.08));
      draw3DExtrudedStar(
        ctx,
        starCx,
        starCy,
        56,
        16,
        0.38 + Math.sin(t * 0.9 + active.sceneIdx) * 0.35,
        t * 0.85 + active.sceneIdx * 0.6,
        Math.cos(t * 0.5) * 0.25,
        0.44 * alpha,
        bounceIn * (1 + smoothEnergy * 0.14)
      );

      draw3DParticles(t, smoothEnergy, alpha * 0.55);
      drawAnimatedSceneOverlays(ctx, active.sceneIdx, W, H, t, alpha);

      drawChapterCast(ctx, active.sceneIdx, localT, t, speechEnergy, alpha, H - 56);

      drawGoldenSweepWipe(clamp01(localT / 0.7));

      ctx.fillStyle = 'rgba(223, 177, 91, 0.45)';
      ctx.fillRect(72, 46, W - 144, 1.5);

      ctx.save();
      ctx.globalAlpha = alpha;

      draw3DFlipEmblem(
        98,
        92,
        48,
        t,
        easeOutBack(clamp01(localT / 0.55), 2.0),
        Math.sin(t * 1.5) * 0.18,
        smoothEnergy,
        alpha
      );

      ctx.textAlign = 'left';
      ctx.fillStyle = '#fce09b';
      ctx.font = '700 18px system-ui, -apple-system, sans-serif';
      ctx.fillText(
        `0${active.sceneIdx + 1} / 0${CINEMA_SCENES.length}  ·  ${scene.badge}`,
        136,
        98
      );

      ctx.textAlign = 'right';
      ctx.fillStyle = '#dcf5e8';
      ctx.font = '600 16px system-ui, -apple-system, sans-serif';
      ctx.fillText('Muslim Habibi', W - 72, 98);

      const arabicY = 186 + (1 - bounceIn) * 24;
      ctx.textAlign = 'left';
      ctx.save();
      ctx.translate(72, arabicY);
      ctx.fillStyle = '#fce09b';
      ctx.font = '500 28px Georgia, serif';
      ctx.fillText(scene.arabicTitle, 0, 0);
      ctx.restore();

      const headlineBounce = easeOutBack(clamp01((localT - 0.1) / 0.6), 1.75);
      ctx.save();
      ctx.translate(72, 240 + (1 - headlineBounce) * 30);
      ctx.scale(0.92 + 0.08 * headlineBounce, 0.92 + 0.08 * headlineBounce);
      ctx.font = '800 38px system-ui, -apple-system, sans-serif';
      const titleLines = wrapTextLines(ctx, scene.title, 540);
      titleLines.slice(0, 2).forEach((line, idx) => {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
        ctx.fillText(line, 0, idx * 44 + 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(line, 0, idx * 44);
      });
      ctx.restore();

      // ZERO-CLIPPING PAGED CAPTION CARD
      const allWords = scene.narration.split(/\s+/).filter(Boolean);
      const pages = buildCaptionPages(allWords, 12);
      const audioDur = Math.max(0.1, active.audioEnd - active.audioStart);
      const speechRatio =
        t <= active.audioStart ? -1 : Math.min(0.9999, (t - active.audioStart) / audioDur);
      const exactWordPos = speechRatio < 0 ? 0 : speechRatio * allWords.length;
      const currentWordIdx = speechRatio < 0 ? -1 : Math.floor(exactWordPos);
      const wordLocalProgress = speechRatio < 0 ? 0 : exactWordPos - currentWordIdx;

      const activePageIdx = Math.max(
        0,
        pages.findIndex(
          (pg) => Math.max(0, currentWordIdx) >= pg.startWord && Math.max(0, currentWordIdx) < pg.endWord
        )
      );
      const page = pages[activePageIdx] || pages[0];

      const boxX = 64;
      const boxY = titleLines.length > 1 ? 334 : 300;
      const boxW = 556;
      const boxH = 212;

      ctx.save();
      ctx.fillStyle = 'rgba(4, 24, 17, 0.84)';
      drawRoundedRectPath(ctx, boxX, boxY, boxW, boxH, 22);
      ctx.fill();
      ctx.strokeStyle = 'rgba(223, 177, 91, 0.48)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = 'rgba(252, 224, 155, 0.65)';
      drawRoundedRectPath(ctx, boxX + 26, boxY + 12, 46, 3, 2);
      ctx.fill();

      const innerMaxW = boxW - 56;
      const wrapForSize = (fontSize: number) => {
        ctx.font = `600 ${fontSize}px system-ui, -apple-system, sans-serif`;
        const sW = ctx.measureText(' ').width + 1;
        const rows: Array<Array<{ word: string; globalIdx: number; w: number }>> = [[]];
        let rW = 0;
        page.words.forEach((word, localIdx) => {
          const wWidth = ctx.measureText(word).width;
          const row = rows[rows.length - 1];
          if (row.length > 0 && rW + sW + wWidth > innerMaxW) {
            rows.push([{ word, globalIdx: page.startWord + localIdx, w: wWidth }]);
            rW = wWidth;
          } else {
            rW = row.length === 0 ? wWidth : rW + sW + wWidth;
            row.push({ word, globalIdx: page.startWord + localIdx, w: wWidth });
          }
        });
        return { rows, spaceW: sW };
      };

      let fontSize = 25;
      let { rows: wrappedRows, spaceW } = wrapForSize(fontSize);
      if (wrappedRows.length > 3) {
        fontSize = 21;
        ({ rows: wrappedRows, spaceW } = wrapForSize(fontSize));
      }
      ctx.font = `600 ${fontSize}px system-ui, -apple-system, sans-serif`;

      interface PlacedWord {
        word: string;
        globalIdx: number;
        x: number;
        y: number;
        w: number;
      }
      const lineHeight = fontSize >= 25 ? 39 : 31;
      const totalTextH = wrappedRows.length * lineHeight;
      const startY = boxY + 26 + (boxH - 64 - totalTextH) / 2 + fontSize;
      const placed: PlacedWord[] = [];
      wrappedRows.forEach((row, rIdx) => {
        let cursorX = boxX + 28;
        row.forEach((item) => {
          placed.push({
            word: item.word,
            globalIdx: item.globalIdx,
            x: cursorX,
            y: startY + rIdx * lineHeight,
            w: item.w,
          });
          cursorX += item.w + spaceW;
        });
      });

      placed.forEach((pw) => {
        if (pw.globalIdx === currentWordIdx) {
          const pop = wordPopBounce(wordLocalProgress);
          const lift = -5 * Math.sin(clamp01(wordLocalProgress) * Math.PI);
          ctx.save();
          ctx.translate(pw.x + pw.w / 2, pw.y - 8 + lift);
          ctx.scale(pop, pop);

          ctx.fillStyle = 'rgba(223, 177, 91, 0.28)';
          drawRoundedRectPath(ctx, -pw.w / 2 - 8, -19, pw.w + 16, 34, 9);
          ctx.fill();
          ctx.strokeStyle = 'rgba(252, 224, 155, 0.75)';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.fillStyle = '#fce09b';
          ctx.fillText(pw.word, 0, 8);
          ctx.restore();
        } else if (pw.globalIdx < currentWordIdx) {
          ctx.textAlign = 'left';
          ctx.fillStyle = '#ffffff';
          ctx.fillText(pw.word, pw.x, pw.y);
        } else {
          ctx.textAlign = 'left';
          ctx.fillStyle = 'rgba(218, 238, 228, 0.78)';
          ctx.fillText(pw.word, pw.x, pw.y);
        }
      });

      const dotCount = pages.length;
      const dotSpacing = 12;
      const dotsStartX = boxX + boxW - 28 - (dotCount - 1) * dotSpacing;
      const dotY = boxY + boxH - 18;
      for (let di = 0; di < dotCount; di++) {
        ctx.fillStyle = di === activePageIdx ? '#fce09b' : 'rgba(255, 255, 255, 0.28)';
        ctx.beginPath();
        ctx.arc(dotsStartX + di * dotSpacing, dotY, di === activePageIdx ? 3.8 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(158, 216, 187, 0.85)';
      ctx.font = '600 12px system-ui, -apple-system, sans-serif';
      ctx.fillText(`Part ${activePageIdx + 1} of ${dotCount}`, boxX + 28, dotY + 4);

      ctx.restore();
      ctx.restore();

      // Audio-reactive golden soundwave visualizer cleanly above progress bar
      drawAudioWaveBars(ctx, 72, H - 72, 280, freqData, 0.92 * alpha, t);

      // Total progress bar
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      drawRoundedRectPath(ctx, 72, H - 50, W - 144, 6, 3);
      ctx.fill();
      const totalRatio = clamp01(t / TOTAL_DURATION);
      const progGrad = ctx.createLinearGradient(72, 0, W - 72, 0);
      progGrad.addColorStop(0, '#34d399');
      progGrad.addColorStop(0.5, '#dfb15b');
      progGrad.addColorStop(1, '#fce09b');
      ctx.fillStyle = progGrad;
      drawRoundedRectPath(ctx, 72, H - 50, Math.max(10, (W - 144) * totalRatio), 6, 3);
      ctx.fill();
    }
    ctx.restore();
  };

  // ---------------------------------------------------------------------------
  // PRIMARY ENGINE: Deterministic Offline WebCodecs H.264 + AAC MP4 (ZERO FREEZE)
  // ---------------------------------------------------------------------------
  const support = await detectWebCodecsMp4Support(OUTPUT_W, OUTPUT_H, FPS, SAMPLE_RATE);

  if (support.supported && support.videoConfig && support.audioConfig) {
    let videoEncoder: VideoEncoder | null = null;
    let audioEncoder: AudioEncoder | null = null;

    try {
      const target = new ArrayBufferTarget();
      const muxer = new Muxer({
        target,
        video: {
          codec: 'avc',
          width: OUTPUT_W,
          height: OUTPUT_H,
        },
        audio: {
          codec: 'aac',
          numberOfChannels: 2,
          sampleRate: SAMPLE_RATE,
        },
        fastStart: 'in-memory',
      });

      let fatalError: Error | null = null;

      videoEncoder = new VideoEncoder({
        output: (chunk, meta) => {
          muxer.addVideoChunk(chunk, meta);
        },
        error: (err) => {
          fatalError = err instanceof Error ? err : new Error(String(err));
        },
      });
      videoEncoder.configure(support.videoConfig);

      audioEncoder = new AudioEncoder({
        output: (chunk, meta) => {
          muxer.addAudioChunk(chunk, meta);
        },
        error: (err) => {
          fatalError = err instanceof Error ? err : new Error(String(err));
        },
      });
      audioEncoder.configure(support.audioConfig);

      // 1. Encode full 48kHz stereo AAC audio deterministically in 1024-sample chunks
      onProgress?.({
        phase: 'encoding',
        percent: 38,
        currentScene: 0,
        totalScenes: CINEMA_SCENES.length,
        label: 'Encoding studio audio track…',
      });

      const audioBuf = mixedAudio.buffer;
      const chLeft = audioBuf.getChannelData(0);
      const chRight = audioBuf.numberOfChannels > 1 ? audioBuf.getChannelData(1) : chLeft;
      const totalSamples = audioBuf.length;
      const chunkSize = 1024;
      let audioChunkCounter = 0;

      for (let offset = 0; offset < totalSamples; offset += chunkSize) {
        if (signal?.aborted) throw new Error('Export cancelled.');
        if (fatalError) throw fatalError;

        const frames = Math.min(chunkSize, totalSamples - offset);
        const planar = new Float32Array(frames * 2);
        planar.set(chLeft.subarray(offset, offset + frames), 0);
        planar.set(chRight.subarray(offset, offset + frames), frames);

        const audioData = new AudioData({
          format: 'f32-planar',
          sampleRate: SAMPLE_RATE,
          numberOfFrames: frames,
          numberOfChannels: 2,
          timestamp: Math.round((offset * 1_000_000) / SAMPLE_RATE),
          data: planar,
        });
        audioEncoder.encode(audioData);
        audioData.close();

        while (audioEncoder.encodeQueueSize > 24) {
          if (signal?.aborted) throw new Error('Export cancelled.');
          if (fatalError) throw fatalError;
          await sleep(2);
        }

        audioChunkCounter++;
        if (audioChunkCounter % 80 === 0) {
          const audioPct = 38 + Math.round((offset / totalSamples) * 6);
          onProgress?.({
            phase: 'encoding',
            percent: Math.min(44, audioPct),
            currentScene: 0,
            totalScenes: CINEMA_SCENES.length,
            label: 'Encoding studio audio track…',
          });
          await sleep(0);
        }
      }

      // 2. Render & encode every 1080p frame at exact constant 30.000 fps (CFR)
      const totalFrames = mixedAudio.totalFrames;
      let lastReportTime = 0;

      for (let fi = 0; fi < totalFrames; fi++) {
        if (signal?.aborted) throw new Error('Export cancelled.');
        if (fatalError) throw fatalError;

        const t = fi / FPS;
        const smoothEnergy = mixedAudio.frameEnergies[fi] ?? 0;
        const speechEnergy = mixedAudio.speechEnergies[fi] ?? 0;

        drawFrameAtTime(t, smoothEnergy, speechEnergy);

        const videoFrame = new VideoFrame(canvas, {
          timestamp: fi * FRAME_DURATION_US,
          duration: FRAME_DURATION_US,
        });
        videoEncoder.encode(videoFrame, { keyFrame: fi % (FPS * 2) === 0 });
        videoFrame.close();

        while (videoEncoder.encodeQueueSize > 8) {
          if (signal?.aborted) throw new Error('Export cancelled.');
          if (fatalError) throw fatalError;
          await sleep(4);
        }

        if (fi % 4 === 0 || fi === totalFrames - 1) {
          const now = performance.now();
          if (now - lastReportTime > 120 || fi === totalFrames - 1) {
            lastReportTime = now;
            const active = timeline.find((e) => t >= e.start && t < e.end);
            const sceneNum = active
              ? active.sceneIdx + 1
              : t < INTRO_SEC
              ? 1
              : CINEMA_SCENES.length;
            const pct = 44 + Math.round(((fi + 1) / totalFrames) * 52);
            onProgress?.({
              phase: 'rendering',
              percent: Math.min(96, pct),
              currentScene: sceneNum,
              totalScenes: CINEMA_SCENES.length,
              label:
                t < INTRO_SEC
                  ? 'Encoding 1080p sanctuary opening…'
                  : t >= TOTAL_DURATION - OUTRO_SEC
                  ? 'Encoding 1080p closing card…'
                  : `Encoding 1080p chapter ${sceneNum} of ${CINEMA_SCENES.length}…`,
            });
          }
          await sleep(0);
        }
      }

      onProgress?.({
        phase: 'encoding',
        percent: 98,
        currentScene: CINEMA_SCENES.length,
        totalScenes: CINEMA_SCENES.length,
        label: 'Finalizing smooth 1080p MP4…',
      });

      await audioEncoder.flush();
      await videoEncoder.flush();
      if (fatalError) throw fatalError;

      audioEncoder.close();
      audioEncoder = null;
      videoEncoder.close();
      videoEncoder = null;

      muxer.finalize();
      const mp4Blob = new Blob([target.buffer], { type: 'video/mp4' });
      if (mp4Blob.size < 1024) {
        throw new Error('Generated MP4 file was empty.');
      }

      onProgress?.({
        phase: 'done',
        percent: 100,
        currentScene: CINEMA_SCENES.length,
        totalScenes: CINEMA_SCENES.length,
        label: '1080p MP4 ready!',
      });

      return {
        blob: mp4Blob,
        filename: 'Muslim-Habibi-Story-1080p.mp4',
        mimeType: 'video/mp4',
      };
    } catch (err) {
      try {
        if (videoEncoder && videoEncoder.state !== 'closed') videoEncoder.close();
      } catch {}
      try {
        if (audioEncoder && audioEncoder.state !== 'closed') audioEncoder.close();
      } catch {}

      if (signal?.aborted) {
        throw new Error('Export cancelled.');
      }
      // Fall through cleanly to MediaRecorder + FFmpeg server remux fallback
      console.warn('[Story Video Exporter] WebCodecs MP4 failed, falling back to remux:', err);
    }
  }

  // ---------------------------------------------------------------------------
  // FALLBACK ENGINE: MediaRecorder -> Server FFmpeg CFR 30fps +faststart MP4
  // ---------------------------------------------------------------------------
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Video export is not supported in this browser. Try Chrome, Edge, or Safari.');
  }

  const AudioCtxCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtxCtor) {
    throw new Error('Audio playback is not supported in this browser.');
  }

  const liveCtx = new AudioCtxCtor({ sampleRate: SAMPLE_RATE });
  const dest = liveCtx.createMediaStreamDestination();
  try {
    if (liveCtx.state === 'suspended') {
      await liveCtx.resume();
    }

    const playbackStart = liveCtx.currentTime + 0.15;
    const masterSrc = liveCtx.createBufferSource();
    masterSrc.buffer = mixedAudio.buffer;
    masterSrc.connect(dest);
    masterSrc.start(playbackStart);

    const canvasStream = canvas.captureStream(FPS);
    const combinedStream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...dest.stream.getAudioTracks(),
    ]);

    const preferred = pickBestMimeType();
    let mimeType = preferred.mimeType;
    let ext = preferred.ext;
    const chunks: BlobPart[] = [];

    const optionsList: Array<{ opts?: MediaRecorderOptions; mt: string }> = [
      {
        opts: { mimeType: preferred.mimeType, videoBitsPerSecond: 4_200_000, audioBitsPerSecond: 160_000 },
        mt: preferred.mimeType,
      },
      {
        opts: { mimeType: 'video/webm;codecs=vp8,opus', videoBitsPerSecond: 4_000_000 },
        mt: 'video/webm;codecs=vp8,opus',
      },
      {
        opts: { videoBitsPerSecond: 3_800_000 },
        mt: 'video/webm',
      },
      { mt: 'video/webm' },
    ];

    let recorder: MediaRecorder | null = null;
    for (const candidate of optionsList) {
      try {
        if (candidate.opts?.mimeType && !MediaRecorder.isTypeSupported(candidate.opts.mimeType)) {
          continue;
        }
        recorder = candidate.opts
          ? new MediaRecorder(combinedStream, candidate.opts)
          : new MediaRecorder(combinedStream);
        mimeType = recorder.mimeType || candidate.mt;
        ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
        break;
      } catch {
        // Try next codec
      }
    }
    if (!recorder) {
      throw new Error('Could not start video recording in this browser.');
    }

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        chunks.push(ev.data);
      }
    };

    const donePromise = new Promise<Blob>((resolve, reject) => {
      recorder!.onstop = () => {
        const outBlob = new Blob(chunks, { type: mimeType });
        if (outBlob.size === 0) {
          reject(new Error('Recorded video was empty. Please keep this tab visible and try again.'));
          return;
        }
        resolve(outBlob);
      };
      recorder!.onerror = () => {
        reject(new Error('An error occurred while recording the 1080p video.'));
      };
    });

    drawFrameAtTime(0, 0, 0);
    recorder.start(250);

    await new Promise<void>((resolve, reject) => {
      let lastReport = 0;
      let timerId: number | null = null;
      let settled = false;

      const cleanup = () => {
        if (timerId !== null) {
          window.clearInterval(timerId);
          timerId = null;
        }
        signal?.removeEventListener('abort', onAbort);
      };

      const onAbort = () => {
        if (settled) return;
        settled = true;
        cleanup();
        try {
          if (recorder && recorder.state !== 'inactive') recorder.stop();
        } catch {}
        reject(new Error('Export cancelled.'));
      };
      signal?.addEventListener('abort', onAbort, { once: true });

      const tick = () => {
        if (settled || signal?.aborted) return;
        const elapsed = liveCtx.currentTime - playbackStart;
        const t = Math.max(0, Math.min(TOTAL_DURATION, elapsed));
        const fi = Math.min(mixedAudio.totalFrames - 1, Math.max(0, Math.floor(t * FPS)));
        drawFrameAtTime(t, mixedAudio.frameEnergies[fi] ?? 0, mixedAudio.speechEnergies[fi] ?? 0);

        const now = performance.now();
        if (now - lastReport > 220 || t >= TOTAL_DURATION) {
          lastReport = now;
          const active = timeline.find((e) => t >= e.start && t < e.end);
          const sceneNum = active
            ? active.sceneIdx + 1
            : t < INTRO_SEC
            ? 1
            : CINEMA_SCENES.length;
          const pct = 38 + Math.round((t / TOTAL_DURATION) * 54);
          onProgress?.({
            phase: 'rendering',
            percent: Math.min(92, pct),
            currentScene: sceneNum,
            totalScenes: CINEMA_SCENES.length,
            label:
              t < INTRO_SEC
                ? 'Rendering 1080p sanctuary opening…'
                : t >= TOTAL_DURATION - OUTRO_SEC
                ? 'Rendering 1080p closing card…'
                : `Rendering 1080p chapter ${sceneNum} of ${CINEMA_SCENES.length}…`,
          });
        }

        if (elapsed >= TOTAL_DURATION) {
          settled = true;
          cleanup();
          resolve();
        }
      };

      timerId = window.setInterval(tick, Math.round(1000 / FPS));
      tick();
    });

    if (recorder.state === 'recording') {
      try {
        recorder.requestData();
      } catch {}
      recorder.stop();
    }
    const rawBlob = await donePromise;
    canvasStream.getTracks().forEach((track) => track.stop());

    // Remux on server via FFmpeg to guarantee constant 30fps H.264 +faststart MP4
    onProgress?.({
      phase: 'encoding',
      percent: 96,
      currentScene: CINEMA_SCENES.length,
      totalScenes: CINEMA_SCENES.length,
      label: 'Optimizing for smooth freeze-free MP4 playback…',
    });

    let finalBlob = rawBlob;
    let finalMime = mimeType;
    let finalExt = ext;

    try {
      const remuxRes = await fetch('/api/story/video/remux-mp4', {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: rawBlob,
        signal,
      });
      if (remuxRes.ok) {
        const remuxed = await remuxRes.blob();
        if (remuxed.size > 1024) {
          finalBlob = remuxed;
          finalMime = 'video/mp4';
          finalExt = 'mp4';
        }
      }
    } catch (remuxErr) {
      if (signal?.aborted) throw new Error('Export cancelled.');
      console.warn('[Story Video Remux Fallback]', remuxErr);
    }

    onProgress?.({
      phase: 'done',
      percent: 100,
      currentScene: CINEMA_SCENES.length,
      totalScenes: CINEMA_SCENES.length,
      label: '1080p Video ready!',
    });

    return {
      blob: finalBlob,
      filename: `Muslim-Habibi-Story-1080p.${finalExt}`,
      mimeType: finalMime,
    };
  } finally {
    try {
      await liveCtx.close();
    } catch {}
  }
}
