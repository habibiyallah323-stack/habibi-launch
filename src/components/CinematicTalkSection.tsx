import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  ExternalLink,
  MapPin,
} from 'lucide-react';
import { useCinema, NarratorStyle } from '../context/CinemaContext';
import { ISLAMIC_LANDMARKS, LIVE_APP_URL } from '../navigation';
import { sereneAudio } from '../utils/audioPlayer';

const VOICE_STYLES: Array<{ id: NarratorStyle; label: string }> = [
  { id: 'storyteller', label: 'Storyteller' },
  { id: 'warm-guide', label: 'Warm Guide' },
  { id: 'scholar', label: 'Calm Scholar' },
];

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
    togglePlay,
    nextScene,
    prevScene,
    goToScene,
    toggleVoice,
    setSpeechSpeed,
    setNarratorStyle,
  } = useCinema();

  const landmark = ISLAMIC_LANDMARKS[currentSceneIndex % ISLAMIC_LANDMARKS.length];
  const words = currentScene.narration.split(/\s+/).filter(Boolean);
  const speeds = [0.85, 0.92, 1.0, 1.15];

  return (
    <section
      id="cinematic-talk"
      className="py-14 sm:py-20 border-y border-[#234b39]/70 bg-[#091812]/55 backdrop-blur-xs"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#dfb15b]">
              Cinematic Spoken Tour
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#f5f8f6] tracking-tight">
              Daily Islamic Faith, The Habibi Way
            </h2>
            <p className="text-sm sm:text-base text-[#dbe7e0] leading-relaxed">
              Hear how everyday Salah timings, Quran reading, Hajj &amp; Umrah preparation, and our global Unity Chat Area work together in one peaceful experience.
            </p>
          </div>

          <a
            href={LIVE_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0e231a]/90 hover:bg-[#173629] border border-[#2d5a47] text-xs font-semibold text-[#dfb15b] whitespace-nowrap shrink-0 self-start md:self-auto transition-colors"
          >
            <span>Open Live App</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Main Cinema Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Active Spoken Stage with Ornamental Corners & Brighter Backdrop */}
          <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-[#2d5a47] bg-[#0d1f18] shadow-lg flex flex-col justify-between relative min-h-[390px] sm:min-h-[430px]">
            {/* Ornamental Gold Filigree Corners */}
            <div className="pointer-events-none absolute top-3 left-3 w-5 h-5 border-t border-l border-[#dfb15b]/50 rounded-tl-lg z-20" />
            <div className="pointer-events-none absolute top-3 right-3 w-5 h-5 border-t border-r border-[#dfb15b]/50 rounded-tr-lg z-20" />

            {/* Landmark Visual Backdrop */}
            <div className="absolute inset-0">
              <AnimatePresence mode="wait">
                <motion.img
                  key={landmark.id}
                  src={landmark.image}
                  alt={landmark.name}
                  initial={{ opacity: 0.45, scale: 1.03 }}
                  animate={{ opacity: 0.65, scale: 1 }}
                  exit={{ opacity: 0.3 }}
                  transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </AnimatePresence>
              <div className={`absolute inset-0 bg-gradient-to-br ${currentScene.lightTone}`} />
              <div className="absolute inset-0 bg-gradient-to-t from-[#081510]/92 via-[#091812]/62 to-[#091812]/28" />
            </div>

            {/* Stage Content */}
            <div className="relative z-10 p-5 sm:p-8 flex-1 flex flex-col justify-between gap-5 sm:gap-6">
              {/* Top Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs font-mono text-[#85e3b3]">
                  <span>
                    Scene 0{currentSceneIndex + 1} / 0{scenes.length}
                  </span>
                  <span className="text-[#6a8779]">·</span>
                  <span className="text-[#fce09b] uppercase tracking-wider">
                    {currentScene.badge}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#091310]/80 border border-[#244c3b]">
                    {VOICE_STYLES.map((style) => (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() => {
                          sereneAudio.playClickSound();
                          setNarratorStyle(style.id);
                        }}
                        className={`min-h-[36px] sm:min-h-[32px] px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          narratorStyle === style.id
                            ? 'bg-[#1b4332] text-[#fce09b]'
                            : 'text-[#9cb5a8] hover:text-[#ffffff]'
                        }`}
                      >
                        {style.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={toggleVoice}
                    title={`Active voice: ${activeVoiceName}`}
                    className={`min-h-[44px] px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer backdrop-blur-md whitespace-nowrap shrink-0 ${
                      isVoiceEnabled
                        ? 'bg-[#1b4332]/85 border-[#34d399]/50 text-[#85e3b3]'
                        : 'bg-[#091310]/75 border-[#2d5a47] text-[#cbdcd3]'
                    }`}
                  >
                    {isVoiceEnabled ? (
                      <Volume2 className="w-3.5 h-3.5" />
                    ) : (
                      <VolumeX className="w-3.5 h-3.5" />
                    )}
                    <span>{isVoiceEnabled ? (isSpeechSpeaking ? 'Narrating' : 'Story Voice') : 'Muted'}</span>
                  </button>
                </div>
              </div>

              {/* Center Narration & Titles */}
              <div className="space-y-3 sm:space-y-4 my-auto py-2">
                <div className="font-arabic text-xl sm:text-2xl text-[#fce09b] font-bold drop-shadow">
                  {currentScene.arabicTitle}
                </div>

                <div>
                  <h3 className="font-display font-bold text-xl sm:text-3xl text-[#ffffff] leading-tight drop-shadow">
                    {currentScene.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#e1ece5] mt-1">
                    {currentScene.subtitle}
                  </p>
                </div>

                {/* Live Word-by-Word Highlighted Spoken Script */}
                <p className="text-sm sm:text-lg leading-relaxed font-medium pt-1">
                  {words.map((word, idx) => {
                    const isCurrent = idx === spokenWordIndex;
                    const isSpoken = idx < spokenWordIndex;
                    return (
                      <span
                        key={`${currentScene.id}-${idx}`}
                        className={`transition-colors duration-150 ${
                          isCurrent
                            ? 'text-[#fce09b] font-bold'
                            : isSpoken
                            ? 'text-[#ffffff]'
                            : 'text-[#d3e2d9]/90'
                        }`}
                      >
                        {word}{' '}
                      </span>
                    );
                  })}
                </p>
              </div>

              {/* Bottom Progress & Playback Bar */}
              <div className="space-y-3.5">
                <div className="w-full h-1.5 rounded-full bg-[#1a3a2d] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#34d399] to-[#dfb15b] transition-all duration-100"
                    style={{ width: `${Math.max(4, progressPercent)}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  {/* Playback Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={prevScene}
                      className="min-w-[44px] min-h-[44px] rounded-xl bg-[#0a1c14]/85 hover:bg-[#173327] border border-[#2d5a47] flex items-center justify-center text-[#f5f8f6] transition-colors cursor-pointer"
                      aria-label="Previous Scene"
                    >
                      <SkipBack className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="px-4 min-h-[44px] rounded-xl bg-[#dfb15b] hover:bg-[#fce09b] text-[#08120e] font-semibold text-xs flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="w-4 h-4" />
                          <span>Pause Talk</span>
                        </>
                      ) : (
                        <>
                          <Play className="w-4 h-4" />
                          <span>Play Talk</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={nextScene}
                      className="min-w-[44px] min-h-[44px] rounded-xl bg-[#0a1c14]/85 hover:bg-[#173327] border border-[#2d5a47] flex items-center justify-center text-[#f5f8f6] transition-colors cursor-pointer"
                      aria-label="Next Scene"
                    >
                      <SkipForward className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Speed Controls */}
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0a1c14]/85 border border-[#244c3b]">
                    {speeds.map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => {
                          sereneAudio.playClickSound();
                          setSpeechSpeed(spd);
                        }}
                        className={`min-h-[36px] min-w-[40px] px-2 py-1 rounded-lg text-[11px] font-mono transition-colors cursor-pointer ${
                          speechSpeed === spd
                            ? 'bg-[#1b4332] text-[#dfb15b] font-semibold'
                            : 'text-[#cbdcd3] hover:text-[#ffffff]'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Brighter Background-Rich Chapter Playlist */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-3.5">
            <div className="space-y-2.5 flex-1">
              {scenes.map((scene, idx) => {
                const isSelected = idx === currentSceneIndex;
                const sceneBg = ISLAMIC_LANDMARKS[idx % ISLAMIC_LANDMARKS.length];
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => goToScene(idx)}
                    className={`relative w-full text-left p-3.5 sm:p-4 rounded-2xl border overflow-hidden transition-all cursor-pointer flex items-start gap-3 ${
                      isSelected
                        ? 'border-[#dfb15b]/80 shadow-md'
                        : 'border-[#244c3b] hover:border-[#34d399]/50'
                    }`}
                  >
                    <img
                      src={sceneBg.image}
                      alt=""
                      aria-hidden="true"
                      className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
                        isSelected ? 'opacity-55' : 'opacity-40'
                      }`}
                      referrerPolicy="no-referrer"
                    />
                    <div
                      className={`absolute inset-0 ${
                        isSelected
                          ? 'bg-gradient-to-r from-[#0a1c14]/88 via-[#10291e]/72 to-[#0b1f16]/50'
                          : 'bg-gradient-to-r from-[#091812]/88 via-[#0d2219]/75 to-[#0b1d15]/55'
                      }`}
                    />
                    <span
                      className={`relative z-10 font-mono text-xs font-bold pt-0.5 shrink-0 ${
                        isSelected ? 'text-[#fce09b]' : 'text-[#85e3b3]'
                      }`}
                    >
                      0{idx + 1}.
                    </span>
                    <div className="relative z-10 min-w-0 flex-1">
                      <div
                        className={`font-display font-semibold text-sm leading-snug ${
                          isSelected ? 'text-[#ffffff]' : 'text-[#e8f0eb]'
                        }`}
                      >
                        {scene.title}
                      </div>
                      <div className="text-xs text-[#cbdcd3] mt-0.5 line-clamp-1">
                        {scene.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Landmark Note Card with Luminous Backdrop */}
            <div className="relative overflow-hidden p-4 rounded-2xl bg-[#0e2219] border border-[#244c3b] flex items-start gap-3">
              <img
                src={landmark.image}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-45"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#091812]/88 via-[#0d2219]/72 to-[#0c1d16]/55" />
              <MapPin className="relative z-10 w-4 h-4 text-[#fce09b] shrink-0 mt-0.5" />
              <div className="relative z-10 min-w-0">
                <div className="text-xs font-semibold text-[#ffffff]">{landmark.name}</div>
                <div className="text-[11px] text-[#dbe7e0] mt-0.5">{landmark.location}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
