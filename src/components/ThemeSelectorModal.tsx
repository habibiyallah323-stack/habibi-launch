import React from 'react';
import { 
  X, 
  Sparkles, 
  Palette, 
  CheckCircle, 
  SlidersHorizontal,
  Star
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { THEME_PRESETS, TransparencyLevel } from '../types/theme';
import { sereneAudio } from '../utils/audioPlayer';

export const ThemeSelectorModal: React.FC = () => {
  const {
    themeId,
    setThemeId,
    transparency,
    setTransparency,
    isCelestialSparklesEnabled,
    setIsCelestialSparklesEnabled,
    isThemeModalOpen,
    setIsThemeModalOpen,
  } = useTheme();

  if (!isThemeModalOpen) return null;

  const themesList = Object.values(THEME_PRESETS);

  const transparencyPresets: Array<{
    id: TransparencyLevel;
    label: string;
    description: string;
    opacity: string;
  }> = [
    {
      id: 'sheer',
      label: 'Ultra Sheer (15%)',
      description: 'Maximum visibility of background Islamic landmarks with crystal-light backplate',
      opacity: '15%',
    },
    {
      id: 'crystal',
      label: 'Crystal Glass (30%)',
      description: 'Airy glassmorphism with subtle frosted blur and royal blue edge highlights',
      opacity: '30%',
    },
    {
      id: 'frosted',
      label: 'Frosted Glass (45%)',
      description: 'Soft balance between text contrast and landmark architectural visibility',
      opacity: '45%',
    },
    {
      id: 'frameless',
      label: 'Frameless Pure (0%)',
      description: 'Zero background container plate; text floats directly over sacred architecture',
      opacity: '0%',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xl animate-fadeIn">
      <div className="relative w-full max-w-3xl rounded-3xl bg-[#F5EFEB] border-2 border-[#0A2540] overflow-hidden shadow-2xl flex flex-col max-h-[90vh] text-[#0A2540]">
        
        {/* Header */}
        <div className="p-5 sm:p-6 bg-[#0A2540] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#1E40AF] border border-[#93C5FD]/40 flex items-center justify-center text-xl shadow-lg">
              <Palette className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-extrabold text-lg sm:text-xl text-white">
                  Theme & Transparency Studio
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white text-[#0A2540]">
                  BLUE • WHITE • CREAM
                </span>
              </div>
              <p className="text-xs text-[#93C5FD] font-mono">
                Customize your spiritual aesthetic & hero banner transparency
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsThemeModalOpen(false)}
            className="p-2 rounded-xl bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-8 flex-grow">
          
          {/* Section 1: Hero Section Transparency Controller */}
          <div className="space-y-4 rounded-2xl bg-white border border-[#0A2540]/15 p-4 sm:p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5 text-left">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#2563EB]">
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>HERO BANNER TRANSPARENCY & CLARITY</span>
                </div>
                <h4 className="font-display font-bold text-sm sm:text-base text-[#0A2540]">
                  How transparent should the hero text section be?
                </h4>
              </div>
              <span className="text-xs font-mono px-3 py-1 rounded-full bg-[#0A2540] text-white">
                Active: {transparency.toUpperCase()}
              </span>
            </div>

            {/* 4 Transparency Presets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {transparencyPresets.map((tp) => {
                const isSelected = transparency === tp.id;

                return (
                  <button
                    key={tp.id}
                    onClick={() => {
                      sereneAudio.playClickSound();
                      setTransparency(tp.id);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-start justify-between gap-3 ${
                      isSelected
                        ? 'bg-[#0A2540] text-white border-[#0A2540] shadow-md'
                        : 'bg-[#F5EFEB] border-[#0A2540]/15 hover:border-[#2563EB] hover:bg-white text-[#0A2540]'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className={`font-display font-bold text-xs sm:text-sm ${isSelected ? 'text-white' : 'text-[#0A2540]'}`}>
                          {tp.label}
                        </span>
                      </div>
                      <p className={`text-[11px] leading-tight line-clamp-2 ${isSelected ? 'text-[#93C5FD]' : 'text-[#475569]'}`}>
                        {tp.description}
                      </p>
                    </div>

                    <div className="flex-shrink-0 flex items-center justify-center">
                      {isSelected ? (
                        <CheckCircle className="w-4 h-4 text-[#93C5FD]" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-[#0A2540]/30" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Choose from Blue, White & Cream Themes */}
          <div className="space-y-4">
            <div className="flex items-center justify-between text-left">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#2563EB]">
                  <Sparkles className="w-4 h-4 text-[#2563EB]" />
                  <span>EXCLUSIVE BLUE, WHITE & CREAM PALETTES</span>
                </div>
                <h4 className="font-display font-bold text-base text-[#0A2540]">
                  Select Visual Theme
                </h4>
              </div>
            </div>

            {/* Themes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {themesList.map((t) => {
                const isSelected = themeId === t.id;

                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      sereneAudio.playClickSound();
                      setThemeId(t.id);
                    }}
                    className={`group p-4 rounded-2xl border text-left transition-all duration-300 relative overflow-hidden flex flex-col justify-between cursor-pointer bg-white ${
                      isSelected
                        ? 'border-2 border-[#2563EB] shadow-lg ring-2 ring-[#2563EB]/20'
                        : 'border-[#0A2540]/15 hover:border-[#2563EB]/60 hover:shadow-md'
                    }`}
                  >
                    {/* Glowing Accent Top Bar */}
                    <div
                      className="absolute top-0 left-0 right-0 h-1.5 transition-opacity"
                      style={{
                        background: `linear-gradient(to right, ${t.palette.primary}, ${t.palette.secondary}, ${t.palette.highlight})`,
                      }}
                    />

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{t.icon}</span>
                          <div>
                            <div className="font-display font-bold text-sm sm:text-base text-[#0A2540]">
                              {t.name}
                            </div>
                            <div className="text-[10px] font-mono text-[#2563EB] font-bold">
                              {t.arabicName}
                            </div>
                          </div>
                        </div>

                        {isSelected && (
                          <span className="px-2 py-0.5 rounded-full bg-[#0A2540] text-white text-[10px] font-bold">
                            ACTIVE
                          </span>
                        )}
                      </div>

                      <p className="text-xs leading-relaxed text-[#475569]">
                        {t.description}
                      </p>
                    </div>

                    {/* Palette Color Swatches Preview */}
                    <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#0A2540]/10">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono mr-1 text-[#64748B]">Colors:</span>
                        <div
                          className="w-4 h-4 rounded-full border border-black/10 shadow-sm"
                          style={{ backgroundColor: t.palette.primary }}
                          title="Primary"
                        />
                        <div
                          className="w-4 h-4 rounded-full border border-black/10 shadow-sm"
                          style={{ backgroundColor: t.palette.secondary }}
                          title="Secondary"
                        />
                        <div
                          className="w-4 h-4 rounded-full border border-black/10 shadow-sm"
                          style={{ backgroundColor: t.palette.highlight }}
                          title="Highlight"
                        />
                        <div
                          className="w-4 h-4 rounded-full border border-black/10 shadow-sm"
                          style={{ backgroundColor: t.palette.bgBase }}
                          title="Base"
                        />
                      </div>

                      <span className="text-[11px] font-mono font-bold text-[#2563EB]">
                        {isSelected ? 'Selected ✓' : 'Apply →'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Ambient Atmosphere FX */}
          <div className="p-4 rounded-2xl bg-white border border-[#0A2540]/15 flex items-center justify-between shadow-sm">
            <div className="space-y-0.5 text-left">
              <div className="font-display font-bold text-sm text-[#0A2540] flex items-center gap-1.5">
                <Star className="w-4 h-4 text-[#2563EB]" />
                <span>Celestial Shimmer & Starry Mesh</span>
              </div>
              <p className="text-xs text-[#475569]">
                Subtle floating Islamic starlight particles and sacred geometry background grid
              </p>
            </div>

            <button
              onClick={() => {
                sereneAudio.playClickSound();
                setIsCelestialSparklesEnabled(!isCelestialSparklesEnabled);
              }}
              className={`px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                isCelestialSparklesEnabled
                  ? 'bg-[#0A2540] text-white shadow-sm'
                  : 'bg-[#F5EFEB] text-[#475569] border border-[#0A2540]/15'
              }`}
            >
              {isCelestialSparklesEnabled ? 'ENABLED' : 'DISABLED'}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 sm:p-5 bg-white border-t border-[#0A2540]/15 flex items-center justify-between">
          <div className="text-xs font-mono text-[#475569] flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Changes applied instantly & saved locally</span>
          </div>

          <button
            onClick={() => {
              sereneAudio.playClickSound();
              setIsThemeModalOpen(false);
            }}
            className="px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-[#0A2540] hover:bg-[#1E40AF] shadow-md cursor-pointer transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
