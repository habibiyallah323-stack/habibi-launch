import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { sereneAudio } from '../utils/audioPlayer';

export interface CinemaScene {
  id: number;
  title: string;
  arabicTitle: string;
  subtitle: string;
  narration: string;
  icon: string;
  badge: string;
  lightTone: string;
}

export const CINEMA_SCENES: CinemaScene[] = [
  {
    id: 1,
    title: 'Everyday Worship, Done the Habibi Way',
    arabicTitle: 'أوقات الصلاة والأذان بروح حَبيبي',
    subtitle: 'How a daily Islamic app works—elevated with calm unity on Web & Play Store',
    narration: 'Most Islamic apps give you a clock and leave you on your own. Muslim Habibi gives you exact solar prayer times, gentle Adhan alerts, and a serene sanctuary—crafted the Habibi way to unite believers worldwide on the Web and Google Play APK.',
    icon: '🕌',
    badge: 'THE HABIBI WAY',
    lightTone: 'from-[#34d399]/18 via-[#dfb15b]/12 to-transparent',
  },
  {
    id: 2,
    title: 'Khatam Journey & Guided Islamic Insights',
    arabicTitle: 'رحلة ختم القرآن الكريم والتدبر',
    subtitle: 'From daily Quran pages to structured spiritual milestones',
    narration: 'Just like your favorite Quran companion, you can read anytime—yet the Habibi way guides your full Khatam journey with daily Juz milestones, soulful Hadith wisdom, and authentic Duas for every moment of life.',
    icon: '📖',
    badge: 'KHATAM JOURNEY',
    lightTone: 'from-[#dfb15b]/18 via-[#1b4332]/20 to-transparent',
  },
  {
    id: 3,
    title: 'Hajj & Umrah Guide + Precision 3D Qibla',
    arabicTitle: 'دليل الحج والعمرة وبوصلة القبلة',
    subtitle: 'Sacred pilgrimage checklists paired with Kaaba orientation',
    narration: 'Whether praying at home or walking toward Makkah, Habibi blends a spherical 3D Qibla compass with a complete Hajj and Umrah guide—walking beside you step by step from Ihram and Tawaf to Sa’i.',
    icon: '🕋',
    badge: 'HAJJ & UMRAH',
    lightTone: 'from-[#34d399]/18 via-[#0e1e17]/20 to-transparent',
  },
  {
    id: 4,
    title: 'Global Ummah Chat Area & Centre of Unity',
    arabicTitle: 'ساحة التواصل • أمة واحدة',
    subtitle: 'Connecting Muslims across the Earth in faith and brotherhood',
    narration: 'Beyond everyday reminders, the Habibi way builds a true centre of unity. Step into our respectful global Chat Area to meet Muslims across the earth, share sincere duas, support Firdaws Charity, and browse Halal Souq.',
    icon: '🌍',
    badge: 'UNITY & CHAT',
    lightTone: 'from-[#85e3b3]/18 via-[#dfb15b]/12 to-transparent',
  },
  {
    id: 5,
    title: 'Sign In Once for 1 Free Month of Premium',
    arabicTitle: 'شهر مجاني بكود خاص لحسابك',
    subtitle: 'One distinct code locked to your signed-in account',
    narration: 'Sign in once inside Muslim Habibi to receive your own personal code—locked to your account—for one full free month of premium access across the Web App and Google Play Android APK.',
    icon: '🌙',
    badge: '1-MONTH FREE PASS',
    lightTone: 'from-[#dfb15b]/20 via-[#1b4332]/20 to-transparent',
  },
];

interface CinemaContextType {
  scenes: CinemaScene[];
  currentSceneIndex: number;
  currentScene: CinemaScene;
  isPlaying: boolean;
  isVoiceEnabled: boolean;
  speechSpeed: number;
  spokenWordIndex: number;
  progressPercent: number;
  isSpeechSpeaking: boolean;
  divineLightLevel: number;
  viewMode: 'mobile' | 'tablet' | 'cinema';
  isFloatingWidgetOpen: boolean;
  isWidgetMinimized: boolean;
  
  // Controls
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  nextScene: () => void;
  prevScene: () => void;
  goToScene: (index: number) => void;
  toggleVoice: () => void;
  setSpeechSpeed: (speed: number) => void;
  setDivineLightLevel: (level: number) => void;
  setViewMode: (mode: 'mobile' | 'tablet' | 'cinema') => void;
  setIsFloatingWidgetOpen: (open: boolean) => void;
  setIsWidgetMinimized: (minimized: boolean) => void;
  toggleWidgetMinimized: () => void;
}

const CinemaContext = createContext<CinemaContextType | undefined>(undefined);

interface CinemaProviderProps {
  children: React.ReactNode;
  isSplashOpen?: boolean;
}

export const CinemaProvider: React.FC<CinemaProviderProps> = ({ children, isSplashOpen = false }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [currentSceneIndex, setCurrentSceneIndex] = useState<number>(0);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState<boolean>(true);
  const [speechSpeed, setSpeechSpeed] = useState<number>(0.92);
  const [spokenWordIndex, setSpokenWordIndex] = useState<number>(-1);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [isSpeechSpeaking, setIsSpeechSpeaking] = useState<boolean>(false);
  const [divineLightLevel, setDivineLightLevel] = useState<number>(85);
  const [viewMode, setViewMode] = useState<'mobile' | 'tablet' | 'cinema'>('mobile');
  const [isFloatingWidgetOpen, setIsFloatingWidgetOpen] = useState<boolean>(true);
  const [isWidgetMinimized, setIsWidgetMinimized] = useState<boolean>(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const currentScene = CINEMA_SCENES[currentSceneIndex];
  const narrationWords = currentScene.narration.split(' ');

  const stopCurrentNarration = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeechSpeaking(false);
  };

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
      setCurrentSceneIndex((prev) => (prev + 1) % CINEMA_SCENES.length);
    }, durationMs);
  };

  // Continuous speech narration loop that persists across ANY page route change!
  useEffect(() => {
    stopCurrentNarration();
    setSpokenWordIndex(-1);
    setProgressPercent(0);

    if (!isPlaying || isSplashOpen) return;

    const scene = CINEMA_SCENES[currentSceneIndex];
    const isSynthAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window;

    if (isVoiceEnabled && isSynthAvailable) {
      const utterance = new SpeechSynthesisUtterance(scene.narration);
      utterance.rate = speechSpeed;
      utterance.pitch = 1.05;
      utterance.volume = 0.95;

      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(
        (v) =>
          (v.name.includes('Natural') ||
            v.name.includes('Google') ||
            v.name.includes('Samantha') ||
            v.name.includes('Karen')) &&
          v.lang.startsWith('en')
      );
      if (preferred) utterance.voice = preferred;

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

      const estimatedDurationMs = (narrationWords.length * 360) / speechSpeed + 1500;
      const startTime = Date.now();

      progressIntervalRef.current = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const pct = Math.min(95, (elapsed / estimatedDurationMs) * 100);
        setProgressPercent(pct);
      }, 60);

      utterance.onend = () => {
        setIsSpeechSpeaking(false);
        setSpokenWordIndex(narrationWords.length - 1);
        setProgressPercent(100);

        if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);

        timerRef.current = setTimeout(() => {
          setCurrentSceneIndex((prev) => (prev + 1) % CINEMA_SCENES.length);
        }, 1200);
      };

      utterance.onerror = () => {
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

  const play = () => {
    setIsPlaying(true);
  };

  const pause = () => {
    stopCurrentNarration();
    setIsPlaying(false);
  };

  const togglePlay = () => {
    sereneAudio.playClickSound();
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  };

  const nextScene = () => {
    sereneAudio.playClickSound();
    stopCurrentNarration();
    setCurrentSceneIndex((prev) => (prev + 1) % CINEMA_SCENES.length);
  };

  const prevScene = () => {
    sereneAudio.playClickSound();
    stopCurrentNarration();
    setCurrentSceneIndex((prev) => (prev - 1 + CINEMA_SCENES.length) % CINEMA_SCENES.length);
  };

  const goToScene = (index: number) => {
    sereneAudio.playClickSound();
    stopCurrentNarration();
    setCurrentSceneIndex(index % CINEMA_SCENES.length);
  };

  const toggleVoice = () => {
    sereneAudio.playClickSound();
    setIsVoiceEnabled((prev) => !prev);
  };

  const toggleWidgetMinimized = () => {
    sereneAudio.playClickSound();
    setIsWidgetMinimized((prev) => !prev);
  };

  return (
    <CinemaContext.Provider
      value={{
        scenes: CINEMA_SCENES,
        currentSceneIndex,
        currentScene,
        isPlaying,
        isVoiceEnabled,
        speechSpeed,
        spokenWordIndex,
        progressPercent,
        isSpeechSpeaking,
        divineLightLevel,
        viewMode,
        isFloatingWidgetOpen,
        isWidgetMinimized,
        play,
        pause,
        togglePlay,
        nextScene,
        prevScene,
        goToScene,
        toggleVoice,
        setSpeechSpeed,
        setDivineLightLevel,
        setViewMode,
        setIsFloatingWidgetOpen,
        setIsWidgetMinimized,
        toggleWidgetMinimized,
      }}
    >
      {children}
    </CinemaContext.Provider>
  );
};

export const useCinema = (): CinemaContextType => {
  const context = useContext(CinemaContext);
  if (!context) {
    throw new Error('useCinema must be used within a CinemaProvider');
  }
  return context;
};
