import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Film,
} from 'lucide-react';
import { useCinema, NarratorStyle } from '../context/CinemaContext';
import { useThemeSong } from '../context/ThemeSongContext';
import { ISLAMIC_LANDMARKS } from '../navigation';
import { sereneAudio } from '../utils/audioPlayer';

const VOICE_STYLES: Array<{ id: NarratorStyle; label: string }> = [
  { id: 'storyteller', label: 'Storyteller' },
  { id: 'warm-guide', label: 'Warm Guide' },
  { id: 'scholar', label: 'Calm' },
];

interface CinematicTalkSectionProps {
  onOpenVideoStudio?: () => void;
}

export const CinematicTalkSection: React.FC<CinematicTalkSectionProps> = ({
  onOpenVideoStudio,
}) => {
  const {
    scenes,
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
    isTextFallbackActive,
    togglePlay,
    nextScene,
    prevScene,
    goToScene,
    toggleVoice,
    setSpeechSpeed,
    setNarratorStyle,
  } = useCinema();

  const {
    isPlaying: isSongPlaying,
    needsUserGesture,
    playSong,
    startThemeAndStory,
  } = useThemeSong();

  const landmark = ISLAMIC_LANDMARKS[currentSceneIndex % ISLAMIC_LANDMARKS.length];
  const words = currentScene.narration.split(/\s+/).filter(Boolean);
  const speeds = [0.9, 1.0, 1.15, 1.3];

  const handlePlayStoryOrPause = () => {
    if (!isPlaying || isTextFallbackActive) {
      startThemeAndStory({ fromUserGesture: true });
    } else {
      togglePlay();
    }
  };

  const handleOpenExport = () => {
    sereneAudio.playClickSound();
    if (onOpenVideoStudio) {
      onOpenVideoStudio();
    } else if (typeof window !== 'undefined') {
      window.location.hash = '#video-studio';
    }
  };

  return (
    <section
      id="cinematic-talk"
      className="py-16 sm:py-24 relative"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Clean Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4 max-w-4xl"
        >
          <div className="space-y-2.5">
            <span className="text-xs font-medium tracking-[0.18em] text-[#dfb15b]">
              Spoken Sanctuary Tour
            </span>
            <h2
              className="font-display font-bold text-3xl sm:text-4xl text-[#f8f4ea] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Hear the Story
            </h2>
            <p className="text-sm sm:text-base text-[#d8d4c8] leading-relaxed">
              The theme song lowers automatically so every chapter reads clearly.
            </p>
          </div>

          <button
            type="button"
            data-audio-control="true"
            onClick={handleOpenExport}
            className="self-start md:self-auto px-4 min-h-[42px] rounded-full border border-[#dfb15b]/40 bg-[#0b261c]/80 hover:bg-[#133b2c] hover:border-[#dfb15b]/70 text-[#fce09b] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Film className="w-3.5 h-3.5" />
            <span>Download Video</span>
          </button>
        </motion.div>

        {/* Split Stage: Widescreen Narration + Integrated Theme Song Card & Chapters */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Active Narration Stage */}
          <div className="lg:col-span-8 rounded-3xl overflow-hidden border border-[#dfb15b]/22 bg-[#071e16] shadow-[0_28px_80px_rgba(0,0,0,0.48)] relative min-h-[440px] sm:min-h-[480px] flex flex-col justify-between">
            <div className="gold-hairline absolute top-0 inset-x-10 z-20" aria-hidden="true" />
            {/* Subtle Landmark Backdrop */}
            <div className="absolute inset-0">
              <AnimatePresence mode="wait">
                <motion.img
                  key={landmark.id}
                  src={landmark.image}
                  alt={landmark.name}
                  initial={{ opacity: 0.35, scale: 1.02 }}
                  animate={{ opacity: 0.42, scale: 1 }}
                  exit={{ opacity: 0.25 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-[#06130e]/95 via-[#071812]/80 to-[#081a13]/60" />
            </div>

            <div className="relative z-10 p-6 sm:p-9 flex-1 flex flex-col justify-between gap-6">
              {/* Quiet Top Row */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#9cb5a8]">
                  <span className="font-mono tabular-nums text-[#fce09b]">
                    0{currentSceneIndex + 1} / 0{scenes.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#dce8e1]">{landmark.name}</span>
                </div>

                {/* Subtle Voice Style Selector */}
                <div className="flex items-center gap-3 text-xs">
                  {VOICE_STYLES.map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => {
                        sereneAudio.playClickSound();
                        setNarratorStyle(style.id);
                      }}
                      className={`pb-0.5 border-b transition-colors cursor-pointer whitespace-nowrap ${
                        narratorStyle === style.id
                          ? 'text-[#fce09b] border-[#dfb15b] font-medium'
                          : 'text-[#9cb5a8] border-transparent hover:text-[#f5f8f6]'
                      }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Narration Script */}
              <div className="space-y-4 my-auto py-2">
                <div className="space-y-1">
                  <div className="font-arabic text-xl sm:text-2xl text-[#fce09b]">
                    {currentScene.arabicTitle}
                  </div>
                  <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#ffffff] leading-tight">
                    {currentScene.title}
                  </h3>
                </div>

                <p className="text-base sm:text-lg leading-[1.7] max-w-2xl">
                  {words.map((word, idx) => {
                    const isCurrent = idx === spokenWordIndex;
                    const isSpoken = idx < spokenWordIndex;
                    return (
                      <span
                        key={`${currentScene.id}-${idx}`}
                        className={`transition-colors duration-150 ${
                          isCurrent
                            ? 'text-[#fce09b] font-semibold'
                            : isSpoken
                            ? 'text-[#ffffff]'
                            : 'text-[#cbe0d5]/85'
                        }`}
                      >
                        {word}{' '}
                      </span>
                    );
                  })}
                </p>

                {audioError && (
                  <p className="text-xs text-[#fce09b]/90">
                    {audioError}
                  </p>
                )}

                {!audioError && needsUserGesture && !isSongPlaying && (
                  <p className="text-xs text-[#fce09b]/90">
                    Tap Play below to start both the theme song and studio narration together.
                  </p>
                )}
              </div>

              {/* Progress & Minimal Playback Controls */}
              <div className="space-y-4">
                <div className="w-full h-1 rounded-full bg-[#1a382c] overflow-hidden">
                  <div
                    className="h-full bg-[#dfb15b] transition-all duration-100"
                    style={{ width: `${Math.max(2, progressPercent)}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div data-audio-control="true" className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={prevScene}
                      className="min-w-[40px] min-h-[40px] rounded-full hover:bg-[#173629] flex items-center justify-center text-[#dce8e1] transition-colors cursor-pointer"
                      aria-label="Previous Chapter"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handlePlayStoryOrPause}
                      className="px-5 min-h-[42px] rounded-full bg-[#dfb15b] hover:bg-[#fce09b] text-[#08120e] font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {isPlaying && !isTextFallbackActive ? (
                        <>
                          <Pause className="w-3.5 h-3.5" />
                          <span>Pause Story</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 ml-0.5" />
                          <span>{isSongPlaying ? 'Play Story' : 'Play Theme & Story'}</span>
                        </>
                      )}
                    </button>

                    {isPlaying && !isSongPlaying && (
                      <button
                        type="button"
                        onClick={() => playSong({ fromUserGesture: true })}
                        className="px-4 min-h-[40px] rounded-full border border-[#dfb15b]/45 bg-[#0e2a20]/80 hover:bg-[#174031] text-[#fce09b] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Start Theme
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={nextScene}
                      className="min-w-[40px] min-h-[40px] rounded-full hover:bg-[#173629] flex items-center justify-center text-[#dce8e1] transition-colors cursor-pointer"
                      aria-label="Next Chapter"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        sereneAudio.playClickSound();
                        const nextIdx = (speeds.indexOf(speechSpeed) + 1) % speeds.length;
                        setSpeechSpeed(speeds[nextIdx]);
                      }}
                      className="min-h-[36px] px-2.5 rounded-lg text-xs font-mono tabular-nums text-[#cbdcd3] hover:text-[#fce09b] hover:bg-[#143024] transition-colors cursor-pointer"
                      title="Change narration speed"
                    >
                      {speechSpeed}x
                    </button>

                    <button
                      type="button"
                      onClick={toggleVoice}
                      title={`Active voice: ${activeVoiceName}`}
                      className="min-h-[36px] px-3 rounded-lg text-xs font-medium text-[#cbe0d5] hover:text-[#ffffff] hover:bg-[#143024] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {isVoiceEnabled ? (
                        <Volume2 className="w-3.5 h-3.5 text-[#85e3b3]" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5 text-[#e07a5f]" />
                      )}
                      <span>
                        {!isVoiceEnabled
                          ? 'Muted'
                          : isAudioLoading
                          ? 'Loading…'
                          : isSpeechSpeaking
                          ? 'Speaking'
                          : isTextFallbackActive
                          ? 'Reading'
                          : 'Voice on'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Clean Hairline-Separated Chapter Index */}
          <div className="lg:col-span-4 divide-y divide-[#1c3b2e] border-y border-[#1c3b2e]">
            {scenes.map((scene, idx) => {
              const isSelected = idx === currentSceneIndex;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => goToScene(idx)}
                  className={`w-full text-left py-4 px-2 flex items-start gap-3.5 transition-colors cursor-pointer group ${
                    isSelected ? 'text-[#ffffff]' : 'text-[#9cb5a8] hover:text-[#e1ece5]'
                  }`}
                >
                  <span
                    className={`font-mono tabular-nums text-xs pt-1 shrink-0 ${
                      isSelected ? 'text-[#fce09b] font-semibold' : 'text-[#6c8a7c]'
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <div
                      className={`font-display text-sm sm:text-[15px] leading-snug ${
                        isSelected
                          ? 'font-semibold text-[#fce09b]'
                          : 'font-medium text-[#dbe7e0] group-hover:text-[#ffffff]'
                      }`}
                    >
                      {scene.title}
                    </div>
                    <div className="text-xs text-[#8fa89b] line-clamp-1">{scene.subtitle}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
