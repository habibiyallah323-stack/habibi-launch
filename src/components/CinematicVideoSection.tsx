import React from 'react';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Smartphone, 
  Monitor, 
  Tablet, 
  CheckCircle, 
  Gift 
} from 'lucide-react';
import { VipPass } from '../types';
import { useCinema } from '../context/CinemaContext';
import { sereneAudio } from '../utils/audioPlayer';

interface CinematicVideoSectionProps {
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  vipPass: VipPass | null;
  isSplashOpen?: boolean;
}

export const CinematicVideoSection: React.FC<CinematicVideoSectionProps> = ({
  onOpenVipModal,
  vipPass,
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
    divineLightLevel,
    viewMode,
    togglePlay,
    nextScene,
    prevScene,
    goToScene,
    toggleVoice,
    setSpeechSpeed,
    setDivineLightLevel,
    setViewMode,
  } = useCinema();

  const narrationWords = currentScene.narration.split(' ');

  return (
    <section id="cinematic-video" className="py-16 sm:py-24 bg-[#F5EFEB] text-[#0A2540] relative overflow-hidden border-b border-[#0A2540]/10">
      
      {/* Background Divine Light Ambience in Blue and Cream */}
      <div 
        className="absolute inset-0 pointer-events-none transition-opacity duration-1000"
        style={{ opacity: divineLightLevel / 100 }}
      >
        {/* Divine Light Rays radiating from top in Sapphire */}
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[1000px] h-[700px] bg-[radial-gradient(ellipse_at_top,#2563eb_0%,#0a2540_20%,transparent_70%)] blur-3xl opacity-20" />
        
        {/* Animated Conic Light Ray rotation */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[conic-gradient(from_0deg_at_50%_50%,rgba(37,99,235,0.12)_0deg,transparent_60deg,rgba(10,37,64,0.08)_120deg,transparent_180deg,rgba(37,99,235,0.12)_240deg,transparent_300deg)] rounded-full animate-spin-slow pointer-events-none" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#0A2540]/15 text-xs font-semibold text-[#0A2540] mb-3 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>CINEMATIC NARRATION & DIVINE LIGHT</span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0A2540]">
            Experience the <span className="blue-gradient-text">Divine Light</span> of Muslim Habibi
          </h2>

          <p className="text-xs sm:text-sm text-[#475569] max-w-xl mx-auto mt-2">
            Complete vocal narration walking you through the sacred benefits of daily Islamic practice. Continuous audio player keeps running across all pages.
          </p>

          {/* Sizing & Controls Toolbar in Blue, White & Cream */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mt-6">
            
            {/* Sizing Selector */}
            <div className="inline-flex p-1 rounded-xl bg-white border border-[#0A2540]/15 shadow-sm">
              <button
                id="view-mode-mobile"
                onClick={() => {
                  sereneAudio.playClickSound();
                  setViewMode('mobile');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'mobile'
                    ? 'bg-[#0A2540] text-white shadow-sm font-semibold'
                    : 'text-[#475569] hover:text-[#0A2540]'
                }`}
                title="Mobile Phone Sizing (9:16)"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile Frame</span>
              </button>

              <button
                id="view-mode-tablet"
                onClick={() => {
                  sereneAudio.playClickSound();
                  setViewMode('tablet');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'tablet'
                    ? 'bg-[#0A2540] text-white shadow-sm font-semibold'
                    : 'text-[#475569] hover:text-[#0A2540]'
                }`}
                title="Tablet Sizing (4:3)"
              >
                <Tablet className="w-3.5 h-3.5" />
                <span>Tablet</span>
              </button>

              <button
                id="view-mode-cinema"
                onClick={() => {
                  sereneAudio.playClickSound();
                  setViewMode('cinema');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'cinema'
                    ? 'bg-[#0A2540] text-white shadow-sm font-semibold'
                    : 'text-[#475569] hover:text-[#0A2540]'
                }`}
                title="Cinema Widescreen Sizing (16:9)"
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Cinema</span>
              </button>
            </div>

            {/* Voice Narration Toggle */}
            <button
              id="toggle-voice-narration"
              onClick={toggleVoice}
              className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-sm ${
                isVoiceEnabled
                  ? 'bg-[#0A2540] border-[#0A2540] text-white'
                  : 'bg-white border-[#0A2540]/15 text-[#64748B]'
              }`}
            >
              {isVoiceEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#93C5FD]" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{isVoiceEnabled ? (isSpeechSpeaking ? 'Speaking (95% Vol)...' : 'Voice: ON') : 'Voice Muted'}</span>
            </button>

            {/* Voice Cadence Speed selector */}
            {isVoiceEnabled && (
              <div className="inline-flex p-1 rounded-xl bg-white border border-[#0A2540]/15 shadow-sm text-xs">
                <button
                  onClick={() => setSpeechSpeed(0.85)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                    speechSpeed === 0.85 ? 'bg-[#0A2540] text-white font-bold' : 'text-[#475569]'
                  }`}
                  title="Calm & Measured Speech"
                >
                  Calm
                </button>
                <button
                  onClick={() => setSpeechSpeed(0.92)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                    speechSpeed === 0.92 ? 'bg-[#0A2540] text-white font-bold' : 'text-[#475569]'
                  }`}
                  title="Natural Speech"
                >
                  Natural
                </button>
                <button
                  onClick={() => setSpeechSpeed(1.1)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all cursor-pointer ${
                    speechSpeed === 1.1 ? 'bg-[#0A2540] text-white font-bold' : 'text-[#475569]'
                  }`}
                  title="Brisk Speech"
                >
                  Brisk
                </button>
              </div>
            )}

            {/* Divine Light Intensity Slider */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-[#0A2540]/15 shadow-sm text-xs">
              <span className="text-[#0A2540] font-semibold flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#2563EB]" /> Divine Light:
              </span>
              <input
                type="range"
                min="20"
                max="100"
                value={divineLightLevel}
                onChange={(e) => setDivineLightLevel(Number(e.target.value))}
                className="w-16 sm:w-20 accent-[#2563EB] cursor-pointer"
                title="Adjust Divine Light Intensity"
              />
              <span className="text-[#475569] font-mono text-[11px] w-6 font-bold">{divineLightLevel}%</span>
            </div>
          </div>
        </div>

        {/* Video Canvas Container (Adaptive Sizing in Blue, White & Cream) */}
        <div className="flex justify-center">
          
          <div
            className={`transition-all duration-500 relative rounded-3xl bg-[#0A2540] border-2 border-[#1E40AF] shadow-2xl overflow-hidden flex flex-col ${
              viewMode === 'mobile'
                ? 'w-full max-w-[340px] sm:max-w-[380px] min-h-[560px] sm:min-h-[600px] rounded-[44px] p-3 border-4 border-[#1E40AF]'
                : viewMode === 'tablet'
                ? 'w-full max-w-2xl aspect-[4/3] p-4'
                : 'w-full max-w-4xl aspect-[16/9] p-5'
            }`}
          >
            {/* Mobile Notch */}
            {viewMode === 'mobile' && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-40 flex items-center justify-center">
                <div className="w-2.5 h-2.5 rounded-full bg-[#1E40AF] mr-4" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
              </div>
            )}

            {/* Inner Video Screen Stage */}
            <div className="relative w-full h-full rounded-[30px] overflow-hidden bg-gradient-to-b from-[#0A2540] via-[#0F2F57] to-[#07192C] text-white flex flex-col justify-between p-5 sm:p-7">
              
              {/* Dynamic Animated Divine Light Backdrop */}
              <div
                className={`absolute inset-0 bg-gradient-to-br ${currentScene.lightTone} transition-all duration-1000 pointer-events-none`}
                style={{ opacity: divineLightLevel / 100 }}
              />

              {/* Shimmering Star Field */}
              <div className="absolute inset-0 opacity-20 pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:20px_20px]" />

              {/* Top Scene Badge & Arabic Title */}
              <div className="relative z-10 flex items-center justify-between gap-2 pt-6 sm:pt-4">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-bold text-[#93C5FD] backdrop-blur-sm">
                  <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-ping" />
                  <span>{currentScene.badge}</span>
                </div>

                <div className="font-arabic text-base sm:text-lg text-white font-bold opacity-95">
                  {currentScene.arabicTitle}
                </div>
              </div>

              {/* Central Animated Scene Visual */}
              <div className="relative z-10 flex flex-col items-center text-center my-auto py-3 sm:py-4">
                
                {/* Divine Light Radial Halo */}
                <div className="relative mb-4">
                  <div
                    className="absolute -inset-6 rounded-full bg-gradient-to-r from-[#2563EB] to-[#60A5FA] blur-xl animate-pulse pointer-events-none"
                    style={{ opacity: (divineLightLevel / 100) * 0.75, animationDuration: '3s' }}
                  />

                  <div className="relative w-20 h-20 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-[#0A2540] to-[#1E40AF] border-2 border-white/60 p-2 flex items-center justify-center shadow-2xl shadow-[#2563EB]/40">
                    <span className="text-4xl sm:text-5xl drop-shadow-[0_4px_12px_rgba(255,255,255,0.6)] animate-bounce-slow">
                      {currentScene.icon}
                    </span>
                  </div>
                </div>

                {/* Scene Headline */}
                <h3 className="font-display font-bold text-lg sm:text-2xl lg:text-3xl text-white max-w-md tracking-tight leading-snug drop-shadow-md">
                  {currentScene.title}
                </h3>

                <p className="text-[11px] sm:text-xs text-[#CBD5E1] max-w-sm mt-1 mb-3">
                  {currentScene.subtitle}
                </p>

                {/* Complete Sentence Captions Box with Active Word Highlighting */}
                <div className="p-3 sm:p-4 rounded-2xl bg-[#06172B]/90 border border-white/20 backdrop-blur-md max-w-md w-full shadow-lg">
                  <div className="flex items-center justify-between gap-1.5 text-[10px] text-[#93C5FD] font-bold uppercase tracking-wider mb-1.5">
                    <span className="flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[#38BDF8]" />
                      <span>Full Voice Narration</span>
                    </span>
                    {isSpeechSpeaking && (
                      <span className="text-[10px] text-[#60A5FA] font-normal animate-pulse flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#60A5FA]" />
                        Speaking full sentence...
                      </span>
                    )}
                  </div>
                  
                  {/* Spoken Word Highlight Rendering */}
                  <p className="text-xs sm:text-sm text-[#F1F5F9] font-serif leading-relaxed text-left">
                    “{narrationWords.map((word, wIdx) => {
                      const isHighlighted = wIdx <= spokenWordIndex;
                      const isCurrent = wIdx === spokenWordIndex;
                      return (
                        <span
                          key={wIdx}
                          className={`transition-colors duration-150 ${
                            isCurrent
                              ? 'text-[#38BDF8] font-bold underline decoration-[#38BDF8]'
                              : isHighlighted
                              ? 'text-white font-semibold'
                              : 'text-[#94A3B8]'
                          }`}
                        >
                          {word}{' '}
                        </span>
                      );
                    })}”
                  </p>
                </div>
              </div>

              {/* Bottom Scene Timeline & Control Bar */}
              <div className="relative z-10 space-y-3 pt-2">
                
                {/* 5-Scene Progress Bar Segments */}
                <div className="grid grid-cols-5 gap-1.5">
                  {scenes.map((sc, idx) => (
                    <div
                      key={sc.id}
                      onClick={() => goToScene(idx)}
                      className="h-1.5 rounded-full bg-white/20 overflow-hidden cursor-pointer relative"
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

                {/* Playback Controls & Action */}
                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    {/* Play/Pause */}
                    <button
                      id="video-play-pause-btn"
                      onClick={togglePlay}
                      className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/20 flex items-center justify-center transition-all cursor-pointer"
                      title={isPlaying ? 'Pause Video' : 'Play Video'}
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-[#93C5FD] ml-0.5" />}
                    </button>

                    {/* Prev / Next buttons */}
                    <button
                      onClick={prevScene}
                      className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] text-[#CBD5E1] cursor-pointer"
                    >
                      Prev
                    </button>
                    <button
                      onClick={nextScene}
                      className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] text-[#CBD5E1] cursor-pointer"
                    >
                      Next
                    </button>
                  </div>

                  {/* Scene Counter */}
                  <div className="text-[10px] sm:text-[11px] font-mono text-[#CBD5E1]">
                    Scene {currentSceneIndex + 1} of {scenes.length}
                  </div>

                  {/* Action CTA within video */}
                  <button
                    onClick={onOpenVipModal}
                    className="px-2.5 sm:px-3 py-1.5 rounded-xl font-bold text-[10px] sm:text-xs text-[#0A2540] bg-white hover:bg-[#F5EFEB] flex items-center gap-1 shadow-md cursor-pointer"
                  >
                    <Gift className="w-3 h-3 text-[#2563EB]" />
                    <span>{vipPass ? vipPass.code : 'Claim VIP'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Post-Video Feature Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-12">
          <div className="p-5 rounded-2xl bg-white border border-[#0A2540]/15 space-y-2 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-[#2563EB]">
              <CheckCircle className="w-4 h-4 text-[#2563EB]" />
              <span>FULL SENTENCE NARRATION</span>
            </div>
            <h4 className="font-display font-bold text-base text-[#0A2540]">
              Complete Vocal Explanations
            </h4>
            <p className="text-xs text-[#475569] leading-relaxed">
              Every sentence finishes its natural phrasing before advancing, synchronized with word-by-word highlighted captions.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#0A2540]/15 space-y-2 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-[#2563EB]">
              <CheckCircle className="w-4 h-4 text-[#2563EB]" />
              <span>DIVINE LIGHT ATMOSPHERE</span>
            </div>
            <h4 className="font-display font-bold text-base text-[#0A2540]">
              Eye-Safe Twilight Sanctuary
            </h4>
            <p className="text-xs text-[#475569] leading-relaxed">
              Adaptive celestial illumination preserves your visual focus and tranquility during Tahajjud and night reflections.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-[#0A2540]/15 space-y-2 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold text-[#2563EB]">
              <CheckCircle className="w-4 h-4 text-[#2563EB]" />
              <span>PERSISTENT FLOATING WIDGET</span>
            </div>
            <h4 className="font-display font-bold text-base text-[#0A2540]">
              Continuous Multi-Page Cinema
            </h4>
            <p className="text-xs text-[#475569] leading-relaxed">
              Switch pages freely without interruption—the floating mini cinema stays active across prayer times, qibla, quran, souq, and community hubs.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
