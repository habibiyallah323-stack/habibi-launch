import React from 'react';
import { Moon, Compass, Heart, Sparkles, Gift, Menu, ShoppingBag } from 'lucide-react';
import { VipPass } from '../types';
import { sereneAudio } from '../utils/audioPlayer';

interface MobileBottomNavProps {
  onOpenSidebar: () => void;
  onOpenVipModal: () => void;
  vipPass: VipPass | null;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  onOpenSidebar,
  onOpenVipModal,
  vipPass,
}) => {
  const navButtons = [
    { label: 'Prayers', href: '#prayer-times', icon: Moon },
    { label: 'Qibla', href: '#qibla-guide', icon: Compass },
    { label: 'Quran', href: '#quran-duas', icon: Heart },
    { label: 'Noor Talk', href: '#noor-talk', icon: Sparkles },
    { label: 'Souq', href: '#halal-souq', icon: ShoppingBag },
  ];

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#08120e]/95 backdrop-blur-xl border-t border-[#1e4233] px-2 py-1.5 pb-safe flex items-center justify-around shadow-2xl">
      {/* Drawer Toggle */}
      <button
        onClick={() => {
          sereneAudio.playClickSound();
          onOpenSidebar();
        }}
        className="flex flex-col items-center justify-center p-1.5 text-[#8fa89b] hover:text-[#e8eee9] transition-colors"
        title="Open App Drawer"
      >
        <Menu className="w-4 h-4" />
        <span className="text-[9px] font-medium mt-0.5">Menu</span>
      </button>

      {/* Main Anchor Links */}
      {navButtons.map((btn) => (
        <a
          key={btn.label}
          href={btn.href}
          onClick={() => sereneAudio.playClickSound()}
          className="flex flex-col items-center justify-center p-1.5 text-[#8fa89b] hover:text-[#dfb15b] transition-colors group"
        >
          <btn.icon className="w-4 h-4 group-hover:scale-110 transition-transform" />
          <span className="text-[9px] font-medium mt-0.5">{btn.label}</span>
        </a>
      ))}

      {/* VIP / Code Button */}
      <button
        onClick={() => {
          sereneAudio.playPrayerChime();
          onOpenVipModal();
        }}
        className="flex flex-col items-center justify-center p-1.5 text-[#dfb15b] hover:text-[#fce09b] transition-colors"
        title="Claim or view VIP pass"
      >
        <div className="relative">
          <Gift className="w-4 h-4" />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-[#34d399] rounded-full animate-ping" />
        </div>
        <span className="text-[9px] font-bold mt-0.5">{vipPass ? 'VIP Code' : 'VIP Pass'}</span>
      </button>
    </div>
  );
};
