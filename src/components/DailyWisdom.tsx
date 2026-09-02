import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Sparkles,
  RefreshCw,
  Share2,
  Copy,
  Check,
  Bookmark,
  BookmarkCheck,
  Volume2,
  VolumeX,
  ChevronLeft,
  ChevronRight,
  Sun,
  Compass,
  Heart,
  Quote,
  Flame,
  Calendar
} from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';

export interface WisdomItem {
  id: string;
  type: 'quran' | 'hadith' | 'dua';
  theme: string;
  arabicText: string;
  translation: string;
  source: string;
  narrator?: string;
  reflection: string;
  dailyAction: string;
  verseOrHadithNumber?: string;
}

export const DAILY_WISDOM_COLLECTION: WisdomItem[] = [
  {
    id: 'wisdom-1',
    type: 'quran',
    theme: 'Patience & Divine Closeness',
    arabicText: 'يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    translation: '“O you who have believed, seek help through patience and prayer. Indeed, Allah is with the patient.”',
    source: 'Surah Al-Baqarah',
    verseOrHadithNumber: '2:153',
    reflection: 'Patience (Sabr) is not merely waiting; it is maintaining dignified character, faith, and composure while striving toward righteous outcomes.',
    dailyAction: 'When facing an unexpected frustration today, pause for 3 deep breaths and recite "Inna lillahi wa inna ilayhi raji’un" before responding.',
  },
  {
    id: 'wisdom-2',
    type: 'hadith',
    theme: 'Sincerity & Pure Intentions',
    arabicText: 'إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
    translation: '“Actions are judged strictly by intentions, and every person will get the reward according to what he intended.”',
    source: 'Sahih al-Bukhari',
    narrator: 'Umar ibn al-Khattab (RA)',
    verseOrHadithNumber: 'Hadith 1',
    reflection: 'Even mundane daily chores—work, cooking, walking, resting—transform into rewarded acts of worship when crowned with the pure intention of seeking Allah’s pleasure.',
    dailyAction: 'Before starting your next work or family task, whisper a silent intention dedicating your effort to Allah.',
  },
  {
    id: 'wisdom-3',
    type: 'quran',
    theme: 'Ease & Relief',
    arabicText: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا • إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    translation: '“For indeed, with hardship [will be] ease. Indeed, with hardship [will be] ease.”',
    source: 'Surah Ash-Sharh',
    verseOrHadithNumber: '94:5-6',
    reflection: 'The Quran deliberately pairs ease with hardship rather than after it. Relief is already woven into the fabric of every trial Allah allows in our lives.',
    dailyAction: 'Write down 3 blessings you currently enjoy that were born out of a past difficulty.',
  },
  {
    id: 'wisdom-4',
    type: 'hadith',
    theme: 'Mercy & Kindness',
    arabicText: 'الرَّاحِمُونَ يَرْحَمُهُمُ الرَّحْمَنُ، ارْحَمُوا مَنْ فِي الأَرْضِ يَرْحَمْكُمْ مَنْ فِي السَّمَاءِ',
    translation: '“The merciful will be shown mercy by the Most Merciful. Be merciful to those on the earth and the One in the heavens will have mercy upon you.”',
    source: 'Sunan al-Tirmidhi',
    narrator: 'Abdullah ibn Amr (RA)',
    verseOrHadithNumber: 'Hadith 1924',
    reflection: 'Kindness is an expansive force: smiling, removing a harmful obstacle, softening harsh words, or forgiving a petty mistake opens celestial gates of mercy.',
    dailyAction: 'Perform an anonymous act of kindness today—forgive a debt, send an encouraging message, or feed an animal.',
  },
  {
    id: 'wisdom-5',
    type: 'quran',
    theme: 'Trust in Allah (Tawakkul)',
    arabicText: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ ۚ إِنَّ اللَّهَ بَالِغُ أَمْرِهِ',
    translation: '“And whoever relies upon Allah — then He is sufficient for him. Indeed, Allah will accomplish His purpose.”',
    source: 'Surah At-Talaq',
    verseOrHadithNumber: '65:3',
    reflection: 'Tawakkul is taking all practical means with utmost dedication while surrendering the ultimate outcome peacefully to Allah’s divine wisdom.',
    dailyAction: 'Identify one worry keeping you awake and consciously entrust it to Allah in tonight’s Witr prayer.',
  },
  {
    id: 'wisdom-6',
    type: 'hadith',
    theme: 'Generosity & Charity',
    arabicText: 'مَا نَقَصَتْ صَدَقَةٌ مِنْ مَالٍ، وَمَا زَادَ اللَّهُ عَبْدًا بِعَفْوٍ إِلاَّ عِزًّا',
    translation: '“Charity does not decrease wealth, no one forgives another except that Allah increases his honor, and no one humbles himself for Allah except that Allah elevates him.”',
    source: 'Sahih Muslim',
    narrator: 'Abu Hurairah (RA)',
    verseOrHadithNumber: 'Hadith 2588',
    reflection: 'Spiritual mathematics defies worldly logic: giving away wealth purifies, multiplies, and shields what remains with barakah.',
    dailyAction: 'Give even a single coin or a warm heartfelt greeting to someone in need today.',
  },
  {
    id: 'wisdom-7',
    type: 'quran',
    theme: 'Remembrance & Inner Peace',
    arabicText: 'الَّذِينَ آمَنُوا وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ اللَّهِ ۗ أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    translation: '“Those who have believed and whose hearts are assured by the remembrance of Allah. Unquestionably, by the remembrance of Allah hearts are assured.”',
    source: 'Surah Ar-Ra’d',
    verseOrHadithNumber: '13:28',
    reflection: 'The human soul was created with an innate longing for its Creator. No worldly achievement or luxury can satisfy the restless heart like consistent Dhikr.',
    dailyAction: 'Spend 5 minutes in stillness reciting "SubhanAllah wa bihamdihi" 100 times after your next prayer.',
  },
  {
    id: 'wisdom-8',
    type: 'hadith',
    theme: 'The Best of People',
    arabicText: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    translation: '“The best among you are those who learn the Quran and teach it to others.”',
    source: 'Sahih al-Bukhari',
    narrator: 'Uthman ibn Affan (RA)',
    verseOrHadithNumber: 'Hadith 5027',
    reflection: 'Connecting with the words of Allah—whether by perfecting one verse of Tajweed or sharing its meaning with family—elevates your rank in this life and the next.',
    dailyAction: 'Read at least one page of the Holy Quran today with deep reflection upon its translation.',
  },
  {
    id: 'wisdom-9',
    type: 'quran',
    theme: 'Gratitude & Abundance',
    arabicText: 'وَإِذْ تَأَذَّنَ رَبُّكُمْ لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ ۖ وَلَئِن كَفَرْتُمْ إِنَّ عَذَابِي لَشَدِيدٌ',
    translation: '“And [remember] when your Lord proclaimed, ‘If you are grateful, I will surely increase you [in favor]; but if you deny, indeed, My punishment is severe.’”',
    source: 'Surah Ibrahim',
    verseOrHadithNumber: '14:7',
    reflection: 'Shukr (Gratitude) is the guardian of existing favors and the magnet for future blessings. It turns ordinary moments into everlasting treasures.',
    dailyAction: 'Before falling asleep, verbally name 5 specific blessings you received today and say "Alhamdulillah".',
  },
  {
    id: 'wisdom-10',
    type: 'hadith',
    theme: 'Spreading Peace (Salam)',
    arabicText: 'أَفْشُوا السَّلَامَ، وَأَطْعِمُوا الطَّعَامَ، وَصِلُوا الْأَرْحَامَ، وَصَلُّوا بِاللَّيْلِ وَالنَّاسُ نِيَامٌ، تَدْخُلُوا الْجَنَّةَ بِسَلَامٍ',
    translation: '“Spread peace, feed the hungry, maintain kinship ties, and pray at night while people sleep; you will enter Paradise in peace.”',
    source: 'Sunan Ibn Majah',
    narrator: 'Abdullah ibn Salam (RA)',
    verseOrHadithNumber: 'Hadith 3251',
    reflection: 'The prophetic path to paradise is simple and compassionate: harmonious social bonds, practical charity, and personal devotion in quiet hours.',
    dailyAction: 'Call or text a relative you have not spoken to in a while to check on their wellbeing.',
  }
];

interface DailyWisdomProps {
  onOpenInquiry?: (category: string) => void;
  className?: string;
}

export const DailyWisdom: React.FC<DailyWisdomProps> = ({ className = '' }) => {
  // Determine daily index based on day of year
  const getDayOfYear = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = (now.getTime() - start.getTime()) + ((start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000);
    const oneDay = 1000 * 60 * 60 * 24;
    return Math.floor(diff / oneDay);
  };

  const dayOfYear = useMemo(() => getDayOfYear(), []);
  const defaultIndex = useMemo(() => dayOfYear % DAILY_WISDOM_COLLECTION.length, [dayOfYear]);

  const [currentIndex, setCurrentIndex] = useState<number>(defaultIndex);
  const [filterType, setFilterType] = useState<'all' | 'quran' | 'hadith'>('all');
  const [copied, setCopied] = useState<boolean>(false);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  // Load saved bookmarks from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('muslim_habibi_saved_wisdoms');
      if (stored) {
        setSavedIds(JSON.parse(stored));
      }
    } catch {
      // Ignore fallback
    }
  }, []);

  const filteredCollection = useMemo(() => {
    if (filterType === 'all') return DAILY_WISDOM_COLLECTION;
    return DAILY_WISDOM_COLLECTION.filter((w) => w.type === filterType);
  }, [filterType]);

  const currentWisdom = filteredCollection[currentIndex % filteredCollection.length] || DAILY_WISDOM_COLLECTION[0];
  const isSaved = savedIds.includes(currentWisdom.id);

  const handleNext = () => {
    sereneAudio.playClickSound();
    setCurrentIndex((prev) => (prev + 1) % filteredCollection.length);
  };

  const handlePrev = () => {
    sereneAudio.playClickSound();
    setCurrentIndex((prev) => (prev - 1 + filteredCollection.length) % filteredCollection.length);
  };

  const handleShuffle = () => {
    sereneAudio.playClickSound();
    const nextIdx = Math.floor(Math.random() * filteredCollection.length);
    setCurrentIndex(nextIdx);
  };

  const handleToggleBookmark = () => {
    sereneAudio.playClickSound();
    const updated = isSaved
      ? savedIds.filter((id) => id !== currentWisdom.id)
      : [...savedIds, currentWisdom.id];
    setSavedIds(updated);
    try {
      localStorage.setItem('muslim_habibi_saved_wisdoms', JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  const handleCopyText = async () => {
    sereneAudio.playClickSound();
    const textToCopy = `${currentWisdom.arabicText}\n\n${currentWisdom.translation}\n\n— Source: ${currentWisdom.source} ${currentWisdom.verseOrHadithNumber || ''}\n\nShared via Muslim Habibi • ALOHA × FIRDAWS Sanctuary`;
    
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(textToCopy);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleShare = async () => {
    sereneAudio.playClickSound();
    const textToShare = `${currentWisdom.arabicText}\n\n${currentWisdom.translation}\n— ${currentWisdom.source} (${currentWisdom.verseOrHadithNumber})`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Muslim Habibi Daily Wisdom: ${currentWisdom.theme}`,
          text: textToShare,
          url: window.location.href,
        });
      } catch {
        // Ignored if cancelled
      }
    } else {
      handleCopyText();
    }
  };

  const handleToggleAudio = () => {
    sereneAudio.playClickSound();
    setIsPlayingAudio(!isPlayingAudio);
  };

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <div
      id="daily-wisdom-sanctuary"
      className={`relative w-full rounded-3xl overflow-hidden shadow-2xl transition-all duration-300 border border-[#0A2540]/15 ${className}`}
      style={{
        background: 'linear-gradient(135deg, #F5EFEB 0%, #FFFFFF 45%, #EAE2D5 100%)',
      }}
    >
      {/* Background Decorative Radial Noor & Blue/Cream Geometries */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Sapphire Glow Top Right */}
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#2563EB]/10 blur-3xl" />
        {/* Navy Depth Bottom Left */}
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-[#0A2540]/8 blur-3xl" />
        {/* Concentric Subtle Rings */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[580px] h-[580px] rounded-full border border-[#0A2540]/[0.04] pointer-events-none" />
      </div>

      {/* Header Bar: Category Filter, Date, Audio & Action Controls */}
      <div className="relative z-10 p-5 sm:p-7 pb-3 border-b border-[#0A2540]/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        
        {/* Left: Branding & Daily Badge */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#0A2540] to-[#1E40AF] text-white flex items-center justify-center shadow-md">
            <BookOpen className="w-5 h-5 text-[#93C5FD]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-black text-base sm:text-lg text-[#0A2540] tracking-tight uppercase">
                Daily Wisdom
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#1E40AF]/10 border border-[#1E40AF]/20 text-[10px] font-mono font-bold text-[#1E40AF] uppercase tracking-wider flex items-center gap-1">
                <Sun className="w-2.5 h-2.5 text-[#C59B58]" />
                <span>Day {dayOfYear}</span>
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono text-[#475569]">
              <Calendar className="w-3 h-3 text-[#2563EB]" />
              <span>{formattedDate}</span>
              <span>•</span>
              <span className="text-[#C59B58] font-semibold">{currentWisdom.theme}</span>
            </div>
          </div>
        </div>

        {/* Right: Filters & Shuffle */}
        <div className="flex items-center gap-1.5 self-stretch sm:self-auto justify-between sm:justify-end bg-white/80 p-1.5 rounded-2xl border border-[#0A2540]/10 shadow-sm backdrop-blur-sm">
          <button
            onClick={() => {
              sereneAudio.playClickSound();
              setFilterType('all');
              setCurrentIndex(0);
            }}
            className={`px-3 py-1 rounded-xl text-xs font-mono font-bold transition-all ${
              filterType === 'all'
                ? 'bg-[#0A2540] text-white shadow-sm'
                : 'text-[#0A2540] hover:bg-[#F5EFEB]'
            }`}
          >
            All
          </button>
          <button
            onClick={() => {
              sereneAudio.playClickSound();
              setFilterType('quran');
              setCurrentIndex(0);
            }}
            className={`px-3 py-1 rounded-xl text-xs font-mono font-bold transition-all ${
              filterType === 'quran'
                ? 'bg-[#1E40AF] text-white shadow-sm'
                : 'text-[#0A2540] hover:bg-[#F5EFEB]'
            }`}
          >
            Quran
          </button>
          <button
            onClick={() => {
              sereneAudio.playClickSound();
              setFilterType('hadith');
              setCurrentIndex(0);
            }}
            className={`px-3 py-1 rounded-xl text-xs font-mono font-bold transition-all ${
              filterType === 'hadith'
                ? 'bg-[#1E40AF] text-white shadow-sm'
                : 'text-[#0A2540] hover:bg-[#F5EFEB]'
            }`}
          >
            Hadith
          </button>

          <button
            onClick={handleShuffle}
            title="Surprise / Shuffle Wisdom"
            className="p-1.5 rounded-xl hover:bg-[#F5EFEB] text-[#0A2540] transition-all ml-1 border-l border-[#0A2540]/10 pl-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#2563EB] hover:rotate-180 transition-transform duration-500" />
          </button>
        </div>
      </div>

      {/* Main Animated Card Stage with AnimatePresence */}
      <div className="relative z-10 p-6 sm:p-10 min-h-[340px] flex flex-col justify-between">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentWisdom.id}
            initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            {/* Top Source & Pill Indicator */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-white border border-[#0A2540]/10 text-xs font-bold text-[#0A2540] shadow-sm flex items-center gap-1.5">
                  <Quote className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>{currentWisdom.type === 'quran' ? 'Noble Quran' : 'Prophetic Hadith'}</span>
                </span>
                <span className="text-xs font-mono font-bold text-[#1E40AF]">
                  {currentWisdom.source} {currentWisdom.verseOrHadithNumber ? `• ${currentWisdom.verseOrHadithNumber}` : ''}
                </span>
              </div>

              {currentWisdom.narrator && (
                <span className="text-xs font-sans italic text-[#64748B]">
                  Narrated by {currentWisdom.narrator}
                </span>
              )}
            </div>

            {/* Arabic Calligraphy Verse */}
            <div className="relative p-6 sm:p-8 rounded-3xl bg-white/95 border border-[#0A2540]/10 shadow-sm overflow-hidden text-right">
              {/* Subtle Mosque Watermark */}
              <div className="absolute -left-4 -bottom-4 text-7xl opacity-5 select-none pointer-events-none text-[#0A2540]">
                📖
              </div>

              <div
                dir="rtl"
                className="font-arabic text-2xl sm:text-3xl md:text-4xl text-[#0A2540] font-bold leading-loose sm:leading-[2.2] tracking-wide"
                style={{ wordSpacing: '0.15em' }}
              >
                {currentWisdom.arabicText}
              </div>
            </div>

            {/* English Translation */}
            <div className="relative pl-4 border-l-4 border-[#2563EB] space-y-2">
              <p className="font-serif italic text-base sm:text-xl md:text-2xl text-[#0A2540] font-medium leading-relaxed">
                {currentWisdom.translation}
              </p>
            </div>

            {/* Structured Dual Pillar: Spiritual Reflection & Daily Action */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Reflection Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white/80 border border-[#0A2540]/10 shadow-sm space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#0A2540] uppercase">
                  <Sparkles className="w-3.5 h-3.5 text-[#C59B58]" />
                  <span>Sacred Reflection</span>
                </div>
                <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
                  {currentWisdom.reflection}
                </p>
              </div>

              {/* Action Point Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#1E40AF]/10 via-white/80 to-[#2563EB]/10 border border-[#2563EB]/20 shadow-sm space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#1E40AF] uppercase">
                  <Flame className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>Today&apos;s Practical Deed</span>
                </div>
                <p className="text-xs sm:text-sm text-[#0A2540] font-medium leading-relaxed">
                  {currentWisdom.dailyAction}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer Navigation Bar & Quick Interaction Buttons */}
      <div className="relative z-10 p-5 sm:p-6 bg-white/90 border-t border-[#0A2540]/10 flex flex-wrap items-center justify-between gap-4">
        
        {/* Left: Previous / Next Cycle Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrev}
            className="p-2.5 rounded-xl bg-white hover:bg-[#F5EFEB] border border-[#0A2540]/15 text-[#0A2540] flex items-center gap-1.5 text-xs font-mono font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Previous Wisdom"
          >
            <ChevronLeft className="w-4 h-4 text-[#2563EB]" />
            <span className="hidden sm:inline">Prev</span>
          </button>

          <span className="text-xs font-mono font-bold text-[#0A2540] px-2">
            {(currentIndex % filteredCollection.length) + 1} / {filteredCollection.length}
          </span>

          <button
            onClick={handleNext}
            className="p-2.5 rounded-xl bg-white hover:bg-[#F5EFEB] border border-[#0A2540]/15 text-[#0A2540] flex items-center gap-1.5 text-xs font-mono font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Next Wisdom"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="w-4 h-4 text-[#2563EB]" />
          </button>
        </div>

        {/* Right: Actions (Bookmark, Audio, Copy, Share) */}
        <div className="flex items-center gap-2">
          {/* Audio Recite Simulation */}
          <button
            onClick={handleToggleAudio}
            className={`p-2.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer ${
              isPlayingAudio
                ? 'bg-[#1E40AF] text-white border-[#1E40AF]'
                : 'bg-white hover:bg-[#F5EFEB] border-[#0A2540]/15 text-[#0A2540]'
            }`}
            title={isPlayingAudio ? 'Mute' : 'Listen with Tranquil Tone'}
          >
            {isPlayingAudio ? (
              <>
                <Volume2 className="w-4 h-4 text-[#93C5FD] animate-pulse" />
                <span className="hidden sm:inline">Listening</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-[#2563EB]" />
                <span className="hidden sm:inline">Listen</span>
              </>
            )}
          </button>

          {/* Bookmark Button */}
          <button
            onClick={handleToggleBookmark}
            className={`p-2.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition-all shadow-sm active:scale-95 cursor-pointer ${
              isSaved
                ? 'bg-[#0A2540] text-white border-[#0A2540]'
                : 'bg-white hover:bg-[#F5EFEB] border-[#0A2540]/15 text-[#0A2540]'
            }`}
            title={isSaved ? 'Remove Bookmark' : 'Save to My Wisdoms'}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4 text-[#C59B58]" />
                <span className="hidden sm:inline">Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4 text-[#475569]" />
                <span className="hidden sm:inline">Save</span>
              </>
            )}
          </button>

          {/* Copy Button */}
          <button
            onClick={handleCopyText}
            className="p-2.5 rounded-xl bg-white hover:bg-[#F5EFEB] border border-[#0A2540]/15 text-[#0A2540] flex items-center gap-1.5 text-xs font-mono font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
            title="Copy Wisdom Text"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700 font-bold">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-[#2563EB]" />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="p-2.5 rounded-xl bg-[#0A2540] hover:bg-[#1E40AF] text-white border border-[#0A2540] flex items-center gap-1.5 text-xs font-mono font-bold transition-all shadow-md active:scale-95 cursor-pointer"
            title="Share Wisdom"
          >
            <Share2 className="w-4 h-4 text-[#93C5FD]" />
            <span className="hidden sm:inline">Share</span>
          </button>
        </div>
      </div>
    </div>
  );
};
