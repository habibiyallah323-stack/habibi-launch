import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Volume2,
  VolumeX,
  ArrowRight,
  ExternalLink,
  Smartphone,
} from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';
import {
  GENERAL_MOSQUE_BG,
  MUSLIM_HABIBI_APP_ICON,
  LIVE_APP_URL,
  PLAY_STORE_URL,
} from '../navigation';

interface AlohaSplashScreenProps {
  isOpen: boolean;
  onClose: () => void;
  onEnterExperience?: (options: { muted: boolean; fromUserGesture: boolean }) => void;
  autoDismiss?: boolean;
  onOpenLiveApp?: () => void;
  onOpenInquiry?: (category: string) => void;
}

const SPLASH_DURATION_MS = 3000;
const EASE_SETTLE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const AlohaSplashScreen: React.FC<AlohaSplashScreenProps> = ({
  isOpen,
  onClose,
  onEnterExperience,
  autoDismiss = true,
}) => {
  const [isFadingOut, setIsFadingOut] = useState<boolean>(false);
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(false);
  const isFadingOutRef = React.useRef<boolean>(false);
  const isSoundMutedRef = React.useRef<boolean>(false);
  const onEnterRef = React.useRef(onEnterExperience);
  const onCloseRef = React.useRef(onClose);

  useEffect(() => {
    isSoundMutedRef.current = isSoundMuted;
  }, [isSoundMuted]);

  useEffect(() => {
    onEnterRef.current = onEnterExperience;
    onCloseRef.current = onClose;
  }, [onEnterExperience, onClose]);

  const handleFinish = React.useCallback((fromUserGesture = true) => {
    if (isFadingOutRef.current) return;
    isFadingOutRef.current = true;
    const muted = isSoundMutedRef.current;

    if (fromUserGesture) {
      if (!muted) sereneAudio.playClickSound();
      onEnterRef.current?.({ muted, fromUserGesture: true });
      isFadingOutRef.current = false;
      setIsFadingOut(false);
      onCloseRef.current();
      return;
    }

    onEnterRef.current?.({ muted, fromUserGesture: false });
    setIsFadingOut(true);
    setTimeout(() => {
      isFadingOutRef.current = false;
      setIsFadingOut(false);
      onCloseRef.current();
    }, 280);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      isFadingOutRef.current = false;
      setIsFadingOut(false);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter') {
        handleFinish(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, handleFinish]);

  useEffect(() => {
    if (!isOpen || !autoDismiss) return;
    const t = setTimeout(() => {
      handleFinish(false);
    }, SPLASH_DURATION_MS);
    return () => clearTimeout(t);
  }, [isOpen, autoDismiss, handleFinish]);

  const handleToggleSound = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextMuted = !isSoundMuted;
    setIsSoundMuted(nextMuted);
    if (!nextMuted) sereneAudio.playPrayerChime();
  };

  if (!isOpen) return null;

  return (
    <div
      id="muslim-habibi-splash"
      role="dialog"
      aria-modal="true"
      aria-label="Muslim Habibi Welcome"
      onClick={(e) => {
        const target = e.target as HTMLElement | null;
        if (target?.closest('a, button')) return;
        handleFinish(true);
      }}
      className={`fixed inset-0 z-[100] flex flex-col justify-between overflow-hidden bg-[#061812] text-[#f5f8f6] select-none cursor-pointer transition-all duration-300 ${
        isFadingOut ? 'opacity-0 scale-[1.015] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Optimized Full-Bleed Mosque Background with Gentle Arrival Scale */}
      <motion.img
        src={GENERAL_MOSQUE_BG}
        alt=""
        aria-hidden="true"
        decoding="async"
        fetchPriority="high"
        initial={{ opacity: 0, scale: 1.07 }}
        animate={{ opacity: 0.48, scale: 1 }}
        transition={{ duration: 1.4, ease: EASE_SETTLE }}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        referrerPolicy="no-referrer"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#061812]/80 via-[#071f17]/62 to-[#04120d]/92 pointer-events-none" />
      <motion.div
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.1, ease: EASE_SETTLE }}
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(223,177,91,0.22)_0%,rgba(52,211,153,0.1)_42%,transparent_72%)] pointer-events-none"
      />
      <div className="absolute inset-0 bg-islamic-pattern opacity-35 pointer-events-none" />

      {/* Top Bar */}
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: EASE_SETTLE }}
        className="relative z-20 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-[max(1rem,env(safe-area-inset-top))] pb-2 flex items-center justify-between gap-4"
      >
        <div className="flex items-center gap-2 text-xs text-[#e3eee8] whitespace-nowrap shrink-0">
          <span className="font-display font-semibold text-[#fce09b]">Aloha</span>
          <span className="text-[#8fa89b]" aria-hidden="true">·</span>
          <span className="font-display font-semibold text-[#85e3b3]">Firdaws</span>
          <span className="text-[#8fa89b] hidden sm:inline" aria-hidden="true">·</span>
          <span className="hidden sm:inline text-[#d8e6df]">Habibi Sanctuary</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleSound}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#082118]/80 hover:bg-[#0e3225] border border-[#dfb15b]/35 text-[#fce09b] flex items-center justify-center transition-colors cursor-pointer backdrop-blur-md"
            title={isSoundMuted ? 'Unmute Sound' : 'Mute Sound'}
            aria-label={isSoundMuted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {isSoundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => handleFinish(true)}
            className="min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#d4af37] hover:from-[#fce09b] hover:to-[#dfb15b] text-[#061812] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95 whitespace-nowrap shrink-0"
          >
            <span>Skip</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </motion.header>

      {/* Single Unified Center Stage with Choreographed Entrance */}
      <main className="relative z-20 flex-1 flex flex-col items-center justify-center px-5 py-4 text-center max-w-3xl mx-auto w-full">
        <div className="flex flex-col items-center w-full gap-4 sm:gap-5">
          {/* App Emblem with Rotating Gold Orbital Ring & Soft Float */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.05, ease: EASE_SETTLE }}
            className="relative flex items-center justify-center"
          >
            {/* Outer delicate rotating ring */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
              className="absolute -inset-4 sm:-inset-5 rounded-full border border-dashed border-[#dfb15b]/35 pointer-events-none"
            />
            {/* Soft radial glow pulse */}
            <motion.div
              animate={{ opacity: [0.45, 0.78, 0.45], scale: [0.96, 1.05, 0.96] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute inset-0 bg-gradient-to-tr from-[#dfb15b]/40 via-[#34d399]/20 to-transparent rounded-full blur-3xl -m-6 pointer-events-none"
            />
            {/* Emblem float */}
            <motion.img
              src={MUSLIM_HABIBI_APP_ICON}
              alt="Muslim Habibi App Icon"
              fetchPriority="high"
              decoding="async"
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
              className="relative w-28 h-28 sm:w-36 sm:h-36 object-contain drop-shadow-[0_14px_34px_rgba(0,0,0,0.65)]"
              referrerPolicy="no-referrer"
            />
          </motion.div>

          {/* Bismillah & Headline */}
          <div className="space-y-2 max-w-2xl">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2, ease: EASE_SETTLE }}
              className="font-arabic text-xl sm:text-2xl text-[#fce09b] tracking-wide drop-shadow"
            >
              بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.28, ease: EASE_SETTLE }}
              className="font-display font-bold tracking-tight text-[#ffffff] leading-[1.05] drop-shadow"
              style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)', textWrap: 'balance' }}
            >
              Muslim Habibi
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.36, ease: EASE_SETTLE }}
              className="text-sm sm:text-base text-[#e3eee8] leading-relaxed max-w-xl mx-auto"
            >
              Your heart’s digital spiritual haven — uniting prayer times, the Khatam journey, Hajj &amp; Umrah guidance, and a global Ummah sanctuary on Web and Google Play.
            </motion.p>
          </div>

          {/* Clean Feature Line */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.44, ease: EASE_SETTLE }}
            className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-[#9ed8bb]"
          >
            <span>Prayer Times</span>
            <span className="text-[#dfb15b]/70" aria-hidden="true">·</span>
            <span>Khatam Journey</span>
            <span className="text-[#dfb15b]/70" aria-hidden="true">·</span>
            <span>Hajj &amp; Umrah</span>
            <span className="text-[#dfb15b]/70" aria-hidden="true">·</span>
            <span>Ummah Chat</span>
          </motion.div>

          {/* Primary & Direct App Actions */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.52, ease: EASE_SETTLE }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3 w-full max-w-xl pt-1"
          >
            <button
              type="button"
              onClick={() => handleFinish(true)}
              className="min-h-[48px] px-6 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#d4af37] hover:from-[#fce09b] hover:to-[#dfb15b] text-[#061812] text-sm font-bold flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <span>Enter Sanctuary</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={LIVE_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => sereneAudio.playClickSound()}
              className="min-h-[48px] px-5 rounded-xl bg-[#0e2a1f]/90 hover:bg-[#174030] border border-[#34d399]/45 text-[#f5f8f6] text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 backdrop-blur-md"
            >
              <span>Open Web App</span>
              <ExternalLink className="w-4 h-4 text-[#85e3b3]" />
            </a>

            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => sereneAudio.playClickSound()}
              className="min-h-[48px] px-5 rounded-xl bg-[#0b1f18]/90 hover:bg-[#153528] border border-[#dfb15b]/45 text-[#fce09b] text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 backdrop-blur-md"
            >
              <Smartphone className="w-4 h-4" />
              <span>Google Play</span>
            </a>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.65, ease: EASE_SETTLE }}
            className="text-[11px] text-[#9ed8bb]/90 flex items-center justify-center gap-1.5"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#dfb15b]" />
            <span>
              {isSoundMuted ? 'Sound muted · tap speaker to enable' : 'Tap anywhere to enter with sound'}
            </span>
          </motion.p>
        </div>
      </main>

      {/* Unified Footer: ALOHA & Firdaws Presented Together + Auto-Enter Bar */}
      <motion.footer
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.58, ease: EASE_SETTLE }}
        className="relative z-20 w-full max-w-4xl mx-auto px-4 sm:px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3"
      >
        <div className="border-t border-[#ffffff]/15 pt-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          {/* ALOHA Group Mark */}
          <div className="flex items-center gap-2.5">
            <svg viewBox="0 0 200 160" className="w-8 h-6 shrink-0" fill="none" aria-hidden="true">
              <path
                d="M 95 32 C 120 16, 150 14, 180 26 C 150 32, 125 42, 100 59 C 80 46, 87 36, 95 32 Z"
                fill="#dfb15b"
              />
              <path
                d="M 70 56 C 100 36, 140 34, 185 54 C 150 64, 110 74, 75 89 C 60 76, 65 62, 70 56 Z"
                fill="#c58f54"
              />
              <path
                d="M 27 92 C 55 72, 100 72, 145 96 C 170 110, 180 110, 180 110 C 145 122, 100 120, 60 102 C 43 94, 30 92, 27 92 Z"
                fill="#85e3b3"
              />
              <path
                d="M 5 122 C 40 98, 90 100, 135 130 C 165 148, 180 146, 180 146 C 140 162, 85 156, 40 132 C 20 122, 10 122, 5 122 Z"
                fill="#34d399"
              />
            </svg>
            <div className="leading-tight">
              <div className="text-xs font-semibold text-[#f5f8f6]">ALOHA Group of Companies</div>
              <div className="text-[11px] text-[#b4ccc0]">Precision · Innovation · Excellence</div>
            </div>
          </div>

          {/* Firdaws Charity Mark */}
          <div className="flex items-center gap-2.5">
            <svg viewBox="0 0 200 200" className="w-7 h-7 shrink-0" fill="none" aria-hidden="true">
              <path
                d="M 52 108 C 50 72, 74 38, 114 32 C 146 27, 168 45, 172 65 C 160 52, 138 46, 118 52 C 86 62, 68 88, 70 120 C 72 138, 80 152, 92 162 C 68 152, 54 132, 52 108 Z"
                fill="#dfb15b"
              />
              <path
                d="M 102 44 C 114 62, 134 78, 140 102 C 136 102, 130 92, 122 84 C 114 76, 106 68, 102 58 C 98 68, 90 76, 82 84 C 74 92, 68 102, 64 102 C 70 78, 90 62, 102 44 Z"
                fill="#fce09b"
              />
              <path
                d="M 42 135 C 44 106, 68 88, 82 82 C 76 96, 78 112, 88 124 C 94 132, 102 136, 110 138 C 90 144, 68 140, 52 128 C 46 138, 48 150, 58 160 C 74 176, 108 184, 142 172 C 158 166, 168 154, 172 142 C 160 152, 142 158, 124 158 C 92 158, 62 146, 42 135 Z"
                fill="#34d399"
              />
              <path
                d="M 102 124 C 98 118, 92 108, 92 102 C 92 96, 96 92, 102 96 C 108 92, 112 96, 112 102 C 112 108, 106 118, 102 124 Z"
                fill="#fce09b"
              />
            </svg>
            <div className="leading-tight">
              <div className="text-xs font-semibold text-[#f5f8f6]">Firdaws Charity Organization</div>
              <div className="text-[11px] text-[#b4ccc0]">Empowering Lives · Shaping Futures</div>
            </div>
          </div>
        </div>

        {/* Smooth Auto-Enter Progress Line */}
        {autoDismiss && (
          <div className="mt-3 h-0.5 w-full bg-[#ffffff]/10 rounded-full overflow-hidden">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: SPLASH_DURATION_MS / 1000, ease: 'linear' }}
              style={{ transformOrigin: 'left center' }}
              className="h-full w-full bg-gradient-to-r from-[#34d399] via-[#dfb15b] to-[#fce09b]"
            />
          </div>
        )}
      </motion.footer>
    </div>
  );
};
