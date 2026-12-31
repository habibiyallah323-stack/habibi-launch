import React, { useState } from 'react';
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
import { THEME_SONG_YOUTUBE_URL } from '../navigation';
import { sereneAudio } from '../utils/audioPlayer';
import {
  useThemeSong,
  THEME_SONG_TITLE,
  THEME_SONG_ARTIST,
} from '../context/ThemeSongContext';
import { useCinema } from '../context/CinemaContext';

interface ThemeSongPlayerProps {
  isSplashOpen: boolean;
}

export const ThemeSongPlayer: React.FC<ThemeSongPlayerProps> = ({ isSplashOpen }) => {
  const {
    isPlaying,
    isBuffering,
    isMuted,
    volume,
    effectiveVolume,
    isDuckingForStory,
    isAmbientOn,
    needsUserGesture,
    togglePlay,
    toggleMute,
    setVolume,
    toggleAmbient,
    startThemeAndStory,
  } = useThemeSong();
  const { isAutoplayBlocked: isStoryAutoplayBlocked } = useCinema();

  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  if (isSplashOpen) return null;

  const showStartPrompt = !isPlaying && !isBuffering && (needsUserGesture || isStoryAutoplayBlocked);

  const statusLabel = isPlaying
    ? 'Theme'
    : isBuffering
    ? 'Loading…'
    : showStartPrompt
    ? 'Play audio'
    : 'Paused';

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-4 sm:right-4 z-40 flex flex-col items-end">
      {showStartPrompt && !isExpanded && (
        <button
          type="button"
          data-audio-control="true"
          onClick={() => {
            sereneAudio.playClickSound();
            startThemeAndStory({ muted: false, fromUserGesture: true });
          }}
          className="mb-2 min-h-[40px] px-4 rounded-full bg-gradient-to-r from-[#fce09b] via-[#dfb15b] to-[#d4a44a] hover:brightness-110 text-[#051811] text-xs font-bold shadow-[0_10px_28px_rgba(223,177,91,0.38)] flex items-center gap-2 cursor-pointer transition-all active:scale-95 whitespace-nowrap"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Play Story &amp; Music</span>
        </button>
      )}
      {isExpanded && (
        <div className="mb-2 w-[calc(100vw-24px)] max-w-[300px] rounded-2xl bg-[#0a1b14]/95 backdrop-blur-xl border border-[#dfb15b]/25 shadow-xl p-4 space-y-3.5 text-[#f5f8f6]">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="text-sm font-display font-semibold text-[#f5f8f6] truncate">
                {THEME_SONG_TITLE}
              </div>
              <p className="text-[11px] text-[#9cb5a8] mt-0.5 truncate">
                {isDuckingForStory
                  ? `Lowered to ${effectiveVolume}% so the story is clear`
                  : THEME_SONG_ARTIST}
              </p>
            </div>
            <a
              href={THEME_SONG_YOUTUBE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[34px] min-w-[34px] flex items-center justify-center rounded-lg text-[#9cb5a8] hover:text-[#dfb15b] hover:bg-[#132c21] transition-colors shrink-0"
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
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full h-1.5 bg-[#1a352a] rounded-lg appearance-none cursor-pointer accent-[#dfb15b]"
              aria-label="Theme Song Volume"
            />
          </div>

          {/* Serene Ambient Toggle */}
          <button
            type="button"
            onClick={toggleAmbient}
            className={`w-full min-h-[38px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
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
      <div
        data-audio-control="true"
        className="flex items-center gap-1 p-1 rounded-full bg-[#0a1b14]/92 backdrop-blur-xl border border-[#dfb15b]/30 shadow-lg"
      >
        <button
          type="button"
          onClick={togglePlay}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
            isPlaying
              ? 'bg-[#dfb15b] text-[#08120e]'
              : needsUserGesture
              ? 'bg-[#dfb15b]/90 text-[#08120e] animate-pulse'
              : 'bg-[#173327] text-[#dfb15b] hover:bg-[#1f4535]'
          }`}
          title={isPlaying ? 'Pause Theme Song' : 'Play Theme Song & Story'}
          aria-label={isPlaying ? 'Pause Theme Song' : 'Play Theme Song & Story'}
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
            {statusLabel}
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
  );
};
