import React from 'react';
import { Moon, Compass, Heart, Sparkles, Gift, Menu, ShoppingBag, Home, Calendar, Layers } from 'lucide-react';
import { VipPass } from '../types';
import { PageId } from '../navigation';
import { sereneAudio } from '../utils/audioPlayer';

interface MobileBottomNavProps {
  currentPage: PageId;
  onSelectPage: (page: PageId) => void;
  onOpenSidebar: () => void;
  onOpenVipModal: () => void;
  vipPass: VipPass | null;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentPage,
  onSelectPage,
  onOpenSidebar,
  onOpenVipModal,
  vipPass,
}) => {
  const quickNav: Array<{ id: PageId; label: string; icon: any }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
    { id: 'prayer', label: 'Prayers', icon: Moon },
    { id: 'quran', label: 'Quran', icon: Heart },
    { id: 'souq', label: 'Souq', icon: ShoppingBag },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#08120e]/95 backdrop-blur-xl border-t border-[#1e4233] px-2 py-1.5 pb-safe flex items-center justify-around shadow-2xl">
      {/* Drawer Toggle */}
      <button
        onClick={() => {
          sereneAudio.playClickSound();
          onOpenSidebar();
        }}
        className="flex flex-col items-center justify-center p-1.5 text-[#8fa89b] hover:text-[#e8eee9] transition-colors cursor-pointer"
        title="All Pages & Hubs"
      >
        <Menu className="w-4 h-4" />
        <span className="text-[9px] font-medium mt-0.5">Pages</span>
      </button>

      {/* Main Dedicated Page Selectors */}
      {quickNav.map((item) => {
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
            className={`flex flex-col items-center justify-center p-1.5 transition-colors cursor-pointer ${
              isActive ? 'text-[#dfb15b] font-bold' : 'text-[#8fa89b] hover:text-[#dfb15b]'
            }`}
          >
            <Icon className={`w-4 h-4 transition-transform ${isActive ? 'scale-110 text-[#dfb15b]' : ''}`} />
            <span className="text-[9px] font-medium mt-0.5">{item.label}</span>
          </button>
        );
      })}

      {/* VIP / Code Button */}
      <button
        onClick={() => {
          sereneAudio.playPrayerChime();
          onOpenVipModal();
        }}
        className="flex flex-col items-center justify-center p-1.5 text-[#dfb15b] hover:text-[#fce09b] transition-colors cursor-pointer"
        title="Claim or view VIP pass"
      >
        <div className="relative">
          <Gift className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#34d399] rounded-full animate-ping" />
        </div>
        <span className="text-[9px] font-bold mt-0.5">{vipPass ? 'VIP' : 'Pass'}</span>
      </button>
    </div>
  );
};
