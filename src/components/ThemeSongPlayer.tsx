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
  // Gentle background volume so cinematic video (at 85%+) is heard more than theme song
  const [volume, setVolume] = useState<number>(22);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Initialize YouTube background player with loop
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

  // When splash screen closes, auto-start audio playback at balanced background volume
  useEffect(() => {
    if (!isSplashOpen) {
      const timer = setTimeout(() => {
        sendIframeCommand('playVideo');
        sendIframeCommand('unMute');
        sendIframeCommand('setVolume', [volume]);
        setIsPlaying(true);
        setIsMuted(false);
      }, 350);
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

      {/* Floating Theme Song Audio Controller Bar Styled in Blue, White & Cream */}
      {!isSplashOpen && (
        <div className="fixed bottom-20 sm:bottom-6 right-4 sm:right-6 z-40 max-w-sm w-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white/95 backdrop-blur-xl border border-[#0A2540]/15 shadow-2xl rounded-2xl sm:rounded-full p-2 sm:px-3.5 sm:py-2 text-[#0A2540] flex flex-col sm:flex-row items-center gap-2 sm:gap-3 transition-all duration-300">
            
            {/* Track Info & Visualizer */}
            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-between sm:justify-start">
              <div className="relative">
                <div className={`w-8 h-8 rounded-full bg-gradient-to-tr from-[#0A2540] to-[#2563EB] p-[2px] ${isPlaying ? 'animate-spin-slow' : ''}`}>
                  <div className="w-full h-full bg-white rounded-full flex items-center justify-center text-xs">
                    <Disc className={`w-4 h-4 text-[#2563EB] ${isPlaying ? 'text-[#1D4ED8]' : ''}`} />
                  </div>
                </div>
                {isPlaying && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#2563EB] rounded-full ring-2 ring-white animate-ping" />
                )}
              </div>

              <div className="flex flex-col pr-1 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-bold text-[#0A2540] tracking-wide whitespace-nowrap">
                    Theme Song
                  </span>
                  <span className="px-1.5 py-0.2 rounded-full bg-[#EAE2D5] text-[9px] font-mono text-[#0A2540] font-semibold">
                    AMBIENT 22%
                  </span>
                </div>
                <span className="text-[10px] text-[#475569] truncate max-w-[130px] sm:max-w-[150px]">
                  Balanced Background
                </span>
              </div>

              {/* Expand / collapse trigger on mobile */}
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="sm:hidden p-1 text-[#475569] hover:text-[#0A2540]"
              >
                {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
            </div>

            {/* Expandable Controls Area */}
            <div className={`${isExpanded ? 'flex' : 'hidden sm:flex'} items-center gap-2 w-full sm:w-auto justify-between sm:justify-start pt-1 sm:pt-0 border-t sm:border-t-0 border-[#0A2540]/10`}>
              
              {/* Volume Slider */}
              <div className="flex items-center gap-1.5 bg-[#F5EFEB] px-2 py-1 rounded-full border border-[#0A2540]/10">
                <button
                  onClick={toggleMute}
                  className="text-[#475569] hover:text-[#0A2540] transition-colors"
                  title={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-3.5 h-3.5 text-red-500" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-[#2563EB]" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  className="w-14 sm:w-16 h-1 accent-[#2563EB] bg-[#CBD5E1] rounded-lg cursor-pointer"
                  title={`Theme Song Volume: ${volume}% (Balanced below video)`}
                />
              </div>

              {/* Play / Pause Toggle Button */}
              <button
                onClick={togglePlayPause}
                className="p-1.5 sm:p-2 rounded-full bg-gradient-to-r from-[#0A2540] to-[#2563EB] hover:from-[#133758] hover:to-[#3B82F6] text-white font-bold shadow-md shadow-[#2563EB]/20 transition-all transform active:scale-95 flex items-center justify-center cursor-pointer"
                title={isPlaying ? 'Pause Theme Song' : 'Play Theme Song'}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
              </button>

              {/* Direct YouTube link */}
              <a
                href={`https://youtu.be/${videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-full bg-[#F5EFEB] hover:bg-[#EAE2D5] text-[#475569] hover:text-[#2563EB] transition-colors"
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
