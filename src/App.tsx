import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { MotionConfig } from 'motion/react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { CinemaProvider } from './context/CinemaContext';
import { ThemeSongProvider, useThemeSong } from './context/ThemeSongContext';
import { Navbar } from './components/Navbar';
import { PromoShowcase } from './components/PromoShowcase';
import { ThemeSongPlayer } from './components/ThemeSongPlayer';
import { Footer } from './components/Footer';
import { MobileSidebar } from './components/MobileSidebar';
import { AlohaSplashScreen } from './components/AlohaSplashScreen';
import type { AdminSession, AdminPageId } from './components/AdminDashboardPage';
import { VipPass, AppReleasesMap } from './types';
import { getSavedVipPass } from './utils/vipPass';
import { SectionId, GENERAL_MOSQUE_BG } from './navigation';
import { logSiteVisitToFirestore } from './lib/firebase';
import { OfflineIndicator } from './components/OfflineIndicator';

const AdminDashboardPage = lazy(() =>
  import('./components/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const VideoStudioPage = lazy(() =>
  import('./components/VideoStudioPage').then((m) => ({ default: m.VideoStudioPage }))
);
const VipRewardModal = lazy(() =>
  import('./components/VipRewardModal').then((m) => ({ default: m.VipRewardModal }))
);
const LiveAppEmbedModal = lazy(() =>
  import('./components/LiveAppEmbedModal').then((m) => ({ default: m.LiveAppEmbedModal }))
);
const InquiryModal = lazy(() =>
  import('./components/InquiryModal').then((m) => ({ default: m.InquiryModal }))
);
const ThemeSelectorModal = lazy(() =>
  import('./components/ThemeSelectorModal').then((m) => ({ default: m.ThemeSelectorModal }))
);

const VISITOR_TAG_STORAGE_KEY = 'muslim_habibi_visitor_tag';
const SESSION_VISIT_KEY = 'muslim_habibi_session_visit_logged';

function getOrCreateVisitorTag(): string {
  try {
    const existing = localStorage.getItem(VISITOR_TAG_STORAGE_KEY);
    if (existing) return existing;
    const tag = `mh-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(VISITOR_TAG_STORAGE_KEY, tag);
    return tag;
  } catch {
    return `mh-${Math.random().toString(36).slice(2, 10)}`;
  }
}

function parseAdminHash(hash: string): { isAdmin: boolean; page: AdminPageId } {
  const clean = hash.toLowerCase();
  if (clean === '#admin' || clean === '#admin/') {
    return { isAdmin: true, page: 'overview' };
  }
  if (clean === '#admin/vip') {
    return { isAdmin: true, page: 'vip' };
  }
  if (clean === '#admin/releases') {
    return { isAdmin: true, page: 'releases' };
  }
  if (clean === '#admin/inquiries') {
    return { isAdmin: true, page: 'inquiries' };
  }
  if (clean.startsWith('#admin/')) {
    return { isAdmin: true, page: 'overview' };
  }
  return { isAdmin: false, page: 'overview' };
}

function isVideoStudioHash(hash: string): boolean {
  const clean = hash.toLowerCase();
  return clean === '#video-studio' || clean === '#video-studio/';
}

interface AppContentProps {
  isSplashOpen: boolean;
  setIsSplashOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

function AppContent({ isSplashOpen, setIsSplashOpen }: AppContentProps) {
  const { theme, isCelestialSparklesEnabled } = useTheme();
  const { startThemeAndStory } = useThemeSong();
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [vipPass, setVipPass] = useState<VipPass | null>(null);
  const [isVipModalOpen, setIsVipModalOpen] = useState<boolean>(false);
  const [isLiveAppModalOpen, setIsLiveAppModalOpen] = useState<boolean>(false);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState<boolean>(false);
  const [inquiryCategory, setInquiryCategory] = useState<string>('General Inquiry');
  const [inquiryTab, setInquiryTab] = useState<'send' | 'inbox'>('send');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [splashAutoDismiss, setSplashAutoDismiss] = useState<boolean>(true);

  const initialRoute =
    typeof window !== 'undefined'
      ? parseAdminHash(window.location.hash)
      : { isAdmin: false, page: 'overview' as AdminPageId };
  const [isAdminView, setIsAdminView] = useState<boolean>(initialRoute.isAdmin);
  const [isVideoStudioView, setIsVideoStudioView] = useState<boolean>(() =>
    typeof window !== 'undefined' ? isVideoStudioHash(window.location.hash) : false
  );
  const [adminPage, setAdminPage] = useState<AdminPageId>(initialRoute.page);
  const [adminSession, setAdminSession] = useState<AdminSession | null>(null);
  const [appReleases, setAppReleases] = useState<AppReleasesMap>({ apk: null, aab: null });

  const refreshReleases = useCallback(async () => {
    try {
      const res = await fetch('/api/app-release/latest');
      if (!res.ok) return;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return;
      const data = (await res.json()) as AppReleasesMap;
      setAppReleases({
        apk: data.apk || null,
        aab: data.aab || null,
      });
    } catch {
      // Gracefully ignore when offline or restarting
    }
  }, []);

  useEffect(() => {
    const saved = getSavedVipPass();
    if (saved) {
      setVipPass(saved);
    }
    refreshReleases();
  }, [refreshReleases]);

  // Log real public site visit once per session (deferred so first paint stays instant)
  useEffect(() => {
    if (isAdminView) return;
    try {
      if (sessionStorage.getItem(SESSION_VISIT_KEY)) return;
      sessionStorage.setItem(SESSION_VISIT_KEY, '1');
    } catch {}

    const timer = setTimeout(() => {
      const device: 'mobile' | 'desktop' =
        typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'desktop';
      const referrer =
        typeof document !== 'undefined' && document.referrer
          ? document.referrer
          : 'Direct';
      const visitorId = getOrCreateVisitorTag();
      const initialSection = window.location.hash.replace('#', '') || 'overview';

      fetch('/api/visits/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'visit',
          page: initialSection,
          device,
          referrer,
          visitorId,
        }),
      }).catch(() => {});

      logSiteVisitToFirestore({
        page: initialSection,
        device,
        referrer,
        visitorTag: visitorId,
      }).catch(() => {});
    }, 1500);

    return () => clearTimeout(timer);
  }, [isAdminView]);

  const openAdminPage = useCallback(
    (page: AdminPageId = 'overview') => {
      setIsSplashOpen(false);
      setAdminPage(page);
      setIsAdminView(true);
      const nextHash = page === 'overview' ? '#admin' : `#admin/${page}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(
          null,
          '',
          window.location.pathname + window.location.search + nextHash
        );
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [setIsSplashOpen]
  );

  const exitAdminPage = useCallback(() => {
    setIsAdminView(false);
    if (window.location.hash.toLowerCase().startsWith('#admin')) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const openVideoStudioPage = useCallback(() => {
    setIsSplashOpen(false);
    setIsAdminView(false);
    setIsVideoStudioView(true);
    if (window.location.hash.toLowerCase() !== '#video-studio') {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search + '#video-studio'
      );
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [setIsSplashOpen]);

  const exitVideoStudioPage = useCallback(() => {
    setIsVideoStudioView(false);
    if (isVideoStudioHash(window.location.hash)) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
    setTimeout(() => {
      const el = document.getElementById('cinematic-talk');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }, 60);
  }, []);

  // Discreet owner access via #admin hash or Ctrl+Shift+A / Cmd+Shift+A, plus #video-studio route
  useEffect(() => {
    const syncHash = () => {
      const parsed = parseAdminHash(window.location.hash);
      if (parsed.isAdmin) {
        setIsSplashOpen(false);
        setIsVideoStudioView(false);
        setAdminPage(parsed.page);
        setIsAdminView(true);
      } else if (isVideoStudioHash(window.location.hash)) {
        setIsSplashOpen(false);
        setIsAdminView(false);
        setIsVideoStudioView(true);
      } else {
        setIsAdminView(false);
        setIsVideoStudioView(false);
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        openAdminPage('overview');
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('hashchange', syncHash);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openAdminPage, setIsSplashOpen]);

  const handleSelectSection = (sectionId: SectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    const device: 'mobile' | 'desktop' =
      typeof window !== 'undefined' && window.innerWidth < 768 ? 'mobile' : 'desktop';
    fetch('/api/visits/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'section',
        page: sectionId,
        device,
      }),
    }).catch(() => {});
  };

  const handlePassGenerated = (newPass: VipPass | null) => {
    setVipPass(newPass);
  };

  const handleOpenInquiry = (
    category: string = 'General Inquiry',
    tab: 'send' | 'inbox' = 'send'
  ) => {
    setInquiryCategory(category);
    setInquiryTab(tab);
    setIsInquiryModalOpen(true);
  };

  const handleReopenSplash = () => {
    setSplashAutoDismiss(false);
    setIsSplashOpen(true);
  };

  // Full-Page Admin System
  if (isAdminView) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#06110d] text-[#f5f8f6] flex items-center justify-center text-sm font-medium">
            Loading Owner Portal…
          </div>
        }
      >
        <AdminDashboardPage
          session={adminSession}
          onSessionChange={setAdminSession}
          appReleases={appReleases}
          onReleasesChanged={refreshReleases}
          initialPage={adminPage}
          onNavigatePage={(page) => {
            setAdminPage(page);
            const nextHash = page === 'overview' ? '#admin' : `#admin/${page}`;
            window.history.replaceState(
              null,
              '',
              window.location.pathname + window.location.search + nextHash
            );
          }}
          onExitAdmin={exitAdminPage}
          onAccountsReset={() => setVipPass(null)}
        />
      </Suspense>
    );
  }

  // Dedicated Full-Page Story Video Studio (#video-studio)
  if (isVideoStudioView) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#04140e] text-[#f5f8f6] flex items-center justify-center text-sm font-medium">
            Loading Story Video Studio…
          </div>
        }
      >
        <VideoStudioPage onExit={exitVideoStudioPage} />
      </Suspense>
    );
  }

  return (
    <div
      className="min-h-screen font-body flex flex-col transition-colors duration-300 relative overflow-x-hidden"
      style={{
        backgroundColor: theme.palette.bgBase,
        color: theme.palette.textPrimary,
      }}
    >
      {/* General Sacred Background Image (Al-Masjid an-Nabawi) + Light Translucent Emerald Scrim */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <img
          src={GENERAL_MOSQUE_BG}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover opacity-[0.38] scale-[1.03]"
          decoding="async"
          referrerPolicy="no-referrer"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, ${theme.palette.bgBase}78 0%, ${theme.palette.bgBase}8C 52%, ${theme.palette.bgBase}B8 100%)`,
          }}
        />
        <div
          className="absolute -top-40 left-1/4 w-[520px] h-[520px] rounded-full blur-[140px] opacity-25"
          style={{ backgroundColor: theme.palette.ambientOrb1 }}
        />
        <div
          className="absolute bottom-0 right-1/4 w-[460px] h-[460px] rounded-full blur-[140px] opacity-20"
          style={{ backgroundColor: theme.palette.ambientOrb2 }}
        />
        {isCelestialSparklesEnabled && (
          <div className="absolute inset-0 bg-islamic-pattern opacity-45" />
        )}
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Single Unified Emerald & Gold Splash Screen */}
        <AlohaSplashScreen
          isOpen={isSplashOpen}
          onClose={() => setIsSplashOpen(false)}
          onEnterExperience={startThemeAndStory}
          autoDismiss={splashAutoDismiss}
          onOpenInquiry={handleOpenInquiry}
          onOpenLiveApp={() => {
            setIsSplashOpen(false);
            setIsLiveAppModalOpen(true);
          }}
        />

        {/* Streamlined Top Navigation */}
        <Navbar
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />

        {/* Mobile Drawer */}
        <MobileSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          activeSection={activeSection}
          onSelectSection={handleSelectSection}
          onOpenVipModal={() => setIsVipModalOpen(true)}
          onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
          onOpenInquiryModal={handleOpenInquiry}
          onOpenSplash={handleReopenSplash}
          onOpenAdmin={() => openAdminPage('overview')}
          vipPass={vipPass}
          appReleases={appReleases}
        />

        {/* Promotional Showcase Main Content */}
        <main className="flex-1">
          <PromoShowcase
            vipPass={vipPass}
            appReleases={appReleases}
            onOpenVipModal={() => setIsVipModalOpen(true)}
            onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
            onOpenInquiryModal={handleOpenInquiry}
            onOpenSplash={handleReopenSplash}
            onOpenVideoStudio={openVideoStudioPage}
          />
        </main>

        {/* Footer */}
        <Footer
          onOpenVipModal={() => setIsVipModalOpen(true)}
          onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
          onOpenInquiryModal={handleOpenInquiry}
          onOpenSplash={handleReopenSplash}
          onSelectSection={handleSelectSection}
          appReleases={appReleases}
          onOpenAdmin={() => openAdminPage('overview')}
        />

        {/* Theme Song & Serene Soundscape Audio Dock */}
        <ThemeSongPlayer isSplashOpen={isSplashOpen} />
        <OfflineIndicator />

        {/* Modals (lazy-loaded on demand) */}
        <Suspense fallback={null}>
          <ThemeSelectorModal />

          {isInquiryModalOpen && (
            <InquiryModal
              isOpen={isInquiryModalOpen}
              onClose={() => setIsInquiryModalOpen(false)}
              initialCategory={inquiryCategory}
              initialTab={inquiryTab}
            />
          )}

          {isVipModalOpen && (
            <VipRewardModal
              isOpen={isVipModalOpen}
              onClose={() => setIsVipModalOpen(false)}
              vipPass={vipPass}
              onPassGenerated={handlePassGenerated}
              onOpenLiveAppModal={() => {
                setIsVipModalOpen(false);
                setIsLiveAppModalOpen(true);
              }}
            />
          )}

          {isLiveAppModalOpen && (
            <LiveAppEmbedModal
              isOpen={isLiveAppModalOpen}
              onClose={() => setIsLiveAppModalOpen(false)}
              vipPass={vipPass}
            />
          )}
        </Suspense>
      </div>
    </div>
  );
}

const SPLASH_SEEN_SESSION_KEY = 'muslim_habibi_splash_seen';

export default function App() {
  const [isSplashOpen, setIsSplashOpen] = useState<boolean>(() => {
    try {
      const h = window.location.hash.toLowerCase();
      if (h.startsWith('#admin') || h === '#video-studio' || h === '#video-studio/') return false;
      return sessionStorage.getItem(SPLASH_SEEN_SESSION_KEY) !== '1';
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!isSplashOpen) {
      try {
        sessionStorage.setItem(SPLASH_SEEN_SESSION_KEY, '1');
      } catch {
        // Ignore storage errors
      }
    }
  }, [isSplashOpen]);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <CinemaProvider isSplashOpen={isSplashOpen}>
          <ThemeSongProvider isSplashOpen={isSplashOpen}>
            <AppContent
              isSplashOpen={isSplashOpen}
              setIsSplashOpen={setIsSplashOpen}
            />
          </ThemeSongProvider>
        </CinemaProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
