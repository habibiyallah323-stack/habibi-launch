import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Film,
  Download,
  X,
  Music,
  Upload,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useCinema, NarratorStyle } from '../context/CinemaContext';
import { useThemeSong } from '../context/ThemeSongContext';
import { ISLAMIC_LANDMARKS } from '../navigation';
import { sereneAudio } from '../utils/audioPlayer';
import {
  exportAnimatedStoryVideo,
  type VideoExportProgress,
  type VideoExportResult,
} from '../utils/storyVideoExporter';

const VOICE_STYLES: Array<{ id: NarratorStyle; label: string }> = [
  { id: 'storyteller', label: 'Storyteller' },
  { id: 'warm-guide', label: 'Warm Guide' },
  { id: 'scholar', label: 'Calm' },
];

const VOICE_LABELS: Record<NarratorStyle, string> = {
  storyteller: 'Storyteller · Charon',
  'warm-guide': 'Warm Guide · Kore',
  scholar: 'Calm · Fenrir',
};

export const CinematicTalkSection: React.FC = () => {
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
    pause,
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
    pauseSong,
    startThemeAndStory,
  } = useThemeSong();

  // Animated story video export modal state
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [soundtrackMode, setSoundtrackMode] = useState<'ambient' | 'custom'>('ambient');
  const [customMusicFile, setCustomMusicFile] = useState<File | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<VideoExportProgress | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportResult, setExportResult] = useState<VideoExportResult | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
      }
    };
  }, [downloadUrl]);

  useEffect(() => {
    if (!isExportOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isExporting) {
        setIsExportOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isExportOpen, isExporting]);

  const landmark = ISLAMIC_LANDMARKS[currentSceneIndex % ISLAMIC_LANDMARKS.length];
  const words = currentScene.narration.split(/\s+/).filter(Boolean);
  const speeds = [0.85, 0.92, 1.0, 1.15];

  const handlePlayStoryOrPause = () => {
    if (!isPlaying || isTextFallbackActive) {
      startThemeAndStory({ fromUserGesture: true });
    } else {
      togglePlay();
    }
  };

  const triggerDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleOpenExport = () => {
    sereneAudio.playClickSound();
    setExportError(null);
    setIsExportOpen(true);
  };

  const handleCloseExport = () => {
    if (isExporting) {
      abortControllerRef.current?.abort();
      setIsExporting(false);
    }
    setIsExportOpen(false);
  };

  const handleCancelExport = () => {
    abortControllerRef.current?.abort();
    setIsExporting(false);
    setExportProgress(null);
    setExportError('Video creation was cancelled.');
  };

  const handleStartExport = async () => {
    if (isExporting) return;
    if (soundtrackMode === 'custom' && !customMusicFile) {
      setExportError('Please select an audio file (MP3, WAV, or M4A), or choose the serene ambient soundtrack.');
      return;
    }

    // Quietly pause live playback while recording
    if (isPlaying) pause();
    if (isSongPlaying) pauseSong();

    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
      setDownloadUrl(null);
    }
    setExportResult(null);
    setExportError(null);
    setIsExporting(true);
    setExportProgress({
      phase: 'preparing',
      percent: 2,
      currentScene: 0,
      totalScenes: scenes.length,
      label: 'Starting video studio…',
    });

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const result = await exportAnimatedStoryVideo({
        style: narratorStyle,
        includeAmbientPad: soundtrackMode === 'ambient',
        customMusicFile: soundtrackMode === 'custom' ? customMusicFile : null,
        musicVolume: 0.16,
        signal: controller.signal,
        onProgress: (p) => setExportProgress(p),
      });

      const url = URL.createObjectURL(result.blob);
      setExportResult(result);
      setDownloadUrl(url);
      triggerDownload(url, result.filename);
    } catch (err) {
      if (!controller.signal.aborted) {
        const message =
          err instanceof Error ? err.message : 'Could not create the animated story video.';
        setExportError(message);
      }
    } finally {
      setIsExporting(false);
      abortControllerRef.current = null;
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

      {/* Animated Story Video Export Modal */}
      <AnimatePresence>
        {isExportOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            data-audio-control="true"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030d09]/80 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="story-video-export-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-lg rounded-3xl border border-[#dfb15b]/35 bg-[#071e16] shadow-[0_32px_90px_rgba(0,0,0,0.65)] p-6 sm:p-7 space-y-5 text-[#f5f8f6]"
            >
              <div className="gold-hairline absolute top-0 inset-x-10" aria-hidden="true" />

              {/* Header */}
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[11px] font-medium tracking-[0.18em] text-[#dfb15b] uppercase">
                    Animated Full HD · 1920×1080
                  </span>
                  <h3
                    id="story-video-export-title"
                    className="font-display font-bold text-xl sm:text-2xl text-[#f8f4ea]"
                  >
                    Download Story Video
                  </h3>
                  <p className="text-xs sm:text-sm text-[#b9d0c4] leading-relaxed">
                    Follow a friendly guide through custom 1080p scenes—from a dawn garden and
                    Holy Makkah to parents with kids, a lantern marketplace, and global unity—with
                    clear bouncy captions.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCloseExport}
                  className="min-w-[36px] min-h-[36px] rounded-full hover:bg-[#143528] text-[#9cb5a8] hover:text-[#ffffff] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  aria-label="Close download modal"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Active Narrator Info */}
              <div className="flex items-center justify-between gap-3 py-2.5 px-3.5 rounded-xl bg-[#0b271d] border border-[#1f4535] text-xs">
                <span className="text-[#9cb5a8]">Narrator voice</span>
                <span className="font-medium text-[#fce09b]">{VOICE_LABELS[narratorStyle]}</span>
              </div>

              {/* Soundtrack Choice */}
              <div className="space-y-2.5">
                <div className="text-xs font-medium text-[#dce8e1]">Background soundtrack</div>
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => {
                      setSoundtrackMode('ambient');
                      setExportError(null);
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer disabled:opacity-60 ${
                      soundtrackMode === 'ambient'
                        ? 'border-[#dfb15b]/65 bg-[#0f2f23]'
                        : 'border-[#1d4233] bg-[#092118] hover:border-[#2e634c]'
                    }`}
                  >
                    <Music className="w-4 h-4 text-[#dfb15b] shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-[#f8f4ea]">
                        Serene ambient soundtrack (recommended)
                      </div>
                      <div className="text-[11px] text-[#9cb5a8]">
                        Gentle harmonic bed blended quietly under every narration chapter.
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => {
                      setSoundtrackMode('custom');
                      setExportError(null);
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer disabled:opacity-60 ${
                      soundtrackMode === 'custom'
                        ? 'border-[#dfb15b]/65 bg-[#0f2f23]'
                        : 'border-[#1d4233] bg-[#092118] hover:border-[#2e634c]'
                    }`}
                  >
                    <Upload className="w-4 h-4 text-[#85e3b3] shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-[#f8f4ea]">
                        Use my own theme song file (MP3, WAV, M4A)
                      </div>
                      <div className="text-[11px] text-[#9cb5a8]">
                        Mixed softly at 16% and lowered to 8% while the narrator speaks.
                      </div>
                    </div>
                  </button>
                </div>

                {soundtrackMode === 'custom' && (
                  <div className="pt-1 space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="audio/*"
                      disabled={isExporting}
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setCustomMusicFile(file);
                        setExportError(null);
                      }}
                      className="block w-full text-xs text-[#b9d0c4] file:mr-3 file:py-2 file:px-3.5 file:rounded-full file:border file:border-[#dfb15b]/40 file:text-xs file:font-medium file:bg-[#113326] file:text-[#fce09b] hover:file:bg-[#184735] cursor-pointer"
                    />
                    {customMusicFile && (
                      <p className="text-[11px] text-[#85e3b3] truncate">
                        Selected: {customMusicFile.name}
                      </p>
                    )}
                    <p className="text-[11px] text-[#8fa89b] leading-relaxed">
                      Because the live theme song streams from YouTube, browsers cannot capture
                      YouTube audio directly—upload a local copy to blend it into your video.
                    </p>
                  </div>
                )}
              </div>

              {/* Progress State */}
              {isExporting && exportProgress && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#dce8e1] inline-flex items-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#dfb15b]" />
                      {exportProgress.label}
                    </span>
                    <span className="font-mono tabular-nums text-[#fce09b]">
                      {exportProgress.percent}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#17382b] overflow-hidden">
                    <div
                      className="h-full bg-[#dfb15b] transition-all duration-200"
                      style={{ width: `${Math.max(2, exportProgress.percent)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#8fa89b]">
                    Encoding frame-by-frame in crisp 1080p MP4 for smooth, freeze-free playback.
                  </p>
                </div>
              )}

              {/* Success State */}
              {!isExporting && exportResult && downloadUrl && (
                <div className="rounded-xl border border-[#85e3b3]/35 bg-[#0c2e21] p-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-[#85e3b3] shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#f8f4ea] truncate">
                        {exportResult.filename} is ready
                      </div>
                      <div className="text-[11px] text-[#9cb5a8]">
                        Your download has started automatically.
                      </div>
                    </div>
                  </div>
                  <a
                    href={downloadUrl}
                    download={exportResult.filename}
                    className="px-3.5 min-h-[34px] rounded-full bg-[#dfb15b] hover:bg-[#fce09b] text-[#08120e] text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save Again</span>
                  </a>
                </div>
              )}

              {/* Error Message */}
              {exportError && (
                <p className="text-xs text-[#fce09b] bg-[#2a2311]/70 border border-[#dfb15b]/30 rounded-xl px-3.5 py-2.5">
                  {exportError}
                </p>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-1">
                {isExporting ? (
                  <button
                    type="button"
                    onClick={handleCancelExport}
                    className="px-4 min-h-[40px] rounded-full border border-[#325d4a] text-xs font-medium text-[#dce8e1] hover:bg-[#143528] transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={handleCloseExport}
                      className="px-4 min-h-[40px] rounded-full border border-[#244c3b] text-xs font-medium text-[#b9d0c4] hover:text-[#ffffff] hover:bg-[#123225] transition-colors cursor-pointer"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={handleStartExport}
                      className="px-5 min-h-[40px] rounded-full bg-[#dfb15b] hover:bg-[#fce09b] text-[#08120e] text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{exportResult ? 'Create Again' : 'Create & Download Video'}</span>
                    </button>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
