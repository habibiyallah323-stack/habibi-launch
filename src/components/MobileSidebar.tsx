import React from 'react';
import { X, Moon, Compass, Heart, Sparkles, ShoppingBag, Users, Gift, ExternalLink, ShieldCheck, LogIn, Volume2, UserCheck, ChevronRight, Eye, Mail, MessageSquare } from 'lucide-react';
import { VipPass } from '../types';
import { OFFICIAL_INQUIRIES_EMAIL } from '../lib/firebase';

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  onOpenSplash?: () => void;
  onOpenInquiryModal?: (category?: string, tab?: 'send' | 'inbox') => void;
  vipPass: VipPass | null;
}

export const MobileSidebar: React.FC<MobileSidebarProps> = ({
  isOpen,
  onClose,
  onOpenVipModal,
  onOpenLiveAppModal,
  onOpenSplash,
  onOpenInquiryModal,
  vipPass,
}) => {
  if (!isOpen) return null;

  const navItems = [
    { label: 'Cinematic Video Tour', href: '#cinematic-video', icon: Sparkles, desc: 'Divine light & full voice narration' },
    { label: 'App Launch Wishlist', href: '#launch-wishlist', icon: Sparkles, desc: 'Post comments & feature requests' },
    { label: 'Firdaws Charity Org', href: '#firdaws-charity', icon: Heart, desc: 'Official Humanitarian Partner' },
    { label: 'Islamic Calendar & Theme', href: '#aloha-calendar-theme', icon: Moon, desc: 'Aloha Sanctuary daily dates' },
    { label: 'Prayer Times & Adhan', href: '#prayer-times', icon: Moon, desc: 'Astronomical solar calculations' },
    { label: '3D Qibla Compass', href: '#qibla-guide', icon: Compass, desc: 'Kaaba orientation & distance' },
    { label: 'Daily Quran & Duas', href: '#quran-duas', icon: Heart, desc: 'Ayahs, Hisnul Muslim & Tasbih' },
    { label: 'Noor Talk Community', href: '#noor-talk', icon: Sparkles, desc: 'Islamic traits & reflections' },
    { label: 'Halal Souq Artisans', href: '#halal-souq', icon: ShoppingBag, desc: 'Curated lifestyle & essentials' },
    { label: 'Ummah Knowledge Forum', href: '#community-forums', icon: Users, desc: 'Questions & discussions' },
  ];

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Slide-out Drawer from Left */}
      <div className="fixed inset-y-0 left-0 max-w-[320px] w-full bg-[#08120e] border-r border-[#1e4233] shadow-2xl flex flex-col justify-between z-10 animate-in slide-in-from-left duration-300 text-[#e8eee9]">
        
        {/* Drawer Header */}
        <div className="p-5 border-b border-[#183629] bg-[#0c1c16] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#d4af37] via-[#2d6a4f] to-[#122e23] p-[1.5px] shadow-md shadow-[#d4af37]/20">
              <div className="w-full h-full bg-[#08120e] rounded-[10px] flex items-center justify-center text-xl">
                🌙
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display font-bold text-sm tracking-wider text-[#f5f8f6]">
                  MUSLIM DEEN
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-[#244b39] text-[#85e3b3] font-bold">
                  Habibi
                </span>
              </div>
              <span className="text-[10px] text-[#8fa89b]">Spiritual Companion App</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-[#142820] hover:bg-[#1f3f31] text-[#8fa89b] hover:text-[#e8eee9] border border-[#244837]"
            aria-label="Close sidebar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* User / VIP Status Card */}
        <div className="px-4 py-3 bg-[#0d1f18] border-b border-[#183629]">
          {vipPass ? (
            <div className="p-3 rounded-xl bg-gradient-to-r from-[#17382b] to-[#10271e] border border-[#d4af37]/50 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#d4af37]/20 border border-[#d4af37] flex items-center justify-center text-xs font-bold text-[#dfb15b]">
                  VIP
                </div>
                <div>
                  <div className="text-xs font-bold text-[#f5f8f6] truncate max-w-[130px]">
                    {vipPass.userName}
                  </div>
                  <div className="text-[10px] font-mono text-[#dfb15b]">
                    {vipPass.code}
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-semibold text-[#34d399] px-2 py-0.5 rounded-full bg-[#1b4332] border border-[#34d399]/30">
                Active
              </span>
            </div>
          ) : (
            <button
              onClick={() => {
                onClose();
                onOpenVipModal();
              }}
              className="w-full p-3 rounded-xl bg-gradient-to-r from-[#edd382] via-[#d4af37] to-[#c29828] text-[#0b1411] font-bold text-xs flex items-center justify-between shadow-md shadow-[#d4af37]/20"
            >
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4" />
                <span>Google Sign-In for VIP Pass</span>
              </div>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Items List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={onClose}
              className="flex items-center justify-between p-3 rounded-xl hover:bg-[#12261e] border border-transparent hover:border-[#1e4233] transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#11241c] group-hover:bg-[#193a2c] flex items-center justify-center text-[#85e3b3] border border-[#1e4031] transition-colors">
                  <item.icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#e8eee9] group-hover:text-[#dfb15b] transition-colors">
                    {item.label}
                  </div>
                  <div className="text-[10px] text-[#6a8779]">{item.desc}</div>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-[#4a6859] group-hover:text-[#85e3b3] transition-colors" />
            </a>
          ))}

          {/* Quick Aloha Splash Screen button */}
          {onOpenSplash && (
            <button
              onClick={() => {
                onClose();
                onOpenSplash();
              }}
              className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-[#12261e] border border-[#1e4233]/60 transition-all text-left group cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#1a2f26] flex items-center justify-center text-[#dfb15b] border border-[#2e5946]">
                  <Eye className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#dfb15b]">
                    ALOHA Splash Screen
                  </div>
                  <div className="text-[10px] text-[#6a8779]">View opening branding card</div>
                </div>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-[#4a6859]" />
            </button>
          )}

          {/* Direct Send Inquiry & Inbox buttons */}
          {onOpenInquiryModal && (
            <div className="space-y-1 pt-1">
              <button
                onClick={() => {
                  onClose();
                  onOpenInquiryModal('General Inquiry', 'send');
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-[#142e22]/60 hover:bg-[#1a3d2e] border border-[#2d5f47] transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#1a3f2f] flex items-center justify-center text-[#34d399] border border-[#377b5d]">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#f5f8f6] group-hover:text-[#dfb15b] transition-colors">
                      Send Inquiry / Contact
                    </div>
                    <div className="text-[10px] text-[#85e3b3] font-mono truncate max-w-[160px]">
                      {OFFICIAL_INQUIRIES_EMAIL}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[#34d399]" />
              </button>

              <button
                onClick={() => {
                  onClose();
                  onOpenInquiryModal('General Inquiry', 'inbox');
                }}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-[#0e2118] hover:bg-[#153124] border border-[#1e4735] transition-all text-left group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#163628] flex items-center justify-center text-[#dfb15b] border border-[#275d43]">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-[#dfb15b] transition-colors">
                      Received Inquiries Inbox
                    </div>
                    <div className="text-[10px] text-[#8fa89b]">View all messages & replies</div>
                  </div>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#1e4a35] text-[#85e3b3] font-mono">
                  Live
                </span>
              </button>
            </div>
          )}
        </div>

        {/* Bottom Drawer Actions */}
        <div className="p-4 border-t border-[#183629] bg-[#0c1c16] space-y-2">
          <button
            onClick={() => {
              onClose();
              onOpenLiveAppModal();
            }}
            className="w-full py-2.5 rounded-xl bg-[#142d21] hover:bg-[#1d4030] border border-[#2b5d47] text-xs font-semibold text-[#85e3b3] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Launch Live Netlify App</span>
          </button>

          <div className="text-[10px] text-center text-[#6a8779] pt-1">
            Inquiries: <a href={`mailto:${OFFICIAL_INQUIRIES_EMAIL}`} className="text-[#dfb15b] underline font-mono">{OFFICIAL_INQUIRIES_EMAIL}</a>
          </div>
        </div>
      </div>
    </div>
  );
};
