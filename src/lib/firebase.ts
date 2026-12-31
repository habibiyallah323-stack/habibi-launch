import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  initializeFirestore,
  collection,
  addDoc,
  doc,
  getDoc,
  getDocs,
  getDocFromServer,
  runTransaction,
  query,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
  updateDoc,
  deleteDoc,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { VipPass } from '../types';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Explicit database ID provisioned for Muslim Habibi.
// experimentalAutoDetectLongPolling prevents WebChannel 10s hangs in restricted networks & iframes.
export const db = initializeFirestore(
  app,
  {
    experimentalAutoDetectLongPolling: true,
    ignoreUndefinedProperties: true,
  },
  firebaseConfig.firestoreDatabaseId || '(default)'
);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const OFFICIAL_INQUIRIES_EMAIL = 'muslimhabibi06@gmail.com';
export const OWNER_ADMIN_EMAIL = 'habibiyallah323@gmail.com';
export const LIVE_SITE_URL = 'https://muslimhabibi.netlify.app/';
export const VIP_CODE_REGEX = /^MH-VIP-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
export const FIREBASE_AUTH_USERS_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/authentication/users`;
export const FIREBASE_FIRESTORE_URL = `https://console.firebase.google.com/project/${firebaseConfig.projectId}/firestore/databases/${firebaseConfig.firestoreDatabaseId || '(default)'}/data`;

const SAFE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function randomCodeBlock(length: number): string {
  const arr = new Uint32Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < length; i++) {
      arr[i] = Math.floor(Math.random() * 100000);
    }
  }
  let out = '';
  for (let i = 0; i < length; i++) {
    out += SAFE_CHARS[arr[i] % SAFE_CHARS.length];
  }
  return out;
}

function buildCandidateVipCode(): string {
  return `MH-VIP-${randomCodeBlock(4)}-${randomCodeBlock(4)}`;
}

export function isOwnerAdmin(user: User | null | undefined): boolean {
  return Boolean(
    user &&
      user.emailVerified === true &&
      typeof user.email === 'string' &&
      user.email.toLowerCase() === OWNER_ADMIN_EMAIL
  );
}

export function subscribeToAuthState(callback: (user: User | null) => void): Unsubscribe {
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGooglePopup(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  if (!result.user.emailVerified) {
    throw new Error('Your Google email address must be verified to continue.');
  }
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: Array<{
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }>;
  };
  operationType: OperationType;
  path: string | null;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function logFirestoreDiagnostic(
  error: unknown,
  operationType: OperationType,
  path: string | null
): void {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
}

async function testFirestoreConnection(): Promise<void> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
      return;
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      const isOffline = msg.includes('the client is offline') || msg.includes('unavailable');
      if (isOffline && attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        continue;
      }
      if (isOffline) {
        console.warn('Firestore is currently offline; retrying automatically when connectivity returns.');
      }
      return;
    }
  }
}
testFirestoreConnection();

function formatPassDate(value: Date | string): string {
  const dateObj = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(dateObj.getTime())) {
    return new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function mapDocToVipPass(data: Record<string, any>, fallbackEmail: string): VipPass {
  const createdDate: Date = data.createdAt?.toDate?.() || new Date();
  const expiresDate: Date = data.expiresAtIso
    ? new Date(data.expiresAtIso)
    : new Date(createdDate.getTime() + 30 * 24 * 60 * 60 * 1000);

  return {
    code: String(data.vipCode || ''),
    userName: String(data.name || fallbackEmail.split('@')[0] || 'Habibi Member'),
    userEmail: String(data.email || fallbackEmail).toLowerCase(),
    issuedAt: formatPassDate(createdDate),
    expiresAt: formatPassDate(expiresDate),
    durationLabel: '1 Month Free Access (30 Days)',
    tier: '1-Month Free VIP',
    status: 'Active',
  };
}

/**
 * Retrieve the signed-in Google user's existing locked VIP pass from Firestore.
 */
export async function fetchMyVipPassStatus(uid: string): Promise<{
  pass: VipPass | null;
  found: boolean;
  failed: boolean;
}> {
  const path = `vip_passes/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'vip_passes', uid));
    if (!snap.exists()) return { pass: null, found: false, failed: false };
    const data = snap.data();
    return {
      pass: mapDocToVipPass(data, auth.currentUser?.email || ''),
      found: true,
      failed: false,
    };
  } catch (error) {
    logFirestoreDiagnostic(error, OperationType.GET, path);
    return { pass: null, found: false, failed: true };
  }
}

export async function fetchMyVipPass(uid: string): Promise<VipPass | null> {
  const result = await fetchMyVipPassStatus(uid);
  return result.pass;
}

/**
 * Atomically claim (or retrieve if already claimed) a unique 1-month VIP code
 * for the signed-in verified Google user. Guaranteed one code per Google UID
 * and zero duplicate codes across the entire database via Firestore transaction.
 */
export async function claimUniqueMonthlyPass(
  user: User
): Promise<{ pass: VipPass; alreadyExisted: boolean }> {
  if (!user || !user.uid || !user.email || !user.emailVerified) {
    throw new Error('Please sign in with a verified Google account to claim your code.');
  }

  const normalizedEmail = user.email.trim().toLowerCase().slice(0, 160);
  const displayName = (
    user.displayName?.trim() ||
    normalizedEmail.split('@')[0] ||
    'Habibi Member'
  ).slice(0, 100);
  const passRef = doc(db, 'vip_passes', user.uid);

  try {
    const outcome = await runTransaction(db, async (tx) => {
      const existingSnap = await tx.get(passRef);
      if (existingSnap.exists()) {
        return {
          alreadyExisted: true,
          pass: mapDocToVipPass(existingSnap.data(), normalizedEmail),
        };
      }

      // Reserve a cryptographically unique code with collision protection
      let reservedCode = '';
      for (let attempt = 0; attempt < 6; attempt++) {
        const candidate = buildCandidateVipCode();
        const claimRef = doc(db, 'vip_code_claims', candidate);
        const claimSnap = await tx.get(claimRef);
        if (!claimSnap.exists()) {
          reservedCode = candidate;
          break;
        }
      }

      if (!reservedCode) {
        throw new Error('Could not reserve a unique code right now. Please try again.');
      }

      const claimRef = doc(db, 'vip_code_claims', reservedCode);
      const now = new Date();
      const expiry = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      const expiresAtIso = expiry.toISOString();

      tx.set(passRef, {
        uid: user.uid,
        email: normalizedEmail,
        name: displayName,
        vipCode: reservedCode,
        tier: '1-Month Free VIP',
        durationDays: 30,
        status: 'Active',
        platform: 'web-and-android-apk',
        appUrl: LIVE_SITE_URL,
        expiresAtIso,
        createdAt: serverTimestamp(),
      });

      tx.set(claimRef, {
        uid: user.uid,
        vipCode: reservedCode,
        createdAt: serverTimestamp(),
      });

      const pass: VipPass = {
        code: reservedCode,
        userName: displayName,
        userEmail: normalizedEmail,
        issuedAt: formatPassDate(now),
        expiresAt: formatPassDate(expiry),
        durationLabel: '1 Month Free Access (30 Days)',
        tier: '1-Month Free VIP',
        status: 'Active',
      };

      return { alreadyExisted: false, pass };
    });

    return outcome;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `vip_passes/${user.uid}`);
  }
}

export interface UserVipRecord {
  email: string;
  name: string;
  vipCode: string;
  tier: string;
  createdAt: any;
  platform: string;
  appUrl: string;
}

export interface InquiryRecord {
  id?: string;
  name: string;
  email: string;
  recipientEmail: string;
  category: string;
  subject: string;
  message: string;
  createdAt: any;
  status: 'pending' | 'reviewed' | 'replied' | 'archived';
  source?: string;
}

export interface AppFeatureWish {
  id: string;
  title: string;
  comment: string;
  authorName: string;
  authorEmail?: string;
  category: string;
  upvotes: number;
  urgency: 'Must-Have Day 1' | 'High Priority' | 'Great Idea' | 'Future Update';
  createdAt: any;
  hasUpvoted?: boolean;
}

// Store Feature Request / Launch Comment into Firestore
export async function saveFeatureWishToFirestore(wish: {
  title: string;
  comment: string;
  authorName: string;
  authorEmail?: string;
  category: string;
  urgency?: 'Must-Have Day 1' | 'High Priority' | 'Great Idea' | 'Future Update';
}) {
  try {
    const wishesCollection = collection(db, 'app_feature_wishes');
    const docRef = await addDoc(wishesCollection, {
      title: wish.title.trim().slice(0, 120),
      comment: wish.comment.trim().slice(0, 1200),
      authorName: (wish.authorName.trim() || 'Community Believer').slice(0, 80),
      authorEmail: (wish.authorEmail?.toLowerCase().trim() || '').slice(0, 160),
      category: (wish.category || 'Spiritual & Quran').slice(0, 60),
      urgency: wish.urgency || 'Must-Have Day 1',
      upvotes: 1,
      createdAt: serverTimestamp(),
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    logFirestoreDiagnostic(error, OperationType.CREATE, 'app_feature_wishes');
    return { success: false, error };
  }
}

// Fetch feature wishes from Firestore
export async function fetchFeatureWishesFromFirestore(): Promise<AppFeatureWish[]> {
  try {
    const q = query(collection(db, 'app_feature_wishes'), orderBy('createdAt', 'desc'), limit(50));
    const snapshot = await getDocs(q);
    const wishes: AppFeatureWish[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      wishes.push({
        id: docSnap.id,
        title: data.title || '',
        comment: data.comment || '',
        authorName: data.authorName || 'Community Believer',
        authorEmail: data.authorEmail || '',
        category: data.category || 'Spiritual & Quran',
        urgency: data.urgency || 'Must-Have Day 1',
        upvotes: typeof data.upvotes === 'number' ? data.upvotes : 1,
        createdAt: data.createdAt ? data.createdAt.toDate?.() || new Date() : new Date(),
      });
    });
    return wishes;
  } catch (error) {
    logFirestoreDiagnostic(error, OperationType.LIST, 'app_feature_wishes');
    return [];
  }
}

// Store Inquiry record into Firestore (public write-only intake)
export async function saveInquiryToFirestore(inquiry: {
  name: string;
  email: string;
  category?: string;
  subject?: string;
  message: string;
  source?: string;
}) {
  try {
    const cleanEmail = inquiry.email.toLowerCase().trim().slice(0, 160);
    const cleanMessage = inquiry.message.trim().slice(0, 3000);
    if (!cleanEmail || !cleanMessage) {
      return { success: false, error: new Error('Email and message are required.') };
    }

    const inquiriesCollection = collection(db, 'inquiries');
    const docRef = await addDoc(inquiriesCollection, {
      name: (inquiry.name.trim() || 'Anonymous Seeker').slice(0, 100),
      email: cleanEmail,
      recipientEmail: OFFICIAL_INQUIRIES_EMAIL,
      category: (inquiry.category || 'General Inquiry').slice(0, 60),
      subject: (inquiry.subject?.trim() || 'Muslim Habibi Inquiry').slice(0, 160),
      message: cleanMessage,
      source: (inquiry.source || 'web-app').slice(0, 40),
      createdAt: serverTimestamp(),
      status: 'pending',
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    logFirestoreDiagnostic(error, OperationType.CREATE, 'inquiries');
    return { success: false, error };
  }
}

// Fetch all inquiries from Firestore (verified owner admin only)
export async function fetchInquiriesFromFirestore(): Promise<InquiryRecord[]> {
  if (!isOwnerAdmin(auth.currentUser)) {
    return [];
  }
  try {
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(60));
    const snapshot = await getDocs(q);
    const list: InquiryRecord[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      list.push({
        id: docSnap.id,
        name: data.name || 'Anonymous Seeker',
        email: data.email || '',
        recipientEmail: data.recipientEmail || OFFICIAL_INQUIRIES_EMAIL,
        category: data.category || 'General Inquiry',
        subject: data.subject || 'Muslim Habibi Inquiry',
        message: data.message || '',
        status: data.status || 'pending',
        source: data.source || 'web-app',
        createdAt: data.createdAt?.toDate?.() || new Date(),
      });
    });
    return list;
  } catch (error) {
    logFirestoreDiagnostic(error, OperationType.LIST, 'inquiries');
    return [];
  }
}

// Real-time Firestore subscription to received inquiries (verified owner admin only)
export function subscribeToInquiries(
  onUpdate: (inquiries: InquiryRecord[]) => void
): Unsubscribe {
  if (!isOwnerAdmin(auth.currentUser)) {
    onUpdate([]);
    return () => {};
  }
  try {
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(60));
    return onSnapshot(
      q,
      (snapshot) => {
        const list: InquiryRecord[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          list.push({
            id: docSnap.id,
            name: data.name || 'Anonymous Seeker',
            email: data.email || '',
            recipientEmail: data.recipientEmail || OFFICIAL_INQUIRIES_EMAIL,
            category: data.category || 'General Inquiry',
            subject: data.subject || 'Muslim Habibi Inquiry',
            message: data.message || '',
            status: data.status || 'pending',
            source: data.source || 'web-app',
            createdAt: data.createdAt?.toDate?.() || new Date(),
          });
        });
        onUpdate(list);
      },
      (error) => {
        logFirestoreDiagnostic(error, OperationType.LIST, 'inquiries');
        onUpdate([]);
      }
    );
  } catch (error) {
    logFirestoreDiagnostic(error, OperationType.LIST, 'inquiries');
    onUpdate([]);
    return () => {};
  }
}

// Update Inquiry status in Firestore (owner admin only)
export async function updateInquiryStatusInFirestore(
  inquiryId: string,
  status: 'pending' | 'reviewed' | 'replied' | 'archived'
) {
  if (!isOwnerAdmin(auth.currentUser)) {
    return { success: false, error: new Error('Owner authentication required.') };
  }
  try {
    const docRef = doc(db, 'inquiries', inquiryId);
    await updateDoc(docRef, { status });
    return { success: true };
  } catch (error) {
    logFirestoreDiagnostic(error, OperationType.UPDATE, `inquiries/${inquiryId}`);
    return { success: false, error };
  }
}

// Delete Inquiry from Firestore (owner admin only)
export async function deleteInquiryFromFirestore(inquiryId: string) {
  if (!isOwnerAdmin(auth.currentUser)) {
    return { success: false, error: new Error('Owner authentication required.') };
  }
  try {
    const docRef = doc(db, 'inquiries', inquiryId);
    await deleteDoc(docRef);
    return { success: true };
  } catch (error) {
    logFirestoreDiagnostic(error, OperationType.DELETE, `inquiries/${inquiryId}`);
    return { success: false, error };
  }
}

export interface VipSubscriberRecord {
  id: string;
  email: string;
  name: string;
  vipCode: string;
  tier: string;
  durationDays: number;
  createdAt: Date;
  platform: string;
  appUrl: string;
}

// Real-time subscription to verified VIP passes for Owner Admin overview
export function subscribeToVipSubscribers(
  onUpdate: (subscribers: VipSubscriberRecord[]) => void
): Unsubscribe {
  if (!isOwnerAdmin(auth.currentUser)) {
    onUpdate([]);
    return () => {};
  }
  try {
    const q = query(collection(db, 'vip_passes'), orderBy('createdAt', 'desc'), limit(250));
    return onSnapshot(
      q,
      (snapshot) => {
        const list: VipSubscriberRecord[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          list.push({
            id: docSnap.id,
            email: data.email || docSnap.id,
            name: data.name || 'Honored Believer',
            vipCode: data.vipCode || '',
            tier: data.tier || '1-Month Free VIP',
            durationDays: typeof data.durationDays === 'number' ? data.durationDays : 30,
            createdAt: data.createdAt?.toDate?.() || new Date(),
            platform: data.platform || 'web-and-android-apk',
            appUrl: data.appUrl || LIVE_SITE_URL,
          });
        });
        onUpdate(list);
      },
      (error) => {
        logFirestoreDiagnostic(error, OperationType.LIST, 'vip_passes');
        onUpdate([]);
      }
    );
  } catch (error) {
    logFirestoreDiagnostic(error, OperationType.LIST, 'vip_passes');
    onUpdate([]);
    return () => {};
  }
}

// Delete a VIP pass record (and its code claim lock) from Firestore (owner admin only)
export async function deleteVipSubscriberFromFirestore(
  subscriberId: string,
  vipCode?: string
) {
  if (!isOwnerAdmin(auth.currentUser)) {
    return { success: false, error: new Error('Owner authentication required.') };
  }
  try {
    const docRef = doc(db, 'vip_passes', subscriberId);
    await deleteDoc(docRef);
    if (vipCode && vipCode.trim().length > 0) {
      try {
        await deleteDoc(doc(db, 'vip_code_claims', vipCode.trim()));
      } catch (claimErr) {
        logFirestoreDiagnostic(claimErr, OperationType.DELETE, `vip_code_claims/${vipCode.trim()}`);
      }
    }
    return { success: true };
  } catch (error) {
    logFirestoreDiagnostic(error, OperationType.DELETE, `vip_passes/${subscriberId}`);
    return { success: false, error };
  }
}

export const RESET_TARGET_COLLECTIONS = [
  'vip_passes',
  'vip_code_claims',
  'vip_subscribers',
  'inquiries',
  'app_feature_wishes',
  'site_visits',
] as const;

export interface FullResetResult {
  totalDeleted: number;
  counts: Record<string, number>;
  failedCollections: string[];
}

/**
 * Owner-admin only: delete all issued VIP passes, code claims (including legacy formats),
 * archived subscribers, inquiries, feature wishes, and visit logs in batched chunks.
 */
export async function purgeAllFirestoreAccountsAndData(): Promise<FullResetResult> {
  if (!isOwnerAdmin(auth.currentUser)) {
    throw new Error(`Please sign in with ${OWNER_ADMIN_EMAIL} to reset database records.`);
  }

  const counts: Record<string, number> = {};
  const failedCollections: string[] = [];
  let totalDeleted = 0;

  for (const colName of RESET_TARGET_COLLECTIONS) {
    let deletedInCollection = 0;
    try {
      while (true) {
        const snap = await getDocs(query(collection(db, colName), limit(400)));
        if (snap.empty) break;

        const batch = writeBatch(db);
        snap.docs.forEach((docSnap) => {
          batch.delete(docSnap.ref);
        });
        await batch.commit();
        deletedInCollection += snap.docs.length;
        totalDeleted += snap.docs.length;

        if (snap.docs.length < 400) break;
      }
    } catch (error) {
      logFirestoreDiagnostic(error, OperationType.DELETE, colName);
      failedCollections.push(colName);
    }
    counts[colName] = deletedInCollection;
  }

  return { totalDeleted, counts, failedCollections };
}

export interface SiteVisitRecord {
  id: string;
  page: string;
  device: 'mobile' | 'desktop';
  referrer: string;
  visitorTag: string;
  createdAt: Date;
}

// Log a site visit to Firestore for persistent analytics
export async function logSiteVisitToFirestore(visit: {
  page: string;
  device: 'mobile' | 'desktop';
  referrer: string;
  visitorTag: string;
}) {
  try {
    await addDoc(collection(db, 'site_visits'), {
      page: (visit.page || 'overview').slice(0, 64),
      device: visit.device === 'mobile' ? 'mobile' : 'desktop',
      referrer: (visit.referrer || 'Direct').slice(0, 120),
      visitorTag: (visit.visitorTag || 'visitor').slice(0, 32),
      createdAt: serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    logFirestoreDiagnostic(error, OperationType.CREATE, 'site_visits');
    return { success: false, error };
  }
}

// Real-time subscription to persisted site visits (owner admin only)
export function subscribeToSiteVisits(
  onUpdate: (visits: SiteVisitRecord[]) => void
): Unsubscribe {
  if (!isOwnerAdmin(auth.currentUser)) {
    onUpdate([]);
    return () => {};
  }
  try {
    const q = query(collection(db, 'site_visits'), orderBy('createdAt', 'desc'), limit(500));
    return onSnapshot(
      q,
      (snapshot) => {
        const list: SiteVisitRecord[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          list.push({
            id: docSnap.id,
            page: data.page || 'overview',
            device: data.device === 'mobile' ? 'mobile' : 'desktop',
            referrer: data.referrer || 'Direct',
            visitorTag: data.visitorTag || 'visitor',
            createdAt: data.createdAt?.toDate?.() || new Date(),
          });
        });
        onUpdate(list);
      },
      (error) => {
        logFirestoreDiagnostic(error, OperationType.LIST, 'site_visits');
        onUpdate([]);
      }
    );
  } catch (error) {
    logFirestoreDiagnostic(error, OperationType.LIST, 'site_visits');
    onUpdate([]);
    return () => {};
  }
}
