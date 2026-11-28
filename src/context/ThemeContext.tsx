import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeId, TransparencyLevel, THEME_PRESETS, ThemeConfig } from '../types/theme';

interface ThemeContextType {
  themeId: ThemeId;
  theme: ThemeConfig;
  setThemeId: (id: ThemeId) => void;
  transparency: TransparencyLevel;
  setTransparency: (level: TransparencyLevel) => void;
  isCelestialSparklesEnabled: boolean;
  setIsCelestialSparklesEnabled: (enabled: boolean) => void;
  isThemeModalOpen: boolean;
  setIsThemeModalOpen: (open: boolean) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Default to the original Deep Emerald & Warm Gold sanctuary palette
  const [themeId, setThemeIdState] = useState<ThemeId>(() => {
    const saved = localStorage.getItem('muslimdeen_theme_id');
    if (saved && saved in THEME_PRESETS) {
      return saved as ThemeId;
    }
    localStorage.setItem('muslimdeen_theme_id', 'emerald-sanctuary');
    return 'emerald-sanctuary';
  });

  const [transparency, setTransparencyState] = useState<TransparencyLevel>(() => {
    const saved = localStorage.getItem('muslimdeen_hero_transparency');
    if (saved && ['sheer', 'crystal', 'frosted', 'frameless'].includes(saved)) {
      return saved as TransparencyLevel;
    }
    return 'crystal';
  });

  const [isCelestialSparklesEnabled, setIsCelestialSparklesEnabledState] = useState<boolean>(() => {
    const saved = localStorage.getItem('muslimdeen_sparkles');
    return saved !== 'false';
  });

  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false);

  const setThemeId = (id: ThemeId) => {
    setThemeIdState(id);
    localStorage.setItem('muslimdeen_theme_id', id);
  };

  const setTransparency = (level: TransparencyLevel) => {
    setTransparencyState(level);
    localStorage.setItem('muslimdeen_hero_transparency', level);
  };

  const setIsCelestialSparklesEnabled = (enabled: boolean) => {
    setIsCelestialSparklesEnabledState(enabled);
    localStorage.setItem('muslimdeen_sparkles', String(enabled));
  };

  const currentTheme = THEME_PRESETS[themeId] || THEME_PRESETS['emerald-sanctuary'];

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--theme-bg-base', currentTheme.palette.bgBase);
    root.style.setProperty('--theme-bg-surface', currentTheme.palette.bgSurface);
    root.style.setProperty('--theme-primary', currentTheme.palette.primary);
    root.style.setProperty('--theme-secondary', currentTheme.palette.secondary);
    root.style.setProperty('--theme-highlight', currentTheme.palette.highlight);
    root.style.setProperty('--theme-border-subtle', currentTheme.palette.borderSubtle);
    root.style.setProperty('--theme-border-active', currentTheme.palette.borderActive);
    root.style.setProperty('--theme-text-primary', currentTheme.palette.textPrimary);
    root.style.setProperty('--theme-text-secondary', currentTheme.palette.textSecondary);
  }, [currentTheme]);

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        theme: currentTheme,
        setThemeId,
        transparency,
        setTransparency,
        isCelestialSparklesEnabled,
        setIsCelestialSparklesEnabled,
        isThemeModalOpen,
        setIsThemeModalOpen,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
