import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Moon,
  ArrowRight,
  X,
  Volume2,
  VolumeX,
  Watch,
  Heart,
  Droplets,
  BookOpen,
  Users,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Gift,
  Compass,
  Sun,
  Flame,
} from 'lucide-react';
import { FirdawsLogo } from './FirdawsLogo';
import { sereneAudio } from '../utils/audioPlayer';
import madinahSanctuaryBg from '../assets/images/madinah_nabawi_sanctuary_1787799398288.jpg';

interface AlohaSplashScreenProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLiveApp: () => void;
  onOpenInquiry?: (category: string) => void;
}

export const AlohaSplashScreen: React.FC<AlohaSplashScreenProps> = ({
  isOpen,
  onClose,
  onOpenLiveApp,
  onOpenInquiry,
}) => {
  // Phase 1: ALOHA Group of Companies (Sanctuary Partner - FIRST)
  // Phase 2: Firdaws Charity Organization (Humanitarian Partner - SECOND)
  // Phase 3: Al-Madinah Al-Nabawi Sanctuary (Prophet's Mosque Green Dome & Minaret - FINAL)
  const [phase, setPhase] = useState<1 | 2 | 3>(1);
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(false);

  const phaseTimer1Ref = useRef<NodeJS.Timeout | null>(null);
  const phaseTimer2Ref = useRef<NodeJS.Timeout | null>(null);
  const autoFinishTimerRef = useRef<NodeJS.Timeout | null>(null);

  const clearAllTimers = () => {
    if (phaseTimer1Ref.current) clearTimeout(phaseTimer1Ref.current);
    if (phaseTimer2Ref.current) clearTimeout(phaseTimer2Ref.current);
    if (autoFinishTimerRef.current) clearTimeout(autoFinishTimerRef.current);
  };

  useEffect(() => {
    if (!isOpen) {
      setIsFadingOut(false);
      setPhase(1);
      clearAllTimers();
      return;
    }

    setIsFadingOut(false);
    setPhase(1);

    // Auto transition from Phase 1 (ALOHA) to Phase 2 (Firdaws) after 3.6s
    phaseTimer1Ref.current = setTimeout(() => {
      setPhase(2);

      // Auto transition from Phase 2 (Firdaws) to Phase 3 (Madinah Sanctuary) after 3.4s
      phaseTimer2Ref.current = setTimeout(() => {
        setPhase(3);

        // Auto finish Phase 3 and enter app after 4.0s
        autoFinishTimerRef.current = setTimeout(() => {
          handleCompleteSplash();
        }, 4000);
      }, 3400);
    }, 3600);

    return () => {
      clearAllTimers();
    };
  }, [isOpen]);

  const handleCompleteSplash = () => {
    clearAllTimers();
    setIsFadingOut(true);
    setTimeout(() => {
      onClose();
    }, 450);
  };

  const handleSkip = () => {
    sereneAudio.playClickSound();
    handleCompleteSplash();
  };

  const handleSelectPhase = (p: 1 | 2 | 3) => {
    clearAllTimers();
    sereneAudio.playClickSound();
    setPhase(p);
  };

  const handleToggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSoundMuted(!isSoundMuted);
    sereneAudio.playClickSound();
  };

  if (!isOpen) return null;

  return (
    <div
      id="aloha-splash-screen"
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden transition-all duration-500 select-none ${
        isFadingOut ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <AnimatePresence mode="wait">
        {/* ========================================================================= */}
        {/* PHASE 1: ALOHA GROUP OF COMPANIES (ATTRACTIVE REDESIGN - FIRST SCREEN)    */}
        {/* ========================================================================= */}
        {phase === 1 && (
          <motion.div
            key="phase-1-aloha"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 flex flex-col justify-between p-4 sm:p-8 bg-gradient-to-b from-[#fbf8f3] via-[#f4ebe0] to-[#e8dcce] text-[#0e3b54] overflow-hidden"
          >
            {/* Ambient Sunlight & Bronze Glow */}
            <div className="absolute inset-0 bg-radial-at-t from-[#dfb15b]/20 via-[#c88e52]/10 to-transparent pointer-events-none" />
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.55, 0.3],
              }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-40 left-1/2 -translate-x-1/2 w-[720px] h-[580px] bg-gradient-to-b from-[#d4a366]/40 via-[#c88e52]/20 to-transparent rounded-full blur-3xl pointer-events-none"
            />

            {/* Radiant Islamic Geometric Mandala Pattern */}
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#c88e52_1.5px,transparent_1.5px)] [background-size:28px_28px] pointer-events-none" />

            {/* Hanging Decorative Lanterns with Gentle Sway Motion */}
            <div className="absolute top-0 right-4 sm:right-16 flex items-start gap-4 sm:gap-6 pointer-events-none z-10 opacity-90">
              <motion.div
                animate={{ y: [0, 8, 0], rotate: [-1.5, 1.5, -1.5] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
                className="flex flex-col items-center"
              >
                <div className="w-[1.5px] h-14 sm:h-24 bg-gradient-to-b from-[#c88e52] to-[#0e3b54]" />
                <div className="w-9 h-12 sm:w-11 sm:h-14 rounded-2xl bg-gradient-to-b from-[#dfb15b] to-[#c88e52] border border-[#f3d07a] flex items-center justify-center shadow-lg shadow-[#c88e52]/30 -mt-0.5">
                  <div className="text-sm sm:text-base">🏮</div>
                </div>
              </motion.div>
              <motion.div
                animate={{ y: [0, 12, 0], rotate: [1.5, -1.5, 1.5] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                className="flex flex-col items-center"
              >
                <div className="w-[1.5px] h-24 sm:h-36 bg-gradient-to-b from-[#c88e52] to-[#0e3b54]" />
                <div className="w-10 h-14 sm:w-12 sm:h-16 rounded-2xl bg-gradient-to-b from-[#d4a366] to-[#b68244] border border-[#f3d07a] flex items-center justify-center shadow-lg shadow-[#c88e52]/30 -mt-0.5">
                  <div className="text-base sm:text-lg">🏮</div>
                </div>
              </motion.div>
            </div>

            {/* Top Navigation Bar */}
            <div className="relative z-20 flex items-center justify-between gap-3 w-full">
              {/* Partner Badge */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ede2d4]/90 border border-[#d6c7b3] text-xs font-semibold text-[#0E3B54] shadow-sm backdrop-blur-md"
              >
                <Moon className="w-3.5 h-3.5 text-[#C88E52]" />
                <span className="hidden sm:inline">Official Global Sanctuary Partner</span>
                <span className="sm:hidden">Sanctuary Partner</span>
              </motion.div>

              {/* Controls */}
              <div className="flex items-center gap-2">
                {/* Phase Switchers */}
                <div className="hidden sm:flex items-center gap-1 bg-[#ede2d4]/90 p-1 rounded-full border border-[#d6c7b3] shadow-sm backdrop-blur-md">
                  <button
                    onClick={() => handleSelectPhase(1)}
                    className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#0E3B54] text-[#faf8f3] shadow-sm"
                  >
                    1. ALOHA
                  </button>
                  <button
                    onClick={() => handleSelectPhase(2)}
                    className="px-3 py-1 rounded-full text-[11px] font-bold text-[#0E3B54]/75 hover:text-[#0E3B54]"
                  >
                    2. Firdaws
                  </button>
                  <button
                    onClick={() => handleSelectPhase(3)}
                    className="px-3 py-1 rounded-full text-[11px] font-bold text-[#0E3B54]/75 hover:text-[#0E3B54]"
                  >
                    3. Al-Madinah
                  </button>
                </div>

                <button
                  onClick={handleToggleSound}
                  className="p-2 rounded-full bg-[#ede2d4]/90 hover:bg-[#e2d5c3] border border-[#d6c7b3] text-[#0e3b54] transition-all cursor-pointer shadow-sm"
                >
                  {isSoundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#C88E52]" />}
                </button>

                <button
                  onClick={handleSkip}
                  className="px-4 py-1.5 rounded-full bg-[#0E3B54] hover:bg-[#164966] text-xs font-bold text-[#faf8f3] uppercase shadow-md shadow-[#0E3B54]/20 transition-all cursor-pointer"
                >
                  Skip
                </button>
              </div>
            </div>

            {/* Center Content: ALOHA Sanctuary Showcase */}
            <div className="relative z-10 max-w-xl w-full mx-auto text-center flex flex-col items-center space-y-6 my-auto">
              {/* Animated Floating Logo & Waves Emblem */}
              <motion.div
                initial={{ scale: 0.82, opacity: 0, y: 15 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ duration: 0.6, type: 'spring', bounce: 0.35 }}
                className="relative flex flex-col items-center group"
              >
                {/* Radiant Glow Behind Emblem */}
                <div className="absolute -inset-6 rounded-full bg-gradient-to-tr from-[#dfb15b]/40 via-[#c88e52]/30 to-[#0e3b54]/20 blur-2xl animate-pulse pointer-events-none" />

                {/* Luxury Glassmorphic Card Container */}
                <div className="relative p-5 sm:p-6 rounded-[32px] bg-gradient-to-b from-[#ffffff]/90 via-[#f8f2e9]/95 to-[#ebdccf]/90 border-2 border-[#dfb15b]/50 shadow-2xl shadow-[#c88e52]/20 backdrop-blur-xl flex flex-col items-center">
                  {/* Dynamic Aloha Waves & Palm Crest Vector */}
                  <div className="w-32 h-24 sm:w-44 sm:h-32 relative flex items-center justify-center">
                    <svg viewBox="0 0 200 130" className="w-full h-full drop-shadow-md overflow-visible" fill="none">
                      <defs>
                        <linearGradient id="alohaGoldGrad" x1="0" y1="0" x2="200" y2="100" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#ffd875" />
                          <stop offset="50%" stopColor="#d4a366" />
                          <stop offset="100%" stopColor="#b68244" />
                        </linearGradient>
                        <linearGradient id="alohaNavyGrad" x1="0" y1="50" x2="200" y2="130" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor="#1B4965" />
                          <stop offset="100%" stopColor="#0E3B54" />
                        </linearGradient>
                      </defs>

                      {/* Golden Sun & Palm Halo */}
                      <circle cx="100" cy="50" r="32" fill="url(#alohaGoldGrad)" opacity="0.25" />
                      <circle cx="100" cy="50" r="22" fill="#ffd875" opacity="0.35" />

                      {/* Golden Flowing Waves (Top Layer) */}
                      <path
                        d="M 40 46 C 75 22, 125 54, 168 38 C 146 62, 102 42, 70 64 Z"
                        fill="url(#alohaGoldGrad)"
                      />
                      <path
                        d="M 58 58 C 92 34, 138 66, 178 52 C 156 74, 116 54, 84 74 Z"
                        fill="#D4A366"
                        opacity="0.88"
                      />

                      {/* Deep Navy Ocean Waves (Bottom Layer) */}
                      <path
                        d="M 22 78 C 62 52, 118 94, 172 66 C 142 92, 88 64, 38 90 Z"
                        fill="url(#alohaNavyGrad)"
                        opacity="0.95"
                      />
                      <path
                        d="M 12 92 C 58 66, 114 108, 168 82 C 138 108, 78 78, 28 106 Z"
                        fill="#0E3B54"
                      />

                      {/* Central Palm Icon Accent */}
                      <text x="92" y="46" fontSize="18" fill="#0e3b54" opacity="0.85">🌴</text>
                    </svg>
                  </div>

                  {/* ALOHA Brand Typography */}
                  <h1 className="font-sans font-black text-4xl sm:text-5xl md:text-6xl tracking-tight text-[#0E3B54] uppercase mt-2">
                    ALOHA
                  </h1>
                  <div className="flex items-center justify-center gap-2 mt-1">
                    <span className="w-8 h-[1.5px] bg-[#C88E52]" />
                    <p className="text-xs sm:text-sm tracking-[0.28em] font-extrabold text-[#C88E52] uppercase font-sans">
                      Group of Companies
                    </p>
                    <span className="w-8 h-[1.5px] bg-[#C88E52]" />
                  </div>
                </div>
              </motion.div>

              {/* Majestic Bismillah Calligraphy */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25, duration: 0.5 }}
                className="space-y-1"
              >
                <p className="font-arabic text-2xl sm:text-3xl md:text-4xl text-[#C88E52] leading-relaxed drop-shadow-sm font-semibold">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
                <p className="text-xs sm:text-sm text-[#546e63] font-medium max-w-md mx-auto leading-relaxed">
                  In the Name of Allah, the Most Gracious, the Most Merciful
                </p>
              </motion.div>

              {/* Sanctuary Feature Badges */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="flex flex-wrap items-center justify-center gap-2"
              >
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f1e6d7] border border-[#d9cbb8] text-xs font-semibold text-[#0E3B54] shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-[#C88E52]" />
                  <span>Sanctuary Atmosphere</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f1e6d7] border border-[#d9cbb8] text-xs font-semibold text-[#0E3B54] shadow-sm">
                  <Compass className="w-3.5 h-3.5 text-[#0E3B54]" />
                  <span>Accurate Prayer Times</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f1e6d7] border border-[#d9cbb8] text-xs font-semibold text-[#0E3B54] shadow-sm">
                  <Watch className="w-3.5 h-3.5 text-[#C88E52]" />
                  <span>ISIS Wrist Companion</span>
                </span>
              </motion.div>
            </div>

            {/* Bottom Actions */}
            <div className="relative z-20 flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <span className="text-[11px] text-[#71897e] font-mono">
                Faith • Serenity • Ummah Unity
              </span>

              <button
                onClick={() => setPhase(2)}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-[#faf8f3] bg-gradient-to-r from-[#0E3B54] via-[#1B4965] to-[#0E3B54] hover:from-[#082637] hover:to-[#13374d] shadow-lg shadow-[#0E3B54]/25 flex items-center justify-center gap-2 transition-all transform active:scale-98 cursor-pointer"
              >
                <span>Next: Firdaws Charity</span>
                <ChevronRight className="w-4 h-4 text-[#D4A366]" />
              </button>
            </div>
          </motion.div>
        )}

        {/* ========================================================================= */}
        {/* PHASE 2: FIRDAWS CHARITY ORGANIZATION (SECOND SCREEN)                    */}
        {/* ========================================================================= */}
        {phase === 2 && (
          <motion.div
            key="phase-2-firdaws"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 flex flex-col justify-between p-4 sm:p-8 bg-[#041911] text-[#e8eee9] overflow-hidden"
          >
            {/* Ambient Emerald & Gold Radial Glows */}
            <div className="absolute inset-0 bg-radial-at-c from-[#093d2b] via-[#041911] to-[#020b08] pointer-events-none" />
            <motion.div
              animate={{
                scale: [1, 1.15, 1],
                opacity: [0.25, 0.45, 0.25],
              }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-32 left-1/2 -translate-x-1/2 w-[700px] h-[550px] bg-gradient-to-b from-[#10b981]/20 via-[#dfb15b]/15 to-transparent rounded-full blur-3xl pointer-events-none"
            />

            {/* Subtle Islamic Lattice Background Pattern */}
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#34d399_1px,transparent_1px)] [background-size:24px_24px] pointer-events-none" />

            {/* Top Navigation Bar */}
            <div className="relative z-20 flex items-center justify-between gap-3 w-full">
              {/* Partner Badge */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#08291c]/80 border border-[#1b533b] backdrop-blur-md shadow-md text-xs font-semibold text-[#85e3b3]"
              >
                <ShieldCheck className="w-4 h-4 text-[#34d399]" />
                <span className="hidden sm:inline">Official Global Humanitarian Partner</span>
                <span className="sm:hidden">Charity Partner</span>
              </motion.div>

              {/* Controls */}
              <div className="flex items-center gap-2">
                {/* Phase Switchers */}
                <div className="hidden sm:flex items-center gap-1 bg-[#08291c]/80 p-1 rounded-full border border-[#1b533b]">
                  <button
                    onClick={() => handleSelectPhase(1)}
                    className="px-3 py-1 rounded-full text-[11px] font-bold text-[#8fa89b] hover:text-[#e8eee9]"
                  >
                    1. ALOHA
                  </button>
                  <button
                    onClick={() => handleSelectPhase(2)}
                    className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#1b533b] text-[#34d399]"
                  >
                    2. Firdaws
                  </button>
                  <button
                    onClick={() => handleSelectPhase(3)}
                    className="px-3 py-1 rounded-full text-[11px] font-bold text-[#8fa89b] hover:text-[#e8eee9]"
                  >
                    3. Al-Madinah
                  </button>
                </div>

                <button
                  onClick={handleToggleSound}
                  className="p-2 rounded-full bg-[#08291c]/80 hover:bg-[#0f3d2a] border border-[#1b533b] text-[#85e3b3] transition-all cursor-pointer"
                >
                  {isSoundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#dfb15b]" />}
                </button>

                <button
                  onClick={handleSkip}
                  className="px-4 py-1.5 rounded-full bg-[#0d3b28]/90 hover:bg-[#15543a] border border-[#267251] text-xs font-extrabold text-[#85e3b3] uppercase transition-all cursor-pointer"
                >
                  Skip
                </button>
              </div>
            </div>

            {/* Center Content: Animated Firdaws Logo & Pillars */}
            <div className="relative z-20 flex flex-col items-center justify-center my-auto text-center space-y-6 max-w-2xl mx-auto">
              {/* Emblem with Floating & Glow Animations */}
              <motion.div
                initial={{ scale: 0.8, y: 20, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                transition={{ duration: 0.6, type: 'spring', bounce: 0.35 }}
                className="relative"
              >
                <div className="absolute -inset-6 rounded-full bg-gradient-to-tr from-[#059669]/30 via-[#dfb15b]/25 to-[#10b981]/30 blur-2xl animate-pulse" />
                <div className="relative p-3 rounded-3xl bg-gradient-to-b from-[#0a2f20] via-[#051c13] to-[#020b07] border-2 border-[#2b7151] shadow-2xl shadow-[#10b981]/25">
                  <FirdawsLogo variant="emblem" size="xl" />
                </div>
              </motion.div>

              {/* Title & Slogan */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="space-y-2"
              >
                <h1 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight text-[#f5f8f6] uppercase">
                  FIRDAWS
                </h1>
                <div className="flex items-center justify-center gap-2">
                  <span className="w-6 h-[1.5px] bg-[#dfb15b]" />
                  <span className="text-xs sm:text-sm font-bold tracking-[0.25em] text-[#dfb15b] uppercase font-sans">
                    CHARITY ORGANIZATION
                  </span>
                  <span className="w-6 h-[1.5px] bg-[#dfb15b]" />
                </div>
                <p className="text-xs sm:text-sm tracking-wider font-semibold text-[#85e3b3] uppercase">
                  Empowering Lives • Shaping Futures
                </p>
              </motion.div>

              {/* Hadith / Mission Tagline */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35, duration: 0.6 }}
                className="p-3.5 rounded-2xl bg-[#092b1d]/70 border border-[#1e583e] max-w-lg shadow-lg"
              >
                <p className="font-arabic text-base sm:text-lg text-[#dfb15b] leading-relaxed">
                  خَيْرُ النَّاسِ أَنْفَعُهُمْ لِلنَّاسِ
                </p>
                <p className="text-[11px] sm:text-xs text-[#a6c4b6] mt-1 italic">
                  &ldquo;The best of people are those that bring most benefit to the rest of mankind.&rdquo;
                </p>
              </motion.div>

              {/* Impact Highlights Mini Pills */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
                className="flex flex-wrap items-center justify-center gap-2"
              >
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0d3525] border border-[#205e43] text-[11px] text-[#e8eee9]">
                  <Droplets className="w-3 h-3 text-[#38bdf8]" />
                  <span>Clean Water Wells</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0d3525] border border-[#205e43] text-[11px] text-[#e8eee9]">
                  <Heart className="w-3 h-3 text-[#f43f5e]" />
                  <span>Orphan Care</span>
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0d3525] border border-[#205e43] text-[11px] text-[#e8eee9]">
                  <BookOpen className="w-3 h-3 text-[#dfb15b]" />
                  <span>Quran Education</span>
                </span>
              </motion.div>
            </div>

            {/* Bottom Actions */}
            <div className="relative z-20 flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <span className="text-[11px] text-[#6e9180] font-mono">
                100% Transparent Sadaqah & Zakat
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPhase(3)}
                  className="px-6 py-2 rounded-xl font-bold text-xs sm:text-sm text-[#08120e] bg-gradient-to-r from-[#dfb15b] via-[#34d399] to-[#10b981] hover:from-[#f6be3c] shadow-lg shadow-[#10b981]/20 flex items-center gap-1.5 transition-all transform active:scale-95 cursor-pointer"
                >
                  <span>Next: Al-Madinah Sanctuary</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* ========================================================================= */}
        {/* PHASE 3: AL-MADINAH AL-NABAWI SANCTUARY (PHOTO BACKGROUND - LAST SCREEN)  */}
        {/* ========================================================================= */}
        {phase === 3 && (
          <motion.div
            key="phase-3-madinah"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            onClick={handleCompleteSplash}
            className="absolute inset-0 flex flex-col justify-between p-4 sm:p-8 bg-[#09151e] text-[#f1ede4] cursor-pointer overflow-hidden"
          >
            {/* Cinematic Visible Background Image with Gentle Dreamy Blur and Elegant Cover Overlay */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden bg-[#040d13]">
              <motion.img
                src={madinahSanctuaryBg}
                alt="Al-Masjid an-Nabawi Madinah Green Dome and Minaret Sanctuary"
                initial={{ scale: 1.1, opacity: 0 }}
                animate={{ scale: 1.05, opacity: 0.72 }}
                transition={{ duration: 5, ease: 'easeOut' }}
                className="w-full h-full object-cover object-center filter blur-[3px]"
                referrerPolicy="no-referrer"
              />
              {/* Atmospheric Gradient Cover - Visible Mosque Architecture with High-Contrast Legibility */}
              <div className="absolute inset-0 bg-gradient-to-b from-[#040e16]/75 via-[#061520]/45 to-[#02080d]/88" />
              <div className="absolute inset-0 bg-radial-at-c from-transparent via-[#030a10]/35 to-[#010407]/75" />
            </div>

            {/* Top Bar */}
            <div className="relative z-20 flex items-center justify-between gap-3 w-full">
              {/* Partner Badges */}
              <div className="flex items-center gap-2">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0a1822]/85 border border-[#dfb15b]/40 backdrop-blur-md shadow-lg">
                  <div className="w-5 h-5 rounded-full bg-[#183645] border border-[#dfb15b]/60 flex items-center justify-center text-[10px]">
                    🕌
                  </div>
                  <span className="font-sans font-extrabold text-[10px] sm:text-xs text-[#ffd17c] uppercase tracking-wider">
                    AL-MADINAH SANCTUARY
                  </span>
                </div>

                <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0a1822]/80 border border-[#1d3d4e]/70 backdrop-blur-md text-[10px] font-semibold text-[#d4e4ec]">
                  <Sparkles className="w-3.5 h-3.5 text-[#dfb15b]" />
                  <span>AL-MASJID AN-NABAWI</span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1 bg-[#0a1822]/80 p-1 rounded-full border border-[#1d3d4e]/70 backdrop-blur-md">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectPhase(1);
                    }}
                    className="px-3 py-1 rounded-full text-[11px] font-bold text-[#8caab9] hover:text-[#e8eee9]"
                  >
                    1. ALOHA
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectPhase(2);
                    }}
                    className="px-3 py-1 rounded-full text-[11px] font-bold text-[#8caab9] hover:text-[#e8eee9]"
                  >
                    2. Firdaws
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectPhase(3);
                    }}
                    className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#dfb15b] text-[#0a1822] shadow-sm"
                  >
                    3. Al-Madinah
                  </button>
                </div>

                <button
                  onClick={handleToggleSound}
                  className="p-2 rounded-full bg-[#0a1822]/80 hover:bg-[#122837] border border-[#1d3d4e]/70 text-[#9bb8c7] hover:text-[#ffd17c] backdrop-blur-md shadow-sm transition-all"
                >
                  {isSoundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#dfb15b]" />}
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSkip();
                  }}
                  className="px-4 py-1.5 rounded-full bg-[#dfb15b] hover:bg-[#f6be3c] text-xs font-black text-[#07131b] uppercase backdrop-blur-md shadow-lg shadow-[#dfb15b]/25 transition-all cursor-pointer"
                >
                  ENTER APP
                </button>
              </div>
            </div>

            {/* Center Content: Madinah Sanctuary & habibi / HAMI.CODE */}
            <div className="relative z-20 flex flex-col items-center justify-center my-auto text-center space-y-4 sm:space-y-6">
              {/* Radiant Crescent Card */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="relative group"
              >
                <div className="absolute -inset-4 rounded-[32px] bg-gradient-to-r from-[#dfb15b]/40 via-[#ffd17c]/30 to-[#dfb15b]/40 blur-xl animate-pulse pointer-events-none" />

                <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-[30px] sm:rounded-[36px] bg-gradient-to-b from-[#132836]/90 via-[#09151e]/90 to-[#040a0e]/95 border-2 border-[#dfb15b]/70 p-2 flex items-center justify-center shadow-2xl shadow-[#dfb15b]/30 backdrop-blur-md">
                  <div className="text-5xl sm:text-6xl drop-shadow-[0_4px_16px_rgba(255,209,124,0.7)] transform -rotate-12 select-none">
                    🌙
                  </div>
                </div>
              </motion.div>

              {/* Sacred Sanctuary Callout */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="space-y-2"
              >
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0a1822]/90 border border-[#dfb15b]/50 text-xs font-mono tracking-widest text-[#ffd17c] uppercase backdrop-blur-md shadow-lg">
                  <Sparkles className="w-3.5 h-3.5 text-[#dfb15b]" />
                  <span>HAMI.CODE • AL-MADINAH AL-MUNAWWARAH</span>
                </div>

                <p className="font-arabic text-lg sm:text-2xl text-[#dfb15b] drop-shadow-[0_2px_12px_rgba(223,177,91,0.5)]">
                  الصَّلَاةُ وَالسَّلَامُ عَلَيْكَ يَا رَسُولَ اللَّهِ
                </p>
              </motion.div>

              {/* habibi Display Wordmark */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="relative"
              >
                <h2 className="font-serif font-bold text-6xl sm:text-8xl md:text-9xl tracking-tight text-[#f5f8f6]/90 hover:text-[#ffd17c] transition-colors lowercase select-none drop-shadow-[0_4px_24px_rgba(0,0,0,0.8)]">
                  habibi
                </h2>
              </motion.div>

              {/* Subtitle */}
              <p className="text-xs sm:text-sm text-[#e2ecf2] max-w-md mx-auto font-medium drop-shadow-md">
                Entering Muslim Deen — Your Daily Digital Spiritual Haven
              </p>
            </div>

            {/* Bottom Tap to Enter Indicator */}
            <div className="relative z-20 flex flex-col items-center justify-center text-center space-y-1 pb-2">
              <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#dfb15b] hover:bg-[#f6be3c] text-xs font-bold text-[#09151e] shadow-xl shadow-[#dfb15b]/30 transition-all transform active:scale-95">
                <span>Tap Anywhere to Enter Sanctuary</span>
                <ArrowRight className="w-4 h-4 text-[#09151e] animate-pulse" />
              </div>
              <p className="text-[10px] text-[#a4c2d1] drop-shadow-sm pt-1">
                Auto-opening in a moment...
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

