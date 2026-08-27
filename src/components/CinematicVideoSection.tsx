import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Sparkles, Smartphone, Monitor, Tablet, CheckCircle, ArrowRight, Gift } from 'lucide-react';
import { VipPass } from '../types';
import { sereneAudio } from '../utils/audioPlayer';

interface CinematicVideoSectionProps {
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  vipPass: VipPass | null;
  isSplashOpen?: boolean;
}

interface Scene {
  id: number;
  title: string;
  arabicTitle: string;
  subtitle: string;
  narration: string;
  icon: string;
  badge: string;
  lightTone: string;
}

export const CinematicVideoSection: React.FC<CinematicVideoSectionProps> = ({
  onOpenVipModal,
  onOpenLiveAppModal,
  vipPass,
  isSplashOpen = false,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentSceneIndex, setCurrentSceneIndex] = useState<number>(0);
  const [viewMode, setViewMode] = useState<'mobile' | 'tablet' | 'cinema'>('mobile');
  const [divineLightLevel, setDivineLightLevel] = useState<number>(85); // 0 to 100
  const [isVoiceEnabled, setIsVoiceEnabled] = useState<boolean>(true);
  const [speechSpeed, setSpeechSpeed] = useState<number>(0.92); // Calm, gentle cadence
  const [spokenWordIndex, setSpokenWordIndex] = useState<number>(-1);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [isSpeechSpeaking, setIsSpeechSpeaking] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const scenes: Scene[] = [
    {
      id: 1,
      title: 'Dawn of Serenity & Precise Adhan',
      arabicTitle: 'أوقات الصلاة والأذان الخاشع',
      subtitle: 'Astronomical solar calculations for every prayer worldwide',
      narration: 'Welcome to Muslim Habibi. Awaken your soul with accurate prayer times and peaceful Adhan reminders crafted to deepen your serenity every day.',
      icon: '🕌',
      badge: 'SACRED TIMING',
      lightTone: 'from-[#34d399]/40 via-[#d4af37]/30 to-transparent',
    },
    {
      id: 2,
      title: 'Precision 3D Qibla Direction',
      arabicTitle: 'بوصلة القبلة الدقيقة إلى الكعبة',
      subtitle: 'Direct geodetic orientation to the Holy Kaaba',
      narration: 'Never lose your sacred direction. Muslim Habibi aligns your heart directly towards the Holy Kaaba in Makkah with spherical trigonometric precision.',
      icon: '🧭',
      badge: '3D COMPASS',
      lightTone: 'from-[#dfb15b]/50 via-[#34d399]/25 to-transparent',
    },
    {
      id: 3,
      title: 'Soulful Quran Reflections & Authentic Duas',
      arabicTitle: 'القرآن الكريم والأدعية المأثورة',
      subtitle: 'Daily ayahs, soothing recitations, and prophetic wisdom',
      narration: 'Find tranquility in the words of Allah. Explore daily ayahs with soothing recitations, authentic supplications for every trial, and prophetic wisdom.',
      icon: '📖',
      badge: 'DIVINE GUIDANCE',
      lightTone: 'from-[#34d399]/50 via-[#f6be3c]/35 to-transparent',
    },
    {
      id: 4,
      title: 'Noor Talk: A Pure Ummah Community',
      arabicTitle: 'نور توك • ملتقى الأمة الإسلامية',
      subtitle: 'Uplifting Islamic traits, duas & spiritual habits',
      narration: 'Connect with a respectful global Ummah on Noor Talk. Share Islamic habits, ask for sincere duas, and inspire others without toxic algorithms or ads.',
      icon: '✨',
      badge: 'NOOR TALK FEED',
      lightTone: 'from-[#dfb15b]/45 via-[#2dd4bf]/35 to-transparent',
    },
    {
      id: 5,
      title: 'Aloha Sanctuary & Free VIP Rewards',
      arabicTitle: 'ملاذ ألوها • كود كبار الشخصيات المجاني',
      subtitle: 'Zero-fee Halal Souq & lifetime premium access',
      narration: 'Elevate your spiritual journey with Muslim Habibi. Claim your free lifetime VIP code today for zero-fee marketplace checkout and full premium features.',
      icon: '🌙',
      badge: 'VIP ACCESS',
      lightTone: 'from-[#f6be3c]/60 via-[#34d399]/40 to-transparent',
    },
  ];

  const currentScene = scenes[currentSceneIndex];
  const narrationWords = currentScene.narration.split(' ');

  // Clear all active timers & speech synthesis
  const stopCurrentNarration = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeechSpeaking(false);
  };

  // Play narration and complete the whole sentence before next scene
  useEffect(() => {
    stopCurrentNarration();
    setSpokenWordIndex(-1);
    setProgressPercent(0);

    if (!isPlaying || isSplashOpen) return;

    const scene = scenes[currentSceneIndex];
    const isSynthAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window;

    if (isVoiceEnabled && isSynthAvailable) {
      const utterance = new SpeechSynthesisUtterance(scene.narration);
      utterance.rate = speechSpeed;
      utterance.pitch = 1.05;

      // Select gentle natural voice if present
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(
        (v) => (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Karen')) && v.lang.startsWith('en')
      );
      if (preferred) utterance.voice = preferred;

      // Track spoken word boundary
      utterance.onboundary = (e) => {
        if (e.name === 'word') {
          const textUpToChar = scene.narration.substring(0, e.charIndex + e.charLength);
          const currentWordCount = textUpToChar.trim().split(/\s+/).length;
          setSpokenWordIndex(currentWordCount - 1);
        }
      };

      utterance.onstart = () => {
        setIsSpeechSpeaking(true);
      };

      // Progress animation estimate
      const estimatedDurationMs = (narrationWords.length * 360) / speechSpeed + 1500;
      const startTime = Date.now();

      progressIntervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const pct = Math.min(95, (elapsed / estimatedDurationMs) * 100);
        setProgressPercent(pct);
      }, 60);

      // GUARANTEE: The speech must completely finish all sentences before scene advances!
      utterance.onend = () => {
        setIsSpeechSpeaking(false);
        setSpokenWordIndex(narrationWords.length - 1);
        setProgressPercent(100);

        if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);

        // Pleasant 1.2s pause after finishing the sentence before moving to next scene
        timerRef.current = setTimeout(() => {
          setCurrentSceneIndex((prev) => (prev + 1) % scenes.length);
        }, 1200);
      };

      utterance.onerror = () => {
        // Fallback if audio device errors
        fallbackTextTimer(scene.narration);
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } else {
      fallbackTextTimer(scene.narration);
    }

    return () => {
      stopCurrentNarration();
    };
  }, [currentSceneIndex, isPlaying, isVoiceEnabled, speechSpeed, isSplashOpen]);

  const fallbackTextTimer = (text: string) => {
    const wordCount = text.split(' ').length;
    const durationMs = Math.max(6500, wordCount * 380 + 2000);
    const startTime = Date.now();

    progressIntervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      setProgressPercent(pct);

      const wordIdx = Math.floor((elapsed / durationMs) * wordCount);
      setSpokenWordIndex(wordIdx);
    }, 60);

    timerRef.current = setTimeout(() => {
      setCurrentSceneIndex((prev) => (prev + 1) % scenes.length);
    }, durationMs);
  };

  const handleNextScene = () => {
    sereneAudio.playClickSound();
    stopCurrentNarration();
    setCurrentSceneIndex((prev) => (prev + 1) % scenes.length);
  };

  const handlePrevScene = () => {
    sereneAudio.playClickSound();
    stopCurrentNarration();
    setCurrentSceneIndex((prev) => (prev - 1 + scenes.length) % scenes.length);
  };

  const handleTogglePlay = () => {
    sereneAudio.playClickSound();
    setIsPlaying(!isPlaying);
  };

  const handleToggleVoice = () => {
    sereneAudio.playClickSound();
    setIsVoiceEnabled(!isVoiceEnabled);
  };

  return (
    <section id="cinematic-video" className="py-16 sm:py-24 bg-[#050d0a] text-[#e8eee9] relative overflow-hidden border-b border-[#1c3f31]">
      
      {/* Background Divine Light Ambience */}
      <div 
        className="absolute inset-0 pointer-events-none transition-opacity duration-1000"
        style={{ opacity: divineLightLevel / 100 }}
      >
        {/* Divine God Rays radiating from top */}
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[700px] bg-[radial-gradient(ellipse_at_top,#d4af37_0%,#10b981_20%,transparent_70%)] blur-3xl opacity-30 animate-pulse" style={{ animationDuration: '6s' }} />
        
        {/* Animated Conic Light Ray rotation */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[conic-gradient(from_0deg_at_50%_50%,rgba(212,175,55,0.15)_0deg,transparent_60deg,rgba(52,211,153,0.15)_120deg,transparent_180deg,rgba(212,175,55,0.15)_240deg,transparent_300deg)] rounded-full animate-spin-slow pointer-events-none" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#12281e] border border-[#23533e] text-xs font-semibold text-[#85e3b3] mb-3 shadow-md">
            <Sparkles className="w-3.5 h-3.5 text-[#dfb15b]" />
            <span>CINEMATIC NARRATION & DIVINE LIGHT</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#f3f7f4]">
            Experience the <span className="gold-gradient-text">Divine Light</span> of Muslim Habibi
          </h2>

          <p className="text-xs sm:text-sm text-[#9cb5a8] max-w-xl mx-auto mt-2">
            Complete spoken audio narration walking you through the sacred benefits of daily Islamic practice.
          </p>

          {/* Sizing & Controls Toolbar */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mt-6">
            
            {/* Sizing Selector */}
            <div className="inline-flex p-1 rounded-xl bg-[#0c1c16] border border-[#1e4333]">
              <button
                id="view-mode-mobile"
                onClick={() => {
                  sereneAudio.playClickSound();
                  setViewMode('mobile');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                  viewMode === 'mobile'
                    ? 'bg-[#1e4a37] text-[#dfb15b] shadow-sm font-semibold'
                    : 'text-[#8fa89b] hover:text-[#e8eee9]'
                }`}
                title="Mobile Phone Sizing (9:16)"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile Frame</span>
              </button>

              <button
                id="view-mode-tablet"
                onClick={() => {
                  sereneAudio.playClickSound();
                  setViewMode('tablet');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                  viewMode === 'tablet'
                    ? 'bg-[#1e4a37] text-[#dfb15b] shadow-sm font-semibold'
                    : 'text-[#8fa89b] hover:text-[#e8eee9]'
                }`}
                title="Tablet Sizing (4:3)"
              >
                <Tablet className="w-3.5 h-3.5" />
                <span>Tablet</span>
              </button>

              <button
                id="view-mode-cinema"
                onClick={() => {
                  sereneAudio.playClickSound();
                  setViewMode('cinema');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                  viewMode === 'cinema'
                    ? 'bg-[#1e4a37] text-[#dfb15b] shadow-sm font-semibold'
                    : 'text-[#8fa89b] hover:text-[#e8eee9]'
                }`}
                title="Cinema Widescreen Sizing (16:9)"
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Cinema</span>
              </button>
            </div>

            {/* Voice Narration Toggle */}
            <button
              id="toggle-voice-narration"
              onClick={handleToggleVoice}
              className={`px-3 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all ${
                isVoiceEnabled
                  ? 'bg-[#163628] border-[#31694f] text-[#85e3b3]'
                  : 'bg-[#101e18] border-[#20362b] text-[#6e8579]'
              }`}
            >
              {isVoiceEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#34d399]" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{isVoiceEnabled ? (isSpeechSpeaking ? 'Speaking...' : 'Voice: ON') : 'Voice Muted'}</span>
            </button>

            {/* Voice Cadence Speed selector */}
            {isVoiceEnabled && (
              <div className="inline-flex p-1 rounded-xl bg-[#0c1c16] border border-[#1e4333] text-xs">
                <button
                  onClick={() => setSpeechSpeed(0.85)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all ${
                    speechSpeed === 0.85 ? 'bg-[#1e4a37] text-[#dfb15b] font-bold' : 'text-[#8fa89b]'
                  }`}
                  title="Calm & Measured Speech"
                >
                  Calm
                </button>
                <button
                  onClick={() => setSpeechSpeed(0.95)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all ${
                    speechSpeed === 0.95 ? 'bg-[#1e4a37] text-[#dfb15b] font-bold' : 'text-[#8fa89b]'
                  }`}
                  title="Natural Speech"
                >
                  Natural
                </button>
                <button
                  onClick={() => setSpeechSpeed(1.1)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all ${
                    speechSpeed === 1.1 ? 'bg-[#1e4a37] text-[#dfb15b] font-bold' : 'text-[#8fa89b]'
                  }`}
                  title="Brisk Speech"
                >
                  Brisk
                </button>
              </div>
            )}

            {/* Divine Light Intensity Slider */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0c1c16] border border-[#1e4333] text-xs">
              <span className="text-[#dfb15b] font-medium flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> Divine Light:
              </span>
              <input
                type="range"
                min="20"
                max="100"
                value={divineLightLevel}
                onChange={(e) => setDivineLightLevel(Number(e.target.value))}
                className="w-16 sm:w-20 accent-[#dfb15b] cursor-pointer"
                title="Adjust Divine Light Intensity"
              />
              <span className="text-[#8fa89b] font-mono text-[11px] w-6">{divineLightLevel}%</span>
            </div>
          </div>
        </div>

        {/* Video Canvas Container (Adaptive Sizing) */}
        <div className="flex justify-center">
          
          <div
            className={`transition-all duration-500 relative rounded-3xl bg-[#06120d] border-2 border-[#2b5945] shadow-2xl overflow-hidden flex flex-col ${
              viewMode === 'mobile'
                ? 'w-full max-w-[340px] sm:max-w-[380px] min-h-[560px] sm:min-h-[600px] rounded-[44px] p-3 border-4 border-[#244c3b]'
                : viewMode === 'tablet'
                ? 'w-full max-w-2xl aspect-[4/3] p-4'
                : 'w-full max-w-4xl aspect-[16/9] p-5'
            }`}
          >
            {/* Mobile Notch for Mobile Mode */}
            {viewMode === 'mobile' && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-40 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-[#11221b] mr-4" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#1b4332]" />
              </div>
            )}

            {/* Inner Video Screen Stage */}
            <div className="relative w-full h-full rounded-[30px] overflow-hidden bg-gradient-to-b from-[#081812] via-[#0a1e16] to-[#040907] flex flex-col justify-between p-5 sm:p-7">
              
              {/* Dynamic Animated Divine Light Backdrop */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${currentScene.lightTone} transition-all duration-1000 pointer-events-none`}
                style={{ opacity: divineLightLevel / 100 }}
              />

              {/* Shimmering Star Field & Sacred Geometry */}
              <div className="absolute inset-0 opacity-25 pointer-events-none bg-[radial-gradient(#dfb15b_1px,transparent_1px)] [background-size:20px_20px]" />

              {/* Top Scene Badge & Arabic Title */}
              <div className="relative z-10 flex items-center justify-between gap-2 pt-6 sm:pt-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#081711]/80 border border-[#2d5c48] text-[11px] font-bold text-[#85e3b3] backdrop-blur-sm">
                  <span className="w-2 h-2 rounded-full bg-[#34d399] animate-ping" />
                  <span>{currentScene.badge}</span>
                </div>

                <div className="font-arabic text-sm sm:text-base text-[#dfb15b] opacity-90">
                  {currentScene.arabicTitle}
                </div>
              </div>

              {/* Central Animated Scene Visual */}
              <div className="relative z-10 flex flex-col items-center text-center my-auto py-3 sm:py-4">
                
                {/* Divine Light Radial Halo */}
                <div className="relative mb-4">
                  <div
                    className="absolute -inset-6 rounded-full bg-gradient-to-r from-[#dfb15b] to-[#34d399] blur-xl animate-pulse pointer-events-none"
                    style={{ opacity: (divineLightLevel / 100) * 0.75, animationDuration: '3s' }}
                  />

                  <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-[#163628] to-[#0d2219] border-2 border-[#d4af37] p-2 flex items-center justify-center shadow-2xl shadow-[#d4af37]/30">
                    <span className="text-4xl sm:text-5xl drop-shadow-[0_4px_12px_rgba(212,175,55,0.7)] animate-bounce-slow">
                      {currentScene.icon}
                    </span>
                  </div>
                </div>

                {/* Scene Headline */}
                <h3 className="font-display font-bold text-lg sm:text-2xl lg:text-3xl text-[#f5f8f6] max-w-md tracking-tight leading-snug drop-shadow-md">
                  {currentScene.title}
                </h3>

                <p className="text-[11px] sm:text-xs text-[#8fa89b] max-w-sm mt-1 mb-3">
                  {currentScene.subtitle}
                </p>

                {/* Complete Sentence Captions Box with Active Word Highlighting */}
                <div className="p-3 sm:p-4 rounded-2xl bg-[#07140f]/90 border border-[#234b39] backdrop-blur-md max-w-md w-full shadow-lg">
                  <div className="flex items-center justify-between gap-1.5 text-[10px] text-[#dfb15b] font-bold uppercase tracking-wider mb-1.5">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[#dfb15b]" />
                      <span>Full Voice Narration</span>
                    </span>
                    {isSpeechSpeaking && (
                      <span className="text-[10px] text-[#34d399] font-normal animate-pulse flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#34d399]" />
                        Speaking full sentence...
                      </span>
                    )}
                  </div>
                  
                  {/* Spoken Word Highlight Rendering */}
                  <p className="text-xs sm:text-sm text-[#c7dbd0] font-serif leading-relaxed text-left">
                    “{narrationWords.map((word, wIdx) => {
                      const isHighlighted = wIdx <= spokenWordIndex;
                      const isCurrent = wIdx === spokenWordIndex;
                      return (
                        <span
                          key={wIdx}
                          className={`transition-colors duration-150 ${
                            isCurrent
                              ? 'text-[#f6be3c] font-bold underline decoration-[#f6be3c]'
                              : isHighlighted
                              ? 'text-[#f5f8f6] font-semibold'
                              : 'text-[#7d998c]'
                          }`}
                        >
                          {word}{' '}
                        </span>
                      );
                    })}”
                  </p>
                </div>
              </div>

              {/* Bottom Scene Timeline & Control Bar */}
              <div className="relative z-10 space-y-3 pt-2">
                
                {/* 5-Scene Progress Bar Segments */}
                <div className="grid grid-cols-5 gap-1.5">
                  {scenes.map((sc, idx) => (
                    <div
                      key={sc.id}
                      onClick={() => {
                        sereneAudio.playClickSound();
                        stopCurrentNarration();
                        setCurrentSceneIndex(idx);
                      }}
                      className="h-1.5 rounded-full bg-[#142c21] overflow-hidden cursor-pointer relative"
                      title={sc.title}
                    >
                      {idx < currentSceneIndex && <div className="w-full h-full bg-[#34d399]" />}
                      {idx === currentSceneIndex && (
                        <div
                          className="h-full bg-gradient-to-r from-[#dfb15b] to-[#34d399] transition-all duration-75"
                          style={{ width: `${progressPercent}%` }}
                        />
                      )}
                    </div>
                  ))}
                </div>

                {/* Playback Controls & Action */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    {/* Play/Pause */}
                    <button
                      id="video-play-pause-btn"
                      onClick={handleTogglePlay}
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#163628] hover:bg-[#204a38] text-[#f5f8f6] border border-[#2b5945] flex items-center justify-center transition-all"
                      title={isPlaying ? 'Pause Video' : 'Play Video'}
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-[#dfb15b] ml-0.5" />}
                    </button>

                    {/* Prev / Next buttons */}
                    <button
                      onClick={handlePrevScene}
                      className="px-2 py-1 rounded-lg bg-[#0e2219] hover:bg-[#163628] text-[11px] text-[#9cb5a8]"
                    >
                      Prev
                    </button>
                    <button
                      onClick={handleNextScene}
                      className="px-2 py-1 rounded-lg bg-[#0e2219] hover:bg-[#163628] text-[11px] text-[#9cb5a8]"
                    >
                      Next
                    </button>
                  </div>

                  {/* Scene Counter */}
                  <div className="text-[10px] sm:text-[11px] font-mono text-[#8fa89b]">
                    Scene {currentSceneIndex + 1} of {scenes.length}
                  </div>

                  {/* Action CTA within video */}
                  <button
                    onClick={onOpenVipModal}
                    className="px-2.5 sm:px-3 py-1.5 rounded-xl font-bold text-[10px] sm:text-xs text-[#0b1411] bg-gradient-to-r from-[#edd382] to-[#d4af37] flex items-center gap-1 shadow-md shadow-[#d4af37]/25"
                  >
                    <Gift className="w-3 h-3" />
                    <span>{vipPass ? vipPass.code : 'Claim VIP'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Post-Video Feature Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-12">
          <div className="p-5 rounded-2xl bg-[#0a1b14] border border-[#1d4333] space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#dfb15b]">
              <CheckCircle className="w-4 h-4 text-[#34d399]" />
              <span>FULL SENTENCE NARRATION</span>
            </div>
            <h4 className="font-display font-bold text-base text-[#f5f8f6]">
              Complete Vocal Explanations
            </h4>
            <p className="text-xs text-[#8fa89b] leading-relaxed">
              Every sentence finishes its natural phrasing before advancing, synchronized with word-by-word highlighted captions.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#0a1b14] border border-[#1d4333] space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#dfb15b]">
              <CheckCircle className="w-4 h-4 text-[#34d399]" />
              <span>DIVINE LIGHT ATMOSPHERE</span>
            </div>
            <h4 className="font-display font-bold text-base text-[#f5f8f6]">
              Eye-Safe Twilight Sanctuary
            </h4>
            <p className="text-xs text-[#8fa89b] leading-relaxed">
              Adaptive divine rays and emerald illumination preserve your visual focus and tranquility during Tahajjud and night reflections.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#0a1b14] border border-[#1d4333] space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-[#dfb15b]">
              <CheckCircle className="w-4 h-4 text-[#34d399]" />
              <span>ALOHA SANCTUARY SYNC</span>
            </div>
            <h4 className="font-display font-bold text-base text-[#f5f8f6]">
              Lifetime Cloud VIP Pass
            </h4>
            <p className="text-xs text-[#8fa89b] leading-relaxed">
              Persisted instantly to Cloud Firestore for unlimited ad-free access, 3D Qibla navigation, and zero-fee Halal Souq checkout.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
