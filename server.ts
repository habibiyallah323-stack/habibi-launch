import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { spawn } from 'child_process';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import { CINEMA_SCENES, type NarratorStyle } from './src/data/storyScenes.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const DATA_DIR = path.resolve(process.cwd(), '.data');
const UPLOAD_DIR = path.resolve(DATA_DIR, 'releases');
const STORY_AUDIO_DIR = path.resolve(DATA_DIR, 'story-audio');
const VIDEO_REMUX_DIR = path.resolve(DATA_DIR, 'video-remux');
const AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');
const RELEASES_FILE = path.resolve(DATA_DIR, 'releases-meta.json');
const VISITS_FILE = path.resolve(DATA_DIR, 'visits-meta.json');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });
fs.mkdirSync(STORY_AUDIO_DIR, { recursive: true });
fs.mkdirSync(VIDEO_REMUX_DIR, { recursive: true });

// Audio TTS requires v1beta; single module-scope client reused across requests
const audioAi =
  process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 0
    ? new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY.trim(),
        apiVersion: 'v1beta',
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })
    : null;

const STORY_VOICE_PROFILES: Record<NarratorStyle, { voice: string; style: string }> = {
  storyteller: {
    voice: 'Charon',
    style: 'Warm, calm, cinematic storyteller with gentle pacing and quiet reverence',
  },
  'warm-guide': {
    voice: 'Kore',
    style: 'Gentle, welcoming spiritual guide speaking softly with warmth and clarity',
  },
  scholar: {
    voice: 'Fenrir',
    style: 'Composed, thoughtful, unhurried narrator with serene dignity',
  },
};

const inFlightStoryAudio = new Map<string, Promise<Buffer>>();
const PRIMARY_TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const FALLBACK_TTS_MODEL = 'gemini-3.8-flash-tts';
let primaryTtsCooldownUntil = 0;

function safeInsideStoryAudioDir(targetPath: string): string | null {
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(STORY_AUDIO_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

function isNarratorStyle(raw: unknown): raw is NarratorStyle {
  return raw === 'storyteller' || raw === 'warm-guide' || raw === 'scholar';
}

function isRetryableTtsError(err: unknown): boolean {
  const e = err as { status?: number; statusCode?: number; message?: string };
  const code = e?.status || e?.statusCode;
  if (code === 429 || code === 503) return true;
  const msg = String(e?.message || '').toUpperCase();
  return msg.includes('RESOURCE_EXHAUSTED') || msg.includes('QUOTA') || msg.includes('RATE LIMIT');
}

async function synthesizeWithTtsModel(
  model: string,
  sceneId: number,
  text: string,
  styleKey: NarratorStyle
): Promise<Buffer> {
  if (!audioAi) {
    throw Object.assign(new Error('Studio narration is not configured on the server.'), {
      statusCode: 503,
    });
  }

  const profile = STORY_VOICE_PROFILES[styleKey];
  const interaction = await audioAi.interactions.create({
    model,
    input: [
      {
        type: 'text',
        text,
        annotations: [
          {
            type: 'speech_metadata',
            style: profile.style,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language: 'en-US',
          voice: profile.voice,
        },
      ],
    },
    store: false,
  });

  const audio = interaction.output_audio;
  if (!audio?.data) {
    throw Object.assign(new Error(`No audio data returned for scene ${sceneId}.`), {
      statusCode: 502,
    });
  }

  return Buffer.from(audio.data, 'base64');
}

async function generateStoryAudioWav(
  sceneId: number,
  text: string,
  styleKey: NarratorStyle
): Promise<Buffer> {
  const tryPrimary = Date.now() >= primaryTtsCooldownUntil;
  const models = tryPrimary
    ? [PRIMARY_TTS_MODEL, FALLBACK_TTS_MODEL]
    : [FALLBACK_TTS_MODEL, PRIMARY_TTS_MODEL];

  let lastError: unknown = null;
  for (let i = 0; i < models.length; i++) {
    const model = models[i];
    try {
      return await synthesizeWithTtsModel(model, sceneId, text, styleKey);
    } catch (err) {
      lastError = err;
      if (model === PRIMARY_TTS_MODEL && isRetryableTtsError(err)) {
        primaryTtsCooldownUntil = Date.now() + 60_000;
      }
      if (!isRetryableTtsError(err) || i === models.length - 1) {
        throw err;
      }
      console.warn(
        `[Story TTS] ${model} quota/overload for scene=${sceneId}; trying ${models[i + 1]}`
      );
    }
  }

  throw lastError || new Error('Unable to generate studio narration.');
}

const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET && process.env.ADMIN_SESSION_SECRET.trim().length > 0
    ? process.env.ADMIN_SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

interface StoredAdminAuth {
  username: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

export interface ReleaseEntry {
  type: 'apk' | 'aab';
  fileName: string;
  storedName: string;
  version: string;
  releaseNotes: string;
  sizeBytes: number;
  uploadedAt: string;
  downloadCount: number;
}

interface PendingUpload {
  id: string;
  fileType: 'apk' | 'aab';
  fileName: string;
  storedName: string;
  version: string;
  releaseNotes: string;
  totalSize: number;
  bytesReceived: number;
  partPath: string;
  createdAt: number;
}

const pendingUploads = new Map<string, PendingUpload>();

function safeInsideUploadDir(targetPath: string): string | null {
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(UPLOAD_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

function sanitizeFileName(raw: string, ext: '.apk' | '.aab'): string {
  const base = path.basename(raw || `muslim-habibi${ext}`).replace(/[^a-zA-Z0-9._-]/g, '_');
  if (base.toLowerCase().endsWith(ext)) {
    return base.slice(0, 120);
  }
  return `${base.replace(/\.[^.]*$/, '').slice(0, 100) || 'muslim-habibi'}${ext}`;
}

function hashPasswordScrypt(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function constantTimeMatch(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function getEnvCredentials(): { username: string; password: string } | null {
  const username = process.env.ADMIN_USERNAME?.trim();
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (username && password) {
    return { username, password };
  }
  return null;
}

function readStoredAdminAuth(): StoredAdminAuth | null {
  try {
    if (!fs.existsSync(AUTH_FILE)) return null;
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as StoredAdminAuth;
    if (parsed?.username && parsed?.salt && parsed?.passwordHash) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function readReleasesMeta(): Partial<Record<'apk' | 'aab', ReleaseEntry>> {
  try {
    if (!fs.existsSync(RELEASES_FILE)) return {};
    const raw = fs.readFileSync(RELEASES_FILE, 'utf8');
    return JSON.parse(raw) as Partial<Record<'apk' | 'aab', ReleaseEntry>>;
  } catch {
    return {};
  }
}

function writeReleasesMeta(meta: Partial<Record<'apk' | 'aab', ReleaseEntry>>): void {
  fs.writeFileSync(RELEASES_FILE, JSON.stringify(meta, null, 2), 'utf8');
}

interface DailyVisitBucket {
  visits: number;
  mobile: number;
  desktop: number;
}

interface VisitLogEntry {
  id: string;
  timestamp: string;
  page: string;
  device: 'mobile' | 'desktop';
  referrer: string;
  visitorHash: string;
}

interface StoredVisitsMeta {
  totalVisits: number;
  mobileVisits: number;
  desktopVisits: number;
  uniqueVisitorHashes: string[];
  daily: Record<string, DailyVisitBucket>;
  sectionCounts: Record<string, number>;
  referrerCounts: Record<string, number>;
  recentVisits: VisitLogEntry[];
}

function createEmptyVisitsMeta(): StoredVisitsMeta {
  return {
    totalVisits: 0,
    mobileVisits: 0,
    desktopVisits: 0,
    uniqueVisitorHashes: [],
    daily: {},
    sectionCounts: {},
    referrerCounts: {},
    recentVisits: [],
  };
}

function readVisitsMeta(): StoredVisitsMeta {
  try {
    if (!fs.existsSync(VISITS_FILE)) return createEmptyVisitsMeta();
    const raw = fs.readFileSync(VISITS_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredVisitsMeta>;
    return {
      totalVisits: typeof parsed.totalVisits === 'number' ? parsed.totalVisits : 0,
      mobileVisits: typeof parsed.mobileVisits === 'number' ? parsed.mobileVisits : 0,
      desktopVisits: typeof parsed.desktopVisits === 'number' ? parsed.desktopVisits : 0,
      uniqueVisitorHashes: Array.isArray(parsed.uniqueVisitorHashes) ? parsed.uniqueVisitorHashes : [],
      daily: parsed.daily && typeof parsed.daily === 'object' ? parsed.daily : {},
      sectionCounts: parsed.sectionCounts && typeof parsed.sectionCounts === 'object' ? parsed.sectionCounts : {},
      referrerCounts: parsed.referrerCounts && typeof parsed.referrerCounts === 'object' ? parsed.referrerCounts : {},
      recentVisits: Array.isArray(parsed.recentVisits) ? parsed.recentVisits : [],
    };
  } catch {
    return createEmptyVisitsMeta();
  }
}

function writeVisitsMeta(meta: StoredVisitsMeta): void {
  fs.writeFileSync(VISITS_FILE, JSON.stringify(meta, null, 2), 'utf8');
}

function signSessionToken(username: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + 12 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ sub: username, exp: expiresAt })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifySessionToken(token: string): { sub: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (!constantTimeMatch(sig, expectedSig)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub: string;
      exp: number;
    };
    if (!decoded?.sub || !decoded?.exp || Date.now() > decoded.exp) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }
  (req as Request & { adminUser?: string }).adminUser = session.sub;
  next();
}

app.use(express.json({ limit: '2mb' }));

// Clean up stale incomplete uploads older than 1 hour
setInterval(() => {
  const cutoff = Date.now() - 60 * 60 * 1000;
  for (const [id, item] of pendingUploads.entries()) {
    if (item.createdAt < cutoff) {
      const safePart = safeInsideUploadDir(item.partPath);
      if (safePart && fs.existsSync(safePart)) {
        try {
          fs.unlinkSync(safePart);
        } catch {}
      }
      pendingUploads.delete(id);
    }
  }
}, 15 * 60 * 1000);

// 1. Admin status check (returns whether initial admin claim is needed)
app.get('/api/admin/status', (_req: Request, res: Response) => {
  const envCreds = getEnvCredentials();
  const storedAuth = readStoredAdminAuth();
  const needsSetup = !envCreds && !storedAuth;
  res.json({
    needsSetup,
    configuredViaEnv: Boolean(envCreds),
  });
});

// 2. One-time first-run admin credential claim (locked permanently once configured)
app.post('/api/admin/setup', (req: Request, res: Response) => {
  const envCreds = getEnvCredentials();
  const existing = readStoredAdminAuth();
  if (envCreds || existing) {
    res.status(409).json({ error: 'Admin access is already configured.' });
    return;
  }

  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';

  if (username.length < 3 || username.length > 64 || password.length < 4 || password.length > 128) {
    res.status(400).json({ error: 'Enter a valid username (3+ chars) and passcode (4+ chars).' });
    return;
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPasswordScrypt(password, salt);
  const record: StoredAdminAuth = {
    username,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  try {
    fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), { flag: 'wx' });
  } catch {
    res.status(409).json({ error: 'Admin access has already been claimed.' });
    return;
  }

  const session = signSessionToken(username);
  res.status(201).json({
    token: session.token,
    expiresAt: session.expiresAt,
    username,
  });
});

// 3. Admin Login (server-verified against process.env or scrypt hash)
app.post('/api/admin/login', (req: Request, res: Response) => {
  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!username || !password) {
    res.status(400).json({ error: 'Username and password are required.' });
    return;
  }

  const envCreds = getEnvCredentials();
  if (envCreds) {
    const userMatch = constantTimeMatch(username.toLowerCase(), envCreds.username.toLowerCase());
    const passMatch = constantTimeMatch(password, envCreds.password);
    if (!userMatch || !passMatch) {
      res.status(401).json({ error: 'Invalid credentials.' });
      return;
    }
    const session = signSessionToken(envCreds.username);
    res.json({ token: session.token, expiresAt: session.expiresAt, username: envCreds.username });
    return;
  }

  const stored = readStoredAdminAuth();
  if (!stored) {
    res.status(403).json({ error: 'Admin credentials not initialized yet.' });
    return;
  }

  const userMatch = constantTimeMatch(username.toLowerCase(), stored.username.toLowerCase());
  const candidateHash = hashPasswordScrypt(password, stored.salt);
  const passMatch = constantTimeMatch(candidateHash, stored.passwordHash);

  if (!userMatch || !passMatch) {
    res.status(401).json({ error: 'Invalid credentials.' });
    return;
  }

  const session = signSessionToken(stored.username);
  res.json({ token: session.token, expiresAt: session.expiresAt, username: stored.username });
});

// 4. Verify Admin Token
app.get('/api/admin/me', requireAdmin, (req: Request, res: Response) => {
  const adminUser = (req as Request & { adminUser?: string }).adminUser;
  res.json({ authenticated: true, username: adminUser });
});

// 5. Public App Release Metadata (APK & AAB available for download on website)
app.get('/api/app-release/latest', (_req: Request, res: Response) => {
  const meta = readReleasesMeta();
  const buildPublicInfo = (entry?: ReleaseEntry) => {
    if (!entry) return null;
    const filePath = safeInsideUploadDir(path.join(UPLOAD_DIR, entry.storedName));
    if (!filePath || !fs.existsSync(filePath)) return null;
    return {
      type: entry.type,
      fileName: entry.fileName,
      version: entry.version,
      releaseNotes: entry.releaseNotes,
      sizeBytes: entry.sizeBytes,
      uploadedAt: entry.uploadedAt,
      downloadCount: entry.downloadCount,
      downloadUrl: `/api/app-release/download/${entry.type}`,
    };
  };

  res.json({
    apk: buildPublicInfo(meta.apk),
    aab: buildPublicInfo(meta.aab),
  });
});

// 6. Public Download Endpoint for APK / AAB
app.get('/api/app-release/download/:type', (req: Request, res: Response) => {
  const rawType = req.params.type;
  if (rawType !== 'apk' && rawType !== 'aab') {
    res.status(400).json({ error: 'Invalid package type.' });
    return;
  }

  const meta = readReleasesMeta();
  const entry = meta[rawType];
  if (!entry) {
    res.status(404).json({ error: 'Release build not found.' });
    return;
  }

  const targetPath = safeInsideUploadDir(path.join(UPLOAD_DIR, entry.storedName));
  if (!targetPath || !fs.existsSync(targetPath)) {
    res.status(404).json({ error: 'Release file not available.' });
    return;
  }

  entry.downloadCount = (entry.downloadCount || 0) + 1;
  meta[rawType] = entry;
  try {
    writeReleasesMeta(meta);
  } catch {}

  res.download(targetPath, entry.fileName);
});

// 7. Admin Chunked Upload: Init
app.post('/api/admin/app-release/init', requireAdmin, (req: Request, res: Response) => {
  const rawType = req.body?.fileType;
  const rawName = typeof req.body?.fileName === 'string' ? req.body.fileName : '';
  const version = typeof req.body?.version === 'string' ? req.body.version.trim().slice(0, 40) : '1.0.0';
  const releaseNotes =
    typeof req.body?.releaseNotes === 'string' ? req.body.releaseNotes.trim().slice(0, 600) : '';
  const totalSize = Number(req.body?.totalSize) || 0;

  if (rawType !== 'apk' && rawType !== 'aab') {
    res.status(400).json({ error: 'Only .apk or .aab builds are allowed.' });
    return;
  }

  const expectedExt = rawType === 'apk' ? '.apk' : '.aab';
  if (!rawName.toLowerCase().endsWith(expectedExt)) {
    res.status(400).json({ error: `File extension must match ${expectedExt}.` });
    return;
  }

  if (totalSize <= 0 || totalSize > 300 * 1024 * 1024) {
    res.status(400).json({ error: 'File size must be between 1 byte and 300 MB.' });
    return;
  }

  const uploadId = crypto.randomUUID();
  const cleanName = sanitizeFileName(rawName, expectedExt);
  const storedName = `${rawType}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${expectedExt}`;
  const partPath = safeInsideUploadDir(path.join(UPLOAD_DIR, `${uploadId}.part`));

  if (!partPath) {
    res.status(400).json({ error: 'Invalid upload path.' });
    return;
  }

  fs.writeFileSync(partPath, Buffer.alloc(0));

  pendingUploads.set(uploadId, {
    id: uploadId,
    fileType: rawType,
    fileName: cleanName,
    storedName,
    version: version || '1.0.0',
    releaseNotes,
    totalSize,
    bytesReceived: 0,
    partPath,
    createdAt: Date.now(),
  });

  res.json({ uploadId });
});

// 8. Admin Chunked Upload: Append Binary Chunk
app.post(
  '/api/admin/app-release/chunk',
  requireAdmin,
  express.raw({ type: 'application/octet-stream', limit: '6mb' }),
  (req: Request, res: Response) => {
    const uploadId = String(req.headers['x-upload-id'] || '');
    const session = pendingUploads.get(uploadId);
    if (!session) {
      res.status(404).json({ error: 'Upload session not found.' });
      return;
    }

    const chunk = req.body;
    if (!Buffer.isBuffer(chunk) || chunk.length === 0) {
      res.status(400).json({ error: 'Empty chunk payload.' });
      return;
    }

    if (session.bytesReceived + chunk.length > 300 * 1024 * 1024) {
      res.status(413).json({ error: 'Upload exceeds 300 MB limit.' });
      return;
    }

    const safePart = safeInsideUploadDir(session.partPath);
    if (!safePart) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }

    fs.appendFileSync(safePart, chunk);
    session.bytesReceived += chunk.length;

    res.json({ bytesReceived: session.bytesReceived });
  }
);

// 9. Admin Chunked Upload: Finalize
app.post('/api/admin/app-release/complete', requireAdmin, (req: Request, res: Response) => {
  const uploadId = typeof req.body?.uploadId === 'string' ? req.body.uploadId : '';
  const session = pendingUploads.get(uploadId);
  if (!session) {
    res.status(404).json({ error: 'Upload session not found.' });
    return;
  }

  const safePart = safeInsideUploadDir(session.partPath);
  const finalPath = safeInsideUploadDir(path.join(UPLOAD_DIR, session.storedName));
  if (!safePart || !finalPath || !fs.existsSync(safePart)) {
    res.status(400).json({ error: 'Incomplete upload.' });
    return;
  }

  const stat = fs.statSync(safePart);
  if (stat.size === 0) {
    res.status(400).json({ error: 'Uploaded file is empty.' });
    return;
  }

  const meta = readReleasesMeta();
  const prev = meta[session.fileType];
  if (prev) {
    const prevPath = safeInsideUploadDir(path.join(UPLOAD_DIR, prev.storedName));
    if (prevPath && fs.existsSync(prevPath)) {
      try {
        fs.unlinkSync(prevPath);
      } catch {}
    }
  }

  fs.renameSync(safePart, finalPath);
  pendingUploads.delete(uploadId);

  const entry: ReleaseEntry = {
    type: session.fileType,
    fileName: session.fileName,
    storedName: session.storedName,
    version: session.version,
    releaseNotes: session.releaseNotes,
    sizeBytes: stat.size,
    uploadedAt: new Date().toISOString(),
    downloadCount: 0,
  };

  meta[session.fileType] = entry;
  writeReleasesMeta(meta);

  res.json({
    success: true,
    release: {
      type: entry.type,
      fileName: entry.fileName,
      version: entry.version,
      releaseNotes: entry.releaseNotes,
      sizeBytes: entry.sizeBytes,
      uploadedAt: entry.uploadedAt,
      downloadCount: entry.downloadCount,
      downloadUrl: `/api/app-release/download/${entry.type}`,
    },
  });
});

// 10. Admin Delete Release
app.delete('/api/admin/app-release/:type', requireAdmin, (req: Request, res: Response) => {
  const rawType = req.params.type;
  if (rawType !== 'apk' && rawType !== 'aab') {
    res.status(400).json({ error: 'Invalid build type.' });
    return;
  }

  const meta = readReleasesMeta();
  const entry = meta[rawType];
  if (entry) {
    const targetPath = safeInsideUploadDir(path.join(UPLOAD_DIR, entry.storedName));
    if (targetPath && fs.existsSync(targetPath)) {
      try {
        fs.unlinkSync(targetPath);
      } catch {}
    }
    delete meta[rawType];
    writeReleasesMeta(meta);
  }

  res.json({ success: true });
});

// 11. Public Visit Tracker (stores anonymized visitor hash + device + page/section counts)
app.post('/api/visits/track', (req: Request, res: Response) => {
  const kind = req.body?.kind === 'section' ? 'section' : 'visit';
  const rawPage = typeof req.body?.page === 'string' ? req.body.page.trim().slice(0, 64) : 'overview';
  const page = rawPage.replace(/[^a-zA-Z0-9/_#-]/g, '') || 'overview';
  const device: 'mobile' | 'desktop' = req.body?.device === 'mobile' ? 'mobile' : 'desktop';
  const rawReferrer = typeof req.body?.referrer === 'string' ? req.body.referrer.trim().slice(0, 120) : 'Direct';
  let referrer = 'Direct';
  if (rawReferrer && rawReferrer !== 'Direct') {
    try {
      const parsed = new URL(rawReferrer);
      referrer = parsed.hostname.replace(/^www\./, '') || 'Direct';
    } catch {
      referrer = rawReferrer.slice(0, 48);
    }
  }

  const meta = readVisitsMeta();
  meta.sectionCounts[page] = (meta.sectionCounts[page] || 0) + 1;

  if (kind === 'visit') {
    const rawVisitorId =
      typeof req.body?.visitorId === 'string' && req.body.visitorId.trim().length > 0
        ? req.body.visitorId.trim()
        : `${req.ip || 'anon'}-${req.headers['user-agent'] || 'ua'}`;

    const visitorHash = crypto.createHash('sha256').update(rawVisitorId).digest('hex').slice(0, 16);
    const now = new Date();
    const dateKey = now.toISOString().slice(0, 10);

    meta.totalVisits += 1;
    if (device === 'mobile') {
      meta.mobileVisits += 1;
    } else {
      meta.desktopVisits += 1;
    }

    if (!meta.uniqueVisitorHashes.includes(visitorHash)) {
      meta.uniqueVisitorHashes.push(visitorHash);
      if (meta.uniqueVisitorHashes.length > 5000) {
        meta.uniqueVisitorHashes = meta.uniqueVisitorHashes.slice(-5000);
      }
    }

    const dayBucket = meta.daily[dateKey] || { visits: 0, mobile: 0, desktop: 0 };
    dayBucket.visits += 1;
    if (device === 'mobile') {
      dayBucket.mobile += 1;
    } else {
      dayBucket.desktop += 1;
    }
    meta.daily[dateKey] = dayBucket;

    const sortedDates = Object.keys(meta.daily).sort();
    if (sortedDates.length > 60) {
      for (const oldKey of sortedDates.slice(0, sortedDates.length - 60)) {
        delete meta.daily[oldKey];
      }
    }

    meta.referrerCounts[referrer] = (meta.referrerCounts[referrer] || 0) + 1;

    meta.recentVisits.unshift({
      id: crypto.randomUUID(),
      timestamp: now.toISOString(),
      page,
      device,
      referrer,
      visitorHash,
    });
    if (meta.recentVisits.length > 50) {
      meta.recentVisits = meta.recentVisits.slice(0, 50);
    }
  }

  try {
    writeVisitsMeta(meta);
  } catch {}

  res.status(201).json({ recorded: true });
});

// 12. Admin Analytics & Visits Summary
app.get('/api/admin/visits', requireAdmin, (_req: Request, res: Response) => {
  const meta = readVisitsMeta();
  const todayKey = new Date().toISOString().slice(0, 10);
  const todayVisits = meta.daily[todayKey]?.visits || 0;

  const last30Days: Array<{
    date: string;
    label: string;
    visits: number;
    mobile: number;
    desktop: number;
  }> = [];

  for (let offset = 29; offset >= 0; offset--) {
    const d = new Date(Date.now() - offset * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const bucket = meta.daily[key] || { visits: 0, mobile: 0, desktop: 0 };
    last30Days.push({
      date: key,
      label,
      visits: bucket.visits,
      mobile: bucket.mobile,
      desktop: bucket.desktop,
    });
  }

  const last7Days = last30Days.slice(-7);

  let peakDay: { label: string; visits: number } | null = null;
  let sum30 = 0;
  let activeDays = 0;
  for (const day of last30Days) {
    sum30 += day.visits;
    if (day.visits > 0) activeDays += 1;
    if (!peakDay || day.visits > peakDay.visits) {
      peakDay = { label: day.label, visits: day.visits };
    }
  }

  const avgDailyVisits = activeDays > 0 ? Number((sum30 / activeDays).toFixed(1)) : 0;

  const topSections = Object.entries(meta.sectionCounts)
    .map(([section, count]) => ({ section, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const totalSectionViews = Object.values(meta.sectionCounts).reduce((acc, n) => acc + n, 0);

  const topReferrers = Object.entries(meta.referrerCounts)
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  res.json({
    totalVisits: meta.totalVisits,
    todayVisits,
    uniqueVisitors: meta.uniqueVisitorHashes.length,
    mobileVisits: meta.mobileVisits,
    desktopVisits: meta.desktopVisits,
    totalSectionViews,
    avgDailyVisits,
    peakDay: peakDay && peakDay.visits > 0 ? peakDay : null,
    last7Days,
    last30Days,
    topSections,
    topReferrers,
    recentVisits: meta.recentVisits.slice(0, 25),
  });
});

app.post('/api/admin/visits/reset', requireAdmin, (_req: Request, res: Response) => {
  try {
    writeVisitsMeta(createEmptyVisitsMeta());
    res.json({ reset: true });
  } catch {
    res.status(500).json({ error: 'Unable to reset server visit metrics.' });
  }
});

// 13. Studio Story Narration Status
app.get('/api/story/audio-status', (_req: Request, res: Response) => {
  let cached: string[] = [];
  try {
    cached = fs
      .readdirSync(STORY_AUDIO_DIR)
      .filter((name) => name.endsWith('.wav'));
  } catch {
    cached = [];
  }
  res.json({
    available: Boolean(audioAi),
    cachedCount: cached.length,
  });
});

// 14. Studio Story Narration Audio (Cached WAV served with HTTP range support)
app.get('/api/story/audio/:sceneId', async (req: Request, res: Response) => {
  const sceneId = Number(req.params.sceneId);
  if (!Number.isInteger(sceneId) || sceneId < 1 || sceneId > CINEMA_SCENES.length) {
    res.status(400).json({ error: 'Invalid chapter number.' });
    return;
  }

  const scene = CINEMA_SCENES.find((s) => s.id === sceneId);
  if (!scene) {
    res.status(404).json({ error: 'Chapter not found.' });
    return;
  }

  const rawStyle = typeof req.query.style === 'string' ? req.query.style.trim() : 'storyteller';
  const styleKey: NarratorStyle = isNarratorStyle(rawStyle) ? rawStyle : 'storyteller';
  const fileName = `scene-${scene.id}-${styleKey}.wav`;
  const targetPath = safeInsideStoryAudioDir(path.join(STORY_AUDIO_DIR, fileName));

  if (!targetPath) {
    res.status(400).json({ error: 'Invalid audio cache path.' });
    return;
  }

  // Serve immediately from disk cache when already generated
  if (fs.existsSync(targetPath)) {
    try {
      const stat = fs.statSync(targetPath);
      if (stat.size > 44) {
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        res.sendFile(targetPath);
        return;
      }
    } catch {
      // Regenerate below if cache read failed
    }
  }

  if (!audioAi) {
    res.status(503).json({
      error: 'Studio narration requires a configured Gemini API key in Settings > Secrets.',
    });
    return;
  }

  const inflightKey = `${scene.id}:${styleKey}`;
  try {
    let pending = inFlightStoryAudio.get(inflightKey);
    if (!pending) {
      pending = generateStoryAudioWav(scene.id, scene.narration, styleKey).finally(() => {
        inFlightStoryAudio.delete(inflightKey);
      });
      inFlightStoryAudio.set(inflightKey, pending);
    }

    const wavBuffer = await pending;
    const tempPath = safeInsideStoryAudioDir(
      path.join(STORY_AUDIO_DIR, `.${fileName}.${process.pid}.${Date.now()}.tmp`)
    );
    if (tempPath) {
      fs.writeFileSync(tempPath, wavBuffer);
      fs.renameSync(tempPath, targetPath);
    }

    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.sendFile(targetPath);
  } catch (err: unknown) {
    const errObj = err as { status?: number; statusCode?: number; message?: string };
    const status = errObj?.status || errObj?.statusCode || 502;
    const message =
      status === 429
        ? 'Studio narration quota reached temporarily. Please try again shortly.'
        : status === 401 || status === 403
        ? 'Please check your Gemini API key in Settings > Secrets.'
        : errObj?.message || 'Unable to generate studio narration right now.';
    console.error(`[Story TTS Error] scene=${scene.id} style=${styleKey}`, message);
    res.status(status >= 400 && status < 600 ? status : 502).json({ error: message });
  }
});

// 15. Universal H.264 CFR 30fps MP4 Remuxer (fallback for browsers without WebCodecs)
const MAX_REMUX_BYTES = 140 * 1024 * 1024;
app.post('/api/story/video/remux-mp4', (req: Request, res: Response) => {
  const jobId = crypto.randomUUID();
  const inPath = path.resolve(VIDEO_REMUX_DIR, `${jobId}.input`);
  const outPath = path.resolve(VIDEO_REMUX_DIR, `${jobId}.mp4`);

  if (
    !inPath.startsWith(VIDEO_REMUX_DIR + path.sep) ||
    !outPath.startsWith(VIDEO_REMUX_DIR + path.sep)
  ) {
    res.status(400).json({ error: 'Invalid temporary file path.' });
    return;
  }

  let cleaned = false;
  const cleanupFiles = () => {
    if (cleaned) return;
    cleaned = true;
    try {
      if (fs.existsSync(inPath)) fs.unlinkSync(inPath);
    } catch {}
    try {
      if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
    } catch {}
  };

  let totalBytes = 0;
  let aborted = false;
  const writeStream = fs.createWriteStream(inPath);

  req.on('data', (chunk: Buffer) => {
    if (aborted) return;
    totalBytes += chunk.length;
    if (totalBytes > MAX_REMUX_BYTES) {
      aborted = true;
      writeStream.destroy();
      cleanupFiles();
      if (!res.headersSent) {
        res.status(413).json({ error: 'Video upload exceeds size limit.' });
      }
      return;
    }
    writeStream.write(chunk);
  });

  req.on('error', () => {
    aborted = true;
    writeStream.destroy();
    cleanupFiles();
    if (!res.headersSent) {
      res.status(400).json({ error: 'Upload stream interrupted.' });
    }
  });

  req.on('end', () => {
    if (aborted) return;
    writeStream.end(() => {
      if (totalBytes < 1024) {
        cleanupFiles();
        res.status(400).json({ error: 'Uploaded video was empty.' });
        return;
      }

      const rawFps = Number(req.query.fps);
      const targetFps = rawFps === 24 || rawFps === 30 ? String(rawFps) : '24';

      const ff = spawn('ffmpeg', [
        '-y',
        '-fflags', '+genpts',
        '-i', inPath,
        '-r', targetFps,
        '-vsync', 'cfr',
        '-c:v', 'libx264',
        '-preset', 'ultrafast',
        '-crf', '23',
        '-threads', '0',
        '-pix_fmt', 'yuv420p',
        '-c:a', 'aac',
        '-b:a', '128k',
        '-ar', '48000',
        '-movflags', '+faststart',
        outPath,
      ]);

      let stderrTail = '';
      ff.stderr.on('data', (d: Buffer) => {
        stderrTail = (stderrTail + d.toString()).slice(-400);
      });

      const killIfAborted = () => {
        if (!res.writableEnded && ff.exitCode === null) {
          try {
            ff.kill('SIGKILL');
          } catch {}
          cleanupFiles();
        }
      };
      req.on('close', killIfAborted);

      ff.on('error', (err) => {
        console.error('[Video Remux Spawn Error]', err.message);
        cleanupFiles();
        if (!res.headersSent) {
          res.status(500).json({ error: 'FFmpeg remuxer unavailable.' });
        }
      });

      ff.on('close', (code) => {
        req.off('close', killIfAborted);
        if (code !== 0 || !fs.existsSync(outPath)) {
          console.error('[Video Remux Failed]', code, stderrTail);
          cleanupFiles();
          if (!res.headersSent) {
            res.status(500).json({ error: 'Could not finalize constant-frame-rate MP4.' });
          }
          return;
        }

        res.setHeader('Content-Type', 'video/mp4');
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="Muslim-Habibi-Story-${targetFps === '30' ? '1080p' : '720p'}.mp4"`
        );
        const readStream = fs.createReadStream(outPath);
        readStream.on('close', cleanupFiles);
        readStream.on('error', cleanupFiles);
        res.on('close', cleanupFiles);
        readStream.pipe(res);
      });
    });
  });
});

async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer },
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
