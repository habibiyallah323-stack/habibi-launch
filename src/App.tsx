import React, { useState, useEffect } from 'react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { CinemaProvider } from './context/CinemaContext';
import { Navbar } from './components/Navbar';
import { PromoShowcase } from './components/PromoShowcase';
import { ThemeSongPlayer } from './components/ThemeSongPlayer';
import { Footer } from './components/Footer';
import { VipRewardModal } from './components/VipRewardModal';
import { LiveAppEmbedModal } from './components/LiveAppEmbedModal';
import { InquiryModal } from './components/InquiryModal';
import { ThemeSelectorModal } from './components/ThemeSelectorModal';
import { MobileSidebar } from './components/MobileSidebar';
import { AlohaSplashScreen } from './components/AlohaSplashScreen';
import { VipPass } from './types';
import { getSavedVipPass } from './utils/vipPass';
import { SectionId, GENERAL_MOSQUE_BG } from './navigation';

interface AppContentProps {
  isSplashOpen: boolean;
  setIsSplashOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

function AppContent({ isSplashOpen, setIsSplashOpen }: AppContentProps) {
  const { theme, isCelestialSparklesEnabled } = useTheme();
  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [vipPass, setVipPass] = useState<VipPass | null>(null);
  const [isVipModalOpen, setIsVipModalOpen] = useState<boolean>(false);
  const [isLiveAppModalOpen, setIsLiveAppModalOpen] = useState<boolean>(false);
  const [isInquiryModalOpen, setIsInquiryModalOpen] = useState<boolean>(false);
  const [inquiryCategory, setInquiryCategory] = useState<string>('General Inquiry');
  const [inquiryTab, setInquiryTab] = useState<'send' | 'inbox'>('send');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [splashAutoDismiss, setSplashAutoDismiss] = useState<boolean>(true);

  useEffect(() => {
    const saved = getSavedVipPass();
    if (saved) {
      setVipPass(saved);
    }
  }, []);

  const handleSelectSection = (sectionId: SectionId) => {
    setActiveSection(sectionId);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handlePassGenerated = (newPass: VipPass | null) => {
    setVipPass(newPass);
  };

  const handleOpenInquiry = (category: string = 'General Inquiry', tab: 'send' | 'inbox' = 'send') => {
    setInquiryCategory(category);
    setInquiryTab(tab);
    setIsInquiryModalOpen(true);
  };

  const handleReopenSplash = () => {
    setSplashAutoDismiss(false);
    setIsSplashOpen(true);
  };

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
          vipPass={vipPass}
        />

        {/* Promotional Showcase Main Content */}
        <main className="flex-1">
          <PromoShowcase
            vipPass={vipPass}
            onOpenVipModal={() => setIsVipModalOpen(true)}
            onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
            onOpenInquiryModal={handleOpenInquiry}
            onOpenSplash={handleReopenSplash}
          />
        </main>

        {/* Footer */}
        <Footer
          onOpenVipModal={() => setIsVipModalOpen(true)}
          onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
          onOpenInquiryModal={handleOpenInquiry}
          onOpenSplash={handleReopenSplash}
          onSelectSection={handleSelectSection}
        />

        {/* Theme Song & Serene Soundscape Audio Dock */}
        <ThemeSongPlayer isSplashOpen={isSplashOpen} />

        {/* Modals */}
        <ThemeSelectorModal />

        <InquiryModal
          isOpen={isInquiryModalOpen}
          onClose={() => setIsInquiryModalOpen(false)}
          initialCategory={inquiryCategory}
          initialTab={inquiryTab}
        />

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

        <LiveAppEmbedModal
          isOpen={isLiveAppModalOpen}
          onClose={() => setIsLiveAppModalOpen(false)}
          vipPass={vipPass}
        />
      </div>
    </div>
  );
}

export default function App() {
  const [isSplashOpen, setIsSplashOpen] = useState<boolean>(true);

  return (
    <ThemeProvider>
      <CinemaProvider isSplashOpen={isSplashOpen}>
        <AppContent
          isSplashOpen={isSplashOpen}
          setIsSplashOpen={setIsSplashOpen}
        />
      </CinemaProvider>
    </ThemeProvider>
  );
}
