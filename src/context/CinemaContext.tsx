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

function getAppBasePath(): string {
  const raw = import.meta.env.BASE_URL || '/';
  return raw.endsWith('/') ? raw : `${raw}/`;
}

function getStaticStoryAudioUrl(sceneId: number, style: NarratorStyle): string {
  return `${getAppBasePath()}story-audio/scene-${sceneId}-${encodeURIComponent(style)}.mp3`;
}

function getApiStoryAudioUrl(sceneId: number, style: NarratorStyle): string {
  return `/api/story/audio/${sceneId}?style=${encodeURIComponent(style)}`;
}

// Module-level cache so once we detect a static host (e.g. Netlify), we never waste
// time probing missing /api/story/audio routes or losing browser user-gesture tokens.
const resolvedUrlCache = new Map<string, string>();
const prefetchedBlobUrls = new Map<string, string>();
const inflightPrefetches = new Map<string, Promise<string | null>>();
let detectedStaticOnlyHost = false;
let backgroundPrefetchStarted = false;

function prefetchStoryMp3(sceneId: number, style: NarratorStyle = 'storyteller'): Promise<string | null> {
  const url = getStaticStoryAudioUrl(sceneId, style);
  const existing = prefetchedBlobUrls.get(url);
  if (existing) return Promise.resolve(existing);

  const pending = inflightPrefetches.get(url);
  if (pending) return pending;

  const task = fetch(url, { cache: 'force-cache' })
    .then(async (res) => {
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (!res.ok || ct.includes('text/html')) return null;
      const blob = await res.blob();
      if (blob.size < 1000) return null;
      const objectUrl = URL.createObjectURL(blob);
      prefetchedBlobUrls.set(url, objectUrl);
      return objectUrl;
    })
    .catch(() => null)
    .finally(() => {
      inflightPrefetches.delete(url);
    });

  inflightPrefetches.set(url, task);
  return task;
}

function startBackgroundStoryPrefetch(): void {
  if (backgroundPrefetchStarted || typeof window === 'undefined') return;
  backgroundPrefetchStarted = true;
  // Load Chapter 1 immediately with highest priority, then quietly cache 2..8 (~1.5 MB total).
  void (async () => {
    await prefetchStoryMp3(1, 'storyteller');
    for (let i = 1; i < CINEMA_SCENES.length; i++) {
      await prefetchStoryMp3(CINEMA_SCENES[i].id, 'storyteller');
    }
  })();
}

async function isPlayableAudioUrl(url: string): Promise<boolean> {
  try {
    const res = await fetch(url, { method: 'HEAD', cache: 'no-store' });
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    return res.ok && !ct.includes('text/html') && (ct.includes('audio') || ct.includes('octet-stream') || ct === '');
  } catch {
    return false;
  }
}

async function resolveStoryAudioUrl(sceneId: number, style: NarratorStyle): Promise<string> {
  const key = `${sceneId}:${style}`;
  const cached = resolvedUrlCache.get(key);
  if (cached) return cached;

  const guaranteedStatic = getStaticStoryAudioUrl(sceneId, 'storyteller');

  // If style is storyteller or host is already known static-only (e.g. Netlify),
  // immediately return the bundled MP3 with zero network latency.
  if (style === 'storyteller' || detectedStaticOnlyHost) {
    resolvedUrlCache.set(key, guaranteedStatic);
    return guaranteedStatic;
  }

  // 1. Check if a static MP3 exists for this extra style
  const staticStyleUrl = getStaticStoryAudioUrl(sceneId, style);
  if (await isPlayableAudioUrl(staticStyleUrl)) {
    resolvedUrlCache.set(key, staticStyleUrl);
    return staticStyleUrl;
  }

  // 2. Try Express Gemini TTS backend (only works on full-stack Node server)
  const apiUrl = getApiStoryAudioUrl(sceneId, style);
  try {
    const probe = await fetch(apiUrl, { method: 'GET' });
    const ct = (probe.headers.get('content-type') || '').toLowerCase();
    if (probe.ok && !ct.includes('text/html') && (ct.includes('audio') || ct.includes('wav') || ct.includes('mpeg'))) {
      resolvedUrlCache.set(key, apiUrl);
      return apiUrl;
    }
    if (ct.includes('text/html') || probe.status === 404) {
      detectedStaticOnlyHost = true;
    }
  } catch {
    detectedStaticOnlyHost = true;
  }

  // 3. Always fall back to the bundled storyteller MP3
  resolvedUrlCache.set(key, guaranteedStatic);
  return guaranteedStatic;
}

function pickBrowserVoice(style: NarratorStyle): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  if (english.length === 0) return voices[0] || null;

  if (style === 'warm-guide') {
    const warm = english.find((v) =>
      /samantha|aria|jenny|sonia|serena|moira|karen|zira|google uk english female|female/i.test(v.name)
    );
    if (warm) return warm;
  }
  const preferred = english.find((v) =>
    /daniel|arthur|oliver|george|guy|ryan|matthew|google uk english male|google us english/i.test(v.name)
  );
  return preferred || english[0];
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
  const [speechSpeed, setSpeechSpeed] = useState<number>(1.0);
  const [narratorStyle, setNarratorStyleState] = useState<NarratorStyle>('storyteller');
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
  const handledEffectKeyRef = useRef<string>('');

  const isPlayingRef = useRef<boolean>(false);
  const isVoiceEnabledRef = useRef<boolean>(true);
  const speechSpeedRef = useRef<number>(1.0);
  const narratorStyleRef = useRef<NarratorStyle>('storyteller');
  const currentSceneIndexRef = useRef<number>(0);
  const hasStoryStartedRef = useRef<boolean>(false);
  const isTextFallbackRef = useRef<boolean>(false);

  const currentScene = CINEMA_SCENES[currentSceneIndex];
  const activeVoiceName = VOICE_DISPLAY_NAMES[narratorStyle];

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);
  useEffect(() => {
    isVoiceEnabledRef.current = isVoiceEnabled;
  }, [isVoiceEnabled]);
  useEffect(() => {
    speechSpeedRef.current = speechSpeed;
  }, [speechSpeed]);
  useEffect(() => {
    narratorStyleRef.current = narratorStyle;
  }, [narratorStyle]);
  useEffect(() => {
    currentSceneIndexRef.current = currentSceneIndex;
  }, [currentSceneIndex]);
  useEffect(() => {
    hasStoryStartedRef.current = hasStoryStarted;
  }, [hasStoryStarted]);
  useEffect(() => {
    isTextFallbackRef.current = isTextFallbackActive;
  }, [isTextFallbackActive]);

  // Create reusable HTML5 audio element once with mobile inline attributes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const audio = new Audio();
    audio.preload = 'auto';
    audio.setAttribute('playsinline', '');
    audio.setAttribute('webkit-playsinline', '');
    try {
      (audio as HTMLAudioElement & { preservesPitch?: boolean; webkitPreservesPitch?: boolean }).preservesPitch = true;
      (audio as HTMLAudioElement & { preservesPitch?: boolean; webkitPreservesPitch?: boolean }).webkitPreservesPitch = true;
    } catch {}
    audioRef.current = audio;

    const preloader = new Audio();
    preloader.preload = 'auto';
    preloader.setAttribute('playsinline', '');
    preloadAudioRef.current = preloader;

    // Warm up browser speech synthesis voices list in case fallback is ever needed
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.getVoices();
      } catch {}
    }

    // Eagerly prefetch Chapter 1 (then 2..8) into memory so playback starts instantaneously
    startBackgroundStoryPrefetch();

    return () => {
      try {
        audio.pause();
        audio.src = '';
        preloader.src = '';
      } catch {}
      if ('speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {}
      }
      audioRef.current = null;
      preloadAudioRef.current = null;
    };
  }, []);

  // Keep playback rate synced live without restarting the current chapter
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = speechSpeed;
      try {
        (audioRef.current as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
      } catch {}
    }
  }, [speechSpeed]);

  // Keep mute synced live
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.muted = !isVoiceEnabled;
    }
    if (!isVoiceEnabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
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

  const stopSpeechSynthesis = useCallback(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {}
    }
  }, []);

  const stopAudio = useCallback(() => {
    playbackRunIdRef.current += 1;
    clearTimers();
    stopSpeechSynthesis();
    const audio = audioRef.current;
    if (audio) {
      try {
        audio.pause();
      } catch {}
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
  }, [clearTimers, stopSpeechSynthesis]);

  const unlockSpeech = useCallback(() => {
    sereneAudio.unlock();
    const audio = audioRef.current;
    if (audio) {
      try {
        audio.muted = !isVoiceEnabledRef.current;
        audio.playbackRate = speechSpeedRef.current;
      } catch {}
    }
  }, []);

  const runSilentReadingTimer = useCallback(
    (text: string, runId: number) => {
      if (playbackRunIdRef.current !== runId) return;
      clearTimers();

      const words = text.split(/\s+/).filter(Boolean);
      const totalWords = Math.max(1, words.length);
      const speed = speechSpeedRef.current || 1.0;
      const durationMs = Math.max(4600, (totalWords * 320) / speed + 700);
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
        handledEffectKeyRef.current = '';
        setCurrentSceneIndex((prev) => (prev + 1) % CINEMA_SCENES.length);
      }, durationMs);
    },
    [clearTimers]
  );

  // Spoken fallback via browser Web Speech API if MP3 files ever fail to load on a static host
  const runBrowserSpeechFallback = useCallback(
    (scene: CinemaScene, style: NarratorStyle, runId: number): boolean => {
      if (
        typeof window === 'undefined' ||
        !('speechSynthesis' in window) ||
        typeof SpeechSynthesisUtterance === 'undefined'
      ) {
        return false;
      }

      try {
        clearTimers();
        window.speechSynthesis.cancel();
        const words = scene.narration.split(/\s+/).filter(Boolean);
        const totalWords = Math.max(1, words.length);
        const utterance = new SpeechSynthesisUtterance(scene.narration);
        const voice = pickBrowserVoice(style);
        if (voice) utterance.voice = voice;
        utterance.lang = voice?.lang || 'en-US';
        utterance.rate = Math.max(0.85, Math.min(1.5, speechSpeedRef.current));
        utterance.pitch = style === 'scholar' ? 0.92 : style === 'warm-guide' ? 1.04 : 0.98;
        utterance.volume = 1.0;

        let started = false;
        let wordCursor = 0;

        utterance.onstart = () => {
          if (playbackRunIdRef.current !== runId) return;
          started = true;
          setIsAudioLoading(false);
          setIsSpeechSpeaking(true);
          setIsTextFallbackActive(false);
          setIsAutoplayBlocked(false);
          setAudioError(null);
        };

        utterance.onboundary = (ev) => {
          if (playbackRunIdRef.current !== runId) return;
          if (ev.name === 'word') {
            wordCursor = Math.min(totalWords - 1, wordCursor + 1);
            setSpokenWordIndex(wordCursor);
            setProgressPercent(Math.min(100, ((wordCursor + 1) / totalWords) * 100));
          }
        };

        utterance.onend = () => {
          if (playbackRunIdRef.current !== runId) return;
          setIsSpeechSpeaking(false);
          setIsAudioLoading(false);
          setSpokenWordIndex(totalWords - 1);
          setProgressPercent(100);
          advanceTimerRef.current = setTimeout(() => {
            if (playbackRunIdRef.current !== runId) return;
            handledEffectKeyRef.current = '';
            setCurrentSceneIndex((prev) => (prev + 1) % CINEMA_SCENES.length);
          }, 260);
        };

        utterance.onerror = () => {
          if (playbackRunIdRef.current !== runId) return;
          setAudioError('Showing text reading mode right now — tap Voice on to retry.');
          runSilentReadingTimer(scene.narration, runId);
        };

        window.speechSynthesis.speak(utterance);

        // Safety timer if a browser never fires onstart
        fallbackEndTimerRef.current = setTimeout(() => {
          if (playbackRunIdRef.current === runId && !started) {
            setAudioError('Showing text reading mode right now — tap Voice on to retry.');
            runSilentReadingTimer(scene.narration, runId);
          }
        }, 2500);

        return true;
      } catch {
        return false;
      }
    },
    [clearTimers, runSilentReadingTimer]
  );

  // Preload next chapter audio into instant memory cache once the current scene is playing
  const preloadNextScene = useCallback((sceneIdx: number, style: NarratorStyle) => {
    const nextIdx = (sceneIdx + 1) % CINEMA_SCENES.length;
    const nextSceneObj = CINEMA_SCENES[nextIdx];
    void prefetchStoryMp3(nextSceneObj.id, 'storyteller');
    const nextUrl =
      style === 'storyteller' || detectedStaticOnlyHost
        ? prefetchedBlobUrls.get(getStaticStoryAudioUrl(nextSceneObj.id, 'storyteller')) ||
          getStaticStoryAudioUrl(nextSceneObj.id, 'storyteller')
        : resolvedUrlCache.get(`${nextSceneObj.id}:${style}`) ||
          prefetchedBlobUrls.get(getStaticStoryAudioUrl(nextSceneObj.id, 'storyteller')) ||
          getStaticStoryAudioUrl(nextSceneObj.id, 'storyteller');
    const preloader = preloadAudioRef.current;
    if (!preloader || nextUrl.startsWith('blob:')) return;
    try {
      const abs = new URL(nextUrl, window.location.href).href;
      if (preloader.src !== abs) {
        preloader.src = nextUrl;
        preloader.load();
      }
    } catch {}
  }, []);

  /**
   * Core playback starter. Safe to invoke SYNCHRONOUSLY inside click/tap handlers
   * so iOS Safari, Android Chrome, and desktop browsers grant instant audio playback.
   */
  const launchScenePlayback = useCallback(
    (
      sceneIdx: number,
      style: NarratorStyle,
      options?: { forceRestart?: boolean; effectKey?: string }
    ) => {
      stopAudio();
      const runId = playbackRunIdRef.current;
      if (options?.effectKey) {
        handledEffectKeyRef.current = options.effectKey;
      }

      setSpokenWordIndex(-1);
      setProgressPercent(0);
      setAudioError(null);

      const scene = CINEMA_SCENES[sceneIdx] || CINEMA_SCENES[0];
      const words = scene.narration.split(/\s+/).filter(Boolean);
      const totalWords = Math.max(1, words.length);

      if (!isVoiceEnabledRef.current) {
        runSilentReadingTimer(scene.narration, runId);
        return;
      }

      const audio = audioRef.current;
      if (!audio) {
        if (!runBrowserSpeechFallback(scene, style, runId)) {
          runSilentReadingTimer(scene.narration, runId);
        }
        return;
      }

      setIsAudioLoading(true);
      setIsTextFallbackActive(false);

      audio.muted = false;
      audio.volume = 1.0;
      audio.playbackRate = speechSpeedRef.current;

      const staticStorytellerUrl = getStaticStoryAudioUrl(scene.id, 'storyteller');
      let triedStaticFallback = false;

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
        preloadNextScene(sceneIdx, style);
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
          handledEffectKeyRef.current = '';
          setCurrentSceneIndex((prev) => (prev + 1) % CINEMA_SCENES.length);
        }, 260);
      };

      audio.onerror = () => {
        if (playbackRunIdRef.current !== runId) return;
        if (!triedStaticFallback) {
          const staticAbs = new URL(staticStorytellerUrl, window.location.href).href;
          if (audio.src !== staticAbs) {
            triedStaticFallback = true;
            audio.src = staticStorytellerUrl;
            audio.load();
            const retryPlay = audio.play();
            if (retryPlay && typeof retryPlay.catch === 'function') {
              retryPlay.catch((err: unknown) => {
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
            return;
          }
        }
        // Final audible fallback: browser SpeechSynthesis before silent text reading
        if (!runBrowserSpeechFallback(scene, style, runId)) {
          setAudioError('Showing text reading mode right now — tap Voice on to retry.');
          runSilentReadingTimer(scene.narration, runId);
        }
      };

      const startWithUrl = (chosenUrl: string) => {
        if (playbackRunIdRef.current !== runId) return;
        const instantUrl = prefetchedBlobUrls.get(chosenUrl) || chosenUrl;
        const absUrl = instantUrl.startsWith('blob:')
          ? instantUrl
          : new URL(instantUrl, window.location.href).href;
        if (audio.src !== absUrl) {
          audio.src = instantUrl;
          // Cached blob URLs decode in milliseconds; skip extra load() churn if already ready
          if (!instantUrl.startsWith('blob:')) {
            audio.load();
          }
        } else if (options?.forceRestart || audio.ended) {
          try {
            audio.currentTime = 0;
          } catch {}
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
            } else if (name === 'NotSupportedError') {
              if (!triedStaticFallback && chosenUrl !== staticStorytellerUrl) {
                triedStaticFallback = true;
                startWithUrl(staticStorytellerUrl);
              } else if (!runBrowserSpeechFallback(scene, style, runId)) {
                setAudioError('Showing text reading mode right now — tap Voice on to retry.');
                runSilentReadingTimer(scene.narration, runId);
              }
            }
          });
        }
      };

      const cachedResolved = resolvedUrlCache.get(`${scene.id}:${style}`);
      if (style === 'storyteller' || detectedStaticOnlyHost) {
        startWithUrl(staticStorytellerUrl);
      } else if (cachedResolved) {
        startWithUrl(cachedResolved);
      } else {
        startWithUrl(staticStorytellerUrl);
        resolveStoryAudioUrl(scene.id, style)
          .then((resolved) => {
            if (
              playbackRunIdRef.current !== runId ||
              resolved === staticStorytellerUrl ||
              !isPlayingRef.current
            ) {
              return;
            }
            startWithUrl(resolved);
          })
          .catch(() => {});
      }
    },
    [stopAudio, runSilentReadingTimer, runBrowserSpeechFallback, preloadNextScene]
  );

  // Sync automatic scene advances, autoplay, and voice toggles
  useEffect(() => {
    const key = `${currentSceneIndex}:${narratorStyle}:${isVoiceEnabled}:${playbackAttempt}`;

    if (!isPlaying) {
      handledEffectKeyRef.current = '';
      stopAudio();
      return;
    }

    if (isSplashOpen && !hasStoryStartedRef.current) {
      return;
    }

    // If a click/tap handler already launched this exact playback synchronously, do NOT interrupt it!
    if (handledEffectKeyRef.current === key) {
      return;
    }

    launchScenePlayback(currentSceneIndex, narratorStyle, {
      forceRestart: false,
      effectKey: key,
    });
  }, [
    currentSceneIndex,
    isPlaying,
    playbackAttempt,
    isVoiceEnabled,
    narratorStyle,
    isSplashOpen,
    launchScenePlayback,
    stopAudio,
  ]);

  const play = useCallback(
    (options?: { forceRestart?: boolean }) => {
      unlockSpeech();
      setAudioError(null);
      const wasBlocked = isAutoplayBlocked;
      setIsAutoplayBlocked(false);
      setHasStoryStarted(true);
      hasStoryStartedRef.current = true;
      setIsPlaying(true);

      const shouldRestart = Boolean(options?.forceRestart || isTextFallbackRef.current || wasBlocked);
      const nextAttempt = shouldRestart ? playbackAttempt + 1 : playbackAttempt;
      if (nextAttempt !== playbackAttempt) {
        setPlaybackAttempt(nextAttempt);
      }

      const key = `${currentSceneIndexRef.current}:${narratorStyleRef.current}:${isVoiceEnabledRef.current}:${nextAttempt}`;
      launchScenePlayback(currentSceneIndexRef.current, narratorStyleRef.current, {
        forceRestart: shouldRestart,
        effectKey: key,
      });
    },
    [unlockSpeech, playbackAttempt, isAutoplayBlocked, launchScenePlayback]
  );

  const retryVoice = useCallback(() => {
    sereneAudio.playClickSound();
    unlockSpeech();
    setAudioError(null);
    setIsAutoplayBlocked(false);
    isVoiceEnabledRef.current = true;
    setIsVoiceEnabled(true);
    setHasStoryStarted(true);
    hasStoryStartedRef.current = true;
    setIsPlaying(true);

    const nextAttempt = playbackAttempt + 1;
    setPlaybackAttempt(nextAttempt);
    const key = `${currentSceneIndexRef.current}:${narratorStyleRef.current}:true:${nextAttempt}`;
    launchScenePlayback(currentSceneIndexRef.current, narratorStyleRef.current, {
      forceRestart: true,
      effectKey: key,
    });
  }, [unlockSpeech, playbackAttempt, launchScenePlayback]);

  const pause = useCallback(() => {
    handledEffectKeyRef.current = '';
    stopAudio();
    setIsAutoplayBlocked(false);
    setIsPlaying(false);
  }, [stopAudio]);

  const notifyThemeSongStarted = useCallback(() => {
    setIsThemeSongActive(true);
    if (!hasStoryStartedRef.current) {
      setCurrentSceneIndex(0);
      currentSceneIndexRef.current = 0;
      setHasStoryStarted(true);
      hasStoryStartedRef.current = true;
    }
    if (!isPlayingRef.current) {
      setIsPlaying(true);
    }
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
    const nextIdx = (currentSceneIndexRef.current + 1) % CINEMA_SCENES.length;
    currentSceneIndexRef.current = nextIdx;
    setHasStoryStarted(true);
    hasStoryStartedRef.current = true;
    setIsPlaying(true);
    setCurrentSceneIndex(nextIdx);

    const key = `${nextIdx}:${narratorStyleRef.current}:${isVoiceEnabledRef.current}:${playbackAttempt}`;
    launchScenePlayback(nextIdx, narratorStyleRef.current, {
      forceRestart: true,
      effectKey: key,
    });
  }, [unlockSpeech, playbackAttempt, launchScenePlayback]);

  const prevScene = useCallback(() => {
    sereneAudio.playClickSound();
    unlockSpeech();
    const prevIdx =
      (currentSceneIndexRef.current - 1 + CINEMA_SCENES.length) % CINEMA_SCENES.length;
    currentSceneIndexRef.current = prevIdx;
    setHasStoryStarted(true);
    hasStoryStartedRef.current = true;
    setIsPlaying(true);
    setCurrentSceneIndex(prevIdx);

    const key = `${prevIdx}:${narratorStyleRef.current}:${isVoiceEnabledRef.current}:${playbackAttempt}`;
    launchScenePlayback(prevIdx, narratorStyleRef.current, {
      forceRestart: true,
      effectKey: key,
    });
  }, [unlockSpeech, playbackAttempt, launchScenePlayback]);

  const goToScene = useCallback(
    (index: number) => {
      sereneAudio.playClickSound();
      unlockSpeech();
      const targetIdx = index % CINEMA_SCENES.length;
      currentSceneIndexRef.current = targetIdx;
      setHasStoryStarted(true);
      hasStoryStartedRef.current = true;
      setIsPlaying(true);
      setCurrentSceneIndex(targetIdx);

      const key = `${targetIdx}:${narratorStyleRef.current}:${isVoiceEnabledRef.current}:${playbackAttempt}`;
      launchScenePlayback(targetIdx, narratorStyleRef.current, {
        forceRestart: true,
        effectKey: key,
      });
    },
    [unlockSpeech, playbackAttempt, launchScenePlayback]
  );

  const setNarratorStyle = useCallback(
    (style: NarratorStyle) => {
      narratorStyleRef.current = style;
      setNarratorStyleState(style);
      if (isPlayingRef.current) {
        unlockSpeech();
        const key = `${currentSceneIndexRef.current}:${style}:${isVoiceEnabledRef.current}:${playbackAttempt}`;
        launchScenePlayback(currentSceneIndexRef.current, style, {
          forceRestart: true,
          effectKey: key,
        });
      }
    },
    [unlockSpeech, playbackAttempt, launchScenePlayback]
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
