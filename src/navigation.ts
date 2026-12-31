// Import images directly so Vite bundles and resolves them across all production hosts
import domeOfTheRockImg from './assets/images/dome_of_the_rock_hero_1788334169960.jpg';
import kaabaTawafImg from './assets/images/kaaba_tawaf_crowd_hero_1788334180914.jpg';
import kingAbdullahMosqueImg from './assets/images/king_abdullah_blue_mosque_hero_1788334194297.jpg';
import madinahUmbrellasImg from './assets/images/madinah_umbrellas_hero_1788334206865.jpg';
import ancientCitadelImg from './assets/images/ancient_citadel_ruins_hero_1788334224001.jpg';
import caveOfSleepersImg from './assets/images/cave_of_sleepers_hero_1788334236700.jpg';
import moroccanZellijArchImg from './assets/images/moroccan_zellij_arch_hero_1788334249521.jpg';

export const LIVE_APP_URL = 'https://habibiweb.netlify.app/';
export const LIVE_APP_DISPLAY = 'habibiweb.netlify.app';
export const FREE_CODE_SITE_URL = 'https://muslimhabibi.netlify.app/';
export const FREE_CODE_SITE_DISPLAY = 'muslimhabibi.netlify.app';
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.habibisanctuary.app';
export const THEME_SONG_VIDEO_ID = 'Y5yybEnl7ro';
export const THEME_SONG_YOUTUBE_URL = `https://youtu.be/${THEME_SONG_VIDEO_ID}`;

// Optimized copy of the user-provided Masjid an-Nabawi background (230KB vs 7.5MB PNG)
export const GENERAL_MOSQUE_BG = '/assets/bg-nabawi-opt.jpg';

// Official Muslim Habibi app icon provided by user
export const MUSLIM_HABIBI_APP_ICON = '/assets/aistudio/Emerald_Mosque_Crescent_Emblem__1__34ba3689.png';

export type SectionId =
  | 'overview'
  | 'cinematic-talk'
  | 'highlights'
  | 'download-app'
  | 'live-preview';

export interface PromoSectionLink {
  id: SectionId;
  label: string;
}

export const PROMO_SECTIONS: PromoSectionLink[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'cinematic-talk', label: 'Story' },
  { id: 'highlights', label: 'Highlights' },
  { id: 'download-app', label: 'Download' },
  { id: 'live-preview', label: 'Preview' },
];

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
    id: 'nabawi_green_dome',
    name: 'Al-Masjid an-Nabawi & Green Dome',
    location: 'Madinah al-Munawwarah',
    image: GENERAL_MOSQUE_BG,
    caption: 'Peaceful Morning Reflection Across the Marble Courtyard',
    significance: 'A Timeless Beacon of Global Unity for the Ummah',
  },
  {
    id: 'kaaba_tawaf',
    name: 'The Holy Kaaba in Makkah',
    location: 'Masjid al-Haram · Makkah al-Mukarramah',
    image: kaabaTawafImg,
    caption: 'Believers Performing Sacred Tawaf Around the Holy Kaaba',
    significance: 'Heart of Hajj, Umrah & Global Qibla Alignment',
  },
  {
    id: 'dome_of_the_rock',
    name: 'Dome of the Rock (Qubbat as-Sakhrah)',
    location: 'Al-Quds (Jerusalem) · Masjid Al-Aqsa Sanctuary',
    image: domeOfTheRockImg,
    caption: 'Golden Dome with Intricate Tiles & Sacred Marble Courtyard',
    significance: "First Qibla of Islam & Station of the Night Journey (Al-Isra wal-Mi'raj)",
  },
  {
    id: 'madinah_umbrellas',
    name: 'Al-Masjid an-Nabawi Courtyard Canopies',
    location: 'Madinah al-Munawwarah',
    image: madinahUmbrellasImg,
    caption: "Shading Canopies & Minaret in the Prophet's Sanctuary",
    significance: "The Sanctuary of the Prophet Muhammad ﷺ in Madinah",
  },
  {
    id: 'king_abdullah_mosque',
    name: 'King Abdullah I Mosque',
    location: 'Amman, Jordan',
    image: kingAbdullahMosqueImg,
    caption: 'Mosaic Dome with Twin Slender Minarets',
    significance: 'Modern Islamic Architecture Accommodating 3,000 Worshippers',
  },
  {
    id: 'moroccan_zellij_arch',
    name: 'Andalusian Carved Archway & Zellij',
    location: 'Fez & Marrakech, Morocco',
    image: moroccanZellijArchImg,
    caption: 'Arabesque Stucco Plaster, Geometric Zellij & Carved Cedar',
    significance: 'Pinnacle of Traditional Islamic Craftsmanship & Sacred Geometry',
  },
  {
    id: 'cave_of_sleepers',
    name: 'Cave of the Seven Sleepers',
    location: 'Ar-Raqim, Jordan',
    image: caveOfSleepersImg,
    caption: 'Ancient Stone Sanctuary Honored in Surah Al-Kahf',
    significance: 'Memorialized in Quran Surah 18 as the Sanctuary of the Faithful Youths',
  },
  {
    id: 'ancient_citadel',
    name: 'Historic Monumental Arch & Citadel',
    location: 'Historic Levant Sanctuaries',
    image: ancientCitadelImg,
    caption: 'Carved Stone Arches & Mountain Fortress',
    significance: 'Testament to Millennia of Regional Heritage',
  },
];
