import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Music, Sparkles, Disc, Radio, ExternalLink, ChevronUp, ChevronDown } from 'lucide-react';

interface ThemeSongPlayerProps {
  videoId?: string;
  isSplashOpen?: boolean;
}

export const ThemeSongPlayer: React.FC<ThemeSongPlayerProps> = ({
  videoId = 'Y5yybEnl7ro',
  isSplashOpen = false,
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(80);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Initialize YouTube background player with loop
  // Do NOT autoplay while splash is open
  const youtubeEmbedUrl = `https://www.youtube.com/embed/${videoId}?enablejsapi=1&autoplay=1&loop=1&playlist=${videoId}&playsinline=1&controls=0&modestbranding=1&rel=0&iv_load_policy=3&showinfo=0`;

  const sendIframeCommand = (command: string, args: any[] = []) => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      try {
        iframeRef.current.contentWindow.postMessage(
          JSON.stringify({
            event: 'command',
            func: command,
            args: args,
          }),
          '*'
        );
      } catch (err) {
        console.warn('Iframe postMessage issue:', err);
      }
    }
  };

  // When splash screen closes, auto-start audio playback
  useEffect(() => {
    if (!isSplashOpen) {
      const timer = setTimeout(() => {
        sendIframeCommand('playVideo');
        sendIframeCommand('unMute');
        sendIframeCommand('setVolume', [volume]);
        setIsPlaying(true);
        setIsMuted(false);
      }, 400);
      return () => clearTimeout(timer);
    } else {
      // Pause while splash is open
      sendIframeCommand('pauseVideo');
      sendIframeCommand('mute');
    }
  }, [isSplashOpen, volume]);

  const togglePlayPause = () => {
    setHasInteracted(true);
    if (isPlaying) {
      sendIframeCommand('pauseVideo');
      setIsPlaying(false);
    } else {
      sendIframeCommand('playVideo');
      sendIframeCommand('unMute');
      sendIframeCommand('setVolume', [volume]);
      setIsPlaying(true);
      setIsMuted(false);
    }
  };

  const toggleMute = () => {
    setHasInteracted(true);
    if (isMuted) {
      sendIframeCommand('unMute');
      sendIframeCommand('setVolume', [volume]);
      setIsMuted(false);
    } else {
      sendIframeCommand('mute');
      setIsMuted(true);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    sendIframeCommand('setVolume', [newVol]);
    if (newVol === 0) {
      setIsMuted(true);
      sendIframeCommand('mute');
    } else if (isMuted) {
      setIsMuted(false);
      sendIframeCommand('unMute');
    }
  };

  // Attempt auto-unmute on first user touch / click anywhere on page (once splash is done)
  useEffect(() => {
    if (isSplashOpen) return;

    const handleFirstGesture = () => {
      if (!hasInteracted) {
        setHasInteracted(true);
        sendIframeCommand('playVideo');
        sendIframeCommand('unMute');
        sendIframeCommand('setVolume', [volume]);
      }
    };

    window.addEventListener('click', handleFirstGesture, { once: true });
    window.addEventListener('touchstart', handleFirstGesture, { once: true });

    return () => {
      window.removeEventListener('click', handleFirstGesture);
      window.removeEventListener('touchstart', handleFirstGesture);
    };
  }, [hasInteracted, volume, isSplashOpen]);

  return (
    <>
      {/* Hidden Persistent YouTube Audio Stream Frame */}
      <div className="fixed -left-[9999px] -top-[9999px] w-1 h-1 opacity-0 pointer-events-none overflow-hidden" aria-hidden="true">
        <iframe
          ref={iframeRef}
          src={youtubeEmbedUrl}
          title="App Theme Song Stream"
          allow="autoplay; encrypted-media"
          className="w-full h-full"
        />
      </div>

      {/* Floating Theme Song Audio Controller Bar (Desktop & Mobile) */}
      {!isSplashOpen && (
        <div className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40 max-w-sm w-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-[#0b1411]/95 backdrop-blur-xl border border-[#2d5f49] shadow-2xl rounded-2xl sm:rounded-full p-2 sm:px-3.5 sm:py-2 text-[#e8eee9] flex flex-col sm:flex-row items-center gap-2 sm:gap-3 transition-all duration-300">
            
            {/* Track Info & Visualizer */}
            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-start">
              <div className="relative">
                <div className={`w-8 h-8 rounded-full bg-gradient-to-tr from-[#d4af37] to-[#10b981] p-[2px] ${isPlaying ? 'animate-spin-slow' : ''}`}>
                  <div className="w-full h-full bg-[#0b1411] rounded-full flex items-center justify-center text-xs">
                    <Disc className={`w-4 h-4 text-[#dfb15b] ${isPlaying ? 'text-[#34d399]' : ''}`} />
                  </div>
                </div>
                {isPlaying && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#10b981] rounded-full ring-2 ring-[#0b1411] animate-ping" />
                )}
              </div>

              <div className="flex flex-col pr-1 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[#f5f8f6] tracking-wide whitespace-nowrap">
                    Theme Song
                  </span>
                  <span className="px-1 py-0.2 rounded bg-[#17382b] text-[9px] font-mono text-[#85e3b3] font-semibold">
                    LIVE LOOP
                  </span>
                </div>
                <span className="text-[10px] text-[#8fa89b] truncate max-w-[130px] sm:max-w-[150px]">
                  Continuous Spiritual Audio
                </span>
              </div>

              {/* Expand / collapse trigger on mobile */}
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="sm:hidden p-1 text-[#8fa89b] hover:text-[#e8eee9]"
              >
                {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
            </div>

            {/* Expandable Controls Area */}
            <div className={`${isExpanded ? 'flex' : 'hidden sm:flex'} items-center gap-2 w-full sm:w-auto justify-between sm:justify-start pt-1 sm:pt-0 border-t sm:border-t-0 border-[#1c382b]`}>
              
              {/* Volume Slider */}
              <div className="flex items-center gap-1.5 bg-[#12281e] px-2 py-1 rounded-full border border-[#234b39]">
                <button
                  onClick={toggleMute}
                  className="text-[#8fa89b] hover:text-[#e8eee9] transition-colors"
                  title={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-3.5 h-3.5 text-red-400" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-[#34d399]" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  className="w-14 sm:w-16 h-1 accent-[#dfb15b] bg-[#1d4332] rounded-lg cursor-pointer"
                  title={`Volume: ${volume}%`}
                />
              </div>

              {/* Play / Pause Toggle Button */}
              <button
                onClick={togglePlayPause}
                className="p-1.5 sm:p-2 rounded-full bg-gradient-to-r from-[#dfb15b] to-[#10b981] hover:from-[#f6be3c] hover:to-[#34d399] text-[#08120e] font-bold shadow-md shadow-[#10b981]/20 transition-all transform active:scale-95 flex items-center justify-center"
                title={isPlaying ? 'Pause Theme Song' : 'Play Theme Song'}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
              </button>

              {/* Direct YouTube link */}
              <a
                href={`https://youtu.be/${videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-full bg-[#12281e] hover:bg-[#1a382a] text-[#8fa89b] hover:text-[#dfb15b] transition-colors"
                title="Open Video on YouTube"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
