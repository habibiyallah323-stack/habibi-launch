import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ExternalLink,
  Smartphone,
  Tablet,
  Monitor,
  RefreshCw,
  Maximize2,
  Gift,
  Music,
  Mail,
  Phone,
  MessageCircle,
  Play,
  ArrowUpRight,
  Download,
  Lock,
  Package,
  ShieldCheck,
} from 'lucide-react';
import {
  LIVE_APP_URL,
  PLAY_STORE_URL,
  MUSLIM_HABIBI_APP_ICON,
  MUSLIM_HABIBI_POSTER,
  THEME_SONG_YOUTUBE_URL,
  GENERAL_MOSQUE_BG,
  ISLAMIC_LANDMARKS,
} from '../navigation';
import { VipPass, AppReleasesMap } from '../types';
import { CinematicTalkSection } from './CinematicTalkSection';
import { PrayerTimesWidget } from './PrayerTimesWidget';
import { OFFICIAL_INQUIRIES_EMAIL } from '../lib/firebase';
import { OFFICIAL_PHONE_NUMBER, OFFICIAL_PHONE_DIAL, OFFICIAL_WHATSAPP_LINK } from './InquiryModal';
import { sereneAudio } from '../utils/audioPlayer';
import { PWAInstallButton } from './PWAInstallButton';

interface PromoShowcaseProps {
  vipPass: VipPass | null;
  appReleases: AppReleasesMap;
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  onOpenInquiryModal: (category?: string, tab?: 'send' | 'inbox') => void;
  onOpenSplash: () => void;
}

const APP_HIGHLIGHTS = [
  {
    num: '01.',
    title: 'Global Centre of Unity',
    description:
      'Brings Muslims around the earth together into one welcoming space—bridging continents, languages, and daily remembrance.',
    image: ISLAMIC_LANDMARKS[0].image,
  },
  {
    num: '02.',
    title: 'Khatam Journey for Islamic Insights',
    description:
      'Follow your structured Quran Khatam journey, uncover reflective insights on every Juz, and sustain steady daily reading.',
    image: ISLAMIC_LANDMARKS[2].image,
  },
  {
    num: '03.',
    title: 'Hajj & Umrah Companion Guide',
    description:
      'Step-by-step Ihram, Tawaf, Sa’i guidance, sacred supplications, and 3D Qibla compass alignment toward Makkah.',
    image: ISLAMIC_LANDMARKS[1].image,
  },
  {
    num: '04.',
    title: 'Ummah Chat Area & Community',
    description:
      'A respectful global Chat Area for asking duas, sharing uplifting reminders, and building genuine brotherhood and sisterhood.',
    image: ISLAMIC_LANDMARKS[3].image,
  },
  {
    num: '05.',
    title: 'Prayer Times, Quran & Authentic Duas',
    description:
      'Location-calibrated Salah schedules, gentle Adhan chimes, daily Hadith, Hijri calendar events, and verified supplications.',
    image: ISLAMIC_LANDMARKS[4].image,
  },
  {
    num: '06.',
    title: 'Web App + Google Play Android APK',
    description:
      'Access Muslim Habibi instantly on any mobile phone or browser, or install the Android APK from Google Play—plus Halal Souq and more.',
    image: ISLAMIC_LANDMARKS[5].image,
  },
];

const SANCTUARY_GALLERY = [
  {
    title: 'Al-Masjid an-Nabawi',
    subtitle: 'Heart of Global Brotherhood',
    image: ISLAMIC_LANDMARKS[0].image,
  },
  {
    title: 'Holy Kaaba, Makkah',
    subtitle: 'Hajj, Umrah & 3D Qibla',
    image: ISLAMIC_LANDMARKS[1].image,
  },
  {
    title: 'Al-Quds Sanctuary',
    subtitle: 'Khatam Journey & Wisdom',
    image: ISLAMIC_LANDMARKS[2].image,
  },
  {
    title: 'Sacred Islamic Craft',
    subtitle: 'Peaceful Daily Devotion',
    image: ISLAMIC_LANDMARKS[5].image,
  },
];

export const PromoShowcase: React.FC<PromoShowcaseProps> = ({
  vipPass,
  appReleases,
  onOpenVipModal,
  onOpenLiveAppModal,
  onOpenInquiryModal,
  onOpenSplash,
}) => {
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');
  const [iframeKey, setIframeKey] = useState<number>(0);

  const formatBuildSize = (bytes: number) =>
    bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(bytes / 1024))} KB`;

  const scrollToSection = (id: string) => {
    sereneAudio.playClickSound();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-0">
      {/* 1. Hero Showcase Advertising Web App & Google Play APK */}
      <section id="overview" className="relative pt-20 pb-12 sm:pt-28 sm:pb-20 overflow-hidden">
        {/* Luminous General Mosque Backdrop (User-Shared Masjid an-Nabawi Image) */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={GENERAL_MOSQUE_BG}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover opacity-50"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#081a13]/45 via-[#091812]/48 to-[#081410]/85" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Editorial Copy */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-5 sm:space-y-6"
            >
              <div className="space-y-3">
                <div className="font-arabic text-2xl sm:text-3xl text-[#fce09b] font-bold drop-shadow">
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </div>
                <h1
                  className="font-display font-bold tracking-tight text-[#ffffff] leading-[1.08] drop-shadow"
                  style={{ fontSize: 'clamp(2rem, 4.2vw, 3.65rem)' }}
                >
                  Uniting Muslims Across the Earth in One Sanctuary
                </h1>
                <p className="text-sm sm:text-lg text-[#e7f0eb] leading-relaxed max-w-xl">
                  Built for mobile and desktop as the live <strong className="text-[#ffffff] font-semibold">Web App</strong> and <strong className="text-[#fce09b] font-semibold">Android APK on Google Play</strong> — featuring the Khatam Journey, Hajj &amp; Umrah Guide, Global Chat Area, and Prayer Companion.
                </p>
              </div>

              {/* Mobile-Friendly Primary & Secondary Actions */}
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                <a
                  href={LIVE_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sereneAudio.playClickSound()}
                  className="w-full sm:w-auto justify-center px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#d4af37] hover:from-[#fce09b] hover:to-[#dfb15b] text-[#08120e] font-bold text-sm flex items-center gap-2 shadow-md transition-all whitespace-nowrap shrink-0"
                >
                  <span>Open Web App</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sereneAudio.playClickSound()}
                  className="w-full sm:w-auto justify-center px-5 py-3.5 rounded-xl bg-[#163829]/95 hover:bg-[#1f4d39] border border-[#34d399]/50 text-[#f5f8f6] font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4 text-[#85e3b3]" />
                  <span>Google Play APK</span>
                </a>

                {appReleases.apk && (
                  <a
                    href={appReleases.apk.downloadUrl}
                    download={appReleases.apk.fileName}
                    onClick={() => sereneAudio.playClickSound()}
                    className="w-full sm:w-auto justify-center px-5 py-3.5 rounded-xl bg-[#0f2b1f]/95 hover:bg-[#194231] border border-[#dfb15b]/60 text-[#fce09b] font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-4 h-4 text-[#dfb15b]" />
                    <span>
                      Download APK (v{appReleases.apk.version} · {formatBuildSize(appReleases.apk.sizeBytes)})
                    </span>
                  </a>
                )}

                {appReleases.aab && (
                  <a
                    href={appReleases.aab.downloadUrl}
                    download={appReleases.aab.fileName}
                    onClick={() => sereneAudio.playClickSound()}
                    className="w-full sm:w-auto justify-center px-4 py-3.5 rounded-xl bg-[#0d2219]/90 hover:bg-[#163628] border border-[#34d399]/40 text-[#85e3b3] font-semibold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>AAB Bundle (v{appReleases.aab.version})</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => scrollToSection('live-preview')}
                  className="w-full sm:w-auto justify-center px-4 py-3.5 rounded-xl bg-[#0d2219]/85 hover:bg-[#163628] border border-[#2d5a47] text-[#f5f8f6] font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer backdrop-blur-sm"
                >
                  <Play className="w-4 h-4 text-[#dfb15b]" />
                  <span>Preview Live</span>
                </button>
              </div>

              {/* Sign-in 1 Month Free Pass Strip (Locked Once Signed In) */}
              <div className="relative overflow-hidden p-4 rounded-2xl bg-[#0d221a]/85 backdrop-blur-md border border-[#dfb15b]/45 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-[#fce09b] flex items-center gap-1.5">
                    {vipPass && <Lock className="w-3.5 h-3.5 text-[#85e3b3]" />}
                    <span>
                      {vipPass
                        ? `Signed In · Locked to ${vipPass.userEmail}`
                        : 'Sign In Once for 1 Free Month · Unique Code Per User'}
                    </span>
                  </div>
                  <div className="text-xs text-[#dbe7e0]">
                    {vipPass
                      ? 'Your personal 30-day access code is active for this device.'
                      : 'Sign in once to lock in your personal 30-day access code.'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    sereneAudio.playClickSound();
                    onOpenVipModal();
                  }}
                  className="w-full sm:w-auto min-h-[44px] justify-center px-4 py-2.5 rounded-xl bg-[#091812] hover:bg-[#163024] border border-[#dfb15b]/55 text-[#fce09b] font-semibold text-xs flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>{vipPass ? vipPass.code : 'Get 1-Month Code'}</span>
                </button>
              </div>
            </motion.div>

            {/* Poster Showcase Card with Ornamental Arch Border */}
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <a
                href={LIVE_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="relative block group rounded-3xl overflow-hidden border-2 border-[#dfb15b]/60 bg-[#0d2119] shadow-xl hover:border-[#fce09b] transition-all"
              >
                <div className="aspect-square sm:aspect-[4/3] lg:aspect-square w-full overflow-hidden bg-[#08120e]">
                  <img
                    src={MUSLIM_HABIBI_POSTER}
                    alt="Muslim Habibi Web & Google Play APK Showcase"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="px-4 sm:px-5 py-4 bg-[#0d2119]/95 border-t border-[#244c3b] flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={MUSLIM_HABIBI_APP_ICON}
                      alt="Muslim Habibi Icon"
                      className="w-10 h-10 rounded-xl object-cover border border-[#dfb15b]/60 shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm text-[#f5f8f6] truncate">
                        Muslim Habibi · Web &amp; Google Play Store APK
                      </div>
                      <div className="text-xs text-[#9cb5a8] truncate">
                        dulcet-taffy-dd152b.netlify.app/#/home
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-[#dfb15b] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Ornamental Islamic Geometric Section Divider */}
      <div className="flex items-center justify-center gap-4 px-4 py-2 text-[#dfb15b]/70">
        <div className="h-px flex-1 max-w-[140px] bg-gradient-to-r from-transparent to-[#dfb15b]/50" />
        <span className="font-arabic text-base sm:text-lg tracking-widest">۞ بِسْمِ اللّٰهِ ۞</span>
        <div className="h-px flex-1 max-w-[140px] bg-gradient-to-l from-transparent to-[#dfb15b]/50" />
      </div>

      {/* Live Location-Based Upcoming Prayer Times */}
      <PrayerTimesWidget />

      {/* 2. Cinematic Talk Showcase (Spoken Tour) */}
      <CinematicTalkSection />

      {/* 3. What's Inside Muslim Habibi (Bright Sacred Backgrounds on Every Card) */}
      <section id="highlights" className="py-14 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#85e3b3]">
                Centre of Unity · Mobile &amp; Web
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#f5f8f6] tracking-tight">
                Everything Waiting Inside Muslim Habibi
              </h2>
              <p className="text-sm sm:text-base text-[#dbe7e0] leading-relaxed">
                Available live on <span className="font-mono text-[#85e3b3]">dulcet-taffy-dd152b.netlify.app</span> and as an APK on Google Play Store for mobile phones and desktops worldwide.
              </p>
            </div>
          </div>

          {/* 6 Feature Cards — Luminous Visible Photography + Crisp Emerald Glass Gradient */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
            {APP_HIGHLIGHTS.map((item) => (
              <div
                key={item.num}
                className="relative overflow-hidden p-5 sm:p-7 rounded-3xl bg-[#0e2219] border border-[#2d5a47] hover:border-[#dfb15b]/75 transition-all flex flex-col justify-between gap-5 min-h-[230px] shadow-md group"
              >
                {/* Ornamental Corner Accent */}
                <div className="pointer-events-none absolute top-3 right-3 w-4 h-4 border-t border-r border-[#dfb15b]/45 rounded-tr-md z-10" />

                <img
                  src={item.image}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover opacity-58 group-hover:opacity-70 group-hover:scale-105 transition-all duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07130e]/88 via-[#091b14]/60 to-[#0a1e16]/28" />

                <div className="relative z-10 space-y-2">
                  <span className="font-mono text-sm font-bold text-[#fce09b]">{item.num}</span>
                  <h3 className="font-display font-bold text-lg sm:text-xl text-[#ffffff] drop-shadow">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#e8f0eb] leading-relaxed">{item.description}</p>
                </div>

                <div className="relative z-10 flex flex-wrap items-center gap-3">
                  <a
                    href={LIVE_APP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#85e3b3] hover:text-[#fce09b] transition-colors"
                  >
                    <span>Explore in Muslim Habibi</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                  {item.num === '06.' && appReleases.apk && (
                    <a
                      href={appReleases.apk.downloadUrl}
                      download={appReleases.apk.fileName}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#fce09b] hover:underline"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Direct APK</span>
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Architectural Arch Sanctuary Strip (Visual Design Highlight) */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#dfb15b]">
                Sacred Sanctuaries &amp; Global Unity
              </span>
              <span className="font-arabic text-sm sm:text-base text-[#85e3b3]">
                وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ
              </span>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {SANCTUARY_GALLERY.map((card) => (
                <a
                  key={card.title}
                  href={LIVE_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative overflow-hidden rounded-t-[2.5rem] rounded-b-2xl border border-[#dfb15b]/45 aspect-[4/5] sm:aspect-[3/4] bg-[#0e2219] shadow-md flex flex-col justify-end p-3.5 sm:p-4"
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#06120d]/90 via-[#081711]/35 to-transparent" />
                  <div className="relative z-10 space-y-0.5">
                    <div className="font-display font-bold text-sm sm:text-base text-[#ffffff] leading-tight">
                      {card.title}
                    </div>
                    <div className="text-[11px] sm:text-xs text-[#fce09b]">{card.subtitle}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Songs & Soundtrack Spotlight Card with Luminous Background */}
          <div className="relative overflow-hidden p-5 sm:p-8 rounded-3xl border border-[#2d5a47] bg-[#0e2219] flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-lg">
            <img
              src={ISLAMIC_LANDMARKS[6].image}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-48"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#081610]/88 via-[#0d2219]/70 to-[#0e261c]/50" />

            <div className="relative z-10 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#1b4332]/90 border border-[#dfb15b]/60 flex items-center justify-center shrink-0">
                <Music className="w-6 h-6 text-[#dfb15b]" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-mono uppercase tracking-wider text-[#fce09b]">
                  Official Soundtrack &amp; Audio
                </div>
                <h3 className="font-display font-bold text-lg sm:text-xl text-[#ffffff]">
                  Muslim Habibi Theme Song &amp; Serene Soundscape
                </h3>
                <p className="text-sm text-[#e1ece5] max-w-2xl">
                  Listen seamlessly using the Theme Song dock in the bottom corner—automatically balanced beneath the Cinematic Talk narration—or open the full song on YouTube.
                </p>
              </div>
            </div>

            <div className="relative z-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto shrink-0">
              <a
                href={THEME_SONG_YOUTUBE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="justify-center px-4 py-2.5 rounded-xl bg-[#091812]/90 hover:bg-[#173327] border border-[#2d5a47] text-xs font-semibold text-[#f5f8f6] flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Music className="w-3.5 h-3.5 text-[#dfb15b]" />
                <span>Play on YouTube</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#85e3b3]" />
              </a>
              <button
                type="button"
                onClick={onOpenSplash}
                className="justify-center px-4 py-2.5 rounded-xl bg-[#1b4332] hover:bg-[#245842] text-xs font-semibold text-[#85e3b3] transition-colors cursor-pointer whitespace-nowrap"
              >
                Replay Welcome Splash
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Dedicated App Download Hub (Direct APK, AAB Bundle, Google Play & Web) */}
      <section
        id="download-app"
        className="py-14 sm:py-20 border-t border-[#234b39]/70 bg-[#081510]/65 backdrop-blur-xs"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-mono text-[#85e3b3]">
                <span>Direct Mobile Distribution</span>
                <span aria-hidden="true">·</span>
                <span>Android APK, AAB &amp; Web App</span>
              </div>
              <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#f5f8f6] tracking-tight">
                Download Muslim Habibi From the Site
              </h2>
              <p className="text-sm sm:text-base text-[#dbe7e0] leading-relaxed">
                Install the Android APK directly onto your phone, grab the signed AAB release bundle, or launch immediately in your browser and on Google Play.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Primary Direct APK Installer Card */}
            <div className="lg:col-span-7 relative overflow-hidden rounded-3xl border border-[#dfb15b]/55 bg-[#0e2219] p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-lg">
              <img
                src={ISLAMIC_LANDMARKS[0].image}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-38"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07130e]/94 via-[#091b14]/82 to-[#0a1e16]/55" />

              <div className="relative z-10 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#163829] border border-[#dfb15b]/60 flex items-center justify-center shrink-0">
                      <Smartphone className="w-6 h-6 text-[#fce09b]" />
                    </div>
                    <div>
                      <div className="text-xs font-mono text-[#fce09b]">
                        Direct Android Package · .APK
                      </div>
                      <h3 className="font-display font-bold text-xl sm:text-2xl text-[#ffffff]">
                        Muslim Habibi Android APK
                      </h3>
                    </div>
                  </div>
                </div>

                {appReleases.apk ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 border-t border-[#244c3b]/80">
                      <div>
                        <div className="text-[11px] text-[#9cb5a8]">Version</div>
                        <div className="font-mono tabular-nums text-sm font-bold text-[#ffffff]">
                          v{appReleases.apk.version}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#9cb5a8]">File Size</div>
                        <div className="font-mono tabular-nums text-sm font-bold text-[#85e3b3]">
                          {formatBuildSize(appReleases.apk.sizeBytes)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#9cb5a8]">Downloads</div>
                        <div className="font-mono tabular-nums text-sm font-bold text-[#fce09b]">
                          {appReleases.apk.downloadCount}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#9cb5a8]">Package</div>
                        <div className="font-mono text-xs text-[#e1ece5] truncate">
                          {appReleases.apk.fileName}
                        </div>
                      </div>
                    </div>

                    {appReleases.apk.releaseNotes && (
                      <p className="text-sm text-[#e1ece5] leading-relaxed">
                        {appReleases.apk.releaseNotes}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <a
                        href={appReleases.apk.downloadUrl}
                        download={appReleases.apk.fileName}
                        onClick={() => sereneAudio.playClickSound()}
                        className="min-h-[44px] px-6 py-3 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#d4af37] hover:from-[#fce09b] hover:to-[#dfb15b] text-[#08120e] font-bold text-sm flex items-center gap-2 shadow-md transition-all whitespace-nowrap shrink-0"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download APK Now</span>
                      </a>
                      <PWAInstallButton />
                      <span className="text-xs text-[#85e3b3] flex items-center gap-1.5">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Verified Owner Build</span>
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 pt-1 border-t border-[#244c3b]/80">
                    <p className="text-sm text-[#dbe7e0] leading-relaxed">
                      The direct Android <span className="font-mono text-[#fce09b]">.apk</span> file appears here immediately once published by the site owner. In the meantime, install via Google Play Store or install the offline Web App right away.
                    </p>
                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={PLAY_STORE_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => sereneAudio.playClickSound()}
                        className="min-h-[44px] px-6 py-3 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#d4af37] hover:from-[#fce09b] hover:to-[#dfb15b] text-[#08120e] font-bold text-sm flex items-center gap-2 transition-all whitespace-nowrap shrink-0"
                      >
                        <Download className="w-4 h-4" />
                        <span>Get on Google Play</span>
                      </a>
                      <a
                        href={LIVE_APP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[44px] px-4 py-3 rounded-xl bg-[#163829] hover:bg-[#1f4d39] border border-[#34d399]/40 text-xs font-semibold text-[#f5f8f6] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                      >
                        <span>Launch Mobile Web App</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                      <PWAInstallButton />
                    </div>
                  </div>
                )}
              </div>

              {/* 3-Step Mobile Install Guide */}
              <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-[#244c3b]/70 text-xs">
                <div>
                  <span className="font-mono font-bold text-[#fce09b]">01. </span>
                  <span className="text-[#dbe7e0]">Download the .apk file directly on your Android phone.</span>
                </div>
                <div>
                  <span className="font-mono font-bold text-[#fce09b]">02. </span>
                  <span className="text-[#dbe7e0]">Tap the downloaded file &amp; allow browser install if prompted.</span>
                </div>
                <div>
                  <span className="font-mono font-bold text-[#fce09b]">03. </span>
                  <span className="text-[#dbe7e0]">Sign in once to lock your unique 1-month free code.</span>
                </div>
              </div>
            </div>

            {/* Secondary Card: AAB Bundle + Google Play & Web Mirrors */}
            <div className="lg:col-span-5 relative overflow-hidden rounded-3xl border border-[#2d5a47] bg-[#0e2219] p-6 sm:p-7 flex flex-col justify-between gap-5 shadow-lg">
              <img
                src={ISLAMIC_LANDMARKS[1].image}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-35"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07130e]/95 via-[#091b14]/84 to-[#0a1e16]/60" />

              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#163829] border border-[#34d399]/45 flex items-center justify-center shrink-0">
                    <Package className="w-5 h-5 text-[#85e3b3]" />
                  </div>
                  <div>
                    <div className="text-xs font-mono text-[#85e3b3]">
                      App Bundle &amp; Official Stores
                    </div>
                    <h3 className="font-display font-bold text-lg sm:text-xl text-[#ffffff]">
                      .AAB Bundle &amp; All Platforms
                    </h3>
                  </div>
                </div>

                {appReleases.aab ? (
                  <div className="py-3.5 border-y border-[#244c3b]/80 space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-[#fce09b] truncate">{appReleases.aab.fileName}</span>
                      <span className="font-mono tabular-nums text-[#85e3b3] shrink-0">
                        v{appReleases.aab.version} · {formatBuildSize(appReleases.aab.sizeBytes)}
                      </span>
                    </div>
                    {appReleases.aab.releaseNotes && (
                      <p className="text-xs text-[#cbdcd3]">{appReleases.aab.releaseNotes}</p>
                    )}
                    <a
                      href={appReleases.aab.downloadUrl}
                      download={appReleases.aab.fileName}
                      onClick={() => sereneAudio.playClickSound()}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#1b4332] hover:bg-[#245842] border border-[#34d399]/45 text-xs font-bold text-[#ffffff] flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                    >
                      <Download className="w-4 h-4 text-[#85e3b3]" />
                      <span>Download .AAB Bundle ({appReleases.aab.downloadCount})</span>
                    </a>
                  </div>
                ) : (
                  <p className="text-xs text-[#cbdcd3] leading-relaxed py-3 border-y border-[#244c3b]/80">
                    When an Android App Bundle (<span className="font-mono text-[#85e3b3]">.aab</span>) is published by the owner, its direct download link appears right here alongside Google Play.
                  </p>
                )}

                <div className="space-y-2.5">
                  <a
                    href={PLAY_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-[#091812]/90 hover:bg-[#143023] border border-[#2d5a47] text-xs font-semibold text-[#f5f8f6] flex items-center justify-between transition-colors"
                  >
                    <span>Google Play Store · Muslim Habibi</span>
                    <ArrowUpRight className="w-4 h-4 text-[#85e3b3]" />
                  </a>
                  <a
                    href={LIVE_APP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-xl bg-[#091812]/90 hover:bg-[#143023] border border-[#2d5a47] text-xs font-semibold text-[#fce09b] flex items-center justify-between transition-colors"
                  >
                    <span>Open Web App · dulcet-taffy-dd152b.netlify.app</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Interactive Live App Preview & 1-Month Free Code Conversion Band */}
      <section
        id="live-preview"
        className="py-14 sm:py-20 border-t border-[#234b39]/70 bg-[#091812]/65 backdrop-blur-xs"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="text-xs font-mono uppercase tracking-[0.2em] text-[#dfb15b]">
                Interactive App Stage · Mobile &amp; Desktop
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#f5f8f6] tracking-tight">
                Try Muslim Habibi Live Here
              </h2>
              <p className="text-sm text-[#dbe7e0]">
                Preview <span className="font-mono text-[#85e3b3] break-all">{LIVE_APP_URL}</span> or install the Android APK from Google Play.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-[#0e1e17] p-1 rounded-xl border border-[#244c3b]">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                    previewDevice === 'mobile'
                      ? 'bg-[#1b4332] text-[#dfb15b]'
                      : 'text-[#9cb5a8] hover:text-[#f5f8f6]'
                  }`}
                  title="Mobile Frame"
                  aria-label="Mobile Frame"
                >
                  <Smartphone className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('tablet')}
                  className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                    previewDevice === 'tablet'
                      ? 'bg-[#1b4332] text-[#dfb15b]'
                      : 'text-[#9cb5a8] hover:text-[#f5f8f6]'
                  }`}
                  title="Tablet Frame"
                  aria-label="Tablet Frame"
                >
                  <Tablet className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
                    previewDevice === 'desktop'
                      ? 'bg-[#1b4332] text-[#dfb15b]'
                      : 'text-[#9cb5a8] hover:text-[#f5f8f6]'
                  }`}
                  title="Desktop Frame"
                  aria-label="Desktop Frame"
                >
                  <Monitor className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIframeKey((k) => k + 1)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#0e1e17] hover:bg-[#163024] border border-[#244c3b] text-[#cbdcd3] transition-colors cursor-pointer"
                title="Reload Preview"
                aria-label="Reload Preview"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenLiveAppModal}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#0e1e17] hover:bg-[#163024] border border-[#2d5a47] text-xs font-semibold text-[#f5f8f6] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#34d399]" />
                <span>Fullscreen</span>
              </button>

              <a
                href={LIVE_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#dfb15b] hover:bg-[#fce09b] text-[#08120e] text-xs font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <span>Open Full App</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Live App Embedded Viewport (Mobile Optimized) */}
          <div className="rounded-3xl bg-[#081510]/80 border border-[#244c3b] p-2.5 sm:p-6 flex items-center justify-center">
            <div
              className={`h-[480px] sm:h-[600px] transition-all duration-300 rounded-2xl overflow-hidden border-2 border-[#2d5a47] shadow-xl bg-white ${
                previewDevice === 'mobile'
                  ? 'w-full max-w-[390px]'
                  : previewDevice === 'tablet'
                  ? 'w-full max-w-[768px]'
                  : 'w-full'
              }`}
            >
              <iframe
                key={iframeKey}
                src={LIVE_APP_URL}
                title="Muslim Habibi Live App"
                className="w-full h-full border-0"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              />
            </div>
          </div>

          {/* Sign-in 1-Month Free Pass & Direct Support Card with Luminous Backdrop */}
          <div className="relative overflow-hidden p-5 sm:p-7 rounded-3xl bg-[#0e2219] border border-[#2d5a47] flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg">
            <img
              src={ISLAMIC_LANDMARKS[7].image}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-48"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#081610]/88 via-[#0d2219]/75 to-[#0e261c]/58" />

            <div className="relative z-10 space-y-1.5">
              <div className="text-xs font-mono uppercase tracking-wider text-[#fce09b]">
                Free 1-Month Sign-In Reward &amp; Support
              </div>
              <h3 className="font-display font-bold text-lg sm:text-xl text-[#ffffff]">
                {vipPass
                  ? `Signed In as ${vipPass.userEmail} · Locked Code: ${vipPass.code}`
                  : 'Sign In Once to Receive Your Unique 1-Month Code'}
              </h3>
              <p className="text-xs sm:text-sm text-[#e1ece5]">
                {vipPass
                  ? 'One 30-day access code is locked per signed-in account. Reach our team directly below.'
                  : 'Each member gets a unique 30-day access code locked to their account upon sign-in.'}
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={onOpenVipModal}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#dfb15b] hover:bg-[#fce09b] text-[#08120e] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>{vipPass ? `Code: ${vipPass.code}` : 'Claim 1-Month Code'}</span>
              </button>
              <a
                href={`mailto:${OFFICIAL_INQUIRIES_EMAIL}`}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#091812]/88 border border-[#244c3b] text-xs font-mono text-[#e1ece5] hover:text-[#dfb15b] flex items-center gap-1.5 max-w-full"
              >
                <Mail className="w-3.5 h-3.5 text-[#34d399] shrink-0" />
                <span className="truncate">{OFFICIAL_INQUIRIES_EMAIL}</span>
              </a>
              <a
                href={`tel:${OFFICIAL_PHONE_DIAL}`}
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#091812]/88 border border-[#244c3b] text-xs font-mono text-[#dfb15b] flex items-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span>{OFFICIAL_PHONE_NUMBER}</span>
              </a>
              <a
                href={OFFICIAL_WHATSAPP_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#091812]/88 border border-[#244c3b] text-xs font-semibold text-[#85e3b3] flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => onOpenInquiryModal('General Inquiry', 'send')}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#1b4332] hover:bg-[#245842] text-xs font-semibold text-[#f5f8f6] cursor-pointer"
              >
                Send Inquiry
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
