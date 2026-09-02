import React, { useState } from 'react';
import { 
  Moon, 
  Heart, 
  Sparkles, 
  Send, 
  Check, 
  ExternalLink, 
  Gift, 
  Mail, 
  Copy, 
  MessageSquare, 
  Compass, 
  BookOpen, 
  ShoppingBag, 
  Users, 
  Video, 
  Calendar, 
  Home,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';
import { OFFICIAL_INQUIRIES_EMAIL } from '../lib/firebase';
import { PageId, MUSLIM_HABIBI_APP_ICON } from '../navigation';
import { useTheme } from '../context/ThemeContext';

import { OFFICIAL_PHONE_NUMBER, OFFICIAL_PHONE_DIAL, OFFICIAL_WHATSAPP_LINK } from './InquiryModal';

interface FooterProps {
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  onOpenInquiryModal?: (category?: string, tab?: 'send' | 'inbox') => void;
  onSelectPage?: (pageId: PageId) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenVipModal,
  onOpenLiveAppModal,
  onOpenInquiryModal,
  onSelectPage,
}) => {
  const { theme } = useTheme();
  const [email, setEmail] = useState<string>('');
  const [subscribed, setSubscribed] = useState<boolean>(false);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

  const isLight = !theme.isDark;

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    sereneAudio.playPrayerChime();
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 4000);
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(OFFICIAL_INQUIRIES_EMAIL);
    setCopiedEmail(true);
    sereneAudio.playClickSound();
    setTimeout(() => setCopiedEmail(false), 3000);
  };

  const navigateTo = (page: PageId) => {
    if (onSelectPage) {
      sereneAudio.playClickSound();
      onSelectPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer 
      className={`border-t pt-16 pb-12 relative overflow-hidden transition-colors duration-500 ${
        isLight 
          ? 'bg-[#EFE7DE] border-[#0A2540]/15 text-[#475569]' 
          : 'bg-[#07192C] border-[#1E40AF]/30 text-[#94A3B8]'
      }`}
    >
      {/* Background glow in Royal Blue */}
      <div 
        className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full blur-3xl pointer-events-none opacity-20 bg-[#2563EB]"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Quranic Inscription */}
        <div className={`text-center max-w-2xl mx-auto pb-12 mb-12 border-b ${
          isLight ? 'border-[#0A2540]/15' : 'border-white/10'
        }`}>
          <p className="font-arabic text-2xl sm:text-3xl text-[#2563EB] leading-loose mb-2 font-bold">
            رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ
          </p>
          <p className={`text-xs italic ${isLight ? 'text-[#64748B]' : 'text-slate-300'}`}>
            “Our Lord, give us in this world that which is good and in the Hereafter that which is good and protect us from the punishment of the Fire.” • (2:201)
          </p>
        </div>

        {/* Dedicated Official Inquiries Banner Card */}
        <div className={`mb-12 p-6 sm:p-8 rounded-3xl border shadow-xl relative overflow-hidden ${
          isLight 
            ? 'bg-gradient-to-r from-[#0A2540] via-[#0F365E] to-[#1E40AF] border-[#2563EB]/40 text-white' 
            : 'bg-gradient-to-r from-[#07192C] via-[#0A2540] to-[#1E40AF] border-[#2563EB]/40 text-white'
        }`}>
          <div className="absolute right-0 top-0 w-64 h-64 bg-[#2563EB]/15 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2 max-w-xl text-left">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 border border-white/20 text-[10px] font-mono text-[#93C5FD] uppercase tracking-wider">
                <Mail className="w-3 h-3 text-[#93C5FD]" />
                <span>Official Inquiries & Coordination</span>
              </div>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-white">
                Have a Question or Proposal?
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                Reach our coordination team directly by phone, WhatsApp, or through your mailing app. We welcome ALOHA partnerships, charity initiatives, and community feedback.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
                <a
                  href={`tel:${OFFICIAL_PHONE_DIAL}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 font-mono font-bold text-white transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#93C5FD]" />
                  <span>Call: {OFFICIAL_PHONE_NUMBER}</span>
                </a>

                <a
                  href={OFFICIAL_WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366]/20 hover:bg-[#25D366]/30 border border-[#25D366]/40 font-mono font-bold text-[#86efac] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
                  <span>WhatsApp Chat</span>
                </a>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              {/* Email Client Link */}
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-black/40 border border-white/20">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#93C5FD]" />
                  <a
                    href={`mailto:${OFFICIAL_INQUIRIES_EMAIL}?subject=Muslim%20Habibi%20Inquiry`}
                    className="text-xs font-mono font-bold text-white hover:text-[#93C5FD] transition-colors"
                  >
                    {OFFICIAL_INQUIRIES_EMAIL}
                  </a>
                </div>
                <button
                  onClick={handleCopyEmail}
                  className="p-1 text-white/70 hover:text-white transition-colors cursor-pointer"
                  title="Copy Email Address"
                >
                  {copiedEmail ? <Check className="w-4 h-4 text-[#93C5FD]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              {/* Direct Mailing App Button */}
              <a
                href={`mailto:${OFFICIAL_INQUIRIES_EMAIL}?subject=Muslim%20Habibi%20Official%20Inquiry&body=Salam%20Team,%0A%0AI%20am%20writing%20to%20inquire%20about:%20`}
                className="px-3.5 py-2.5 rounded-2xl text-xs font-bold text-white bg-white/15 hover:bg-white/25 border border-white/25 flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#93C5FD]" />
                <span>Open Mail App</span>
              </a>

              {onOpenInquiryModal && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenInquiryModal('General Inquiry', 'send')}
                    className="px-4 py-2.5 rounded-2xl text-xs font-bold text-white bg-gradient-to-r from-[#2563EB] to-[#3B82F6] hover:from-[#1D4ED8] hover:to-[#2563EB] flex items-center justify-center gap-1.5 shadow-md transition-all transform active:scale-98 cursor-pointer whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-white" />
                    <span>Send Inquiry</span>
                  </button>

                  <button
                    onClick={() => onOpenInquiryModal('General Inquiry', 'inbox')}
                    className="px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-white bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span>Inbox</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 5-Column Grid */}
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 pb-12 border-b ${
          isLight ? 'border-[#0A2540]/15' : 'border-white/10'
        }`}>
          {/* Col 1: Brand (2 cols) */}
          <div className="lg:col-span-2 space-y-4 text-left">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl overflow-hidden border border-[#dfb15b]/40 shadow-md flex-shrink-0">
                <img
                  src={MUSLIM_HABIBI_APP_ICON}
                  alt="Muslim Habibi Logo"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <span className={`font-display font-bold text-lg tracking-wider ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
                  MUSLIM HABIBI
                </span>
                <span className="ml-2 px-1.5 py-0.5 text-[10px] uppercase font-bold rounded border bg-[#0A2540] text-white border-[#0A2540]">
                  Sanctuary
                </span>
              </div>
            </div>

            <p className={`text-xs leading-relaxed max-w-sm ${isLight ? 'text-[#475569]' : 'text-[#94A3B8]'}`}>
              An uncompromisingly refined digital ecosystem uniting astronomical prayer calculations, 3D Qibla navigation, authentic Quranic sciences, Halal artisan commerce, and worldwide Ummah brotherhood.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={onOpenVipModal}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#0A2540] to-[#2563EB] flex items-center gap-1.5 shadow-md cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5 text-[#93C5FD]" />
                <span>Claim VIP Code</span>
              </button>

              <button
                onClick={onOpenLiveAppModal}
                className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer border ${
                  isLight 
                    ? 'bg-white text-[#0A2540] border-[#0A2540]/20 hover:bg-[#F5EFEB]' 
                    : 'bg-[#0A2540] text-white hover:bg-[#1E40AF] border-white/20'
                }`}
              >
                <span>Live App</span>
                <ExternalLink className="w-3.5 h-3.5 text-[#2563EB]" />
              </button>
            </div>
          </div>

          {/* Col 2: Companion Pages */}
          <div className="space-y-3 text-left">
            <h4 className={`font-bold text-xs uppercase tracking-wider ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
              Dedicated Pages
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => navigateTo('home')}
                  className="transition-colors text-left flex items-center gap-1.5 hover:text-[#2563EB]"
                >
                  <Home className="w-3 h-3 text-[#2563EB]" />
                  <span>Overview & Hubs</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('calendar')}
                  className="transition-colors text-left flex items-center gap-1.5 hover:text-[#2563EB]"
                >
                  <Calendar className="w-3 h-3 text-[#1E40AF]" />
                  <span>Islamic Calendar & Hikmah</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('video')}
                  className="transition-colors text-left flex items-center gap-1.5 hover:text-[#2563EB]"
                >
                  <Video className="w-3 h-3 text-[#3B82F6]" />
                  <span>Cinematic Recitations</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('prayer')}
                  className="transition-colors text-left flex items-center gap-1.5 hover:text-[#2563EB]"
                >
                  <Moon className="w-3 h-3 text-[#2563EB]" />
                  <span>Prayer Times & Adhan</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('qibla')}
                  className="transition-colors text-left flex items-center gap-1.5 hover:text-[#2563EB]"
                >
                  <Compass className="w-3 h-3 text-[#1D4ED8]" />
                  <span>3D Qibla Compass</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Spiritual & Commerce */}
          <div className="space-y-3 text-left">
            <h4 className={`font-bold text-xs uppercase tracking-wider ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
              Community & Souq
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => navigateTo('quran')}
                  className="transition-colors text-left flex items-center gap-1.5 hover:text-[#2563EB]"
                >
                  <BookOpen className="w-3 h-3 text-[#2563EB]" />
                  <span>Holy Quran & Hadith</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('souq')}
                  className="transition-colors text-left flex items-center gap-1.5 hover:text-[#2563EB]"
                >
                  <ShoppingBag className="w-3 h-3 text-[#1E40AF]" />
                  <span>Halal Souq Artisans</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('community')}
                  className="transition-colors text-left flex items-center gap-1.5 hover:text-[#2563EB]"
                >
                  <Users className="w-3 h-3 text-[#3B82F6]" />
                  <span>Noor Talk & Ummah Forums</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('wishlist')}
                  className="transition-colors text-left flex items-center gap-1.5 hover:text-[#2563EB]"
                >
                  <Sparkles className="w-3 h-3 text-[#2563EB]" />
                  <span>App Launch Wishlist</span>
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigateTo('charity')}
                  className="transition-colors text-left flex items-center gap-1.5 hover:text-[#2563EB]"
                >
                  <Heart className="w-3 h-3 text-[#1D4ED8]" />
                  <span>Firdaws Humanitarian Org</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Newsletter */}
          <div className="space-y-3 text-left">
            <h4 className={`font-bold text-xs uppercase tracking-wider ${isLight ? 'text-[#0A2540]' : 'text-white'}`}>
              Spiritual Newsletter
            </h4>
            <p className={`text-xs leading-relaxed ${isLight ? 'text-[#475569]' : 'text-[#94A3B8]'}`}>
              Receive weekly Tafsir reflections, White Days fasting reminders, and app update alerts.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@deen.com"
                  className={`w-full px-3 py-2 text-xs rounded-xl border focus:outline-none ${
                    isLight 
                      ? 'bg-white border-[#0A2540]/20 text-[#0A2540] placeholder-[#94A3B8] focus:border-[#2563EB]' 
                      : 'bg-[#0A2540] border-white/20 text-white placeholder-[#94A3B8] focus:border-[#2563EB]'
                  }`}
                  required
                />
                <button
                  type="submit"
                  className="absolute right-1 top-1 bottom-1 px-3 rounded-lg text-xs flex items-center justify-center transition-colors cursor-pointer bg-[#0A2540] hover:bg-[#1E40AF] text-white"
                >
                  {subscribed ? <Check className="w-3.5 h-3.5 text-[#93C5FD]" /> : <Send className="w-3.5 h-3.5 text-white" />}
                </button>
              </div>
              {subscribed && (
                <p className="text-[11px] text-[#2563EB] font-medium animate-fadeIn">
                  ✓ JazakAllah Khair! You are subscribed.
                </p>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className={`pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs ${
          isLight ? 'text-[#64748B]' : 'text-[#94A3B8]'
        }`}>
          <div className="flex items-center gap-2">
            <span>© {new Date().getFullYear()} Muslim Habibi App.</span>
            <span>All rights reserved.</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span>100% Verified Islamic Scholarly Authenticity</span>
            <span>•</span>
            <span>Umm al-Qura Accurate</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
