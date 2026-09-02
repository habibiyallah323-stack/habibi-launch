import React from 'react';
import { 
  X, 
  Moon, 
  Compass, 
  Heart, 
  Sparkles, 
  ShoppingBag, 
  Users, 
  Gift, 
  ExternalLink, 
  ShieldCheck, 
  LogIn, 
  Volume2, 
  UserCheck, 
  ChevronRight, 
  Eye, 
  Mail, 
  MessageSquare, 
  Home, 
  Video, 
  Clock, 
  BookOpen, 
  Layers,
  Palette,
  Phone,
  MessageCircle
} from 'lucide-react';
import { VipPass } from '../types';
import { APP_PAGES, PageId, MUSLIM_HABIBI_APP_ICON } from '../navigation';
import { sereneAudio } from '../utils/audioPlayer';
import { useTheme } from '../context/ThemeContext';
import { OFFICIAL_PHONE_NUMBER, OFFICIAL_PHONE_DIAL, OFFICIAL_WHATSAPP_LINK } from './InquiryModal';

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentPage: PageId;
  onSelectPage: (pageId: PageId) => void;
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  onOpenSplash?: () => void;
  onOpenInquiryModal?: (category?: string, tab?: 'send' | 'inbox') => void;
  vipPass: VipPass | null;
}

export const MobileSidebar: React.FC<MobileSidebarProps> = ({
  isOpen,
  onClose,
  currentPage,
  onSelectPage,
  onOpenVipModal,
  onOpenLiveAppModal,
  onOpenSplash,
  onOpenInquiryModal,
  vipPass,
}) => {
  const { theme, setIsThemeModalOpen } = useTheme();
  if (!isOpen) return null;

  const pagesList = Object.values(APP_PAGES);

  const handlePageClick = (pageId: PageId) => {
    sereneAudio.playClickSound();
    onSelectPage(pageId);
    onClose();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-md transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Slide-out Drawer from Left */}
      <div 
        className="fixed inset-y-0 left-0 max-w-[320px] w-full bg-[#08120e] border-r shadow-2xl flex flex-col justify-between z-10 animate-in slide-in-from-left duration-300 text-white"
        style={{
          backgroundColor: theme.palette.bgBase,
          borderColor: theme.palette.borderSubtle,
        }}
      >
        
        {/* Drawer Header */}
        <div 
          className="p-4 border-b flex items-center justify-between"
          style={{
            backgroundColor: `${theme.palette.bgSurface}ee`,
            borderColor: theme.palette.borderSubtle,
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden shadow-md border border-[#dfb15b]/40 flex-shrink-0">
              <img
                src={MUSLIM_HABIBI_APP_ICON}
                alt="Muslim Habibi Logo"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-sm tracking-wider text-white">
                  MUSLIM DEEN
                </span>
                <span 
                  className="text-[9px] px-1.5 py-0.5 rounded font-bold"
                  style={{
                    backgroundColor: `${theme.palette.secondary}25`,
                    color: theme.palette.secondary,
                  }}
                >
                  Habibi
                </span>
              </div>
              <span className="text-[10px] text-white/70">Dedicated Pages Portal</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-black/40 hover:bg-black/60 text-white/70 hover:text-white border border-white/10 cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Theme & Glass Studio Trigger Card */}
        <div className="px-4 py-2.5 bg-black/30 border-b border-white/10">
          <button
            onClick={() => {
              onClose();
              setIsThemeModalOpen(true);
            }}
            className="w-full p-2.5 rounded-xl bg-black/50 border flex items-center justify-between text-xs font-bold cursor-pointer transition-all"
            style={{ borderColor: theme.palette.primary }}
          >
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4" style={{ color: theme.palette.primary }} />
              <span>Theme: {theme.shortName}</span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-white">
              Change &rarr;
            </span>
          </button>
        </div>

        {/* User / VIP Status Card */}
        <div className="px-4 py-3 bg-black/20 border-b border-white/10">
          {vipPass ? (
            <div className="p-3 rounded-xl bg-black/40 border border-white/20 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div 
                  className="w-8 h-8 rounded-full border flex items-center justify-center text-xs font-bold"
                  style={{ 
                    borderColor: theme.palette.primary,
                    color: theme.palette.primary,
                    backgroundColor: `${theme.palette.primary}20` 
                  }}
                >
                  VIP
                </div>
                <div>
                  <div className="text-xs font-bold text-white truncate max-w-[130px]">
                    {vipPass.userName}
                  </div>
                  <div className="text-[10px] font-mono" style={{ color: theme.palette.primary }}>
                    {vipPass.code}
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-semibold text-[#34d399] px-2 py-0.5 rounded-full bg-black/60 border border-[#34d399]/30">
                Active
              </span>
            </div>
          ) : (
            <button
              onClick={() => {
                onClose();
                onOpenVipModal();
              }}
              className="w-full p-3 rounded-xl text-[#060e0a] font-bold text-xs flex items-center justify-between shadow-md cursor-pointer"
              style={{
                background: `linear-gradient(to right, ${theme.palette.primary}, ${theme.palette.secondary})`,
              }}
            >
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4" />
                <span>Google Sign-In for VIP Pass</span>
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Dedicated Pages Navigation List */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          <div className="px-2 py-1 text-[10px] font-mono font-bold text-white/60 uppercase tracking-wider">
            Select a Dedicated Page
          </div>

          {pagesList.map((page) => {
            const isActive = currentPage === page.id;
            const Icon = page.icon;

            return (
              <button
                key={page.id}
                onClick={() => handlePageClick(page.id)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all text-left cursor-pointer ${
                  isActive
                    ? 'text-white shadow-md font-bold'
                    : 'hover:bg-white/5 border-transparent text-white/80'
                }`}
                style={isActive ? {
                  backgroundColor: `${theme.palette.primary}25`,
                  borderColor: theme.palette.primary,
                } : {}}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center border flex-shrink-0 bg-black/50"
                    style={{
                      borderColor: isActive ? theme.palette.primary : 'rgba(255,255,255,0.15)',
                      color: isActive ? theme.palette.primary : page.color
                    }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">
                      {page.label}
                    </div>
                    <div className="text-[10px] text-white/60 truncate">{page.badge}</div>
                  </div>
                </div>
                <ChevronRight className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-[#dfb15b]' : 'text-white/40'}`} />
              </button>
            );
          })}

          {/* Direct Phone & WhatsApp Hotline Buttons */}
          <div className="pt-2 space-y-1.5">
            <a
              href={`tel:${OFFICIAL_PHONE_DIAL}`}
              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-black/40 hover:bg-black/60 border border-white/10 transition-all text-left group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-black/50 flex items-center justify-center text-[#dfb15b] border border-[#dfb15b]/30">
                  <Phone className="w-4 h-4 text-[#dfb15b]" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">Direct Phone Hotline</div>
                  <div className="text-[10px] font-mono text-[#dfb15b] font-bold">{OFFICIAL_PHONE_NUMBER}</div>
                </div>
              </div>
              <span className="text-[9px] px-2 py-0.5 rounded bg-[#dfb15b]/20 text-[#dfb15b] font-bold">CALL</span>
            </a>

            <a
              href={OFFICIAL_WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-between p-2.5 rounded-xl bg-black/40 hover:bg-black/60 border border-white/10 transition-all text-left group"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-black/50 flex items-center justify-center text-[#25D366] border border-[#25D366]/30">
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">WhatsApp Chat</div>
                  <div className="text-[10px] font-mono text-[#86efac]">{OFFICIAL_PHONE_NUMBER}</div>
                </div>
              </div>
              <span className="text-[9px] px-2 py-0.5 rounded bg-[#25D366]/20 text-[#86efac] font-bold">CHAT</span>
            </a>
          </div>

          {/* Quick Inquiries / Contact button */}
          {onOpenInquiryModal && (
            <button
              onClick={() => {
                onClose();
                onOpenInquiryModal('General Inquiry');
              }}
              className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 border border-white/10 transition-all text-left group cursor-pointer mt-1"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-black/50 flex items-center justify-center text-[#dfb15b] border border-white/10">
                  <Mail className="w-4 h-4" style={{ color: theme.palette.primary }} />
                </div>
                <div>
                  <div className="text-xs font-semibold text-white">
                    Official Inquiries
                  </div>
                  <div className="text-[10px] text-white/60">habibiyallah323@gmail.com</div>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/40" />
            </button>
          )}

          {/* Quick Aloha Splash Screen button */}
          {onOpenSplash && (
            <button
              onClick={() => {
                onClose();
                onOpenSplash();
              }}
              className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 border border-white/10 transition-all text-left group cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-black/50 flex items-center justify-center text-[#dfb15b] border border-white/10">
                  <Eye className="w-4 h-4" style={{ color: theme.palette.primary }} />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#dfb15b]" style={{ color: theme.palette.primary }}>
                    ALOHA Splash Screen
                  </div>
                  <div className="text-[10px] text-white/60">Replay branding intro</div>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-white/40" />
            </button>
          )}
        </div>

        {/* Drawer Footer Actions */}
        <div className="p-3 border-t border-white/10 bg-black/40 space-y-2">
          <button
            onClick={() => {
              onClose();
              onOpenLiveAppModal();
            }}
            className="w-full py-2 px-3 rounded-xl bg-black/60 hover:bg-black/80 text-white border border-white/20 text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" style={{ color: theme.palette.secondary }} />
            <span>Open Live App Preview</span>
          </button>
        </div>
      </div>
    </div>
  );
};
