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
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-[#07130f]/95 backdrop-blur-xl border-b border-[#1c3a2e] py-2.5'
          : 'bg-transparent border-b border-transparent py-3.5'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Clean Brand Mark */}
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
          <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#f5f8f6] group-hover:text-[#dfb15b] transition-colors whitespace-nowrap shrink-0">
            Muslim Habibi
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Section Links */}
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
                    : 'text-[#cbdcd3] border-transparent hover:text-[#ffffff]'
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
            className="min-h-[40px] px-4 py-2 rounded-full text-xs font-semibold text-[#08120e] bg-[#dfb15b] hover:bg-[#fce09b] transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <span>Open App</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            id="mobile-nav-toggle-btn"
            type="button"
            onClick={onOpenSidebar}
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#f5f8f6] hover:text-[#dfb15b] hover:bg-[#0e2219]/80 transition-colors cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
