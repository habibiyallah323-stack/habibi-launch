import React, { useState, useEffect } from 'react';
import { Play, Pause, Compass, Sparkles, Heart, Moon, ShieldCheck, Gift, ExternalLink, ArrowRight, CheckCircle2, Volume2, VolumeX } from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';
import { VipPass } from '../types';

interface HeroCinematicProps {
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  vipPass: VipPass | null;
}

export const HeroCinematic: React.FC<HeroCinematicProps> = ({
  onOpenVipModal,
  onOpenLiveAppModal,
  vipPass,
}) => {
  const [activeScene, setActiveScene] = useState<number>(0);
  const [isPlayingReel, setIsPlayingReel] = useState<boolean>(true);
  const [activeDevice, setActiveDevice] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');
  const [tasbihCount, setTasbihCount] = useState<number>(33);
  const [isCinematicAudioActive, setIsCinematicAudioActive] = useState<boolean>(true);

  const scenes = [
    {
      id: 0,
      title: 'Dawn Adhan & Calming Prayer Alert',
      tag: 'FAITH & DISCIPLINE',
      quote: '“Prayer is better than sleep” • الصلاة خير من النوم',
      description: 'Accurate worldwide prayer notifications tailored with peaceful audio chimes and sunset-to-dawn astronomical precision.',
      accentColor: 'from-[#0A2540] to-[#2563EB]',
      bgGlow: 'bg-[#2563EB]/15',
      timeLabel: 'Next Prayer: Fajr in 02:44:18',
    },
    {
      id: 1,
      title: '3D Precision Qibla Compass',
      tag: 'SACRED ORIENTATION',
      quote: '“Turn your face toward the Sacred Mosque” • (2:144)',
      description: 'Instant visual compass calibrated to the Kaaba in Makkah with GPS telemetry, bearing angles, and distance tracking.',
      accentColor: 'from-[#1E40AF] to-[#60A5FA]',
      bgGlow: 'bg-[#1E40AF]/15',
      timeLabel: 'Qibla Bearing: 114.2° ESE to Makkah',
    },
    {
      id: 2,
      title: 'Noor Talk Community Feed',
      tag: 'UMMAH CONNECTION',
      quote: '“The believers in their mutual kindness are like one body”',
      description: 'A serene social feed free of toxicity where Muslims share daily traits, gratitude journals, duas, and uplifting reminders.',
      accentColor: 'from-[#0A2540] to-[#1D4ED8]',
      bgGlow: 'bg-[#0A2540]/15',
      timeLabel: 'Active Ummah: 48,000+ Believers Online',
    },
    {
      id: 3,
      title: 'Daily Quran Tafsir & Reflections',
      tag: 'DIVINE LIGHT',
      quote: '“Unquestionably, by the remembrance of Allah hearts find rest”',
      description: 'Uplifting verses with transliteration, contemporary tafsir, and soothing melodic recitations by renowned Qaris.',
      accentColor: 'from-[#2563EB] to-[#93C5FD]',
      bgGlow: 'bg-[#2563EB]/15',
      timeLabel: 'Surah Ash-Sharh (94:6) • Audio Ready',
    },
    {
      id: 4,
      title: 'Halal Souq & Ethical Trade',
      tag: 'ETHICAL MARKETPLACE',
      quote: '“The honest and trustworthy merchant is with the prophets”',
      description: 'Curated artisanal attar, orthopedic prayer mats, smart tasbihs, and modest wear from ethical artisans globally.',
      accentColor: 'from-[#0A2540] to-[#3B82F6]',
      bgGlow: 'bg-[#3B82F6]/15',
      timeLabel: 'Free VIP access applied at checkout',
    },
  ];

  // Auto-cycle through scenes like a cinematic reel
  useEffect(() => {
    if (!isPlayingReel) return;
    const interval = setInterval(() => {
      setActiveScene((prev) => (prev + 1) % scenes.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [isPlayingReel, scenes.length]);

  const current = scenes[activeScene];

  const handleTasbihTap = () => {
    setTasbihCount((prev) => (prev >= 99 ? 1 : prev + 1));
    sereneAudio.playClickSound();
  };

  return (
    <section id="hero" className="relative pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden bg-[#F5EFEB] text-[#0A2540]">
      {/* Ambient background glows in Sapphire Blue and Warm Cream */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#2563EB]/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[400px] h-[400px] bg-[#0A2540]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Header Badge */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#0A2540]/15 text-xs font-semibold text-[#0A2540] mb-4 shadow-sm">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2563EB] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2563EB]"></span>
            </span>
            <span>Muslim Deen • Habibi Sanctuary</span>
            <span className="text-[#94A3B8]">|</span>
            <span className="text-[#2563EB] font-bold">Free VIP Access</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#0A2540] leading-tight mb-4">
            Faith in Every Prayer,{' '}
            <span className="blue-gradient-text">Peace in Every Breath</span>
          </h1>

          <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl font-body">
            Calming Islamic companion with accurate prayer times, 3D Qibla, daily Quran tafsir, and a respectful Ummah community.
          </p>

          {/* Action CTAs in Blue, White & Cream */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <button
              id="hero-claim-vip-btn"
              onClick={onOpenVipModal}
              className="px-6 py-3 rounded-xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-[#0A2540] via-[#1E40AF] to-[#2563EB] hover:from-[#133758] hover:to-[#3B82F6] shadow-lg shadow-[#0A2540]/20 transition-all flex items-center gap-2 active:scale-98 cursor-pointer"
            >
              <Gift className="w-4 h-4 text-[#93C5FD]" />
              <span>{vipPass ? `VIP Pass: ${vipPass.code}` : 'Get Free VIP Code'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              id="hero-explore-live-btn"
              onClick={onOpenLiveAppModal}
              className="px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm text-[#0A2540] bg-white hover:bg-[#F5EFEB] border border-[#0A2540]/15 shadow-sm transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Live App</span>
              <ExternalLink className="w-4 h-4 text-[#2563EB]" />
            </button>

            <a
              id="hero-wishlist-btn"
              href="#launch-wishlist"
              className="px-4 py-3 rounded-xl font-semibold text-xs sm:text-sm text-[#0A2540] bg-[#EAE2D5] hover:bg-[#DFD7CB] border border-[#0A2540]/10 transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-[#2563EB]" />
              <span>Launch Wishlist</span>
            </a>

            <a
              id="hero-firdaws-btn"
              href="#firdaws-charity"
              className="px-4 py-3 rounded-xl font-semibold text-xs sm:text-sm text-white bg-[#0A2540] hover:bg-[#1E40AF] border border-[#0A2540]/20 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Heart className="w-4 h-4 text-[#60A5FA]" />
              <span>Firdaws Charity</span>
            </a>
          </div>

          {/* Quick Perks */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-6 text-xs text-[#475569]">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Ad-Free</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>3D Qibla</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Noor Talk</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Halal Souq</span>
            </div>
          </div>
        </div>

        {/* Cinematic AI Showcase / Interactive Video Reel Component */}
        <div id="cinematic-reel-container" className="mt-6 max-w-5xl mx-auto">
          <div className="bg-white rounded-3xl border border-[#0A2540]/15 p-4 sm:p-6 shadow-xl relative overflow-hidden">
            {/* Cinematic Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#0A2540]/10">
              <div className="flex items-center gap-2.5">
                <div className="w-3 h-3 rounded-full bg-[#2563EB]" />
                <div className="w-3 h-3 rounded-full bg-[#60A5FA]" />
                <div className="w-3 h-3 rounded-full bg-[#0A2540]" />
                <span className="text-xs font-mono text-[#475569] ml-2 font-bold uppercase">
                  CINEMATIC PREVIEW &bull; MUSLIM HABIBI INTERFACE
                </span>
              </div>

              {/* Device Selector & Reel Play/Pause */}
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center bg-[#F5EFEB] p-1 rounded-xl border border-[#0A2540]/10 text-xs">
                  <button
                    onClick={() => setActiveDevice('mobile')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      activeDevice === 'mobile'
                        ? 'bg-[#0A2540] text-white font-semibold shadow-sm'
                        : 'text-[#475569] hover:text-[#0A2540]'
                    }`}
                  >
                    Mobile
                  </button>
                  <button
                    onClick={() => setActiveDevice('tablet')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      activeDevice === 'tablet'
                        ? 'bg-[#0A2540] text-white font-semibold shadow-sm'
                        : 'text-[#475569] hover:text-[#0A2540]'
                    }`}
                  >
                    Tablet
                  </button>
                  <button
                    onClick={() => setActiveDevice('desktop')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      activeDevice === 'desktop'
                        ? 'bg-[#0A2540] text-white font-semibold shadow-sm'
                        : 'text-[#475569] hover:text-[#0A2540]'
                    }`}
                  >
                    Desktop
                  </button>
                </div>

                <button
                  id="toggle-cinematic-reel-play"
                  onClick={() => setIsPlayingReel(!isPlayingReel)}
                  className="px-3 py-1.5 rounded-lg bg-[#F5EFEB] hover:bg-[#EAE2D5] text-xs font-medium text-[#0A2540] flex items-center gap-1.5 border border-[#0A2540]/15 cursor-pointer"
                >
                  {isPlayingReel ? <Pause className="w-3.5 h-3.5 text-[#2563EB]" /> : <Play className="w-3.5 h-3.5 text-[#2563EB]" />}
                  <span>{isPlayingReel ? 'Auto Reel' : 'Paused'}</span>
                </button>
              </div>
            </div>

            {/* Main Stage: Device Frame + Live Interactive App Simulation */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center py-6">
              {/* Scene Narrative & Context (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-block px-2.5 py-1 rounded-md bg-[#F5EFEB] text-[#0A2540] text-[11px] font-mono font-bold tracking-wider border border-[#0A2540]/15">
                  SCENE {current.id + 1} OF {scenes.length} &bull; {current.tag}
                </div>

                <h3 className="text-xl sm:text-2xl font-bold font-display text-[#0A2540]">
                  {current.title}
                </h3>

                <blockquote className="p-3 rounded-xl bg-[#F5EFEB] border-l-3 border-[#2563EB] text-xs italic text-[#0A2540] font-arabic leading-relaxed font-semibold">
                  {current.quote}
                </blockquote>

                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  {current.description}
                </p>

                <div className="p-2.5 rounded-xl bg-[#F5EFEB] border border-[#0A2540]/10 flex items-center justify-between text-xs">
                  <span className="text-[#475569]">Live Telemetry</span>
                  <span className="font-mono text-[#2563EB] font-bold">{current.timeLabel}</span>
                </div>

                {/* Scene navigation dots */}
                <div className="flex items-center gap-2 pt-2">
                  {scenes.map((s, idx) => (
                    <button
                      key={s.id}
                      onClick={() => {
                        setActiveScene(idx);
                        setIsPlayingReel(false);
                      }}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        activeScene === idx
                          ? 'w-8 bg-[#2563EB]'
                          : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                      }`}
                      title={s.title}
                    />
                  ))}
                </div>
              </div>

              {/* Dynamic Interactive Device Display (7 cols) */}
              <div className="lg:col-span-7 flex justify-center">
                <div
                  className={`w-full transition-all duration-300 ${
                    activeDevice === 'mobile'
                      ? 'max-w-[340px]'
                      : activeDevice === 'tablet'
                      ? 'max-w-[480px]'
                      : 'max-w-full'
                  }`}
                >
                  {/* Phone Bezel */}
                  <div className="relative rounded-[36px] bg-[#0A2540] p-3 shadow-2xl border-[3px] border-[#1E40AF]">
                    {/* Speaker notch */}
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-4 bg-black rounded-full z-30 flex items-center justify-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-[#1E40AF]" />
                      <div className="w-1.5 h-1.5 rounded-full bg-[#3B82F6]" />
                    </div>

                    {/* App Screen Content */}
                    <div className="relative rounded-[26px] bg-[#F5EFEB] overflow-hidden min-h-[460px] border border-white text-[#0A2540] flex flex-col justify-between p-4 pt-8">
                      {/* Interactive Scene 0: Prayer Times */}
                      {activeScene === 0 && (
                        <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#475569] font-medium">📍 Makkah Al-Mukarramah</span>
                            <span className="px-2 py-0.5 rounded-full bg-[#0A2540] text-white font-semibold text-[10px]">
                              1447 AH
                            </span>
                          </div>

                          <div className="p-4 rounded-2xl bg-white border border-[#0A2540]/15 text-center shadow-md relative overflow-hidden">
                            <div className="text-[11px] text-[#2563EB] font-bold tracking-wide uppercase">
                              Upcoming Prayer
                            </div>
                            <div className="text-3xl font-bold font-display text-[#0A2540] my-1">
                              FAJR &bull; 05:08 AM
                            </div>
                            <div className="text-xs text-[#1D4ED8] font-mono font-semibold">
                              Countdown: -02:44:18
                            </div>
                            <button
                              onClick={() => sereneAudio.playPrayerChime()}
                              className="mt-3 px-3 py-1.5 rounded-lg bg-[#0A2540] hover:bg-[#1E40AF] text-[11px] text-white font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                            >
                              <Moon className="w-3 h-3 text-[#60A5FA]" />
                              <span>Test Serene Adhan Chime</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
                            {['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((p, i) => (
                              <div
                                key={p}
                                className={`p-2 rounded-xl border ${
                                  i === 0
                                    ? 'bg-[#0A2540] border-[#0A2540] text-white font-bold'
                                    : 'bg-white border-[#0A2540]/10 text-[#475569]'
                                }`}
                              >
                                <div>{p}</div>
                                <div className={`text-[9px] mt-0.5 font-mono ${i === 0 ? 'text-[#93C5FD]' : 'text-[#64748B]'}`}>
                                  {['05:08', '12:28', '15:52', '18:31', '20:01'][i]}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Interactive Scene 1: Qibla Compass */}
                      {activeScene === 1 && (
                        <div className="space-y-4 text-center animate-in fade-in zoom-in-95 duration-300">
                          <div className="text-xs text-[#475569] font-semibold">Digital Qibla Sensor</div>
                          <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
                            {/* Compass Outer Ring */}
                            <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#2563EB]/40 animate-spin" style={{ animationDuration: '60s' }} />
                            <div className="absolute inset-2 rounded-full border border-[#0A2540]/15 bg-white" />
                            
                            {/* Compass Needle */}
                            <div
                              className="relative z-10 w-32 h-32 flex items-center justify-center transition-transform duration-700"
                              style={{ transform: 'rotate(114deg)' }}
                            >
                              <div className="w-1.5 h-28 bg-gradient-to-t from-transparent via-[#0A2540] to-[#2563EB] rounded-full relative flex flex-col items-center justify-start">
                                <span className="text-base -mt-3">🕋</span>
                              </div>
                            </div>
                            <div className="absolute text-[11px] font-mono font-bold text-[#0A2540]">
                              114.2° ESE
                            </div>
                          </div>
                          <p className="text-[11px] text-[#475569] font-medium">
                            Facing Holy Kaaba &bull; 4,892 km away
                          </p>
                        </div>
                      )}

                      {/* Interactive Scene 2: Noor Talk Feed */}
                      {activeScene === 2 && (
                        <div className="space-y-3 animate-in fade-in zoom-in-95 duration-300 text-left">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#0A2540] flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-[#2563EB]" />
                              Noor Talk Feed
                            </span>
                            <span className="text-[10px] text-[#1D4ED8] font-bold">#FajrSquad</span>
                          </div>

                          <div className="p-3 rounded-xl bg-white border border-[#0A2540]/15 space-y-2 text-xs shadow-sm">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-[#0A2540] flex items-center justify-center font-bold text-[10px] text-white">
                                TN
                              </div>
                              <div>
                                <div className="font-semibold text-[#0A2540] text-[11px]">Tariq Al-Noor</div>
                                <div className="text-[9px] text-[#64748B]">Dhikr Goal: Completed 100x Astaghfirullah</div>
                              </div>
                            </div>
                            <p className="text-[11px] text-[#334155] leading-relaxed">
                              “Turn every pause of your day into a moment of divine remembrance.”
                            </p>
                            <div className="flex items-center justify-between pt-1 text-[10px] text-[#64748B] border-t border-[#0A2540]/10">
                              <span className="text-[#2563EB] font-semibold">💙 482 Believers reacted</span>
                              <span>💬 38 reflections</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Interactive Scene 3: Daily Quran Tafsir */}
                      {activeScene === 3 && (
                        <div className="space-y-3 text-center animate-in fade-in zoom-in-95 duration-300">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#0A2540] text-white text-[10px] font-semibold">
                            SURAH ASH-SHARH (94:6)
                          </span>
                          <div className="text-2xl font-arabic text-[#0A2540] py-2 leading-loose font-bold">
                            إِنَّ مَعَ الْعُسْرِ يُسْرًا
                          </div>
                          <p className="text-xs text-[#334155] italic font-medium">
                            “Indeed, with hardship [will be] ease.”
                          </p>
                          <div className="p-2.5 rounded-xl bg-white border border-[#0A2540]/15 text-[10px] text-[#475569] shadow-sm">
                            Ease does not merely follow hardship—it arrives wrapped inside it.
                          </div>
                        </div>
                      )}

                      {/* Interactive Scene 4: Halal Souq & VIP Pass */}
                      {activeScene === 4 && (
                        <div className="space-y-3 animate-in fade-in zoom-in-95 duration-300 text-left">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#0A2540]">Halal Souq Preview</span>
                            <span className="text-[10px] text-[#2563EB] font-mono font-bold">VIP 20% OFF</span>
                          </div>

                          <div className="p-2.5 rounded-xl bg-white border border-[#0A2540]/15 flex items-center gap-3 shadow-sm">
                            <div className="w-12 h-12 rounded-lg bg-[#EAE2D5] flex items-center justify-center text-xl">
                              🕊️
                            </div>
                            <div className="flex-1">
                              <div className="font-semibold text-[11px] text-[#0A2540]">Taif Rose & Pure White Musk</div>
                              <div className="text-[10px] text-[#2563EB] font-mono font-bold">$49.00 <span className="line-through text-[#94A3B8]">$65.00</span></div>
                            </div>
                          </div>

                          <div className="p-2 rounded-lg bg-[#EAE2D5] border border-[#0A2540]/10 text-[10px] text-[#0A2540] flex items-center gap-1.5 font-medium">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB]" />
                            <span>Exclusive code applied automatically with VIP pass</span>
                          </div>
                        </div>
                      )}

                      {/* Bottom Interactive Tasbih Widget */}
                      <div className="mt-3 pt-3 border-t border-[#0A2540]/10 flex items-center justify-between">
                        <div className="text-[10px] text-[#475569]">
                          <span>Daily Dhikr: </span>
                          <span className="font-bold text-[#0A2540]">{tasbihCount}/100</span>
                        </div>
                        <button
                          onClick={handleTasbihTap}
                          className="px-3 py-1 rounded-full bg-[#0A2540] hover:bg-[#1E40AF] active:scale-95 text-white text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer shadow-sm"
                        >
                          <Sparkles className="w-3 h-3 text-[#93C5FD]" />
                          <span>Tap Tasbih (+1)</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Showcase Bar */}
            <div className="mt-4 pt-4 border-t border-[#0A2540]/10 flex flex-wrap items-center justify-between gap-3 text-xs text-[#475569]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                <span className="font-medium">Synchronized with Live Netlify Deployment</span>
              </div>
              <div className="flex items-center gap-4">
                <a
                  href="#prayer-times"
                  className="text-[#0A2540] hover:text-[#2563EB] font-bold transition-colors"
                >
                  Explore Interactive Calculators &darr;
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
