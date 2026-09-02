import React, { useState, useRef } from 'react';
import { BookOpen, Heart, Sparkles, Play, Pause, Volume2, Share2, Check, RefreshCw, Bookmark, Award, Sun } from 'lucide-react';
import { QURAN_REMINDERS, HADITH_COLLECTION, SUPPLICATIONS_LIST } from '../data/islamicData';
import { QuranAyah, HadithItem, SupplicationItem } from '../types';
import { sereneAudio } from '../utils/audioPlayer';
import { DailyWisdom } from './DailyWisdom';

export const QuranHadithDuaSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'wisdom' | 'quran' | 'duas' | 'hadith'>('wisdom');
  const [currentAyahIndex, setCurrentAyahIndex] = useState<number>(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [selectedDuaCategory, setSelectedDuaCategory] = useState<string>('All');
  const [selectedHadithCategory, setSelectedHadithCategory] = useState<string>('All');
  const [duaCounters, setDuaCounters] = useState<Record<string, number>>({});
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentAyah: QuranAyah = QURAN_REMINDERS[currentAyahIndex];

  const toggleAyahAudio = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(currentAyah.audioUrl);
      audioRef.current.onended = () => setIsPlayingAudio(false);
      audioRef.current.onerror = () => {
        setIsPlayingAudio(false);
        sereneAudio.playClickSound();
      };
    }

    if (isPlayingAudio) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioRef.current.src = currentAyah.audioUrl || '';
      audioRef.current.play().catch(() => {
        // Fallback
      });
      setIsPlayingAudio(true);
    }
  };

  const handleNextAyah = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    }
    setCurrentAyahIndex((prev) => (prev + 1) % QURAN_REMINDERS.length);
  };

  const handleDuaCounter = (duaId: string, maxCount: number) => {
    sereneAudio.playClickSound();
    setDuaCounters((prev) => {
      const current = prev[duaId] || 0;
      const next = current >= maxCount ? 0 : current + 1;
      return { ...prev, [duaId]: next };
    });
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Filtered Duas
  const filteredDuas = selectedDuaCategory === 'All'
    ? SUPPLICATIONS_LIST
    : SUPPLICATIONS_LIST.filter((d) => d.category === selectedDuaCategory);

  // Filtered Hadiths
  const filteredHadiths = selectedHadithCategory === 'All'
    ? HADITH_COLLECTION
    : HADITH_COLLECTION.filter((h) => h.category === selectedHadithCategory);

  const duaCategories = ['All', 'Morning & Evening', 'For Distress & Sorrow', 'For Guidance & Decision (Istikhara)', 'For Parents & Family'];
  const hadithCategories = ['All', 'Anxiety & Peace', 'Patience & Trials', 'Gratitude', 'Good Character', 'Seeking Knowledge'];

  return (
    <section id="quran-duas" className="py-20 bg-[#091310] relative overflow-hidden border-t border-[#1a352a]">
      {/* Background glow */}
      <div className="absolute bottom-10 right-10 w-96 h-96 bg-[#2d5a47]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#142a20] border border-[#26533f] text-xs font-semibold text-[#85e3b3] mb-3">
            <BookOpen className="w-3.5 h-3.5" />
            <span>DIVINE GUIDANCE</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f8f6] tracking-tight mb-2">
            Quran, Duas & Hadiths
          </h2>
          <p className="text-xs sm:text-sm text-[#9cb5a8]">
            Explore daily ayahs with audio recitation, categorized supplications, and prophetic wisdom.
          </p>

          {/* Tab Navigation */}
          <div className="inline-flex flex-wrap items-center justify-center p-1 rounded-2xl bg-[#0e1e17] border border-[#214736] mt-4 gap-1">
            <button
              id="tab-daily-wisdom"
              onClick={() => setActiveTab('wisdom')}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'wisdom'
                  ? 'bg-gradient-to-r from-[#0A2540] to-[#1E40AF] text-[#93C5FD] shadow-md border border-[#93C5FD]/40'
                  : 'text-[#8fa89b] hover:text-[#e8eee9]'
              }`}
            >
              <Sun className="w-4 h-4 text-[#DFB15B]" />
              <span>Daily Wisdom</span>
            </button>
            <button
              id="tab-quran-reminders"
              onClick={() => setActiveTab('quran')}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'quran'
                  ? 'bg-[#1b4332] text-[#85e3b3] shadow-md border border-[#34d399]/40'
                  : 'text-[#8fa89b] hover:text-[#e8eee9]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Daily Quran</span>
            </button>
            <button
              id="tab-supplications-duas"
              onClick={() => setActiveTab('duas')}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'duas'
                  ? 'bg-[#1b4332] text-[#85e3b3] shadow-md border border-[#34d399]/40'
                  : 'text-[#8fa89b] hover:text-[#e8eee9]'
              }`}
            >
              <Heart className="w-4 h-4" />
              <span>Duas for All Reasons</span>
            </button>
            <button
              id="tab-hadith-wisdom"
              onClick={() => setActiveTab('hadith')}
              className={`px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 ${
                activeTab === 'hadith'
                  ? 'bg-[#1b4332] text-[#85e3b3] shadow-md border border-[#34d399]/40'
                  : 'text-[#8fa89b] hover:text-[#e8eee9]'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>Prophetic Hadiths</span>
            </button>
          </div>
        </div>

        {/* TAB 0: DAILY WISDOM COMPONENT (BLUE, WHITE & CREAM PALETTE) */}
        {activeTab === 'wisdom' && (
          <div className="max-w-4xl mx-auto animate-in fade-in zoom-in-95 duration-300">
            <DailyWisdom />
          </div>
        )}

        {/* TAB 1: DAILY QURAN */}
        {activeTab === 'quran' && (
          <div className="max-w-4xl mx-auto animate-in fade-in zoom-in-95 duration-300">
            <div className="rounded-3xl bg-[#0e1d17] border border-[#234b38] p-6 sm:p-10 shadow-2xl relative overflow-hidden">
              {/* Top metadata pill */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#1b3b2d]">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[#1a382c] border border-[#2d5f49] flex items-center justify-center font-bold text-xs text-[#d4af37]">
                    {currentAyah.surahNumber}:{currentAyah.ayahNumber}
                  </span>
                  <div>
                    <h4 className="text-base font-bold text-[#f5f8f6]">
                      Surah {currentAyah.surahName} ({currentAyah.surahNameArabic})
                    </h4>
                    <span className="text-xs text-[#85e3b3] font-medium">{currentAyah.theme}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="ayah-audio-play-btn"
                    onClick={toggleAyahAudio}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all border ${
                      isPlayingAudio
                        ? 'bg-[#d4af37] text-[#0b1411] border-[#fce09b] animate-pulse'
                        : 'bg-[#18362a] text-[#85e3b3] border-[#2c5f49] hover:bg-[#224b3b]'
                    }`}
                  >
                    {isPlayingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
                    <span>{isPlayingAudio ? 'Listening...' : 'Recitation'}</span>
                  </button>

                  <button
                    onClick={handleNextAyah}
                    className="p-2 rounded-xl bg-[#142820] hover:bg-[#1f3d31] text-[#c4d6cb] border border-[#234939] transition-colors"
                    title="Next Daily Ayah"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => copyToClipboard(`${currentAyah.arabicText}\n\n"${currentAyah.translation}" — Surah ${currentAyah.surahName} (${currentAyah.surahNumber}:${currentAyah.ayahNumber})`, 'ayah')}
                    className="p-2 rounded-xl bg-[#142820] hover:bg-[#1f3d31] text-[#c4d6cb] border border-[#234939] transition-colors"
                    title="Copy Ayah"
                  >
                    {copiedText === 'ayah' ? <Check className="w-4 h-4 text-[#34d399]" /> : <Share2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Arabic Verse Display */}
              <div className="py-8 text-center sm:text-right">
                <p className="font-arabic text-3xl sm:text-4xl lg:text-5xl text-[#f3f7f4] leading-[2.2] tracking-wide dir-rtl select-text">
                  {currentAyah.arabicText}
                </p>
              </div>

              {/* Transliteration & English Translation */}
              <div className="space-y-4 pt-4 border-t border-[#1a382c]">
                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#8fa89b] mb-1">
                    Transliteration
                  </div>
                  <p className="text-xs sm:text-sm text-[#a8c2b5] italic">
                    "{currentAyah.transliteration}"
                  </p>
                </div>

                <div>
                  <div className="text-[11px] font-mono uppercase tracking-wider text-[#d4af37] mb-1">
                    Translation (Clear Meaning)
                  </div>
                  <p className="text-base sm:text-lg text-[#e8eee9] font-medium leading-relaxed">
                    “{currentAyah.translation}”
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#091511] border border-[#1e3c2f] mt-4">
                  <div className="text-xs font-semibold text-[#85e3b3] flex items-center gap-1.5 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-[#d4af37]" />
                    <span>Reflection & Tafsir Wisdom</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#9cb5a8] leading-relaxed">
                    {currentAyah.tafsirSummary}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: DUAS FOR ALL REASONS */}
        {activeTab === 'duas' && (
          <div className="animate-in fade-in zoom-in-95 duration-300 space-y-6">
            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {duaCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedDuaCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                    selectedDuaCategory === cat
                      ? 'bg-[#2d5f49] text-[#e8f7ee] font-semibold border border-[#34d399]/40'
                      : 'bg-[#0e1d17] text-[#8fa89b] hover:text-[#e8eee9] border border-[#1e3b2f]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Duas Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredDuas.map((dua) => {
                const count = duaCounters[dua.id] || 0;
                const isCompleted = count >= dua.repeatCount;

                return (
                  <div
                    key={dua.id}
                    id={`dua-card-${dua.id}`}
                    className="p-5 sm:p-6 rounded-2xl bg-[#0e1d17] border border-[#224738] hover:border-[#2f634c] transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="px-2.5 py-1 rounded-lg bg-[#163124] text-[#85e3b3] text-[10px] font-semibold border border-[#27533f]">
                          {dua.category}
                        </span>
                        <span className="text-[11px] text-[#8fa89b] font-mono">
                          Target: {dua.repeatCount}x
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-[#f5f8f6] mb-3">
                        {dua.title}
                      </h4>

                      <div className="p-4 rounded-xl bg-[#091511] border border-[#1c382b] text-right mb-4">
                        <p className="font-arabic text-xl sm:text-2xl text-[#dfb15b] leading-loose dir-rtl">
                          {dua.arabic}
                        </p>
                      </div>

                      <p className="text-xs text-[#a3bdae] italic mb-2">
                        {dua.transliteration}
                      </p>

                      <p className="text-xs sm:text-sm text-[#e8eee9] leading-relaxed mb-4">
                        “{dua.translation}”
                      </p>

                      <div className="p-3 rounded-xl bg-[#12241c] border border-[#1f3f30] text-xs text-[#8fa89b] mb-4">
                        <strong className="text-[#85e3b3] block mb-0.5">Spiritual Benefit:</strong>
                        {dua.benefit}
                      </div>
                    </div>

                    {/* Bottom Action Strip & Interactive Counter */}
                    <div className="pt-4 border-t border-[#1a382c] flex items-center justify-between">
                      <span className="text-[10px] text-[#6a8779] font-mono">
                        {dua.reference}
                      </span>

                      <button
                        onClick={() => handleDuaCounter(dua.id, dua.repeatCount)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                          isCompleted
                            ? 'bg-[#1b4332] text-[#34d399] border border-[#34d399]/40'
                            : 'bg-[#18362a] text-[#d4af37] hover:bg-[#244f3e] border border-[#2b5945]'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          {isCompleted ? '✓ Completed' : `Recited: ${count} / ${dua.repeatCount}`}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: HADITHS */}
        {activeTab === 'hadith' && (
          <div className="animate-in fade-in zoom-in-95 duration-300 space-y-6">
            <div className="flex flex-wrap items-center justify-center gap-2">
              {hadithCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedHadithCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                    selectedHadithCategory === cat
                      ? 'bg-[#2d5f49] text-[#e8f7ee] font-semibold border border-[#34d399]/40'
                      : 'bg-[#0e1d17] text-[#8fa89b] hover:text-[#e8eee9] border border-[#1e3b2f]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredHadiths.map((h) => (
                <div
                  key={h.id}
                  id={`hadith-card-${h.id}`}
                  className="p-5 sm:p-6 rounded-2xl bg-[#0e1d17] border border-[#224738] hover:border-[#2f634c] transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="px-2.5 py-1 rounded-lg bg-[#173024] text-[#85e3b3] text-[10px] font-semibold border border-[#26533f]">
                        {h.category}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-[#1b3d2f] text-[#d4af37] text-[10px] font-bold">
                        {h.grade}
                      </span>
                    </div>

                    <h4 className="text-base font-bold text-[#f5f8f6] mb-3">
                      {h.title}
                    </h4>

                    <div className="p-3.5 rounded-xl bg-[#091511] border border-[#1c382b] text-right mb-4">
                      <p className="font-arabic text-lg text-[#dfb15b] leading-loose dir-rtl">
                        {h.arabic}
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-[#e8eee9] leading-relaxed mb-4">
                      “{h.english}”
                    </p>

                    <div className="p-3 rounded-xl bg-[#142820] border border-[#204434] text-xs text-[#9cb5a8] mb-4">
                      <strong className="text-[#85e3b3] block mb-0.5">Practical Daily Action:</strong>
                      {h.practicalAction}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#1a382c] flex items-center justify-between text-[11px] text-[#8fa89b]">
                    <span>{h.narrator}</span>
                    <span className="font-mono text-[#6a8779]">{h.source}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
