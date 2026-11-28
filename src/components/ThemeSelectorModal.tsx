import React from 'react';
import { X, Palette, CheckCircle, Star } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { THEME_PRESETS } from '../types/theme';
import { sereneAudio } from '../utils/audioPlayer';

export const ThemeSelectorModal: React.FC = () => {
  const {
    themeId,
    setThemeId,
    isCelestialSparklesEnabled,
    setIsCelestialSparklesEnabled,
    isThemeModalOpen,
    setIsThemeModalOpen,
  } = useTheme();

  if (!isThemeModalOpen) return null;

  const themesList = Object.values(THEME_PRESETS);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-2xl rounded-3xl bg-[#0b1512] border border-[#234b39] overflow-hidden shadow-2xl flex flex-col max-h-[90vh] text-[#f5f8f6]">
        {/* Header */}
        <div className="p-5 bg-[#0e1e17] border-b border-[#1a352a] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#163327] border border-[#2d5a47] flex items-center justify-center">
              <Palette className="w-5 h-5 text-[#dfb15b]" />
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-[#f5f8f6]">Sanctuary Theme</h3>
              <p className="text-xs text-[#9cb5a8]">Emerald &amp; Gold variations</p>
            </div>
          </div>

          <button
            onClick={() => setIsThemeModalOpen(false)}
            className="p-2 rounded-xl bg-[#091310] text-[#9cb5a8] hover:text-[#f5f8f6] border border-[#1f4234] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {themesList.map((t) => {
              const isSelected = themeId === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    sereneAudio.playClickSound();
                    setThemeId(t.id);
                  }}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer bg-[#0e1e17] ${
                    isSelected
                      ? 'border-[#34d399] ring-1 ring-[#34d399]/40'
                      : 'border-[#1f4234] hover:border-[#dfb15b]/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{t.icon}</span>
                      <div>
                        <div className="font-display font-bold text-sm text-[#f5f8f6]">{t.name}</div>
                        <div className="text-[11px] text-[#dfb15b] font-arabic">{t.arabicName}</div>
                      </div>
                    </div>
                    {isSelected && <CheckCircle className="w-4 h-4 text-[#34d399]" />}
                  </div>
                  <p className="text-xs text-[#9cb5a8] leading-relaxed">{t.description}</p>
                </button>
              );
            })}
          </div>

          <div className="p-4 rounded-2xl bg-[#0e1e17] border border-[#1f4234] flex items-center justify-between gap-4">
            <div className="space-y-0.5 text-left">
              <div className="font-semibold text-sm text-[#f5f8f6] flex items-center gap-1.5">
                <Star className="w-4 h-4 text-[#dfb15b]" />
                <span>Subtle Starlight Pattern</span>
              </div>
              <p className="text-xs text-[#9cb5a8]">Soft ambient shimmer in the sanctuary background</p>
            </div>
            <button
              onClick={() => {
                sereneAudio.playClickSound();
                setIsCelestialSparklesEnabled(!isCelestialSparklesEnabled);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                isCelestialSparklesEnabled
                  ? 'bg-[#1b4332] text-[#85e3b3] border border-[#34d399]/40'
                  : 'bg-[#091310] text-[#8fa89b] border border-[#1f4234]'
              }`}
            >
              {isCelestialSparklesEnabled ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#0e1e17] border-t border-[#1a352a] flex justify-end">
          <button
            onClick={() => setIsThemeModalOpen(false)}
            className="px-5 py-2 rounded-xl font-semibold text-xs text-[#08120e] bg-[#dfb15b] hover:bg-[#fce09b] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
