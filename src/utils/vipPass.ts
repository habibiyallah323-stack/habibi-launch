import { VipPass } from '../types';

const VIP_STORAGE_KEY = 'muslim_habibi_vip_pass';
const VIP_REGISTRY_KEY = 'muslim_habibi_vip_registry';
const FRESH_START_EPOCH_KEY = 'muslim_habibi_fresh_epoch';
const FRESH_START_EPOCH_VALUE = 'mh-vip-fresh-2026-12-31';
const VALID_VIP_CODE_PATTERN = /^MH-VIP-[A-Z0-9]{4}-[A-Z0-9]{4}$/;

function ensureFreshStartEpoch(): void {
  try {
    if (localStorage.getItem(FRESH_START_EPOCH_KEY) !== FRESH_START_EPOCH_VALUE) {
      localStorage.removeItem(VIP_STORAGE_KEY);
      localStorage.removeItem(VIP_REGISTRY_KEY);
      localStorage.setItem(FRESH_START_EPOCH_KEY, FRESH_START_EPOCH_VALUE);
    }
  } catch {}
}

export function clearLocalVipCache(): void {
  try {
    localStorage.removeItem(VIP_STORAGE_KEY);
    localStorage.removeItem(VIP_REGISTRY_KEY);
    localStorage.setItem(FRESH_START_EPOCH_KEY, FRESH_START_EPOCH_VALUE);
  } catch {}
}

export function getSavedVipPass(): VipPass | null {
  ensureFreshStartEpoch();
  try {
    const raw = localStorage.getItem(VIP_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as VipPass;
    if (!parsed?.code || !parsed?.userEmail || !VALID_VIP_CODE_PATTERN.test(parsed.code)) {
      localStorage.removeItem(VIP_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Cache a server-verified VIP pass (issued via Firebase Google Auth + Firestore transaction)
 * in localStorage for instant restoration on reload.
 */
export function cacheVerifiedVipPass(pass: VipPass): VipPass {
  ensureFreshStartEpoch();
  try {
    if (!VALID_VIP_CODE_PATTERN.test(pass.code)) {
      return pass;
    }
    localStorage.setItem(VIP_STORAGE_KEY, JSON.stringify(pass));
    const normalizedEmail = pass.userEmail.toLowerCase().trim();
    const raw = localStorage.getItem(VIP_REGISTRY_KEY);
    const registry: Record<string, VipPass> = raw ? JSON.parse(raw) : {};
    registry[normalizedEmail] = pass;
    localStorage.setItem(VIP_REGISTRY_KEY, JSON.stringify(registry));
  } catch {}
  return pass;
}

export function getLocalVipRegistry(): VipPass[] {
  ensureFreshStartEpoch();
  try {
    const raw = localStorage.getItem(VIP_REGISTRY_KEY);
    const list: VipPass[] = [];
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, VipPass>;
      Object.values(parsed).forEach((entry) => {
        if (entry?.code && entry?.userEmail && VALID_VIP_CODE_PATTERN.test(entry.code)) {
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
