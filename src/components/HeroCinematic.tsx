import React, { useState, useEffect } from 'react';
import { Play, Pause, Compass, Sparkles, Heart, Moon, ShieldCheck, Gift, ExternalLink, ArrowRight, CheckCircle2 } from 'lucide-react';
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

  const scenes = [
    {
      id: 0,
      title: 'Dawn Adhan & Calming Prayer Alert',
      tag: 'FAITH & DISCIPLINE',
      quote: '“Prayer is better than sleep” • الصلاة خير من النوم',
      description: 'Accurate worldwide prayer notifications tailored with peaceful audio chimes and sunset-to-dawn astronomical precision.',
      accentColor: 'from-[#10b981] to-[#047857]',
      bgGlow: 'bg-[#10b981]/15',
      timeLabel: 'Next Prayer: Fajr in 02:44:18',
    },
    {
      id: 1,
      title: '3D Precision Qibla Compass',
      tag: 'SACRED ORIENTATION',
      quote: '“Turn your face toward the Sacred Mosque” • (2:144)',
      description: 'Instant visual compass calibrated to the Kaaba in Makkah with GPS telemetry, bearing angles, and distance tracking.',
      accentColor: 'from-[#d4af37] to-[#927013]',
      bgGlow: 'bg-[#d4af37]/15',
      timeLabel: 'Qibla Bearing: 114.2° ESE to Makkah',
    },
    {
      id: 2,
      title: 'Noor Talk Community Feed',
      tag: 'UMMAH CONNECTION',
      quote: '“The believers in their mutual kindness are like one body”',
      description: 'A serene social feed free of toxicity where Muslims share daily traits, gratitude journals, duas, and uplifting reminders.',
      accentColor: 'from-[#60a5fa] to-[#2563eb]',
      bgGlow: 'bg-[#60a5fa]/15',
      timeLabel: 'Active Ummah: 48,000+ Believers Online',
    },
    {
      id: 3,
      title: 'Daily Quran Tafsir & Reflections',
      tag: 'DIVINE LIGHT',
      quote: '“Unquestionably, by the remembrance of Allah hearts find rest”',
      description: 'Uplifting verses with transliteration, contemporary tafsir, and soothing melodic recitations by renowned Qaris.',
      accentColor: 'from-[#a78bfa] to-[#7c3aed]',
      bgGlow: 'bg-[#a78bfa]/15',
      timeLabel: 'Surah Ash-Sharh (94:6) • Audio Ready',
    },
    {
      id: 4,
      title: 'Halal Souq & Ethical Trade',
      tag: 'ETHICAL MARKETPLACE',
      quote: '“The honest and trustworthy merchant is with the prophets”',
      description: 'Curated artisanal attar, orthopedic prayer mats, smart tasbihs, and modest wear from ethical artisans globally.',
      accentColor: 'from-[#f59e0b] to-[#b45309]',
      bgGlow: 'bg-[#f59e0b]/15',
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
    <section id="hero" className="relative pt-28 pb-20 md:pt-36 md:pb-28 overflow-hidden bg-arabesque">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#1e4d3b]/25 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 right-10 w-[400px] h-[400px] bg-[#d4af37]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Header Badge */}
        <div className="flex flex-col items-center text-center max-w-3xl mx-auto mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#162e24] border border-[#2b5945] text-xs font-semibold text-[#85e3b3] mb-4 shadow-sm">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#34d399] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#34d399]"></span>
            </span>
            <span>Muslim Deen • Muslim Habibi</span>
            <span className="text-[#527d6a]">|</span>
            <span className="text-[#dfb15b]">Free VIP Code</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#f3f7f4] leading-tight mb-4">
            Faith in Every Prayer,{' '}
            <span className="gold-gradient-text">Peace in Every Breath</span>
          </h1>

          <p className="text-sm sm:text-base text-[#9cb5a8] leading-relaxed max-w-xl font-body">
            Calming Islamic companion with accurate prayer times, 3D Qibla, daily Quran tafsir, and a respectful Ummah community.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
            <button
              id="hero-claim-vip-btn"
              onClick={onOpenVipModal}
              className="px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm text-[#0b1411] bg-gradient-to-r from-[#edd382] via-[#d4af37] to-[#c29828] hover:from-[#fce09b] hover:to-[#dfb15b] shadow-lg shadow-[#d4af37]/25 transition-all flex items-center gap-2 active:scale-98"
            >
              <Gift className="w-4 h-4" />
              <span>{vipPass ? `VIP Pass: ${vipPass.code}` : 'Get Free VIP Code'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              id="hero-explore-live-btn"
              onClick={onOpenLiveAppModal}
              className="px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm text-[#d4e4db] bg-[#142920] hover:bg-[#1c382c] border border-[#2b5945] transition-all flex items-center gap-2"
            >
              <span>Live App</span>
              <ExternalLink className="w-4 h-4 text-[#85e3b3]" />
            </button>

            <a
              id="hero-wishlist-btn"
              href="#launch-wishlist"
              className="px-4 py-3 rounded-xl font-semibold text-xs sm:text-sm text-[#85e3b3] bg-[#10241c] hover:bg-[#18362a] border border-[#25523f] transition-all flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-[#dfb15b]" />
              <span>Launch Wishlist</span>
            </a>

            <a
              id="hero-firdaws-btn"
              href="#firdaws-charity"
              className="px-4 py-3 rounded-xl font-semibold text-xs sm:text-sm text-[#f5f8f6] bg-[#0c291e] hover:bg-[#133d2c] border border-[#2b684b] transition-all flex items-center gap-1.5"
            >
              <Heart className="w-4 h-4 text-[#34d399]" />
              <span>Firdaws Charity</span>
            </a>
          </div>

          {/* Quick Perks */}
          <div className="flex flex-wrap items-center justify-center gap-4 mt-6 text-xs text-[#839d90]">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#34d399]" />
              <span>Ad-Free</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#34d399]" />
              <span>3D Qibla</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#34d399]" />
              <span>Noor Talk</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#34d399]" />
              <span>Halal Souq</span>
            </div>
          </div>
        </div>

        {/* Cinematic AI Showcase / Interactive Video Reel Component */}
        <div id="cinematic-reel-container" className="mt-6 max-w-5xl mx-auto">
          <div className="bg-[#0f1d18] rounded-2xl border border-[#264a3b] p-4 sm:p-6 shadow-2xl relative overflow-hidden">
            {/* Cinematic Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#1e3b2f]">
              <div className="flex items-center gap-2.5">
                <div className="w-3 h-3 rounded-full bg-[#ef4444]/80" />
                <div className="w-3 h-3 rounded-full bg-[#eab308]/80" />
                <div className="w-3 h-3 rounded-full bg-[#22c55e]/80" />
                <span className="text-xs font-mono text-[#8fa89b] ml-2">
                  CINEMATIC AI PREVIEW • MUSLIM HABIBI INTERFACE
                </span>
              </div>

              {/* Device Selector & Reel Play/Pause */}
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center bg-[#091310] p-1 rounded-lg border border-[#1d382d] text-xs">
                  <button
                    onClick={() => setActiveDevice('mobile')}
                    className={`px-2.5 py-1 rounded-md transition-all ${
                      activeDevice === 'mobile'
                        ? 'bg-[#1b4332] text-[#85e3b3] font-semibold'
                        : 'text-[#8fa89b] hover:text-[#e8eee9]'
                    }`}
                  >
                    Mobile
                  </button>
                  <button
                    onClick={() => setActiveDevice('tablet')}
                    className={`px-2.5 py-1 rounded-md transition-all ${
                      activeDevice === 'tablet'
                        ? 'bg-[#1b4332] text-[#85e3b3] font-semibold'
                        : 'text-[#8fa89b] hover:text-[#e8eee9]'
                    }`}
                  >
                    Tablet
                  </button>
                  <button
                    onClick={() => setActiveDevice('desktop')}
                    className={`px-2.5 py-1 rounded-md transition-all ${
                      activeDevice === 'desktop'
                        ? 'bg-[#1b4332] text-[#85e3b3] font-semibold'
                        : 'text-[#8fa89b] hover:text-[#e8eee9]'
                    }`}
                  >
                    Desktop
                  </button>
                </div>

                <button
                  id="toggle-cinematic-reel-play"
                  onClick={() => setIsPlayingReel(!isPlayingReel)}
                  className="px-3 py-1.5 rounded-lg bg-[#193529] hover:bg-[#224738] text-xs font-medium text-[#c4d6cb] flex items-center gap-1.5 border border-[#2b5643]"
                >
                  {isPlayingReel ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{isPlayingReel ? 'Auto Reel' : 'Paused'}</span>
                </button>
              </div>
            </div>

            {/* Main Stage: Device Frame + Live Interactive App Simulation */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center py-6">
              {/* Scene Narrative & Context (5 cols) */}
              <div className="lg:col-span-5 space-y-4">
                <div className="inline-block px-2.5 py-1 rounded-md bg-[#162f23] text-[#85e3b3] text-[11px] font-mono tracking-wider border border-[#25523d]">
                  SCENE {current.id + 1} OF {scenes.length} • {current.tag}
                </div>

                <h3 className="text-xl sm:text-2xl font-bold font-display text-[#f5f8f6]">
                  {current.title}
                </h3>

                <blockquote className="p-3 rounded-xl bg-[#0a1512] border-l-2 border-[#d4af37] text-xs italic text-[#dfb15b] font-arabic leading-relaxed">
                  {current.quote}
                </blockquote>

                <p className="text-xs sm:text-sm text-[#9cb5a8] leading-relaxed">
                  {current.description}
                </p>

                <div className="p-2.5 rounded-xl bg-[#142820] border border-[#244b3a] flex items-center justify-between text-xs">
                  <span className="text-[#8fa89b]">Live Telemetry</span>
                  <span className="font-mono text-[#85e3b3] font-semibold">{current.timeLabel}</span>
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
                      className={`h-2 rounded-full transition-all ${
                        activeScene === idx
                          ? 'w-8 bg-[#d4af37]'
                          : 'w-2 bg-[#1e3b2f] hover:bg-[#325c4b]'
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
                  <div className="relative rounded-[36px] bg-[#070e0b] p-3 shadow-2xl border-[3px] border-[#294a3b]">
                    {/* Speaker notch / dynamic island */}
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-4 bg-black rounded-full z-30 flex items-center justify-center gap-1.5">
                      <div className="w-2 h-2 rounded-full bg-[#1b382c]" />
                      <div className="w-1.5 h-1.5 rounded-full bg-[#2a5945]" />
                    </div>

                    {/* App Screen Content */}
                    <div className="relative rounded-[26px] bg-[#0c1814] overflow-hidden min-h-[460px] border border-[#1b362a] text-[#e8eee9] flex flex-col justify-between p-4 pt-8">
                      {/* Interactive Scene 0: Prayer Times */}
                      {activeScene === 0 && (
                        <div className="space-y-4 animate-in fade-in zoom-in-95 duration-300">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[#8fa89b]">📍 Makkah Al-Mukarramah</span>
                            <span className="px-2 py-0.5 rounded-full bg-[#1a382c] text-[#85e3b3] font-semibold text-[10px]">
                              1447 AH
                            </span>
                          </div>

                          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#1b3d2f] to-[#0d1d16] border border-[#2d5f49] text-center shadow-lg relative overflow-hidden">
                            <div className="text-[11px] text-[#85e3b3] font-medium tracking-wide uppercase">
                              Upcoming Prayer
                            </div>
                            <div className="text-3xl font-bold font-display text-[#f5f7f5] my-1">
                              FAJR • 05:08 AM
                            </div>
                            <div className="text-xs text-[#d4af37] font-mono">
                              Countdown: -02:44:18
                            </div>
                            <button
                              onClick={() => sereneAudio.playPrayerChime()}
                              className="mt-3 px-3 py-1 rounded-lg bg-[#275340] hover:bg-[#346a53] text-[11px] text-[#e2f0e8] font-medium transition-colors inline-flex items-center gap-1.5"
                            >
                              <Moon className="w-3 h-3 text-[#34d399]" />
                              <span>Test Serene Adhan Chime</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
                            {['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((p, i) => (
                              <div
                                key={p}
                                className={`p-2 rounded-xl border ${
                                  i === 0
                                    ? 'bg-[#1e4836] border-[#34d399]/40 text-[#85e3b3] font-bold'
                                    : 'bg-[#11241c] border-[#1e3b2f] text-[#8fa89b]'
                                }`}
                              >
                                <div>{p}</div>
                                <div className="text-[9px] text-[#c4d6cb] mt-0.5 font-mono">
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
                          <div className="text-xs text-[#8fa89b]">Digital Qibla Sensor</div>
                          <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
                            {/* Compass Outer Ring */}
                            <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#2d5f49] animate-spin" style={{ animationDuration: '60s' }} />
                            <div className="absolute inset-2 rounded-full border border-[#d4af37]/30 bg-[#08120e]" />
                            
                            {/* Compass Needle */}
                            <div
                              className="relative z-10 w-32 h-32 flex items-center justify-center transition-transform duration-700"
                              style={{ transform: 'rotate(114deg)' }}
                            >
                              <div className="w-1.5 h-28 bg-gradient-to-t from-transparent via-[#2d5f49] to-[#d4af37] rounded-full relative flex flex-col items-center justify-start">
                                <span className="text-base -mt-3">🕋</span>
                              </div>
                            </div>
                            <div className="absolute text-[11px] font-mono font-bold text-[#d4af37]">
                              114.2° ESE
                            </div>
                          </div>
                          <p className="text-[11px] text-[#9cb5a8]">
                            Facing Holy Kaaba • 4,892 km away
                          </p>
                        </div>
                      )}

                      {/* Interactive Scene 2: Noor Talk Feed */}
                      {activeScene === 2 && (
                        <div className="space-y-3 animate-in fade-in zoom-in-95 duration-300 text-left">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#f5f7f5] flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-[#34d399]" />
                              Noor Talk Feed
                            </span>
                            <span className="text-[10px] text-[#85e3b3]">#FajrSquad</span>
                          </div>

                          <div className="p-3 rounded-xl bg-[#12241d] border border-[#234837] space-y-2 text-xs">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-full bg-[#244b3a] flex items-center justify-center font-bold text-[10px] text-[#85e3b3]">
                                TN
                              </div>
                              <div>
                                <div className="font-semibold text-[#e8eee9] text-[11px]">Tariq Al-Noor</div>
                                <div className="text-[9px] text-[#8fa89b]">Dhikr Goal: Completed 100x Astaghfirullah</div>
                              </div>
                            </div>
                            <p className="text-[11px] text-[#c4d6cb]">
                              “Turn every pause of your day into a moment of divine remembrance.”
                            </p>
                            <div className="flex items-center justify-between pt-1 text-[10px] text-[#8fa89b] border-t border-[#1a382c]">
                              <span className="text-[#34d399]">❤️ 482 Believers reacted</span>
                              <span>💬 38 reflections</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Interactive Scene 3: Daily Quran Tafsir */}
                      {activeScene === 3 && (
                        <div className="space-y-3 text-center animate-in fade-in zoom-in-95 duration-300">
                          <span className="px-2.5 py-0.5 rounded-full bg-[#18362a] text-[#85e3b3] text-[10px] font-semibold">
                            SURAH ASH-SHARH (94:6)
                          </span>
                          <div className="text-xl font-arabic text-[#f5f8f6] py-2 leading-loose">
                            إِنَّ مَعَ الْعُسْرِ يُسْرًا
                          </div>
                          <p className="text-xs text-[#c4d6cb] italic">
                            “Indeed, with hardship [will be] ease.”
                          </p>
                          <div className="p-2 rounded-xl bg-[#0f2119] border border-[#1e3f30] text-[10px] text-[#8fa89b]">
                            Ease does not merely follow hardship—it arrives wrapped inside it.
                          </div>
                        </div>
                      )}

                      {/* Interactive Scene 4: Halal Souq & VIP Pass */}
                      {activeScene === 4 && (
                        <div className="space-y-3 animate-in fade-in zoom-in-95 duration-300 text-left">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#f5f7f5]">Halal Souq Preview</span>
                            <span className="text-[10px] text-[#d4af37] font-mono">VIP 20% OFF</span>
                          </div>

                          <div className="p-2.5 rounded-xl bg-[#12241d] border border-[#234837] flex items-center gap-3">
                            <div className="w-12 h-12 rounded-lg bg-[#1a382c] flex items-center justify-center text-xl">
                              🌿
                            </div>
                            <div className="flex-1">
                              <div className="font-semibold text-[11px] text-[#e8eee9]">Taif Rose & Pure Oud Attar</div>
                              <div className="text-[10px] text-[#85e3b3] font-mono">$49.00 <span className="line-through text-[#6a8779]">$65.00</span></div>
                            </div>
                          </div>

                          <div className="p-2 rounded-lg bg-[#1a382c]/60 border border-[#2a5944] text-[10px] text-[#dfb15b] flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#34d399]" />
                            <span>Exclusive code applied automatically with VIP pass</span>
                          </div>
                        </div>
                      )}

                      {/* Bottom Interactive Tasbih Widget */}
                      <div className="mt-3 pt-3 border-t border-[#1a382c] flex items-center justify-between">
                        <div className="text-[10px] text-[#8fa89b]">
                          <span>Daily Dhikr: </span>
                          <span className="font-bold text-[#85e3b3]">{tasbihCount}/100</span>
                        </div>
                        <button
                          onClick={handleTasbihTap}
                          className="px-3 py-1 rounded-full bg-[#1a3d2e] hover:bg-[#25523d] active:scale-95 text-[#85e3b3] text-[10px] font-bold border border-[#34d399]/40 flex items-center gap-1 transition-all"
                        >
                          <Sparkles className="w-3 h-3 text-[#d4af37]" />
                          <span>Tap Tasbih (+1)</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Showcase Bar */}
            <div className="mt-4 pt-4 border-t border-[#1e3b2f] flex flex-wrap items-center justify-between gap-3 text-xs text-[#8fa89b]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#34d399]" />
                <span>Synchronized with Live Netlify Deployment</span>
              </div>
              <div className="flex items-center gap-4">
                <a
                  href="#prayer-times"
                  className="text-[#85e3b3] hover:text-[#d4af37] transition-colors"
                >
                  Explore Interactive Calculators ↓
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
