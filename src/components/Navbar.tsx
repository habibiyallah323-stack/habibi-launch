import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Sparkles, ExternalLink, Menu, X, Compass, Moon, Heart, ShoppingBag, Users, Gift, Eye, Mail } from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';
import { VipPass } from '../types';

interface NavbarProps {
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  onOpenSidebar: () => void;
  onOpenSplash?: () => void;
  onOpenInquiryModal?: (category?: string, tab?: 'send' | 'inbox') => void;
  vipPass: VipPass | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenVipModal,
  onOpenLiveAppModal,
  onOpenSidebar,
  onOpenSplash,
  onOpenInquiryModal,
  vipPass,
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

  const navLinks = [
    { label: 'Video Tour', href: '#cinematic-video', icon: Sparkles },
    { label: 'Wishlist', href: '#launch-wishlist', icon: Sparkles },
    { label: 'Charity', href: '#firdaws-charity', icon: Heart },
    { label: 'Calendar', href: '#aloha-calendar-theme', icon: Moon },
    { label: 'Prayer Times', href: '#prayer-times', icon: Moon },
    { label: 'Qibla Guide', href: '#qibla-guide', icon: Compass },
    { label: 'Quran & Duas', href: '#quran-duas', icon: Heart },
    { label: 'Noor Talk', href: '#noor-talk', icon: Sparkles },
    { label: 'Halal Souq', href: '#halal-souq', icon: ShoppingBag },
    { label: 'Ummah', href: '#community-forums', icon: Users },
  ];

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#0b1411]/95 backdrop-blur-md border-b border-[#234235] shadow-lg shadow-black/40 py-2 sm:py-3'
          : 'bg-[#08120e]/80 backdrop-blur-sm border-b border-[#1c382b]/50 py-2.5 sm:py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 flex items-center justify-between gap-1.5 sm:gap-4">
        
        {/* Brand Logo - Fully compact on mobile to never push right menu */}
        <a href="#" className="flex items-center gap-2 sm:gap-3 group focus:outline-none flex-shrink-0" id="brand-logo-link">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#d4af37] via-[#2d6a4f] to-[#122e23] p-[1.5px] shadow-md shadow-[#d4af37]/20 group-hover:shadow-[#d4af37]/40 transition-all flex-shrink-0">
            <div className="w-full h-full bg-[#0b1411] rounded-[10px] flex items-center justify-center">
              <span className="text-base sm:text-xl">🌙</span>
            </div>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className="font-display font-extrabold text-sm sm:text-base lg:text-lg tracking-wide text-[#f5f7f5] group-hover:text-[#d4af37] transition-colors whitespace-nowrap">
                MUSLIM DEEN
              </span>
              <span className="px-1.5 py-0.5 text-[9px] sm:text-[10px] uppercase font-bold tracking-wider rounded bg-[#2d5a47]/70 text-[#85e3b3] border border-[#3b785d]/50">
                Habibi
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-[#8fa89b] font-medium tracking-tight truncate">
              Faith • Serenity • Ummah
            </p>
          </div>
        </a>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#12241d]/80 px-3 py-1.5 rounded-full border border-[#264a3b]/60 backdrop-blur-sm">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="px-3 py-1.5 rounded-full text-xs font-medium text-[#c4d6cb] hover:text-[#d4af37] hover:bg-[#1a382c]/80 transition-all flex items-center gap-1.5 whitespace-nowrap"
            >
              <link.icon className="w-3.5 h-3.5 text-[#85e3b3]" />
              {link.label}
            </a>
          ))}
        </nav>

        {/* Action Controls - Guaranteed space for Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
          
          {/* Inquiries / Contact Button */}
          {onOpenInquiryModal && (
            <button
              id="open-inquiries-nav-btn"
              onClick={() => onOpenInquiryModal('General Inquiry')}
              title="Send Inquiry to habibiyallah323@gmail.com"
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold text-[#85e3b3] bg-[#12281e] hover:bg-[#1a382c] border border-[#27533f] transition-all cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5 text-[#dfb15b]" />
              <span>Inquiries</span>
            </button>
          )}

          {/* Replay Aloha Splash Screen button */}
          {onOpenSplash && (
            <button
              id="reopen-splash-btn"
              onClick={onOpenSplash}
              title="View ALOHA Splash Screen"
              className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium text-[#dfb15b] bg-[#142e23] hover:bg-[#1c3f30] border border-[#2d5f48] transition-all cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Splash</span>
            </button>
          )}

          {/* Ambient Soundscape Toggle (Desktop/Tablet) */}
          <button
            id="ambient-sound-toggle-btn"
            onClick={toggleSoundscape}
            title={isAudioPlaying ? 'Mute Serene Atmosphere' : 'Play Serene Spiritual Atmosphere'}
            className={`hidden sm:flex p-2 sm:p-2.5 rounded-xl border text-xs items-center gap-1.5 transition-all ${
              isAudioPlaying
                ? 'bg-[#1b4332] text-[#85e3b3] border-[#34d399]/40 shadow-sm shadow-[#34d399]/20 animate-pulse'
                : 'bg-[#11221b]/80 text-[#8fa89b] border-[#224436] hover:text-[#e8eee9] hover:bg-[#193328]'
            }`}
          >
            {isAudioPlaying ? (
              <>
                <Volume2 className="w-4 h-4 text-[#34d399]" />
                <span className="hidden xl:inline text-[11px] font-medium">Serene On</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4" />
                <span className="hidden xl:inline text-[11px] font-medium">Sound</span>
              </>
            )}
          </button>

          {/* Launch Live App Preview Modal (Desktop/Tablet) */}
          <button
            id="preview-live-app-btn"
            onClick={onOpenLiveAppModal}
            className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-[#cde6d8] bg-[#173024] hover:bg-[#1f4030] border border-[#2b5643] transition-all"
          >
            <span>Live App</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#85e3b3]" />
          </button>

          {/* VIP Pass CTA - Compact & Non-wrapping */}
          <button
            id="claim-vip-pass-nav-btn"
            onClick={onOpenVipModal}
            className="relative group overflow-hidden px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold text-[#0b1411] bg-gradient-to-r from-[#edd382] via-[#d4af37] to-[#c29828] hover:from-[#fce09b] shadow-md shadow-[#d4af37]/30 transition-all flex items-center gap-1 sm:gap-1.5 whitespace-nowrap flex-shrink-0"
          >
            <Gift className="w-3.5 h-3.5 flex-shrink-0" />
            {vipPass ? (
              <span className="font-mono tracking-normal font-extrabold text-[11px] sm:text-xs">
                {vipPass.code}
              </span>
            ) : (
              <span>VIP Pass</span>
            )}
          </button>

          {/* Main Mobile Menu Drawer Trigger - STRICTLY VISIBLE & HIGH CONTRAST */}
          <button
            id="mobile-nav-toggle-btn"
            onClick={onOpenSidebar}
            className="lg:hidden flex-shrink-0 p-2 sm:p-2.5 rounded-xl bg-[#153427] border-2 border-[#34d399]/60 text-[#f5f8f6] hover:text-[#dfb15b] hover:bg-[#1f4b39] active:scale-95 transition-all shadow-md shadow-black/50"
            aria-label="Open main menu"
            title="Open Main Menu"
          >
            <Menu className="w-5 h-5 text-[#f5f8f6]" />
          </button>
        </div>
      </div>
    </header>
  );
};
