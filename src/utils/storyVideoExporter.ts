import { Muxer as Mp4Muxer, ArrayBufferTarget as Mp4ArrayBufferTarget } from 'mp4-muxer';
import { Muxer as WebmMuxer, ArrayBufferTarget as WebmArrayBufferTarget } from 'webm-muxer';
import { CINEMA_SCENES, type NarratorStyle } from '../data/storyScenes';
import { MUSLIM_HABIBI_APP_ICON } from '../navigation';
import { drawChapterCast, drawCharacter } from './storyCharacterStage';
import { buildStaticSceneBackdrop, drawAnimatedSceneOverlays } from './storyGardenScene';
import { buildWelcomeSceneAssets, drawHabibiWelcomeScene3D } from './storyWelcomeScene3D';

export type VideoQualityPreset = 'fast' | 'hd';

export interface VideoExportProgress {
  phase: 'preparing' | 'rendering' | 'encoding' | 'done';
  percent: number;
  currentScene: number;
  totalScenes: number;
  label: string;
  etaSeconds?: number | null;
}

export interface VideoExportOptions {
  style: NarratorStyle;
  quality?: VideoQualityPreset;
  includeAmbientPad: boolean;
  customMusicFile?: File | null;
  musicVolume?: number; // 0..1, defaults to 0.34 (ducked during speech)
  signal?: AbortSignal;
  onProgress?: (progress: VideoExportProgress) => void;
}

export interface VideoExportResult {
  blob: Blob;
  filename: string;
  mimeType: string;
  resolutionLabel: string;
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

interface CaptionPage {
  startWord: number;
  endWord: number;
  words: string[];
}

interface PlacedWord {
  word: string;
  globalIdx: number;
  x: number;
  y: number;
  w: number;
}

interface PrecomputedCaptionPageLayout {
  startWord: number;
  endWord: number;
  fontSize: number;
  placed: PlacedWord[];
}

interface PrecomputedChapterLayout {
  titleLines: string[];
  boxX: number;
  boxY: number;
  boxW: number;
  boxH: number;
  dotY: number;
  dotsStartX: number;
  pages: PrecomputedCaptionPageLayout[];
}

// ---------------------------------------------------------------------------
// Elastic & Bounce Easing Curves
// ---------------------------------------------------------------------------
function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeOutBack(t: number, overshoot = 1.70158): number {
  const x = clamp01(t);
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const c3 = overshoot + 1;
  return Math.max(0, 1 + c3 * Math.pow(x - 1, 3) + overshoot * Math.pow(x - 1, 2));
}


function wordPopBounce(progress: number): number {
  const p = clamp01(progress);
  if (p < 0.32) {
    return 1 + 0.17 * easeOutBack(p / 0.32, 2.0);
  }
  return 1.17 - 0.17 * easeOutCubic((p - 0.32) / 0.68);
}

// ---------------------------------------------------------------------------
// Pre-allocated 3D Projection Math (zero GC churn per frame)
// ---------------------------------------------------------------------------
const UNIT_OCTAGRAM_FRONT: Vec3[] = [];
const UNIT_OCTAGRAM_BACK: Vec3[] = [];
for (let i = 0; i < 16; i++) {
  const angle = (i * Math.PI * 2) / 16 - Math.PI / 2;
  const r = i % 2 === 0 ? 1 : 0.68;
  UNIT_OCTAGRAM_FRONT.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r, z: -0.5 });
  UNIT_OCTAGRAM_BACK.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r, z: 0.5 });
}

const STAR_PF: Projected[] = Array.from({ length: 16 }, () => ({ x: 0, y: 0, scale: 1, z: 0 }));
const STAR_PB: Projected[] = Array.from({ length: 16 }, () => ({ x: 0, y: 0, scale: 1, z: 0 }));
const STAR_QUADS: Array<{ idx: number; avgZ: number }> = Array.from({ length: 16 }, (_, idx) => ({
  idx,
  avgZ: 0,
}));

const RING_SEGMENTS = 36;
const RING_COS = new Float32Array(RING_SEGMENTS + 1);
const RING_SIN = new Float32Array(RING_SEGMENTS + 1);
for (let i = 0; i <= RING_SEGMENTS; i++) {
  const a = (i / RING_SEGMENTS) * Math.PI * 2;
  RING_COS[i] = Math.cos(a);
  RING_SIN[i] = Math.sin(a);
}
const RING_PTS: Projected[] = Array.from({ length: RING_SEGMENTS + 1 }, () => ({
  x: 0,
  y: 0,
  scale: 1,
  z: 0,
}));

function projectRotated(
  px: number,
  py: number,
  pz: number,
  cx: number,
  cy: number,
  sX: number,
  cX: number,
  sY: number,
  cY: number,
  sZ: number,
  cZ: number,
  out: Projected,
  fov = 560,
  cameraZ = 520
): void {
  const y1 = py * cX - pz * sX;
  const z1 = py * sX + pz * cX;
  const x2 = px * cY + z1 * sY;
  const z2 = -px * sY + z1 * cY;
  const xr = x2 * cZ - y1 * sZ;
  const yr = x2 * sZ + y1 * cZ;
  const denom = Math.max(40, cameraZ + z2);
  const scale = fov / denom;
  out.x = cx + xr * scale;
  out.y = cy + yr * scale;
  out.scale = scale;
  out.z = z2;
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
  const safePulse = Math.max(0.001, pulseScale);
  const scaledOuter = Math.max(0.1, outerR * safePulse);
  const scaledDepth = Math.max(0.1, depth * safePulse);
  const sX = Math.sin(rx);
  const cX = Math.cos(rx);
  const sY = Math.sin(ry);
  const cY = Math.cos(ry);
  const sZ = Math.sin(rz);
  const cZ = Math.cos(rz);

  let frontAvgZ = 0;
  let backAvgZ = 0;
  for (let i = 0; i < 16; i++) {
    const f = UNIT_OCTAGRAM_FRONT[i];
    const b = UNIT_OCTAGRAM_BACK[i];
    projectRotated(f.x * scaledOuter, f.y * scaledOuter, f.z * scaledDepth, cx, cy, sX, cX, sY, cY, sZ, cZ, STAR_PF[i]);
    projectRotated(b.x * scaledOuter, b.y * scaledOuter, b.z * scaledDepth, cx, cy, sX, cX, sY, cY, sZ, cZ, STAR_PB[i]);
    frontAvgZ += STAR_PF[i].z;
    backAvgZ += STAR_PB[i].z;
  }
  frontAvgZ /= 16;
  backAvgZ /= 16;

  ctx.save();
  ctx.globalAlpha = alpha;

  for (let i = 0; i < 16; i++) {
    const n = (i + 1) & 15;
    STAR_QUADS[i].idx = i;
    STAR_QUADS[i].avgZ = (STAR_PF[i].z + STAR_PF[n].z + STAR_PB[i].z + STAR_PB[n].z) * 0.25;
  }
  STAR_QUADS.sort((a, b) => b.avgZ - a.avgZ);

  ctx.lineWidth = 1;
  for (let q = 0; q < 16; q++) {
    const i = STAR_QUADS[q].idx;
    const n = (i + 1) & 15;
    const shade = clamp01(0.28 + ((160 - STAR_QUADS[q].avgZ) / 320) * 0.62);
    const rCol = Math.round(135 + shade * 115);
    const gCol = Math.round(98 + shade * 115);
    const bCol = Math.round(35 + shade * 70);

    ctx.beginPath();
    ctx.moveTo(STAR_PF[i].x, STAR_PF[i].y);
    ctx.lineTo(STAR_PF[n].x, STAR_PF[n].y);
    ctx.lineTo(STAR_PB[n].x, STAR_PB[n].y);
    ctx.lineTo(STAR_PB[i].x, STAR_PB[i].y);
    ctx.closePath();
    ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, 0.42)`;
    ctx.fill();
    ctx.strokeStyle = `rgba(252, 224, 155, ${0.22 + shade * 0.35})`;
    ctx.stroke();
  }

  const drawFace = (pts: Projected[], isFront: boolean) => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < 16; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
    ctx.closePath();
    ctx.fillStyle = isFront ? 'rgba(223, 177, 91, 0.20)' : 'rgba(20, 74, 56, 0.26)';
    ctx.fill();
    ctx.strokeStyle = isFront ? 'rgba(252, 224, 155, 0.85)' : 'rgba(223, 177, 91, 0.35)';
    ctx.lineWidth = isFront ? 2.2 : 1.2;
    ctx.stroke();
  };

  if (frontAvgZ < backAvgZ) {
    drawFace(STAR_PB, false);
    drawFace(STAR_PF, true);
  } else {
    drawFace(STAR_PF, true);
    drawFace(STAR_PB, false);
  }

  // Soft center glow without allocating radial gradients per frame
  const glowR = Math.max(0.1, scaledOuter * 0.36);
  ctx.fillStyle = 'rgba(252, 224, 155, 0.22)';
  ctx.beginPath();
  ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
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
  pulse = 1,
  beadSprite: HTMLCanvasElement | null = null
) {
  const rings = [
    { rx: 0.95 + Math.sin(t * 0.5) * 0.22, ry: t * 0.55, rz: 0.35, color: '252, 224, 155', rMul: 1.0 },
    { rx: -0.78, ry: -t * 0.42 + 1.2, rz: Math.sin(t * 0.4) * 0.3, color: '133, 227, 179', rMul: 1.2 },
    { rx: 1.28 + Math.cos(t * 0.35) * 0.15, ry: t * 0.28 + 2.1, rz: -0.55, color: '223, 177, 91', rMul: 1.42 },
  ];

  const safePulse = Math.max(0.001, pulse);
  ctx.save();
  for (let ri = 0; ri < 3; ri++) {
    const ring = rings[ri];
    const r = Math.max(0.1, radius * ring.rMul * safePulse);
    const sX = Math.sin(ring.rx);
    const cX = Math.cos(ring.rx);
    const sY = Math.sin(ring.ry);
    const cY = Math.cos(ring.ry);
    const sZ = Math.sin(ring.rz);
    const cZ = Math.cos(ring.rz);

    for (let i = 0; i <= RING_SEGMENTS; i++) {
      projectRotated(RING_COS[i] * r, RING_SIN[i] * r, 0, cx, cy, sX, cX, sY, cY, sZ, cZ, RING_PTS[i]);
    }

    // Batch strokes into 2 depth passes (back half / front half) — 18x fewer stroke() calls
    ctx.beginPath();
    for (let i = 0; i < RING_SEGMENTS; i++) {
      if ((RING_PTS[i].z + RING_PTS[i + 1].z) >= 0) {
        ctx.moveTo(RING_PTS[i].x, RING_PTS[i].y);
        ctx.lineTo(RING_PTS[i + 1].x, RING_PTS[i + 1].y);
      }
    }
    ctx.strokeStyle = `rgba(${ring.color}, ${0.24 * alpha})`;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    for (let i = 0; i < RING_SEGMENTS; i++) {
      if ((RING_PTS[i].z + RING_PTS[i + 1].z) < 0) {
        ctx.moveTo(RING_PTS[i].x, RING_PTS[i].y);
        ctx.lineTo(RING_PTS[i + 1].x, RING_PTS[i + 1].y);
      }
    }
    ctx.strokeStyle = `rgba(${ring.color}, ${0.62 * alpha})`;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Orbiting pearl bead using cached sprite
    const beadAngle = t * (1.1 + ri * 0.35) + ri * 2.1;
    const beadOut: Projected = { x: 0, y: 0, scale: 1, z: 0 };
    projectRotated(
      Math.cos(beadAngle) * r,
      Math.sin(beadAngle) * r,
      0,
      cx,
      cy,
      sX,
      cX,
      sY,
      cY,
      sZ,
      cZ,
      beadOut
    );
    const drawSize = (18 + ri * 4) * beadOut.scale;
    if (beadSprite) {
      ctx.globalAlpha = alpha;
      ctx.drawImage(beadSprite, beadOut.x - drawSize, beadOut.y - drawSize, drawSize * 2, drawSize * 2);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = `rgba(255, 248, 220, ${0.9 * alpha})`;
      ctx.beginPath();
      ctx.arc(beadOut.x, beadOut.y, Math.max(0.1, drawSize * 0.25), 0, Math.PI * 2);
      ctx.fill();
    }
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

function buildGlowOrbSprite(size = 48): HTMLCanvasElement {
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const gctx = off.getContext('2d');
  if (gctx) {
    const half = size / 2;
    const grad = gctx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, 'rgba(255, 248, 220, 0.95)');
    grad.addColorStop(0.32, 'rgba(252, 224, 155, 0.55)');
    grad.addColorStop(1, 'rgba(223, 177, 91, 0)');
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, size, size);
  }
  return off;
}

function drawAudioWaveBars(
  ctx: CanvasRenderingContext2D,
  x: number,
  yBottom: number,
  width: number,
  freqData: Uint8Array,
  alpha: number,
  t: number,
  barGrad: CanvasGradient
) {
  const barCount = 28;
  const gap = 5;
  const barW = (width - gap * (barCount - 1)) / barCount;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = barGrad;
  for (let i = 0; i < barCount; i++) {
    const mirrorIdx = i < barCount / 2 ? i : barCount - 1 - i;
    const bin = Math.min(freqData.length - 1, Math.floor(mirrorIdx * 2.5) + 2);
    const raw = (freqData[bin] || 0) / 255;
    const idle = 0.08 + 0.06 * Math.sin(t * 3.8 + i * 0.45);
    const amp = Math.max(idle, raw * 0.95);
    const h = 5 + amp * 34;
    const bx = x + i * (barW + gap);
    const by = yBottom - h;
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

function buildCaptionPages(words: string[], maxWordsPerPage = 12): CaptionPage[] {
  const pages: CaptionPage[] = [];
  let start = 0;
  while (start < words.length) {
    let end = Math.min(words.length, start + maxWordsPerPage);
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

// Compute ALL headline wraps & caption word coordinates ONCE per chapter (zero measureText per frame)
function precomputeChapterLayouts(ctx: CanvasRenderingContext2D): PrecomputedChapterLayout[] {
  return CINEMA_SCENES.map((scene) => {
    ctx.font = '800 38px system-ui, -apple-system, sans-serif';
    const titleLines = wrapTextLines(ctx, scene.title, 540).slice(0, 2);

    const boxX = 64;
    const boxY = titleLines.length > 1 ? 334 : 300;
    const boxW = 556;
    const boxH = 212;
    const innerMaxW = boxW - 56;

    const allWords = scene.narration.split(/\s+/).filter(Boolean);
    const rawPages = buildCaptionPages(allWords, 12);

    const pages: PrecomputedCaptionPageLayout[] = rawPages.map((page) => {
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

      return {
        startWord: page.startWord,
        endWord: page.endWord,
        fontSize,
        placed,
      };
    });

    const dotSpacing = 12;
    const dotsStartX = boxX + boxW - 28 - (pages.length - 1) * dotSpacing;
    const dotY = boxY + boxH - 18;

    return {
      titleLines,
      boxX,
      boxY,
      boxW,
      boxH,
      dotY,
      dotsStartX,
      pages,
    };
  });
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

// Fast cooperative yield so the page NEVER freezes and Cancel always reacts instantly
function yieldToBrowser(): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, 0);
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

// Strided envelope extraction (~12x faster with identical smooth waveform response)
function computeSpeechEnvelope(
  sceneBuffers: AudioBuffer[],
  timeline: TimelineEntry[],
  totalFrames: number,
  fps: number
): Float32Array {
  const out = new Float32Array(totalFrames);
  let smooth = 0;
  let hintIdx = 0;
  for (let fi = 0; fi < totalFrames; fi++) {
    const t = fi / fps;
    while (hintIdx < timeline.length - 1 && t >= timeline[hintIdx].end) {
      hintIdx++;
    }
    const candidate = timeline[hintIdx];
    let target = 0;
    if (candidate && t >= candidate.audioStart && t < candidate.audioEnd) {
      const buf = sceneBuffers[candidate.sceneIdx];
      const sr = buf.sampleRate;
      const startSample = Math.max(0, Math.floor((t - candidate.audioStart) * sr));
      const win = Math.max(1, Math.floor(sr / fps));
      const endSample = Math.min(buf.length, startSample + win);
      const stride = Math.max(1, Math.floor((endSample - startSample) / 140));
      const ch = buf.getChannelData(0);
      let sumSq = 0;
      let count = 0;
      for (let s = startSample; s < endSample; s += stride) {
        const v = ch[s];
        sumSq += v * v;
        count++;
      }
      const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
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
    const stride = Math.max(1, Math.floor((endSample - startSample) / 140));
    let sumSq = 0;
    let count = 0;
    for (let s = startSample; s < endSample; s += stride) {
      const m = 0.5 * (ch0[s] + ch1[s]);
      sumSq += m * m;
      count++;
    }
    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    const target = clamp01(rms * 4.0);
    smooth += (target - smooth) * 0.34;
    out[fi] = smooth;
  }
  return out;
}

async function fetchWithTimeout(
  url: string,
  timeoutMs: number,
  parentSignal?: AbortSignal
): Promise<Response> {
  const ctrl = new AbortController();
  const timer = window.setTimeout(() => ctrl.abort(), timeoutMs);
  const onParentAbort = () => ctrl.abort();
  parentSignal?.addEventListener('abort', onParentAbort, { once: true });
  try {
    return await fetch(url, { signal: ctrl.signal });
  } finally {
    window.clearTimeout(timer);
    parentSignal?.removeEventListener('abort', onParentAbort);
  }
}

async function fetchChapterAudioBytes(
  sceneId: number,
  style: NarratorStyle,
  signal?: AbortSignal
): Promise<ArrayBuffer> {
  // Always try instant bundled static MP3s first; only query live TTS with a short timeout
  const candidates =
    style === 'storyteller'
      ? [
          { url: `/story-audio/scene-${sceneId}-storyteller.mp3`, timeout: 12000 },
          { url: `/api/story/audio/${sceneId}?style=storyteller`, timeout: 5000 },
        ]
      : [
          { url: `/story-audio/scene-${sceneId}-${encodeURIComponent(style)}.mp3`, timeout: 5000 },
          { url: `/api/story/audio/${sceneId}?style=${encodeURIComponent(style)}`, timeout: 3500 },
          { url: `/story-audio/scene-${sceneId}-storyteller.mp3`, timeout: 12000 },
        ];

  let lastErrMsg = `Could not load narration audio for chapter ${sceneId}.`;
  for (const c of candidates) {
    if (signal?.aborted) throw new Error('Export cancelled.');
    try {
      const r = await fetchWithTimeout(c.url, c.timeout, signal);
      const ct = (r.headers.get('content-type') || '').toLowerCase();
      if (r.ok && !ct.includes('text/html')) {
        const buf = await r.arrayBuffer();
        if (buf.byteLength > 1000) return buf;
      } else if (!r.ok && c.url.startsWith('/api/')) {
        const errBody = (await r.json().catch(() => null)) as { error?: string } | null;
        if (errBody?.error) lastErrMsg = errBody.error;
      }
    } catch {
      if (signal?.aborted) throw new Error('Export cancelled.');
      // Try next candidate cleanly
    }
  }
  throw new Error(lastErrMsg);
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

  if (includeAmbientPad && !customMusicBuffer) {
    const padGain = mixCtx.createGain();
    padGain.gain.setValueAtTime(0.001, 0);
    padGain.gain.linearRampToValueAtTime(0.068, 1.8);
    padGain.gain.linearRampToValueAtTime(0.032, introSec + 0.5);
    padGain.gain.setValueAtTime(0.032, Math.max(introSec + 0.6, totalDuration - outroSec - 0.5));
    padGain.gain.linearRampToValueAtTime(0.062, Math.max(introSec + 0.8, totalDuration - outroSec + 0.6));
    padGain.gain.exponentialRampToValueAtTime(0.0005, totalDuration);
    padGain.connect(masterGain);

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

  if (customMusicBuffer) {
    const musicSource = mixCtx.createBufferSource();
    musicSource.buffer = customMusicBuffer;
    musicSource.loop = true;

    const musicGain = mixCtx.createGain();
    const baseVol = Math.max(0.02, Math.min(0.6, musicVolume));
    const duckVol = Math.max(0.015, Math.min(baseVol * 0.5, 0.16));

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

interface WebCodecsConfigPair {
  videoConfig: VideoEncoderConfig;
  audioConfig: AudioEncoderConfig;
  webmVideoCodec?: 'V_VP8' | 'V_VP9';
}

async function detectMp4WebCodecs(
  width: number,
  height: number,
  fps: number,
  bitrate: number,
  sampleRate: number
): Promise<WebCodecsConfigPair | null> {
  if (
    typeof VideoEncoder === 'undefined' ||
    typeof AudioEncoder === 'undefined' ||
    typeof VideoFrame === 'undefined' ||
    typeof AudioData === 'undefined'
  ) {
    return null;
  }

  const audioCandidates: AudioEncoderConfig[] = [
    { codec: 'mp4a.40.2', numberOfChannels: 2, sampleRate, bitrate: 128_000 },
    { codec: 'mp4a.40.2', numberOfChannels: 2, sampleRate, bitrate: 96_000 },
  ];

  let supportedAudio: AudioEncoderConfig | null = null;
  for (const cfg of audioCandidates) {
    try {
      const check = await AudioEncoder.isConfigSupported(cfg);
      if (check.supported) {
        supportedAudio = check.config || cfg;
        break;
      }
    } catch {}
  }
  if (!supportedAudio) return null;

  const h264Codecs =
    width <= 1280
      ? ['avc1.42E01F', 'avc1.42001f', 'avc1.4d0028', 'avc1.640028']
      : ['avc1.4d0028', 'avc1.640028', 'avc1.42002a', 'avc1.42E028'];

  const hwModes: HardwareAcceleration[] = ['prefer-hardware', 'no-preference'];

  for (const hw of hwModes) {
    for (const codec of h264Codecs) {
      const variants: VideoEncoderConfig[] = [
        {
          codec,
          width,
          height,
          bitrate,
          framerate: fps,
          latencyMode: 'realtime',
          hardwareAcceleration: hw,
          avc: { format: 'avc' },
        },
        {
          codec,
          width,
          height,
          bitrate,
          framerate: fps,
          avc: { format: 'avc' },
        },
      ];
      for (const cfg of variants) {
        try {
          const check = await VideoEncoder.isConfigSupported(cfg);
          if (check.supported) {
            return {
              videoConfig: { ...(check.config || cfg), avc: { format: 'avc' } },
              audioConfig: supportedAudio,
            };
          }
        } catch {}
      }
    }
  }
  return null;
}

async function detectWebmWebCodecs(
  width: number,
  height: number,
  fps: number,
  bitrate: number,
  sampleRate: number
): Promise<WebCodecsConfigPair | null> {
  if (
    typeof VideoEncoder === 'undefined' ||
    typeof AudioEncoder === 'undefined' ||
    typeof VideoFrame === 'undefined' ||
    typeof AudioData === 'undefined'
  ) {
    return null;
  }

  let supportedAudio: AudioEncoderConfig | null = null;
  for (const br of [128_000, 96_000]) {
    try {
      const cfg: AudioEncoderConfig = {
        codec: 'opus',
        numberOfChannels: 2,
        sampleRate,
        bitrate: br,
      };
      const check = await AudioEncoder.isConfigSupported(cfg);
      if (check.supported) {
        supportedAudio = check.config || cfg;
        break;
      }
    } catch {}
  }
  if (!supportedAudio) return null;

  // Prefer VP8 first — dramatically faster software encoding than VP9 with great quality
  const candidates: Array<{ codec: string; muxCodec: 'V_VP8' | 'V_VP9' }> = [
    { codec: 'vp8', muxCodec: 'V_VP8' },
    { codec: 'vp09.00.10.08', muxCodec: 'V_VP9' },
  ];

  for (const c of candidates) {
    for (const hw of ['prefer-hardware', 'no-preference'] as HardwareAcceleration[]) {
      try {
        const cfg: VideoEncoderConfig = {
          codec: c.codec,
          width,
          height,
          bitrate,
          framerate: fps,
          latencyMode: 'realtime',
          hardwareAcceleration: hw,
        };
        const check = await VideoEncoder.isConfigSupported(cfg);
        if (check.supported) {
          return {
            videoConfig: check.config || cfg,
            audioConfig: supportedAudio,
            webmVideoCodec: c.muxCodec,
          };
        }
      } catch {}
    }
  }
  return null;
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
    quality = 'fast',
    includeAmbientPad,
    customMusicFile = null,
    musicVolume = 0.34,
    signal,
    onProgress,
  } = options;

  const isHD = quality === 'hd';
  const W = 1280;
  const H = 720;
  const OUTPUT_W = isHD ? 1920 : 1280;
  const OUTPUT_H = isHD ? 1080 : 720;
  const SCALE_X = OUTPUT_W / W;
  const SCALE_Y = OUTPUT_H / H;
  const FPS = isHD ? 30 : 24;
  const VIDEO_BITRATE = isHD ? 4_200_000 : 2_600_000;
  const RESOLUTION_LABEL = isHD ? '1920 × 1080 HD' : '1280 × 720 HD';
  const FILE_TAG = isHD ? '1080p' : '720p';
  const SAMPLE_RATE = 48000;
  const FRAME_DURATION_US = Math.round(1_000_000 / FPS);

  const canvas = document.createElement('canvas');
  canvas.width = OUTPUT_W;
  canvas.height = OUTPUT_H;
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) {
    throw new Error('Could not initialize video renderer in this browser.');
  }

  if (typeof OfflineAudioContext === 'undefined') {
    throw new Error('Audio mixing is not supported in this browser. Try Chrome, Edge, or Firefox.');
  }

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await Promise.race([document.fonts.ready, sleep(600)]);
    } catch {}
  }

  onProgress?.({
    phase: 'preparing',
    percent: 4,
    currentScene: 0,
    totalScenes: CINEMA_SCENES.length,
    label: 'Preparing sanctuary scenes & audio…',
  });

  await yieldToBrowser();
  if (signal?.aborted) throw new Error('Export cancelled.');

  // Pre-build cached gradients, glow orb sprite, icon, and chapter text layouts
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#02100b');
  bgGrad.addColorStop(0.5, '#062118');
  bgGrad.addColorStop(1, '#03120c');

  const leftScrim = ctx.createLinearGradient(0, 0, W * 0.58, 0);
  leftScrim.addColorStop(0, 'rgba(3, 18, 13, 0.62)');
  leftScrim.addColorStop(0.75, 'rgba(4, 24, 17, 0.28)');
  leftScrim.addColorStop(1, 'rgba(4, 24, 17, 0)');

  const progGrad = ctx.createLinearGradient(72, 0, W - 72, 0);
  progGrad.addColorStop(0, '#34d399');
  progGrad.addColorStop(0.5, '#dfb15b');
  progGrad.addColorStop(1, '#fce09b');

  const waveBarGrad = ctx.createLinearGradient(0, H - 116, 0, H - 72);
  waveBarGrad.addColorStop(0, '#fce09b');
  waveBarGrad.addColorStop(0.55, '#dfb15b');
  waveBarGrad.addColorStop(1, 'rgba(52, 211, 153, 0.55)');

  const glowSprite = buildGlowOrbSprite(48);
  const welcomeAssets = buildWelcomeSceneAssets();
  const chapterLayouts = precomputeChapterLayouts(ctx);

  // Fetch icon + ALL 9 chapter audio files + optional custom music IN PARALLEL!
  const decodeCtx = new OfflineAudioContext(1, 2, SAMPLE_RATE);

  const iconPromise = loadImage(MUSLIM_HABIBI_APP_ICON);
  let loadedCount = 0;
  const audioBuffersPromise = Promise.all(
    CINEMA_SCENES.map(async (scene) => {
      const bytes = await fetchChapterAudioBytes(scene.id, style, signal);
      const decoded = await decodeCtx.decodeAudioData(bytes.slice(0));
      loadedCount++;
      onProgress?.({
        phase: 'preparing',
        percent: 6 + Math.round((loadedCount / CINEMA_SCENES.length) * 20),
        currentScene: loadedCount,
        totalScenes: CINEMA_SCENES.length,
        label: `Loaded audio ${loadedCount} of ${CINEMA_SCENES.length}…`,
      });
      return decoded;
    })
  );

  const customMusicPromise = customMusicFile
    ? customMusicFile
        .arrayBuffer()
        .then((bytes) => decodeCtx.decodeAudioData(bytes.slice(0)))
        .catch(() => {
          throw new Error(
            'Could not read your uploaded audio file. Please pick a standard MP3, WAV, or M4A file.'
          );
        })
    : Promise.resolve(null);

  // Pre-render static backdrops one by one yielding between scenes so the UI never freezes
  const introBackdrop = buildStaticSceneBackdrop(-1, W, H);
  await yieldToBrowser();
  const chapterBackdrops: HTMLCanvasElement[] = [];
  for (let i = 0; i < CINEMA_SCENES.length; i++) {
    if (signal?.aborted) throw new Error('Export cancelled.');
    chapterBackdrops.push(buildStaticSceneBackdrop(CINEMA_SCENES[i].id - 1, W, H));
    await yieldToBrowser();
  }

  const [iconImg, sceneBuffers, customMusicBuffer] = await Promise.all([
    iconPromise,
    audioBuffersPromise,
    customMusicPromise,
  ]);

  if (signal?.aborted) throw new Error('Export cancelled.');

  // Compute exact timeline (4.2s 3D welcoming opener so flying cast lands smoothly)
  const INTRO_SEC = 4.2;
  const SCENE_GAP_SEC = 0.28;
  const OUTRO_SEC = 2.0;

  const timeline: TimelineEntry[] = [];
  let cursor = INTRO_SEC;
  for (let i = 0; i < CINEMA_SCENES.length; i++) {
    const dur = sceneBuffers[i].duration;
    const start = cursor;
    const audioStart = start + 0.1;
    const audioEnd = audioStart + dur;
    const end = audioEnd + SCENE_GAP_SEC;
    timeline.push({ sceneIdx: i, start, audioStart, audioEnd, end });
    cursor = end;
  }
  const TOTAL_DURATION = cursor + OUTRO_SEC;

  onProgress?.({
    phase: 'preparing',
    percent: 30,
    currentScene: CINEMA_SCENES.length,
    totalScenes: CINEMA_SCENES.length,
    label: 'Mastering stereo soundtrack…',
  });
  await yieldToBrowser();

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

  // Lightweight deterministic 3D floating sparkles (zero per-frame allocations)
  const rand = seededRandom(202607);
  const particles: Particle3D[] = Array.from({ length: 42 }, (_, idx) => ({
    x: (rand() - 0.5) * 1450,
    y: (rand() - 0.5) * 860,
    z: (rand() - 0.5) * 460,
    r: 2.2 + rand() * 4.0,
    speedY: 22 + rand() * 34,
    spin: (rand() - 0.5) * 2.0,
    phase: rand() * Math.PI * 2,
    isDiamond: idx % 3 === 0,
  }));

  const draw3DParticles = (t: number, energy: number, alpha = 1) => {
    ctx.save();
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const yWrapped = ((((p.y - t * p.speedY + 430) % 860) + 860) % 860) - 430;
      const xDrift = p.x + Math.sin(t * 0.65 + p.phase) * 28;
      const zOrbit = p.z + Math.cos(t * 0.5 + p.phase) * 40;
      const denom = Math.max(40, 520 + zOrbit);
      const scale = 560 / denom;
      const px = W / 2 + xDrift * scale;
      const py = H / 2 + yWrapped * scale;
      const size = p.r * scale * (1 + energy * 0.25);
      if (size < 0.8) continue;

      const depthAlpha = clamp01(0.18 + ((260 - zOrbit) / 520) * 0.58) * alpha;
      if (p.isDiamond) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * p.spin + p.phase);
        ctx.fillStyle = `rgba(252, 224, 155, ${depthAlpha * 0.88})`;
        ctx.beginPath();
        ctx.moveTo(0, -size * 1.35);
        ctx.lineTo(size * 0.9, 0);
        ctx.lineTo(0, size * 1.35);
        ctx.lineTo(-size * 0.9, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        const gs = size * 3.0;
        ctx.globalAlpha = depthAlpha * 0.95;
        ctx.drawImage(glowSprite, px - gs, py - gs, gs * 2, gs * 2);
        ctx.globalAlpha = 1;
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
    ctx.translate(cx, cy + Math.sin(t * 2.2) * 8);
    const scaleX = Math.max(0.2, Math.abs(Math.cos(tiltAngle)));
    const s = bounceScale * (1 + energy * 0.08);
    ctx.scale(scaleX * s, s);

    const haloR = Math.max(0.1, size * (0.76 + energy * 0.2));
    ctx.fillStyle = 'rgba(252, 224, 155, 0.14)';
    ctx.beginPath();
    ctx.arc(0, 0, haloR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, size * 0.56, size * 0.34, size * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.drawImage(iconImg, -size / 2, -size / 2, size, size);
    ctx.restore();
  };

  const drawGoldenSweepWipe = (progress: number) => {
    if (progress <= 0 || progress >= 1) return;
    const x = -280 + progress * (W + 560);
    const alpha = Math.sin(progress * Math.PI) * 0.34;
    ctx.save();
    ctx.fillStyle = `rgba(252, 224, 155, ${alpha})`;
    ctx.transform(1, 0, -0.32, 1, 0, 0);
    ctx.fillRect(x - 100, -40, 200, H + 80);
    ctx.restore();
  };

  const freqData = new Uint8Array(64);
  let activeTimelineHint = 0;

  const drawFrameAtTime = (t: number, smoothEnergy: number, speechEnergy: number) => {
    fillSynthSpectrum(freqData, Math.max(smoothEnergy, speechEnergy * 0.9), t);

    ctx.save();
    if (SCALE_X !== 1 || SCALE_Y !== 1) {
      ctx.scale(SCALE_X, SCALE_Y);
    }

    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    if (t < INTRO_SEC) {
      drawHabibiWelcomeScene3D({
        ctx,
        W,
        H,
        t,
        introSec: INTRO_SEC,
        smoothEnergy,
        speechEnergy,
        introBackdrop,
        glowSprite,
        assets: welcomeAssets,
        draw3DExtrudedStar,
        draw3DAstrolabeRings,
        draw3DParticles,
        draw3DFlipEmblem,
      });
    } else if (t >= TOTAL_DURATION - OUTRO_SEC) {
      const localT = t - (TOTAL_DURATION - OUTRO_SEC);
      const fadeIn = easeOutCubic(Math.min(1, localT / 0.5));
      const fadeOut = localT > OUTRO_SEC - 0.45 ? Math.max(0, (OUTRO_SEC - localT) / 0.45) : 1;
      const alpha = fadeIn * fadeOut;
      const enterBounce = easeOutBack(clamp01(localT / 0.7), 1.8);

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
      draw3DAstrolabeRings(ctx, W / 2, H / 2 - 36, 152, t, 0.68 * alpha, enterBounce, glowSprite);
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
      ctx.translate(W / 2, H / 2 + 18 + (1 - enterBounce) * 32);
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
      if (t < timeline[activeTimelineHint]?.start) {
        activeTimelineHint = 0;
      }
      while (activeTimelineHint < timeline.length - 1 && t >= timeline[activeTimelineHint].end) {
        activeTimelineHint++;
      }
      const active = timeline[activeTimelineHint] || timeline[timeline.length - 1];
      const scene = CINEMA_SCENES[active.sceneIdx];
      const layout = chapterLayouts[active.sceneIdx];
      const visualSceneIdx = scene.id - 1;
      const localT = t - active.start;
      const sceneDur = Math.max(0.1, active.end - active.start);
      const fadeIn = easeOutCubic(Math.min(1, localT / 0.4));
      const fadeOut = localT > sceneDur - 0.34 ? Math.max(0, (sceneDur - localT) / 0.34) : 1;
      const alpha = fadeIn * fadeOut;
      const bounceIn = easeOutBack(clamp01(localT / 0.6), 1.65);

      ctx.drawImage(chapterBackdrops[active.sceneIdx] || introBackdrop, 0, 0, W, H);
      ctx.fillStyle = leftScrim;
      ctx.fillRect(0, 0, W * 0.62, H);

      const starCx = 972;
      const starCy = 180 + Math.sin(t * 1.4) * 7;
      draw3DAstrolabeRings(ctx, starCx, starCy, 72, t, 0.36 * alpha, bounceIn * (1 + smoothEnergy * 0.08), glowSprite);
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

      draw3DParticles(t, smoothEnergy, alpha * 0.52);
      drawAnimatedSceneOverlays(ctx, visualSceneIdx, W, H, t, alpha);
      drawChapterCast(ctx, visualSceneIdx, localT, t, speechEnergy, alpha, H - 56);
      if (localT < 0.65) {
        drawGoldenSweepWipe(clamp01(localT / 0.65));
      }

      ctx.fillStyle = 'rgba(223, 177, 91, 0.45)';
      ctx.fillRect(72, 46, W - 144, 1.5);

      ctx.save();
      ctx.globalAlpha = alpha;

      draw3DFlipEmblem(
        98,
        92,
        48,
        t,
        easeOutBack(clamp01(localT / 0.5), 2.0),
        Math.sin(t * 1.5) * 0.18,
        smoothEnergy,
        alpha
      );

      ctx.textAlign = 'left';
      ctx.fillStyle = '#fce09b';
      ctx.font = '700 18px system-ui, -apple-system, sans-serif';
      ctx.fillText(
        `${String(active.sceneIdx + 1).padStart(2, '0')} / ${String(CINEMA_SCENES.length).padStart(2, '0')}  ·  ${scene.badge}`,
        136,
        98
      );

      ctx.textAlign = 'right';
      ctx.fillStyle = '#dcf5e8';
      ctx.font = '600 16px system-ui, -apple-system, sans-serif';
      ctx.fillText('Muslim Habibi', W - 72, 98);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#fce09b';
      ctx.font = '500 28px Georgia, serif';
      ctx.fillText(scene.arabicTitle, 72, 186 + (1 - bounceIn) * 22);

      const headlineBounce = easeOutBack(clamp01((localT - 0.1) / 0.55), 1.75);
      ctx.save();
      ctx.translate(72, 240 + (1 - headlineBounce) * 26);
      ctx.scale(0.92 + 0.08 * headlineBounce, 0.92 + 0.08 * headlineBounce);
      ctx.font = '800 38px system-ui, -apple-system, sans-serif';
      for (let idx = 0; idx < layout.titleLines.length; idx++) {
        const line = layout.titleLines[idx];
        ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
        ctx.fillText(line, 0, idx * 44 + 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(line, 0, idx * 44);
      }
      ctx.restore();

      // Precomputed caption card — ZERO measureText calls inside render loop
      const lastPage = layout.pages[layout.pages.length - 1];
      const totalWordCount = lastPage ? lastPage.endWord : 1;
      const audioDur = Math.max(0.1, active.audioEnd - active.audioStart);
      const speechRatio =
        t <= active.audioStart ? -1 : Math.min(0.9999, (t - active.audioStart) / audioDur);
      const exactWordPos = speechRatio < 0 ? 0 : speechRatio * totalWordCount;
      const currentWordIdx = speechRatio < 0 ? -1 : Math.floor(exactWordPos);
      const wordLocalProgress = speechRatio < 0 ? 0 : exactWordPos - currentWordIdx;

      const clampedWord = Math.max(0, currentWordIdx);
      let activePageIdx = 0;
      for (let pi = 0; pi < layout.pages.length; pi++) {
        if (clampedWord >= layout.pages[pi].startWord && clampedWord < layout.pages[pi].endWord) {
          activePageIdx = pi;
          break;
        }
      }
      const page = layout.pages[activePageIdx] || layout.pages[0];

      ctx.fillStyle = 'rgba(4, 24, 17, 0.84)';
      drawRoundedRectPath(ctx, layout.boxX, layout.boxY, layout.boxW, layout.boxH, 22);
      ctx.fill();
      ctx.strokeStyle = 'rgba(223, 177, 91, 0.48)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = 'rgba(252, 224, 155, 0.65)';
      drawRoundedRectPath(ctx, layout.boxX + 26, layout.boxY + 12, 46, 3, 2);
      ctx.fill();

      ctx.font = `600 ${page.fontSize}px system-ui, -apple-system, sans-serif`;
      for (let wi = 0; wi < page.placed.length; wi++) {
        const pw = page.placed[wi];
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
        } else {
          ctx.textAlign = 'left';
          ctx.fillStyle =
            pw.globalIdx < currentWordIdx ? '#ffffff' : 'rgba(218, 238, 228, 0.78)';
          ctx.fillText(pw.word, pw.x, pw.y);
        }
      }

      const dotCount = layout.pages.length;
      for (let di = 0; di < dotCount; di++) {
        ctx.fillStyle = di === activePageIdx ? '#fce09b' : 'rgba(255, 255, 255, 0.28)';
        ctx.beginPath();
        ctx.arc(layout.dotsStartX + di * 12, layout.dotY, di === activePageIdx ? 3.8 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(158, 216, 187, 0.85)';
      ctx.font = '600 12px system-ui, -apple-system, sans-serif';
      ctx.fillText(`Part ${activePageIdx + 1} of ${dotCount}`, layout.boxX + 28, layout.dotY + 4);

      ctx.restore();

      drawAudioWaveBars(ctx, 72, H - 72, 280, freqData, 0.92 * alpha, t, waveBarGrad);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      drawRoundedRectPath(ctx, 72, H - 50, W - 144, 6, 3);
      ctx.fill();
      const totalRatio = clamp01(t / TOTAL_DURATION);
      ctx.fillStyle = progGrad;
      drawRoundedRectPath(ctx, 72, H - 50, Math.max(10, (W - 144) * totalRatio), 6, 3);
      ctx.fill();
    }

    ctx.restore();
  };

  // Shared non-freezing offline WebCodecs runner for BOTH MP4 (H.264+AAC) and WebM (VP8/VP9+Opus)
  const runOfflineWebCodecs = async (
    kind: 'mp4' | 'webm',
    cfg: WebCodecsConfigPair
  ): Promise<Blob> => {
    const isMp4 = kind === 'mp4';
    const mp4Target = isMp4 ? new Mp4ArrayBufferTarget() : null;
    const webmTarget = !isMp4 ? new WebmArrayBufferTarget() : null;

    const mp4Muxer = isMp4
      ? new Mp4Muxer({
          target: mp4Target!,
          video: { codec: 'avc', width: OUTPUT_W, height: OUTPUT_H },
          audio: { codec: 'aac', numberOfChannels: 2, sampleRate: SAMPLE_RATE },
          fastStart: 'in-memory',
        })
      : null;

    const webmMuxer = !isMp4
      ? new WebmMuxer({
          target: webmTarget!,
          video: {
            codec: cfg.webmVideoCodec || 'V_VP8',
            width: OUTPUT_W,
            height: OUTPUT_H,
            frameRate: FPS,
          },
          audio: {
            codec: 'A_OPUS',
            numberOfChannels: 2,
            sampleRate: SAMPLE_RATE,
          },
        })
      : null;

    let videoEncoder: VideoEncoder | null = null;
    let audioEncoder: AudioEncoder | null = null;
    let fatalError: Error | null = null;

    try {
      videoEncoder = new VideoEncoder({
        output: (chunk, meta) => {
          if (mp4Muxer) mp4Muxer.addVideoChunk(chunk, meta);
          else webmMuxer!.addVideoChunk(chunk, meta);
        },
        error: (err) => {
          fatalError = err instanceof Error ? err : new Error(String(err));
        },
      });
      videoEncoder.configure(cfg.videoConfig);

      audioEncoder = new AudioEncoder({
        output: (chunk, meta) => {
          if (mp4Muxer) mp4Muxer.addAudioChunk(chunk, meta);
          else webmMuxer!.addAudioChunk(chunk, meta);
        },
        error: (err) => {
          fatalError = err instanceof Error ? err : new Error(String(err));
        },
      });
      audioEncoder.configure(cfg.audioConfig);

      // 1. Encode stereo audio cleanly using a reusable scratch buffer (padded tail chunk)
      onProgress?.({
        phase: 'encoding',
        percent: 33,
        currentScene: 0,
        totalScenes: CINEMA_SCENES.length,
        label: 'Encoding studio audio track…',
      });

      const audioBuf = mixedAudio.buffer;
      const chLeft = audioBuf.getChannelData(0);
      const chRight = audioBuf.numberOfChannels > 1 ? audioBuf.getChannelData(1) : chLeft;
      const totalSamples = audioBuf.length;
      const chunkSize = isMp4 ? 1024 : 960; // 1024 for AAC, 960 (20ms @ 48kHz) for Opus
      const planarScratch = new Float32Array(chunkSize * 2);
      let lastYield = performance.now();
      let lastReport = lastYield;

      for (let offset = 0; offset < totalSamples; offset += chunkSize) {
        if (signal?.aborted) throw new Error('Export cancelled.');
        if (fatalError) throw fatalError;

        const frames = Math.min(chunkSize, totalSamples - offset);
        if (frames < chunkSize) {
          planarScratch.fill(0);
        }
        planarScratch.set(chLeft.subarray(offset, offset + frames), 0);
        planarScratch.set(chRight.subarray(offset, offset + frames), chunkSize);

        const audioData = new AudioData({
          format: 'f32-planar',
          sampleRate: SAMPLE_RATE,
          numberOfFrames: chunkSize,
          numberOfChannels: 2,
          timestamp: Math.round((offset * 1_000_000) / SAMPLE_RATE),
          data: planarScratch,
        });
        audioEncoder.encode(audioData);
        audioData.close();

        while (audioEncoder.encodeQueueSize > 20) {
          if (signal?.aborted) throw new Error('Export cancelled.');
          if (fatalError) throw fatalError;
          await sleep(2);
          lastYield = performance.now();
        }

        const now = performance.now();
        if (now - lastYield >= 10) {
          if (now - lastReport >= 140) {
            lastReport = now;
            onProgress?.({
              phase: 'encoding',
              percent: Math.min(40, 33 + Math.round((offset / totalSamples) * 7)),
              currentScene: 0,
              totalScenes: CINEMA_SCENES.length,
              label: 'Encoding studio audio track…',
            });
          }
          await yieldToBrowser();
          lastYield = performance.now();
        }
      }

      // 2. Render & encode video frames with 10ms cooperative UI yield budget
      const totalFrames = mixedAudio.totalFrames;
      const encodeStartedAt = performance.now();
      lastYield = encodeStartedAt;
      lastReport = 0;
      let sceneHint = 0;

      for (let fi = 0; fi < totalFrames; fi++) {
        if (signal?.aborted) throw new Error('Export cancelled.');
        if (fatalError) throw fatalError;

        const t = fi / FPS;
        drawFrameAtTime(t, mixedAudio.frameEnergies[fi] ?? 0, mixedAudio.speechEnergies[fi] ?? 0);

        const videoFrame = new VideoFrame(canvas, {
          timestamp: fi * FRAME_DURATION_US,
          duration: FRAME_DURATION_US,
        });
        videoEncoder.encode(videoFrame, { keyFrame: fi % (FPS * 2) === 0 });
        videoFrame.close();

        while (videoEncoder.encodeQueueSize > 6) {
          if (signal?.aborted) throw new Error('Export cancelled.');
          if (fatalError) throw fatalError;
          await sleep(3);
          lastYield = performance.now();
        }

        const now = performance.now();
        if (now - lastYield >= 10 || fi === totalFrames - 1) {
          if (now - lastReport >= 150 || fi === totalFrames - 1) {
            lastReport = now;
            while (sceneHint < timeline.length - 1 && t >= timeline[sceneHint].end) {
              sceneHint++;
            }
            const active = timeline[sceneHint];
            const sceneNum =
              active && t >= active.start
                ? active.sceneIdx + 1
                : t < INTRO_SEC
                ? 1
                : CINEMA_SCENES.length;
            const ratio = (fi + 1) / totalFrames;
            const elapsedSec = (now - encodeStartedAt) / 1000;
            const etaSeconds =
              ratio > 0.04 && elapsedSec > 0.5
                ? Math.max(1, Math.round((elapsedSec / ratio) * (1 - ratio)))
                : null;
            onProgress?.({
              phase: 'rendering',
              percent: Math.min(96, 40 + Math.round(ratio * 56)),
              currentScene: sceneNum,
              totalScenes: CINEMA_SCENES.length,
              etaSeconds,
              label:
                t < INTRO_SEC
                  ? `Creating ${FILE_TAG} opening scene…`
                  : t >= TOTAL_DURATION - OUTRO_SEC
                  ? `Creating ${FILE_TAG} closing scene…`
                  : `Creating chapter ${sceneNum} of ${CINEMA_SCENES.length}…`,
            });
          }
          await yieldToBrowser();
          lastYield = performance.now();
        }
      }

      onProgress?.({
        phase: 'encoding',
        percent: 98,
        currentScene: CINEMA_SCENES.length,
        totalScenes: CINEMA_SCENES.length,
        etaSeconds: 1,
        label: `Finalizing smooth ${FILE_TAG} video…`,
      });

      await audioEncoder.flush();
      await videoEncoder.flush();
      if (fatalError) throw fatalError;

      audioEncoder.close();
      audioEncoder = null;
      videoEncoder.close();
      videoEncoder = null;

      if (mp4Muxer && mp4Target) {
        mp4Muxer.finalize();
        const blob = new Blob([mp4Target.buffer], { type: 'video/mp4' });
        if (blob.size < 1024) throw new Error('Generated MP4 file was empty.');
        return blob;
      }

      webmMuxer!.finalize();
      const blob = new Blob([webmTarget!.buffer], { type: 'video/webm' });
      if (blob.size < 1024) throw new Error('Generated WebM file was empty.');
      return blob;
    } finally {
      try {
        if (videoEncoder && videoEncoder.state !== 'closed') videoEncoder.close();
      } catch {}
      try {
        if (audioEncoder && audioEncoder.state !== 'closed') audioEncoder.close();
      } catch {}
    }
  };

  // ---------------------------------------------------------------------------
  // ENGINE 1: Fast Offline WebCodecs MP4 (H.264 + AAC) — Mac/Win Chrome, Edge, Safari
  // ---------------------------------------------------------------------------
  const mp4Support = await detectMp4WebCodecs(OUTPUT_W, OUTPUT_H, FPS, VIDEO_BITRATE, SAMPLE_RATE);
  if (mp4Support) {
    try {
      const mp4Blob = await runOfflineWebCodecs('mp4', mp4Support);
      onProgress?.({
        phase: 'done',
        percent: 100,
        currentScene: CINEMA_SCENES.length,
        totalScenes: CINEMA_SCENES.length,
        etaSeconds: 0,
        label: `${FILE_TAG} MP4 ready!`,
      });
      return {
        blob: mp4Blob,
        filename: `Muslim-Habibi-Story-${FILE_TAG}.mp4`,
        mimeType: 'video/mp4',
        resolutionLabel: RESOLUTION_LABEL,
      };
    } catch (err) {
      if (signal?.aborted) throw new Error('Export cancelled.');
      console.warn('[Story Video Exporter] Offline MP4 failed, trying offline WebM:', err);
    }
  }

  // ---------------------------------------------------------------------------
  // ENGINE 2: Fast Offline WebCodecs WebM (VP8/VP9 + Opus) — Linux Chrome, Firefox, etc.
  // ZERO real-time wait & ZERO freezing! Upgrades to MP4 if server remux responds quickly.
  // ---------------------------------------------------------------------------
  const webmSupport = await detectWebmWebCodecs(OUTPUT_W, OUTPUT_H, FPS, VIDEO_BITRATE, SAMPLE_RATE);
  if (webmSupport) {
    try {
      const webmBlob = await runOfflineWebCodecs('webm', webmSupport);
      let finalBlob = webmBlob;
      let finalMime = 'video/webm';
      let finalExt = 'webm';

      // Best-effort quick upgrade to MP4 via server FFmpeg (only if under 55MB & within 18s)
      if (webmBlob.size <= 55 * 1024 * 1024) {
        onProgress?.({
          phase: 'encoding',
          percent: 98,
          currentScene: CINEMA_SCENES.length,
          totalScenes: CINEMA_SCENES.length,
          etaSeconds: null,
          label: 'Converting to universal MP4…',
        });
        try {
          const remuxCtrl = new AbortController();
          const remuxTimer = window.setTimeout(() => remuxCtrl.abort(), 18000);
          const onParentAbort = () => remuxCtrl.abort();
          signal?.addEventListener('abort', onParentAbort, { once: true });
          try {
            const remuxRes = await fetch(`/api/story/video/remux-mp4?fps=${FPS}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/octet-stream' },
              body: webmBlob,
              signal: remuxCtrl.signal,
            });
            if (remuxRes.ok) {
              const remuxed = await remuxRes.blob();
              if (remuxed.size > 1024) {
                finalBlob = remuxed;
                finalMime = 'video/mp4';
                finalExt = 'mp4';
              }
            }
          } finally {
            window.clearTimeout(remuxTimer);
            signal?.removeEventListener('abort', onParentAbort);
          }
        } catch {
          if (signal?.aborted) throw new Error('Export cancelled.');
          // Return crisp offline WebM cleanly if server remux isn't available (e.g. static deploy)
        }
      }

      onProgress?.({
        phase: 'done',
        percent: 100,
        currentScene: CINEMA_SCENES.length,
        totalScenes: CINEMA_SCENES.length,
        etaSeconds: 0,
        label: `${FILE_TAG} ${finalExt.toUpperCase()} ready!`,
      });
      return {
        blob: finalBlob,
        filename: `Muslim-Habibi-Story-${FILE_TAG}.${finalExt}`,
        mimeType: finalMime,
        resolutionLabel: RESOLUTION_LABEL,
      };
    } catch (err) {
      if (signal?.aborted) throw new Error('Export cancelled.');
      console.warn('[Story Video Exporter] Offline WebM failed, falling back to MediaRecorder:', err);
    }
  }

  // ---------------------------------------------------------------------------
  // ENGINE 3: Safe rAF MediaRecorder fallback (only if WebCodecs unavailable)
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
      await Promise.race([liveCtx.resume(), sleep(1500)]);
    }

    const playbackStart = liveCtx.currentTime + 0.1;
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
        opts: {
          mimeType: preferred.mimeType,
          videoBitsPerSecond: VIDEO_BITRATE,
          audioBitsPerSecond: 128_000,
        },
        mt: preferred.mimeType,
      },
      {
        opts: { mimeType: 'video/webm;codecs=vp8,opus', videoBitsPerSecond: VIDEO_BITRATE },
        mt: 'video/webm;codecs=vp8,opus',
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
      } catch {}
    }
    if (!recorder) {
      throw new Error('Could not start video recording in this browser.');
    }

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    const donePromise = new Promise<Blob>((resolve, reject) => {
      recorder!.onstop = () => {
        const outBlob = new Blob(chunks, { type: mimeType });
        if (outBlob.size === 0) {
          reject(new Error('Recorded video was empty. Keep this tab visible and try again.'));
          return;
        }
        resolve(outBlob);
      };
      recorder!.onerror = () => reject(new Error('An error occurred while recording the video.'));
    });

    drawFrameAtTime(0, 0, 0);
    recorder.start(500);

    await new Promise<void>((resolve, reject) => {
      let rafId = 0;
      let lastReport = 0;
      let settled = false;
      const wallStart = performance.now();
      let useWallClock = false;

      const cleanup = () => {
        if (rafId) window.cancelAnimationFrame(rafId);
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
        const wallElapsed = (performance.now() - wallStart) / 1000;
        const audioElapsed = liveCtx.currentTime - playbackStart;
        if (!useWallClock && wallElapsed > 2.5 && audioElapsed <= 0.05) {
          useWallClock = true;
        }
        const elapsed = useWallClock ? wallElapsed : Math.max(0, audioElapsed);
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
          onProgress?.({
            phase: 'rendering',
            percent: Math.min(96, 35 + Math.round((t / TOTAL_DURATION) * 61)),
            currentScene: sceneNum,
            totalScenes: CINEMA_SCENES.length,
            etaSeconds: Math.max(1, Math.round(TOTAL_DURATION - t)),
            label: `Recording chapter ${sceneNum} of ${CINEMA_SCENES.length}…`,
          });
        }

        if (elapsed >= TOTAL_DURATION) {
          settled = true;
          cleanup();
          resolve();
          return;
        }
        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    });

    if (recorder.state === 'recording') {
      try {
        recorder.requestData();
      } catch {}
      recorder.stop();
    }
    const finalBlob = await donePromise;
    canvasStream.getTracks().forEach((track) => track.stop());

    onProgress?.({
      phase: 'done',
      percent: 100,
      currentScene: CINEMA_SCENES.length,
      totalScenes: CINEMA_SCENES.length,
      etaSeconds: 0,
      label: `${FILE_TAG} ${ext.toUpperCase()} ready!`,
    });

    return {
      blob: finalBlob,
      filename: `Muslim-Habibi-Story-${FILE_TAG}.${ext}`,
      mimeType,
      resolutionLabel: RESOLUTION_LABEL,
    };
  } finally {
    try {
      await liveCtx.close();
    } catch {}
  }
}
