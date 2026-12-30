import React, { useState, useEffect } from 'react';
import { Menu, ExternalLink } from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';
import {
  PROMO_SECTIONS,
  SectionId,
  MUSLIM_HABIBI_APP_ICON,
  LIVE_APP_URL,
} from '../navigation';

interface NavbarProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  onOpenSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onSelectSection,
  onOpenSidebar,
}) => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#03100b]/95 border-b border-[#dfb15b]/20 py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.45)]'
          : 'bg-gradient-to-b from-[#03100b]/78 to-transparent border-b border-transparent py-4'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            sereneAudio.playClickSound();
            onSelectSection('overview');
          }}
          className="min-h-[44px] flex items-center gap-2.5 group focus:outline-none shrink-0 cursor-pointer"
          id="brand-logo-link"
        >
          <img
            src={MUSLIM_HABIBI_APP_ICON}
            alt="Muslim Habibi"
            className="w-8 h-8 object-contain shrink-0 drop-shadow-sm"
            decoding="async"
            referrerPolicy="no-referrer"
          />
          <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#f8f4ea] group-hover:text-[#fce09b] transition-colors whitespace-nowrap shrink-0">
            Muslim Habibi
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Navigation */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Main Navigation">
          {PROMO_SECTIONS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  sereneAudio.playClickSound();
                  onSelectSection(item.id);
                }}
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b ${
                  isActive
                    ? 'text-[#fce09b] border-[#dfb15b]'
                    : 'text-[#dfd9cc] border-transparent hover:text-[#f8f4ea] hover:border-[#dfb15b]/45'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action & Mobile Drawer */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            id="launch-live-app-nav-btn"
            href={LIVE_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => sereneAudio.playClickSound()}
            className="min-h-[40px] px-4.5 py-2 rounded-full text-xs font-semibold text-[#04140e] bg-gradient-to-r from-[#fce09b] via-[#dfb15b] to-[#d4a64b] hover:brightness-110 transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-[0_6px_22px_rgba(223,177,91,0.28)]"
          >
            <span>Open App</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            id="mobile-nav-toggle-btn"
            type="button"
            onClick={onOpenSidebar}
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#f8f4ea] hover:text-[#fce09b] hover:bg-[#0a261c]/85 transition-colors cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
