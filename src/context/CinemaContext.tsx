import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { sereneAudio } from '../utils/audioPlayer';

export type NarratorStyle = 'storyteller' | 'warm-guide' | 'scholar';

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
    title: 'Everyday Worship, Told the Habibi Way',
    arabicTitle: 'أوقات الصلاة والأذان بروح حَبيبي',
    subtitle: 'How a daily Islamic app works—elevated with calm unity on Web & Play Store',
    narration:
      'Imagine waking before dawn to a quiet breeze, instead of a jarring alarm. Most Islamic apps simply hand you a timetable and leave you walking alone... Yet Muslim Habibi welcomes you in, aligns your heart with the sun and moon, gently calls you to Fajr, and gathers believers across the earth into one warm sanctuary—on the web and as an Android APK on Google Play.',
    icon: '🕌',
    badge: 'THE HABIBI WAY',
    lightTone: 'from-[#34d399]/18 via-[#dfb15b]/12 to-transparent',
  },
  {
    id: 2,
    title: 'The Khatam Journey & Guided Insights',
    arabicTitle: 'رحلة ختم القرآن الكريم والتدبر',
    subtitle: 'From daily Quran pages to meaningful spiritual milestones',
    narration:
      'Every great journey begins with a single page turned in stillness. Where ordinary apps store static verses, the Habibi way walks beside you chapter by chapter... guiding your personal Khatam journey with clear daily milestones, timeless Hadith stories, and heartfelt Duas whenever your spirit seeks peace.',
    icon: '📖',
    badge: 'KHATAM JOURNEY',
    lightTone: 'from-[#dfb15b]/18 via-[#1b4332]/20 to-transparent',
  },
  {
    id: 3,
    title: 'Footsteps to Makkah: Hajj, Umrah & Qibla',
    arabicTitle: 'دليل الحج والعمرة وبوصلة القبلة',
    subtitle: 'Sacred pilgrimage guidance paired with Kaaba orientation',
    narration:
      'Close your eyes and picture the white marble courtyard around the Holy Kaaba. Whether you are kneeling upon your prayer rug at home or preparing your Ihram bags for pilgrimage... Muslim Habibi blends a living Qibla compass with a calm, step-by-step Hajj and Umrah guide, whispering the prayers of Tawaf and Sa’i right at your side.',
    icon: '🕋',
    badge: 'HAJJ & UMRAH',
    lightTone: 'from-[#34d399]/18 via-[#0e1e17]/20 to-transparent',
  },
  {
    id: 4,
    title: 'One Global Ummah Around the Earth',
    arabicTitle: 'ساحة التواصل • أمة واحدة',
    subtitle: 'Connecting Muslims across continents in faith and brotherhood',
    narration:
      'From lanterns glowing in Madinah to quiet courtyards in London, Cairo, Jakarta, and Kuala Lumpur... no believer was meant to walk alone. Step into the Muslim Habibi Chat Area, share sincere prayers across oceans, support Firdaws Charity, and discover our global centre of unity built for Muslims everywhere.',
    icon: '🌍',
    badge: 'UNITY & CHAT',
    lightTone: 'from-[#85e3b3]/18 via-[#dfb15b]/12 to-transparent',
  },
  {
    id: 5,
    title: 'Your Personal Key for One Free Month',
    arabicTitle: 'شهر مجاني بكود خاص لحسابك',
    subtitle: 'One distinct code locked to your signed-in account',
    narration:
      'And before our story pauses, here is a gift kept especially for you. Sign in once inside Muslim Habibi, and your account unlocks its own unique code—permanently tied to your profile—granting one full free month of premium sanctuary access across both the Web App and the Android APK.',
    icon: '🌙',
    badge: '1-MONTH FREE PASS',
    lightTone: 'from-[#dfb15b]/20 via-[#1b4332]/20 to-transparent',
  },
];

interface StoryBeat {
  text: string;
  startWordIndex: number;
  wordCount: number;
  pauseAfterMs: number;
  pitchFactor: number;
  rateFactor: number;
}

function splitNarrationIntoBeats(text: string): StoryBeat[] {
  // Split at sentence endings or reflective ellipsis while keeping natural cadence
  const rawChunks = text
    .split(/(?<=[.!?])\s+|(?<=\.\.\.)\s+/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  let wordCursor = 0;
  return rawChunks.map((chunk, idx) => {
    const words = chunk.split(/\s+/).filter(Boolean);
    const isEllipsis = chunk.includes('...');
    const isLast = idx === rawChunks.length - 1;

    // Gentle storytelling pitch contour: warm rise on early beats, soothing settle at close
    const pitchFactor = idx === 0 ? 0.99 : isLast ? 0.96 : 1.01;
    const rateFactor = isEllipsis ? 0.93 : isLast ? 0.95 : 0.97;
    const pauseAfterMs = isLast ? 450 : isEllipsis ? 420 : 300;

    const beat: StoryBeat = {
      text: chunk,
      startWordIndex: wordCursor,
      wordCount: words.length,
      pauseAfterMs,
      pitchFactor,
      rateFactor,
    };
    wordCursor += words.length;
    return beat;
  });
}

function scoreStorytellingVoice(voice: SpeechSynthesisVoice): number {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  if (!lang.startsWith('en')) return -1;

  let score = 0;
  if (name.includes('natural')) score += 60;
  if (name.includes('online')) score += 45;
  if (name.includes('aria') || name.includes('brian') || name.includes('andrew')) score += 35;
  if (name.includes('guy') || name.includes('daniel') || name.includes('arthur') || name.includes('oliver')) score += 32;
  if (name.includes('serena') || name.includes('moira') || name.includes('samantha') || name.includes('ava')) score += 28;
  if (name.includes('google uk english')) score += 30;
  if (name.includes('google us english')) score += 22;
  if (lang === 'en-gb') score += 10;
  if (name.includes('compact') || name.includes('espeak')) score -= 30;
  if (!voice.localService) score += 8;
  return score;
}

function selectBestStorytellingVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -999;

  for (const voice of voices) {
    const score = scoreStorytellingVoice(voice);
    if (score > bestScore) {
      bestScore = score;
      best = voice;
    }
  }
  return bestScore >= 0 ? best : voices.find((v) => v.lang.startsWith('en')) || null;
}

interface CinemaContextType {
  scenes: CinemaScene[];
  currentSceneIndex: number;
  currentScene: CinemaScene;
  isPlaying: boolean;
  isVoiceEnabled: boolean;
  speechSpeed: number;
  narratorStyle: NarratorStyle;
  activeVoiceName: string;
  spokenWordIndex: number;
  progressPercent: number;
  isSpeechSpeaking: boolean;
  divineLightLevel: number;
  viewMode: 'mobile' | 'tablet' | 'cinema';
  isFloatingWidgetOpen: boolean;
  isWidgetMinimized: boolean;
  isThemeSongActive: boolean;
  hasStoryStarted: boolean;

  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  nextScene: () => void;
  prevScene: () => void;
  goToScene: (index: number) => void;
  toggleVoice: () => void;
  setSpeechSpeed: (speed: number) => void;
  setNarratorStyle: (style: NarratorStyle) => void;
  setDivineLightLevel: (level: number) => void;
  setViewMode: (mode: 'mobile' | 'tablet' | 'cinema') => void;
  setIsFloatingWidgetOpen: (open: boolean) => void;
  setIsWidgetMinimized: (minimized: boolean) => void;
  toggleWidgetMinimized: () => void;
  notifyThemeSongStarted: () => void;
  notifyThemeSongPaused: () => void;
}

const CinemaContext = createContext<CinemaContextType | undefined>(undefined);

interface CinemaProviderProps {
  children: React.ReactNode;
  isSplashOpen?: boolean;
}

export const CinemaProvider: React.FC<CinemaProviderProps> = ({
  children,
  isSplashOpen = false,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isThemeSongActive, setIsThemeSongActive] = useState<boolean>(false);
  const [hasStoryStarted, setHasStoryStarted] = useState<boolean>(false);
  const [currentSceneIndex, setCurrentSceneIndex] = useState<number>(0);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState<boolean>(true);
  const [speechSpeed, setSpeechSpeed] = useState<number>(0.92);
  const [narratorStyle, setNarratorStyle] = useState<NarratorStyle>('storyteller');
  const [activeVoiceName, setActiveVoiceName] = useState<string>('Storyteller Voice');
  const [voicesVersion, setVoicesVersion] = useState<number>(0);
  const [spokenWordIndex, setSpokenWordIndex] = useState<number>(-1);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [isSpeechSpeaking, setIsSpeechSpeaking] = useState<boolean>(false);
  const [divineLightLevel, setDivineLightLevel] = useState<number>(85);
  const [viewMode, setViewMode] = useState<'mobile' | 'tablet' | 'cinema'>('mobile');
  const [isFloatingWidgetOpen, setIsFloatingWidgetOpen] = useState<boolean>(true);
  const [isWidgetMinimized, setIsWidgetMinimized] = useState<boolean>(false);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const beatTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const progressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const playbackRunIdRef = useRef<number>(0);

  const currentScene = CINEMA_SCENES[currentSceneIndex];
  const narrationWords = currentScene.narration.split(/\s+/).filter(Boolean);

  // Listen for asynchronous browser voice loading so natural voices are captured immediately
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const handleVoicesChanged = () => {
      setVoicesVersion((v) => v + 1);
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', handleVoicesChanged);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', handleVoicesChanged);
    };
  }, []);

  const stopCurrentNarration = () => {
    playbackRunIdRef.current += 1;
    if (timerRef.current) clearTimeout(timerRef.current);
    if (beatTimeoutRef.current) clearTimeout(beatTimeoutRef.current);
    if (progressIntervalRef.current) clearInterval(progressIntervalRef.current);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeechSpeaking(false);
  };

  const fallbackTextTimer = (text: string, runId: number) => {
    const words = text.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const durationMs = Math.max(7000, (wordCount * 410) / speechSpeed + 2200);
    const startTime = Date.now();

    progressIntervalRef.current = setInterval(() => {
      if (playbackRunIdRef.current !== runId) return;
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      setProgressPercent(pct);

      const wordIdx = Math.floor((elapsed / durationMs) * wordCount);
      setSpokenWordIndex(wordIdx);
    }, 60);

    timerRef.current = setTimeout(() => {
      if (playbackRunIdRef.current !== runId) return;
      setCurrentSceneIndex((prev) => (prev + 1) % CINEMA_SCENES.length);
    }, durationMs);
  };

  useEffect(() => {
    stopCurrentNarration();
    const runId = playbackRunIdRef.current;
    setSpokenWordIndex(-1);
    setProgressPercent(0);

    if (!isPlaying || isSplashOpen) return;

    const scene = CINEMA_SCENES[currentSceneIndex];
    const isSynthAvailable = typeof window !== 'undefined' && 'speechSynthesis' in window;

    if (isVoiceEnabled && isSynthAvailable) {
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = selectBestStorytellingVoice(voices);
      if (preferredVoice) {
        setActiveVoiceName(preferredVoice.name.replace(/Microsoft |Google /g, '').split('(')[0].trim());
      } else {
        setActiveVoiceName('Storyteller Voice');
      }

      const beats = splitNarrationIntoBeats(scene.narration);
      const totalWords = scene.narration.split(/\s+/).filter(Boolean).length;

      // Style tuning for rich storytelling inflection
      const basePitch =
        narratorStyle === 'storyteller'
          ? 0.95
          : narratorStyle === 'warm-guide'
          ? 1.01
          : 0.89;
      const styleRateScale =
        narratorStyle === 'storyteller'
          ? 0.92
          : narratorStyle === 'warm-guide'
          ? 0.96
          : 0.88;

      const speakBeat = (beatIdx: number) => {
        if (playbackRunIdRef.current !== runId) return;
        if (beatIdx >= beats.length) {
          setIsSpeechSpeaking(false);
          setSpokenWordIndex(totalWords - 1);
          setProgressPercent(100);
          timerRef.current = setTimeout(() => {
            if (playbackRunIdRef.current !== runId) return;
            setCurrentSceneIndex((prev) => (prev + 1) % CINEMA_SCENES.length);
          }, 1300);
          return;
        }

        const beat = beats[beatIdx];
        const utterance = new SpeechSynthesisUtterance(beat.text);
        if (preferredVoice) utterance.voice = preferredVoice;
        utterance.rate = Math.max(0.7, Math.min(1.25, speechSpeed * styleRateScale * beat.rateFactor));
        utterance.pitch = Math.max(0.75, Math.min(1.15, basePitch * beat.pitchFactor));
        utterance.volume = 0.96;

        let beatWordFallbackTimer: ReturnType<typeof setInterval> | null = null;
        const beatEstimatedMs = Math.max(1800, (beat.wordCount * 420) / utterance.rate);
        const beatStart = Date.now();

        utterance.onstart = () => {
          if (playbackRunIdRef.current !== runId) return;
          setIsSpeechSpeaking(true);
          setSpokenWordIndex(beat.startWordIndex);

          // Gentle fallback word advance in case browser omits onboundary events
          beatWordFallbackTimer = setInterval(() => {
            if (playbackRunIdRef.current !== runId) return;
            const elapsed = Date.now() - beatStart;
            const ratio = Math.min(0.95, elapsed / beatEstimatedMs);
            const approxWord = beat.startWordIndex + Math.floor(ratio * beat.wordCount);
            setSpokenWordIndex((prev) => Math.max(prev, approxWord));
            setProgressPercent(Math.min(96, ((approxWord + 1) / totalWords) * 100));
          }, 160);
        };

        utterance.onboundary = (e) => {
          if (playbackRunIdRef.current !== runId) return;
          if (e.name === 'word') {
            const sub = beat.text.substring(0, e.charIndex + e.charLength);
            const wordsSoFar = sub.trim().split(/\s+/).filter(Boolean).length;
            const globalIdx = beat.startWordIndex + Math.max(0, wordsSoFar - 1);
            setSpokenWordIndex(globalIdx);
            setProgressPercent(Math.min(97, ((globalIdx + 1) / totalWords) * 100));
          }
        };

        utterance.onend = () => {
          if (beatWordFallbackTimer) clearInterval(beatWordFallbackTimer);
          if (playbackRunIdRef.current !== runId) return;
          const endIdx = beat.startWordIndex + beat.wordCount - 1;
          setSpokenWordIndex(endIdx);
          setProgressPercent(Math.min(99, ((endIdx + 1) / totalWords) * 100));

          beatTimeoutRef.current = setTimeout(() => {
            speakBeat(beatIdx + 1);
          }, beat.pauseAfterMs);
        };

        utterance.onerror = () => {
          if (beatWordFallbackTimer) clearInterval(beatWordFallbackTimer);
          if (playbackRunIdRef.current !== runId) return;
          fallbackTextTimer(scene.narration, runId);
        };

        utteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      };

      speakBeat(0);
    } else {
      fallbackTextTimer(scene.narration, runId);
    }

    return () => {
      stopCurrentNarration();
    };
  }, [currentSceneIndex, isPlaying, isVoiceEnabled, speechSpeed, narratorStyle, voicesVersion, isSplashOpen]);

  const play = () => {
    setHasStoryStarted(true);
    setIsPlaying(true);
  };

  const pause = () => {
    stopCurrentNarration();
    setIsPlaying(false);
  };

  const notifyThemeSongStarted = () => {
    setIsThemeSongActive(true);
    setHasStoryStarted((started) => {
      if (!started) {
        setCurrentSceneIndex(0);
      }
      return true;
    });
    setIsPlaying(true);
  };

  const notifyThemeSongPaused = () => {
    setIsThemeSongActive(false);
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
    setHasStoryStarted(true);
    setCurrentSceneIndex((prev) => (prev + 1) % CINEMA_SCENES.length);
  };

  const prevScene = () => {
    sereneAudio.playClickSound();
    stopCurrentNarration();
    setHasStoryStarted(true);
    setCurrentSceneIndex((prev) => (prev - 1 + CINEMA_SCENES.length) % CINEMA_SCENES.length);
  };

  const goToScene = (index: number) => {
    sereneAudio.playClickSound();
    stopCurrentNarration();
    setHasStoryStarted(true);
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
        narratorStyle,
        activeVoiceName,
        spokenWordIndex,
        progressPercent,
        isSpeechSpeaking,
        divineLightLevel,
        viewMode,
        isFloatingWidgetOpen,
        isWidgetMinimized,
        isThemeSongActive,
        hasStoryStarted,
        play,
        pause,
        togglePlay,
        nextScene,
        prevScene,
        goToScene,
        toggleVoice,
        setSpeechSpeed,
        setNarratorStyle,
        setDivineLightLevel,
        setViewMode,
        setIsFloatingWidgetOpen,
        setIsWidgetMinimized,
        toggleWidgetMinimized,
        notifyThemeSongStarted,
        notifyThemeSongPaused,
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
