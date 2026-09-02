import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { CinemaProvider } from './context/CinemaContext';
import { Navbar } from './components/Navbar';
import { PageHeroBanner } from './components/PageHeroBanner';
import { HomeHubOverview } from './components/HomeHubOverview';
import { HeroCinematic } from './components/HeroCinematic';
import { DailyWisdom } from './components/DailyWisdom';
import { AlohaSanctuaryTheme } from './components/AlohaSanctuaryTheme';
import { CinematicVideoSection } from './components/CinematicVideoSection';
import { FloatingCinemaWidget } from './components/FloatingCinemaWidget';
import { PrayerTimesSection } from './components/PrayerTimesSection';
import { QiblaFinderSection } from './components/QiblaFinderSection';
import { QuranHadithDuaSection } from './components/QuranHadithDuaSection';
import { NoorTalkSection } from './components/NoorTalkSection';
import { MarketplaceSection } from './components/MarketplaceSection';
import { CommunityForumsSection } from './components/CommunityForumsSection';
import { AppWishlistCommentsSection } from './components/AppWishlistCommentsSection';
import { FirdawsCharitySection } from './components/FirdawsCharitySection';
import { Footer } from './components/Footer';
import { VipRewardModal } from './components/VipRewardModal';
import { LiveAppEmbedModal } from './components/LiveAppEmbedModal';
import { InquiryModal } from './components/InquiryModal';
import { ThemeSelectorModal } from './components/ThemeSelectorModal';
import { ThemeSongPlayer } from './components/ThemeSongPlayer';
import { MobileSidebar } from './components/MobileSidebar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { AlohaSplashScreen } from './components/AlohaSplashScreen';
import { VipPass } from './types';
import { getSavedVipPass } from './utils/vipPass';
import { APP_PAGES, PageId } from './navigation';

function AppContent() {
  const { theme, isCelestialSparklesEnabled } = useTheme();
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [vipPass, setVipPass] = useState<VipPass | null>(null);
  const [isVipModalOpen, setIsVipModalOpen] = useState<boolean>(false);
  const [isLiveAppModalOpen, setIsLiveAppModalOpen] = useState<boolean>(false);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState<boolean>(false);
  const [inquiryCategory, setInquiryCategory] = useState<string>('General Inquiry');
  const [inquiryTab, setInquiryTab] = useState<'send' | 'inbox'>('send');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isSplashOpen, setIsSplashOpen] = useState<boolean>(true); // Initial splash screen

  useEffect(() => {
    const saved = getSavedVipPass();
    if (saved) {
      setVipPass(saved);
    }
  }, []);

  // Listen to hash changes if user navigated via browser URL
  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash && hash in APP_PAGES) {
      setCurrentPage(hash as PageId);
    }
  }, []);

  const handleSelectPage = (pageId: PageId) => {
    setCurrentPage(pageId);
    window.location.hash = pageId;
  };

  const handlePassGenerated = (newPass: VipPass) => {
    setVipPass(newPass);
  };

  const handleOpenInquiry = (category: string = 'General Inquiry', tab: 'send' | 'inbox' = 'send') => {
    setInquiryCategory(category);
    setInquiryTab(tab);
    setIsInquiryModalOpen(true);
  };

  const currentMeta = APP_PAGES[currentPage];

  return (
    <div 
      className="min-h-screen font-body flex flex-col pb-16 lg:pb-0 transition-colors duration-500 relative"
      style={{
        backgroundColor: theme.palette.bgBase,
        color: theme.palette.textPrimary,
      }}
    >
      
      {/* Dynamic Theme Ambient Glow Mesh */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div 
          className="absolute -top-40 left-1/4 w-[600px] h-[600px] rounded-full blur-[140px] opacity-25 transition-all duration-700"
          style={{ backgroundColor: theme.palette.ambientOrb1 }}
        />
        <div 
          className="absolute top-1/2 -right-32 w-[500px] h-[500px] rounded-full blur-[140px] opacity-20 transition-all duration-700"
          style={{ backgroundColor: theme.palette.ambientOrb2 }}
        />
        <div 
          className="absolute -bottom-40 left-1/3 w-[600px] h-[600px] rounded-full blur-[140px] opacity-20 transition-all duration-700"
          style={{ backgroundColor: theme.palette.ambientOrb1 }}
        />

        {/* Optional Celestial Shimmer / Starry Pattern */}
        {isCelestialSparklesEnabled && (
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:40px_40px]" />
        )}
      </div>

      {/* Relative App Container */}
      <div className="relative z-10 flex flex-col min-h-screen">
        
        {/* ALOHA Group of Companies Splash Screen */}
        <AlohaSplashScreen
          isOpen={isSplashOpen}
          onClose={() => setIsSplashOpen(false)}
          onOpenInquiry={handleOpenInquiry}
          onOpenLiveApp={() => {
            setIsSplashOpen(false);
            setIsLiveAppModalOpen(true);
          }}
        />

        {/* Continuous Background Theme Song Audio Player (Balanced at 22% Volume) */}
        <ThemeSongPlayer videoId="Y5yybEnl7ro" isSplashOpen={isSplashOpen} />

        {/* Top Fixed Navigation (Clean Single Navigation Bar - Duplicate ExploreHubsBar removed) */}
        <Navbar
          currentPage={currentPage}
          onSelectPage={handleSelectPage}
          onOpenVipModal={() => setIsVipModalOpen(true)}
          onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
          onOpenInquiryModal={handleOpenInquiry}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onOpenSplash={() => setIsSplashOpen(true)}
          vipPass={vipPass}
        />

        {/* Mobile Sidebar / Drawer Component */}
        <MobileSidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
          currentPage={currentPage}
          onSelectPage={handleSelectPage}
          onOpenVipModal={() => setIsVipModalOpen(true)}
          onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
          onOpenInquiryModal={handleOpenInquiry}
          onOpenSplash={() => setIsSplashOpen(true)}
          vipPass={vipPass}
        />

        {/* Dedicated Page Hero Banner - Replicates the 3D Layered Isometric Tech Style with High Transparency */}
        <PageHeroBanner
          pageId={currentPage}
          badge={currentMeta.badge}
          titlePrefix={currentMeta.titlePrefix}
          titleHighlight={currentMeta.titleHighlight}
          titleSuffix={currentMeta.titleSuffix}
          subtitle={currentMeta.subtitle}
          arabicTitle={currentMeta.arabicTitle}
          stats={currentMeta.stats}
          floatingPills={currentMeta.floatingPills}
          backgroundImage={currentMeta.backgroundImage}
          backgroundCaption={currentMeta.backgroundCaption}
          onOpenVipModal={() => setIsVipModalOpen(true)}
          onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
          onSelectPage={handleSelectPage}
          vipPass={vipPass}
        />

        {/* Persistent Floating Cinema Widget across ALL pages */}
        <FloatingCinemaWidget
          currentPage={currentPage}
          onSelectPage={handleSelectPage}
          isSplashOpen={isSplashOpen}
        />

        {/* Active Page Main Content Display with Cinematic Fluid Page-Transitions */}
        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
              transition={{
                duration: 0.36,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="w-full"
            >
              {currentPage === 'home' && (
                <div className="space-y-12">
                  <HomeHubOverview 
                    onSelectPage={handleSelectPage}
                    onOpenVipModal={() => setIsVipModalOpen(true)}
                    onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
                    vipPass={vipPass}
                  />

                  {/* Daily Wisdom Section in Blue, White & Cream Palette */}
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <DailyWisdom onOpenInquiry={handleOpenInquiry} />
                  </div>

                  <HeroCinematic
                    onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
                    onOpenVipModal={() => setIsVipModalOpen(true)}
                    onSelectPage={handleSelectPage}
                    vipPass={vipPass}
                  />
                </div>
              )}

              {currentPage === 'calendar' && (
                <AlohaSanctuaryTheme
                  onOpenVipModal={() => setIsVipModalOpen(true)}
                  onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
                  onOpenInquiryModal={handleOpenInquiry}
                  vipPass={vipPass}
                />
              )}

              {currentPage === 'video' && (
                <CinematicVideoSection
                  onOpenVipModal={() => setIsVipModalOpen(true)}
                  onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
                  vipPass={vipPass}
                  isSplashOpen={isSplashOpen}
                />
              )}

              {currentPage === 'prayer' && (
                <PrayerTimesSection />
              )}

              {currentPage === 'qibla' && (
                <QiblaFinderSection />
              )}

              {currentPage === 'quran' && (
                <QuranHadithDuaSection />
              )}

              {currentPage === 'souq' && (
                <MarketplaceSection
                  vipPass={vipPass}
                  onOpenVipModal={() => setIsVipModalOpen(true)}
                  onOpenInquiryModal={handleOpenInquiry}
                />
              )}

              {currentPage === 'community' && (
                <div className="space-y-12">
                  <NoorTalkSection />
                  <CommunityForumsSection />
                </div>
              )}

              {currentPage === 'wishlist' && (
                <AppWishlistCommentsSection
                  onOpenVipModal={() => setIsVipModalOpen(true)}
                  onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
                />
              )}

              {currentPage === 'charity' && (
                <FirdawsCharitySection
                  onOpenInquiryModal={handleOpenInquiry}
                  onOpenVipModal={() => setIsVipModalOpen(true)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer with Page Links */}
        <Footer
          onOpenVipModal={() => setIsVipModalOpen(true)}
          onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
          onOpenInquiryModal={handleOpenInquiry}
          onSelectPage={handleSelectPage}
        />

        {/* Theme & Transparency Studio Modal */}
        <ThemeSelectorModal />

        {/* Official Inquiries Modal */}
        <InquiryModal
          isOpen={isInquiryModalOpen}
          onClose={() => setIsInquiryModalOpen(false)}
          initialCategory={inquiryCategory}
          initialTab={inquiryTab}
        />

        {/* VIP Reward Sign-In Modal */}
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

        {/* Live Netlify App Embed Modal */}
        <LiveAppEmbedModal
          isOpen={isLiveAppModalOpen}
          onClose={() => setIsLiveAppModalOpen(false)}
          vipPass={vipPass}
        />

        {/* Mobile Bottom Navigation Bar */}
        <MobileBottomNav
          currentPage={currentPage}
          onSelectPage={handleSelectPage}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onOpenVipModal={() => setIsVipModalOpen(true)}
          vipPass={vipPass}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <CinemaProvider>
        <AppContent />
      </CinemaProvider>
    </ThemeProvider>
  );
}
