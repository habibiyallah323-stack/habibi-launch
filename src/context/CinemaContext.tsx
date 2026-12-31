import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { sereneAudio } from '../utils/audioPlayer';
import { CINEMA_SCENES, type CinemaScene, type NarratorStyle } from '../data/storyScenes';

export { CINEMA_SCENES };
export type { CinemaScene, NarratorStyle };

const VOICE_DISPLAY_NAMES: Record<NarratorStyle, string> = {
  storyteller: 'Studio Storyteller',
  'warm-guide': 'Studio Warm Guide',
  scholar: 'Studio Calm',
};

function getStoryAudioUrl(sceneId: number, style: NarratorStyle): string {
  return `/api/story/audio/${sceneId}?style=${encodeURIComponent(style)}`;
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
  isAudioLoading: boolean;
  audioError: string | null;
  isAutoplayBlocked: boolean;
  isTextFallbackActive: boolean;
  divineLightLevel: number;
  viewMode: 'mobile' | 'tablet' | 'cinema';
  isFloatingWidgetOpen: boolean;
  isWidgetMinimized: boolean;
  isThemeSongActive: boolean;
  hasStoryStarted: boolean;

  play: (options?: { forceRestart?: boolean }) => void;
  pause: () => void;
  togglePlay: () => void;
  nextScene: () => void;
  prevScene: () => void;
  goToScene: (index: number) => void;
  toggleVoice: () => void;
  retryVoice: () => void;
  setSpeechSpeed: (speed: number) => void;
  setNarratorStyle: (style: NarratorStyle) => void;
  setDivineLightLevel: (level: number) => void;
  setViewMode: (mode: 'mobile' | 'tablet' | 'cinema') => void;
  setIsFloatingWidgetOpen: (open: boolean) => void;
  setIsWidgetMinimized: (minimized: boolean) => void;
  toggleWidgetMinimized: () => void;
  unlockSpeech: () => void;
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
  const [playbackAttempt, setPlaybackAttempt] = useState<number>(0);
  const [isThemeSongActive, setIsThemeSongActive] = useState<boolean>(false);
  const [hasStoryStarted, setHasStoryStarted] = useState<boolean>(false);
  const [currentSceneIndex, setCurrentSceneIndex] = useState<number>(0);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState<boolean>(true);
  const [speechSpeed, setSpeechSpeed] = useState<number>(0.92);
  const [narratorStyle, setNarratorStyle] = useState<NarratorStyle>('storyteller');
  const [spokenWordIndex, setSpokenWordIndex] = useState<number>(-1);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [isSpeechSpeaking, setIsSpeechSpeaking] = useState<boolean>(false);
  const [isAudioLoading, setIsAudioLoading] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [isAutoplayBlocked, setIsAutoplayBlocked] = useState<boolean>(false);
  const [isTextFallbackActive, setIsTextFallbackActive] = useState<boolean>(false);
  const [divineLightLevel, setDivineLightLevel] = useState<number>(85);
  const [viewMode, setViewMode] = useState<'mobile' | 'tablet' | 'cinema'>('mobile');
  const [isFloatingWidgetOpen, setIsFloatingWidgetOpen] = useState<boolean>(true);
  const [isWidgetMinimized, setIsWidgetMinimized] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadAudioRef = useRef<HTMLAudioElement | null>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fallbackTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const fallbackEndTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const playbackRunIdRef = useRef<number>(0);
  const hasStoryStartedRef = useRef<boolean>(false);
  const isTextFallbackRef = useRef<boolean>(false);

  const currentScene = CINEMA_SCENES[currentSceneIndex];
  const activeVoiceName = VOICE_DISPLAY_NAMES[narratorStyle];

  useEffect(() => {
    hasStoryStartedRef.current = hasStoryStarted;
  }, [hasStoryStarted]);

  useEffect(() => {
    isTextFallbackRef.current = isTextFallbackActive;
  }, [isTextFallbackActive]);

  // Create reusable HTML5 audio element once for smooth cross-platform playback alongside YouTube
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const audio = new Audio();
    audio.preload = 'auto';
    audioRef.current = audio;

    const preloader = new Audio();
    preloader.preload = 'auto';
    preloadAudioRef.current = preloader;

    return () => {
      audio.pause();
      audio.src = '';
      preloader.src = '';
      audioRef.current = null;
      preloadAudioRef.current = null;
    };
  }, []);

  // Keep playback rate synced live without restarting the current chapter
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speechSpeed;
    }
  }, [speechSpeed]);

  // Keep mute synced live without restarting the current chapter
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = !isVoiceEnabled;
    }
  }, [isVoiceEnabled]);

  const clearTimers = useCallback(() => {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (fallbackTimerRef.current) {
      clearInterval(fallbackTimerRef.current);
      fallbackTimerRef.current = null;
    }
    if (fallbackEndTimerRef.current) {
      clearTimeout(fallbackEndTimerRef.current);
      fallbackEndTimerRef.current = null;
    }
  }, []);

  const stopAudio = useCallback(() => {
    playbackRunIdRef.current += 1;
    clearTimers();
    const audio = audioRef.current;
    if (audio) {
      try {
        audio.pause();
      } catch {
        // Ignore pause errors
      }
      audio.onplay = null;
      audio.onplaying = null;
      audio.onpause = null;
      audio.ontimeupdate = null;
      audio.onended = null;
      audio.onerror = null;
      audio.onwaiting = null;
      audio.oncanplay = null;
    }
    setIsSpeechSpeaking(false);
    setIsAudioLoading(false);
    setIsTextFallbackActive(false);
  }, [clearTimers]);

  const unlockSpeech = useCallback(() => {
    sereneAudio.unlock();
    const audio = audioRef.current;
    if (audio) {
      try {
        audio.muted = !isVoiceEnabled;
        audio.playbackRate = speechSpeed;
      } catch {
        // Ignore
      }
    }
  }, [isVoiceEnabled, speechSpeed]);

  const runSilentReadingTimer = useCallback(
    (text: string, runId: number) => {
      if (playbackRunIdRef.current !== runId) return;
      clearTimers();

      const words = text.split(/\s+/).filter(Boolean);
      const totalWords = Math.max(1, words.length);
      const durationMs = Math.max(5500, (totalWords * 370) / speechSpeed + 1200);
      const startTime = Date.now();

      setIsTextFallbackActive(true);
      setIsSpeechSpeaking(false);
      setIsAudioLoading(false);

      fallbackTimerRef.current = setInterval(() => {
        if (playbackRunIdRef.current !== runId) return;
        const elapsed = Date.now() - startTime;
        const ratio = Math.min(1, elapsed / durationMs);
        const idx = Math.min(totalWords - 1, Math.floor(ratio * totalWords));
        setSpokenWordIndex(idx);
        setProgressPercent(Math.min(100, ratio * 100));
      }, 80);

      fallbackEndTimerRef.current = setTimeout(() => {
        if (playbackRunIdRef.current !== runId) return;
        setCurrentSceneIndex((prev) => (prev + 1) % CINEMA_SCENES.length);
      }, durationMs);
    },
    [clearTimers, speechSpeed]
  );

  // Preload next chapter audio quietly once the current scene is actively playing
  const preloadNextScene = useCallback((sceneIdx: number, style: NarratorStyle) => {
    const nextIdx = (sceneIdx + 1) % CINEMA_SCENES.length;
    const nextSceneObj = CINEMA_SCENES[nextIdx];
    const nextUrl = getStoryAudioUrl(nextSceneObj.id, style);
    const preloader = preloadAudioRef.current;
    if (preloader && preloader.src !== new URL(nextUrl, window.location.origin).href) {
      preloader.src = nextUrl;
      preloader.load();
    }
  }, []);

  useEffect(() => {
    stopAudio();
    const runId = playbackRunIdRef.current;
    setSpokenWordIndex(-1);
    setProgressPercent(0);
    setAudioError(null);

    if (!isPlaying || isSplashOpen) return;

    const scene = CINEMA_SCENES[currentSceneIndex];
    const words = scene.narration.split(/\s+/).filter(Boolean);
    const totalWords = Math.max(1, words.length);

    if (!isVoiceEnabled) {
      runSilentReadingTimer(scene.narration, runId);
      return;
    }

    const audio = audioRef.current;
    if (!audio) {
      runSilentReadingTimer(scene.narration, runId);
      return;
    }

    const url = getStoryAudioUrl(scene.id, narratorStyle);
    const absoluteUrl = new URL(url, window.location.origin).href;

    setIsAudioLoading(true);
    setIsTextFallbackActive(false);

    audio.muted = false;
    audio.volume = 1.0;
    audio.playbackRate = speechSpeed;

    audio.onwaiting = () => {
      if (playbackRunIdRef.current !== runId) return;
      setIsAudioLoading(true);
    };

    audio.onplaying = () => {
      if (playbackRunIdRef.current !== runId) return;
      setIsAudioLoading(false);
      setIsSpeechSpeaking(true);
      setIsTextFallbackActive(false);
      setIsAutoplayBlocked(false);
      setAudioError(null);
      preloadNextScene(currentSceneIndex, narratorStyle);
    };

    audio.onpause = () => {
      if (playbackRunIdRef.current !== runId) return;
      if (!audio.ended) {
        setIsSpeechSpeaking(false);
      }
    };

    audio.ontimeupdate = () => {
      if (playbackRunIdRef.current !== runId) return;
      const dur = audio.duration;
      if (!Number.isFinite(dur) || dur <= 0) return;
      const ratio = Math.max(0, Math.min(1, audio.currentTime / dur));
      const wordIdx = Math.min(totalWords - 1, Math.floor(ratio * totalWords));
      setSpokenWordIndex(wordIdx);
      setProgressPercent(ratio * 100);
    };

    audio.onended = () => {
      if (playbackRunIdRef.current !== runId) return;
      setIsSpeechSpeaking(false);
      setIsAudioLoading(false);
      setSpokenWordIndex(totalWords - 1);
      setProgressPercent(100);
      advanceTimerRef.current = setTimeout(() => {
        if (playbackRunIdRef.current !== runId) return;
        setCurrentSceneIndex((prev) => (prev + 1) % CINEMA_SCENES.length);
      }, 650);
    };

    audio.onerror = async () => {
      if (playbackRunIdRef.current !== runId) return;
      let errMsg = 'Unable to load studio narration audio right now.';
      try {
        const probe = await fetch(url, { method: 'GET' });
        if (!probe.ok) {
          const data = (await probe.json().catch(() => null)) as { error?: string } | null;
          if (data?.error) errMsg = data.error;
        }
      } catch {
        errMsg = 'Offline — showing text reading mode.';
      }
      if (playbackRunIdRef.current !== runId) return;
      setAudioError(errMsg);
      runSilentReadingTimer(scene.narration, runId);
    };

    if (audio.src !== absoluteUrl) {
      audio.src = url;
      audio.load();
    } else {
      audio.currentTime = 0;
    }

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((err: unknown) => {
        if (playbackRunIdRef.current !== runId) return;
        const name = (err as { name?: string })?.name;
        if (name === 'NotAllowedError') {
          setIsAudioLoading(false);
          setIsSpeechSpeaking(false);
          setIsAutoplayBlocked(true);
          setAudioError('Tap anywhere to start studio narration with the theme song.');
          setIsPlaying(false);
        }
      });
    }

    return () => {
      stopAudio();
    };
  }, [
    currentSceneIndex,
    isPlaying,
    playbackAttempt,
    isVoiceEnabled,
    narratorStyle,
    isSplashOpen,
    stopAudio,
    runSilentReadingTimer,
    preloadNextScene,
  ]);

  const play = useCallback(
    (options?: { forceRestart?: boolean }) => {
      unlockSpeech();
      setAudioError(null);
      setIsAutoplayBlocked(false);
      setHasStoryStarted(true);
      setIsPlaying(true);
      if (options?.forceRestart || isTextFallbackRef.current) {
        setPlaybackAttempt((n) => n + 1);
      }
    },
    [unlockSpeech]
  );

  const retryVoice = useCallback(() => {
    sereneAudio.playClickSound();
    unlockSpeech();
    setAudioError(null);
    setIsAutoplayBlocked(false);
    setIsVoiceEnabled(true);
    setHasStoryStarted(true);
    setIsPlaying(true);
    setPlaybackAttempt((n) => n + 1);
  }, [unlockSpeech]);

  const pause = useCallback(() => {
    stopAudio();
    setIsAutoplayBlocked(false);
    setIsPlaying(false);
  }, [stopAudio]);

  const notifyThemeSongStarted = useCallback(() => {
    setIsThemeSongActive(true);
    if (!hasStoryStartedRef.current) {
      setCurrentSceneIndex(0);
      setHasStoryStarted(true);
      hasStoryStartedRef.current = true;
    }
    setIsPlaying(true);
  }, []);

  const notifyThemeSongPaused = useCallback(() => {
    setIsThemeSongActive(false);
  }, []);

  const togglePlay = useCallback(() => {
    sereneAudio.playClickSound();
    if (isPlaying && !isTextFallbackRef.current) {
      pause();
    } else {
      play({ forceRestart: isTextFallbackRef.current });
    }
  }, [isPlaying, pause, play]);

  const nextScene = useCallback(() => {
    sereneAudio.playClickSound();
    unlockSpeech();
    stopAudio();
    setHasStoryStarted(true);
    setIsPlaying(true);
    setCurrentSceneIndex((prev) => (prev + 1) % CINEMA_SCENES.length);
  }, [stopAudio, unlockSpeech]);

  const prevScene = useCallback(() => {
    sereneAudio.playClickSound();
    unlockSpeech();
    stopAudio();
    setHasStoryStarted(true);
    setIsPlaying(true);
    setCurrentSceneIndex((prev) => (prev - 1 + CINEMA_SCENES.length) % CINEMA_SCENES.length);
  }, [stopAudio, unlockSpeech]);

  const goToScene = useCallback(
    (index: number) => {
      sereneAudio.playClickSound();
      unlockSpeech();
      stopAudio();
      setHasStoryStarted(true);
      setIsPlaying(true);
      setCurrentSceneIndex(index % CINEMA_SCENES.length);
    },
    [stopAudio, unlockSpeech]
  );

  const toggleVoice = useCallback(() => {
    sereneAudio.playClickSound();
    unlockSpeech();
    if (isTextFallbackRef.current && isVoiceEnabled) {
      retryVoice();
      return;
    }
    setIsVoiceEnabled((prev) => !prev);
  }, [unlockSpeech, isVoiceEnabled, retryVoice]);

  const toggleWidgetMinimized = useCallback(() => {
    sereneAudio.playClickSound();
    setIsWidgetMinimized((prev) => !prev);
  }, []);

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
        isAudioLoading,
        audioError,
        isAutoplayBlocked,
        isTextFallbackActive,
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
        retryVoice,
        setSpeechSpeed,
        setNarratorStyle,
        setDivineLightLevel,
        setViewMode,
        setIsFloatingWidgetOpen,
        setIsWidgetMinimized,
        toggleWidgetMinimized,
        unlockSpeech,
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
