import React from 'react';
import {
  X,
  Gift,
  ExternalLink,
  ChevronRight,
  Eye,
  Mail,
  Palette,
  Phone,
  MessageCircle,
  Music,
} from 'lucide-react';
import { VipPass } from '../types';
import {
  PROMO_SECTIONS,
  SectionId,
  MUSLIM_HABIBI_APP_ICON,
  LIVE_APP_URL,
  PLAY_STORE_URL,
  THEME_SONG_YOUTUBE_URL,
} from '../navigation';
import { sereneAudio } from '../utils/audioPlayer';
import { useTheme } from '../context/ThemeContext';
import { OFFICIAL_PHONE_DIAL, OFFICIAL_WHATSAPP_LINK } from './InquiryModal';

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeSection: SectionId;
  onSelectSection: (sectionId: SectionId) => void;
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  onOpenSplash?: () => void;
  onOpenInquiryModal?: (category?: string, tab?: 'send' | 'inbox') => void;
  vipPass: VipPass | null;
}

export const MobileSidebar: React.FC<MobileSidebarProps> = ({
  isOpen,
  onClose,
  activeSection,
  onSelectSection,
  onOpenVipModal,
  onOpenLiveAppModal,
  onOpenSplash,
  onOpenInquiryModal,
  vipPass,
}) => {
  const { theme, setIsThemeModalOpen } = useTheme();
  if (!isOpen) return null;

  const handleSectionClick = (sectionId: SectionId) => {
    sereneAudio.playClickSound();
    onSelectSection(sectionId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 left-0 max-w-[310px] w-full bg-[#08120e] border-r border-[#1a352a] shadow-2xl flex flex-col justify-between z-10 text-[#f5f8f6]">
        {/* Header */}
        <div className="p-4 bg-[#0e1e17] border-b border-[#1a352a] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl overflow-hidden border border-[#dfb15b]/40 flex-shrink-0">
              <img
                src={MUSLIM_HABIBI_APP_ICON}
                alt="Muslim Habibi"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-[#f5f8f6]">Muslim Habibi</div>
              <div className="text-[11px] text-[#9cb5a8]">Web &amp; Play Store APK</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-[#091310] text-[#9cb5a8] hover:text-[#f5f8f6] border border-[#1f4234] cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3 space-y-4">
          {/* Showcase Sections */}
          <div className="space-y-1">
            <div className="px-2 py-1 text-[11px] font-medium text-[#8fa89b]">Showcase Sections</div>
            {PROMO_SECTIONS.map((sec, idx) => {
              const isActive = activeSection === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => handleSectionClick(sec.id)}
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all text-left cursor-pointer ${
                    isActive
                      ? 'bg-[#1b4332]/70 border-[#34d399]/50 text-[#f5f8f6] font-semibold'
                      : 'border-transparent text-[#cbdcd3] hover:bg-[#0e1e17]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs text-[#dfb15b]">0{idx + 1}.</span>
                    <span className="text-sm">{sec.label}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#6a8779]" />
                </button>
              );
            })}
          </div>

          {/* Utilities */}
          <div className="space-y-1.5 pt-2 border-t border-[#1a352a]">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenVipModal();
              }}
              className="w-full p-2.5 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#d4af37] text-[#08120e] font-bold text-xs flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Gift className="w-4 h-4" />
                <span>{vipPass ? `Code: ${vipPass.code}` : 'Claim 1-Month Free Pass'}</span>
              </span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <a
              href={THEME_SONG_YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full p-2.5 rounded-xl bg-[#0e1e17] border border-[#1f4234] flex items-center justify-between text-xs text-[#cbdcd3]"
            >
              <span className="flex items-center gap-2">
                <Music className="w-4 h-4 text-[#dfb15b]" />
                <span>Theme Song on YouTube</span>
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-[#85e3b3]" />
            </a>

            <button
              type="button"
              onClick={() => {
                onClose();
                setIsThemeModalOpen(true);
              }}
              className="w-full p-2.5 rounded-xl bg-[#0e1e17] border border-[#1f4234] flex items-center justify-between text-xs text-[#cbdcd3] cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#34d399]" />
                <span>Theme: {theme.shortName}</span>
              </span>
              <ChevronRight className="w-3.5 h-3.5 text-[#6a8779]" />
            </button>

            {onOpenSplash && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSplash();
                }}
                className="w-full p-2.5 rounded-xl bg-[#0e1e17] border border-[#1f4234] flex items-center justify-between text-xs text-[#cbdcd3] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-[#dfb15b]" />
                  <span>Replay Welcome Splash</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-[#6a8779]" />
              </button>
            )}

            {onOpenInquiryModal && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenInquiryModal('General Inquiry');
                }}
                className="w-full p-2.5 rounded-xl bg-[#0e1e17] border border-[#1f4234] flex items-center justify-between text-xs text-[#cbdcd3] cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#34d399]" />
                  <span>Inquiries &amp; Contact</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-[#6a8779]" />
              </button>
            )}

            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <a
                href={`tel:${OFFICIAL_PHONE_DIAL}`}
                className="p-2 rounded-xl bg-[#0e1e17] border border-[#1f4234] text-[11px] font-mono text-[#dfb15b] flex items-center justify-center gap-1"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call</span>
              </a>
              <a
                href={OFFICIAL_WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl bg-[#0e1e17] border border-[#1f4234] text-[11px] font-mono text-[#34d399] flex items-center justify-center gap-1"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-[#1a352a] bg-[#091310] space-y-2">
          <a
            href={LIVE_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2.5 px-3 rounded-xl bg-[#dfb15b] hover:bg-[#fce09b] text-[#08120e] text-xs font-bold flex items-center justify-center gap-2"
          >
            <span>Open Web App</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full py-2 px-3 rounded-xl bg-[#1b4332] hover:bg-[#245842] text-[#85e3b3] text-xs font-semibold flex items-center justify-center gap-2"
          >
            <span>Google Play Store APK</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenLiveAppModal();
            }}
            className="w-full py-2 px-3 rounded-xl bg-[#0e1e17] hover:bg-[#163024] text-[#f5f8f6] border border-[#244c3b] text-xs font-medium flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Fullscreen App Preview</span>
          </button>
        </div>
      </div>
    </div>
  );
};
