import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Music,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ExternalLink,
  Waves,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { THEME_SONG_VIDEO_ID, THEME_SONG_YOUTUBE_URL } from '../navigation';
import { sereneAudio } from '../utils/audioPlayer';
import { useCinema } from '../context/CinemaContext';

interface ThemeSongPlayerProps {
  isSplashOpen: boolean;
}

const DEFAULT_THEME_VOLUME = 8;
const MAX_DUCKED_VOLUME = 4;

export const ThemeSongPlayer: React.FC<ThemeSongPlayerProps> = ({ isSplashOpen }) => {
  const {
    isPlaying: isStoryPlaying,
    isSpeechSpeaking,
    isVoiceEnabled,
    notifyThemeSongStarted,
    notifyThemeSongPaused,
  } = useCinema();
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(DEFAULT_THEME_VOLUME);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isAmbientOn, setIsAmbientOn] = useState<boolean>(false);
  const [shouldLoadEmbed, setShouldLoadEmbed] = useState<boolean>(!isSplashOpen);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const notifiedStartRef = useRef<boolean>(false);
  const notifyStartRef = useRef(notifyThemeSongStarted);
  const notifyPauseRef = useRef(notifyThemeSongPaused);

  // Duck the theme song softly whenever the story narration is active so the voice stays crystal clear
  const isDuckingForStory =
    !isSplashOpen && isVoiceEnabled && (isStoryPlaying || isSpeechSpeaking);
  const effectiveVolume = isDuckingForStory
    ? Math.max(1, Math.min(Math.round(volume * 0.4), MAX_DUCKED_VOLUME))
    : volume;

  useEffect(() => {
    notifyStartRef.current = notifyThemeSongStarted;
    notifyPauseRef.current = notifyThemeSongPaused;
  }, [notifyThemeSongStarted, notifyThemeSongPaused]);

  const sendCommand = useCallback((func: string, args: unknown[] = []) => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      iframeRef.current.contentWindow.postMessage(
        JSON.stringify({
          event: 'command',
          func,
          args,
        }),
        '*'
      );
    }
  }, []);

  const applyVolumeState = useCallback(() => {
    if (isMuted) {
      sendCommand('mute');
    } else {
      sendCommand('unMute');
      sendCommand('setVolume', [effectiveVolume]);
    }
  }, [isMuted, effectiveVolume, sendCommand]);

  // Defer loading the YouTube iframe until the splash screen closes so initial load stays fast
  useEffect(() => {
    if (!isSplashOpen) {
      setShouldLoadEmbed(true);
    }
  }, [isSplashOpen]);

  // Listen to YouTube IFrame API playback state messages to start Story Time right when the song plays
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (
        typeof event.origin === 'string' &&
        !event.origin.includes('youtube.com') &&
        !event.origin.includes('youtube-nocookie.com')
      ) {
        return;
      }
      if (!event.data || typeof event.data !== 'string') return;
      try {
        const data = JSON.parse(event.data) as {
          event?: string;
          info?: number | { playerState?: number };
        };
        const state =
          data.event === 'onStateChange' && typeof data.info === 'number'
            ? data.info
            : data.event === 'infoDelivery' &&
              data.info &&
              typeof data.info === 'object' &&
              typeof data.info.playerState === 'number'
            ? data.info.playerState
            : null;

        if (state === 1 && !isSplashOpen) {
          notifiedStartRef.current = true;
          setIsPlaying(true);
          applyVolumeState();
          notifyStartRef.current();
        } else if (state === 2 || state === 0) {
          notifyPauseRef.current();
        }
      } catch {
        // Ignore unrelated postMessage payloads
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isSplashOpen, applyVolumeState]);

  useEffect(() => {
    if (!shouldLoadEmbed) return;

    const subscribeAndSync = () => {
      if (iframeRef.current && iframeRef.current.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'listening', id: 'muslim-habibi-theme' }),
          '*'
        );
      }
      if (isSplashOpen) {
        sendCommand('setVolume', [effectiveVolume]);
        sendCommand('pauseVideo');
        notifyPauseRef.current();
        return;
      }
      if (isPlaying) {
        sendCommand('setVolume', [effectiveVolume]);
        sendCommand('playVideo');
        applyVolumeState();
      } else {
        sendCommand('pauseVideo');
        notifyPauseRef.current();
      }
    };

    subscribeAndSync();
    // Repeated low-volume sync guards against YouTube starting loudly before its JS API attaches
    const timers = [200, 800, 1600, 2600].map((delay) => setTimeout(subscribeAndSync, delay));

    const startSyncTimer =
      !isSplashOpen && isPlaying && !notifiedStartRef.current
        ? setTimeout(() => {
            if (!notifiedStartRef.current) {
              notifiedStartRef.current = true;
              notifyStartRef.current();
            }
          }, 950)
        : null;

    return () => {
      timers.forEach(clearTimeout);
      if (startSyncTimer) clearTimeout(startSyncTimer);
    };
  }, [shouldLoadEmbed, isSplashOpen, isPlaying, effectiveVolume, applyVolumeState, sendCommand]);

  const togglePlay = () => {
    sereneAudio.playClickSound();
    if (isPlaying) {
      sendCommand('pauseVideo');
      setIsPlaying(false);
      notifyThemeSongPaused();
    } else {
      setShouldLoadEmbed(true);
      sendCommand('setVolume', [effectiveVolume]);
      sendCommand('playVideo');
      setIsPlaying(true);
      notifiedStartRef.current = true;
      notifyThemeSongStarted();
    }
  };

  const toggleMute = () => {
    sereneAudio.playClickSound();
    if (isMuted) {
      sendCommand('unMute');
      sendCommand('setVolume', [effectiveVolume]);
      setIsMuted(false);
    } else {
      sendCommand('mute');
      setIsMuted(true);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = Number(e.target.value);
    setVolume(newVol);
    if (newVol > 0 && isMuted) {
      setIsMuted(false);
      sendCommand('unMute');
    }
    const targetVol = isDuckingForStory
      ? Math.max(1, Math.min(Math.round(newVol * 0.4), MAX_DUCKED_VOLUME))
      : newVol;
    sendCommand('setVolume', [targetVol]);
  };

  const handleToggleAmbient = () => {
    const active = sereneAudio.toggleAmbientSoundscape();
    setIsAmbientOn(active);
  };

  return (
    <>
      {/* Hidden YouTube Embed Audio Engine (deferred until splash closes for faster load) */}
      {shouldLoadEmbed && (
        <div className="fixed bottom-0 right-0 w-1 h-1 opacity-0 pointer-events-none overflow-hidden -z-10">
          <iframe
            ref={iframeRef}
            width="200"
            height="200"
            onLoad={applyVolumeState}
            src={`https://www.youtube.com/embed/${THEME_SONG_VIDEO_ID}?enablejsapi=1&autoplay=1&loop=1&playlist=${THEME_SONG_VIDEO_ID}&controls=0`}
            title="Muslim Habibi Official Theme Song"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        </div>
      )}

      {/* Slim Emerald & Gold Audio Dock */}
      <div className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-40 flex flex-col items-end">
        {isExpanded && (
          <div className="mb-2 w-[calc(100vw-24px)] max-w-[300px] rounded-2xl bg-[#0a1b14]/95 backdrop-blur-xl border border-[#244c3b] shadow-xl p-4 space-y-3.5 text-[#f5f8f6]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-display font-semibold text-[#f5f8f6] truncate">
                  Muslim Habibi Theme
                </div>
                <p className="text-[11px] text-[#9cb5a8] mt-0.5">
                  {isDuckingForStory
                    ? `Lowered to ${effectiveVolume}% so the story is clear`
                    : 'Soft background soundtrack'}
                </p>
              </div>
              <a
                href={THEME_SONG_YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#9cb5a8] hover:text-[#dfb15b] hover:bg-[#132c21] transition-colors shrink-0"
                title="Listen on YouTube"
                aria-label="Listen on YouTube"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Volume Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#9cb5a8]">
                <span>Song volume</span>
                <span className="font-mono tabular-nums text-[#dfb15b]">
                  {isMuted ? 'Muted' : `${volume}%`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-full h-1.5 bg-[#1a352a] rounded-lg appearance-none cursor-pointer accent-[#dfb15b]"
                aria-label="Theme Song Volume"
              />
            </div>

            {/* Serene Ambient Toggle */}
            <button
              type="button"
              onClick={handleToggleAmbient}
              className={`w-full min-h-[40px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                isAmbientOn
                  ? 'bg-[#173b2c] border-[#34d399]/40 text-[#85e3b3]'
                  : 'bg-[#08130f] border-[#1c3b2e] text-[#cbdcd3] hover:text-[#f5f8f6]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Waves className="w-3.5 h-3.5" />
                <span>Ambient soundscape</span>
              </span>
              <span className="text-[11px] opacity-80">{isAmbientOn ? 'On' : 'Off'}</span>
            </button>
          </div>
        )}

        {/* Compact Control Bar */}
        <div className="flex items-center gap-1 p-1 rounded-full bg-[#0a1b14]/92 backdrop-blur-xl border border-[#244c3b] shadow-lg">
          <button
            type="button"
            onClick={togglePlay}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              isPlaying && !isSplashOpen
                ? 'bg-[#dfb15b] text-[#08120e]'
                : 'bg-[#173327] text-[#dfb15b] hover:bg-[#1f4535]'
            }`}
            title={isPlaying ? 'Pause Theme Song' : 'Play Theme Song'}
            aria-label={isPlaying ? 'Pause Theme Song' : 'Play Theme Song'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              sereneAudio.playClickSound();
              setIsExpanded((prev) => !prev);
            }}
            className="min-h-[36px] px-2.5 flex items-center gap-1.5 cursor-pointer"
            title="Audio Controls"
          >
            <Music className="w-3.5 h-3.5 text-[#85e3b3] shrink-0" />
            <span className="text-xs font-medium text-[#f5f8f6] whitespace-nowrap">
              {isPlaying && !isSplashOpen ? 'Theme' : 'Paused'}
            </span>
            {isExpanded ? (
              <ChevronDown className="w-3.5 h-3.5 text-[#9cb5a8]" />
            ) : (
              <ChevronUp className="w-3.5 h-3.5 text-[#9cb5a8]" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            className="w-9 h-9 rounded-full hover:bg-[#163126] flex items-center justify-center text-[#9cb5a8] hover:text-[#f5f8f6] transition-colors cursor-pointer shrink-0"
            title={isMuted ? 'Unmute Theme Song' : 'Mute Theme Song'}
            aria-label={isMuted ? 'Unmute Theme Song' : 'Mute Theme Song'}
          >
            {isMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-[#e07a5f]" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#85e3b3]" />
            )}
          </button>
        </div>
      </div>
    </>
  );
};
