import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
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

const SPLASH_DURATION_MS = 8000;

const MOTES = Array.from({ length: 18 }, (_, idx) => ({
  id: idx,
  leftPct: ((idx * 5.7) % 94) + 3,
  duration: 5 + (idx % 4) * 0.9,
  delay: (idx * 0.35) % 3,
}));

export const AlohaSplashScreen: React.FC<AlohaSplashScreenProps> = ({
  isOpen,
  onClose,
  autoDismiss = true,
}) => {
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);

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
      setProgress(0);
      return;
    }

    setProgress(0);
    if (!autoDismiss) return;

    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      setProgress(Math.min(100, (elapsed / SPLASH_DURATION_MS) * 100));
    }, 50);

    const timer = setTimeout(() => {
      handleFinish();
    }, SPLASH_DURATION_MS);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [isOpen, autoDismiss]);

  const handleToggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSoundMuted(!isSoundMuted);
    sereneAudio.playClickSound();
  };

  if (!isOpen) return null;

  return (
    <div
      id="muslim-deen-aloha-firdaws-splash"
      onClick={handleFinish}
      className={`fixed inset-0 z-[100] bg-[#061c14] flex flex-col items-center justify-between p-6 sm:p-10 text-center overflow-hidden select-none cursor-pointer transition-all duration-500 ${
        isFadingOut ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Full-Bleed Sacred Mosque Background Image (Light Scrim) */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-65 md:opacity-75 scale-105 transition-all duration-1000"
        style={{ backgroundImage: `url(${GENERAL_MOSQUE_BG})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#04140e]/90 via-[#072017]/50 to-[#04140e]/70" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(223,177,91,0.22)_0%,rgba(52,211,153,0.08)_42%,transparent_75%)] pointer-events-none" />

      {/* Subtle Rising Gold Light Motes */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {MOTES.map((mote) => (
          <motion.div
            key={mote.id}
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

      {/* Top Controls (Sound + Skip) */}
      <div className="relative z-30 w-full flex items-center justify-between gap-4 pt-1">
        <div className="hidden sm:block w-20" />

        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="inline-flex items-center gap-2 text-[11px] font-mono font-bold tracking-[0.26em] text-[#F5D061] uppercase drop-shadow"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#F5D061]" />
          <span>Aloha × Firdaws Sanctuary</span>
        </motion.div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleSound}
            className="w-10 h-10 rounded-full bg-[#082218]/75 text-[#F5D061] border border-[#dfb15b]/35 hover:bg-[#0e3425] flex items-center justify-center transition-all cursor-pointer backdrop-blur-md"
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
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest bg-gradient-to-r from-[#dfb15b] to-[#f5d061] text-[#051811] hover:brightness-110 transition-all cursor-pointer shadow-md"
          >
            <span>Skip</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Center Floating Stage (No Box Container) */}
      <div className="relative z-20 flex flex-col items-center text-center px-4 my-auto max-w-lg space-y-6">
        <motion.div
          initial={{ scale: 0.78, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.23, 1, 0.32, 1] }}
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
                transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1.5 }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12 pointer-events-none"
              />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.85 }}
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

      {/* Footer (Mimicking dulcet-taffy-dd152b.netlify.app) */}
      <footer className="relative z-20 w-full max-w-md mx-auto text-center pb-3 space-y-2.5">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25 }}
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

        {autoDismiss && (
          <div className="w-44 mx-auto h-1 rounded-full bg-[#133325]/80 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#34d399] to-[#F5D061] transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </footer>
    </div>
  );
};
