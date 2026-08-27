import React, { useState } from 'react';
import { Calendar, Moon, Sparkles, Download, Check, Gift, ExternalLink, ArrowRight, Mail, MessageSquare, Copy } from 'lucide-react';
import { VipPass } from '../types';
import { sereneAudio } from '../utils/audioPlayer';
import { OFFICIAL_INQUIRIES_EMAIL } from '../lib/firebase';

interface AlohaSanctuaryThemeProps {
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  onOpenInquiryModal?: (category?: string) => void;
  vipPass: VipPass | null;
}

export const AlohaSanctuaryTheme: React.FC<AlohaSanctuaryThemeProps> = ({
  onOpenVipModal,
  onOpenLiveAppModal,
  onOpenInquiryModal,
  vipPass,
}) => {
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [downloadModalOpen, setDownloadModalOpen] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(OFFICIAL_INQUIRIES_EMAIL);
    setCopiedEmail(true);
    sereneAudio.playClickSound();
    setTimeout(() => setCopiedEmail(false), 3000);
  };

  // Calendar dates modeled directly on the design archetype
  const calendarDays = [
    {
      dayName: 'WEDNESDAY',
      gregorianDay: '26',
      gregorianMonth: 'AUGUST 2026',
      hijriDay: '13',
      hijriMonth: "RABI' AL-AWWAL 1448",
      isToday: true,
      focusAyah: "And hold firmly to the rope of Allah all together and do not become divided. (Qur'an 3:103)",
      hadith: 'The best of companions in the sight of Allah is the one who is best to his companion.',
    },
    {
      dayName: 'THURSDAY',
      gregorianDay: '27',
      gregorianMonth: 'AUGUST 2026',
      hijriDay: '14',
      hijriMonth: "RABI' AL-AWWAL 1448",
      isToday: false,
      focusAyah: "Indeed, with hardship will come ease. (Qur'an 94:6)",
      hadith: 'Whoever treads a path in search of knowledge, Allah will make easy for him the path to Paradise.',
    },
    {
      dayName: 'FRIDAY',
      gregorianDay: '28',
      gregorianMonth: 'AUGUST 2026',
      hijriDay: '15',
      hijriMonth: "RABI' AL-AWWAL 1448",
      isToday: false,
      focusAyah: "O you who have believed, when the call is made for the prayer on Friday, hasten to the remembrance of Allah. (Qur'an 62:9)",
      hadith: 'The best day on which the sun has risen is Friday.',
    },
  ];

  const currentDay = calendarDays[selectedDayIndex];

  return (
    <section id="aloha-calendar-theme" className="py-16 sm:py-24 bg-[#faf8f3] text-[#1c2e26] relative overflow-hidden border-y border-[#e2d8c3]">
      {/* Background Divine Light Rays & Islamic Arabesque Watermark */}
      <div className="absolute inset-0 opacity-40 pointer-events-none bg-[radial-gradient(#c5a059_1px,transparent_1px)] [background-size:24px_24px]" />
      
      {/* Divine Radiant Sunburst Glow from Top Center */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-gradient-to-b from-[#dfb15b]/20 via-[#34d399]/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Decorative Hanging Lanterns on Top Right */}
      <div className="absolute top-0 right-4 sm:right-16 flex items-start gap-4 sm:gap-6 pointer-events-none z-10 opacity-80 sm:opacity-95">
        {/* Lantern 1 */}
        <div className="flex flex-col items-center animate-bounce-slow">
          <div className="w-[1.5px] h-12 sm:h-20 bg-gradient-to-b from-[#c5a059] to-[#dfb15b]" />
          <div className="text-xl sm:text-2xl text-[#b38b3a] drop-shadow-[0_4px_8px_rgba(212,175,55,0.4)]">
            🏮
          </div>
        </div>
        {/* Lantern 2 */}
        <div className="flex flex-col items-center animate-pulse" style={{ animationDuration: '4s' }}>
          <div className="w-[1.5px] h-20 sm:h-32 bg-gradient-to-b from-[#c5a059] to-[#dfb15b]" />
          <div className="text-2xl sm:text-3xl text-[#b38b3a] drop-shadow-[0_4px_10px_rgba(212,175,55,0.5)]">
            🏮
          </div>
        </div>
        {/* Crescent Star Ornament */}
        <div className="flex flex-col items-center">
          <div className="w-[1.5px] h-16 sm:h-24 bg-gradient-to-b from-[#c5a059] to-[#dfb15b]" />
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#c5a059] flex items-center justify-center text-[#c5a059] bg-[#faf8f3]/90 shadow-sm text-xs sm:text-sm">
            🌙
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Top Header: ALOHA Group of Companies Logo & Callout */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-10 border-b border-[#e5dcce]/80">
          <div className="flex items-center gap-3">
            {/* Aloha Blue/Gold Stylized Wave Icon */}
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0e3b43] to-[#1c5d63] p-2 flex items-center justify-center shadow-md shadow-[#0e3b43]/20">
              <svg className="w-7 h-7 text-[#edd382]" viewBox="0 0 100 100" fill="none">
                <path d="M10 65 C 30 40, 50 80, 90 50" stroke="#f6be3c" strokeWidth="12" strokeLinecap="round" />
                <path d="M15 45 C 35 25, 55 60, 85 35" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" opacity="0.9" />
                <path d="M25 30 C 45 15, 65 40, 80 25" stroke="#edd382" strokeWidth="6" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div className="font-display font-extrabold text-lg sm:text-xl tracking-wider text-[#0e2c22]">
                ALOHA
              </div>
              <div className="text-[10px] sm:text-xs tracking-[0.2em] font-bold text-[#62776d] uppercase">
                Group of Companies
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-[#8a7244] bg-[#f0e8d5] px-3 py-1 rounded-full border border-[#ddcfae]">
              Official Calendar Partner
            </span>
          </div>
        </div>

        {/* Main Grid: Left Islamic Calendar (7 cols) & Right Mobile Phone (5 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center pt-10">
          
          {/* Left Column: Islamic Calendar Cards & Ayah */}
          <div className="lg:col-span-7 space-y-8">
            
            {/* Calligraphy Title */}
            <div className="text-center lg:text-left space-y-2">
              <h2 className="font-arabic text-4xl sm:text-5xl lg:text-6xl text-[#0e2c22] leading-tight">
                التقويم الإسلامي
              </h2>
              
              {/* Diamond divider */}
              <div className="flex items-center justify-center lg:justify-start gap-2.5 text-[#b38b3a]">
                <span className="text-xs">◆◆</span>
                <span className="font-display tracking-[0.25em] text-xs sm:text-sm font-bold uppercase text-[#0e2c22]">
                  ISLAMIC CALENDAR
                </span>
                <span className="text-xs">◆◆</span>
              </div>
            </div>

            {/* 3 Date Cards (Interactive Selection) */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
              {calendarDays.map((day, idx) => {
                const isSelected = selectedDayIndex === idx;
                return (
                  <div
                    key={day.dayName}
                    id={`calendar-card-${idx}`}
                    onClick={() => {
                      sereneAudio.playClickSound();
                      setSelectedDayIndex(idx);
                    }}
                    className={`rounded-2xl p-3 sm:p-5 text-center transition-all cursor-pointer relative shadow-md ${
                      isSelected
                        ? 'bg-white border-2 border-[#b38b3a] shadow-xl shadow-[#b38b3a]/15 transform -translate-y-1'
                        : 'bg-white/70 border border-[#e6dece] hover:bg-white hover:border-[#c5a059]'
                    }`}
                  >
                    {isSelected && (
                      <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#0e2c22] text-[#f6be3c] text-[9px] font-bold uppercase tracking-wider">
                        Active
                      </span>
                    )}

                    {/* Day Name */}
                    <div className="text-[10px] sm:text-xs font-bold text-[#b38b3a] tracking-wider mb-1">
                      {day.dayName}
                    </div>

                    {/* Big Date Number */}
                    <div className="font-display text-3xl sm:text-5xl font-extrabold text-[#0e2c22] my-0.5">
                      {day.gregorianDay}
                    </div>

                    {/* Month Year */}
                    <div className="text-[9px] sm:text-xs font-bold text-[#0e2c22] tracking-wide mb-2">
                      {day.gregorianMonth}
                    </div>

                    <div className="w-8 h-[1.5px] bg-[#c5a059]/60 mx-auto my-2" />

                    {/* Hijri Day */}
                    <div className="font-display font-extrabold text-sm sm:text-base text-[#0e2c22]">
                      {day.hijriDay}
                    </div>

                    {/* Hijri Month & Year */}
                    <div className="text-[8px] sm:text-[10px] font-medium text-[#62776d] tracking-tight leading-tight">
                      {day.hijriMonth}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Sacred Quranic Ayah Quote */}
            <div className="p-6 rounded-3xl bg-white/90 border border-[#e5dcce] shadow-sm text-center space-y-2">
              <p className="font-serif italic text-base sm:text-lg text-[#0e2c22] leading-relaxed max-w-xl mx-auto">
                “{currentDay.focusAyah.split('(')[0]}”
              </p>
              <div className="font-display font-bold text-xs text-[#b38b3a] tracking-wider">
                (Qur'an 3:103)
              </div>
            </div>

            {/* Quick Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                id="calendar-claim-vip-btn"
                onClick={onOpenVipModal}
                className="px-6 py-3 rounded-xl font-bold text-xs sm:text-sm text-[#faf8f3] bg-[#0e2c22] hover:bg-[#154234] shadow-md shadow-[#0e2c22]/20 flex items-center gap-2 transition-all active:scale-98"
              >
                <Gift className="w-4 h-4 text-[#f6be3c]" />
                <span>{vipPass ? `VIP Pass Active: ${vipPass.code}` : 'Get Free Lifetime VIP Pass'}</span>
              </button>

              <button
                onClick={onOpenLiveAppModal}
                className="px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm text-[#0e2c22] bg-white hover:bg-[#f3ede1] border border-[#d8cdb8] flex items-center gap-2 transition-colors"
              >
                <span>Preview App in Mobile Mode</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#b38b3a]" />
              </button>
            </div>
          </div>

          {/* Right Column: Smartphone Mockup exactly like image */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
            
            {/* Top Store Badge */}
            <div className="text-center mb-4 space-y-1">
              <div className="font-display text-xs sm:text-sm font-bold tracking-wider text-[#0e2c22] uppercase">
                SOON AVAILABLE ON PLAYSTORE OR APP STORE
              </div>
              <div className="flex items-center justify-center gap-2 text-[#b38b3a] text-xs">
                <span>---</span>
                <span className="text-[11px] font-semibold">Stay tuned!</span>
                <span>---</span>
              </div>
            </div>

            {/* Realistic iPhone Phone Mockup */}
            <div className="relative w-full max-w-[280px] sm:max-w-[320px] rounded-[42px] p-3 bg-[#0a1713] border-4 border-[#1f3f33] shadow-2xl shadow-[#0e2c22]/30 overflow-hidden">
              
              {/* Dynamic Island / Speaker Notch */}
              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-5 bg-black rounded-full z-30 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-[#11221b] mr-4" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#1b4332]" />
              </div>

              {/* Screen Canvas (Dark Sanctuary Theme with illuminated domes) */}
              <div className="w-full h-[480px] sm:h-[530px] rounded-[34px] bg-[#07130f] relative overflow-hidden flex flex-col justify-between p-6 text-center text-[#faf8f3]">
                
                {/* Background Illuminated Mosque Silhouette */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#091b15] via-[#0b241c] to-[#040a08] pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 h-48 bg-[radial-gradient(ellipse_at_bottom,#1f5742_0%,transparent_70%)] pointer-events-none" />

                {/* Subtle Mosque Domes and Minarets Vector Silhouette */}
                <div className="absolute inset-x-0 bottom-12 h-36 opacity-35 pointer-events-none">
                  <svg className="w-full h-full text-[#34d399]" viewBox="0 0 300 120" fill="currentColor">
                    <path d="M0 120 L0 80 Q 20 80, 30 50 Q 40 80, 60 80 L 80 80 Q 110 30, 150 15 Q 190 30, 220 80 L 240 80 Q 260 80, 270 45 Q 280 80, 300 80 L 300 120 Z" />
                    {/* Minarets */}
                    <rect x="25" y="20" width="8" height="60" rx="4" />
                    <rect x="267" y="20" width="8" height="60" rx="4" />
                  </svg>
                </div>

                {/* Divine Light Shimmer on App Icon */}
                <div className="relative z-10 pt-10 flex flex-col items-center">
                  
                  {/* Glowing Golden App Icon */}
                  <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-3xl bg-gradient-to-br from-[#dfb15b] via-[#a3792c] to-[#0d281f] p-[2px] shadow-2xl shadow-[#dfb15b]/30 mb-4 animate-pulse" style={{ animationDuration: '3s' }}>
                    <div className="w-full h-full bg-[#091712] rounded-[22px] flex items-center justify-center relative overflow-hidden">
                      {/* Crescent & Star */}
                      <span className="text-3xl text-[#f6be3c] drop-shadow-[0_2px_10px_rgba(246,190,60,0.8)]">
                        🌙
                      </span>
                    </div>
                  </div>

                  {/* Brand Typography */}
                  <h3 className="font-display font-light text-2xl tracking-wider text-[#e6f2eb]">
                    muslim
                  </h3>
                  <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#dfb15b] -mt-1 tracking-tight drop-shadow-md">
                    habibi
                  </h2>

                  {/* Bismillah in Arabic */}
                  <div className="font-arabic text-xl sm:text-2xl text-[#c5a059] my-4 leading-relaxed">
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  </div>

                  {/* Subtitle */}
                  <div className="space-y-1">
                    <div className="text-[10px] tracking-[0.3em] font-bold text-[#8fa89b] uppercase">
                      ALOHA SANCTUARY
                    </div>
                    <div className="text-[10px] tracking-[0.25em] font-semibold text-[#dfb15b] uppercase">
                      SPIRITUAL FOCUS
                    </div>
                  </div>
                </div>

                {/* Bottom App Interactive Button */}
                <div className="relative z-10 pt-4">
                  <button
                    onClick={onOpenLiveAppModal}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#edd382] via-[#d4af37] to-[#c29828] text-[#0b1411] font-bold text-xs shadow-md shadow-[#d4af37]/30 hover:from-[#fce09b] transition-all"
                  >
                    Open Live Deen Hub
                  </button>
                </div>
              </div>
            </div>

            {/* Google Play & App Store Badges */}
            <div className="flex items-center justify-center gap-3 mt-5 w-full max-w-[280px] sm:max-w-[320px]">
              {/* Google Play Store Badge */}
              <button
                onClick={() => setDownloadModalOpen('Google Play Store')}
                className="flex-1 py-2.5 px-3 rounded-xl bg-black text-white hover:bg-neutral-800 border border-neutral-700 flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
              >
                {/* Play Store SVG */}
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3.609 1.814L13.792 12 3.61 22.186c-.352-.361-.61-.926-.61-1.686V3.5c0-.76.258-1.325.61-1.686zM15.207 13.414l2.42 2.42-12.018 6.94 9.598-9.36zM15.207 10.586L5.609 1.226 17.627 8.166l-2.42 2.42zM16.621 12l2.828-2.828 2.378 1.373c.677.391.677 1.031 0 1.422l-2.378 1.373L16.621 12z" />
                </svg>
                <div className="text-left leading-none">
                  <div className="text-[8px] uppercase tracking-wider text-neutral-400">GET IT ON</div>
                  <div className="text-xs font-bold font-sans">Google Play</div>
                </div>
              </button>

              {/* Apple App Store Badge */}
              <button
                onClick={() => setDownloadModalOpen('Apple App Store')}
                className="flex-1 py-2.5 px-3 rounded-xl bg-black text-white hover:bg-neutral-800 border border-neutral-700 flex items-center justify-center gap-2 shadow-md transition-all active:scale-95"
              >
                {/* Apple SVG */}
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.37c.62-.75 1.04-1.8 0.92-2.85-.9.04-1.99.6-2.64 1.35-.58.65-1.09 1.72-.95 2.74 1.01.08 2.05-.49 2.67-1.24z" />
                </svg>
                <div className="text-left leading-none">
                  <div className="text-[8px] uppercase tracking-wider text-neutral-400">Download on the</div>
                  <div className="text-xs font-bold font-sans">App Store</div>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Banner: SPONSORED BY ALOHA GROUP OF COMPANIES & INQUIRIES */}
        <div className="mt-14 pt-8 border-t border-[#e2d8c3] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0e2c22] flex items-center justify-center text-[#f6be3c]">
              <svg className="w-5 h-5" viewBox="0 0 100 100" fill="none">
                <path d="M10 65 C 30 40, 50 80, 90 50" stroke="#f6be3c" strokeWidth="12" strokeLinecap="round" />
                <path d="M15 45 C 35 25, 55 60, 85 35" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div className="text-[9px] uppercase tracking-widest font-bold text-[#62776d]">
                SPONSORED BY
              </div>
              <div className="font-display font-extrabold text-sm sm:text-base text-[#0e2c22]">
                ALOHA GROUP OF COMPANIES
              </div>
            </div>
          </div>

          {/* Direct Aloha Inquiries Contact CTA */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#f0e8d5] border border-[#dccfae] text-xs font-mono text-[#0e2c22]">
              <Mail className="w-3.5 h-3.5 text-[#b38b3a]" />
              <span className="font-bold">{OFFICIAL_INQUIRIES_EMAIL}</span>
              <button
                onClick={handleCopyEmail}
                className="p-0.5 text-[#62776d] hover:text-[#0e2c22] transition-colors cursor-pointer"
                title="Copy Email Address"
              >
                {copiedEmail ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            {onOpenInquiryModal && (
              <button
                onClick={() => onOpenInquiryModal('ALOHA Partnership')}
                className="px-4 py-1.5 rounded-xl bg-[#0e2c22] hover:bg-[#153e31] text-[#faf8f3] text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#f6be3c]" />
                <span>Partner Inquiries</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* App Store Notification Modal */}
      {downloadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e2c22] border border-[#d4af37]/60 rounded-3xl max-w-sm w-full p-6 text-center text-[#faf8f3] shadow-2xl animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-[#f6be3c] text-[#0e2c22] flex items-center justify-center text-2xl mx-auto mb-3">
              📱
            </div>
            <h4 className="font-display font-bold text-lg text-[#faf8f3]">
              {downloadModalOpen} Release
            </h4>
            <p className="text-xs text-[#a3bdae] mt-2 mb-4 leading-relaxed">
              Muslim Habibi is currently in early VIP beta! You can launch and use the full live web application right now or claim your VIP code for zero-cost store release.
            </p>
            <div className="space-y-2">
              <button
                onClick={() => {
                  setDownloadModalOpen(null);
                  onOpenLiveAppModal();
                }}
                className="w-full py-2.5 rounded-xl font-bold text-xs text-[#0b1411] bg-gradient-to-r from-[#edd382] to-[#d4af37]"
              >
                Launch Live App Now
              </button>
              <button
                onClick={() => setDownloadModalOpen(null)}
                className="w-full py-2 rounded-xl text-xs text-[#8fa89b] hover:text-[#faf8f3]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
