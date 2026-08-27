import React, { useState } from 'react';
import { Moon, Heart, Sparkles, Send, Check, ExternalLink, ShieldCheck, Gift, Mail, Copy, MessageSquare } from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';
import { OFFICIAL_INQUIRIES_EMAIL } from '../lib/firebase';

interface FooterProps {
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  onOpenInquiryModal?: (category?: string, tab?: 'send' | 'inbox') => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenVipModal,
  onOpenLiveAppModal,
  onOpenInquiryModal,
}) => {
  const [email, setEmail] = useState<string>('');
  const [subscribed, setSubscribed] = useState<boolean>(false);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);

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

  return (
    <footer className="bg-[#070e0b] border-t border-[#1a352a] text-[#8fa89b] pt-16 pb-12 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#16382b]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Top Quranic Inscription */}
        <div className="text-center max-w-2xl mx-auto pb-12 mb-12 border-b border-[#162e24]">
          <p className="font-arabic text-2xl sm:text-3xl text-[#dfb15b] leading-loose mb-2">
            رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ
          </p>
          <p className="text-xs text-[#9cb5a8] italic">
            “Our Lord, give us in this world that which is good and in the Hereafter that which is good and protect us from the punishment of the Fire.” • (2:201)
          </p>
        </div>

        {/* Dedicated Official Inquiries Banner Card */}
        <div className="mb-12 p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0c2118] via-[#102a20] to-[#0d241b] border border-[#275741] shadow-xl relative overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-64 bg-[#dfb15b]/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#183a2c] border border-[#2e644b] text-[10px] font-mono text-[#85e3b3] uppercase tracking-wider">
                <Mail className="w-3 h-3 text-[#dfb15b]" />
                <span>Official Inquiries & Partnerships</span>
              </div>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[#f5f8f6]">
                Have a Question or Proposal?
              </h3>
              <p className="text-xs sm:text-sm text-[#9cb5a8] leading-relaxed">
                Send inquiries directly to our coordination team. We welcome ALOHA partnerships, artisan vendor inquiries, VIP inquiries, and community feedback.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-[#081510] border border-[#234d3a]">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#dfb15b]" />
                  <a
                    href={`mailto:${OFFICIAL_INQUIRIES_EMAIL}?subject=Muslim%20Deen%20Inquiry`}
                    className="text-xs font-mono font-bold text-[#e8eee9] hover:text-[#dfb15b] transition-colors"
                  >
                    {OFFICIAL_INQUIRIES_EMAIL}
                  </a>
                </div>
                <button
                  onClick={handleCopyEmail}
                  className="p-1 text-[#8fa89b] hover:text-[#34d399] transition-colors cursor-pointer"
                  title="Copy Email Address"
                >
                  {copiedEmail ? <Check className="w-4 h-4 text-[#34d399]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>

              {onOpenInquiryModal && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onOpenInquiryModal('General Inquiry', 'send')}
                    className="px-4 py-2.5 rounded-2xl text-xs font-bold text-[#08120e] bg-gradient-to-r from-[#dfb15b] to-[#10b981] hover:from-[#f6be3c] hover:to-[#34d399] flex items-center justify-center gap-1.5 shadow-md shadow-[#10b981]/25 transition-all transform active:scale-98 cursor-pointer whitespace-nowrap"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Send Inquiry</span>
                  </button>

                  <button
                    onClick={() => onOpenInquiryModal('General Inquiry', 'inbox')}
                    className="px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-[#dfb15b] bg-[#12281e] hover:bg-[#1a382c] border border-[#27533f] flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap"
                  >
                    <span>Inbox</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-[#162e24]">
          {/* Col 1: Brand (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#d4af37] via-[#2d6a4f] to-[#122e23] p-[1.5px] shadow-md shadow-[#d4af37]/20">
                <div className="w-full h-full bg-[#0b1411] rounded-[10px] flex items-center justify-center">
                  <span className="text-xl">🌙</span>
                </div>
              </div>
              <div>
                <span className="font-display font-bold text-lg text-[#f5f8f6] tracking-wider">
                  MUSLIM DEEN
                </span>
                <span className="ml-2 px-1.5 py-0.5 text-[10px] uppercase font-bold rounded bg-[#2d5a47]/50 text-[#85e3b3] border border-[#3b785d]/40">
                  Habibi
                </span>
              </div>
            </div>

            <p className="text-xs text-[#8fa89b] leading-relaxed max-w-sm">
              Crafted for mindfulness and tranquil devotion. Connecting Muslims worldwide
              with precise prayer schedules, sacred Qibla orientation, daily Quranic light,
              and a respectful ethical community.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={onOpenVipModal}
                className="px-4 py-2 rounded-xl text-xs font-bold text-[#0b1411] bg-gradient-to-r from-[#edd382] to-[#d4af37] flex items-center gap-1.5 shadow-md shadow-[#d4af37]/25 cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Claim VIP Code</span>
              </button>

              <button
                onClick={onOpenLiveAppModal}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-[#85e3b3] bg-[#12261e] hover:bg-[#1a382c] border border-[#26533f] flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Live App</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Col 2: Features */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#e8eee9]">
              Companion Tools
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#prayer-times" className="hover:text-[#d4af37] transition-colors">
                  Prayer Times & Adhan
                </a>
              </li>
              <li>
                <a href="#qibla-guide" className="hover:text-[#d4af37] transition-colors">
                  3D Qibla Compass
                </a>
              </li>
              <li>
                <a href="#quran-duas" className="hover:text-[#d4af37] transition-colors">
                  Daily Quran & Audio
                </a>
              </li>
              <li>
                <a href="#quran-duas" className="hover:text-[#d4af37] transition-colors">
                  Duas & Hisnul Muslim
                </a>
              </li>
              <li>
                <a href="#quran-duas" className="hover:text-[#d4af37] transition-colors">
                  Prophetic Hadiths
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Community & Inquiries */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#e8eee9]">
              Inquiries & Ummah
            </h4>
            <ul className="space-y-2 text-xs">
              {onOpenInquiryModal && (
                <li>
                  <button
                    onClick={() => onOpenInquiryModal('Firdaws Charity Partnership')}
                    className="hover:text-[#dfb15b] text-[#85e3b3] font-semibold transition-colors text-left cursor-pointer flex items-center gap-1"
                  >
                    <Heart className="w-3 h-3 text-[#34d399]" />
                    <span>Firdaws Charity Org</span>
                  </button>
                </li>
              )}
              {onOpenInquiryModal && (
                <li>
                  <button
                    onClick={() => onOpenInquiryModal('ALOHA Partnership')}
                    className="hover:text-[#dfb15b] transition-colors text-left cursor-pointer"
                  >
                    ALOHA Partnerships
                  </button>
                </li>
              )}
              {onOpenInquiryModal && (
                <li>
                  <button
                    onClick={() => onOpenInquiryModal('Halal Souq Listing')}
                    className="hover:text-[#dfb15b] transition-colors text-left cursor-pointer"
                  >
                    Artisan Listing Inquiry
                  </button>
                </li>
              )}
              {onOpenInquiryModal && (
                <li>
                  <button
                    onClick={() => onOpenInquiryModal('VIP Membership')}
                    className="hover:text-[#dfb15b] transition-colors text-left cursor-pointer"
                  >
                    VIP Support Inquiry
                  </button>
                </li>
              )}
              <li>
                <a href="#launch-wishlist" className="hover:text-[#dfb15b] text-[#85e3b3] font-semibold transition-colors flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-[#dfb15b]" />
                  <span>Launch Wishlist Board</span>
                </a>
              </li>
              <li>
                <a href="#community-forums" className="hover:text-[#d4af37] transition-colors">
                  Interactive Forums
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${OFFICIAL_INQUIRIES_EMAIL}?subject=General%20Muslim%20Deen%20Inquiry`}
                  className="hover:text-[#34d399] flex items-center gap-1"
                >
                  <Mail className="w-3 h-3 text-[#dfb15b]" />
                  <span>Email Coordination</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Daily Light Newsletter (1 col) */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-[#e8eee9]">
              Daily Noor Newsletter
            </h4>
            <p className="text-[11px] text-[#8fa89b]">
              Receive a single calming ayah and reflection in your inbox before Fajr every morning.
            </p>

            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email..."
                  className="w-full bg-[#0d1c16] border border-[#1e3e30] rounded-xl px-3 py-2 text-xs text-[#e8eee9] placeholder-[#5a7668] focus:outline-none focus:border-[#34d399]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-xl text-xs font-bold text-[#0b1411] bg-gradient-to-r from-[#edd382] to-[#d4af37] flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{subscribed ? 'Subscribed! JazakAllah Khair' : 'Subscribe Free'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Strip */}
        <div className="pt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#6a8779]">
          <div>
            © {new Date().getFullYear()} Muslim Deen & Muslim Habibi. Dedicated to the Global Ummah.
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-[#34d399]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>100% Privacy-Focused</span>
            </span>
            <span>•</span>
            <a href={`mailto:${OFFICIAL_INQUIRIES_EMAIL}`} className="hover:text-[#dfb15b] font-mono">
              {OFFICIAL_INQUIRIES_EMAIL}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
