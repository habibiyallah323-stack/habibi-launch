export interface PrayerTimeData {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  nextPrayer: string;
  timeRemaining: string;
}

export interface CityOption {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  timezone: string;
  times: {
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
}

export interface QuranAyah {
  surahNumber: number;
  surahName: string;
  surahNameArabic: string;
  ayahNumber: number;
  arabicText: string;
  transliteration: string;
  translation: string;
  tafsirSummary: string;
  theme: string;
  audioUrl?: string;
}

export interface NoorTalkPost {
  id: string;
  author: {
    name: string;
    handle: string;
    avatar: string;
    verified: boolean;
    location?: string;
  };
  content: string;
  arabicSnippet?: string;
  tag: string;
  trait: 'Patience' | 'Gratitude' | 'Generosity' | 'Humility' | 'Mindfulness' | 'Sadaqah' | 'Duas' | 'Knowledge';
  timestamp: string;
  likes: number;
  liked?: boolean;
  repliesCount: number;
  sharesCount: number;
  comments?: Array<{
    id: string;
    author: string;
    text: string;
    time: string;
  }>;
}

export interface HadithItem {
  id: string;
  category: 'Anxiety & Peace' | 'Patience & Trials' | 'Gratitude' | 'Forgiveness' | 'Good Character' | 'Seeking Knowledge';
  title: string;
  arabic: string;
  english: string;
  narrator: string;
  source: string;
  grade: 'Sahih' | 'Hasan';
  practicalAction: string;
}

export interface SupplicationItem {
  id: string;
  title: string;
  category: 'Morning & Evening' | 'Before Sleep' | 'For Distress & Sorrow' | 'For Guidance & Decision (Istikhara)' | 'For Forgiveness' | 'For Parents & Family';
  arabic: string;
  transliteration: string;
  translation: string;
  benefit: string;
  repeatCount: number;
  reference: string;
}

export interface SouqProduct {
  id: string;
  title: string;
  category: 'Attar & Fragrance' | 'Prayer Essentials' | 'Books & Journals' | 'Islamic Art' | 'Modest Lifestyle';
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  seller: string;
  image: string;
  description: string;
  inStock: boolean;
  featured?: boolean;
}

export interface ForumTopic {
  id: string;
  title: string;
  category: string;
  author: string;
  authorAvatar: string;
  responses: number;
  views: number;
  lastActive: string;
  preview: string;
  solved?: boolean;
}

export interface VipPass {
  code: string; // Unique per user, e.g. "MH-VIP-7K9P-4X2M"
  userEmail: string;
  userName: string;
  issuedAt: string;
  expiresAt?: string;
  durationLabel?: string;
  tier: '1-Month Free VIP' | 'VIP Platinum' | 'VIP Gold';
  status: 'Active';
}

export interface PublicAppRelease {
  type: 'apk' | 'aab';
  fileName: string;
  version: string;
  releaseNotes: string;
  sizeBytes: number;
  uploadedAt: string;
  downloadCount: number;
  downloadUrl: string;
}

export interface AppReleasesMap {
  apk: PublicAppRelease | null;
  aab: PublicAppRelease | null;
}

export interface DailyVisitPoint {
  date: string;
  label: string;
  visits: number;
  mobile: number;
  desktop: number;
}

export interface SiteVisitsSummary {
  totalVisits: number;
  todayVisits: number;
  uniqueVisitors: number;
  mobileVisits: number;
  desktopVisits: number;
  totalSectionViews?: number;
  avgDailyVisits?: number;
  peakDay?: { label: string; visits: number } | null;
  last7Days: DailyVisitPoint[];
  last30Days?: DailyVisitPoint[];
  topSections: Array<{
    section: string;
    count: number;
  }>;
  topReferrers?: Array<{
    source: string;
    count: number;
  }>;
  recentVisits: Array<{
    id: string;
    timestamp: string;
    page: string;
    device: 'mobile' | 'desktop';
    referrer: string;
    visitorHash?: string;
  }>;
}



