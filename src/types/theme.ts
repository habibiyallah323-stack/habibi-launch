export type ThemeId = 
  | 'white-blue-cream'
  | 'royal-blue-white'
  | 'cream-sapphire' 
  | 'midnight-navy-cream' 
  | 'celestial-sky-white';

export type TransparencyLevel = 'sheer' | 'crystal' | 'frosted' | 'frameless';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  shortName: string;
  arabicName: string;
  description: string;
  icon: string;
  isDark?: boolean;
  palette: {
    primary: string;       // main accent blue/navy
    secondary: string;     // complementary cream/white
    highlight: string;     // glowing starlight sapphire
    bgBase: string;        // main page background
    bgSurface: string;     // surface card background
    bgSurfaceGlass: string;// glassmorphic card bg
    borderSubtle: string;  // border color
    borderActive: string;  // glowing border color
    textPrimary: string;   // main title text
    textSecondary: string; // subtitle text
    textAccent: string;    // badge / highlight text
    gradientAccent: string;// button / header gradient
    ambientOrb1: string;   // glowing ambient orb 1
    ambientOrb2: string;   // glowing ambient orb 2
    selectionBg: string;   // text selection
  };
}

export const THEME_PRESETS: Record<ThemeId, ThemeConfig> = {
  'white-blue-cream': {
    id: 'white-blue-cream',
    name: 'Royal Blue, Pure White & Cream Sanctuary',
    shortName: 'Blue & Cream',
    arabicName: 'الأزرق الملكي والأبيض الكريمي',
    description: 'Warm cream marble canvas paired with deep royal sapphire blue and pure white card surfaces.',
    icon: '🏛️',
    isDark: false,
    palette: {
      primary: '#0a2540',
      secondary: '#eae2d5',
      highlight: '#2563eb',
      bgBase: '#f5efeb',
      bgSurface: '#ffffff',
      bgSurfaceGlass: 'rgba(255, 255, 255, 0.94)',
      borderSubtle: 'rgba(10, 37, 64, 0.12)',
      borderActive: 'rgba(37, 99, 235, 0.65)',
      textPrimary: '#0a2540',
      textSecondary: '#475569',
      textAccent: '#1d4ed8',
      gradientAccent: 'from-[#0a2540] via-[#1e40af] to-[#3b82f6]',
      ambientOrb1: 'rgba(37, 99, 235, 0.12)',
      ambientOrb2: 'rgba(234, 226, 213, 0.45)',
      selectionBg: '#dbeafe',
    },
  },
  'royal-blue-white': {
    id: 'royal-blue-white',
    name: 'Royal Sapphire & White Marble',
    shortName: 'Sapphire & White',
    arabicName: 'الياقوت الأزرق ورخام أبيض',
    description: 'Crisp Mediterranean royal sapphire blue paired with pure white marble and soft cream accents.',
    icon: '💎',
    isDark: true,
    palette: {
      primary: '#3b82f6',
      secondary: '#ffffff',
      highlight: '#60a5fa',
      bgBase: '#060f1e',
      bgSurface: '#0c1b33',
      bgSurfaceGlass: 'rgba(12, 27, 51, 0.65)',
      borderSubtle: 'rgba(96, 165, 250, 0.25)',
      borderActive: 'rgba(255, 255, 255, 0.85)',
      textPrimary: '#ffffff',
      textSecondary: '#cbd5e1',
      textAccent: '#38bdf8',
      gradientAccent: 'from-[#1d4ed8] via-[#3b82f6] to-[#ffffff]',
      ambientOrb1: 'rgba(59, 130, 246, 0.25)',
      ambientOrb2: 'rgba(255, 255, 255, 0.18)',
      selectionBg: '#1e3a8a',
    },
  },
  'cream-sapphire': {
    id: 'cream-sapphire',
    name: 'Warm Cream Velvet & Sapphire',
    shortName: 'Cream Velvet',
    arabicName: 'المخمل الكريمي والياقوت',
    description: 'Rich cream velvet warmth framed by deep navy lines and crystalline starlight blue highlights.',
    icon: '✨',
    isDark: false,
    palette: {
      primary: '#071b30',
      secondary: '#fbf8f3',
      highlight: '#1d4ed8',
      bgBase: '#ede5dc',
      bgSurface: '#ffffff',
      bgSurfaceGlass: 'rgba(255, 255, 255, 0.92)',
      borderSubtle: 'rgba(7, 27, 48, 0.12)',
      borderActive: 'rgba(29, 78, 216, 0.6)',
      textPrimary: '#071b30',
      textSecondary: '#4b5563',
      textAccent: '#2563eb',
      gradientAccent: 'from-[#071b30] via-[#1e40af] to-[#60a5fa]',
      ambientOrb1: 'rgba(30, 64, 175, 0.12)',
      ambientOrb2: 'rgba(237, 229, 220, 0.6)',
      selectionBg: '#dbeafe',
    },
  },
  'midnight-navy-cream': {
    id: 'midnight-navy-cream',
    name: 'Midnight Navy & Cream Starlight',
    shortName: 'Midnight Navy',
    arabicName: 'كحلي الليل والنجوم الكريمية',
    description: 'Deep midnight navy twilight illuminated by warm cream lanterns and sapphire stardust.',
    icon: '🌙',
    isDark: true,
    palette: {
      primary: '#60a5fa',
      secondary: '#f5efeb',
      highlight: '#93c5fd',
      bgBase: '#040913',
      bgSurface: '#081324',
      bgSurfaceGlass: 'rgba(8, 19, 36, 0.65)',
      borderSubtle: 'rgba(96, 165, 250, 0.2)',
      borderActive: 'rgba(245, 239, 235, 0.75)',
      textPrimary: '#ffffff',
      textSecondary: '#cbd5e1',
      textAccent: '#60a5fa',
      gradientAccent: 'from-[#1e3a8a] via-[#2563eb] to-[#93c5fd]',
      ambientOrb1: 'rgba(37, 99, 235, 0.25)',
      ambientOrb2: 'rgba(245, 239, 235, 0.12)',
      selectionBg: '#172554',
    },
  },
  'celestial-sky-white': {
    id: 'celestial-sky-white',
    name: 'Celestial Sky & Pure White Noor',
    shortName: 'Celestial Sky',
    arabicName: 'السماء الزرقاء والنور الأبيض',
    description: 'Calming Mediterranean sky blue and airy white marble courtyard aesthetic.',
    icon: '🕊️',
    isDark: false,
    palette: {
      primary: '#0284c7',
      secondary: '#f0f9ff',
      highlight: '#0284c7',
      bgBase: '#f3f8fc',
      bgSurface: '#ffffff',
      bgSurfaceGlass: 'rgba(255, 255, 255, 0.95)',
      borderSubtle: 'rgba(2, 132, 199, 0.14)',
      borderActive: 'rgba(2, 132, 199, 0.6)',
      textPrimary: '#0c4a6e',
      textSecondary: '#475569',
      textAccent: '#0284c7',
      gradientAccent: 'from-[#0369a1] via-[#0284c7] to-[#38bdf8]',
      ambientOrb1: 'rgba(2, 132, 199, 0.12)',
      ambientOrb2: 'rgba(240, 249, 255, 0.6)',
      selectionBg: '#e0f2fe',
    },
  },
};

