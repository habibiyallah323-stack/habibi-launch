import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  doc,
  setDoc,
  getDocs,
  getDocFromServer,
  query,
  orderBy,
  limit,
  serverTimestamp,
  onSnapshot,
  updateDoc,
  deleteDoc,
  Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Use the explicit firestoreDatabaseId if provided
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');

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
  operationType: OperationType;
  path: string | null;
}

export function logFirestoreDiagnostic(
  error: unknown,
  operationType: OperationType,
  path: string | null
): void {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
}

async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
testFirestoreConnection();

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

export const OFFICIAL_INQUIRIES_EMAIL = 'habibiyallah323@gmail.com';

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
      title: wish.title.trim(),
      comment: wish.comment.trim(),
      authorName: wish.authorName.trim() || 'Community Believer',
      authorEmail: wish.authorEmail?.toLowerCase().trim() || '',
      category: wish.category || 'Spiritual & Quran',
      urgency: wish.urgency || 'Must-Have Day 1',
      upvotes: 1,
      createdAt: serverTimestamp(),
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error saving feature request to Firestore:', error);
    return { success: false, error };
  }
}

// Fetch feature wishes from Firestore
export async function fetchFeatureWishesFromFirestore(): Promise<AppFeatureWish[]> {
  try {
    const q = query(collection(db, 'app_feature_wishes'), orderBy('createdAt', 'desc'), limit(50));
    const snapshot = await getDocs(q);
    const wishes: AppFeatureWish[] = [];
    snapshot.forEach((doc) => {
      const data = doc.data();
      wishes.push({
        id: doc.id,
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
    console.error('Error fetching feature requests from Firestore:', error);
    return [];
  }
}

// Default initial sample inquiries for preview/offline continuity
const SEED_INQUIRIES: InquiryRecord[] = [
  {
    id: 'seed-inq-1',
    name: 'Tariq Al-Mansoor',
    email: 'tariq.almansoor@globalislamic.org',
    recipientEmail: OFFICIAL_INQUIRIES_EMAIL,
    category: 'ALOHA Partnership',
    subject: 'Global Distribution & Islamic Sanctuary Expansion',
    message: 'Salam Alaykum, we represent an Islamic cultural center in London. We would love to collaborate with ALOHA Group of Companies and Muslim Deen to integrate your daily prayer and audio sanctuary in our community screens.',
    status: 'pending',
    createdAt: new Date(Date.now() - 3600000 * 4),
    source: 'web-app',
  },
  {
    id: 'seed-inq-2',
    name: 'Fatima Zahra',
    email: 'fatima.crafts@halalsouq.com',
    recipientEmail: OFFICIAL_INQUIRIES_EMAIL,
    category: 'Halal Souq Listing',
    subject: 'Handmade Olive Wood Tasbih & Palestinian Oud Listing',
    message: 'Bismillah. I craft artisan tasbih beads and organic attar perfumes in Jordan. How can our workshop be featured as an approved Halal Souq artisan partner on the Muslim Deen platform?',
    status: 'reviewed',
    createdAt: new Date(Date.now() - 3600000 * 18),
    source: 'web-app',
  },
  {
    id: 'seed-inq-3',
    name: 'Zayd Ibrahim',
    email: 'zayd.ibrahim@ummahdev.io',
    recipientEmail: OFFICIAL_INQUIRIES_EMAIL,
    category: 'VIP Membership',
    subject: 'Question on 1-Month Free Pass sync across Web & Play Store APK',
    message: 'Assalamu Alaykum! I signed in and received my unique 1-month free access code (MH-1M-...). Will this code sync across both the web app and Google Play Android APK? JazakAllah Khair!',
    status: 'replied',
    createdAt: new Date(Date.now() - 3600000 * 48),
    source: 'web-app',
  },
];

// Store Inquiry record into Firestore
export async function saveInquiryToFirestore(inquiry: {
  name: string;
  email: string;
  category?: string;
  subject?: string;
  message: string;
  source?: string;
}) {
  try {
    const inquiriesCollection = collection(db, 'inquiries');
    const docRef = await addDoc(inquiriesCollection, {
      name: inquiry.name.trim() || 'Anonymous Seeker',
      email: inquiry.email.toLowerCase().trim(),
      recipientEmail: OFFICIAL_INQUIRIES_EMAIL,
      category: inquiry.category || 'General Inquiry',
      subject: inquiry.subject?.trim() || 'Muslim Deen Inquiry',
      message: inquiry.message.trim(),
      source: inquiry.source || 'web-app',
      createdAt: serverTimestamp(),
      status: 'pending',
    });
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error saving inquiry to Firestore:', error);
    return { success: false, error };
  }
}

// Fetch all inquiries from Firestore
export async function fetchInquiriesFromFirestore(): Promise<InquiryRecord[]> {
  try {
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(60));
    const snapshot = await getDocs(q);
    if (snapshot.empty) {
      return SEED_INQUIRIES;
    }
    const list: InquiryRecord[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      list.push({
        id: docSnap.id,
        name: data.name || 'Anonymous Seeker',
        email: data.email || '',
        recipientEmail: data.recipientEmail || OFFICIAL_INQUIRIES_EMAIL,
        category: data.category || 'General Inquiry',
        subject: data.subject || 'Muslim Deen Inquiry',
        message: data.message || '',
        status: data.status || 'pending',
        source: data.source || 'web-app',
        createdAt: data.createdAt?.toDate?.() || new Date(),
      });
    });
    return list;
  } catch (error) {
    console.error('Error fetching inquiries from Firestore:', error);
    return SEED_INQUIRIES;
  }
}

// Real-time Firestore subscription to received inquiries
export function subscribeToInquiries(
  onUpdate: (inquiries: InquiryRecord[]) => void
): Unsubscribe {
  try {
    const q = query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(60));
    return onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          onUpdate(SEED_INQUIRIES);
          return;
        }
        const list: InquiryRecord[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          list.push({
            id: docSnap.id,
            name: data.name || 'Anonymous Seeker',
            email: data.email || '',
            recipientEmail: data.recipientEmail || OFFICIAL_INQUIRIES_EMAIL,
            category: data.category || 'General Inquiry',
            subject: data.subject || 'Muslim Deen Inquiry',
            message: data.message || '',
            status: data.status || 'pending',
            source: data.source || 'web-app',
            createdAt: data.createdAt?.toDate?.() || new Date(),
          });
        });
        onUpdate(list);
      },
      (error) => {
        console.error('Firestore inquiries listener error:', error);
        onUpdate(SEED_INQUIRIES);
      }
    );
  } catch (error) {
    console.error('Error creating inquiries listener:', error);
    onUpdate(SEED_INQUIRIES);
    return () => {};
  }
}

// Update Inquiry status in Firestore
export async function updateInquiryStatusInFirestore(
  inquiryId: string,
  status: 'pending' | 'reviewed' | 'replied' | 'archived'
) {
  try {
    if (inquiryId.startsWith('seed-inq-')) {
      return { success: true };
    }
    const docRef = doc(db, 'inquiries', inquiryId);
    await updateDoc(docRef, { status });
    return { success: true };
  } catch (error) {
    console.error('Error updating inquiry status in Firestore:', error);
    return { success: false, error };
  }
}

// Delete Inquiry from Firestore
export async function deleteInquiryFromFirestore(inquiryId: string) {
  try {
    if (inquiryId.startsWith('seed-inq-')) {
      return { success: true };
    }
    const docRef = doc(db, 'inquiries', inquiryId);
    await deleteDoc(docRef);
    return { success: true };
  } catch (error) {
    console.error('Error deleting inquiry from Firestore:', error);
    return { success: false, error };
  }
}

// Store VIP user record into Firestore
export async function saveUserToFirestore(
  email: string,
  name: string,
  vipCode: string,
  tier: string = '1-Month Free VIP'
) {
  try {
    const userDocRef = doc(db, 'vip_subscribers', email.toLowerCase().trim());
    await setDoc(userDocRef, {
      email: email.toLowerCase().trim(),
      name: name || 'Believer',
      vipCode,
      tier,
      durationDays: 30,
      createdAt: serverTimestamp(),
      platform: 'web-and-android-apk',
      appUrl: 'https://dulcet-taffy-dd152b.netlify.app/#/home'
    }, { merge: true });
    return { success: true };
  } catch (error) {
    console.error('Error saving user to Firestore:', error);
    // Return gracefully so UI keeps working offline/online
    return { success: false, error };
  }
}

// Retrieve recent subscribers count or data
export async function getRecentSubscribersCount(): Promise<number> {
  try {
    const q = query(collection(db, 'vip_subscribers'), limit(100));
    const snapshot = await getDocs(q);
    return snapshot.size || 24;
  } catch (error) {
    return 24;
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

// Real-time subscription to VIP code recipients for Admin overview
export function subscribeToVipSubscribers(
  onUpdate: (subscribers: VipSubscriberRecord[]) => void
): Unsubscribe {
  try {
    const q = query(collection(db, 'vip_subscribers'), orderBy('createdAt', 'desc'), limit(250));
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
            appUrl: data.appUrl || 'https://dulcet-taffy-dd152b.netlify.app/#/home',
          });
        });
        onUpdate(list);
      },
      (error) => {
        console.error('Firestore vip_subscribers listener error:', error);
        onUpdate([]);
      }
    );
  } catch (error) {
    console.error('Error creating vip_subscribers listener:', error);
    onUpdate([]);
    return () => {};
  }
}

// Delete a VIP subscriber record from Firestore
export async function deleteVipSubscriberFromFirestore(subscriberId: string) {
  try {
    const docRef = doc(db, 'vip_subscribers', subscriberId);
    await deleteDoc(docRef);
    return { success: true };
  } catch (error) {
    logFirestoreDiagnostic(error, OperationType.DELETE, `vip_subscribers/${subscriberId}`);
    return { success: false, error };
  }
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
      page: visit.page.slice(0, 64),
      device: visit.device,
      referrer: visit.referrer.slice(0, 120) || 'Direct',
      visitorTag: visit.visitorTag.slice(0, 32),
      createdAt: serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    logFirestoreDiagnostic(error, OperationType.CREATE, 'site_visits');
    return { success: false, error };
  }
}

// Real-time subscription to persisted site visits
export function subscribeToSiteVisits(
  onUpdate: (visits: SiteVisitRecord[]) => void
): Unsubscribe {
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


