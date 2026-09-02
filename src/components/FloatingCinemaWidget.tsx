import React, { useState } from 'react';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Maximize2, 
  Minimize2, 
  ChevronUp, 
  ChevronDown, 
  Video, 
  X,
  Radio,
  Sliders,
  Eye
} from 'lucide-react';
import { useCinema } from '../context/CinemaContext';
import { PageId } from '../navigation';
import { sereneAudio } from '../utils/audioPlayer';

interface FloatingCinemaWidgetProps {
  currentPage: PageId;
  onSelectPage: (pageId: PageId) => void;
  isSplashOpen?: boolean;
}

export const FloatingCinemaWidget: React.FC<FloatingCinemaWidgetProps> = ({
  currentPage,
  onSelectPage,
  isSplashOpen = false,
}) => {
  const {
    scenes,
    currentSceneIndex,
    currentScene,
    isPlaying,
    isVoiceEnabled,
    speechSpeed,
    spokenWordIndex,
    progressPercent,
    isSpeechSpeaking,
    isFloatingWidgetOpen,
    isWidgetMinimized,
    togglePlay,
    nextScene,
    prevScene,
    goToScene,
    toggleVoice,
    setSpeechSpeed,
    setIsFloatingWidgetOpen,
    toggleWidgetMinimized,
  } = useCinema();

  const [showSpeedMenu, setShowSpeedMenu] = useState<boolean>(false);

  // If splash screen is active or user closed floating widget entirely, don't show floating UI (audio/context still lives)
  if (isSplashOpen || !isFloatingWidgetOpen) {
    return null;
  }

  // When user is already on the dedicated Cinema page, show a small indicator or let the main page handle the full view
  const isVideoPage = currentPage === 'video';
  const narrationWords = currentScene.narration.split(' ');

  const handleOpenFullCinema = () => {
    sereneAudio.playClickSound();
    onSelectPage('video');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <aside 
      aria-label="Floating Cinema Player"
      className="fixed bottom-20 sm:bottom-6 left-3 sm:left-6 z-40 max-w-[340px] sm:max-w-md w-[calc(100vw-24px)] sm:w-auto animate-in fade-in slide-in-from-bottom-5 duration-500"
    >
      {/* Minimized Pill View */}
      {isWidgetMinimized ? (
        <div className="bg-[#0A2540] text-white border-2 border-[#1E40AF] rounded-2xl sm:rounded-full p-2 sm:px-4 sm:py-2 shadow-2xl flex items-center justify-between gap-3 backdrop-blur-xl">
          <div 
            onClick={toggleWidgetMinimized}
            className="flex items-center gap-2.5 cursor-pointer min-w-0"
          >
            <div className="relative flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#1E40AF] to-[#2563EB] p-[1.5px] animate-spin-slow">
                <div className="w-full h-full bg-[#0A2540] rounded-full flex items-center justify-center text-sm">
                  <span>{currentScene.icon}</span>
                </div>
              </div>
              {isPlaying && (
                <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-[#38BDF8] rounded-full ring-2 ring-[#0A2540] animate-ping" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono font-bold text-[#93C5FD] uppercase">
                  CINEMA • SCENE {currentSceneIndex + 1}
                </span>
                <span className="w-1 h-1 rounded-full bg-white/40" />
                <span className="text-[10px] text-white/80 font-bold truncate max-w-[120px] sm:max-w-[150px]">
                  {currentScene.title}
                </span>
              </div>
              <p className="text-[10px] text-[#94A3B8] truncate max-w-[170px]">
                {isSpeechSpeaking ? 'Speaking narration...' : isPlaying ? 'Playing visual reel...' : 'Paused'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            {/* Play/Pause */}
            <button
              onClick={togglePlay}
              className="p-1.5 rounded-full bg-white text-[#0A2540] hover:bg-[#F5EFEB] transition-transform active:scale-95 cursor-pointer"
              title={isPlaying ? 'Pause Cinema' : 'Play Cinema'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>

            {/* Expand widget */}
            <button
              onClick={toggleWidgetMinimized}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-[#93C5FD] transition-colors cursor-pointer"
              title="Expand Mini Cinema Widget"
            >
              <ChevronUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        /* Full Floating Mini Cinema Widget */
        <div className="bg-[#F5EFEB] text-[#0A2540] border-2 border-[#0A2540] rounded-3xl p-3.5 sm:p-4 shadow-2xl relative overflow-hidden backdrop-blur-xl">
          
          {/* Header Bar */}
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-[#0A2540]/15">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-[#0A2540] text-white flex items-center justify-center text-xs">
                <Video className="w-3.5 h-3.5 text-[#93C5FD]" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-display font-extrabold text-xs text-[#0A2540]">
                    LIVE CINEMA WIDGET
                  </span>
                  <span className="px-1.5 py-0.2 rounded-full bg-[#0A2540] text-[9px] font-mono text-white font-bold">
                    ALL PAGES
                  </span>
                </div>
                <span className="text-[10px] text-[#2563EB] font-mono font-bold">
                  Scene {currentSceneIndex + 1} of {scenes.length} • {currentScene.badge}
                </span>
              </div>
            </div>

            {/* Header Actions */}
            <div className="flex items-center gap-1">
              {!isVideoPage && (
                <button
                  onClick={handleOpenFullCinema}
                  className="px-2 py-1 rounded-lg bg-[#0A2540] hover:bg-[#1E40AF] text-white text-[10px] font-bold flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
                  title="Open Full Cinema Theater Page"
                >
                  <Maximize2 className="w-3 h-3 text-[#93C5FD]" />
                  <span className="hidden sm:inline">Theater</span>
                </button>
              )}

              <button
                onClick={toggleWidgetMinimized}
                className="p-1 rounded-lg bg-white hover:bg-[#EAE2D5] text-[#0A2540] border border-[#0A2540]/15 transition-colors cursor-pointer"
                title="Minimize Cinema Widget"
              >
                <Minimize2 className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => setIsFloatingWidgetOpen(false)}
                className="p-1 rounded-lg bg-white hover:bg-[#EAE2D5] text-[#0A2540] border border-[#0A2540]/15 transition-colors cursor-pointer"
                title="Close Floating Widget"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Live Video Stage Simulation Screen */}
          <div className="relative rounded-2xl bg-[#0A2540] border border-[#1E40AF] p-3 text-white overflow-hidden shadow-inner mb-3">
            {/* Animated Ray Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#2563EB]/25 via-[#0A2540]/40 to-transparent pointer-events-none" />
            <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

            <div className="relative z-10 flex items-center gap-3">
              {/* Pulsing Sacred Icon Portal */}
              <div className="relative flex-shrink-0">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#1E40AF] to-[#0A2540] border border-white/40 p-1 flex items-center justify-center shadow-lg">
                  <span className="text-2xl animate-bounce-slow drop-shadow-md">
                    {currentScene.icon}
                  </span>
                </div>
                {isPlaying && (
                  <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#38BDF8] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-[#38BDF8]"></span>
                  </span>
                )}
              </div>

              {/* Scene Info */}
              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] font-arabic text-[#93C5FD] font-bold truncate">
                    {currentScene.arabicTitle}
                  </span>
                  {isSpeechSpeaking && (
                    <span className="text-[9px] font-mono text-[#38BDF8] animate-pulse flex items-center gap-1 flex-shrink-0">
                      <Radio className="w-2.5 h-2.5" />
                      <span>Speaking</span>
                    </span>
                  )}
                </div>

                <h4 className="font-display font-bold text-xs sm:text-sm text-white truncate">
                  {currentScene.title}
                </h4>

                <p className="text-[10px] text-[#CBD5E1] line-clamp-1">
                  {currentScene.subtitle}
                </p>
              </div>
            </div>

            {/* Spoken Word Subtitle Box */}
            <div className="mt-2.5 pt-2 border-t border-white/15">
              <div className="text-[10px] font-serif leading-tight text-white/90 line-clamp-2 italic bg-[#06172B]/80 p-1.5 rounded-lg border border-white/10">
                “{narrationWords.map((word, wIdx) => {
                  const isCurrent = wIdx === spokenWordIndex;
                  return (
                    <span
                      key={wIdx}
                      className={isCurrent ? 'text-[#38BDF8] font-bold underline' : 'text-[#CBD5E1]'}
                    >
                      {word}{' '}
                    </span>
                  );
                })}”
              </div>
            </div>

            {/* 5-Scene Segmented Mini Progress Bar */}
            <div className="grid grid-cols-5 gap-1 mt-2">
              {scenes.map((sc, idx) => (
                <div
                  key={sc.id}
                  onClick={() => goToScene(idx)}
                  className="h-1 rounded-full bg-white/20 overflow-hidden cursor-pointer"
                  title={sc.title}
                >
                  {idx < currentSceneIndex && <div className="w-full h-full bg-[#38BDF8]" />}
                  {idx === currentSceneIndex && (
                    <div
                      className="h-full bg-gradient-to-r from-[#2563EB] to-[#38BDF8] transition-all duration-75"
                      style={{ width: `${progressPercent}%` }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Interactive Player Controls */}
          <div className="flex items-center justify-between gap-2">
            
            {/* Prev / Play / Next Controls */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={prevScene}
                className="p-1.5 rounded-xl bg-white hover:bg-[#EAE2D5] text-[#0A2540] border border-[#0A2540]/15 transition-colors cursor-pointer"
                title="Previous Scene"
              >
                <SkipBack className="w-3.5 h-3.5" />
              </button>

              <button
                id="floating-cinema-play-btn"
                onClick={togglePlay}
                className="px-3 py-1.5 rounded-xl bg-[#0A2540] hover:bg-[#1E40AF] text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95 cursor-pointer"
                title={isPlaying ? 'Pause Cinema' : 'Play Cinema'}
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                <span>{isPlaying ? 'Pause' : 'Play'}</span>
              </button>

              <button
                onClick={nextScene}
                className="p-1.5 rounded-xl bg-white hover:bg-[#EAE2D5] text-[#0A2540] border border-[#0A2540]/15 transition-colors cursor-pointer"
                title="Next Scene"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Voice & Speed Options */}
            <div className="flex items-center gap-1 relative">
              <button
                onClick={toggleVoice}
                className={`p-1.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                  isVoiceEnabled
                    ? 'bg-white text-[#0A2540] border-[#0A2540]/20'
                    : 'bg-[#EAE2D5] text-[#64748B] border-[#0A2540]/15'
                }`}
                title={isVoiceEnabled ? 'Mute Vocal Narration' : 'Unmute Vocal Narration'}
              >
                {isVoiceEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#2563EB]" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>

              {/* Speed Button */}
              <button
                onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                className="px-2 py-1 rounded-xl bg-white hover:bg-[#EAE2D5] text-[#0A2540] border border-[#0A2540]/15 text-[10px] font-mono font-bold cursor-pointer"
                title="Cadence Speech Speed"
              >
                {speechSpeed}x
              </button>

              {/* Speed Popover */}
              {showSpeedMenu && (
                <div className="absolute bottom-full right-0 mb-2 p-1.5 bg-white border border-[#0A2540]/20 rounded-xl shadow-xl flex flex-col gap-1 z-50 text-[10px]">
                  {[0.85, 0.92, 1.0, 1.15].map((spd) => (
                    <button
                      key={spd}
                      onClick={() => {
                        setSpeechSpeed(spd);
                        setShowSpeedMenu(false);
                      }}
                      className={`px-2 py-1 rounded-lg text-left transition-colors cursor-pointer ${
                        speechSpeed === spd ? 'bg-[#0A2540] text-white font-bold' : 'text-[#0A2540] hover:bg-[#F5EFEB]'
                      }`}
                    >
                      {spd}x {spd === 0.92 ? '(Calm)' : ''}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
};
