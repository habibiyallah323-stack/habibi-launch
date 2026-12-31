import { VipPass } from '../types';

const VIP_STORAGE_KEY = 'muslim_habibi_vip_pass';
const VIP_REGISTRY_KEY = 'muslim_habibi_vip_registry';

export function getSavedVipPass(): VipPass | null {
  try {
    const raw = localStorage.getItem(VIP_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as VipPass;
    if (!parsed?.code || !parsed?.userEmail) return null;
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
  try {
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
