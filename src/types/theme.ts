export type ThemeId =
  | 'emerald-sanctuary'
  | 'midnight-jade-gold'
  | 'makkah-obsidian-gold'
  | 'andalus-olive-gold';

export type TransparencyLevel = 'sheer' | 'crystal' | 'frosted' | 'frameless';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  shortName: string;
  arabicName: string;
  description: string;
  icon: string;
  isDark: boolean;
  palette: {
    primary: string;
    secondary: string;
    highlight: string;
    bgBase: string;
    bgSurface: string;
    bgSurfaceGlass: string;
    borderSubtle: string;
    borderActive: string;
    textPrimary: string;
    textSecondary: string;
    textAccent: string;
    gradientAccent: string;
    ambientOrb1: string;
    ambientOrb2: string;
    selectionBg: string;
  };
}

export const THEME_PRESETS: Record<ThemeId, ThemeConfig> = {
  'emerald-sanctuary': {
    id: 'emerald-sanctuary',
    name: 'Emerald Sanctuary & Warm Gold',
    shortName: 'Emerald & Gold',
    arabicName: 'الزمرد الهادئ والذهب الدافئ',
    description: 'The original deep emerald night canvas paired with luminous jade accents and warm calligraphic gold.',
    icon: '🕌',
    isDark: true,
    palette: {
      primary: '#34d399',
      secondary: '#dfb15b',
      highlight: '#85e3b3',
      bgBase: '#091310',
      bgSurface: '#0e1e17',
      bgSurfaceGlass: 'rgba(14, 30, 23, 0.85)',
      borderSubtle: '#1a352a',
      borderActive: 'rgba(52, 211, 153, 0.55)',
      textPrimary: '#f5f8f6',
      textSecondary: '#9cb5a8',
      textAccent: '#dfb15b',
      gradientAccent: 'from-[#2e7d5e] via-[#1b4332] to-[#dfb15b]',
      ambientOrb1: 'rgba(22, 56, 43, 0.35)',
      ambientOrb2: 'rgba(212, 175, 55, 0.14)',
      selectionBg: '#2d5a47',
    },
  },
  'midnight-jade-gold': {
    id: 'midnight-jade-gold',
    name: 'Midnight Jade & Amber Light',
    shortName: 'Midnight Jade',
    arabicName: 'اليشم الليلي ونور العنبر',
    description: 'Deep forest obsidian backdrop with tranquil mint highlights and antique gold trims.',
    icon: '🌙',
    isDark: true,
    palette: {
      primary: '#10b981',
      secondary: '#d4af37',
      highlight: '#6ee7b7',
      bgBase: '#07110e',
      bgSurface: '#0c1c16',
      bgSurfaceGlass: 'rgba(12, 28, 22, 0.85)',
      borderSubtle: '#18382b',
      borderActive: 'rgba(212, 175, 55, 0.5)',
      textPrimary: '#e8eee9',
      textSecondary: '#8fa89b',
      textAccent: '#85e3b3',
      gradientAccent: 'from-[#10b981] via-[#047857] to-[#d4af37]',
      ambientOrb1: 'rgba(16, 185, 129, 0.2)',
      ambientOrb2: 'rgba(223, 177, 91, 0.14)',
      selectionBg: '#1b4332',
    },
  },
  'makkah-obsidian-gold': {
    id: 'makkah-obsidian-gold',
    name: 'Kiswah Obsidian & Pure Gold',
    shortName: 'Obsidian & Gold',
    arabicName: 'أسود الكسوة والذهب الخالص',
    description: 'Reverent obsidian slate inspired by the sacred Kiswah, illuminated by pure gold calligraphy.',
    icon: '🕋',
    isDark: true,
    palette: {
      primary: '#dfb15b',
      secondary: '#34d399',
      highlight: '#fce09b',
      bgBase: '#090d0b',
      bgSurface: '#101814',
      bgSurfaceGlass: 'rgba(16, 24, 20, 0.88)',
      borderSubtle: '#22332a',
      borderActive: 'rgba(223, 177, 91, 0.6)',
      textPrimary: '#f5f8f6',
      textSecondary: '#9cb5a8',
      textAccent: '#dfb15b',
      gradientAccent: 'from-[#dfb15b] via-[#b45309] to-[#34d399]',
      ambientOrb1: 'rgba(223, 177, 91, 0.16)',
      ambientOrb2: 'rgba(52, 211, 153, 0.12)',
      selectionBg: '#2d5a47',
    },
  },
  'andalus-olive-gold': {
    id: 'andalus-olive-gold',
    name: 'Al-Andalus Cedar & Emerald',
    shortName: 'Andalus Emerald',
    arabicName: 'خضرة الأندلس والذهب',
    description: 'Warm courtyard emerald tones balanced with soft sage prose and golden accents.',
    icon: '🌿',
    isDark: true,
    palette: {
      primary: '#85e3b3',
      secondary: '#dfb15b',
      highlight: '#34d399',
      bgBase: '#0b1512',
      bgSurface: '#11221b',
      bgSurfaceGlass: 'rgba(17, 34, 27, 0.85)',
      borderSubtle: '#1f4234',
      borderActive: 'rgba(133, 227, 179, 0.5)',
      textPrimary: '#f5f8f6',
      textSecondary: '#9cb5a8',
      textAccent: '#85e3b3',
      gradientAccent: 'from-[#1e4836] via-[#2d5a47] to-[#dfb15b]',
      ambientOrb1: 'rgba(45, 90, 71, 0.25)',
      ambientOrb2: 'rgba(223, 177, 91, 0.12)',
      selectionBg: '#214736',
    },
  },
};
