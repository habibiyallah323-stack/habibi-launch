import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, ArrowRight, Moon, Sparkles } from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';
import { GENERAL_MOSQUE_BG, MUSLIM_HABIBI_APP_ICON } from '../navigation';

interface AlohaSplashScreenProps {
  isOpen: boolean;
  onClose: () => void;
  autoDismiss?: boolean;
  onOpenLiveApp?: () => void;
  onOpenInquiry?: (category: string) => void;
}

type SplashStage = 'aloha' | 'firdaws' | 'habibi';

const STAGE_DURATIONS: Record<SplashStage, number> = {
  aloha: 2400,
  firdaws: 2400,
  habibi: 3200,
};

const MOTES = Array.from({ length: 18 }, (_, idx) => ({
  id: idx,
  leftPct: ((idx * 5.7) % 94) + 3,
  duration: 4.8 + (idx % 4) * 0.8,
  delay: (idx * 0.28) % 2.4,
}));

export const AlohaSplashScreen: React.FC<AlohaSplashScreenProps> = ({
  isOpen,
  onClose,
  autoDismiss = true,
}) => {
  const [stage, setStage] = useState<SplashStage>('aloha');
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(false);

  const handleFinish = () => {
    if (isFadingOut) return;
    if (!isSoundMuted) sereneAudio.playClickSound();
    setIsFadingOut(true);
    setTimeout(() => {
      setIsFadingOut(false);
      onClose();
    }, 350);
  };

  useEffect(() => {
    if (!isOpen) {
      setIsFadingOut(false);
      setStage('aloha');
      return;
    }
    setStage('aloha');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !autoDismiss) return;

    if (stage === 'aloha') {
      const t = setTimeout(() => setStage('firdaws'), STAGE_DURATIONS.aloha);
      return () => clearTimeout(t);
    }
    if (stage === 'firdaws') {
      const t = setTimeout(() => setStage('habibi'), STAGE_DURATIONS.firdaws);
      return () => clearTimeout(t);
    }
    if (stage === 'habibi') {
      const t = setTimeout(() => handleFinish(), STAGE_DURATIONS.habibi);
      return () => clearTimeout(t);
    }
  }, [isOpen, autoDismiss, stage]);

  const handleStageAdvance = () => {
    if (!isSoundMuted) sereneAudio.playClickSound();
    if (stage === 'aloha') {
      setStage('firdaws');
    } else if (stage === 'firdaws') {
      setStage('habibi');
    } else {
      handleFinish();
    }
  };

  const handleToggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !isSoundMuted;
    setIsSoundMuted(nextMuted);
    if (!nextMuted) sereneAudio.playPrayerChime();
  };

  if (!isOpen) return null;

  return (
    <div
      id="muslim-deen-aloha-firdaws-splash"
      onClick={handleStageAdvance}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden select-none cursor-pointer transition-all duration-500 ${
        isFadingOut ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Top Right Controls: Sound Toggle + Skip */}
      <div className="absolute top-5 right-5 sm:top-6 sm:right-6 z-50 flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleToggleSound}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-md backdrop-blur-md ${
            stage === 'aloha'
              ? 'bg-[#0A3656]/10 text-[#0A3656] hover:bg-[#0A3656]/20 border border-[#0A3656]/20'
              : stage === 'firdaws'
              ? 'bg-[#031F19]/80 text-[#F5D061] border border-emerald-700/40 hover:bg-[#031F19]'
              : 'bg-[#082218]/80 text-[#F5D061] border border-[#dfb15b]/35 hover:bg-[#0e3425]'
          }`}
          title={isSoundMuted ? 'Unmute Sound' : 'Mute Sound'}
          aria-label="Toggle Sound"
        >
          {isSoundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleFinish();
          }}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer shadow-md active:scale-95 backdrop-blur-md ${
            stage === 'aloha'
              ? 'bg-[#0A3656] text-[#F5EDE0] hover:bg-[#06243A]'
              : 'bg-gradient-to-r from-[#D4AF37] to-[#F5D061] text-[#031F19] hover:brightness-110'
          }`}
        >
          <span>Skip</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>

      {/* Interactive 3-Stage Sequence Switcher Dots */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2">
        {(['aloha', 'firdaws', 'habibi'] as SplashStage[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStage(item);
            }}
            aria-label={`View ${item} splash screen`}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              stage === item
                ? stage === 'aloha'
                  ? 'w-7 bg-[#0A3656]'
                  : 'w-7 bg-[#F5D061]'
                : stage === 'aloha'
                ? 'w-2 bg-[#0A3656]/30'
                : 'w-2 bg-white/30'
            }`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* SCREEN 1: ALOHA GROUP OF COMPANIES */}
        {stage === 'aloha' && (
          <motion.div
            key="screen-aloha"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.02, filter: 'blur(8px)' }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 bg-[#F5EDE0] flex flex-col items-center justify-center p-6 text-center overflow-hidden"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.75)_0%,rgba(245,237,224,0.9)_60%,rgba(235,224,208,1)_100%)] pointer-events-none" />

            {/* Subtle Rotating Orbit Rings */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 50, repeat: Infinity, ease: 'linear' }}
                className="w-[460px] h-[460px] sm:w-[640px] sm:h-[640px] rounded-full border border-[#C58F54]/30 border-dashed"
              />
              <div className="absolute w-[340px] h-[340px] sm:w-[480px] sm:h-[480px] rounded-full border border-[#0A3656]/15" />
            </div>

            {/* Subtle Rising Accent Particles */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {MOTES.slice(0, 14).map((mote) => (
                <motion.div
                  key={`aloha-mote-${mote.id}`}
                  initial={{ opacity: 0.2, y: '105vh' }}
                  animate={{ opacity: [0.2, 0.65, 0.2], y: '-10vh' }}
                  transition={{
                    duration: mote.duration,
                    repeat: Infinity,
                    ease: 'linear',
                    delay: mote.delay,
                  }}
                  style={{ left: `${mote.leftPct}%` }}
                  className="absolute w-1.5 h-1.5 rounded-full bg-gradient-to-tr from-[#C58F54] to-[#0A3656] opacity-40"
                />
              ))}
            </div>

            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8 max-w-xl mx-auto"
            >
              <div className="w-32 h-24 sm:w-40 sm:h-30 shrink-0 filter drop-shadow-md">
                <svg viewBox="0 0 200 160" className="w-full h-full" fill="none">
                  <motion.path
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.1, ease: 'easeOut' }}
                    d="M 95 32 C 120 16, 150 14, 180 26 C 150 32, 125 42, 100 59 C 80 46, 87 36, 95 32 Z"
                    fill="#C58F54"
                  />
                  <motion.path
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.2, ease: 'easeOut' }}
                    d="M 70 56 C 100 36, 140 34, 185 54 C 150 64, 110 74, 75 89 C 60 76, 65 62, 70 56 Z"
                    fill="#B8824A"
                  />
                  <motion.path
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
                    d="M 27 92 C 55 72, 100 72, 145 96 C 170 110, 180 110, 180 110 C 145 122, 100 120, 60 102 C 43 94, 30 92, 27 92 Z"
                    fill="#0A3656"
                  />
                  <motion.path
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
                    d="M 5 122 C 40 98, 90 100, 135 130 C 165 148, 180 146, 180 146 C 140 162, 85 156, 40 132 C 20 122, 10 122, 5 122 Z"
                    fill="#062A45"
                  />
                </svg>
              </div>

              <motion.div
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.7, delay: 0.25, ease: 'easeOut' }}
                className="text-center sm:text-left flex flex-col justify-center"
              >
                <h1 className="text-5xl sm:text-7xl font-black tracking-[0.06em] text-[#0A3656] font-sans leading-none">
                  ALOHA
                </h1>
                <p className="text-lg sm:text-2xl font-medium text-[#0A3656] tracking-normal mt-2">
                  Group of Companies
                </p>
                <p className="text-[10px] font-bold tracking-[0.25em] text-[#C58F54] uppercase mt-2">
                  Precision • Innovation • Excellence
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        )}

        {/* SCREEN 2: FIRDAWS CHARITY ORGANIZATION */}
        {stage === 'firdaws' && (
          <motion.div
            key="screen-firdaws"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.02, filter: 'blur(8px)' }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 bg-[#031F19] flex flex-col items-center justify-center p-6 text-center overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-[#02130F] via-[#031F19] to-[#042A22]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.22)_0%,rgba(212,175,55,0.1)_45%,transparent_75%)] pointer-events-none" />

            {/* Rising Gold Sparkles */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {MOTES.map((mote) => (
                <motion.div
                  key={`firdaws-mote-${mote.id}`}
                  initial={{ opacity: 0.2, y: '105vh' }}
                  animate={{ opacity: [0.2, 0.85, 0.2], y: '-10vh' }}
                  transition={{
                    duration: mote.duration,
                    repeat: Infinity,
                    ease: 'linear',
                    delay: mote.delay,
                  }}
                  style={{ left: `${mote.leftPct}%` }}
                  className="absolute w-1.5 h-1.5 rounded-full bg-gradient-to-t from-[#D4AF37] to-[#FFF2B2] shadow-[0_0_10px_#F5D061]"
                />
              ))}
            </div>

            <motion.div
              initial={{ scale: 0.85, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex flex-col items-center space-y-5 max-w-md mx-auto"
            >
              <div className="relative">
                <motion.div
                  animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.75, 0.4] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 bg-[#D4AF37]/25 rounded-full blur-2xl -m-4 pointer-events-none"
                />
                <div className="w-28 h-28 sm:w-36 sm:h-36 filter drop-shadow-[0_6px_30px_rgba(212,175,55,0.5)]">
                  <svg
                    viewBox="0 0 200 200"
                    className="w-full h-full"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <defs>
                      <linearGradient id="firdawsGreen" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#10B981" />
                        <stop offset="40%" stopColor="#0B5345" />
                        <stop offset="100%" stopColor="#042C23" />
                      </linearGradient>
                      <linearGradient id="firdawsGold" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FFF2B2" />
                        <stop offset="25%" stopColor="#F5D061" />
                        <stop offset="65%" stopColor="#D4AF37" />
                        <stop offset="100%" stopColor="#996515" />
                      </linearGradient>
                      <linearGradient id="firdawsHeartGold" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#FFF9D6" />
                        <stop offset="50%" stopColor="#F5D061" />
                        <stop offset="100%" stopColor="#D4AF37" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 52 108 C 50 72, 74 38, 114 32 C 146 27, 168 45, 172 65 C 160 52, 138 46, 118 52 C 86 62, 68 88, 70 120 C 72 138, 80 152, 92 162 C 68 152, 54 132, 52 108 Z"
                      fill="url(#firdawsGold)"
                    />
                    <circle cx="102" cy="24" r="3.5" fill="url(#firdawsGold)" />
                    <path
                      d="M 102 16 C 103 21, 107 23, 111 24 C 107 25, 103 27, 102 32 C 101 27, 97 25, 93 24 C 97 23, 101 21, 102 16 Z"
                      fill="url(#firdawsGold)"
                    />
                    <path
                      d="M 102 44 C 114 62, 134 78, 140 102 C 136 102, 130 92, 122 84 C 114 76, 106 68, 102 58 C 98 68, 90 76, 82 84 C 74 92, 68 102, 64 102 C 70 78, 90 62, 102 44 Z"
                      fill="url(#firdawsGold)"
                    />
                    <circle cx="80" cy="94" r="7.5" fill="url(#firdawsGreen)" />
                    <circle cx="124" cy="94" r="7.5" fill="url(#firdawsGreen)" />
                    <path
                      d="M 42 135 C 44 106, 68 88, 82 82 C 76 96, 78 112, 88 124 C 94 132, 102 136, 110 138 C 90 144, 68 140, 52 128 C 46 138, 48 150, 58 160 C 74 176, 108 184, 142 172 C 158 166, 168 154, 172 142 C 160 152, 142 158, 124 158 C 92 158, 62 146, 42 135 Z"
                      fill="url(#firdawsGreen)"
                    />
                    <path
                      d="M 162 135 C 160 106, 136 88, 122 82 C 128 96, 126 112, 116 124 C 110 132, 102 136, 94 138 C 114 144, 136 140, 152 128 C 158 138, 156 150, 146 160 C 138 168, 120 176, 102 178 C 122 178, 146 170, 160 154 C 168 144, 166 138, 162 135 Z"
                      fill="url(#firdawsGreen)"
                    />
                    <path
                      d="M 102 124 C 98 118, 92 108, 92 102 C 92 96, 96 92, 102 96 C 108 92, 112 96, 112 102 C 112 108, 106 118, 102 124 Z"
                      fill="url(#firdawsHeartGold)"
                    />
                  </svg>
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="space-y-2"
              >
                <h2 className="text-4xl sm:text-5xl font-black tracking-[0.08em] text-white font-sans">
                  FIRDAWS
                </h2>
                <p className="text-xs sm:text-sm font-black tracking-[0.25em] text-[#F5D061] uppercase">
                  Charity Organization
                </p>
                <p className="text-sm sm:text-base font-serif italic text-emerald-300/90 pt-1">
                  “Empowering Lives, Shaping Futures”
                </p>
              </motion.div>
            </motion.div>
          </motion.div>
        )}

        {/* SCREEN 3: HABIBI SANCTUARY (Full-Bleed Containerless Hero) */}
        {stage === 'habibi' && (
          <motion.div
            key="screen-habibi"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.04, filter: 'blur(12px)' }}
            transition={{ duration: 0.65 }}
            className="absolute inset-0 bg-[#061c14] flex flex-col items-center justify-between p-6 sm:p-10 text-center overflow-hidden"
          >
            {/* Full-Bleed Sacred Mosque Background Image */}
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-65 md:opacity-75 scale-105 transition-all duration-1000"
              style={{ backgroundImage: `url(${GENERAL_MOSQUE_BG})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#04140e]/88 via-[#072017]/48 to-[#04140e]/68" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(223,177,91,0.22)_0%,rgba(52,211,153,0.08)_42%,transparent_75%)] pointer-events-none" />

            {/* Subtle Rising Gold Light Motes */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {MOTES.map((mote) => (
                <motion.div
                  key={`habibi-mote-${mote.id}`}
                  initial={{ opacity: 0.15, y: '105vh' }}
                  animate={{ y: '-10vh', opacity: [0.15, 0.85, 0.15] }}
                  transition={{
                    duration: mote.duration,
                    repeat: Infinity,
                    ease: 'linear',
                    delay: mote.delay,
                  }}
                  style={{ left: `${mote.leftPct}%` }}
                  className="absolute w-1.5 h-1.5 rounded-full bg-gradient-to-t from-[#F5D061] to-[#FFE27A] shadow-[0_0_10px_#F5D061]"
                />
              ))}
            </div>

            {/* Top Sanctuary Header */}
            <div className="relative z-20 w-full flex items-center justify-center pt-1">
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-mono font-bold tracking-[0.26em] text-[#F5D061] uppercase drop-shadow"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F5D061]" />
                <span>Aloha × Firdaws Sanctuary</span>
              </motion.div>
            </div>

            {/* Center Open Floating Crest */}
            <div className="relative z-20 flex flex-col items-center text-center px-4 my-auto max-w-lg space-y-6">
              <motion.div
                initial={{ scale: 0.78, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
                className="relative"
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-[#dfb15b]/40 via-[#f5d061]/25 to-[#34d399]/20 rounded-full blur-3xl -m-6 pointer-events-none" />
                <div className="w-28 h-28 md:w-36 md:h-36 rounded-[2.6rem] bg-gradient-to-b from-[#FFE8A3] via-[#DFB15B] to-[#0E3425] p-[2px] shadow-[0_0_45px_rgba(245,208,97,0.45)] relative overflow-hidden">
                  <div className="w-full h-full bg-[#061c14]/92 backdrop-blur-xl rounded-[2.5rem] flex items-center justify-center relative overflow-hidden p-2">
                    <img
                      src={MUSLIM_HABIBI_APP_ICON}
                      alt="Muslim Habibi Emblem"
                      className="w-full h-full object-cover rounded-[2.1rem] opacity-90"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#051710]/55 via-transparent to-transparent flex items-end justify-center pb-2.5">
                      <Moon className="w-5 h-5 text-[#F5D061] fill-[#F5D061]/30 drop-shadow" />
                    </div>
                    <motion.div
                      animate={{ x: ['-160%', '220%'] }}
                      transition={{
                        duration: 2.6,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        repeatDelay: 1.2,
                      }}
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 pointer-events-none"
                    />
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.15, duration: 0.75 }}
                className="space-y-3"
              >
                <h1 className="text-6xl md:text-7xl font-serif font-black text-transparent bg-clip-text bg-gradient-to-b from-[#FFFBF0] via-[#F5D061] to-[#DFB15B] tracking-tight drop-shadow-[0_4px_24px_rgba(0,0,0,0.85)] lowercase leading-none">
                  habibi
                </h1>
                <p className="text-xs sm:text-sm text-[#e8f0eb] max-w-sm mx-auto leading-relaxed font-medium drop-shadow">
                  Your Heart’s Digital Spiritual Haven — Inspiring Peace, Precision Worship &amp; Humanitarian Purpose.
                </p>
              </motion.div>
            </div>

            {/* Footer */}
            <footer className="relative z-20 w-full max-w-md mx-auto text-center pb-6">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="flex flex-col items-center justify-center gap-1.5"
              >
                <span className="text-[#F5D061] font-arabic text-xl md:text-2xl tracking-wide drop-shadow-[0_2px_12px_rgba(245,208,97,0.65)]">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </span>
                <div className="flex items-center justify-center gap-2 text-[10px] font-mono font-bold tracking-[0.25em] uppercase text-[#cbdcd3]">
                  <span className="text-[#F5D061]">Aloha</span>
                  <span className="text-[#DFB15B]">•</span>
                  <span className="text-[#34D399]">Firdaws</span>
                  <span className="text-[#DFB15B]">•</span>
                  <span>Habibi Sanctuary</span>
                </div>
              </motion.div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
