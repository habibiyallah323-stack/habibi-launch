import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Menu, ExternalLink } from 'lucide-react';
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
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleSoundscape = () => {
    const playing = sereneAudio.toggleAmbientSoundscape();
    setIsAudioPlaying(playing);
  };

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 border-b border-[#1a352a] ${
        scrolled
          ? 'bg-[#08120e]/95 backdrop-blur-xl shadow-lg shadow-black/40 py-2 sm:py-2.5'
          : 'bg-[#091310]/85 backdrop-blur-md py-2 sm:py-3'
      }`}
    >
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-8">
        {/* Zone 1: Clean Single-Line Brand Mark */}
        <button
          type="button"
          onClick={() => {
            sereneAudio.playClickSound();
            onSelectSection('overview');
          }}
          className="min-h-[44px] flex items-center gap-2 sm:gap-2.5 group focus:outline-none shrink-0 cursor-pointer"
          id="brand-logo-link"
        >
          <div className="w-8 h-8 rounded-lg overflow-hidden border border-[#dfb15b]/50 flex-shrink-0">
            <img
              src={MUSLIM_HABIBI_APP_ICON}
              alt="Muslim Habibi"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="font-display font-bold text-sm sm:text-lg tracking-tight text-[#f5f8f6] group-hover:text-[#dfb15b] transition-colors whitespace-nowrap shrink-0">
            Muslim Habibi
          </span>
        </button>

        {/* Zone 2: 5 Clean Single-Line Section Links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main Navigation">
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
                className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 border-b-2 ${
                  isActive
                    ? 'text-[#dfb15b] border-[#dfb15b]'
                    : 'text-[#9cb5a8] border-transparent hover:text-[#f5f8f6] hover:border-[#2d5a47]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Soundscape Toggle, Primary App Launch CTA & Mobile Drawer */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <button
            id="ambient-sound-toggle-btn"
            type="button"
            onClick={toggleSoundscape}
            title={isAudioPlaying ? 'Mute Serene Soundscape' : 'Play Serene Soundscape'}
            aria-label={isAudioPlaying ? 'Mute Serene Soundscape' : 'Play Serene Soundscape'}
            className={`hidden sm:flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-colors cursor-pointer ${
              isAudioPlaying
                ? 'bg-[#1b4332] text-[#85e3b3] border-[#34d399]/40'
                : 'bg-[#0e1e17] text-[#9cb5a8] border-[#1f4234] hover:text-[#f5f8f6]'
            }`}
          >
            {isAudioPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <a
            id="launch-live-app-nav-btn"
            href={LIVE_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => sereneAudio.playClickSound()}
            className="min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold text-[#08120e] bg-gradient-to-r from-[#dfb15b] to-[#d4af37] hover:from-[#fce09b] hover:to-[#dfb15b] transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm"
          >
            <span>Open App</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            id="mobile-nav-toggle-btn"
            type="button"
            onClick={onOpenSidebar}
            className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#0e1e17] border border-[#1f4234] text-[#f5f8f6] hover:text-[#dfb15b] transition-colors cursor-pointer"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
