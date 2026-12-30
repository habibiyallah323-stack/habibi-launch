import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Copy, Check, BookOpen, Heart } from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';

interface ReflectionEntry {
  id: number;
  kind: 'ayah' | 'dua';
  arabic: string;
  transliteration: string;
  english: string;
  source: string;
  theme: string;
}

const DAILY_REFLECTIONS: ReflectionEntry[] = [
  {
    id: 1,
    kind: 'ayah',
    arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    transliteration: 'Fa-inna ma‘al-‘usri yusra. Inna ma‘al-‘usri yusra.',
    english: 'For indeed, with hardship comes ease. Indeed, with hardship comes ease.',
    source: 'Surah Ash-Sharh 94:5–6',
    theme: 'Hope & Patience',
  },
  {
    id: 2,
    kind: 'dua',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    transliteration:
      'Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina ‘adhaban-nar.',
    english:
      'Our Lord, grant us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.',
    source: 'Surah Al-Baqarah 2:201',
    theme: 'Daily Supplication',
  },
  {
    id: 3,
    kind: 'ayah',
    arabic: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    transliteration: 'Ala bi-dhikrillahi tatma’innul-qulub.',
    english: 'Unquestionably, by the remembrance of Allah hearts are assured.',
    source: 'Surah Ar-Ra‘d 13:28',
    theme: 'Stillness of Heart',
  },
  {
    id: 4,
    kind: 'dua',
    arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي',
    transliteration: 'Rabbish-rah li sadri wa yassir li amri.',
    english: 'My Lord, expand for me my breast with assurance and ease for me my task.',
    source: 'Surah Taha 20:25–26',
    theme: 'Clarity & Ease',
  },
  {
    id: 5,
    kind: 'ayah',
    arabic: 'وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ',
    transliteration: 'Wa Huwa ma‘akum ayna ma kuntum.',
    english: 'And He is with you wherever you are.',
    source: 'Surah Al-Hadid 57:4',
    theme: 'Divine Nearness',
  },
  {
    id: 6,
    kind: 'dua',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا وَعَمَلًا مُتَقَبَّلًا',
    transliteration:
      'Allahumma inni as’aluka ‘ilman nafi‘an, wa rizqan tayyiban, wa ‘amalan mutaqabbalan.',
    english:
      'O Allah, I ask You for beneficial knowledge, goodly provision, and deeds that are accepted.',
    source: 'Sunan Ibn Majah 925',
    theme: 'Morning Dua',
  },
  {
    id: 7,
    kind: 'ayah',
    arabic: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    transliteration: 'Innallaha ma‘as-sabirin.',
    english: 'Indeed, Allah is with the patient.',
    source: 'Surah Al-Baqarah 2:153',
    theme: 'Steadfastness',
  },
];

function getInitialDayIndex(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return Math.abs(dayOfYear) % DAILY_REFLECTIONS.length;
}

export const DailyReflectionSection: React.FC = () => {
  const initialIndex = useMemo(() => getInitialDayIndex(), []);
  const [index, setIndex] = useState<number>(initialIndex);
  const [copied, setCopied] = useState<boolean>(false);

  const entry = DAILY_REFLECTIONS[index];

  const handlePrev = () => {
    sereneAudio.playClickSound();
    setCopied(false);
    setIndex((prev) => (prev - 1 + DAILY_REFLECTIONS.length) % DAILY_REFLECTIONS.length);
  };

  const handleNext = () => {
    sereneAudio.playClickSound();
    setCopied(false);
    setIndex((prev) => (prev + 1) % DAILY_REFLECTIONS.length);
  };

  const handleCopy = async () => {
    sereneAudio.playClickSound();
    const formatted = `${entry.arabic}\n"${entry.english}"\n— ${entry.source}`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="daily-reflection"
      className="relative py-12 sm:py-16"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl border border-[#dfb15b]/24 bg-[#071e16]/90 shadow-[0_24px_70px_rgba(0,0,0,0.42)] overflow-hidden p-6 sm:p-10">
          <div className="gold-hairline absolute top-0 inset-x-10" aria-hidden="true" />
          <div className="absolute inset-0 bg-islamic-pattern opacity-22 pointer-events-none" aria-hidden="true" />

          <div className="relative z-10 flex flex-col gap-6">
            {/* Minimal Header Row */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs tracking-[0.16em] text-[#dfb15b] font-medium">
                {entry.kind === 'ayah' ? (
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Heart className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{entry.kind === 'ayah' ? 'Daily Quran Reflection' : 'Authentic Daily Dua'}</span>
                <span className="text-[#6f8f80]" aria-hidden="true">·</span>
                <span className="text-[#9cb5a8] tracking-normal">{entry.theme}</span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="w-9 h-9 rounded-full border border-[#1f4435] hover:border-[#dfb15b]/45 hover:bg-[#113125] text-[#d8e6df] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Previous reflection"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-[11px] font-mono tabular-nums text-[#9cb5a8] px-1.5">
                  0{index + 1} / 0{DAILY_REFLECTIONS.length}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-9 h-9 rounded-full border border-[#1f4435] hover:border-[#dfb15b]/45 hover:bg-[#113125] text-[#d8e6df] flex items-center justify-center transition-colors cursor-pointer"
                  aria-label="Next reflection"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Rotating Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4 text-center max-w-3xl mx-auto py-2"
              >
                <p
                  dir="rtl"
                  className="font-arabic text-2xl sm:text-3xl md:text-4xl text-[#fce09b] leading-[1.85]"
                >
                  {entry.arabic}
                </p>
                <p className="text-xs sm:text-sm italic text-[#9ed8bb]/90">
                  {entry.transliteration}
                </p>
                <p className="text-base sm:text-lg text-[#f8f4ea] leading-relaxed">
                  “{entry.english}”
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Footer Attribution + Copy */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#1c3b2e]">
              <span className="text-xs text-[#dfb15b] font-medium">
                {entry.source}
              </span>

              <button
                type="button"
                onClick={handleCopy}
                className="min-h-[36px] px-3.5 rounded-full border border-[#1f4435] hover:border-[#dfb15b]/45 bg-[#0c261c] hover:bg-[#123628] text-xs font-medium text-[#e3eee8] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#85e3b3]" />
                    <span className="text-[#85e3b3]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#dfb15b]" />
                    <span>Copy reflection</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
