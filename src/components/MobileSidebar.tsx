import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Gift,
  ExternalLink,
  ChevronRight,
  Eye,
  Mail,
  Palette,
  Phone,
  MessageCircle,
  Music,
  Download,
  Lock,
  Compass,
  Film,
  Landmark,
  Smartphone,
  Globe,
  Volume2,
  VolumeX,
  Maximize2,
} from 'lucide-react';
import { VipPass, AppReleasesMap } from '../types';
import {
  PROMO_SECTIONS,
  SectionId,
  MUSLIM_HABIBI_APP_ICON,
  GENERAL_MOSQUE_BG,
  LIVE_APP_URL,
  PLAY_STORE_URL,
  THEME_SONG_YOUTUBE_URL,
} from '../navigation';
import { sereneAudio } from '../utils/audioPlayer';
import { useTheme } from '../context/ThemeContext';
import { OFFICIAL_PHONE_DIAL, OFFICIAL_WHATSAPP_LINK } from './InquiryModal';
import { PWAInstallButton } from './PWAInstallButton';

interface MobileSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  activeSection: SectionId;
  onSelectSection: (sectionId: SectionId) => void;
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  onOpenSplash?: () => void;
  onOpenInquiryModal?: (category?: string, tab?: 'send' | 'inbox') => void;
  onOpenAdmin: () => void;
  vipPass: VipPass | null;
  appReleases: AppReleasesMap;
}

const SECTION_DETAILS: Record<
  SectionId,
  { subtitle: string; icon: React.ComponentType<{ className?: string }> }
> = {
  overview: { subtitle: 'Prayer & Sanctuary', icon: Compass },
  'cinematic-talk': { subtitle: 'Habibi Voice Story', icon: Film },
  highlights: { subtitle: 'Sacred Landmarks', icon: Landmark },
  'download-app': { subtitle: 'Android APK & AAB', icon: Smartphone },
  'live-preview': { subtitle: 'Interactive Web App', icon: Globe },
};

function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export const MobileSidebar: React.FC<MobileSidebarProps> = ({
  isOpen,
  onClose,
  activeSection,
  onSelectSection,
  onOpenVipModal,
  onOpenLiveAppModal,
  onOpenSplash,
  onOpenInquiryModal,
  onOpenAdmin,
  vipPass,
  appReleases,
}) => {
  const { theme, setIsThemeModalOpen } = useTheme();
  const [isAmbientPlaying, setIsAmbientPlaying] = useState<boolean>(() =>
    sereneAudio.getIsPlaying()
  );

  useEffect(() => {
    if (!isOpen) return;
    setIsAmbientPlaying(sereneAudio.getIsPlaying());

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const handleSectionClick = (sectionId: SectionId) => {
    sereneAudio.playClickSound();
    onSelectSection(sectionId);
    onClose();
  };

  const handleToggleAmbient = () => {
    const active = sereneAudio.toggleAmbientSoundscape();
    setIsAmbientPlaying(active);
  };

  const hasReleases = Boolean(appReleases.apk || appReleases.aab);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Muslim Habibi Content Drawer"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Slide-out Sanctuary Drawer */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-y-0 left-0 w-[88vw] max-w-[348px] h-[100dvh] flex flex-col justify-between z-10 shadow-2xl overflow-hidden border-r"
            style={{
              backgroundColor: theme.palette.bgBase,
              borderColor: theme.palette.borderSubtle,
              color: theme.palette.textPrimary,
            }}
          >
            {/* Atmospheric Sacred Header Banner */}
            <div
              className="relative shrink-0 overflow-hidden border-b"
              style={{ borderColor: theme.palette.borderSubtle }}
            >
              {/* Subtle Sanctuary Artwork Veil */}
              <img
                src={GENERAL_MOSQUE_BG}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover opacity-25 scale-105 pointer-events-none"
                referrerPolicy="no-referrer"
              />
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `linear-gradient(160deg, ${theme.palette.bgSurface}d9 0%, ${theme.palette.bgBase}f2 85%)`,
                }}
              />
              <div className="absolute inset-0 bg-islamic-pattern opacity-45 pointer-events-none" />

              <div className="relative p-4 space-y-3.5 pt-[max(1rem,env(safe-area-inset-top))]">
                {/* Top Brand & Close Row */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-2xl overflow-hidden border shrink-0 shadow-md"
                      style={{ borderColor: `${theme.palette.secondary}70` }}
                    >
                      <img
                        src={MUSLIM_HABIBI_APP_ICON}
                        alt="Muslim Habibi"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="min-w-0">
                      <div
                        className="font-display font-bold text-base tracking-tight truncate"
                        style={{ color: theme.palette.textPrimary }}
                      >
                        Muslim Habibi
                      </div>
                      <div
                        className="flex items-center gap-1.5 text-xs truncate"
                        style={{ color: theme.palette.textSecondary }}
                      >
                        <span className="font-arabic text-[13px]" style={{ color: theme.palette.secondary }}>
                          السلام عليكم
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">Sanctuary Menu</span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sereneAudio.playClickSound();
                      onClose();
                    }}
                    className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer shrink-0 active:scale-95"
                    style={{
                      backgroundColor: `${theme.palette.bgBase}cc`,
                      borderColor: theme.palette.borderSubtle,
                      color: theme.palette.textSecondary,
                    }}
                    aria-label="Close menu"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Integrated 1-Month Free VIP Pass Banner */}
                <button
                  type="button"
                  onClick={() => {
                    sereneAudio.playClickSound();
                    onClose();
                    onOpenVipModal();
                  }}
                  className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-[#dfb15b] via-[#e9c476] to-[#d4af37] text-[#08120e] flex items-center justify-between gap-2 shadow-md shadow-black/25 cursor-pointer active:scale-[0.99] transition-transform"
                >
                  <div className="flex items-center gap-2.5 min-w-0 text-left">
                    <div className="w-7 h-7 rounded-lg bg-[#08120e]/12 flex items-center justify-center shrink-0">
                      <Gift className="w-4 h-4 text-[#08120e]" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold leading-tight truncate">
                        {vipPass ? 'VIP Access Unlocked' : 'Claim 1-Month Free Pass'}
                      </div>
                      <div className="text-[11px] font-medium text-[#08120e]/80 truncate font-mono tabular-nums">
                        {vipPass ? `Code: ${vipPass.code}` : 'Complimentary Sanctuary Code'}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 shrink-0 text-[#08120e]" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-4 space-y-5">
              {/* Section 1: Editorial Page Sections */}
              <section aria-label="Sanctuary Sections" className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <h2
                    className="text-xs font-semibold tracking-wide"
                    style={{ color: theme.palette.textSecondary }}
                  >
                    Sanctuary Sections
                  </h2>
                  <span
                    className="text-[11px] font-mono tabular-nums"
                    style={{ color: theme.palette.textSecondary }}
                  >
                    01 – 05
                  </span>
                </div>

                <div className="space-y-1.5">
                  {PROMO_SECTIONS.map((sec, idx) => {
                    const isActive = activeSection === sec.id;
                    const meta = SECTION_DETAILS[sec.id];
                    const SectionIcon = meta.icon;

                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => handleSectionClick(sec.id)}
                        className="w-full min-h-[52px] flex items-center justify-between gap-3 px-3 py-2 rounded-2xl border transition-all duration-150 text-left cursor-pointer active:scale-[0.99]"
                        style={{
                          backgroundColor: isActive
                            ? theme.palette.bgSurface
                            : `${theme.palette.bgSurface}66`,
                          borderColor: isActive
                            ? theme.palette.borderActive
                            : theme.palette.borderSubtle,
                        }}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-colors"
                            style={{
                              backgroundColor: isActive
                                ? `${theme.palette.primary}1f`
                                : theme.palette.bgBase,
                              borderColor: isActive
                                ? `${theme.palette.primary}55`
                                : theme.palette.borderSubtle,
                              color: isActive
                                ? theme.palette.primary
                                : theme.palette.secondary,
                            }}
                          >
                            <SectionIcon className="w-4 h-4" />
                          </div>

                          <div className="min-w-0">
                            <div
                              className="text-sm font-semibold leading-snug truncate"
                              style={{ color: theme.palette.textPrimary }}
                            >
                              {sec.label}
                            </div>
                            <div
                              className="text-[11px] leading-tight truncate"
                              style={{ color: theme.palette.textSecondary }}
                            >
                              {meta.subtitle}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className="font-mono text-[11px] tabular-nums"
                            style={{
                              color: isActive
                                ? theme.palette.primary
                                : theme.palette.textSecondary,
                            }}
                          >
                            0{idx + 1}
                          </span>
                          <ChevronRight
                            className="w-4 h-4"
                            style={{
                              color: isActive
                                ? theme.palette.primary
                                : theme.palette.textSecondary,
                            }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              <div
                className="h-px w-full"
                style={{ backgroundColor: theme.palette.borderSubtle }}
              />

              {/* Section 2: Quick Sanctuary Controls (2x2 Tactile Grid) */}
              <section aria-label="Sanctuary Controls" className="space-y-2.5">
                <h2
                  className="px-1 text-xs font-semibold tracking-wide"
                  style={{ color: theme.palette.textSecondary }}
                >
                  Experience &amp; Support
                </h2>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      sereneAudio.playClickSound();
                      onClose();
                      setIsThemeModalOpen(true);
                    }}
                    className="min-h-[68px] p-3 rounded-2xl border flex flex-col items-start justify-between gap-2 text-left cursor-pointer transition-colors active:scale-[0.98]"
                    style={{
                      backgroundColor: theme.palette.bgSurface,
                      borderColor: theme.palette.borderSubtle,
                    }}
                  >
                    <div className="flex items-center justify-between w-full">
                      <Palette
                        className="w-4 h-4"
                        style={{ color: theme.palette.primary }}
                      />
                      <ChevronRight
                        className="w-3.5 h-3.5"
                        style={{ color: theme.palette.textSecondary }}
                      />
                    </div>
                    <div className="w-full min-w-0">
                      <div
                        className="text-xs font-semibold truncate"
                        style={{ color: theme.palette.textPrimary }}
                      >
                        Theme
                      </div>
                      <div
                        className="text-[11px] truncate"
                        style={{ color: theme.palette.textSecondary }}
                      >
                        {theme.shortName}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggleAmbient}
                    className="min-h-[68px] p-3 rounded-2xl border flex flex-col items-start justify-between gap-2 text-left cursor-pointer transition-colors active:scale-[0.98]"
                    style={{
                      backgroundColor: theme.palette.bgSurface,
                      borderColor: isAmbientPlaying
                        ? theme.palette.borderActive
                        : theme.palette.borderSubtle,
                    }}
                  >
                    <div className="flex items-center justify-between w-full">
                      {isAmbientPlaying ? (
                        <Volume2
                          className="w-4 h-4"
                          style={{ color: theme.palette.primary }}
                        />
                      ) : (
                        <VolumeX
                          className="w-4 h-4"
                          style={{ color: theme.palette.textSecondary }}
                        />
                      )}
                      <span
                        className="text-[11px] font-medium"
                        style={{
                          color: isAmbientPlaying
                            ? theme.palette.primary
                            : theme.palette.textSecondary,
                        }}
                      >
                        {isAmbientPlaying ? 'On' : 'Off'}
                      </span>
                    </div>
                    <div className="w-full min-w-0">
                      <div
                        className="text-xs font-semibold truncate"
                        style={{ color: theme.palette.textPrimary }}
                      >
                        Soundscape
                      </div>
                      <div
                        className="text-[11px] truncate"
                        style={{ color: theme.palette.textSecondary }}
                      >
                        Serene Harmony
                      </div>
                    </div>
                  </button>

                  {onOpenSplash && (
                    <button
                      type="button"
                      onClick={() => {
                        sereneAudio.playClickSound();
                        onClose();
                        onOpenSplash();
                      }}
                      className="min-h-[68px] p-3 rounded-2xl border flex flex-col items-start justify-between gap-2 text-left cursor-pointer transition-colors active:scale-[0.98]"
                      style={{
                        backgroundColor: theme.palette.bgSurface,
                        borderColor: theme.palette.borderSubtle,
                      }}
                    >
                      <div className="flex items-center justify-between w-full">
                        <Eye
                          className="w-4 h-4"
                          style={{ color: theme.palette.secondary }}
                        />
                        <ChevronRight
                          className="w-3.5 h-3.5"
                          style={{ color: theme.palette.textSecondary }}
                        />
                      </div>
                      <div className="w-full min-w-0">
                        <div
                          className="text-xs font-semibold truncate"
                          style={{ color: theme.palette.textPrimary }}
                        >
                          Welcome Intro
                        </div>
                        <div
                          className="text-[11px] truncate"
                          style={{ color: theme.palette.textSecondary }}
                        >
                          Replay Splash
                        </div>
                      </div>
                    </button>
                  )}

                  {onOpenInquiryModal && (
                    <button
                      type="button"
                      onClick={() => {
                        sereneAudio.playClickSound();
                        onClose();
                        onOpenInquiryModal('General Inquiry');
                      }}
                      className="min-h-[68px] p-3 rounded-2xl border flex flex-col items-start justify-between gap-2 text-left cursor-pointer transition-colors active:scale-[0.98]"
                      style={{
                        backgroundColor: theme.palette.bgSurface,
                        borderColor: theme.palette.borderSubtle,
                      }}
                    >
                      <div className="flex items-center justify-between w-full">
                        <Mail
                          className="w-4 h-4"
                          style={{ color: theme.palette.primary }}
                        />
                        <ChevronRight
                          className="w-3.5 h-3.5"
                          style={{ color: theme.palette.textSecondary }}
                        />
                      </div>
                      <div className="w-full min-w-0">
                        <div
                          className="text-xs font-semibold truncate"
                          style={{ color: theme.palette.textPrimary }}
                        >
                          Inquiries
                        </div>
                        <div
                          className="text-[11px] truncate"
                          style={{ color: theme.palette.textSecondary }}
                        >
                          Message &amp; Help
                        </div>
                      </div>
                    </button>
                  )}
                </div>

                {/* Theme Song Link Card */}
                <a
                  href={THEME_SONG_YOUTUBE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sereneAudio.playClickSound()}
                  className="w-full min-h-[50px] px-3.5 py-2.5 rounded-2xl border flex items-center justify-between gap-3 transition-colors"
                  style={{
                    backgroundColor: theme.palette.bgSurface,
                    borderColor: theme.palette.borderSubtle,
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
                      style={{
                        backgroundColor: `${theme.palette.secondary}18`,
                        borderColor: `${theme.palette.secondary}45`,
                        color: theme.palette.secondary,
                      }}
                    >
                      <Music className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div
                        className="text-xs font-semibold truncate"
                        style={{ color: theme.palette.textPrimary }}
                      >
                        Official Theme Song
                      </div>
                      <div
                        className="text-[11px] truncate"
                        style={{ color: theme.palette.textSecondary }}
                      >
                        YouTube · Listen Now
                      </div>
                    </div>
                  </div>
                  <ExternalLink
                    className="w-4 h-4 shrink-0"
                    style={{ color: theme.palette.primary }}
                  />
                </a>

                {/* Direct Call & WhatsApp */}
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={`tel:${OFFICIAL_PHONE_DIAL}`}
                    onClick={() => sereneAudio.playClickSound()}
                    className="min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-colors"
                    style={{
                      backgroundColor: theme.palette.bgSurface,
                      borderColor: theme.palette.borderSubtle,
                      color: theme.palette.secondary,
                    }}
                  >
                    <Phone className="w-3.5 h-3.5 shrink-0" />
                    <span>Call Direct</span>
                  </a>
                  <a
                    href={OFFICIAL_WHATSAPP_LINK}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => sereneAudio.playClickSound()}
                    className="min-h-[44px] px-3 py-2 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 transition-colors"
                    style={{
                      backgroundColor: theme.palette.bgSurface,
                      borderColor: theme.palette.borderSubtle,
                      color: theme.palette.primary,
                    }}
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </section>

              <div
                className="h-px w-full"
                style={{ backgroundColor: theme.palette.borderSubtle }}
              />

              {/* Section 3: App Downloads & PWA */}
              <section aria-label="App Downloads" className="space-y-2.5">
                <h2
                  className="px-1 text-xs font-semibold tracking-wide"
                  style={{ color: theme.palette.textSecondary }}
                >
                  Get the App
                </h2>

                <div className="space-y-2">
                  <PWAInstallButton className="w-full justify-between" />

                  <a
                    href={PLAY_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => sereneAudio.playClickSound()}
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs font-semibold transition-colors"
                    style={{
                      backgroundColor: theme.palette.bgSurface,
                      borderColor: theme.palette.borderSubtle,
                      color: theme.palette.highlight,
                    }}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Smartphone className="w-4 h-4 shrink-0" />
                      <span className="truncate">Google Play Store</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>

                  {hasReleases && (
                    <div className="space-y-2">
                      {appReleases.apk && (
                        <a
                          href={appReleases.apk.downloadUrl}
                          download={appReleases.apk.fileName}
                          onClick={() => sereneAudio.playClickSound()}
                          className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs font-semibold transition-colors"
                          style={{
                            backgroundColor: theme.palette.bgSurface,
                            borderColor: `${theme.palette.secondary}66`,
                            color: theme.palette.secondary,
                          }}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Download className="w-4 h-4 shrink-0" />
                            <span className="truncate">Download Android APK</span>
                          </span>
                          <span className="font-mono text-[11px] tabular-nums shrink-0 opacity-90">
                            v{appReleases.apk.version}
                            {formatFileSize(appReleases.apk.sizeBytes)
                              ? ` · ${formatFileSize(appReleases.apk.sizeBytes)}`
                              : ''}
                          </span>
                        </a>
                      )}

                      {appReleases.aab && (
                        <a
                          href={appReleases.aab.downloadUrl}
                          download={appReleases.aab.fileName}
                          onClick={() => sereneAudio.playClickSound()}
                          className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs font-semibold transition-colors"
                          style={{
                            backgroundColor: theme.palette.bgSurface,
                            borderColor: `${theme.palette.primary}55`,
                            color: theme.palette.highlight,
                          }}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Download className="w-4 h-4 shrink-0" />
                            <span className="truncate">Download Play Bundle (AAB)</span>
                          </span>
                          <span className="font-mono text-[11px] tabular-nums shrink-0 opacity-90">
                            v{appReleases.aab.version}
                            {formatFileSize(appReleases.aab.sizeBytes)
                              ? ` · ${formatFileSize(appReleases.aab.sizeBytes)}`
                              : ''}
                          </span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Compact Thumb-Zone Footer Dock */}
            <div
              className="shrink-0 px-4 pt-3 border-t backdrop-blur-xl space-y-2 pb-[max(0.875rem,env(safe-area-inset-bottom))]"
              style={{
                backgroundColor: `${theme.palette.bgBase}f2`,
                borderColor: theme.palette.borderSubtle,
              }}
            >
              <a
                href={LIVE_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sereneAudio.playClickSound()}
                className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#d4af37] hover:from-[#fce09b] hover:to-[#dfb15b] text-[#08120e] text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-black/25 transition-all whitespace-nowrap"
              >
                <span>Open Live Web App</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sereneAudio.playClickSound();
                    onClose();
                    onOpenLiveAppModal();
                  }}
                  className="flex-1 min-h-[44px] py-2 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
                  style={{
                    backgroundColor: theme.palette.bgSurface,
                    borderColor: theme.palette.borderSubtle,
                    color: theme.palette.textPrimary,
                  }}
                >
                  <Maximize2
                    className="w-3.5 h-3.5 shrink-0"
                    style={{ color: theme.palette.primary }}
                  />
                  <span>Fullscreen Preview</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sereneAudio.playClickSound();
                    onClose();
                    onOpenAdmin();
                  }}
                  aria-label="Owner Console Access"
                  title="Owner Console Access"
                  className="min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center cursor-pointer transition-colors shrink-0"
                  style={{
                    backgroundColor: theme.palette.bgSurface,
                    borderColor: theme.palette.borderSubtle,
                    color: theme.palette.textSecondary,
                  }}
                >
                  <Lock className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};
