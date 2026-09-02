import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Moon,
  Sparkles,
  Download,
  Check,
  Gift,
  ExternalLink,
  ArrowRight,
  Mail,
  MessageSquare,
  Copy,
  BookOpen,
  Sun,
  Flame,
  ChevronLeft,
  ChevronRight,
  Heart,
  Share2,
  Volume2,
  Clock,
  Compass,
} from 'lucide-react';
import { VipPass } from '../types';
import { sereneAudio } from '../utils/audioPlayer';
import { OFFICIAL_INQUIRIES_EMAIL } from '../lib/firebase';
import {
  getHijriDate,
  getWhiteDaysSchedule,
  DAILY_TEACHINGS,
  getDailyTeaching,
  DailyIslamicTeaching,
  WhiteDayCard,
} from '../utils/hijriCalendar';

interface AlohaSanctuaryThemeProps {
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  onOpenInquiryModal?: (category?: string, tab?: 'send' | 'inbox') => void;
  vipPass: VipPass | null;
}

export const AlohaSanctuaryTheme: React.FC<AlohaSanctuaryThemeProps> = ({
  onOpenVipModal,
  onOpenLiveAppModal,
  onOpenInquiryModal,
  vipPass,
}) => {
  // Current Live Hijri Calculation
  const [hijriInfo, setHijriInfo] = useState(() => getHijriDate(new Date()));
  const [whiteDaysCards, setWhiteDaysCards] = useState<WhiteDayCard[]>(() => getWhiteDaysSchedule(new Date()));
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  
  // Teaching Rotation State (everyday a new teaching)
  const [currentTeachingIndex, setCurrentTeachingIndex] = useState<number>(() => {
    const todayTeaching = getDailyTeaching(new Date());
    const idx = DAILY_TEACHINGS.findIndex((t) => t.id === todayTeaching.id);
    return idx !== -1 ? idx : 0;
  });

  // Display Mode
  const [viewMode, setViewMode] = useState<'auto' | 'dailyTeaching' | 'whiteDays'>(() => {
    const initialHijri = getHijriDate(new Date());
    return initialHijri.whiteDaysPeriodActive ? 'whiteDays' : 'dailyTeaching';
  });

  const [downloadModalOpen, setDownloadModalOpen] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);
  const [copiedTeaching, setCopiedTeaching] = useState<boolean>(false);
  const [isPlayingDua, setIsPlayingDua] = useState<boolean>(false);
  const [fastingPledged, setFastingPledged] = useState<boolean>(false);

  useEffect(() => {
    const info = getHijriDate(new Date());
    setHijriInfo(info);
    setWhiteDaysCards(getWhiteDaysSchedule(new Date()));
  }, []);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(OFFICIAL_INQUIRIES_EMAIL);
    setCopiedEmail(true);
    sereneAudio.playClickSound();
    setTimeout(() => setCopiedEmail(false), 3000);
  };

  const activeTeaching: DailyIslamicTeaching = DAILY_TEACHINGS[currentTeachingIndex] || DAILY_TEACHINGS[0];
  const activeWhiteDay = whiteDaysCards[selectedDayIndex] || whiteDaysCards[0];

  const handleCopyDailyTeaching = () => {
    const text = `📖 Daily Islamic Teaching: ${activeTeaching.title} (${activeTeaching.titleArabic})\n\n` +
      `✨ Qur'an: "${activeTeaching.quranAyah.translation}" (${activeTeaching.quranAyah.reference})\n` +
      `🕊️ Hadith: "${activeTeaching.hadith.translation}" - ${activeTeaching.hadith.source}\n` +
      `💡 Action of the Day: ${activeTeaching.practicalAction}\n\n` +
      `🤲 Daily Dua: ${activeTeaching.dailyDua.arabic} - ${activeTeaching.dailyDua.translation}\n\n` +
      `Shared from Muslim Habibi • ALOHA Sanctuary`;
    
    navigator.clipboard.writeText(text);
    setCopiedTeaching(true);
    sereneAudio.playClickSound();
    setTimeout(() => setCopiedTeaching(false), 3000);
  };

  const handlePlayDuaChime = () => {
    setIsPlayingDua(true);
    sereneAudio.playPrayerChime();
    setTimeout(() => setIsPlayingDua(false), 2500);
  };

  const handleNextTeaching = () => {
    sereneAudio.playClickSound();
    setCurrentTeachingIndex((prev) => (prev + 1) % DAILY_TEACHINGS.length);
  };

  const handlePrevTeaching = () => {
    sereneAudio.playClickSound();
    setCurrentTeachingIndex((prev) => (prev - 1 + DAILY_TEACHINGS.length) % DAILY_TEACHINGS.length);
  };

  const handleJumpToTodayTeaching = () => {
    sereneAudio.playClickSound();
    const today = getDailyTeaching(new Date());
    const idx = DAILY_TEACHINGS.findIndex((t) => t.id === today.id);
    if (idx !== -1) setCurrentTeachingIndex(idx);
  };

  const isDisplayingWhiteDays = viewMode === 'whiteDays' || (viewMode === 'auto' && hijriInfo.whiteDaysPeriodActive);

  return (
    <section id="aloha-calendar-theme" className="py-16 sm:py-24 bg-[#F5EFEB] text-[#0A2540] relative overflow-hidden border-y border-[#0A2540]/10">
      {/* Background Subtle Geometric Watermark */}
      <div className="absolute inset-0 opacity-30 pointer-events-none bg-[radial-gradient(#2563eb_1px,transparent_1px)] [background-size:24px_24px]" />
      
      {/* Divine Radiant Glow in Royal Sapphire and Warm Cream */}
      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-gradient-to-b from-[#2563EB]/15 via-[#0A2540]/10 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Decorative Hanging Lanterns on Top Right in Blue & White */}
      <div className="absolute top-0 right-4 sm:right-16 flex items-start gap-4 sm:gap-6 pointer-events-none z-10 opacity-75 sm:opacity-90">
        <div className="flex flex-col items-center animate-bounce-slow">
          <div className="w-[1.5px] h-12 sm:h-20 bg-gradient-to-b from-[#0A2540] to-[#2563EB]" />
          <div className="text-xl sm:text-2xl text-[#2563EB] drop-shadow-[0_4px_8px_rgba(37,99,235,0.4)]">
            🏮
          </div>
        </div>
        <div className="flex flex-col items-center animate-pulse" style={{ animationDuration: '4s' }}>
          <div className="w-[1.5px] h-20 sm:h-32 bg-gradient-to-b from-[#0A2540] to-[#2563EB]" />
          <div className="text-2xl sm:text-3xl text-[#1E40AF] drop-shadow-[0_4px_10px_rgba(30,64,175,0.5)]">
            🏮
          </div>
        </div>
        <div className="flex flex-col items-center">
          <div className="w-[1.5px] h-16 sm:h-24 bg-gradient-to-b from-[#0A2540] to-[#2563EB]" />
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#0A2540]/20 flex items-center justify-center text-[#2563EB] bg-white shadow-sm text-xs sm:text-sm">
            🌙
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Top Header: ALOHA Group of Companies Logo & Callout */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#0A2540]/10">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#0A2540] to-[#1E40AF] p-2 flex items-center justify-center shadow-md shadow-[#0A2540]/20">
              <svg className="w-7 h-7 text-[#93C5FD]" viewBox="0 0 100 100" fill="none">
                <path d="M10 65 C 30 40, 50 80, 90 50" stroke="#93c5fd" strokeWidth="12" strokeLinecap="round" />
                <path d="M15 45 C 35 25, 55 60, 85 35" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" opacity="0.9" />
                <path d="M25 30 C 45 15, 65 40, 80 25" stroke="#3b82f6" strokeWidth="6" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div className="font-display font-extrabold text-lg sm:text-xl tracking-wider text-[#0A2540]">
                ALOHA
              </div>
              <div className="text-[10px] sm:text-xs tracking-[0.2em] font-bold text-[#475569] uppercase">
                Group of Companies
              </div>
            </div>
          </div>

          {/* Current Live Hijri Date Pill */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#0A2540]/15 text-xs font-semibold text-[#0A2540] shadow-sm">
              <Moon className="w-3.5 h-3.5 text-[#2563EB]" />
              <span className="font-bold">{hijriInfo.formattedHijri}</span>
              <span className="text-[#1E40AF] font-arabic text-sm">({hijriInfo.hijriMonthNameArabic})</span>
            </div>

            {hijriInfo.whiteDaysPeriodActive ? (
              <span className="px-3 py-1 rounded-full bg-[#2563EB]/10 border border-[#2563EB]/30 text-[#1D4ED8] text-xs font-bold flex items-center gap-1.5 animate-pulse">
                <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>White Days Fasting Active (13, 14, 15)</span>
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-white border border-[#0A2540]/15 text-[#0A2540] text-xs font-semibold flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>Daily Wisdom Active</span>
              </span>
            )}
          </div>
        </div>

        {/* View Switcher / Mode Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 pb-2">
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="font-arabic text-3xl sm:text-4xl lg:text-5xl text-[#0A2540] leading-tight font-bold">
              التقويم الإسلامي
            </h2>
            <div className="flex items-center justify-center sm:justify-start gap-2 text-[#2563EB]">
              <span className="text-xs">◆◆</span>
              <span className="font-display tracking-[0.22em] text-xs sm:text-sm font-bold uppercase text-[#0A2540]">
                {isDisplayingWhiteDays ? 'ISLAMIC CALENDAR • WHITE DAYS FASTING' : 'ISLAMIC CALENDAR • DAILY TEACHING'}
              </span>
              <span className="text-xs">◆◆</span>
            </div>
          </div>

          {/* Interactive Mode Toggle in Blue, White & Cream */}
          <div className="flex items-center p-1 rounded-2xl bg-white border border-[#0A2540]/15 shadow-sm">
            <button
              onClick={() => {
                setViewMode('dailyTeaching');
                sereneAudio.playClickSound();
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                !isDisplayingWhiteDays
                  ? 'bg-[#0A2540] text-white shadow-md'
                  : 'text-[#475569] hover:text-[#0A2540]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Daily Teaching</span>
            </button>

            <button
              onClick={() => {
                setViewMode('whiteDays');
                sereneAudio.playClickSound();
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                isDisplayingWhiteDays
                  ? 'bg-[#0A2540] text-white shadow-md'
                  : 'text-[#475569] hover:text-[#0A2540]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>White Days Schedule</span>
            </button>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start pt-6">
          
          <div className="lg:col-span-7 space-y-6">
            {isDisplayingWhiteDays ? (
              <div className="space-y-6 animate-in fade-in duration-300">
                {/* White Days Banner Callout */}
                <div className="p-4 rounded-2xl bg-white border border-[#0A2540]/15 shadow-sm flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#0A2540] text-white flex items-center justify-center text-lg flex-shrink-0 shadow-sm">
                      🌕
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-sm text-[#0A2540]">
                        Ayyam al-Beed • The Luminous White Days
                      </h3>
                      <p className="text-xs text-[#475569] leading-tight">
                        Fasting the 13th, 14th, & 15th of the lunar month carries the reward of continuous fasting.
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-[#0A2540] text-[#93C5FD] whitespace-nowrap">
                    13-14-15 {hijriInfo.hijriMonthName.toUpperCase()}
                  </span>
                </div>

                {/* 3 Interactive Date Cards */}
                <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                  {whiteDaysCards.map((day, idx) => {
                    const isSelected = selectedDayIndex === idx;
                    return (
                      <div
                        key={day.hijriDay}
                        id={`calendar-card-${idx}`}
                        onClick={() => {
                          sereneAudio.playClickSound();
                          setSelectedDayIndex(idx);
                        }}
                        className={`rounded-2xl p-3 sm:p-5 text-center transition-all cursor-pointer relative shadow-md ${
                          isSelected
                            ? 'bg-white border-2 border-[#2563EB] shadow-xl shadow-[#2563EB]/15 transform -translate-y-1'
                            : 'bg-white/80 border border-[#0A2540]/10 hover:bg-white hover:border-[#2563EB]/40'
                        }`}
                      >
                        {day.isToday && (
                          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-[#0A2540] text-white text-[9px] font-bold uppercase tracking-wider shadow-sm">
                            TODAY
                          </span>
                        )}
                        {!day.isToday && isSelected && (
                          <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[#2563EB] text-white text-[9px] font-bold uppercase tracking-wider">
                            Active
                          </span>
                        )}

                        <div className="text-[10px] sm:text-xs font-bold text-[#2563EB] tracking-wider mb-1">
                          {day.dayName}
                        </div>

                        <div className="font-display text-3xl sm:text-5xl font-extrabold text-[#0A2540] my-0.5">
                          {day.gregorianDay}
                        </div>

                        <div className="text-[9px] sm:text-xs font-bold text-[#0A2540] tracking-wide mb-2">
                          {day.gregorianMonth}
                        </div>

                        <div className="w-8 h-[1.5px] bg-[#2563EB]/40 mx-auto my-2" />

                        <div className="font-display font-extrabold text-sm sm:text-base text-[#0A2540]">
                          {day.hijriDay}
                        </div>

                        <div className="text-[8px] sm:text-[10px] font-medium text-[#64748B] tracking-tight leading-tight uppercase">
                          {day.hijriMonth}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Selected Day Ayah & Hadith Focus */}
                <div className="p-6 rounded-3xl bg-white border border-[#0A2540]/15 shadow-sm space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-[#0A2540]/10 pb-3">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#2563EB] uppercase tracking-wider">
                      <Sparkles className="w-4 h-4 text-[#2563EB]" />
                      <span>{activeWhiteDay.fastingIntention}</span>
                    </div>

                    <button
                      onClick={() => {
                        setFastingPledged(!fastingPledged);
                        sereneAudio.playClickSound();
                      }}
                      className={`px-3 py-1 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                        fastingPledged
                          ? 'bg-[#0A2540] text-white shadow-sm'
                          : 'bg-[#F5EFEB] hover:bg-[#EAE2D5] text-[#0A2540] border border-[#0A2540]/15'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{fastingPledged ? 'Fasting Intention Recorded' : 'I Intend to Fast'}</span>
                    </button>
                  </div>

                  <div className="text-center space-y-1.5 py-1">
                    <p className="font-serif italic text-base sm:text-lg text-[#0A2540] leading-relaxed max-w-xl mx-auto">
                      “{activeWhiteDay.focusAyah.split('(')[0]}”
                    </p>
                    <div className="font-display font-bold text-xs text-[#2563EB] tracking-wider">
                      {activeWhiteDay.focusAyah.includes('(') ? `(${activeWhiteDay.focusAyah.split('(')[1]}` : "(Qur'an Focus)"}
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F5EFEB] border border-[#0A2540]/10 text-xs text-[#0A2540] leading-relaxed flex items-start gap-2.5">
                    <Moon className="w-4 h-4 text-[#2563EB] flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#0A2540]">Prophetic Sunnah: </strong>
                      <span>{activeWhiteDay.hadith}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5 animate-in fade-in duration-300">
                <div className="p-6 sm:p-7 rounded-3xl bg-white border border-[#0A2540]/15 shadow-md space-y-5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-[#2563EB]/10 to-transparent rounded-bl-full pointer-events-none" />

                  {/* Top Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#0A2540]/10 pb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{activeTeaching.themeIcon}</span>
                      <div>
                        <span className="text-[10px] uppercase tracking-widest font-extrabold text-[#2563EB] block">
                          DAILY ISLAMIC WISDOM • DAY {activeTeaching.dayNumber}
                        </span>
                        <span className="text-xs font-bold text-[#0A2540]">
                          {activeTeaching.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={handlePrevTeaching}
                        className="p-1.5 rounded-xl bg-[#F5EFEB] hover:bg-[#EAE2D5] text-[#0A2540] border border-[#0A2540]/10 transition-colors cursor-pointer"
                        title="Previous Teaching"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>

                      <button
                        onClick={handleJumpToTodayTeaching}
                        className="px-2.5 py-1 rounded-xl bg-[#0A2540] hover:bg-[#1E40AF] text-white text-[11px] font-bold shadow-sm transition-colors cursor-pointer"
                        title="Reset to Today's Teaching"
                      >
                        Today
                      </button>

                      <button
                        onClick={handleNextTeaching}
                        className="p-1.5 rounded-xl bg-[#F5EFEB] hover:bg-[#EAE2D5] text-[#0A2540] border border-[#0A2540]/10 transition-colors cursor-pointer"
                        title="Next Teaching"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-display font-extrabold text-xl sm:text-2xl text-[#0A2540] tracking-tight">
                      {activeTeaching.title}
                    </h3>
                    <p className="font-arabic text-xl sm:text-2xl text-[#2563EB] leading-relaxed font-bold">
                      {activeTeaching.titleArabic}
                    </p>
                  </div>

                  {/* Quran Ayah Section */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-[#F5EFEB] border border-[#0A2540]/10 space-y-3">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#2563EB]">
                      <span className="flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span>DIVINE REVELATION</span>
                      </span>
                      <span className="font-mono text-[#0A2540] bg-white px-2 py-0.5 rounded-md border border-[#0A2540]/10">
                        {activeTeaching.quranAyah.reference}
                      </span>
                    </div>

                    <p className="font-arabic text-right text-lg sm:text-xl text-[#0A2540] leading-loose font-bold">
                      {activeTeaching.quranAyah.arabic}
                    </p>

                    <p className="font-serif italic text-xs sm:text-sm text-[#475569] leading-relaxed border-t border-[#0A2540]/10 pt-2.5">
                      “{activeTeaching.quranAyah.translation}”
                    </p>
                  </div>

                  {/* Hadith Section */}
                  <div className="p-4 rounded-2xl bg-white border border-[#0A2540]/15 space-y-2 text-xs shadow-sm">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#1D4ED8]">
                      <span className="flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span>PROPHETIC HADITH</span>
                      </span>
                      <span className="text-[#64748B]">{activeTeaching.hadith.narrator}</span>
                    </div>

                    {activeTeaching.hadith.arabic && (
                      <p className="font-arabic text-right text-base text-[#0A2540] leading-relaxed font-bold">
                        {activeTeaching.hadith.arabic}
                      </p>
                    )}

                    <p className="text-[#0A2540] font-medium leading-relaxed">
                      “{activeTeaching.hadith.translation}”
                    </p>

                    <div className="text-[10px] text-[#64748B] font-mono">
                      Source: {activeTeaching.hadith.source}
                    </div>
                  </div>

                  {/* Practical Action */}
                  <div className="p-4 rounded-2xl bg-[#F5EFEB] border border-[#0A2540]/15 flex items-start gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#0A2540] text-white flex items-center justify-center text-sm flex-shrink-0 mt-0.5 shadow-sm">
                      💡
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-[11px] uppercase tracking-wider font-extrabold text-[#2563EB]">
                        Action of the Day
                      </div>
                      <p className="text-xs text-[#0A2540] leading-relaxed font-medium">
                        {activeTeaching.practicalAction}
                      </p>
                    </div>
                  </div>

                  {/* Daily Dua */}
                  <div className="p-4 rounded-2xl bg-white border border-[#0A2540]/15 space-y-2 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#2563EB] flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5 text-[#2563EB]" />
                        <span>DAILY SUPPLICATION (DUA)</span>
                      </span>

                      <button
                        onClick={handlePlayDuaChime}
                        className={`p-1 rounded-lg text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                          isPlayingDua ? 'bg-[#0A2540] text-white' : 'text-[#475569] hover:text-[#0A2540]'
                        }`}
                        title="Play contemplative chime"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span className="text-[10px]">{isPlayingDua ? 'Chiming...' : 'Chime'}</span>
                      </button>
                    </div>

                    <p className="font-arabic text-right text-base text-[#0A2540] leading-relaxed font-bold">
                      {activeTeaching.dailyDua.arabic}
                    </p>
                    <p className="text-[11px] text-[#2563EB] font-mono italic">
                      {activeTeaching.dailyDua.transliteration}
                    </p>
                    <p className="text-xs text-[#475569] italic">
                      "{activeTeaching.dailyDua.translation}"
                    </p>
                  </div>

                  {/* Teaching Card Bottom Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      onClick={handleCopyDailyTeaching}
                      className="px-4 py-2 rounded-xl bg-[#F5EFEB] hover:bg-[#EAE2D5] text-[#0A2540] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {copiedTeaching ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#2563EB]" />
                          <span>Copied Wisdom!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3.5 h-3.5 text-[#2563EB]" />
                          <span>Share Daily Teaching</span>
                        </>
                      )}
                    </button>

                    <div className="text-[11px] text-[#64748B] font-medium flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
                      <span>Refreshes Daily with the Dawn Fajr</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Action Bar in Blue, White & Cream */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                id="calendar-claim-vip-btn"
                onClick={onOpenVipModal}
                className="px-6 py-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-[#0A2540] via-[#1E40AF] to-[#2563EB] hover:from-[#133758] hover:to-[#3B82F6] shadow-md shadow-[#0A2540]/20 flex items-center gap-2 transition-all active:scale-98 cursor-pointer"
              >
                <Gift className="w-4 h-4 text-[#93C5FD]" />
                <span>{vipPass ? `VIP Pass Active: ${vipPass.code}` : 'Get Free Lifetime VIP Pass'}</span>
              </button>

              <button
                onClick={onOpenLiveAppModal}
                className="px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm text-[#0A2540] bg-white hover:bg-[#F5EFEB] border border-[#0A2540]/15 flex items-center gap-2 transition-colors cursor-pointer shadow-sm"
              >
                <span>Preview App in Mobile Mode</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#2563EB]" />
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: SMARTPHONE MOCKUP in Blue, White & Cream */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-end">
            <div className="text-center mb-4 space-y-1">
              <div className="font-display text-xs sm:text-sm font-bold tracking-wider text-[#0A2540] uppercase">
                SOON AVAILABLE ON PLAYSTORE OR APP STORE
              </div>
              <div className="flex items-center justify-center gap-2 text-[#2563EB] text-xs">
                <span>---</span>
                <span className="text-[11px] font-semibold">Stay tuned!</span>
                <span>---</span>
              </div>
            </div>

            {/* Realistic iPhone Phone Mockup */}
            <div className="relative w-full max-w-[280px] sm:max-w-[320px] rounded-[42px] p-3 bg-[#0A2540] border-4 border-[#1E40AF] shadow-2xl shadow-[#0A2540]/30 overflow-hidden">
              
              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-5 bg-black rounded-full z-30 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-[#1E40AF] mr-4" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
              </div>

              {/* Screen Canvas in Royal Blue & Cream */}
              <div className="w-full h-[480px] sm:h-[530px] rounded-[34px] bg-[#07192C] relative overflow-hidden flex flex-col justify-between p-6 text-center text-white">
                
                <div className="absolute inset-0 bg-gradient-to-b from-[#0A2540] via-[#0D2847] to-[#05111F] pointer-events-none" />
                <div className="absolute inset-x-0 bottom-0 h-48 bg-[radial-gradient(ellipse_at_bottom,#1E40AF_0%,transparent_70%)] opacity-40 pointer-events-none" />

                <div className="relative z-10 pt-10 flex flex-col items-center">
                  
                  {/* Glowing Royal Blue Icon */}
                  <div className="w-20 h-20 sm:w-22 sm:h-22 rounded-3xl bg-gradient-to-br from-[#2563EB] via-[#1E40AF] to-[#0A2540] p-[2px] shadow-2xl shadow-[#2563EB]/40 mb-4 animate-pulse" style={{ animationDuration: '3s' }}>
                    <div className="w-full h-full bg-[#0A2540] rounded-[22px] flex items-center justify-center relative overflow-hidden">
                      <span className="text-3xl text-white drop-shadow-[0_2px_10px_rgba(59,130,246,0.8)]">
                        🌙
                      </span>
                    </div>
                  </div>

                  <h3 className="font-display font-light text-2xl tracking-wider text-white">
                    muslim
                  </h3>
                  <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-[#60A5FA] -mt-1 tracking-tight drop-shadow-md">
                    habibi
                  </h2>

                  <div className="font-arabic text-xl sm:text-2xl text-white my-4 leading-relaxed font-bold">
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] tracking-[0.3em] font-bold text-[#CBD5E1] uppercase">
                      ALOHA SANCTUARY
                    </div>
                    <div className="text-[10px] tracking-[0.25em] font-semibold text-[#93C5FD] uppercase">
                      SPIRITUAL FOCUS
                    </div>
                  </div>
                </div>

                <div className="relative z-10 pt-4">
                  <button
                    onClick={onOpenLiveAppModal}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#60A5FA] text-white font-bold text-xs shadow-md shadow-[#2563EB]/30 hover:from-[#1D4ED8] transition-all cursor-pointer"
                  >
                    Open Live Deen Hub
                  </button>
                </div>
              </div>
            </div>

            {/* Google Play & App Store Badges */}
            <div className="flex items-center justify-center gap-3 mt-5 w-full max-w-[280px] sm:max-w-[320px]">
              <button
                onClick={() => setDownloadModalOpen('Google Play Store')}
                className="flex-1 py-2.5 px-3 rounded-xl bg-black text-white hover:bg-neutral-800 border border-neutral-700 flex items-center justify-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M3.609 1.814L13.792 12 3.61 22.186c-.352-.361-.61-.926-.61-1.686V3.5c0-.76.258-1.325.61-1.686zM15.207 13.414l2.42 2.42-12.018 6.94 9.598-9.36zM15.207 10.586L5.609 1.226 17.627 8.166l-2.42 2.42zM16.621 12l2.828-2.828 2.378 1.373c.677.391.677 1.031 0 1.422l-2.378 1.373L16.621 12z" />
                </svg>
                <div className="text-left leading-none">
                  <div className="text-[8px] uppercase tracking-wider text-neutral-400">GET IT ON</div>
                  <div className="text-xs font-bold font-sans">Google Play</div>
                </div>
              </button>

              <button
                onClick={() => setDownloadModalOpen('Apple App Store')}
                className="flex-1 py-2.5 px-3 rounded-xl bg-black text-white hover:bg-neutral-800 border border-neutral-700 flex items-center justify-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
              >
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

        {/* Bottom Banner */}
        <div className="mt-14 pt-8 border-t border-[#0A2540]/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#0A2540] flex items-center justify-center text-white">
              <svg className="w-5 h-5" viewBox="0 0 100 100" fill="none">
                <path d="M10 65 C 30 40, 50 80, 90 50" stroke="#93c5fd" strokeWidth="12" strokeLinecap="round" />
                <path d="M15 45 C 35 25, 55 60, 85 35" stroke="#ffffff" strokeWidth="9" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div className="text-[9px] uppercase tracking-widest font-bold text-[#64748B]">
                SPONSORED BY
              </div>
              <div className="font-display font-extrabold text-sm sm:text-base text-[#0A2540]">
                ALOHA GROUP OF COMPANIES
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-[#0A2540]/15 text-xs font-mono text-[#0A2540] shadow-sm">
              <Mail className="w-3.5 h-3.5 text-[#2563EB]" />
              <span className="font-bold">{OFFICIAL_INQUIRIES_EMAIL}</span>
              <button
                onClick={handleCopyEmail}
                className="p-0.5 text-[#64748B] hover:text-[#0A2540] transition-colors cursor-pointer"
                title="Copy Email Address"
              >
                {copiedEmail ? <Check className="w-3.5 h-3.5 text-[#2563EB]" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            {onOpenInquiryModal && (
              <button
                onClick={() => onOpenInquiryModal('ALOHA Partnership', 'send')}
                className="px-4 py-1.5 rounded-xl bg-[#0A2540] hover:bg-[#1E40AF] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5 text-[#93C5FD]" />
                <span>Partner Inquiries</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* App Store Notification Modal */}
      {downloadModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-[#0A2540]/20 rounded-3xl max-w-sm w-full p-6 text-center text-[#0A2540] shadow-2xl animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-2xl bg-[#0A2540] text-white flex items-center justify-center text-2xl mx-auto mb-3">
              📱
            </div>
            <h4 className="font-display font-bold text-lg text-[#0A2540]">
              {downloadModalOpen} Release
            </h4>
            <p className="text-xs text-[#475569] mt-2 mb-4 leading-relaxed">
              Muslim Habibi is currently in early VIP beta! You can launch and use the full live web application right now or claim your VIP code for zero-cost store release.
            </p>
            <div className="space-y-2">
              <button
                onClick={() => {
                  setDownloadModalOpen(null);
                  onOpenLiveAppModal();
                }}
                className="w-full py-2.5 rounded-xl font-bold text-xs text-white bg-gradient-to-r from-[#0A2540] to-[#2563EB] cursor-pointer"
              >
                Launch Live App Now
              </button>
              <button
                onClick={() => setDownloadModalOpen(null)}
                className="w-full py-2 rounded-xl text-xs text-[#64748B] hover:text-[#0A2540] cursor-pointer"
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
