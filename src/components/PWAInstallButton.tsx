import React, { useState } from 'react';
import { Download, Smartphone, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { sereneAudio } from '../utils/audioPlayer';

interface PWAInstallButtonProps {
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ className = '' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          sereneAudio.playClickSound();
          install();
        }}
        className={`min-h-[44px] px-4 py-2.5 rounded-xl bg-[#163829] hover:bg-[#1f4d39] border border-[#34d399]/50 text-[#85e3b3] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${className}`}
      >
        <Download className="w-4 h-4" />
        <span>Install Offline Web App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            sereneAudio.playClickSound();
            setShowIOSGuide(true);
          }}
          className={`min-h-[44px] px-4 py-2.5 rounded-xl bg-[#163829] hover:bg-[#1f4d39] border border-[#dfb15b]/45 text-[#fce09b] text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${className}`}
        >
          <Smartphone className="w-4 h-4" />
          <span>Install on iPhone / iPad</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-t-3xl sm:rounded-3xl bg-[#0b1f18] border border-[#dfb15b]/45 p-5 sm:p-6 shadow-2xl space-y-4 text-[#f5f8f6]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display font-bold text-base text-[#ffffff]">
                  Install Muslim Habibi on iOS
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close guide"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#07130e] border border-[#244c3b] text-[#9cb5a8] hover:text-[#ffffff] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-2.5 text-xs text-[#dbe7e0] leading-relaxed">
                <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#07130e] border border-[#1d3f31]">
                  <Share className="w-4 h-4 text-[#dfb15b] shrink-0" />
                  <span>
                    1. Tap the <strong>Share</strong> icon in Safari’s bottom or top bar.
                  </span>
                </div>
                <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#07130e] border border-[#1d3f31]">
                  <PlusSquare className="w-4 h-4 text-[#34d399] shrink-0" />
                  <span>
                    2. Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-xl bg-gradient-to-r from-[#dfb15b] to-[#d4af37] text-[#08120e] text-xs font-bold cursor-pointer"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
