import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroCinematic } from './components/HeroCinematic';
import { AlohaSanctuaryTheme } from './components/AlohaSanctuaryTheme';
import { CinematicVideoSection } from './components/CinematicVideoSection';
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
import { ThemeSongPlayer } from './components/ThemeSongPlayer';
import { MobileSidebar } from './components/MobileSidebar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { AlohaSplashScreen } from './components/AlohaSplashScreen';
import { VipPass } from './types';
import { getSavedVipPass } from './utils/vipPass';

export default function App() {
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

  const handlePassGenerated = (newPass: VipPass) => {
    setVipPass(newPass);
  };

  const handleOpenInquiry = (category: string = 'General Inquiry', tab: 'send' | 'inbox' = 'send') => {
    setInquiryCategory(category);
    setInquiryTab(tab);
    setIsInquiryModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#08120e] text-[#e8eee9] font-body selection:bg-[#2d5a47] selection:text-[#dfb15b] flex flex-col pb-16 lg:pb-0">
      
      {/* ALOHA Group of Companies Splash Screen (from alotha image) */}
      <AlohaSplashScreen
        isOpen={isSplashOpen}
        onClose={() => setIsSplashOpen(false)}
        onOpenInquiry={handleOpenInquiry}
        onOpenLiveApp={() => {
          setIsSplashOpen(false);
          setIsLiveAppModalOpen(true);
        }}
      />

      {/* Continuous Background Theme Song Audio Player (YouTube Y5yybEnl7ro) */}
      <ThemeSongPlayer videoId="Y5yybEnl7ro" isSplashOpen={isSplashOpen} />

      {/* Top Fixed Navigation with Guaranteed Responsive Hamburger Menu */}
      <Navbar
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
        onOpenVipModal={() => setIsVipModalOpen(true)}
        onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
        onOpenInquiryModal={handleOpenInquiry}
        onOpenSplash={() => setIsSplashOpen(true)}
        vipPass={vipPass}
      />

      {/* Main Content Sections */}
      <main className="flex-grow">
        {/* Hero Cinematic & App Feature Showcase */}
        <HeroCinematic
          onOpenVipModal={() => setIsVipModalOpen(true)}
          onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
          vipPass={vipPass}
        />

        {/* Short Animated Cinematic Video Showcase with Full Sentence Voice Narration & Divine Light */}
        <CinematicVideoSection
          onOpenVipModal={() => setIsVipModalOpen(true)}
          onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
          vipPass={vipPass}
          isSplashOpen={isSplashOpen}
        />

        {/* Aloha Sanctuary Theme & Islamic Calendar (From Provided Image Archetype) */}
        <AlohaSanctuaryTheme
          onOpenVipModal={() => setIsVipModalOpen(true)}
          onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
          onOpenInquiryModal={handleOpenInquiry}
          vipPass={vipPass}
        />

        {/* Firdaws Charity Organization Official Humanitarian Partnership */}
        <FirdawsCharitySection
          onOpenInquiryModal={handleOpenInquiry}
          onOpenVipModal={() => setIsVipModalOpen(true)}
        />

        {/* Astronomical Prayer Times Section */}
        <PrayerTimesSection />

        {/* Precision 3D Qibla Compass */}
        <QiblaFinderSection />

        {/* Daily Quran Reflections, Duas & Hadiths */}
        <QuranHadithDuaSection />

        {/* Noor Talk Community Feed */}
        <NoorTalkSection />

        {/* Halal Souq Artisan Marketplace */}
        <MarketplaceSection
          vipPass={vipPass}
          onOpenVipModal={() => setIsVipModalOpen(true)}
          onOpenInquiryModal={handleOpenInquiry}
        />

        {/* Launch Feature Wishlist & Community Comments on what they want in the app as soon as it's out */}
        <AppWishlistCommentsSection
          onOpenVipModal={() => setIsVipModalOpen(true)}
          onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
        />

        {/* Global Ummah Forums */}
        <CommunityForumsSection />
      </main>

      {/* Footer */}
      <Footer
        onOpenVipModal={() => setIsVipModalOpen(true)}
        onOpenLiveAppModal={() => setIsLiveAppModalOpen(true)}
        onOpenInquiryModal={handleOpenInquiry}
      />

      {/* Official Inquiries Modal (Sent directly to habibiyallah323@gmail.com & Viewable in Live Inbox) */}
      <InquiryModal
        isOpen={isInquiryModalOpen}
        onClose={() => setIsInquiryModalOpen(false)}
        initialCategory={inquiryCategory}
        initialTab={inquiryTab}
      />

      {/* VIP Reward Sign-In & Google Auth Modal (Stores Email in Firebase Firestore) */}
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

      {/* Live Netlify App Embed / Previewer Modal */}
      <LiveAppEmbedModal
        isOpen={isLiveAppModalOpen}
        onClose={() => setIsLiveAppModalOpen(false)}
        vipPass={vipPass}
      />

      {/* Mobile Bottom Navigation Bar */}
      <MobileBottomNav
        onOpenSidebar={() => setIsSidebarOpen(true)}
        onOpenVipModal={() => setIsVipModalOpen(true)}
        vipPass={vipPass}
      />
    </div>
  );
}
