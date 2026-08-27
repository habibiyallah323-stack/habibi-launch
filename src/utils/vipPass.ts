import { VipPass } from '../types';
import { saveUserToFirestore } from '../lib/firebase';

const VIP_STORAGE_KEY = 'muslim_habibi_vip_pass';

export function generateVipCode(): string {
  // 4-digit code formatted as MH-VIP-XXXX
  const fourDigit = Math.floor(1000 + Math.random() * 9000);
  return `MH-VIP-${fourDigit}`;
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
  const newPass: VipPass = {
    code: generateVipCode(),
    userName: userName.trim() || 'Honored Believer',
    userEmail: userEmail.trim() || 'member@muslimhabibi.app',
    issuedAt: new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }),
    tier: 'VIP Platinum',
    status: 'Active',
  };

  try {
    localStorage.setItem(VIP_STORAGE_KEY, JSON.stringify(newPass));
    // Persist to Cloud Firestore
    saveUserToFirestore(newPass.userEmail, newPass.userName, newPass.code, newPass.tier);
  } catch {}

  return newPass;
}
