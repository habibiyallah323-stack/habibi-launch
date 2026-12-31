import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import { THEME_SONG_VIDEO_ID } from '../navigation';
import { sereneAudio } from '../utils/audioPlayer';
import { useCinema } from './CinemaContext';

export const THEME_SONG_TITLE = 'Habibi ﷺ — Official Theme';
export const THEME_SONG_ARTIST = 'Maher Zain · Awakening Music';
export const DEFAULT_THEME_VOLUME = 48;
export const MAX_DUCKED_VOLUME = 26;

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  getPlayerState: () => number;
  getIframe: () => HTMLIFrameElement;
  destroy: () => void;
}

interface YTPlayerEvent {
  data: number;
  target: YTPlayerInstance;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    config: {
      width?: string | number;
      height?: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: YTPlayerEvent) => void;
        onStateChange?: (event: YTPlayerEvent) => void;
        onError?: (event: YTPlayerEvent) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    UNSTARTED: number;
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace | null> | null = null;

function loadYouTubeIframeApi(): Promise<YTNamespace | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );

    const prevCallback = window.onYouTubeIframeAPIReady;
    const timeout = setTimeout(() => {
      resolve(window.YT?.Player ? window.YT : null);
    }, 10000);

    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeout);
      if (typeof prevCallback === 'function') prevCallback();
      resolve(window.YT?.Player ? window.YT : null);
    };

    if (!existingScript) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = () => {
        clearTimeout(timeout);
        ytApiPromise = null;
        resolve(null);
      };
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

interface StartOptions {
  muted?: boolean;
  startStory?: boolean;
  fromUserGesture?: boolean;
}

interface ThemeSongContextType {
  isReady: boolean;
  isPlaying: boolean;
  isBuffering: boolean;
  isMuted: boolean;
  volume: number;
  effectiveVolume: number;
  isDuckingForStory: boolean;
  isAmbientOn: boolean;
  needsUserGesture: boolean;
  embedError: string | null;
  setEmbedContainer: (node: HTMLDivElement | null) => void;
  playSong: (options?: StartOptions) => void;
  pauseSong: () => void;
  togglePlay: () => void;
  toggleMute: () => void;
  setVolume: (newVol: number) => void;
  toggleAmbient: () => void;
  startThemeAndStory: (options?: { muted?: boolean; fromUserGesture?: boolean }) => void;
  scrollToPlayer: () => void;
}

const ThemeSongContext = createContext<ThemeSongContextType | undefined>(undefined);

interface ThemeSongProviderProps {
  children: React.ReactNode;
  isSplashOpen: boolean;
}

export const ThemeSongProvider: React.FC<ThemeSongProviderProps> = ({
  children,
  isSplashOpen,
}) => {
  const {
    isPlaying: isStoryPlaying,
    isSpeechSpeaking,
    isAutoplayBlocked: isStoryAutoplayBlocked,
    isVoiceEnabled,
    unlockSpeech,
    play: playStory,
    notifyThemeSongStarted,
    notifyThemeSongPaused,
  } = useCinema();

  const [embedHost, setEmbedHost] = useState<HTMLDivElement | null>(null);
  const bgHostRef = useRef<HTMLDivElement | null>(null);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolumeState] = useState<number>(DEFAULT_THEME_VOLUME);
  const [isAmbientOn, setIsAmbientOn] = useState<boolean>(false);
  const [needsUserGesture, setNeedsUserGesture] = useState<boolean>(false);
  const [embedError, setEmbedError] = useState<string | null>(null);

  const playerRef = useRef<YTPlayerInstance | null>(null);
  const pendingStartRef = useRef<boolean>(false);
  const gestureCheckTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasAutoStartedRef = useRef<boolean>(false);
  const userPausedRef = useRef<boolean>(false);
  const isPlayingRef = useRef<boolean>(false);
  const isReadyRef = useRef<boolean>(false);
  const isStoryPlayingRef = useRef<boolean>(false);

  const isDuckingForStory =
    !isSplashOpen && isVoiceEnabled && (isStoryPlaying || isSpeechSpeaking);
  const effectiveVolume = isDuckingForStory
    ? Math.max(1, Math.min(Math.round(volume * 0.5), MAX_DUCKED_VOLUME))
    : volume;

  const isSplashOpenRef = useRef(isSplashOpen);
  const isMutedRef = useRef(isMuted);
  const effectiveVolumeRef = useRef(effectiveVolume);
  const notifyStartRef = useRef(notifyThemeSongStarted);
  const notifyPauseRef = useRef(notifyThemeSongPaused);

  useEffect(() => {
    isSplashOpenRef.current = isSplashOpen;
  }, [isSplashOpen]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    effectiveVolumeRef.current = effectiveVolume;
  }, [effectiveVolume]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    isReadyRef.current = isReady;
  }, [isReady]);

  useEffect(() => {
    isStoryPlayingRef.current = isStoryPlaying;
  }, [isStoryPlaying]);

  useEffect(() => {
    notifyStartRef.current = notifyThemeSongStarted;
    notifyPauseRef.current = notifyThemeSongPaused;
  }, [notifyThemeSongStarted, notifyThemeSongPaused]);

  const setEmbedContainer = useCallback((node: HTMLDivElement | null) => {
    setEmbedHost(node);
  }, []);

  const applyVolumeToPlayer = useCallback((player: YTPlayerInstance | null, vol: number, muted: boolean) => {
    if (!player) return;
    try {
      if (muted || vol <= 0) {
        player.mute();
      } else {
        player.unMute();
        player.setVolume(vol);
      }
    } catch {
      // Ignore if player isn't fully initialized yet
    }
  }, []);

  const scheduleAutoplayVerification = useCallback(() => {
    if (gestureCheckTimerRef.current) clearTimeout(gestureCheckTimerRef.current);
    gestureCheckTimerRef.current = setTimeout(() => {
      const player = playerRef.current;
      if (!player) {
        if (!userPausedRef.current) setNeedsUserGesture(true);
        return;
      }
      try {
        const state = player.getPlayerState?.();
        if (state !== 1 && state !== 3 && !userPausedRef.current) {
          setNeedsUserGesture(true);
          setIsPlaying(false);
        }
      } catch {
        if (!userPausedRef.current) setNeedsUserGesture(true);
      }
    }, 1200);
  }, []);

  // Preload YouTube IFrame API immediately so the embedded player initializes quickly
  useEffect(() => {
    loadYouTubeIframeApi().catch(() => {});
    return () => {
      if (gestureCheckTimerRef.current) clearTimeout(gestureCheckTimerRef.current);
    };
  }, []);

  // Mount the background YouTube IFrame API engine directly (no visible container needed)
  useEffect(() => {
    const activeHost = embedHost || bgHostRef.current;
    if (!activeHost) return;
    let cancelled = false;

    const mountNode = document.createElement('div');
    mountNode.style.width = '100%';
    mountNode.style.height = '100%';
    activeHost.innerHTML = '';
    activeHost.appendChild(mountNode);

    loadYouTubeIframeApi().then((YT) => {
      if (cancelled) return;
      if (!YT?.Player) {
        setEmbedError('The embedded player could not load right now.');
        return;
      }

      const origin =
        typeof window !== 'undefined' && window.location?.origin
          ? window.location.origin
          : undefined;

      const playerVars: Record<string, string | number> = {
        autoplay: 0,
        controls: 1,
        enablejsapi: 1,
        fs: 1,
        loop: 1,
        modestbranding: 1,
        playsinline: 1,
        playlist: THEME_SONG_VIDEO_ID,
        rel: 0,
      };
      if (origin) {
        playerVars.origin = origin;
      }

      try {
        const player = new YT.Player(mountNode, {
          width: '100%',
          height: '100%',
          videoId: THEME_SONG_VIDEO_ID,
          playerVars,
          events: {
            onReady: (event) => {
              if (cancelled) return;
              playerRef.current = event.target;
              setIsReady(true);
              setEmbedError(null);

              try {
                const iframe = event.target.getIframe?.();
                if (iframe) {
                  iframe.setAttribute(
                    'allow',
                    'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
                  );
                  iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
                  iframe.setAttribute('title', 'Muslim Habibi Official Theme Song');
                  iframe.style.width = '100%';
                  iframe.style.height = '100%';
                  iframe.style.border = '0';
                }
              } catch {
                // Ignore attribute errors
              }

              applyVolumeToPlayer(
                event.target,
                effectiveVolumeRef.current,
                isMutedRef.current
              );

              if (pendingStartRef.current && !userPausedRef.current) {
                pendingStartRef.current = false;
                try {
                  event.target.playVideo();
                  scheduleAutoplayVerification();
                } catch {
                  setNeedsUserGesture(true);
                }
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const state = event.data;

              if (state === 1) {
                if (gestureCheckTimerRef.current) clearTimeout(gestureCheckTimerRef.current);
                setIsPlaying(true);
                setIsBuffering(false);
                setNeedsUserGesture(false);
                setEmbedError(null);
                applyVolumeToPlayer(
                  event.target,
                  effectiveVolumeRef.current,
                  isMutedRef.current
                );
                if (!isSplashOpenRef.current) {
                  notifyStartRef.current();
                }
              } else if (state === 2) {
                setIsPlaying(false);
                setIsBuffering(false);
                notifyPauseRef.current();
              } else if (state === 3) {
                setIsBuffering(true);
              } else if (state === 0) {
                // Seamlessly replay theme song on loop end
                setIsBuffering(false);
                try {
                  event.target.seekTo(0, true);
                  event.target.playVideo();
                } catch {
                  setIsPlaying(false);
                  notifyPauseRef.current();
                }
              } else if (state === 5 || state === -1) {
                setIsBuffering(false);
              }
            },
            onError: (event) => {
              if (cancelled) return;
              setIsPlaying(false);
              setIsBuffering(false);
              const code = event.data;
              if (code === 101 || code === 150) {
                setEmbedError('Playback in embedded mode is restricted by the video owner.');
              } else {
                setEmbedError('Could not stream the theme song here. Use YouTube below.');
              }
            },
          },
        });
        playerRef.current = player;
      } catch {
        setEmbedError('The embedded player could not initialize.');
      }
    });

    return () => {
      cancelled = true;
      if (gestureCheckTimerRef.current) clearTimeout(gestureCheckTimerRef.current);
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore destroy errors
        }
        playerRef.current = null;
      }
      setIsReady(false);
      setIsPlaying(false);
      setIsBuffering(false);
    };
  }, [embedHost, applyVolumeToPlayer, scheduleAutoplayVerification]);

  // Dedicated volume-only effect so narration ducking never restarts playback
  useEffect(() => {
    if (!isReady || !playerRef.current) return;
    applyVolumeToPlayer(playerRef.current, effectiveVolume, isMuted);
  }, [isReady, effectiveVolume, isMuted, applyVolumeToPlayer]);

  // Flush any queued start request once splash finishes fading out and the player is ready
  useEffect(() => {
    if (!isReady || !pendingStartRef.current || !playerRef.current || userPausedRef.current) return;
    if (isSplashOpen && !hasAutoStartedRef.current) return;
    pendingStartRef.current = false;
    applyVolumeToPlayer(playerRef.current, effectiveVolumeRef.current, isMutedRef.current);
    try {
      playerRef.current.playVideo();
      scheduleAutoplayVerification();
    } catch {
      setNeedsUserGesture(true);
    }
  }, [isSplashOpen, isReady, applyVolumeToPlayer, scheduleAutoplayVerification]);

  const playSong = useCallback(
    (options?: StartOptions) => {
      userPausedRef.current = false;
      if (typeof options?.muted === 'boolean') {
        setIsMuted(options.muted);
        isMutedRef.current = options.muted;
      }
      const nextMuted = typeof options?.muted === 'boolean' ? options.muted : isMutedRef.current;

      if (options?.fromUserGesture) {
        setNeedsUserGesture(false);
      }
      const player = playerRef.current;
      if (player && isReadyRef.current) {
        pendingStartRef.current = false;
        applyVolumeToPlayer(player, effectiveVolumeRef.current, nextMuted);
        try {
          player.playVideo();
          scheduleAutoplayVerification();
        } catch {
          setNeedsUserGesture(true);
        }
      } else {
        pendingStartRef.current = true;
        if (!options?.fromUserGesture) {
          scheduleAutoplayVerification();
        }
      }

      if (options?.startStory) {
        playStory();
      }
    },
    [applyVolumeToPlayer, scheduleAutoplayVerification, playStory]
  );

  const pauseSong = useCallback(() => {
    userPausedRef.current = true;
    pendingStartRef.current = false;
    if (gestureCheckTimerRef.current) clearTimeout(gestureCheckTimerRef.current);
    const player = playerRef.current;
    if (player && isReady) {
      try {
        player.pauseVideo();
      } catch {
        // Ignore pause errors
      }
    }
    setIsPlaying(false);
    setIsBuffering(false);
    notifyPauseRef.current();
  }, [isReady]);

  const startThemeAndStory = useCallback(
    (options?: { muted?: boolean; fromUserGesture?: boolean }) => {
      hasAutoStartedRef.current = true;
      userPausedRef.current = false;
      sereneAudio.unlock();
      unlockSpeech();
      if (options?.fromUserGesture) {
        setNeedsUserGesture(false);
      }
      const nextMuted = typeof options?.muted === 'boolean' ? options.muted : false;
      if (typeof options?.muted === 'boolean') {
        setIsMuted(nextMuted);
        isMutedRef.current = nextMuted;
      } else if (isMutedRef.current) {
        setIsMuted(false);
        isMutedRef.current = false;
      }

      // Immediately start Story Tour alongside the Theme Song inside the gesture
      playStory({ forceRestart: Boolean(options?.fromUserGesture) });
      playSong({
        muted: nextMuted,
        fromUserGesture: options?.fromUserGesture,
      });
    },
    [unlockSpeech, playStory, playSong]
  );

  // Auto-play both Theme Song & Studio Story as soon as the user enters the app (non-admin)
  useEffect(() => {
    if (isSplashOpen || hasAutoStartedRef.current || userPausedRef.current) return;
    if (typeof window !== 'undefined' && window.location.hash.toLowerCase().startsWith('#admin')) {
      return;
    }
    hasAutoStartedRef.current = true;
    startThemeAndStory({ fromUserGesture: false });
  }, [isSplashOpen, startThemeAndStory]);

  // Keep a reliable user-gesture unlock listener active until both Theme Song and Story are playing
  // (uses click/touchend/keydown rather than pointerdown so iOS Safari and Chrome properly activate media)
  useEffect(() => {
    if (isSplashOpen || userPausedRef.current) return;
    const needsUnlock =
      needsUserGesture ||
      isStoryAutoplayBlocked ||
      (!isPlaying && !isBuffering);
    if (!needsUnlock) return;
    if (typeof window !== 'undefined' && window.location.hash.toLowerCase().startsWith('#admin')) {
      return;
    }

    const handleFirstInteraction = (e: Event) => {
      if (userPausedRef.current) return;
      const target = e.target as HTMLElement | null;
      // Let explicit playback control buttons handle their own clicks without double-firing
      if (target?.closest?.('[data-audio-control="true"]')) return;
      // Only unlock once if either audio channel still isn't playing
      if (isPlayingRef.current && isStoryPlayingRef.current && !isStoryAutoplayBlocked) {
        return;
      }
      startThemeAndStory({ muted: isMutedRef.current, fromUserGesture: true });
    };

    window.addEventListener('click', handleFirstInteraction, true);
    window.addEventListener('touchend', handleFirstInteraction, true);
    window.addEventListener('keydown', handleFirstInteraction, true);
    return () => {
      window.removeEventListener('click', handleFirstInteraction, true);
      window.removeEventListener('touchend', handleFirstInteraction, true);
      window.removeEventListener('keydown', handleFirstInteraction, true);
    };
  }, [
    isSplashOpen,
    needsUserGesture,
    isStoryAutoplayBlocked,
    isPlaying,
    isBuffering,
    startThemeAndStory,
  ]);

  const togglePlay = useCallback(() => {
    sereneAudio.playClickSound();
    if (isPlaying) {
      pauseSong();
    } else {
      startThemeAndStory({ muted: isMutedRef.current, fromUserGesture: true });
    }
  }, [isPlaying, pauseSong, startThemeAndStory]);

  const toggleMute = useCallback(() => {
    sereneAudio.playClickSound();
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      applyVolumeToPlayer(playerRef.current, effectiveVolumeRef.current, next);
      return next;
    });
  }, [applyVolumeToPlayer]);

  const setVolume = useCallback(
    (newVol: number) => {
      const clamped = Math.max(0, Math.min(100, newVol));
      setVolumeState(clamped);
      if (clamped > 0 && isMutedRef.current) {
        setIsMuted(false);
        isMutedRef.current = false;
      }
      const targetVol = isDuckingForStory
        ? Math.max(1, Math.min(Math.round(clamped * 0.5), MAX_DUCKED_VOLUME))
        : clamped;
      applyVolumeToPlayer(playerRef.current, targetVol, clamped === 0);
    },
    [isDuckingForStory, applyVolumeToPlayer]
  );

  const toggleAmbient = useCallback(() => {
    const active = sereneAudio.toggleAmbientSoundscape();
    setIsAmbientOn(active);
  }, []);

  const scrollToPlayer = useCallback(() => {
    const el = document.getElementById('theme-song-card') || document.getElementById('cinematic-talk');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);

  return (
    <ThemeSongContext.Provider
      value={{
        isReady,
        isPlaying,
        isBuffering,
        isMuted,
        volume,
        effectiveVolume,
        isDuckingForStory,
        isAmbientOn,
        needsUserGesture,
        embedError,
        setEmbedContainer,
        playSong,
        pauseSong,
        togglePlay,
        toggleMute,
        setVolume,
        toggleAmbient,
        startThemeAndStory,
        scrollToPlayer,
      }}
    >
      {/* Viewport-resident audio host kept at opacity 0.01 so browsers do not throttle YouTube playback */}
      <div
        ref={bgHostRef}
        aria-hidden="true"
        className="fixed bottom-0 right-0 w-[200px] h-[200px] opacity-[0.01] pointer-events-none overflow-hidden z-0"
      />
      {children}
    </ThemeSongContext.Provider>
  );
};

export const useThemeSong = (): ThemeSongContextType => {
  const context = useContext(ThemeSongContext);
  if (!context) {
    throw new Error('useThemeSong must be used within a ThemeSongProvider');
  }
  return context;
};
