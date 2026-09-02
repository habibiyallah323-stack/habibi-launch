import { 
  Home, 
  Calendar, 
  Video, 
  Clock, 
  Compass, 
  BookOpen, 
  ShoppingBag, 
  Users, 
  Sparkles, 
  Heart, 
  Mail,
  Shield,
  Layers
} from 'lucide-react';

export const MUSLIM_HABIBI_APP_ICON = '/src/assets/images/muslim_habibi_icon_1788339589753.jpg';
export const MUSLIM_HABIBI_POSTER = '/src/assets/images/muslim_habibi_poster_1788339605685.jpg';

export type PageId = 
  | 'home'
  | 'calendar'
  | 'video'
  | 'prayer'
  | 'qibla'
  | 'quran'
  | 'souq'
  | 'community'
  | 'wishlist'
  | 'charity';

export interface IslamicLandmark {
  id: string;
  name: string;
  location: string;
  image: string;
  caption: string;
  significance: string;
}

export const ISLAMIC_LANDMARKS: IslamicLandmark[] = [
  {
    id: 'dome_of_the_rock',
    name: 'Dome of the Rock (Qubbat as-Sakhrah)',
    location: 'Al-Quds (Jerusalem) • Masjid Al-Aqsa Sanctuary',
    image: '/src/assets/images/dome_of_the_rock_hero_1788334169960.jpg',
    caption: 'Golden Dome with Intricate Blue Ottoman Tiles & Sacred Marble Courtyard',
    significance: 'First Qibla of Islam & Station of the Miraculous Night Journey (Al-Isra wal-Mi\'raj)',
  },
  {
    id: 'kaaba_tawaf',
    name: 'The Holy Kaaba in Makkah',
    location: 'Masjid al-Haram • Makkah al-Mukarramah',
    image: '/src/assets/images/kaaba_tawaf_crowd_hero_1788334180914.jpg',
    caption: 'Hundreds of Thousands in White Ihram Performing Sacred Tawaf Around the Kaaba',
    significance: 'The Sacred House of Allah, Global Direction of Prayer (Qibla) & Heart of Hajj',
  },
  {
    id: 'king_abdullah_mosque',
    name: 'King Abdullah I Mosque (Blue Dome)',
    location: 'Amman, Jordan',
    image: '/src/assets/images/king_abdullah_blue_mosque_hero_1788334194297.jpg',
    caption: 'Majestic Turquoise Blue Mosaic Dome with Twin Slender Minarets',
    significance: 'Masterpiece of Modern Islamic Architecture Accommodating 3,000 Worshippers',
  },
  {
    id: 'madinah_umbrellas',
    name: 'Al-Masjid an-Nabawi Mechanical Umbrellas',
    location: 'Madinah al-Munawwarah, Kingdom of Saudi Arabia',
    image: '/src/assets/images/madinah_umbrellas_hero_1788334206865.jpg',
    caption: 'Iconic Shading Canopies & Towering Minaret in the Prophet\'s Courtyard',
    significance: 'The Sanctuary of the Prophet Muhammad ﷺ and the Illuminated City of Madinah',
  },
  {
    id: 'ancient_citadel',
    name: 'Ancient Historical Monumental Arch & Citadel',
    location: 'Historic Levant & Ancient Archaeological Sanctuaries',
    image: '/src/assets/images/ancient_citadel_ruins_hero_1788334224001.jpg',
    caption: 'Grand Carved Stone Arches & Desert Mountain Fortress Under Dramatic Skies',
    significance: 'Living Testaments to Ancient Civilizations & Millennia of Regional History',
  },
  {
    id: 'cave_of_sleepers',
    name: 'Cave of the Seven Sleepers (Kahf Ahl al-Kahf)',
    location: 'Ar-Raqim, Jordan (Mentioned in Surah Al-Kahf)',
    image: '/src/assets/images/cave_of_sleepers_hero_1788334236700.jpg',
    caption: 'Ancient Pale Stone Sanctuary & Tomb Doorway Framed by Olive Groves',
    significance: 'Honored in Holy Quran Surah 18 as the Sanctuary of the Faithful Youths',
  },
  {
    id: 'moroccan_zellij_arch',
    name: 'Andalusian Moroccan Carved Archway & Zellij',
    location: 'Fez & Marrakech, Morocco (Bou Inania & Al-Attarine)',
    image: '/src/assets/images/moroccan_zellij_arch_hero_1788334249521.jpg',
    caption: 'Exquisite Arabesque Stucco Plaster, Geometric Zellij Tilework & Carved Cedar Portal',
    significance: 'Pinnacle of Islamic Craftsmanship, Sacred Geometry & Traditional Halal Artisan Heritage',
  },
];

export interface PageMeta {
  id: PageId;
  label: string;
  shortLabel: string;
  badge: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix?: string;
  subtitle: string;
  arabicTitle: string;
  icon: any;
  color: string;
  accentGradient: string;
  stats: Array<{ label: string; value: string; color?: string }>;
  floatingPills: string[];
  backgroundImage: string;
  backgroundCaption: string;
  landmarkId: string;
}

export const APP_PAGES: Record<PageId, PageMeta> = {
  home: {
    id: 'home',
    label: 'Overview & Hubs',
    shortLabel: 'Overview',
    badge: 'ALL-IN-ONE SPIRITUAL PLATFORM',
    titlePrefix: 'MUSLIM DEEN -',
    titleHighlight: 'SANCTUARY & TECHNOLOGY',
    titleSuffix: 'PLATFORM',
    subtitle: 'An uncompromisingly refined digital ecosystem uniting astronomical prayer calculations, 3D Qibla navigation, authentic Quranic sciences, Halal artisan commerce, and worldwide Ummah brotherhood.',
    arabicTitle: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    icon: Home,
    color: '#34d399',
    accentGradient: 'from-[#34d399] via-[#dfb15b] to-[#60a5fa]',
    stats: [
      { label: 'Integrated Modules', value: '10 Hubs', color: '#34d399' },
      { label: 'Active Ummah', value: '124,000+', color: '#dfb15b' },
      { label: 'Precision Rating', value: '100%', color: '#60a5fa' },
    ],
    floatingPills: ['<//> DEEN TECH', 'AL-QUDS SANCTUARY', 'OFFLINE READY'],
    backgroundImage: '/src/assets/images/dome_of_the_rock_hero_1788334169960.jpg',
    backgroundCaption: 'Dome of the Rock (Qubbat as-Sakhrah) • Al-Quds al-Sharif',
    landmarkId: 'dome_of_the_rock',
  },
  calendar: {
    id: 'calendar',
    label: 'Islamic Calendar & Hikmah',
    shortLabel: 'Calendar',
    badge: 'HIJRI LUNAR TRACKING & DAILY HIKMAH',
    titlePrefix: 'HIJRI CALENDAR &',
    titleHighlight: 'WHITE DAYS FASTING',
    titleSuffix: 'SANCTUARY',
    subtitle: 'Real-time astronomical lunar calculations for Year 1448 AH. Automatically identifies the sacred Ayyam al-Beed (13th, 14th, 15th) and reveals daily prophetic wisdom with authentic Duas and action steps.',
    arabicTitle: 'إِنَّ عِدَّةَ الشُّهُورِ عِندَ اللَّهِ اثْنَا عَشَرَ شَهْرًا',
    icon: Calendar,
    color: '#dfb15b',
    accentGradient: 'from-[#dfb15b] via-[#f59e0b] to-[#34d399]',
    stats: [
      { label: 'Current Year', value: '1448 AH', color: '#dfb15b' },
      { label: 'White Days Fasting', value: '3 Days/Mo', color: '#34d399' },
      { label: 'Wisdom Bank', value: '365+ Duas', color: '#60a5fa' },
    ],
    floatingPills: ['MADINAH SANCTUARY', 'SUNNAH FASTING', 'DAILY HIKMAH'],
    backgroundImage: '/src/assets/images/madinah_umbrellas_hero_1788334206865.jpg',
    backgroundCaption: 'Al-Masjid an-Nabawi Mechanical Umbrellas • Madinah al-Munawwarah',
    landmarkId: 'madinah_umbrellas',
  },
  video: {
    id: 'video',
    label: 'Cinematic Recitations',
    shortLabel: 'Cinema',
    badge: 'ANIMATED HIGH-DEFINITION MEDIA',
    titlePrefix: 'CINEMATIC VIDEO &',
    titleHighlight: 'DIVINE VOICE NARRATION',
    titleSuffix: 'EXPERIENCE',
    subtitle: 'Immerse your soul in bespoke visual Quranic meditations, vocalized with crystalline Arabic recitation, high-definition spiritual landscapes, and full bilingual subtitles.',
    arabicTitle: 'وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا',
    icon: Video,
    color: '#a855f7',
    accentGradient: 'from-[#a855f7] via-[#ec4899] to-[#34d399]',
    stats: [
      { label: 'Video Quality', value: '4K UltraHD', color: '#a855f7' },
      { label: 'Soundstage', value: 'Dolby Master', color: '#34d399' },
      { label: 'Voice Reciter', value: 'Mishary & Minshawi', color: '#dfb15b' },
    ],
    floatingPills: ['BLUE DOME MOSQUE', 'AUDIO VISUALIZER', 'DUA CHIMES'],
    backgroundImage: '/src/assets/images/king_abdullah_blue_mosque_hero_1788334194297.jpg',
    backgroundCaption: 'King Abdullah I Mosque Grand Blue Dome • Amman, Jordan',
    landmarkId: 'king_abdullah_mosque',
  },
  prayer: {
    id: 'prayer',
    label: 'Prayer Times & Adhan',
    shortLabel: 'Prayers',
    badge: 'ASTRONOMICAL ACCURACY • 250+ CITIES',
    titlePrefix: 'ASTRONOMICAL',
    titleHighlight: 'PRAYER TIMES & ADHAN',
    titleSuffix: 'ENGINE',
    subtitle: 'Calculated using solar angle trigonometry from Makkah Umm al-Qura and Muslim World League methods. Includes custom Adhan audio chimes, countdown timers, and sunrise horizons.',
    arabicTitle: 'إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا',
    icon: Clock,
    color: '#38bdf8',
    accentGradient: 'from-[#38bdf8] via-[#34d399] to-[#dfb15b]',
    stats: [
      { label: 'Calculated Prayers', value: '5 Daily', color: '#38bdf8' },
      { label: 'Angle Accuracy', value: '0.01° Solar', color: '#34d399' },
      { label: 'Adhan Chimes', value: 'Al-Aqsa & Haram', color: '#dfb15b' },
    ],
    floatingPills: ['AL-AQSA NOBLE SANCTUARY', 'LIVE ADHAN', 'GPS REAL-TIME'],
    backgroundImage: '/src/assets/images/dome_of_the_rock_hero_1788334169960.jpg',
    backgroundCaption: 'Dome of the Rock (Qubbat as-Sakhrah) • Al-Quds al-Sharif',
    landmarkId: 'dome_of_the_rock',
  },
  qibla: {
    id: 'qibla',
    label: '3D Qibla Compass',
    shortLabel: 'Qibla',
    badge: 'MAGNETIC GYROSCOPE • KAABA VECTOR',
    titlePrefix: 'PRECISION 3D',
    titleHighlight: 'QIBLA COMPASS & BEARING',
    titleSuffix: 'SYSTEM',
    subtitle: 'Pinpoint the exact direction to the Holy Kaaba in Makkah al-Mukarramah with 3D compass telemetry, magnetic azimuth calculation, and live kilometer distance display.',
    arabicTitle: 'فَوَلِّ وَجْهَكَ شَطْرَ الْمَسْجِدِ الْحَرَامِ',
    icon: Compass,
    color: '#10b981',
    accentGradient: 'from-[#10b981] via-[#06b6d4] to-[#dfb15b]',
    stats: [
      { label: 'Kaaba Distance', value: 'Real-Time KM', color: '#10b981' },
      { label: 'Azimuth Accuracy', value: '±0.5° True North', color: '#38bdf8' },
      { label: 'Sensor Mode', value: '3D Gyroscope', color: '#dfb15b' },
    ],
    floatingPills: ['HOLY KAABA MATAF', 'MAKKAH BEARING', 'MAGNETIC TRUE'],
    backgroundImage: '/src/assets/images/kaaba_tawaf_crowd_hero_1788334180914.jpg',
    backgroundCaption: 'The Holy Kaaba with Hundreds of Thousands in Tawaf • Makkah',
    landmarkId: 'kaaba_tawaf',
  },
  quran: {
    id: 'quran',
    label: 'Holy Quran & Hadith',
    shortLabel: 'Quran',
    badge: 'DIVINE REVELATION • SURAH AL-KAHF',
    titlePrefix: 'THE NOBLE QUR\'AN &',
    titleHighlight: 'PROPHETIC SUNNAH',
    titleSuffix: 'SANCTUARY',
    subtitle: 'Explore the complete revelation with Uthmani typography, line-by-line English translation, thematic Tafsir reflections, authentic Sahih Hadiths, and verified prophetic Duas.',
    arabicTitle: 'إِنَّا نَحْنُ نَزَّلْنَا الذِّكْرَ وَإِنَّا لَهُ لَحَافِظُونَ',
    icon: BookOpen,
    color: '#dfb15b',
    accentGradient: 'from-[#dfb15b] via-[#85e3b3] to-[#a855f7]',
    stats: [
      { label: 'Holy Surahs', value: '114 Surahs', color: '#dfb15b' },
      { label: 'Sahih Hadiths', value: 'Authentic Graded', color: '#34d399' },
      { label: 'Daily Duas', value: '100% Verified', color: '#60a5fa' },
    ],
    floatingPills: ['KAHF AHL AL-KAHF', 'SURAH 18 REVELATION', 'UTHMANI SCRIPT'],
    backgroundImage: '/src/assets/images/cave_of_sleepers_hero_1788334236700.jpg',
    backgroundCaption: 'Cave of the Seven Sleepers (Kahf Ahl al-Kahf) • Ar-Raqim, Jordan',
    landmarkId: 'cave_of_sleepers',
  },
  souq: {
    id: 'souq',
    label: 'Halal Souq Artisan',
    shortLabel: 'Souq',
    badge: 'ETHICAL HALAL COMMERCE • VIP PERKS',
    titlePrefix: 'HALAL SOUQ -',
    titleHighlight: 'ARTISAN ISLAMIC CRAFT',
    titleSuffix: 'BOUTIQUE',
    subtitle: 'Curated collection of pure artisan oud attars, Medinah prayer rugs, hand-carved Islamic calligraphy, luxury tasbihs, and organic Ajwa dates with exclusive VIP discounts.',
    arabicTitle: 'وَأَحَلَّ اللَّهُ الْبَيْعَ وَحَرَّمَ الرِّبَا',
    icon: ShoppingBag,
    color: '#f59e0b',
    accentGradient: 'from-[#f59e0b] via-[#dfb15b] to-[#10b981]',
    stats: [
      { label: 'Artisan Goods', value: '100% Halal', color: '#f59e0b' },
      { label: 'VIP Pass Discount', value: '15% OFF', color: '#dfb15b' },
      { label: 'Global Shipping', value: 'Worldwide', color: '#34d399' },
    ],
    floatingPills: ['ZELLIJ ARCHITECTURE', 'VIP DISCOUNTS', 'VERIFIED ARTISANS'],
    backgroundImage: '/src/assets/images/moroccan_zellij_arch_hero_1788334249521.jpg',
    backgroundCaption: 'Andalusian Moroccan Zellij Tilework & Carved Cedar Portal',
    landmarkId: 'moroccan_zellij_arch',
  },
  community: {
    id: 'community',
    label: 'Noor Talk & Ummah Forums',
    shortLabel: 'Ummah',
    badge: 'GLOBAL BROTHERHOOD & REFLECTIONS',
    titlePrefix: 'NOOR TALK &',
    titleHighlight: 'GLOBAL UMMAH FORUMS',
    titleSuffix: 'COMMUNITY',
    subtitle: 'Connect with hundreds of thousands of Muslim brothers and sisters worldwide. Share daily spiritual reflections, ask Islamic scholars questions, and uplift one another in faith.',
    arabicTitle: 'إِنَّمَا الْمُؤْمِنُونَ إِخْوَةٌ',
    icon: Users,
    color: '#6366f1',
    accentGradient: 'from-[#6366f1] via-[#8b5cf6] to-[#34d399]',
    stats: [
      { label: 'Active Topics', value: '2,400+ Threads', color: '#6366f1' },
      { label: 'Daily Posts', value: '15,000+', color: '#34d399' },
      { label: 'Moderation', value: 'Adab Enforced', color: '#dfb15b' },
    ],
    floatingPills: ['BLUE DOME SANCTUARY', 'LIVE FEED', 'SCHOLAR Q&A'],
    backgroundImage: '/src/assets/images/king_abdullah_blue_mosque_hero_1788334194297.jpg',
    backgroundCaption: 'King Abdullah I Grand Blue Dome Mosque • Amman, Jordan',
    landmarkId: 'king_abdullah_mosque',
  },
  wishlist: {
    id: 'wishlist',
    label: 'Launch Wishlist & Roadmap',
    shortLabel: 'Wishlist',
    badge: 'COMMUNITY-DRIVEN ROADMAP',
    titlePrefix: 'APP LAUNCH',
    titleHighlight: 'FEATURE WISHLIST & VOTES',
    titleSuffix: 'PORTAL',
    subtitle: 'Vote on upcoming features, request innovative Islamic tools, and shape the future of the Muslim Deen application before its official public mobile release.',
    arabicTitle: 'وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ',
    icon: Sparkles,
    color: '#ec4899',
    accentGradient: 'from-[#ec4899] via-[#dfb15b] to-[#34d399]',
    stats: [
      { label: 'Community Votes', value: '45,800+ Votes', color: '#ec4899' },
      { label: 'Planned Features', value: '18 In Progress', color: '#dfb15b' },
      { label: 'Release Target', value: 'Q4 2026', color: '#34d399' },
    ],
    floatingPills: ['HISTORIC CITADEL', 'VIP PRIORITY', 'LIVE ROADMAP'],
    backgroundImage: '/src/assets/images/ancient_citadel_ruins_hero_1788334224001.jpg',
    backgroundCaption: 'Ancient Historical Monumental Arch & Mountain Citadel Fortress',
    landmarkId: 'ancient_citadel',
  },
  charity: {
    id: 'charity',
    label: 'Firdaws Charity Org',
    shortLabel: 'Charity',
    badge: '100% TRANSPARENT HUMANITARIAN PARTNERSHIP',
    titlePrefix: 'FIRDAWS CHARITY -',
    titleHighlight: 'HUMANITARIAN RELIEF',
    titleSuffix: 'CRUSADE',
    subtitle: 'Direct humanitarian aid for families in Gaza, emergency food parcels for Yemen, clean water solar wells in Sub-Saharan Africa, and orphan care sponsorship.',
    arabicTitle: 'وَمَا تُنفِقُوا مِنْ خَيْرٍ فَإِنَّ اللَّهَ بِهِ عَلِيمٌ',
    icon: Heart,
    color: '#ef4444',
    accentGradient: 'from-[#ef4444] via-[#dfb15b] to-[#34d399]',
    stats: [
      { label: 'Lives Impacted', value: '350,000+', color: '#ef4444' },
      { label: 'Admin Fee', value: '0% (100% to Aid)', color: '#34d399' },
      { label: 'Active Appeals', value: 'Gaza • Yemen • Wells', color: '#dfb15b' },
    ],
    floatingPills: ['100% AID POLICY', 'ZAKAT ELIGIBLE', 'LIVE IMPACT TRACKER'],
    backgroundImage: '/src/assets/images/cave_of_sleepers_hero_1788334236700.jpg',
    backgroundCaption: 'Cave of the Seven Sleepers Sanctuary • Ar-Raqim, Jordan',
    landmarkId: 'cave_of_sleepers',
  },
};
