import React from 'react';
import { APP_PAGES, PageId, ISLAMIC_LANDMARKS, MUSLIM_HABIBI_APP_ICON, MUSLIM_HABIBI_POSTER } from '../navigation';
import { 
  Sparkles, 
  Shield, 
  ExternalLink, 
  ChevronRight, 
  MapPin, 
  Palette,
  BookOpen,
  Users,
  ShoppingBag,
  Compass,
  Globe,
  Phone,
  MessageCircle,
  Download
} from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';
import { VipPass } from '../types';
import { useTheme } from '../context/ThemeContext';
import { OFFICIAL_PHONE_NUMBER, OFFICIAL_PHONE_DIAL, OFFICIAL_WHATSAPP_LINK } from './InquiryModal';

interface HomeHubOverviewProps {
  onSelectPage: (pageId: PageId) => void;
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  onOpenInquiryModal: (category?: string) => void;
  vipPass: VipPass | null;
}

export const HomeHubOverview: React.FC<HomeHubOverviewProps> = ({
  onSelectPage,
  onOpenVipModal,
  onOpenLiveAppModal,
  vipPass,
}) => {
  const { theme, setIsThemeModalOpen } = useTheme();
  const allPages = Object.values(APP_PAGES).filter((p) => p.id !== 'home');
  const isLight = !theme.isDark;

  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
      
      {/* Section 1: Interactive 3D Hubs Directory with Translucent Glassmorphism */}
      <div>
        <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
          <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-mono font-bold backdrop-blur-md ${
            isLight 
              ? 'bg-white/80 border-[#0A2540]/15 text-[#0A2540] shadow-sm' 
              : 'bg-black/40 border-white/15 text-white'
          }`}>
            <Sparkles className="w-3.5 h-3.5 text-[#DFB15B]" />
            <span style={{ color: isLight ? '#0A2540' : theme.palette.secondary }}>
              7 SACRED ISLAMIC LANDMARKS • 10 DEDICATED PAGES
            </span>
          </div>
          <h2 className={`font-display text-3xl sm:text-4xl font-extrabold tracking-tight ${
            isLight ? 'text-[#0A2540]' : 'text-white'
          }`}>
            Explore Every Sanctuary Page
          </h2>
          <p className={`text-sm sm:text-base ${
            isLight ? 'text-[#475569]' : 'text-[#c4d6cb]'
          }`}>
            Featuring authentic high-definition photography of the Dome of the Rock, the Holy Kaaba in Makkah, King Abdullah I Blue Dome Mosque, Al-Masjid an-Nabawi Umbrellas, Ancient Citadels, the Cave of Seven Sleepers, and Moroccan Zellij Architecture.
          </p>
        </div>

        {/* 9-Grid Card Display with Frosted White/Cream Glass & Luminous Theme Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {allPages.map((page) => {
            const Icon = page.icon;

            return (
              <div
                key={page.id}
                id={`hub-card-${page.id}`}
                onClick={() => {
                  sereneAudio.playClickSound();
                  onSelectPage(page.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`group relative rounded-3xl border transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl cursor-pointer flex flex-col justify-between overflow-hidden backdrop-blur-md ${
                  isLight
                    ? 'bg-white/90 border-[#0A2540]/12 hover:border-[#2563EB]/50 shadow-lg text-[#0A2540]'
                    : 'bg-black/35 border-white/15 hover:border-white/40 shadow-xl text-white'
                }`}
                style={{
                  boxShadow: isLight ? '0 10px 25px rgba(10, 37, 64, 0.08)' : '0 8px 32px rgba(0,0,0,0.4)',
                }}
              >
                {/* Visual Islamic Background Header Strip - High Visibility */}
                <div className="relative h-40 w-full overflow-hidden border-b border-black/10">
                  <img
                    src={page.backgroundImage}
                    alt={page.backgroundCaption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-95 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  
                  {/* Floating Top Badge on Image */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between z-10">
                    <span className="text-[10px] font-mono px-2.5 py-1 rounded-md bg-black/70 text-white border border-white/20 backdrop-blur-md">
                      {page.shortLabel.toUpperCase()}
                    </span>
                    <span 
                      className="text-[10px] font-mono px-2 py-0.5 rounded text-white font-bold shadow-md backdrop-blur-sm"
                      style={{ backgroundColor: isLight ? '#0A2540' : theme.palette.primary }}
                    >
                      DEDICATED PAGE
                    </span>
                  </div>

                  {/* Landmark Tag on Image Footer */}
                  <div className="absolute bottom-2 right-3 z-10">
                    <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-black/80 text-white border border-white/20 backdrop-blur-md flex items-center gap-1">
                      <MapPin className="w-2.5 h-2.5 text-[#DFB15B]" />
                      <span className="truncate max-w-[150px]">{page.backgroundCaption.split('•')[0].trim()}</span>
                    </span>
                  </div>

                  {/* Icon Avatar overlapping header */}
                  <div 
                    className={`absolute -bottom-4 left-5 w-12 h-12 rounded-2xl flex items-center justify-center p-2.5 shadow-xl border z-20 backdrop-blur-md ${
                      isLight ? 'bg-[#0A2540] border-[#DFB15B] text-[#DFB15B]' : 'bg-black/80 border-white/20 text-white'
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 pt-7 space-y-4 relative z-10 flex-grow flex flex-col justify-between">
                  <div className="space-y-2">
                    <h3 className={`font-display font-bold text-lg sm:text-xl transition-colors flex items-center gap-1.5 ${
                      isLight ? 'text-[#0A2540] group-hover:text-[#2563EB]' : 'text-white group-hover:text-[#dfb15b]'
                    }`}>
                      <span>{page.label}</span>
                    </h3>
                    <p className={`text-xs line-clamp-2 leading-relaxed font-medium ${
                      isLight ? 'text-[#475569]' : 'text-[#b8d1c5]'
                    }`}>
                      {page.subtitle}
                    </p>
                  </div>

                  {/* Quick Stat Highlights */}
                  <div className={`grid grid-cols-2 gap-2 pt-2 border-t ${
                    isLight ? 'border-[#0A2540]/10' : 'border-white/10'
                  }`}>
                    {page.stats.slice(0, 2).map((st, i) => (
                      <div key={i} className="text-left">
                        <div className={`text-[10px] font-mono uppercase truncate ${
                          isLight ? 'text-[#64748B]' : 'text-white/60'
                        }`}>
                          {st.label}
                        </div>
                        <div className="font-bold text-xs" style={{ color: isLight ? '#0A2540' : (st.color || theme.palette.secondary) }}>
                          {st.value}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Bottom Action Footer */}
                  <div className={`pt-3 border-t flex items-center justify-between text-xs font-semibold transition-colors ${
                    isLight 
                      ? 'border-[#0A2540]/10 text-[#0A2540] group-hover:text-[#2563EB]' 
                      : 'border-white/10 text-white group-hover:text-[#dfb15b]'
                  }`}>
                    <span className="flex items-center gap-1">
                      <span>Open Sanctuary Page</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                    <span className={`text-[10px] font-mono ${isLight ? 'text-[#64748B]' : 'text-white/60'}`}>
                      Launch &rarr;
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Official Muslim Habibi App Companion Poster & 5 Pillars Showcase */}
      <div 
        id="official-companion-poster-showcase"
        className={`rounded-3xl border-2 overflow-hidden shadow-2xl transition-all backdrop-blur-xl ${
          isLight 
            ? 'bg-gradient-to-br from-[#F5EFEB] via-white to-[#EAE2D5] border-[#0A2540]/15 text-[#0A2540]' 
            : 'bg-gradient-to-br from-[#0B1D28] via-[#0D2433] to-[#061118] border-[#DFB15B]/40 text-white'
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 sm:p-10">
          
          {/* Left Column: Official Poster Visual with Glow & Badge */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative group w-full max-w-md aspect-square rounded-3xl overflow-hidden shadow-[0_16px_48px_rgba(0,0,0,0.3)] border-2 border-[#DFB15B]/60 bg-[#0A2540]">
              <img
                src={MUSLIM_HABIBI_POSTER}
                alt="Muslim Habibi — A Faith Companion for Every Muslim"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />
              
              {/* Floating Coming Soon Tag */}
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-[#DFB15B]/50 text-[10px] font-mono font-bold text-[#DFB15B] uppercase tracking-wider">
                  COMING SOON
                </span>
                <span className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/30 text-[10px] font-mono font-bold text-white flex items-center gap-1">
                  <span>✦</span> ONE UMMAH
                </span>
              </div>

              {/* Bottom Tagline Overlay */}
              <div className="absolute bottom-4 left-4 right-4 p-3 rounded-2xl bg-black/70 backdrop-blur-md border border-white/20 text-center">
                <div className="font-arabic text-base sm:text-lg text-[#DFB15B] font-bold">
                  رفيقك في الإيمان والحياة
                </div>
                <div className="text-[10px] font-mono text-white/90 uppercase tracking-wider font-semibold">
                  YOUR COMPANION IN FAITH &amp; LIFE
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Mission, 5 Pillars, Store Badges & Hotline */}
          <div className="lg:col-span-7 space-y-6 text-left">
            
            {/* Header / Brand Title */}
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DFB15B]/20 border border-[#DFB15B]/40 text-xs font-mono font-bold text-[#C59B58] dark:text-[#DFB15B]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>OFFICIAL FAITH COMPANION</span>
              </div>
              <h3 className={`font-display text-2xl sm:text-4xl font-extrabold tracking-tight ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
                A Faith Companion for Every Muslim
              </h3>
              <p className={`text-sm sm:text-base leading-relaxed ${isLight ? 'text-[#475569]' : 'text-[#c4d6cb]'}`}>
                Uniting spiritual mindfulness, verified prayer precision, prophetic wisdom, and halal commerce into a serene, distraction-free sanctuary.
              </p>
            </div>

            {/* The 5 Pillars Pill Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
              {/* 1. Islamic Knowledge */}
              <div className={`p-3.5 rounded-2xl border transition-all ${
                isLight ? 'bg-white/90 border-[#0A2540]/10 shadow-sm' : 'bg-black/40 border-white/15'
              }`}>
                <div className="flex items-center gap-2 text-xs font-bold text-[#DFB15B] uppercase font-mono mb-1">
                  <BookOpen className="w-4 h-4 text-[#DFB15B]" />
                  <span>Knowledge</span>
                </div>
                <div className={`text-xs font-semibold ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
                  Islamic Knowledge
                </div>
                <div className={`text-[11px] leading-snug mt-0.5 ${isLight ? 'text-[#64748B]' : 'text-white/70'}`}>
                  Learn and grow daily with verified Quran &amp; Hadith.
                </div>
              </div>

              {/* 2. Faith & Community */}
              <div className={`p-3.5 rounded-2xl border transition-all ${
                isLight ? 'bg-white/90 border-[#0A2540]/10 shadow-sm' : 'bg-black/40 border-white/15'
              }`}>
                <div className="flex items-center gap-2 text-xs font-bold text-[#38BDF8] uppercase font-mono mb-1">
                  <Users className="w-4 h-4 text-[#38BDF8]" />
                  <span>Community</span>
                </div>
                <div className={`text-xs font-semibold ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
                  Faith &amp; Ummah
                </div>
                <div className={`text-[11px] leading-snug mt-0.5 ${isLight ? 'text-[#64748B]' : 'text-white/70'}`}>
                  Connect with Muslims worldwide in Noor Talk.
                </div>
              </div>

              {/* 3. Islamic Marketplace */}
              <div className={`p-3.5 rounded-2xl border transition-all ${
                isLight ? 'bg-white/90 border-[#0A2540]/10 shadow-sm' : 'bg-black/40 border-white/15'
              }`}>
                <div className="flex items-center gap-2 text-xs font-bold text-[#85E3B3] uppercase font-mono mb-1">
                  <ShoppingBag className="w-4 h-4 text-[#85E3B3]" />
                  <span>Souq</span>
                </div>
                <div className={`text-xs font-semibold ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
                  Halal Marketplace
                </div>
                <div className={`text-[11px] leading-snug mt-0.5 ${isLight ? 'text-[#64748B]' : 'text-white/70'}`}>
                  Shop halal, support ethical Muslim enterprises.
                </div>
              </div>

              {/* 4. Pilgrim Guidance */}
              <div className={`p-3.5 rounded-2xl border transition-all ${
                isLight ? 'bg-white/90 border-[#0A2540]/10 shadow-sm' : 'bg-black/40 border-white/15'
              }`}>
                <div className="flex items-center gap-2 text-xs font-bold text-[#F472B6] uppercase font-mono mb-1">
                  <Compass className="w-4 h-4 text-[#F472B6]" />
                  <span>Guidance</span>
                </div>
                <div className={`text-xs font-semibold ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
                  Pilgrim Guidance
                </div>
                <div className={`text-[11px] leading-snug mt-0.5 ${isLight ? 'text-[#64748B]' : 'text-white/70'}`}>
                  Qibla compass, prayer times &amp; sacred landmarks.
                </div>
              </div>

              {/* 5. Global Connect */}
              <div className={`p-3.5 rounded-2xl border sm:col-span-2 lg:col-span-2 transition-all ${
                isLight ? 'bg-white/90 border-[#0A2540]/10 shadow-sm' : 'bg-black/40 border-white/15'
              }`}>
                <div className="flex items-center gap-2 text-xs font-bold text-[#A78BFA] uppercase font-mono mb-1">
                  <Globe className="w-4 h-4 text-[#A78BFA]" />
                  <span>Global Connect</span>
                </div>
                <div className={`text-xs font-semibold ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
                  One Faith • One Community • One Purpose
                </div>
                <div className={`text-[11px] leading-snug mt-0.5 ${isLight ? 'text-[#64748B]' : 'text-white/70'}`}>
                  Global network uniting believers in charity and spiritual growth.
                </div>
              </div>
            </div>

            {/* Mobile Stores Coming Soon Badges & Hotline Call */}
            <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-black/10 dark:border-white/10">
              
              {/* App Stores Coming Soon Buttons */}
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    sereneAudio.playClickSound();
                    onOpenLiveAppModal();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-black text-white hover:bg-black/80 flex items-center gap-2.5 shadow-md border border-white/20 transition-all cursor-pointer group"
                >
                  <Download className="w-4 h-4 text-[#DFB15B]" />
                  <div className="text-left">
                    <div className="text-[9px] font-mono text-white/70 leading-none uppercase">Get It Soon on</div>
                    <div className="text-xs font-bold text-white group-hover:text-[#DFB15B] transition-colors leading-tight">Google Play</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sereneAudio.playClickSound();
                    onOpenLiveAppModal();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-black text-white hover:bg-black/80 flex items-center gap-2.5 shadow-md border border-white/20 transition-all cursor-pointer group"
                >
                  <Download className="w-4 h-4 text-[#DFB15B]" />
                  <div className="text-left">
                    <div className="text-[9px] font-mono text-white/70 leading-none uppercase">Download on the</div>
                    <div className="text-xs font-bold text-white group-hover:text-[#DFB15B] transition-colors leading-tight">App Store</div>
                  </div>
                </button>
              </div>

              {/* Direct Support Hotline Phone + WhatsApp */}
              <div className="flex items-center gap-2 text-xs">
                <a
                  href={`tel:${OFFICIAL_PHONE_DIAL}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0A2540] text-white hover:bg-[#1E40AF] font-mono font-bold transition-all shadow-sm"
                  title="Call Hotline"
                >
                  <Phone className="w-3.5 h-3.5 text-[#DFB15B]" />
                  <span>{OFFICIAL_PHONE_NUMBER}</span>
                </a>

                <a
                  href={OFFICIAL_WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#25D366] text-black hover:bg-[#22c55e] font-mono font-bold transition-all shadow-sm"
                  title="WhatsApp Chat"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
              </div>

            </div>

          </div>

        </div>
      </div>

      {/* Section 2: Islamic Landmark Showcase Gallery Banner */}
      <div 
        className={`rounded-3xl border p-6 sm:p-8 space-y-6 backdrop-blur-xl shadow-xl ${
          isLight ? 'bg-white/80 border-[#0A2540]/15' : 'bg-black/40 border-white/15'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-mono font-bold" style={{ color: isLight ? '#2563EB' : theme.palette.primary }}>
              <MapPin className="w-3.5 h-3.5" />
              <span>AUTHENTIC ISLAMIC ARCHITECTURE & SANCTUARIES</span>
            </div>
            <h3 className={`font-display font-bold text-xl sm:text-2xl ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
              7 Sacred Landmarks Integrated Across All Headers
            </h3>
          </div>
          <button
            onClick={() => {
              sereneAudio.playClickSound();
              setIsThemeModalOpen(true);
            }}
            className={`flex items-center gap-1.5 text-xs font-mono px-3.5 py-1.5 rounded-full border cursor-pointer ${
              isLight 
                ? 'bg-white text-[#0A2540] border-[#0A2540]/20 hover:bg-[#F0EBE2]' 
                : 'bg-black/40 text-white hover:bg-black/60 border-white/20'
            }`}
          >
            <Palette className="w-3.5 h-3.5" style={{ color: isLight ? '#0A2540' : theme.palette.primary }} />
            <span>Customize Theme & Glass</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {ISLAMIC_LANDMARKS.map((lm) => (
            <div
              key={lm.id}
              className={`rounded-2xl border p-2 space-y-2 transition-all backdrop-blur-sm ${
                isLight 
                  ? 'bg-white border-[#0A2540]/10 hover:border-[#2563EB] shadow-sm' 
                  : 'bg-black/40 border-white/15 hover:border-[#dfb15b]'
              }`}
            >
              <div className="h-24 w-full rounded-xl overflow-hidden relative">
                <img
                  src={lm.image}
                  alt={lm.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
                />
              </div>
              <div className="space-y-0.5 text-left">
                <div className={`text-[11px] font-bold truncate ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
                  {lm.name.split('(')[0]}
                </div>
                <div className={`text-[9px] font-mono truncate ${isLight ? 'text-[#64748B]' : 'text-white/70'}`}>
                  {lm.location.split('•')[0]}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: VIP Rewards & Live App Demo Banner */}
      <div 
        className={`rounded-3xl border-2 p-8 sm:p-10 shadow-2xl relative overflow-hidden backdrop-blur-xl ${
          isLight 
            ? 'bg-gradient-to-br from-[#0A2540] via-[#0F365E] to-[#1E40AF] border-[#DFB15B]/50 text-white' 
            : 'bg-black/50 border-white/20 text-white'
        }`}
      >
        <div 
          className="absolute -right-10 -bottom-10 w-72 h-72 rounded-full blur-3xl pointer-events-none"
          style={{ backgroundColor: `${theme.palette.primary}30` }}
        />
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-8 space-y-3 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-white/20 text-xs font-mono font-bold text-[#DFB15B]">
              <Shield className="w-3.5 h-3.5" />
              <span>OFFICIAL HABIBI VIP PASS</span>
            </div>
            <h3 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
              Claim Your Lifetime Muslim Deen VIP Pass
            </h3>
            <p className="text-sm text-[#e2e8f0] max-w-2xl leading-relaxed">
              Unlock exclusive 15% Halal Souq discounts, ad-free recitations, priority feature requests, and early beta access to our iOS & Android mobile releases.
            </p>
          </div>

          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 justify-center">
            <button
              onClick={() => {
                sereneAudio.playClickSound();
                onOpenVipModal();
              }}
              className="px-6 py-3.5 rounded-xl font-bold text-xs sm:text-sm text-[#0A2540] bg-gradient-to-r from-[#DFB15B] to-[#F3C775] hover:from-[#FCE09B] shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#0A2540]" />
              <span>{vipPass ? 'View Active VIP Pass' : 'Claim Free VIP Pass'}</span>
            </button>

            <button
              onClick={() => {
                sereneAudio.playClickSound();
                onOpenLiveAppModal();
              }}
              className="px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm text-white bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <ExternalLink className="w-4 h-4 text-[#DFB15B]" />
              <span>Preview Live App</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
