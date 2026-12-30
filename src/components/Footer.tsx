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
    <footer className="bg-[#06110d] border-t border-[#183328] text-[#9cb5a8] pt-12 pb-20 sm:pb-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Quiet Dua */}
        <div className="text-center max-w-xl mx-auto pb-8 border-b border-[#183328] space-y-1.5">
          <p className="font-arabic text-xl sm:text-2xl text-[#dfb15b] leading-loose">
            رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ
          </p>
          <p className="text-xs italic text-[#8fa89b]">
            “Our Lord, grant us good in this world and good in the Hereafter.” · (2:201)
          </p>
        </div>

        {/* Clean 3-Column Footer */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src={MUSLIM_HABIBI_APP_ICON}
                alt="Muslim Habibi"
                className="w-8 h-8 object-contain shrink-0"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
              />
              <span className="font-display font-bold text-base text-[#f5f8f6]">
                Muslim Habibi
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#8fa89b] max-w-xs">
              A calm sanctuary uniting Muslims worldwide across Web and Google Play.
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="font-semibold text-xs text-[#f5f8f6]">Explore</h4>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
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

          <div className="space-y-3">
            <h4 className="font-semibold text-xs text-[#f5f8f6]">Contact</h4>
            <div className="space-y-2 text-xs">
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
                    className="text-[#dce8e1] hover:text-[#fce09b] transition-colors cursor-pointer"
                  >
                    Send Inquiry
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Quiet Bottom Bar */}
        <div className="pt-6 border-t border-[#183328] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6a8779]">
          <span>© {new Date().getFullYear()} Muslim Habibi · ALOHA &amp; Firdaws</span>
          <div className="flex items-center gap-2">
            <a
              href={LIVE_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#8fa89b] hover:text-[#fce09b] transition-colors py-1"
            >
              {LIVE_APP_DISPLAY}
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="Owner Access"
              title="Owner Access"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6a8779] opacity-60 hover:opacity-100 hover:text-[#dfb15b] transition-all cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
