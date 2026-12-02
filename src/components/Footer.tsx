import React from 'react';
import { Mail, Phone, MessageCircle, Eye, Gift, ExternalLink, Music, Download, Lock } from 'lucide-react';
import { sereneAudio } from '../utils/audioPlayer';
import { OFFICIAL_INQUIRIES_EMAIL } from '../lib/firebase';
import {
  PROMO_SECTIONS,
  SectionId,
  MUSLIM_HABIBI_APP_ICON,
  LIVE_APP_URL,
  PLAY_STORE_URL,
  THEME_SONG_YOUTUBE_URL,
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
  onOpenVipModal,
  onOpenLiveAppModal,
  onOpenInquiryModal,
  onOpenSplash,
  onSelectSection,
  appReleases,
  onOpenAdmin,
}) => {
  return (
    <footer className="bg-[#07110e] border-t border-[#1a352a] text-[#9cb5a8] pt-12 pb-16 sm:pb-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Top Dua */}
        <div className="text-center max-w-xl mx-auto pb-8 border-b border-[#1a352a] space-y-2">
          <p className="font-arabic text-xl sm:text-2xl text-[#dfb15b] font-bold leading-loose">
            رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ
          </p>
          <p className="text-xs italic text-[#8fa89b]">
            “Our Lord, give us in this world that which is good and in the Hereafter that which is good.” · (2:201)
          </p>
        </div>

        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg overflow-hidden border border-[#dfb15b]/40">
                <img
                  src={MUSLIM_HABIBI_APP_ICON}
                  alt="Muslim Habibi"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="font-display font-bold text-base text-[#f5f8f6]">
                Muslim Habibi
              </span>
            </div>
            <p className="text-xs leading-relaxed text-[#8fa89b] max-w-xs">
              A global centre of unity for Muslims around the earth — Web App &amp; Android APK on Google Play featuring Khatam Journey, Hajj &amp; Umrah Guide, and Chat Area.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={LIVE_APP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl text-xs font-bold text-[#08120e] bg-[#dfb15b] hover:bg-[#fce09b] flex items-center gap-1.5"
              >
                <span>Web App</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#85e3b3] bg-[#1b4332] hover:bg-[#245842] flex items-center gap-1.5"
              >
                <span>Play Store APK</span>
              </a>
              {appReleases.apk && (
                <a
                  href={appReleases.apk.downloadUrl}
                  download={appReleases.apk.fileName}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#fce09b] bg-[#0f2b1f] hover:bg-[#194231] border border-[#dfb15b]/50 flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download APK (v{appReleases.apk.version})</span>
                </a>
              )}
              {appReleases.aab && (
                <a
                  href={appReleases.aab.downloadUrl}
                  download={appReleases.aab.fileName}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-[#85e3b3] bg-[#0e1e17] hover:bg-[#163024] border border-[#34d399]/40 flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>AAB Bundle</span>
                </a>
              )}
              <button
                type="button"
                onClick={onOpenVipModal}
                className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#f5f8f6] bg-[#0e1e17] hover:bg-[#163024] border border-[#214736] flex items-center gap-1.5 cursor-pointer"
              >
                <Gift className="w-3.5 h-3.5 text-[#dfb15b]" />
                <span>1-Month Pass</span>
              </button>
              {onOpenSplash && (
                <button
                  type="button"
                  onClick={onOpenSplash}
                  className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#cbdcd3] bg-[#0e1e17] hover:bg-[#163024] border border-[#214736] flex items-center gap-1.5 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#34d399]" />
                  <span>Splash</span>
                </button>
              )}
            </div>
          </div>

          {/* Showcase Links */}
          <div className="space-y-3">
            <h4 className="font-semibold text-xs text-[#f5f8f6]">Showcase &amp; Audio</h4>
            <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-xs">
              {PROMO_SECTIONS.map((sec) => (
                <li key={sec.id}>
                  <button
                    type="button"
                    onClick={() => {
                      sereneAudio.playClickSound();
                      onSelectSection?.(sec.id);
                    }}
                    className="hover:text-[#dfb15b] transition-colors cursor-pointer"
                  >
                    {sec.label}
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={onOpenLiveAppModal}
                  className="hover:text-[#dfb15b] transition-colors cursor-pointer"
                >
                  Modal Preview
                </button>
              </li>
              <li>
                <a
                  href={THEME_SONG_YOUTUBE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#dfb15b] transition-colors"
                >
                  <Music className="w-3 h-3 text-[#34d399]" />
                  <span>Theme Song</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="font-semibold text-xs text-[#f5f8f6]">Contact &amp; Inquiries</h4>
            <div className="space-y-2 text-xs">
              <a
                href={`mailto:${OFFICIAL_INQUIRIES_EMAIL}`}
                className="flex items-center gap-2 text-[#cbdcd3] hover:text-[#dfb15b] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#34d399]" />
                <span className="font-mono">{OFFICIAL_INQUIRIES_EMAIL}</span>
              </a>
              <a
                href={`tel:${OFFICIAL_PHONE_DIAL}`}
                className="flex items-center gap-2 text-[#cbdcd3] hover:text-[#dfb15b] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#dfb15b]" />
                <span className="font-mono">{OFFICIAL_PHONE_NUMBER}</span>
              </a>
              <div className="flex items-center gap-2 pt-1">
                <a
                  href={OFFICIAL_WHATSAPP_LINK}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-[#0e1e17] border border-[#214736] text-[#85e3b3] hover:border-[#34d399]/50 flex items-center gap-1.5 text-xs"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp</span>
                </a>
                {onOpenInquiryModal && (
                  <button
                    type="button"
                    onClick={() => onOpenInquiryModal('General Inquiry', 'send')}
                    className="px-3 py-1.5 rounded-lg bg-[#1b4332] text-[#f5f8f6] hover:bg-[#265c45] text-xs font-medium cursor-pointer"
                  >
                    Send Inquiry
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="pt-6 pb-8 sm:pb-0 border-t border-[#1a352a] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6a8779]">
          <span className="text-center sm:text-left">© {new Date().getFullYear()} Muslim Habibi · ALOHA &amp; Firdaws Sanctuary</span>
          <div className="flex items-center gap-2">
            <a
              href={LIVE_APP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-[#8fa89b] hover:text-[#dfb15b] transition-colors py-2"
            >
              dulcet-taffy-dd152b.netlify.app/#/home
            </a>
            <button
              type="button"
              onClick={onOpenAdmin}
              aria-label="Owner Access"
              title="Owner Access"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6a8779] opacity-65 hover:opacity-100 hover:text-[#dfb15b] hover:bg-[#0e1e17] transition-all cursor-pointer"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
