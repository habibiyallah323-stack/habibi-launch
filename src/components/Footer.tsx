import React from 'react';
import { Mail, Phone, MessageCircle, Lock } from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';
import { OFFICIAL_INQUIRIES_EMAIL } from '../lib/firebase';
import {
  PROMO_SECTIONS,
  SectionId,
  MUSLIM_HABIBI_APP_ICON,
  LIVE_APP_URL,
  LIVE_APP_DISPLAY,
} from '../navigation';
import { OFFICIAL_PHONE_NUMBER, OFFICIAL_PHONE_DIAL, OFFICIAL_WHATSAPP_LINK } from './InquiryModal';
import { AppReleasesMap } from '../types';

interface FooterProps {
  onOpenVipModal: () => void;
  onOpenLiveAppModal: () => void;
  onOpenInquiryModal?: (category?: string, tab?: 'send' | 'inbox') => void;
  onOpenSplash?: () => void;
  onSelectSection?: (sectionId: SectionId) => void;
  appReleases: AppReleasesMap;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenInquiryModal,
  onOpenSplash,
  onSelectSection,
  onOpenAdmin,
}) => {
  return (
    <footer className="relative bg-[#030f0a] border-t border-[#dfb15b]/20 text-[#b6c7be] pt-14 pb-20 sm:pb-10 overflow-hidden">
      <div className="gold-hairline absolute top-0 inset-x-0" aria-hidden="true" />
      <div className="absolute inset-0 bg-islamic-pattern opacity-20 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Islamic Calligraphy Dua Centerpiece */}
        <div className="text-center max-w-2xl mx-auto pb-10 border-b border-[#dfb15b]/15 space-y-2">
          <p className="font-arabic text-2xl sm:text-3xl text-[#fce09b] leading-loose">
            رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ
          </p>
          <p className="text-xs italic text-[#b6c7be]">
            “Our Lord, grant us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.” · (2:201)
          </p>
        </div>

        {/* Clean 3-Column Sanctuary Footer */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <div className="space-y-3.5">
            <div className="flex items-center gap-2.5">
              <img
                src={MUSLIM_HABIBI_APP_ICON}
                alt="Muslim Habibi"
                className="w-9 h-9 object-contain shrink-0"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
              />
              <span className="font-display font-bold text-lg text-[#f8f4ea]">
                Muslim Habibi
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#b6c7be] max-w-xs">
              A calm sanctuary uniting Muslims worldwide across Web and Google Play — presented with ALOHA Group of Companies &amp; Firdaws Charity Organization.
            </p>
          </div>

          <div className="space-y-3.5">
            <h4 className="font-semibold text-xs tracking-[0.14em] text-[#fce09b]">Explore</h4>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
              {PROMO_SECTIONS.map((sec) => (
                <li key={sec.id}>
                  <button
                    type="button"
                    onClick={() => {
                      sereneAudio.playClickSound();
                      onSelectSection?.(sec.id);
                    }}
                    className="hover:text-[#fce09b] transition-colors cursor-pointer"
                  >
                    {sec.label}
                  </button>
                </li>
              ))}
              {onOpenSplash && (
                <li>
                  <button
                    type="button"
                    onClick={onOpenSplash}
                    className="hover:text-[#fce09b] transition-colors cursor-pointer"
                  >
                    Welcome Splash
                  </button>
                </li>
              )}
            </ul>
          </div>

          <div className="space-y-3.5">
            <h4 className="font-semibold text-xs tracking-[0.14em] text-[#fce09b]">Contact</h4>
            <div className="space-y-2.5 text-xs">
              <a
                href={`mailto:${OFFICIAL_INQUIRIES_EMAIL}`}
                className="flex items-center gap-2 hover:text-[#fce09b] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#85e3b3]" />
                <span>{OFFICIAL_INQUIRIES_EMAIL}</span>
              </a>
              <a
                href={`tel:${OFFICIAL_PHONE_DIAL}`}
                className="flex items-center gap-2 hover:text-[#fce09b] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#dfb15b]" />
                <span className="font-mono">{OFFICIAL_PHONE_NUMBER}</span>
              </a>
              <div className="flex items-center gap-4 pt-1">
                <a
                  href={OFFICIAL_WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#85e3b3] hover:text-[#fce09b] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                {onOpenInquiryModal && (
                  <button
                    type="button"
                    onClick={() => onOpenInquiryModal('General Inquiry', 'send')}
                    className="text-[#f8f4ea] hover:text-[#fce09b] transition-colors cursor-pointer"
                  >
                    Send Inquiry
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quiet Bottom Attribution Bar */}
        <div className="pt-6 border-t border-[#dfb15b]/12 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8ea59a]">
          <span>© {new Date().getFullYear()} Muslim Habibi · ALOHA &amp; Firdaws Sanctuary</span>
          <div className="flex items-center gap-2">
            <a
              href={LIVE_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#b6c7be] hover:text-[#fce09b] transition-colors py-1"
            >
              {LIVE_APP_DISPLAY}
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="Owner Access"
              title="Owner Access"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#8ea59a] opacity-60 hover:opacity-100 hover:text-[#dfb15b] transition-all cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
