import React, { useState, useEffect } from 'react';
import { 
  Volume2, 
  VolumeX, 
  Sparkles, 
  ExternalLink, 
  Menu, 
  Compass, 
  Moon, 
  Heart, 
  ShoppingBag, 
  Users, 
  Gift, 
  Eye, 
  Mail, 
  Home, 
  Video, 
  Clock, 
  BookOpen, 
  Palette,
  Phone
} from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';
import { VipPass } from '../types';
import { APP_PAGES, PageId, MUSLIM_HABIBI_APP_ICON } from '../navigation';
import { useTheme } from '../context/ThemeContext';
import { OFFICIAL_PHONE_NUMBER, OFFICIAL_PHONE_DIAL } from './InquiryModal';

interface NavbarProps {
  currentPage: PageId;
  onSelectPage: (page: PageId) => void;
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  onOpenSidebar: () => void;
  onOpenSplash?: () => void;
  onOpenInquiryModal?: (category?: string, tab?: 'send' | 'inbox') => void;
  vipPass: VipPass | null;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onSelectPage,
  onOpenVipModal,
  onOpenLiveAppModal,
  onOpenSidebar,
  onOpenSplash,
  onOpenInquiryModal,
  vipPass,
}) => {
  const { theme, setIsThemeModalOpen } = useTheme();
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

  const navItems: Array<{ id: PageId; label: string; icon: any }> = [
    { id: 'home', label: 'Overview', icon: Home },
    { id: 'calendar', label: 'Calendar', icon: Moon },
    { id: 'video', label: 'Video Tour', icon: Video },
    { id: 'prayer', label: 'Prayers', icon: Clock },
    { id: 'qibla', label: 'Qibla', icon: Compass },
    { id: 'quran', label: 'Quran & Hadith', icon: BookOpen },
    { id: 'souq', label: 'Halal Souq', icon: ShoppingBag },
    { id: 'community', label: 'Ummah', icon: Users },
    { id: 'wishlist', label: 'Wishlist', icon: Sparkles },
    { id: 'charity', label: 'Charity', icon: Heart },
  ];

  const isLight = !theme.isDark;

  return (
    <header
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${
        isLight
          ? scrolled
            ? 'bg-[#F5EFEB]/95 backdrop-blur-xl shadow-md py-2 sm:py-2.5 text-[#0A2540]'
            : 'bg-[#F5EFEB]/85 backdrop-blur-md py-2.5 sm:py-3.5 text-[#0A2540]'
          : scrolled
          ? 'bg-black/85 backdrop-blur-xl shadow-xl shadow-black/50 py-2 sm:py-2.5 text-white'
          : 'bg-black/60 backdrop-blur-md py-2.5 sm:py-3.5 text-white'
      }`}
      style={{
        borderColor: theme.palette.borderSubtle,
      }}
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 flex items-center justify-between gap-1.5 sm:gap-4">
        
        {/* Brand Logo - Switches to Home */}
        <button
          onClick={() => {
            sereneAudio.playClickSound();
            onSelectPage('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-2 sm:gap-3 group focus:outline-none flex-shrink-0 text-left cursor-pointer"
          id="brand-logo-link"
        >
          <div 
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden shadow-lg border border-[#dfb15b]/40 transition-all group-hover:scale-105 flex-shrink-0"
          >
            <img 
              src={MUSLIM_HABIBI_APP_ICON} 
              alt="Muslim Habibi Logo" 
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1 sm:gap-1.5">
              <span className={`font-display font-black text-sm sm:text-base lg:text-lg tracking-wide transition-colors whitespace-nowrap ${isLight ? 'text-[#0A2540] group-hover:text-[#2563EB]' : 'text-white group-hover:text-[#dfb15b]'}`}>
                MUSLIM DEEN
              </span>
              <span 
                className="px-1.5 py-0.5 text-[9px] sm:text-[10px] uppercase font-bold tracking-wider rounded border"
                style={{
                  backgroundColor: `${theme.palette.secondary}25`,
                  borderColor: `${theme.palette.secondary}60`,
                  color: isLight ? '#0A2540' : theme.palette.secondary,
                }}
              >
                Habibi
              </span>
            </div>
            <p className={`hidden sm:block text-[11px] font-medium tracking-tight truncate ${isLight ? 'text-[#64748B]' : 'text-[#a8c4b7]'}`}>
              Sanctuary • Technology • Ummah
            </p>
          </div>
        </button>

        {/* Desktop Nav Links (Active Page Indicator) */}
        <nav className={`hidden lg:flex items-center gap-1 px-2 py-1.5 rounded-full border backdrop-blur-md shadow-inner ${isLight ? 'bg-white/90 border-[#0A2540]/10' : 'bg-black/40 border-white/10'}`}>
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => {
                  sereneAudio.playClickSound();
                  onSelectPage(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  isActive
                    ? isLight
                      ? 'bg-[#0A2540] text-white font-bold shadow-md'
                      : 'text-white font-bold border shadow-md'
                    : isLight
                    ? 'text-[#475569] hover:text-[#0A2540] hover:bg-[#0A2540]/5'
                    : 'text-[#c4d6cb] hover:text-white hover:bg-white/10'
                }`}
                style={isActive && !isLight ? {
                  backgroundColor: `${theme.palette.primary}30`,
                  borderColor: theme.palette.primary,
                  boxShadow: `0 2px 10px ${theme.palette.primary}35`,
                } : {}}
              >
                <Icon className="w-3.5 h-3.5" style={{ color: isActive ? (isLight ? '#DFB15B' : theme.palette.primary) : (isLight ? '#64748B' : theme.palette.secondary) }} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
          
          {/* Theme & Glass Studio Trigger Button */}
          <button
            id="theme-studio-nav-btn"
            onClick={() => {
              sereneAudio.playClickSound();
              setIsThemeModalOpen(true);
            }}
            title="Open Theme & Transparency Studio"
            className={`flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer shadow-sm group ${
              isLight
                ? 'bg-white hover:bg-[#F0EBE2] text-[#0A2540] border-[#0A2540]/15'
                : 'bg-black/45 hover:bg-black/70 text-white'
            }`}
            style={{
              borderColor: `${theme.palette.primary}60`,
            }}
          >
            <div 
              className="w-3 h-3 rounded-full border border-current group-hover:scale-125 transition-transform"
              style={{ backgroundColor: theme.palette.primary }}
            />
            <span className="hidden sm:inline font-mono">{theme.shortName}</span>
            <Palette className="w-3.5 h-3.5" style={{ color: isLight ? '#0A2540' : theme.palette.primary }} />
          </button>

          {/* Direct Phone Hotline */}
          <a
            href={`tel:${OFFICIAL_PHONE_DIAL}`}
            id="nav-phone-hotline-btn"
            title={`Call coordination hotline: ${OFFICIAL_PHONE_NUMBER}`}
            className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all ${
              isLight
                ? 'bg-white hover:bg-[#F0EBE2] text-[#0A2540] border-[#0A2540]/15'
                : 'bg-black/40 hover:bg-black/60 text-white border-white/15'
            }`}
          >
            <Phone className="w-3.5 h-3.5 text-[#dfb15b]" />
            <span>{OFFICIAL_PHONE_NUMBER}</span>
          </a>

          {/* Inquiries / Contact Button */}
          {onOpenInquiryModal && (
            <button
              id="open-inquiries-nav-btn"
              onClick={() => onOpenInquiryModal('General Inquiry')}
              title="Send Inquiry to habibiyallah323@gmail.com"
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                isLight
                  ? 'bg-white hover:bg-[#F0EBE2] text-[#0A2540] border-[#0A2540]/15'
                  : 'bg-black/40 hover:bg-black/60 text-white border-white/15'
              }`}
            >
              <Mail className="w-3.5 h-3.5" style={{ color: theme.palette.secondary }} />
              <span>Inquiries</span>
            </button>
          )}

          {/* Replay Aloha Splash Screen button */}
          {onOpenSplash && (
            <button
              id="reopen-splash-btn"
              onClick={onOpenSplash}
              title="View ALOHA Splash Screen"
              className={`hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                isLight
                  ? 'bg-white hover:bg-[#F0EBE2] text-[#0A2540] border-[#0A2540]/15'
                  : 'bg-black/40 hover:bg-black/60 text-[#dfb15b] border-white/15'
              }`}
              style={{ color: isLight ? '#0A2540' : theme.palette.primary }}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Splash</span>
            </button>
          )}

          {/* Ambient Soundscape Toggle */}
          <button
            id="ambient-sound-toggle-btn"
            onClick={toggleSoundscape}
            title={isAudioPlaying ? 'Mute Serene Atmosphere' : 'Play Serene Spiritual Atmosphere'}
            className={`hidden sm:flex p-2 sm:p-2.5 rounded-xl border text-xs items-center gap-1.5 transition-all ${
              isLight
                ? isAudioPlaying
                  ? 'bg-[#0A2540] text-white border-[#0A2540] shadow-md animate-pulse'
                  : 'bg-white text-[#0A2540] border-[#0A2540]/15 hover:bg-[#F0EBE2]'
                : isAudioPlaying
                ? 'bg-black/60 text-white border-white/30 shadow-md animate-pulse'
                : 'bg-black/40 text-white/70 border-white/15 hover:text-white hover:bg-black/60'
            }`}
          >
            {isAudioPlaying ? (
              <>
                <Volume2 className="w-4 h-4 text-[#C59247]" />
                <span className="hidden xl:inline text-[11px] font-medium">Serene On</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4" />
                <span className="hidden xl:inline text-[11px] font-medium">Sound</span>
              </>
            )}
          </button>

          {/* Launch Live App Preview Modal */}
          <button
            id="preview-live-app-btn"
            onClick={onOpenLiveAppModal}
            className={`hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
              isLight
                ? 'bg-[#0A2540] hover:bg-[#153e68] text-white border-[#0A2540]'
                : 'bg-black/45 hover:bg-black/65 text-white border-white/15'
            }`}
          >
            <span>Live App</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#C59247]" />
          </button>

          {/* VIP Pass CTA */}
          <button
            id="claim-vip-pass-nav-btn"
            onClick={onOpenVipModal}
            className="relative group overflow-hidden px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold text-white shadow-md transition-all flex items-center gap-1 sm:gap-1.5 whitespace-nowrap flex-shrink-0 cursor-pointer"
            style={{
              background: isLight 
                ? 'linear-gradient(to right, #0A2540, #1E40AF)'
                : `linear-gradient(to right, ${theme.palette.primary}, ${theme.palette.secondary})`,
              boxShadow: `0 4px 14px ${theme.palette.primary}40`,
            }}
          >
            <Gift className="w-3.5 h-3.5 flex-shrink-0 text-[#DFB15B]" />
            {vipPass ? (
              <span className="font-mono tracking-normal font-extrabold text-[11px] sm:text-xs text-[#DFB15B]">
                {vipPass.code}
              </span>
            ) : (
              <span>VIP Pass</span>
            )}
          </button>

          {/* Main Mobile Menu Drawer Trigger */}
          <button
            id="mobile-nav-toggle-btn"
            onClick={onOpenSidebar}
            className={`lg:hidden flex-shrink-0 p-2 sm:p-2.5 rounded-xl border active:scale-95 transition-all shadow-md cursor-pointer ${
              isLight
                ? 'bg-white border-[#0A2540]/20 text-[#0A2540] hover:bg-[#F0EBE2]'
                : 'bg-black/60 border-white/25 text-white hover:text-[#dfb15b] hover:bg-black/80'
            }`}
            aria-label="Open main menu"
            title="Open Main Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
};
