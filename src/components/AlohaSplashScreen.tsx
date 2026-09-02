import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';
import { MUSLIM_HABIBI_APP_ICON } from '../navigation';

interface AlohaSplashScreenProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLiveApp?: () => void;
  onOpenInquiry?: (category: string) => void;
}

export const AlohaSplashScreen: React.FC<AlohaSplashScreenProps> = ({
  isOpen,
  onClose,
}) => {
  // 0: FIRDAWS Charity Organization
  // 1: ALOHA Group of Companies
  // 2: habibi (Muslim Habibi Sanctuary)
  const [currentStage, setCurrentStage] = useState<number>(0);
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(false);

  const handleFinish = () => {
    if (!isSoundMuted) sereneAudio.playClickSound();
    setIsFadingOut(true);
    setTimeout(() => {
      onClose();
    }, 500);
  };

  const handleAdvance = () => {
    if (!isSoundMuted) sereneAudio.playClickSound();
    if (currentStage < 2) {
      setCurrentStage((prev) => prev + 1);
    } else {
      handleFinish();
    }
  };

  // Sequential automatic timing across the 3 brand stages without progressive bars
  useEffect(() => {
    if (!isOpen) return;

    // Stage 0 -> Stage 1 after 2.3s
    const timer1 = setTimeout(() => {
      setCurrentStage(1);
    }, 2300);

    // Stage 1 -> Stage 2 after 4.6s (2.3s + 2.3s)
    const timer2 = setTimeout(() => {
      setCurrentStage(2);
    }, 4600);

    // Stage 2 -> Enter app after 7.2s
    const timer3 = setTimeout(() => {
      handleFinish();
    }, 7200);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [isOpen]);

  const handleToggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSoundMuted(!isSoundMuted);
    sereneAudio.playClickSound();
  };

  if (!isOpen) return null;

  return (
    <div
      id="muslim-deen-aloha-firdaws-splash"
      onClick={handleAdvance}
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden transition-all duration-500 select-none cursor-pointer ${
        isFadingOut ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      <AnimatePresence mode="wait">
        {/* ========================================================================= */}
        {/* STAGE 0: FIRDAWS CHARITY ORGANIZATION (Exact Image 1 Replica)            */}
        {/* ========================================================================= */}
        {currentStage === 0 && (
          <motion.div
            key="stage-firdaws"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(8px)' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10 bg-gradient-to-b from-[#062015] via-[#041910] to-[#02100a] text-white overflow-hidden"
          >
            {/* Ambient Radial Golden/Emerald Light */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] sm:w-[800px] sm:h-[800px] rounded-full bg-[#d4af37]/10 blur-3xl pointer-events-none" />

            {/* Glowing Golden Stardust in Bottom Left as in Screenshot */}
            <div className="absolute left-[6%] bottom-[10%] flex items-center gap-12 pointer-events-none opacity-70">
              <span className="w-1.5 h-1.5 rounded-full bg-[#dfb15b] shadow-[0_0_8px_#dfb15b]" />
              <span className="w-2 h-2 rounded-full bg-[#dfb15b] shadow-[0_0_10px_#dfb15b] -translate-y-2" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#dfb15b] shadow-[0_0_8px_#dfb15b] -translate-y-4" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#dfb15b] shadow-[0_0_8px_#dfb15b] -translate-y-3" />
            </div>

            {/* Top Bar: Sound Button (No Skip Button) */}
            <div className="relative z-20 flex items-center justify-end w-full max-w-7xl mx-auto">
              <button
                onClick={handleToggleSound}
                className="w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 border border-[#dfb15b]/30 flex items-center justify-center text-[#dfb15b] transition-all cursor-pointer shadow-lg active:scale-95"
                title={isSoundMuted ? 'Unmute' : 'Mute'}
                aria-label="Toggle Sound"
              >
                {isSoundMuted ? (
                  <VolumeX className="w-4 h-4 text-white/50" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#dfb15b]" />
                )}
              </button>
            </div>

            {/* Center Stage: FIRDAWS Logo & Typography */}
            <div className="relative z-10 flex flex-col items-center justify-center my-auto text-center space-y-6 max-w-3xl mx-auto px-4">
              
              {/* Center Firdaws Golden & Emerald Emblem */}
              <motion.div
                initial={{ opacity: 0, scale: 0.85, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex items-center justify-center"
              >
                {/* Golden Glow Aura */}
                <div className="absolute w-44 h-44 bg-[#dfb15b]/25 rounded-full blur-3xl animate-pulse" />

                <div className="relative w-28 h-28 sm:w-36 sm:h-36 flex items-center justify-center">
                  <svg
                    viewBox="0 0 100 100"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="w-full h-full drop-shadow-[0_6px_28px_rgba(223,177,91,0.65)]"
                  >
                    {/* Golden Star at top */}
                    <path
                      d="M50 14L52 20L58 22L52 24L50 30L48 24L42 22L48 20Z"
                      fill="#F6E05E"
                    />
                    {/* Outer Golden Crescent */}
                    <path
                      d="M68 28C62 20 50 18 40 23C26 30 20 46 27 60C32 70 44 76 56 74C42 70 34 54 40 40C44 30 54 26 68 28Z"
                      fill="url(#firdawsGoldGrad)"
                    />
                    {/* Internal Emerald Heart / Mosque Dome Leaf */}
                    <path
                      d="M50 44C44 48 38 56 42 66C46 74 54 75 58 72C66 66 64 54 58 48C55 45 52 44 50 44Z"
                      fill="url(#firdawsGreenGrad)"
                    />
                    {/* Inner glowing drop in dome */}
                    <circle cx="50" cy="56" r="3.5" fill="#FEF08A" />

                    <defs>
                      <linearGradient id="firdawsGoldGrad" x1="20" y1="20" x2="80" y2="80" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#FDE68A" />
                        <stop offset="0.5" stopColor="#D97706" />
                        <stop offset="1" stopColor="#B45309" />
                      </linearGradient>
                      <linearGradient id="firdawsGreenGrad" x1="40" y1="44" x2="65" y2="75" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#10B981" />
                        <stop offset="0.6" stopColor="#047857" />
                        <stop offset="1" stopColor="#064E3B" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </motion.div>

              {/* Big, Beautiful, Attractive FIRDAWS Typography */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.15 }}
                className="space-y-3 text-center"
              >
                <h1 className="font-cinzel font-black text-6xl sm:text-8xl md:text-9xl lg:text-[7.5rem] tracking-[0.2em] gold-foil-text uppercase drop-shadow-[0_10px_35px_rgba(0,0,0,0.9)] leading-none select-none pl-3">
                  FIRDAWS
                </h1>

                <div className="font-montserrat font-extrabold text-xs sm:text-base md:text-lg tracking-[0.45em] text-[#DFB15B] uppercase drop-shadow-md">
                  CHARITY ORGANIZATION
                </div>

                <div className="font-arabic text-xl sm:text-2xl md:text-3xl text-[#85E3B3] font-bold tracking-wide pt-1">
                  فِرْدَوْس • لِلأَعْمَالِ الْخَيْرِيَّةِ
                </div>

                <div className="flex items-center justify-center gap-3 pt-2 max-w-xl mx-auto">
                  <span className="w-8 sm:w-16 h-[1px] bg-gradient-to-r from-transparent via-[#DFB15B]/60 to-transparent" />
                  <p className="font-cormorant italic text-lg sm:text-2xl md:text-3xl text-[#E8EEE9] tracking-wider">
                    &ldquo;Empowering Lives, Shaping Futures&rdquo;
                  </p>
                  <span className="w-8 sm:w-16 h-[1px] bg-gradient-to-r from-transparent via-[#DFB15B]/60 to-transparent" />
                </div>
              </motion.div>
            </div>

            {/* Bottom Spacer */}
            <div className="relative z-20 pb-4" />
          </motion.div>
        )}

        {/* ========================================================================= */}
        {/* STAGE 1: ALOHA GROUP OF COMPANIES (Exact Image 2 Replica)                 */}
        {/* ========================================================================= */}
        {currentStage === 1 && (
          <motion.div
            key="stage-aloha"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(8px)' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10 bg-[#F4EDE4] text-[#0A2540] overflow-hidden"
          >
            {/* Concentric Circle Geometry Background as in Screenshot */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
              <div className="w-[500px] h-[500px] sm:w-[750px] sm:h-[750px] rounded-full border border-[#0A2540]/[0.06]" />
              <div className="absolute w-[360px] h-[360px] sm:w-[560px] sm:h-[560px] rounded-full border border-[#0A2540]/[0.05]" />
              <div className="absolute w-[220px] h-[220px] sm:w-[380px] sm:h-[380px] rounded-full border border-[#0A2540]/[0.04]" />
            </div>

            {/* Subtle stardust dots on bottom left */}
            <div className="absolute left-[8%] bottom-[12%] flex items-center gap-10 pointer-events-none opacity-40">
              <span className="w-1.5 h-1.5 rounded-full bg-[#0A2540]" />
              <span className="w-2 h-2 rounded-full bg-[#0A2540] -translate-y-3" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#0A2540] -translate-y-5" />
            </div>

            {/* Top Bar: Sound Button (No Skip Button) */}
            <div className="relative z-20 flex items-center justify-end w-full max-w-7xl mx-auto">
              <button
                onClick={handleToggleSound}
                className="w-10 h-10 rounded-full bg-black/5 hover:bg-black/10 border border-[#0A2540]/15 flex items-center justify-center text-[#0A2540] transition-all cursor-pointer shadow-sm active:scale-95"
                title={isSoundMuted ? 'Unmute' : 'Mute'}
                aria-label="Toggle Sound"
              >
                {isSoundMuted ? (
                  <VolumeX className="w-4 h-4 text-[#0A2540]/40" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#0A2540]" />
                )}
              </button>
            </div>

            {/* Center Stage: ALOHA Group of Companies Logo & Wordmark */}
            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-center my-auto gap-8 sm:gap-12 max-w-5xl mx-auto px-4 text-center lg:text-left">
              
              {/* 3-Tier Layered Wave / Leaf Emblem */}
              <motion.div
                initial={{ opacity: 0, scale: 0.88, x: -20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="relative w-44 h-32 sm:w-56 sm:h-44 md:w-64 md:h-48 flex-shrink-0"
              >
                <svg
                  viewBox="0 0 200 150"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-full h-full drop-shadow-[0_8px_24px_rgba(10,37,64,0.18)]"
                >
                  <defs>
                    <linearGradient id="alohaGoldGrad" x1="50" y1="20" x2="175" y2="60" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#F5D07A" />
                      <stop offset="0.6" stopColor="#C59B58" />
                      <stop offset="1" stopColor="#966F28" />
                    </linearGradient>
                    <linearGradient id="alohaBlueGrad" x1="30" y1="60" x2="170" y2="100" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#2563EB" />
                      <stop offset="0.6" stopColor="#153E63" />
                      <stop offset="1" stopColor="#0B233A" />
                    </linearGradient>
                    <linearGradient id="alohaDarkNavyGrad" x1="15" y1="95" x2="165" y2="135" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#1E3A5F" />
                      <stop offset="1" stopColor="#0A2540" />
                    </linearGradient>
                  </defs>

                  {/* Top Blade: Golden / Caramel Foil */}
                  <path
                    d="M50 48C80 20 140 25 175 45C135 60 85 58 50 48Z"
                    fill="url(#alohaGoldGrad)"
                  />
                  {/* Middle Blade: Slate Ocean Blue */}
                  <path
                    d="M30 85C65 58 130 60 170 82C125 100 70 98 30 85Z"
                    fill="url(#alohaBlueGrad)"
                  />
                  {/* Bottom Blade: Dark Navy */}
                  <path
                    d="M15 122C50 95 120 98 165 118C115 138 55 135 15 122Z"
                    fill="url(#alohaDarkNavyGrad)"
                  />
                </svg>
              </motion.div>

              {/* Big, Attractive, Prestigious ALOHA Typography */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.65, delay: 0.15 }}
                className="space-y-2"
              >
                <h1 className="font-montserrat font-black text-6xl sm:text-8xl md:text-9xl lg:text-[7.5rem] tracking-[0.04em] text-[#0A2540] uppercase leading-none select-none drop-shadow-sm">
                  ALOHA
                </h1>

                <div className="font-cinzel font-bold text-2xl sm:text-4xl md:text-5xl text-[#0A2540] tracking-[0.12em] uppercase pt-1">
                  Group of Companies
                </div>

                <div className="font-arabic text-xl sm:text-2xl text-[#153E63] font-bold tracking-wide pt-0.5">
                  مَجْمُوعَة شَرِكَات أَلُوهَا
                </div>

                <div className="flex items-center justify-center lg:justify-start gap-3 pt-3">
                  <span className="w-6 sm:w-10 h-[2px] bg-[#C59B58]" />
                  <div className="font-montserrat font-extrabold text-xs sm:text-sm md:text-base text-[#C59B58] tracking-[0.35em] uppercase">
                    PRECISION • INNOVATION • EXCELLENCE
                  </div>
                  <span className="w-6 sm:w-10 h-[2px] bg-[#C59B58]" />
                </div>
              </motion.div>
            </div>

            {/* Bottom Spacer */}
            <div className="relative z-20 pb-4" />
          </motion.div>
        )}

        {/* ========================================================================= */}
        {/* STAGE 2: habibi (Muslim Habibi Sanctuary) (Exact Image 3 Replica)        */}
        {/* ========================================================================= */}
        {currentStage === 2 && (
          <motion.div
            key="stage-habibi"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(8px)' }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10 bg-[#0B1D28] text-white overflow-hidden"
          >
            {/* Mosque Silhouette / Twilight Sky Atmospheric Background */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {/* Deep Dusk Gradient */}
              <div className="absolute inset-0 bg-gradient-to-b from-[#0A1A24] via-[#0D2433] to-[#061118] opacity-90" />

              {/* Mosque Architecture Vector Silhouette in Background */}
              <svg
                viewBox="0 0 1440 600"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="absolute bottom-0 left-0 right-0 w-full h-[65%] sm:h-[80%] opacity-20 object-cover object-bottom"
                preserveAspectRatio="none"
              >
                {/* Left Minaret */}
                <rect x="180" y="40" width="28" height="560" fill="#2A536E" />
                <polygon points="180,40 194,0 208,40" fill="#2A536E" />
                <rect x="172" y="140" width="44" height="12" fill="#2A536E" />
                <rect x="172" y="280" width="44" height="12" fill="#2A536E" />

                {/* Right Minaret */}
                <rect x="1232" y="40" width="28" height="560" fill="#2A536E" />
                <polygon points="1232,40 1246,0 1260,40" fill="#2A536E" />
                <rect x="1224" y="140" width="44" height="12" fill="#2A536E" />
                <rect x="1224" y="280" width="44" height="12" fill="#2A536E" />

                {/* Central Grand Dome */}
                <path
                  d="M420 600C420 380 540 220 720 220C900 220 1020 380 1020 600Z"
                  fill="#1B384D"
                />
                <circle cx="720" cy="200" r="10" fill="#C59B58" />

                {/* Secondary Domes */}
                <path
                  d="M260 600C260 440 350 320 480 320C610 320 700 440 700 600Z"
                  fill="#142C3D"
                />
                <path
                  d="M740 600C740 440 830 320 960 320C1090 320 1180 440 1180 600Z"
                  fill="#142C3D"
                />
              </svg>

              {/* Radial Golden Aura Behind the Icon */}
              <div className="absolute top-[35%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] sm:w-[500px] sm:h-[500px] rounded-full bg-[#dfb15b]/15 blur-3xl pointer-events-none" />

              {/* Floating Golden Stardust Nodes */}
              <div className="absolute left-[10%] bottom-[8%] w-1.5 h-1.5 rounded-full bg-[#dfb15b] shadow-[0_0_8px_#dfb15b] opacity-60" />
              <div className="absolute right-[12%] bottom-[12%] w-1.5 h-1.5 rounded-full bg-[#dfb15b] shadow-[0_0_8px_#dfb15b] opacity-60" />
            </div>

            {/* Top Bar: Pill Badge & Sound Button (No Skip Button) */}
            <div className="relative z-20 flex items-center justify-between w-full max-w-6xl mx-auto">
              {/* Top Center Pill Badge: ALOHA * FIRDAWS SANCTUARY */}
              <div className="mx-auto pl-10">
                <span className="px-4 py-1.5 rounded-full bg-black/40 border border-[#dfb15b]/50 text-[10px] sm:text-xs font-mono tracking-[0.25em] text-[#dfb15b] uppercase font-bold shadow-md flex items-center gap-2">
                  <span>✧</span>
                  <span>ALOHA × FIRDAWS SANCTUARY</span>
                </span>
              </div>

              {/* Sound Toggle */}
              <button
                onClick={handleToggleSound}
                className="w-10 h-10 rounded-full bg-black/40 hover:bg-black/60 border border-[#dfb15b]/40 flex items-center justify-center text-[#dfb15b] transition-all cursor-pointer shadow-lg active:scale-95 flex-shrink-0"
                title={isSoundMuted ? 'Unmute' : 'Mute'}
                aria-label="Toggle Sound"
              >
                {isSoundMuted ? (
                  <VolumeX className="w-4 h-4 text-white/50" />
                ) : (
                  <Volume2 className="w-4 h-4 text-[#dfb15b]" />
                )}
              </button>
            </div>

            {/* Center Stage: App Icon, habibi typography, Quranic Bismillah */}
            <div className="relative z-10 flex flex-col items-center justify-center my-auto text-center space-y-5 max-w-2xl mx-auto px-4">
              
              {/* Official Muslim Habibi App Icon */}
              <motion.div
                initial={{ opacity: 0, scale: 0.85, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                className="relative flex items-center justify-center"
              >
                <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-[32px] overflow-hidden shadow-[0_12px_40px_rgba(223,177,91,0.4)] border-2 border-[#dfb15b]/80 p-0.5 bg-gradient-to-b from-[#dfb15b] to-[#101820]">
                  <img
                    src={MUSLIM_HABIBI_APP_ICON}
                    alt="Muslim Habibi App Icon"
                    className="w-full h-full object-cover rounded-[30px]"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </motion.div>

              {/* The Wordmark: habibi */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.15 }}
                className="space-y-3 text-center"
              >
                <h1 className="font-serif font-bold text-6xl sm:text-8xl md:text-9xl lg:text-[7.5rem] tracking-tight gold-foil-text drop-shadow-[0_10px_35px_rgba(0,0,0,0.9)] lowercase leading-none select-none">
                  habibi
                </h1>

                <p className="font-sans text-sm sm:text-base md:text-lg text-slate-200 font-medium max-w-xl mx-auto leading-relaxed pt-1">
                  Your Heart&apos;s Digital Spiritual Haven &mdash; Inspiring Peace, Precision Worship &amp; Humanitarian Purpose.
                </p>
              </motion.div>

              {/* Bismillah Calligraphy & Bottom Tag */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.25 }}
                className="space-y-1.5 pt-4 text-center"
              >
                <div className="font-arabic text-xl sm:text-2xl text-[#dfb15b] font-bold tracking-wide">
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </div>
                <div className="text-[10px] sm:text-xs font-mono tracking-[0.2em] uppercase font-bold text-[#6ee7b7]">
                  <span className="text-[#dfb15b]">ALOHA</span> • <span>FIRDAWS</span> • <span className="text-[#dfb15b]">HABIBI SANCTUARY</span>
                </div>
              </motion.div>
            </div>

            {/* Bottom Spacer */}
            <div className="relative z-20 pb-2 text-center">
              <div className="text-[10px] font-mono text-white/40 tracking-wider">
                Click anywhere to enter sanctuary immediately
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
