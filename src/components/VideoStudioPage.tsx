import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  Film,
  Music,
  Upload,
  Download,
  CheckCircle2,
  Loader2,
  X,
  Volume2,
  Sparkles,
  FileAudio,
} from 'lucide-react';
import { useCinema, type NarratorStyle } from '../context/CinemaContext';
import { useThemeSong } from '../context/ThemeSongContext';
import { GENERAL_MOSQUE_BG, MUSLIM_HABIBI_APP_ICON } from '../navigation';
import { sereneAudio } from '../utils/audioPlayer';
import {
  exportAnimatedStoryVideo,
  type VideoExportProgress,
  type VideoExportResult,
  type VideoQualityPreset,
} from '../utils/storyVideoExporter';

interface VideoStudioPageProps {
  onExit: () => void;
}

const VOICE_OPTIONS: Array<{ id: NarratorStyle; title: string; subtitle: string }> = [
  { id: 'storyteller', title: 'Storyteller · Charon', subtitle: 'Built-in studio voice · instant load' },
  { id: 'warm-guide', title: 'Warm Guide · Kore', subtitle: 'Soft guide (uses built-in if offline)' },
  { id: 'scholar', title: 'Calm · Fenrir', subtitle: 'Reflective pace (uses built-in if offline)' },
];

function formatEta(seconds?: number | null): string | null {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds <= 0) return null;
  if (seconds < 60) return `About ${Math.round(seconds)}s left`;
  const mins = Math.floor(seconds / 60);
  const rem = Math.round(seconds % 60);
  return `About ${mins}m ${rem}s left`;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export const VideoStudioPage: React.FC<VideoStudioPageProps> = ({ onExit }) => {
  const {
    scenes,
    narratorStyle,
    setNarratorStyle,
    isPlaying,
    pause,
  } = useCinema();
  const {
    isPlaying: isSongPlaying,
    pauseSong,
  } = useThemeSong();

  const [quality, setQuality] = useState<VideoQualityPreset>('fast');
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
    window.scrollTo({ top: 0, behavior: 'auto' });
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

  const triggerDownload = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleBack = () => {
    sereneAudio.playClickSound();
    if (isExporting) {
      abortControllerRef.current?.abort();
      setIsExporting(false);
    }
    onExit();
  };

  const handleCancelExport = () => {
    abortControllerRef.current?.abort();
    setIsExporting(false);
    setExportProgress(null);
    setExportError('Video creation was cancelled.');
  };

  const handleClearFile = () => {
    setCustomMusicFile(null);
    setExportError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleStartExport = async () => {
    if (isExporting) return;
    if (soundtrackMode === 'custom' && !customMusicFile) {
      setExportError(
        'Please select an audio file (MP3, WAV, or M4A), or choose the serene ambient soundtrack.'
      );
      return;
    }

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
        quality,
        includeAmbientPad: soundtrackMode === 'ambient',
        customMusicFile: soundtrackMode === 'custom' ? customMusicFile : null,
        musicVolume: 0.34,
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
    <div
      data-audio-control="true"
      className="min-h-screen bg-[#04140e] text-[#f5f8f6] relative overflow-x-hidden flex flex-col"
    >
      {/* Subtle Sacred Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <img
          src={GENERAL_MOSQUE_BG}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover opacity-[0.18] scale-[1.03]"
          decoding="async"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#04140e]/85 via-[#061c14]/92 to-[#030f0a]" />
        <div className="absolute -top-32 right-1/4 w-[480px] h-[480px] rounded-full bg-[#dfb15b]/10 blur-[130px]" />
        <div className="absolute bottom-0 left-1/4 w-[460px] h-[460px] rounded-full bg-[#34d399]/10 blur-[130px]" />
      </div>

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-[#dfb15b]/20 bg-[#051811]/90 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="min-h-[40px] px-3.5 rounded-full border border-[#285440] bg-[#0a251b]/80 hover:bg-[#133b2c] hover:border-[#dfb15b]/55 text-xs font-medium text-[#dce8e1] hover:text-[#ffffff] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#dfb15b]" />
            <span>Back to Sanctuary</span>
          </button>

          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={MUSLIM_HABIBI_APP_ICON}
              alt="Muslim Habibi"
              className="w-8 h-8 object-contain shrink-0"
              referrerPolicy="no-referrer"
            />
            <div className="hidden sm:block leading-tight">
              <div className="font-display font-bold text-sm text-[#f8f4ea]">Story Video Studio</div>
              <div className="text-[11px] text-[#9cb5a8]">
                {quality === 'hd' ? 'Full HD 1080p Export' : 'Fast HD 720p Export'}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Studio Content */}
      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Controls & Soundtrack Studio */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.16em] text-[#dfb15b] uppercase">
                <Film className="w-3.5 h-3.5" />
                <span>{quality === 'hd' ? 'Full HD · 1920×1080' : 'Fast HD · 1280×720'}</span>
              </div>
              <h1
                className="font-display font-bold text-3xl sm:text-4xl text-[#f8f4ea] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Download Story Video
              </h1>
              <p className="text-sm sm:text-base text-[#b9d0c4] leading-relaxed max-w-2xl">
                Render all {scenes.length} animated chapters—from a dawn garden, Aliyah Memorize,
                and Quran Recitation to Holy Makkah, NoorTalk, Kids Corner, Marketplace, and global
                unity—with clear bouncy captions and smooth, freeze-free encoding.
              </p>
            </div>

            {/* Speed & Resolution Card */}
            <section className="rounded-3xl border border-[#dfb15b]/25 bg-[#071e16]/90 p-5 sm:p-6 space-y-4 shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#f8f4ea]">Video quality & speed</h2>
                <span className="text-xs font-medium text-[#85e3b3]">
                  {quality === 'fast' ? 'Recommended · Fastest' : 'Maximum sharpness'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => {
                    sereneAudio.playClickSound();
                    setQuality('fast');
                  }}
                  className={`text-left p-3.5 rounded-2xl border transition-colors cursor-pointer disabled:opacity-60 space-y-1 ${
                    quality === 'fast'
                      ? 'border-[#dfb15b]/70 bg-[#103325] text-[#fce09b]'
                      : 'border-[#1d4233] bg-[#092118] text-[#dce8e1] hover:border-[#2f664f]'
                  }`}
                >
                  <div className="text-xs font-semibold">Fast HD · 720p (Recommended)</div>
                  <div className="text-[11px] text-[#9cb5a8] leading-snug">
                    1280×720 at 24fps · creates about 4× faster with zero freezing.
                  </div>
                </button>
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => {
                    sereneAudio.playClickSound();
                    setQuality('hd');
                  }}
                  className={`text-left p-3.5 rounded-2xl border transition-colors cursor-pointer disabled:opacity-60 space-y-1 ${
                    quality === 'hd'
                      ? 'border-[#dfb15b]/70 bg-[#103325] text-[#fce09b]'
                      : 'border-[#1d4233] bg-[#092118] text-[#dce8e1] hover:border-[#2f664f]'
                  }`}
                >
                  <div className="text-xs font-semibold">Full HD · 1080p</div>
                  <div className="text-[11px] text-[#9cb5a8] leading-snug">
                    1920×1080 at 30fps · larger file and longer creation time.
                  </div>
                </button>
              </div>
            </section>

            {/* Narrator Voice Card */}
            <section className="rounded-3xl border border-[#dfb15b]/25 bg-[#071e16]/90 p-5 sm:p-6 space-y-4 shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#f8f4ea]">
                  <Volume2 className="w-4 h-4 text-[#dfb15b]" />
                  <span>Narrator voice</span>
                </div>
                <span className="text-xs font-medium text-[#fce09b]">
                  {VOICE_OPTIONS.find((v) => v.id === narratorStyle)?.title}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {VOICE_OPTIONS.map((opt) => {
                  const selected = narratorStyle === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={isExporting}
                      onClick={() => {
                        sereneAudio.playClickSound();
                        setNarratorStyle(opt.id);
                      }}
                      className={`text-left p-3.5 rounded-2xl border transition-colors cursor-pointer disabled:opacity-60 space-y-1 ${
                        selected
                          ? 'border-[#dfb15b]/70 bg-[#103325] text-[#fce09b]'
                          : 'border-[#1d4233] bg-[#092118] text-[#dce8e1] hover:border-[#2f664f]'
                      }`}
                    >
                      <div className="text-xs font-semibold leading-snug">{opt.title}</div>
                      <div className="text-[11px] text-[#9cb5a8] leading-snug">{opt.subtitle}</div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Background Soundtrack Card */}
            <section className="rounded-3xl border border-[#dfb15b]/25 bg-[#071e16]/90 p-5 sm:p-6 space-y-4 shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
              <div className="space-y-1">
                <h2 className="text-sm font-semibold text-[#f8f4ea]">Background soundtrack</h2>
                <p className="text-xs text-[#9cb5a8]">
                  Choose the built-in serene bed or upload your own song file to blend beneath the
                  narrator.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  disabled={isExporting}
                  onClick={() => {
                    setSoundtrackMode('ambient');
                    setExportError(null);
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition-colors flex items-start gap-3.5 cursor-pointer disabled:opacity-60 ${
                    soundtrackMode === 'ambient'
                      ? 'border-[#dfb15b]/70 bg-[#0f2f23]'
                      : 'border-[#1d4233] bg-[#092118] hover:border-[#2e634c]'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-[#163d2d] border border-[#dfb15b]/30 flex items-center justify-center shrink-0">
                    <Music className="w-4 h-4 text-[#dfb15b]" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-sm font-semibold text-[#f8f4ea]">
                      Serene ambient soundtrack (recommended)
                    </div>
                    <div className="text-xs text-[#9cb5a8] leading-relaxed">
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
                  className={`w-full text-left p-4 rounded-2xl border transition-colors flex items-start gap-3.5 cursor-pointer disabled:opacity-60 ${
                    soundtrackMode === 'custom'
                      ? 'border-[#dfb15b]/70 bg-[#0f2f23]'
                      : 'border-[#1d4233] bg-[#092118] hover:border-[#2e634c]'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-[#143b2c] border border-[#34d399]/35 flex items-center justify-center shrink-0">
                    <Upload className="w-4 h-4 text-[#85e3b3]" />
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-sm font-semibold text-[#f8f4ea]">
                      Use my own theme song file (MP3, WAV, M4A)
                    </div>
                    <div className="text-xs text-[#9cb5a8] leading-relaxed">
                      Mixed richly at 34% and lowered to 16% while the narrator speaks.
                    </div>
                  </div>
                </button>
              </div>

              {soundtrackMode === 'custom' && (
                <div className="rounded-2xl border border-[#24523f] bg-[#051811] p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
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
                      className="block w-full text-xs text-[#b9d0c4] file:mr-3 file:py-2.5 file:px-4 file:rounded-full file:border file:border-[#dfb15b]/50 file:text-xs file:font-semibold file:bg-[#113326] file:text-[#fce09b] hover:file:bg-[#184735] cursor-pointer"
                    />
                  </div>

                  {customMusicFile && (
                    <div className="rounded-xl border border-[#34d399]/35 bg-[#0b2a1e] px-3.5 py-2.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileAudio className="w-4 h-4 text-[#85e3b3] shrink-0" />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#85e3b3] truncate">
                            {customMusicFile.name}
                          </div>
                          <div className="text-[11px] text-[#9cb5a8]">
                            {formatBytes(customMusicFile.size)}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearFile}
                        disabled={isExporting}
                        aria-label="Remove selected audio file"
                        className="min-w-[32px] min-h-[32px] rounded-full hover:bg-[#143d2d] text-[#9cb5a8] hover:text-white flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-[#9cb5a8] leading-relaxed">
                    Because the live theme song streams from YouTube, browsers cannot capture
                    YouTube audio directly—upload a local copy to blend it into your video.
                  </p>
                </div>
              )}
            </section>

            {/* Export Progress */}
            {isExporting && exportProgress && (
              <section className="rounded-3xl border border-[#dfb15b]/35 bg-[#082219] p-5 space-y-3">
                <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <span className="text-[#dce8e1] inline-flex items-center gap-2 min-w-0">
                    <Loader2 className="w-4 h-4 animate-spin text-[#dfb15b] shrink-0" />
                    <span className="truncate">{exportProgress.label}</span>
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-[#fce09b] shrink-0">
                    {exportProgress.percent}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#17382b] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#dfb15b] to-[#fce09b] transition-all duration-150"
                    style={{ width: `${Math.max(2, exportProgress.percent)}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9cb5a8]">
                  <span>
                    Running smoothly in the background—this page stays responsive and you can cancel
                    anytime.
                  </span>
                  {formatEta(exportProgress.etaSeconds) && (
                    <span className="font-medium text-[#85e3b3] shrink-0">
                      {formatEta(exportProgress.etaSeconds)}
                    </span>
                  )}
                </div>
              </section>
            )}

            {/* Export Complete */}
            {!isExporting && exportResult && downloadUrl && (
              <section className="rounded-3xl border border-[#85e3b3]/40 bg-[#0b2e21] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <CheckCircle2 className="w-5 h-5 text-[#85e3b3] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#f8f4ea] truncate">
                      {exportResult.filename} is ready
                    </div>
                    <div className="text-xs text-[#a5cbb8]">
                      Your download has started automatically.
                    </div>
                  </div>
                </div>
                <a
                  href={downloadUrl}
                  download={exportResult.filename}
                  className="px-5 min-h-[42px] rounded-full bg-[#dfb15b] hover:bg-[#fce09b] text-[#08120e] text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Save Again</span>
                </a>
              </section>
            )}

            {/* Error State */}
            {exportError && (
              <div className="rounded-2xl border border-[#dfb15b]/40 bg-[#2a2311]/80 px-4 py-3 text-xs sm:text-sm text-[#fce09b]">
                {exportError}
              </div>
            )}

            {/* Action Bar */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {isExporting ? (
                <button
                  type="button"
                  onClick={handleCancelExport}
                  className="px-6 min-h-[48px] rounded-full border border-[#325d4a] bg-[#0a231a] text-sm font-medium text-[#dce8e1] hover:bg-[#143528] transition-colors cursor-pointer"
                >
                  Cancel Export
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleStartExport}
                    className="px-7 min-h-[48px] rounded-full bg-gradient-to-r from-[#fce09b] via-[#dfb15b] to-[#d4a44a] hover:brightness-110 text-[#051811] text-sm font-bold inline-flex items-center justify-center gap-2 shadow-[0_12px_32px_rgba(223,177,91,0.28)] transition-all cursor-pointer whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>{exportResult ? 'Create Video Again' : 'Create & Download Video'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleBack}
                    className="px-6 min-h-[48px] rounded-full border border-[#244c3b] hover:border-[#dfb15b]/45 text-sm font-medium text-[#b9d0c4] hover:text-[#ffffff] hover:bg-[#0d2a1f] transition-colors cursor-pointer"
                  >
                    Return Home
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Right Column: Included Chapters & Specs */}
          <aside className="lg:col-span-5 rounded-3xl border border-[#dfb15b]/22 bg-[#061b13]/90 p-5 sm:p-6 space-y-5 shadow-[0_20px_60px_rgba(0,0,0,0.35)]">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#85e3b3]">
                <Sparkles className="w-3.5 h-3.5 text-[#dfb15b]" />
                <span>{scenes.length} Animated Chapters Included</span>
              </div>
              <h2 className="font-display font-bold text-lg text-[#f8f4ea]">
                Video Chapter Breakdown
              </h2>
            </div>

            <div className="divide-y divide-[#1a3a2d] border-y border-[#1a3a2d]">
              {scenes.map((scene, idx) => (
                <div key={scene.id} className="py-3 flex items-start gap-3">
                  <span className="font-mono tabular-nums text-xs text-[#fce09b] pt-0.5 shrink-0">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-sm font-medium text-[#f5f8f6] leading-snug">
                      {scene.title}
                    </div>
                    <div className="text-[11px] text-[#8fa89b] line-clamp-1">
                      {scene.subtitle}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl bg-[#092319] border border-[#1d4434] p-3">
                <div className="text-[#8fa89b]">Resolution</div>
                <div className="font-semibold text-[#f8f4ea] mt-0.5">
                  {quality === 'hd' ? '1920 × 1080 HD' : '1280 × 720 HD'}
                </div>
              </div>
              <div className="rounded-xl bg-[#092319] border border-[#1d4434] p-3">
                <div className="text-[#8fa89b]">Format</div>
                <div className="font-semibold text-[#f8f4ea] mt-0.5">
                  {exportResult
                    ? exportResult.mimeType.includes('mp4')
                      ? 'MP4 · H.264 + AAC'
                      : 'WebM · VP8 + Opus'
                    : 'Auto MP4 / WebM'}
                </div>
              </div>
              <div className="rounded-xl bg-[#092319] border border-[#1d4434] p-3">
                <div className="text-[#8fa89b]">Audio Mix</div>
                <div className="font-semibold text-[#f8f4ea] mt-0.5">Auto-ducked Music</div>
              </div>
              <div className="rounded-xl bg-[#092319] border border-[#1d4434] p-3">
                <div className="text-[#8fa89b]">Captions</div>
                <div className="font-semibold text-[#f8f4ea] mt-0.5">Synced Live Text</div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};
