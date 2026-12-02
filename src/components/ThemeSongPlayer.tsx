import React, { useState, useEffect, useRef } from 'react';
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

interface ThemeSongPlayerProps {
  isSplashOpen: boolean;
}

export const ThemeSongPlayer: React.FC<ThemeSongPlayerProps> = ({ isSplashOpen }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(22);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [isAmbientOn, setIsAmbientOn] = useState<boolean>(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const sendCommand = (func: string, args: unknown[] = []) => {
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
  };

  useEffect(() => {
    const syncPlayer = () => {
      if (isSplashOpen) {
        sendCommand('pauseVideo');
        return;
      }
      if (isPlaying) {
        sendCommand('playVideo');
        if (isMuted) {
          sendCommand('mute');
        } else {
          sendCommand('unMute');
          sendCommand('setVolume', [volume]);
        }
      } else {
        sendCommand('pauseVideo');
      }
    };

    syncPlayer();
    const timer = setTimeout(syncPlayer, 1100);
    return () => clearTimeout(timer);
  }, [isSplashOpen, isPlaying, isMuted, volume]);

  const togglePlay = () => {
    sereneAudio.playClickSound();
    if (isPlaying) {
      sendCommand('pauseVideo');
      setIsPlaying(false);
    } else {
      sendCommand('playVideo');
      setIsPlaying(true);
    }
  };

  const toggleMute = () => {
    sereneAudio.playClickSound();
    if (isMuted) {
      sendCommand('unMute');
      sendCommand('setVolume', [volume]);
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
    sendCommand('setVolume', [newVol]);
  };

  const handleToggleAmbient = () => {
    const active = sereneAudio.toggleAmbientSoundscape();
    setIsAmbientOn(active);
  };

  return (
    <>
      {/* Hidden YouTube Embed Audio Engine */}
      <div className="fixed bottom-0 right-0 w-1 h-1 opacity-0 pointer-events-none overflow-hidden -z-10">
        <iframe
          ref={iframeRef}
          width="200"
          height="200"
          src={`https://www.youtube.com/embed/${THEME_SONG_VIDEO_ID}?enablejsapi=1&autoplay=1&loop=1&playlist=${THEME_SONG_VIDEO_ID}&controls=0`}
          title="Muslim Habibi Official Theme Song"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      </div>

      {/* Compact Emerald & Gold Audio Dock */}
      <div className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-40 flex flex-col items-end">
        {isExpanded && (
          <div className="mb-2 w-[calc(100vw-24px)] max-w-[320px] sm:w-80 rounded-2xl bg-[#0e2119]/92 backdrop-blur-xl border border-[#2d5a47] shadow-xl p-4 space-y-3 text-[#f5f8f6]">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#dfb15b]">
                  Theme Song &amp; Audio
                </div>
                <div className="text-sm font-display font-bold text-[#f5f8f6] truncate">
                  Muslim Habibi Soundtrack
                </div>
                <p className="text-[11px] text-[#9cb5a8] mt-0.5">
                  Balanced gently beneath the live Cinematic Talk
                </p>
              </div>
              <a
                href={THEME_SONG_YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg bg-[#091310] border border-[#1f4234] text-[#9cb5a8] hover:text-[#dfb15b] transition-colors shrink-0"
                title="Listen on YouTube"
                aria-label="Listen on YouTube"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Volume Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-[#9cb5a8]">
                <span>Song Volume</span>
                <span className="font-mono text-[#dfb15b]">{isMuted ? 'Muted' : `${volume}%`}</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-full h-2 bg-[#1a352a] rounded-lg appearance-none cursor-pointer accent-[#dfb15b]"
                aria-label="Theme Song Volume"
              />
            </div>

            {/* Serene Ambient Drone Toggle */}
            <button
              type="button"
              onClick={handleToggleAmbient}
              className={`w-full min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
                isAmbientOn
                  ? 'bg-[#1b4332] border-[#34d399]/50 text-[#85e3b3]'
                  : 'bg-[#091310] border-[#1f4234] text-[#9cb5a8] hover:text-[#f5f8f6]'
              }`}
            >
              <span className="flex items-center gap-2">
                <Waves className="w-3.5 h-3.5" />
                <span>Serene Sanctuary Soundscape</span>
              </span>
              <span className="font-mono text-[10px] uppercase">
                {isAmbientOn ? 'Active' : 'Off'}
              </span>
            </button>
          </div>
        )}

        {/* Slim Always-Accessible Audio Bar */}
        <div className="flex items-center gap-1 p-1 rounded-2xl bg-[#0e1e17]/95 backdrop-blur-xl border border-[#244c3b] shadow-xl">
          <button
            type="button"
            onClick={togglePlay}
            className={`w-10 h-10 sm:w-9 sm:h-9 rounded-xl flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              isPlaying && !isSplashOpen
                ? 'bg-[#dfb15b] text-[#08120e]'
                : 'bg-[#173327] text-[#dfb15b] hover:bg-[#1f4535]'
            }`}
            title={isPlaying ? 'Pause Theme Song' : 'Play Theme Song'}
            aria-label={isPlaying ? 'Pause Theme Song' : 'Play Theme Song'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              sereneAudio.playClickSound();
              setIsExpanded((prev) => !prev);
            }}
            className="min-h-[40px] sm:min-h-[36px] px-2 sm:px-2.5 py-1 text-left flex items-center gap-1.5 sm:gap-2 cursor-pointer min-w-0"
            title="Toggle Audio Controls"
          >
            <Music className="w-3.5 h-3.5 text-[#34d399] shrink-0" />
            <span className="text-xs font-medium text-[#f5f8f6] whitespace-nowrap">
              {isPlaying && !isSplashOpen ? 'Theme Song' : 'Paused'}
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
            className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl bg-[#091310] hover:bg-[#173327] border border-[#1f4234] flex items-center justify-center text-[#9cb5a8] hover:text-[#f5f8f6] transition-colors cursor-pointer shrink-0"
            title={isMuted ? 'Unmute Theme Song' : 'Mute Theme Song'}
            aria-label={isMuted ? 'Unmute Theme Song' : 'Mute Theme Song'}
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4 text-[#e07a5f]" />
            ) : (
              <Volume2 className="w-4 h-4 text-[#85e3b3]" />
            )}
          </button>
        </div>
      </div>
    </>
  );
};
