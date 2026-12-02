import { VipPass } from '../types';
import { saveUserToFirestore } from '../lib/firebase';

const VIP_STORAGE_KEY = 'muslim_habibi_vip_pass';
const VIP_REGISTRY_KEY = 'muslim_habibi_vip_registry';

const SAFE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomBlock(length: number): string {
  const arr = new Uint32Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < length; i++) {
      arr[i] = Math.floor(Math.random() * 100000);
    }
  }
  let result = '';
  for (let i = 0; i < length; i++) {
    result += SAFE_CHARS[arr[i] % SAFE_CHARS.length];
  }
  return result;
}

export function generateUniqueVipCode(seedEmail?: string): string {
  let emailHash = 0;
  if (seedEmail) {
    const clean = seedEmail.toLowerCase().trim();
    for (let i = 0; i < clean.length; i++) {
      emailHash = (emailHash * 31 + clean.charCodeAt(i)) >>> 0;
    }
  }
  const tagChar1 = SAFE_CHARS[emailHash % SAFE_CHARS.length];
  const tagChar2 = SAFE_CHARS[(emailHash >> 5) % SAFE_CHARS.length];
  return `MH-1M-${tagChar1}${tagChar2}${randomBlock(2)}-${randomBlock(4)}`;
}

export function getSavedVipPass(): VipPass | null {
  try {
    const raw = localStorage.getItem(VIP_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as VipPass;
  } catch {
    return null;
  }
}

export function saveVipPass(userName: string, userEmail: string): VipPass {
  // Lock sign-in once a user has already signed in on this session/device
  const existingSignedIn = getSavedVipPass();
  if (existingSignedIn) {
    return existingSignedIn;
  }

  const normalizedEmail = (
    userEmail.trim() || `believer-${randomBlock(4).toLowerCase()}@muslimhabibi.app`
  ).toLowerCase();

  let registry: Record<string, VipPass> = {};
  try {
    const regRaw = localStorage.getItem(VIP_REGISTRY_KEY);
    if (regRaw) registry = JSON.parse(regRaw);
  } catch {}

  if (registry[normalizedEmail]) {
    const existing = registry[normalizedEmail];
    try {
      localStorage.setItem(VIP_STORAGE_KEY, JSON.stringify(existing));
    } catch {}
    return existing;
  }

  const issuedCodes = new Set(Object.values(registry).map((p) => p.code));
  let uniqueCode = generateUniqueVipCode(normalizedEmail);
  while (issuedCodes.has(uniqueCode)) {
    uniqueCode = generateUniqueVipCode(`${normalizedEmail}-${Date.now()}`);
  }

  const now = new Date();
  const expiry = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const newPass: VipPass = {
    code: uniqueCode,
    userName: userName.trim() || normalizedEmail.split('@')[0] || 'Honored Believer',
    userEmail: normalizedEmail,
    issuedAt: now.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }),
    expiresAt: expiry.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }),
    durationLabel: '1 Month Free Access (30 Days)',
    tier: '1-Month Free VIP',
    status: 'Active',
  };

  try {
    registry[normalizedEmail] = newPass;
    localStorage.setItem(VIP_REGISTRY_KEY, JSON.stringify(registry));
    localStorage.setItem(VIP_STORAGE_KEY, JSON.stringify(newPass));
    saveUserToFirestore(newPass.userEmail, newPass.userName, newPass.code, newPass.tier);
  } catch {}

  return newPass;
}

export function getLocalVipRegistry(): VipPass[] {
  try {
    const raw = localStorage.getItem(VIP_REGISTRY_KEY);
    const list: VipPass[] = [];
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, VipPass>;
      Object.values(parsed).forEach((entry) => {
        if (entry?.code && entry?.userEmail) {
          list.push(entry);
        }
      });
    }
    const current = getSavedVipPass();
    if (current && !list.some((item) => item.userEmail === current.userEmail)) {
      list.push(current);
    }
    return list;
  } catch {
    return [];
  }
}

