import React from 'react';
import { APP_PAGES, PageId } from '../navigation';
import { Layers } from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';
import { useTheme } from '../context/ThemeContext';

interface ExploreHubsBarProps {
  currentPage: PageId;
  onSelectPage: (pageId: PageId) => void;
}

export const ExploreHubsBar: React.FC<ExploreHubsBarProps> = ({
  currentPage,
  onSelectPage,
}) => {
  const { theme } = useTheme();
  const pagesList = Object.values(APP_PAGES);
  const isLight = !theme.isDark;

  return (
    <div 
      className={`border-b py-2.5 px-4 sticky top-[57px] sm:top-[66px] z-40 backdrop-blur-xl shadow-sm transition-colors duration-500 ${
        isLight ? 'bg-[#F5EFEB]/90 border-[#0A2540]/10' : 'bg-black/40 border-white/10'
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 overflow-x-auto no-scrollbar scroll-smooth">
        
        {/* Hub Title Badge */}
        <div className={`flex items-center gap-2 flex-shrink-0 text-xs font-mono font-bold pr-3 border-r ${
          isLight ? 'text-[#0A2540] border-[#0A2540]/15' : 'text-white border-white/15'
        }`}>
          <Layers className="w-3.5 h-3.5" style={{ color: isLight ? '#2563EB' : theme.palette.primary }} />
          <span className="hidden sm:inline">PAGES & HUBS:</span>
        </div>

        {/* Page Switcher Chips (Horizontal Scrollable) */}
        <div className="flex items-center gap-1.5 flex-nowrap">
          {pagesList.map((page) => {
            const isActive = currentPage === page.id;
            const Icon = page.icon;

            return (
              <button
                key={page.id}
                id={`nav-hub-btn-${page.id}`}
                onClick={() => {
                  sereneAudio.playClickSound();
                  onSelectPage(page.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all whitespace-nowrap cursor-pointer flex-shrink-0 ${
                  isActive
                    ? isLight
                      ? 'bg-[#0A2540] text-white border-2 border-[#0A2540] font-bold shadow-md'
                      : 'text-white border-2 font-bold shadow-lg'
                    : isLight
                    ? 'bg-white text-[#0A2540] hover:bg-[#EAE2D5] border border-[#0A2540]/15 shadow-sm'
                    : 'bg-black/35 text-white/80 hover:text-white hover:bg-black/60 border border-white/10'
                }`}
                style={isActive && !isLight ? {
                  backgroundColor: `${theme.palette.primary}25`,
                  borderColor: theme.palette.primary,
                  boxShadow: `0 2px 12px ${theme.palette.primary}40`,
                } : {}}
              >
                <Icon
                  className="w-3.5 h-3.5"
                  style={{ color: isActive ? (isLight ? '#DFB15B' : theme.palette.primary) : (isLight ? '#2563EB' : page.color) }}
                />
                <span>{page.shortLabel}</span>
                {isActive && (
                  <span 
                    className="w-1.5 h-1.5 rounded-full animate-ping"
                    style={{ backgroundColor: isLight ? '#DFB15B' : theme.palette.primary }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
