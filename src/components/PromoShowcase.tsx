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
import { OFFICIAL_INQUIRIES_EMAIL } from '../lib/firebase';
import { OFFICIAL_WHATSAPP_LINK } from './InquiryModal';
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

export const PromoShowcase: React.FC<PromoShowcaseProps> = ({
  vipPass,
  appReleases,
  onOpenVipModal,
  onOpenLiveAppModal,
  onOpenInquiryModal,
}) => {
  const [previewDevice, setPreviewDevice] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');
  const [iframeKey, setIframeKey] = useState<number>(0);

  const formatBuildSize = (bytes: number) =>
    bytes >= 1024 * 1024
      ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
      : `${Math.max(1, Math.round(bytes / 1024))} KB`;

  return (
    <div className="space-y-0">
      {/* 1. Clean Editorial Hero */}
      <section id="overview" className="relative pt-24 pb-14 sm:pt-32 sm:pb-20 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <motion.img
            src={GENERAL_MOSQUE_BG}
            alt=""
            aria-hidden="true"
            initial={{ opacity: 0, scale: 1.05 }}
            animate={{ opacity: 0.35, scale: 1 }}
            transition={{ duration: 1.2, ease: EASE_SETTLE }}
            className="w-full h-full object-cover"
            decoding="async"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#06140f]/75 via-[#071610]/70 to-[#081410]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-4">
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.05, ease: EASE_SETTLE }}
                  className="font-arabic text-2xl sm:text-3xl text-[#fce09b]"
                >
                  بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                </motion.p>
                <motion.h1
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.12, ease: EASE_SETTLE }}
                  className="font-display font-bold tracking-tight text-[#ffffff] leading-[1.06]"
                  style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.75rem)', textWrap: 'balance' }}
                >
                  Uniting Muslims in One Peaceful Sanctuary
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2, ease: EASE_SETTLE }}
                  className="text-base sm:text-lg text-[#d7e5dd] leading-relaxed max-w-lg"
                >
                  Daily prayer times, the Khatam Journey, Hajj &amp; Umrah guidance, and a global Ummah chat on Web and Google Play.
                </motion.p>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.48, delay: 0.28, ease: EASE_SETTLE }}
                className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1"
              >
                <a
                  href={LIVE_APP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sereneAudio.playClickSound()}
                  className="min-h-[48px] px-7 rounded-full bg-[#dfb15b] hover:bg-[#fce09b] text-[#08120e] font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Open Web App</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>

                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sereneAudio.playClickSound()}
                  className="min-h-[48px] px-6 rounded-full border border-[#34d399]/45 hover:border-[#85e3b3] text-[#f5f8f6] font-medium text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4 text-[#85e3b3]" />
                  <span>Google Play</span>
                </a>
              </motion.div>
            </div>

            {/* Official Logo Focal Showcase (Replaces Old Poster Image) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, delay: 0.16, ease: EASE_SETTLE }}
              className="lg:col-span-6"
            >
              <a
                href={LIVE_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sereneAudio.playClickSound()}
                className="group relative block rounded-3xl overflow-hidden border border-[#2d5a47] hover:border-[#dfb15b]/65 bg-[#061812] shadow-2xl transition-colors"
              >
                <div className="relative aspect-[4/3] w-full flex items-center justify-center overflow-hidden">
                  {/* Soft Mosque Texture Backdrop */}
                  <img
                    src={GENERAL_MOSQUE_BG}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover opacity-22 group-hover:opacity-30 group-hover:scale-105 transition-all duration-700"
                    decoding="async"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(223,177,91,0.18)_0%,rgba(6,24,18,0.82)_65%,rgba(4,16,12,0.96)_100%)]" />
                  <div className="absolute inset-0 bg-islamic-pattern opacity-35" />

                  {/* Delicate Animated Orbital Ring */}
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
                    className="absolute w-52 h-52 sm:w-64 sm:h-64 rounded-full border border-dashed border-[#dfb15b]/30 pointer-events-none"
                  />
                  <motion.div
                    animate={{ opacity: [0.35, 0.7, 0.35], scale: [0.95, 1.06, 0.95] }}
                    transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute w-48 h-48 sm:w-60 sm:h-60 rounded-full bg-gradient-to-tr from-[#dfb15b]/25 via-[#34d399]/18 to-transparent blur-3xl pointer-events-none"
                  />

                  {/* User-Provided App Emblem */}
                  <motion.img
                    src={MUSLIM_HABIBI_APP_ICON}
                    alt="Muslim Habibi Emblem"
                    fetchPriority="high"
                    decoding="async"
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative z-10 w-40 h-40 sm:w-52 sm:h-52 object-contain drop-shadow-[0_18px_42px_rgba(0,0,0,0.7)] group-hover:scale-[1.03] transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Quiet Bottom Link Strip */}
                <div className="relative z-10 px-5 py-4 border-t border-[#1e3d30] bg-[#06130e]/90 flex items-center justify-between gap-3">
                  <span className="text-sm font-medium text-[#f5f8f6] truncate">
                    {LIVE_APP_DISPLAY}
                  </span>
                  <ExternalLink className="w-4 h-4 text-[#fce09b] shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </a>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Live Prayer Times */}
      <PrayerTimesWidget />

      {/* 3. Spoken Story Tour */}
      <CinematicTalkSection />

      {/* 4. Focused Highlights (6 Core Features, Clean Editorial Cards) */}
      <section id="highlights" className="py-16 sm:py-24 border-t border-[#1b382c]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, ease: EASE_SETTLE }}
            className="space-y-2 max-w-2xl"
          >
            <h2
              className="font-display font-bold text-2xl sm:text-4xl text-[#f5f8f6] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Inside Muslim Habibi
            </h2>
            <p className="text-sm sm:text-base text-[#cbdcd3] leading-relaxed">
              Essential daily faith tools, designed to stay calm and effortless.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {APP_HIGHLIGHTS.map((item, idx) => (
              <motion.div
                key={item.num}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.45, delay: idx * 0.05, ease: EASE_SETTLE }}
                className="relative overflow-hidden p-6 rounded-2xl bg-[#0b1f18] border border-[#1f4234] hover:border-[#dfb15b]/55 transition-colors flex flex-col justify-between gap-6 min-h-[210px] group"
              >
                <img
                  src={item.image}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover opacity-28 group-hover:opacity-40 transition-opacity duration-500"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06130e]/95 via-[#081a13]/82 to-[#091c15]/55" />

                <div className="relative z-10 space-y-2.5">
                  <span className="font-mono tabular-nums text-xs text-[#fce09b]">{item.num}</span>
                  <h3 className="font-display font-semibold text-lg text-[#ffffff]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#d4e3db] leading-relaxed">{item.description}</p>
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

      {/* 5. Consolidated App Download Hub */}
      <section id="download-app" className="py-16 sm:py-24 border-t border-[#1b382c]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.5, ease: EASE_SETTLE }}
            className="rounded-3xl bg-[#0b1f18]/85 border border-[#224738] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
          >
            <div className="lg:col-span-7 space-y-6">
              <div className="flex items-center gap-4">
                <img
                  src={MUSLIM_HABIBI_APP_ICON}
                  alt="Muslim Habibi Icon"
                  className="w-14 h-14 object-contain shrink-0"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#f5f8f6]">
                    Get Muslim Habibi
                  </h2>
                  <p className="text-sm text-[#9cb5a8] mt-0.5">
                    Google Play, direct Android APK/AAB, or instant Web App
                  </p>
                </div>
              </div>

              {appReleases.apk && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#cbdcd3] border-y border-[#1d3b2f] py-3">
                  <span>
                    APK <strong className="font-mono tabular-nums text-[#fce09b]">v{appReleases.apk.version}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{formatBuildSize(appReleases.apk.sizeBytes)}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{appReleases.apk.downloadCount} downloads</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                {appReleases.apk ? (
                  <a
                    href={appReleases.apk.downloadUrl}
                    download={appReleases.apk.fileName}
                    onClick={() => sereneAudio.playClickSound()}
                    className="min-h-[44px] px-6 rounded-full bg-[#dfb15b] hover:bg-[#fce09b] text-[#08120e] font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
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
                    className="min-h-[44px] px-6 rounded-full bg-[#dfb15b] hover:bg-[#fce09b] text-[#08120e] font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap"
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
                    className="min-h-[44px] px-5 rounded-full border border-[#2d5a47] hover:border-[#85e3b3] text-[#f5f8f6] text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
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
                    className="min-h-[44px] px-5 rounded-full border border-[#34d399]/40 hover:border-[#85e3b3] text-[#85e3b3] text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>AAB Bundle (v{appReleases.aab.version})</span>
                  </a>
                )}

                <PWAInstallButton />
              </div>
            </div>

            {/* Quiet Install Steps */}
            <div className="lg:col-span-5 lg:border-l lg:border-[#1e3d30] lg:pl-10 space-y-4 text-sm text-[#cbdcd3]">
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

      {/* 6. Live App Preview */}
      <section id="live-preview" className="py-16 sm:py-24 border-t border-[#1b382c]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{ duration: 0.45, ease: EASE_SETTLE }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4"
          >
            <div className="space-y-2">
              <h2 className="font-display font-bold text-2xl sm:text-4xl text-[#f5f8f6] tracking-tight">
                Live Preview
              </h2>
              <p className="text-sm text-[#9cb5a8]">{LIVE_APP_DISPLAY}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center bg-[#0b1f18] p-1 rounded-full border border-[#1f4234]">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full transition-colors cursor-pointer ${
                    previewDevice === 'mobile'
                      ? 'bg-[#1b4332] text-[#fce09b]'
                      : 'text-[#9cb5a8] hover:text-[#f5f8f6]'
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
                      ? 'bg-[#1b4332] text-[#fce09b]'
                      : 'text-[#9cb5a8] hover:text-[#f5f8f6]'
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
                      ? 'bg-[#1b4332] text-[#fce09b]'
                      : 'text-[#9cb5a8] hover:text-[#f5f8f6]'
                  }`}
                  aria-label="Desktop Frame"
                >
                  <Monitor className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIframeKey((k) => k + 1)}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#cbdcd3] hover:text-[#ffffff] hover:bg-[#132d23] transition-colors cursor-pointer"
                aria-label="Reload Preview"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenLiveAppModal}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#cbdcd3] hover:text-[#85e3b3] hover:bg-[#132d23] transition-colors cursor-pointer"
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
            className="rounded-3xl bg-[#071510] border border-[#1f4234] p-3 sm:p-6 flex items-center justify-center"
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

      {/* 7. Single Calm VIP Pass & Support Strip */}
      <section className="py-16 sm:py-20 border-t border-[#1b382c]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.5, ease: EASE_SETTLE }}
          className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6"
        >
          <div className="space-y-2">
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#f5f8f6]">
              {vipPass ? 'Your 1-Month Pass Is Active' : 'Claim One Free Month'}
            </h2>
            <p className="text-sm sm:text-base text-[#cbdcd3] max-w-xl mx-auto">
              {vipPass ? (
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#85e3b3]" />
                  <span>Locked to {vipPass.userEmail}</span>
                </span>
              ) : (
                'Sign in once to receive your unique 30-day access code for Web and Android.'
              )}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                sereneAudio.playClickSound();
                onOpenVipModal();
              }}
              className="min-h-[46px] px-7 rounded-full bg-[#dfb15b] hover:bg-[#fce09b] text-[#08120e] text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Gift className="w-4 h-4" />
              <span>{vipPass ? vipPass.code : 'Get 1-Month Code'}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenInquiryModal('General Inquiry', 'send')}
              className="min-h-[46px] px-6 rounded-full border border-[#2d5a47] hover:border-[#85e3b3] text-[#f5f8f6] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              Send Inquiry
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[#9cb5a8] pt-1">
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
