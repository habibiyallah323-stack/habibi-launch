import React, { useState, lazy, Suspense } from 'react';
import { motion } from 'motion/react';
import {
  ExternalLink,
  Smartphone,
  Tablet,
  Monitor,
  RefreshCw,
  Maximize2,
  Gift,
  Mail,
  MessageCircle,
  ArrowUpRight,
  Download,
  Lock,
} from 'lucide-react';
import {
  LIVE_APP_URL,
  LIVE_APP_DISPLAY,
  PLAY_STORE_URL,
  MUSLIM_HABIBI_APP_ICON,
  GENERAL_MOSQUE_BG,
  ISLAMIC_LANDMARKS,
} from '../navigation';
import { VipPass, AppReleasesMap } from '../types';
import { CinematicTalkSection } from './CinematicTalkSection';
import { PrayerTimesWidget } from './PrayerTimesWidget';
import { DailyReflectionSection } from './DailyReflectionSection';
import { OFFICIAL_INQUIRIES_EMAIL } from '../lib/firebase';
import { OFFICIAL_WHATSAPP_LINK } from './InquiryModal';
import { sereneAudio } from '../utils/audioPlayer';
import { PWAInstallButton } from './PWAInstallButton';

const Sanctuary3DScene = lazy(() =>
  import('./Sanctuary3DScene').then((m) => ({ default: m.Sanctuary3DScene }))
);

interface PromoShowcaseProps {
  vipPass: VipPass | null;
  appReleases: AppReleasesMap;
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  onOpenInquiryModal: (category?: string, tab?: 'send' | 'inbox') => void;
  onOpenSplash: () => void;
  onOpenVideoStudio?: () => void;
}

const EASE_SETTLE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const APP_HIGHLIGHTS = [
  {
    num: '01',
    title: 'Global Centre of Unity',
    description:
      'One calm spiritual home bringing Muslims together across continents in daily remembrance.',
    image: ISLAMIC_LANDMARKS[0].image,
  },
  {
    num: '02',
    title: 'Khatam Journey',
    description:
      'Guided Quran milestones and daily reflections to help you read consistently at your own pace.',
    image: ISLAMIC_LANDMARKS[2].image,
  },
  {
    num: '03',
    title: 'Hajj & Umrah Guide',
    description:
      'Step-by-step pilgrimage supplications, Ihram reminders, and a clear Qibla compass.',
    image: ISLAMIC_LANDMARKS[1].image,
  },
  {
    num: '04',
    title: 'Ummah Chat Area',
    description:
      'A respectful community space to share sincere duas, reminders, and encouragement.',
    image: ISLAMIC_LANDMARKS[3].image,
  },
  {
    num: '05',
    title: 'Prayer Times & Duas',
    description:
      'Local Salah schedules, gentle Adhan chimes, Hijri dates, and authentic daily supplications.',
    image: ISLAMIC_LANDMARKS[4].image,
  },
  {
    num: '06',
    title: 'Web & Android App',
    description:
      'Use Muslim Habibi instantly in any browser or install the Android app on Google Play.',
    image: ISLAMIC_LANDMARKS[5].image,
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Open or Install',
    description:
      'Launch Muslim Habibi instantly on the web or install the Android app directly from Google Play.',
  },
  {
    step: '02',
    title: 'Set Your Sanctuary',
    description:
      'Enable local prayer timings, follow your daily Khatam milestones, and bookmark essential duas.',
  },
  {
    step: '03',
    title: 'Walk With the Ummah',
    description:
      'Join the respectful global chat area, unlock your 1-month free code, and stay grounded each day.',
  },
];

export const PromoShowcase: React.FC<PromoShowcaseProps> = ({
  vipPass,
  appReleases,
  onOpenVipModal,
  onOpenLiveAppModal,
  onOpenInquiryModal,
  onOpenVideoStudio,
}) => {
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');
  const [iframeKey, setIframeKey] = useState<number>(0);

  const formatBuildSize = (bytes: number) =>
    bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(bytes / 1024))} KB`;

  return (
    <div className="space-y-0">
      {/* 1. Breathtaking 3D Luxury Hero Section */}
      <section
        id="overview"
        className="relative min-h-[660px] lg:min-h-[760px] pt-28 pb-24 sm:pt-32 sm:pb-28 flex items-center overflow-hidden bg-[#04150f]"
      >
        {/* Full-Bleed Three.js 3D Sanctuary Backdrop (Crescent Moons, Mosque Arch, Stars & Gold Particles) */}
        <Suspense
          fallback={
            <div
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_72%_44%,rgba(223,177,91,0.16)_0%,rgba(6,34,24,0.8)_45%,#03100b_85%)]"
              aria-hidden="true"
            />
          }
        >
          <Sanctuary3DScene className="absolute inset-0 w-full h-full z-0" />
        </Suspense>

        {/* Measured Contrast Scrims (solid/gradient RGBA only — zero backdrop-filter over WebGL) */}
        <div
          className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-r from-[#03100b]/92 via-[#04150f]/58 to-[#03100b]/18"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-32 z-10 pointer-events-none bg-gradient-to-t from-[#03100b] to-transparent"
          aria-hidden="true"
        />

        {/* Subtle Top Geometric Horizon Fade */}
        <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            {/* Left Dominant Editorial Column */}
            <div className="lg:col-span-7 space-y-7">
              <div className="space-y-4">
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.05, ease: EASE_SETTLE }}
                  className="font-arabic text-2xl sm:text-3xl text-[#fce09b] drop-shadow"
                >
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.14, ease: EASE_SETTLE }}
                  className="font-display font-bold tracking-tight text-[#f8f4ea] leading-[1.03]"
                  style={{ fontSize: 'clamp(2.4rem, 5vw, 4.25rem)', textWrap: 'balance' }}
                >
                  Uniting Muslims in{' '}
                  <span className="font-serif italic font-semibold gold-foil-text">
                    One Peaceful
                  </span>{' '}
                  Sanctuary
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.24, ease: EASE_SETTLE }}
                  className="text-base sm:text-lg text-[#e5e0d4] leading-relaxed max-w-xl"
                >
                  Daily prayer times, the Khatam Journey, Hajj &amp; Umrah guidance, and a global Ummah sanctuary crafted with serenity for Web and Google Play.
                </motion.p>
              </div>

              {/* Clean High-Contrast Call-to-Action Pair */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.34, ease: EASE_SETTLE }}
                className="flex flex-col sm:flex-row sm:items-center gap-3.5 pt-1"
              >
                <a
                  href={LIVE_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sereneAudio.playClickSound()}
                  className="min-h-[50px] px-8 rounded-full bg-gradient-to-r from-[#fce09b] via-[#dfb15b] to-[#d4a44a] hover:brightness-110 text-[#04140e] font-semibold text-sm flex items-center justify-center gap-2 transition-all whitespace-nowrap shrink-0 shadow-[0_12px_32px_rgba(223,177,91,0.3)]"
                >
                  <span>Open Web App</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sereneAudio.playClickSound()}
                  className="min-h-[50px] px-7 rounded-full border border-[#dfb15b]/45 bg-[#041912]/70 hover:bg-[#092c20]/85 hover:border-[#fce09b] text-[#f8f4ea] font-medium text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4 text-[#85e3b3]" />
                  <span>Google Play</span>
                </a>
              </motion.div>

              {/* Quiet Verified Trust Details */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.42, ease: EASE_SETTLE }}
                className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#b7cfc2] pt-1"
              >
                <span>Instant Web Access</span>
                <span className="text-[#dfb15b]/60" aria-hidden="true">·</span>
                <span>Offline Prayer Times</span>
                <span className="text-[#dfb15b]/60" aria-hidden="true">·</span>
                <span>1-Month Free Account Pass</span>
                <span className="text-[#dfb15b]/60" aria-hidden="true">·</span>
                <span>ALOHA &amp; Firdaws Charity</span>
              </motion.div>
            </div>

            {/* Quiet Anchored Official Emblem Link Leaving the 3D Crescent Arch Unobstructed */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.42, ease: EASE_SETTLE }}
              className="lg:col-span-5 flex lg:justify-end"
            >
              <a
                href={LIVE_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sereneAudio.playClickSound()}
                className="inline-flex items-center gap-3.5 px-4 py-3 rounded-2xl border border-[#dfb15b]/30 bg-[#041811]/82 hover:border-[#fce09b]/65 transition-colors group"
              >
                <img
                  src={MUSLIM_HABIBI_APP_ICON}
                  alt="Muslim Habibi Official Logo"
                  fetchPriority="high"
                  decoding="async"
                  className="w-11 h-11 object-contain shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0">
                  <div className="text-sm font-display font-semibold text-[#f8f4ea] leading-tight">
                    Muslim Habibi
                  </div>
                  <div className="text-xs text-[#fce09b] truncate">{LIVE_APP_DISPLAY}</div>
                </div>
                <ExternalLink className="w-4 h-4 text-[#dfb15b] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Live Prayer Times Sanctuary Strip */}
      <PrayerTimesWidget />

      {/* 2b. Daily Quran Verse & Authentic Dua */}
      <DailyReflectionSection />

      {/* 3. About & Storytelling Section */}
      <section id="about" className="relative py-20 sm:py-28 overflow-hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Arched Luxury Emblem Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.6, ease: EASE_SETTLE }}
              className="lg:col-span-5"
            >
              <div className="relative mx-auto max-w-sm">
                <div
                  className="absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(223,177,91,0.16)_0%,transparent_68%)] pointer-events-none"
                  aria-hidden="true"
                />
                <div className="relative arch-top overflow-hidden border border-[#dfb15b]/35 bg-[#061d15] shadow-[0_28px_80px_rgba(0,0,0,0.55)] aspect-[4/5] flex flex-col items-center justify-center p-10">
                  <img
                    src={GENERAL_MOSQUE_BG}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover opacity-22"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-[#041811]/55 via-[#061e15]/78 to-[#03110c]/96" />
                  <div className="absolute inset-0 bg-islamic-pattern opacity-40" />

                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                    className="absolute w-56 h-56 rounded-full border border-dashed border-[#dfb15b]/30 pointer-events-none"
                  />

                  <motion.img
                    src={MUSLIM_HABIBI_APP_ICON}
                    alt="Muslim Habibi Emblem"
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative z-10 w-40 h-40 sm:w-44 sm:h-44 object-contain drop-shadow-[0_18px_40px_rgba(0,0,0,0.68)]"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />

                  <div className="relative z-10 mt-6 text-center space-y-1">
                    <div className="font-arabic text-lg text-[#fce09b]">أُمَّةٌ وَاحِدَةٌ</div>
                    <div className="text-xs tracking-[0.16em] text-[#dfd9cc]">
                      Global Centre of Unity
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Storytelling Copy */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE_SETTLE }}
              className="lg:col-span-7 space-y-7"
            >
              <div className="space-y-3">
                <span className="text-xs font-medium tracking-[0.2em] text-[#dfb15b]">
                  About Muslim Habibi
                </span>
                <h2
                  className="font-display font-bold text-3xl sm:text-5xl text-[#f8f4ea] tracking-tight leading-[1.08]"
                  style={{ textWrap: 'balance' }}
                >
                  A Quiet Space Built for Everyday Faith
                </h2>
              </div>

              <div className="space-y-4 text-base sm:text-[17px] text-[#dfd9cc] leading-[1.75] max-w-2xl">
                <p>
                  Muslim Habibi was created to gather the essential rhythms of daily worship—local Salah timings, guided Quran reading, Hajj &amp; Umrah preparation, and authentic duas—into one serene sanctuary.
                </p>
                <p>
                  Brought together with ALOHA Group of Companies and Firdaws Charity Organization, it bridges technology and compassion across web browsers and Android phones worldwide so believers never feel far from community.
                </p>
              </div>

              {/* Clean Hairline Pillars (Factual Capabilities Only) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-5 border-t border-[#dfb15b]/20">
                <div className="space-y-1">
                  <div className="font-display font-semibold text-base text-[#fce09b]">
                    ALOHA Group
                  </div>
                  <p className="text-xs text-[#c7d4cd] leading-relaxed">
                    Crafted with precision, innovation, and care for global access.
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="font-display font-semibold text-base text-[#85e3b3]">
                    Firdaws Charity
                  </div>
                  <p className="text-xs text-[#c7d4cd] leading-relaxed">
                    Rooted in empowerment, generosity, and lasting community impact.
                  </p>
                </div>
                <div className="space-y-1">
                  <div className="font-display font-semibold text-base text-[#f8f4ea]">
                    Web &amp; Android
                  </div>
                  <p className="text-xs text-[#c7d4cd] leading-relaxed">
                    Seamless daily worship on habibiweb.netlify.app and Google Play.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="gold-hairline" aria-hidden="true" />
      </div>

      {/* 4. Spoken Story Tour */}
      <CinematicTalkSection onOpenVideoStudio={onOpenVideoStudio} />

      {/* 5. Features & Benefits (Elegant Interactive Cards) */}
      <section id="highlights" className="py-20 sm:py-28 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, ease: EASE_SETTLE }}
            className="space-y-3 max-w-2xl"
          >
            <span className="text-xs font-medium tracking-[0.2em] text-[#dfb15b]">
              Features &amp; Benefits
            </span>
            <h2
              className="font-display font-bold text-3xl sm:text-4xl text-[#f8f4ea] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Inside Muslim Habibi
            </h2>
            <p className="text-sm sm:text-base text-[#d8d4c8] leading-relaxed">
              Essential daily faith tools, designed to stay calm, clear, and effortless.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {APP_HIGHLIGHTS.map((item, idx) => (
              <motion.div
                key={item.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.48, delay: idx * 0.05, ease: EASE_SETTLE }}
                whileHover={{ y: -4 }}
                className="relative overflow-hidden p-7 rounded-2xl bg-[#071e16] border border-[#dfb15b]/16 hover:border-[#dfb15b]/55 transition-colors flex flex-col justify-between gap-7 min-h-[228px] shadow-[0_16px_44px_rgba(0,0,0,0.34)] group"
              >
                <div
                  className="gold-hairline absolute top-0 inset-x-6 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20"
                  aria-hidden="true"
                />
                <img
                  src={item.image}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover opacity-26 group-hover:opacity-38 group-hover:scale-105 transition-all duration-700"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#03100b]/96 via-[#051a12]/84 to-[#061e15]/58" />

                <div className="relative z-10 space-y-3">
                  <span className="font-mono tabular-nums text-xs text-[#fce09b]">{item.num}</span>
                  <h3 className="font-display font-semibold text-xl text-[#f8f4ea]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#dfd9cc] leading-relaxed">{item.description}</p>
                </div>

                {item.num === '06' && appReleases.apk && (
                  <a
                    href={appReleases.apk.downloadUrl}
                    download={appReleases.apk.fileName}
                    className="relative z-10 inline-flex items-center gap-1.5 text-xs font-medium text-[#fce09b] hover:underline w-fit"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download APK (v{appReleases.apk.version})</span>
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. How It Works (Clean Architectural 3-Step Journey) */}
      <section className="py-16 sm:py-24 border-t border-[#dfb15b]/15 bg-[#04140e]/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, ease: EASE_SETTLE }}
            className="space-y-3 max-w-2xl"
          >
            <span className="text-xs font-medium tracking-[0.2em] text-[#dfb15b]">
              How It Works
            </span>
            <h2
              className="font-display font-bold text-3xl sm:text-4xl text-[#f8f4ea] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Three Calm Steps Into Daily Presence
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            {HOW_IT_WORKS_STEPS.map((item, idx) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.48, delay: idx * 0.08, ease: EASE_SETTLE }}
                className="space-y-3.5 pt-6 border-t border-[#dfb15b]/30"
              >
                <span className="font-serif text-3xl font-semibold gold-foil-text">
                  {item.step}
                </span>
                <h3 className="font-display font-semibold text-xl text-[#f8f4ea]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#d8d4c8] leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Consolidated Luxury App Download Hub */}
      <section id="download-app" className="py-20 sm:py-24 border-t border-[#dfb15b]/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.55, ease: EASE_SETTLE }}
            className="glass-sanctuary relative overflow-hidden rounded-3xl p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center shadow-[0_24px_70px_rgba(0,0,0,0.45)]"
          >
            <div className="gold-hairline absolute top-0 inset-x-12" aria-hidden="true" />
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-4">
                <img
                  src={MUSLIM_HABIBI_APP_ICON}
                  alt="Muslim Habibi Icon"
                  className="w-16 h-16 object-contain shrink-0 drop-shadow-md"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#f8f4ea]">
                    Get Muslim Habibi
                  </h2>
                  <p className="text-sm text-[#c7d4cd] mt-0.5">
                    Google Play, direct Android APK/AAB, or instant Web App
                  </p>
                </div>
              </div>

              {appReleases.apk && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#dfd9cc] border-y border-[#dfb15b]/18 py-3">
                  <span>
                    APK{' '}
                    <strong className="font-mono tabular-nums text-[#fce09b]">
                      v{appReleases.apk.version}
                    </strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatBuildSize(appReleases.apk.sizeBytes)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {appReleases.apk.downloadCount} downloads
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                {appReleases.apk ? (
                  <a
                    href={appReleases.apk.downloadUrl}
                    download={appReleases.apk.fileName}
                    onClick={() => sereneAudio.playClickSound()}
                    className="min-h-[46px] px-7 rounded-full bg-gradient-to-r from-[#fce09b] via-[#dfb15b] to-[#d4a44a] hover:brightness-110 text-[#04140e] font-semibold text-sm flex items-center gap-2 transition-all whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download APK</span>
                  </a>
                ) : (
                  <a
                    href={PLAY_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => sereneAudio.playClickSound()}
                    className="min-h-[46px] px-7 rounded-full bg-gradient-to-r from-[#fce09b] via-[#dfb15b] to-[#d4a44a] hover:brightness-110 text-[#04140e] font-semibold text-sm flex items-center gap-2 transition-all whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>Google Play</span>
                  </a>
                )}

                {appReleases.apk && (
                  <a
                    href={PLAY_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[46px] px-5 rounded-full border border-[#dfb15b]/35 hover:border-[#fce09b] text-[#f8f4ea] text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <span>Google Play</span>
                    <ArrowUpRight className="w-3.5 h-3.5 text-[#85e3b3]" />
                  </a>
                )}

                {appReleases.aab && (
                  <a
                    href={appReleases.aab.downloadUrl}
                    download={appReleases.aab.fileName}
                    onClick={() => sereneAudio.playClickSound()}
                    className="min-h-[46px] px-5 rounded-full border border-[#34d399]/40 hover:border-[#85e3b3] text-[#85e3b3] text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>AAB Bundle (v{appReleases.aab.version})</span>
                  </a>
                )}

                <PWAInstallButton />
              </div>
            </div>

            <div className="lg:col-span-5 lg:border-l lg:border-[#dfb15b]/18 lg:pl-10 space-y-4 text-sm text-[#dfd9cc]">
              <div className="flex gap-3">
                <span className="font-mono tabular-nums text-xs text-[#fce09b] pt-0.5">01</span>
                <span>Install from Google Play or download the direct Android APK.</span>
              </div>
              <div className="flex gap-3">
                <span className="font-mono tabular-nums text-xs text-[#fce09b] pt-0.5">02</span>
                <span>Allow browser installation if prompted on your Android phone.</span>
              </div>
              <div className="flex gap-3">
                <span className="font-mono tabular-nums text-xs text-[#fce09b] pt-0.5">03</span>
                <span>Sign in once to lock in your personal 1-month free access code.</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 8. Live App Preview */}
      <section id="live-preview" className="py-16 sm:py-24 border-t border-[#dfb15b]/15">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, ease: EASE_SETTLE }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4"
          >
            <div className="space-y-2">
              <span className="text-xs font-medium tracking-[0.2em] text-[#dfb15b]">
                Interactive Experience
              </span>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#f8f4ea] tracking-tight">
                Live Preview
              </h2>
              <p className="text-sm text-[#c7d4cd]">{LIVE_APP_DISPLAY}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-[#071f17] p-1 rounded-full border border-[#dfb15b]/22">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full transition-colors cursor-pointer ${
                    previewDevice === 'mobile'
                      ? 'bg-[#174030] text-[#fce09b]'
                      : 'text-[#b6c7be] hover:text-[#f8f4ea]'
                  }`}
                  aria-label="Mobile Frame"
                >
                  <Smartphone className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('tablet')}
                  className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full transition-colors cursor-pointer ${
                    previewDevice === 'tablet'
                      ? 'bg-[#174030] text-[#fce09b]'
                      : 'text-[#b6c7be] hover:text-[#f8f4ea]'
                  }`}
                  aria-label="Tablet Frame"
                >
                  <Tablet className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full transition-colors cursor-pointer ${
                    previewDevice === 'desktop'
                      ? 'bg-[#174030] text-[#fce09b]'
                      : 'text-[#b6c7be] hover:text-[#f8f4ea]'
                  }`}
                  aria-label="Desktop Frame"
                >
                  <Monitor className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIframeKey((k) => k + 1)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#dfd9cc] hover:text-[#f8f4ea] hover:bg-[#103628] transition-colors cursor-pointer"
                aria-label="Reload Preview"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenLiveAppModal}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#dfd9cc] hover:text-[#85e3b3] hover:bg-[#103628] transition-colors cursor-pointer"
                aria-label="Fullscreen Preview"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, ease: EASE_SETTLE }}
            className="rounded-3xl bg-[#05150f] border border-[#dfb15b]/20 p-3 sm:p-6 flex items-center justify-center shadow-[0_24px_70px_rgba(0,0,0,0.45)]"
          >
            <div
              className={`h-[500px] sm:h-[600px] transition-all duration-300 rounded-2xl overflow-hidden border border-[#2d5a47] shadow-xl bg-white ${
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
                loading="lazy"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 9. Powerful Closing Call-to-Action & Community Trust */}
      <section className="relative py-24 sm:py-32 border-t border-[#dfb15b]/20 overflow-hidden bg-[#04150f]">
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(223,177,91,0.16)_0%,rgba(6,36,26,0.65)_48%,transparent_75%)] pointer-events-none"
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-islamic-pattern opacity-35 pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.55, ease: EASE_SETTLE }}
          className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-7"
        >
          <img
            src={MUSLIM_HABIBI_APP_ICON}
            alt="Muslim Habibi"
            className="w-16 h-16 mx-auto object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.6)]"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />

          <div className="space-y-3">
            <h2
              className="font-display font-bold text-3xl sm:text-5xl text-[#f8f4ea] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {vipPass ? (
                'Your 1-Month Pass Is Active'
              ) : (
                <>
                  Begin Your{' '}
                  <span className="font-serif italic font-semibold gold-foil-text">
                    Free Month
                  </span>
                </>
              )}
            </h2>
            <p className="text-sm sm:text-lg text-[#dfd9cc] max-w-xl mx-auto leading-relaxed">
              {vipPass ? (
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-[#85e3b3]" />
                  <span>Locked to {vipPass.userEmail}</span>
                </span>
              ) : (
                'Sign in once to receive your unique 30-day access code for both Web and Android, or reach our team directly.'
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={() => {
                sereneAudio.playClickSound();
                onOpenVipModal();
              }}
              className="min-h-[50px] px-8 rounded-full bg-gradient-to-r from-[#fce09b] via-[#dfb15b] to-[#d4a44a] hover:brightness-110 text-[#04140e] text-sm font-semibold inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shadow-[0_12px_32px_rgba(223,177,91,0.3)]"
            >
              <Gift className="w-4 h-4" />
              <span>{vipPass ? vipPass.code : 'Get 1-Month Code'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenInquiryModal('General Inquiry', 'send')}
              className="min-h-[50px] px-7 rounded-full border border-[#dfb15b]/40 hover:border-[#fce09b] text-[#f8f4ea] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              Send Inquiry
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#c7d4cd] pt-2">
            <a
              href={`mailto:${OFFICIAL_INQUIRIES_EMAIL}`}
              className="inline-flex items-center gap-1.5 hover:text-[#fce09b] transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#85e3b3]" />
              <span>{OFFICIAL_INQUIRIES_EMAIL}</span>
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={OFFICIAL_WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#fce09b] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#85e3b3]" />
              <span>WhatsApp</span>
            </a>
          </div>
        </motion.div>
      </section>
    </div>
  );
};
