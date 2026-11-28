import React, { useState } from 'react';
import { X, ExternalLink, RefreshCw, Smartphone, Tablet, Monitor, ShieldCheck, Copy, Check } from 'lucide-react';
import { VipPass } from '../types';
import { MUSLIM_HABIBI_APP_ICON, LIVE_APP_URL } from '../navigation';

interface LiveAppEmbedModalProps {
  isOpen: boolean;
  onClose: () => void;
  vipPass: VipPass | null;
}

export const LiveAppEmbedModal: React.FC<LiveAppEmbedModalProps> = ({
  isOpen,
  onClose,
  vipPass,
}) => {
  const [deviceMode, setDeviceMode] = useState<'mobile' | 'tablet' | 'desktop'>('mobile');
  const [iframeKey, setIframeKey] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);

  if (!isOpen) return null;

  const appUrl = LIVE_APP_URL;

  const handleCopyVip = () => {
    if (vipPass) {
      navigator.clipboard.writeText(vipPass.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-hidden">
      <div className="bg-[#0b1411] border border-[#26533f] rounded-3xl w-full max-w-6xl h-[90vh] flex flex-col shadow-2xl overflow-hidden relative text-[#e8eee9]">
        {/* Top Control Bar */}
        <div className="p-4 bg-[#0e1d17] border-b border-[#1b3b2d] flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl overflow-hidden border border-[#dfb15b]/40 shadow-md flex-shrink-0">
              <img
                src={MUSLIM_HABIBI_APP_ICON}
                alt="Muslim Habibi App Icon"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs sm:text-sm text-[#f5f8f6]">
                  Live Muslim Deen App Preview
                </span>
                <span className="text-[10px] text-[#34d399] font-mono px-2 py-0.5 rounded-full bg-[#183d2d] border border-[#34d399]/30">
                  Online
                </span>
              </div>
              <a
                href={appUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-[#8fa89b] hover:text-[#e8eee9] flex items-center gap-1 transition-colors"
              >
                <span>{appUrl}</span>
                <ExternalLink className="w-3 h-3 text-[#34d399]" />
              </a>
            </div>
          </div>

          {/* Device & Controls */}
          <div className="flex items-center gap-2">
            {/* VIP code pill */}
            {vipPass && (
              <button
                onClick={handleCopyVip}
                className="px-3 py-1.5 rounded-xl bg-[#1b3f30] hover:bg-[#255642] text-xs font-mono font-bold text-[#dfb15b] border border-[#d4af37]/40 flex items-center gap-1.5 transition-colors"
                title="Click to copy your VIP code for this app"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#34d399]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{vipPass.code}</span>
              </button>
            )}

            <div className="hidden sm:flex items-center bg-[#07110e] p-1 rounded-xl border border-[#1b3b2d]">
              <button
                onClick={() => setDeviceMode('mobile')}
                className={`p-1.5 rounded-lg transition-all ${
                  deviceMode === 'mobile' ? 'bg-[#1e4836] text-[#85e3b3]' : 'text-[#6a8779] hover:text-[#e8eee9]'
                }`}
                title="Mobile View"
              >
                <Smartphone className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDeviceMode('tablet')}
                className={`p-1.5 rounded-lg transition-all ${
                  deviceMode === 'tablet' ? 'bg-[#1e4836] text-[#85e3b3]' : 'text-[#6a8779] hover:text-[#e8eee9]'
                }`}
                title="Tablet View"
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button
                onClick={() => setDeviceMode('desktop')}
                className={`p-1.5 rounded-lg transition-all ${
                  deviceMode === 'desktop' ? 'bg-[#1e4836] text-[#85e3b3]' : 'text-[#6a8779] hover:text-[#e8eee9]'
                }`}
                title="Full Responsive View"
              >
                <Monitor className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setIframeKey((prev) => prev + 1)}
              className="p-2 rounded-xl bg-[#142920] hover:bg-[#1d3d30] text-[#c4d6cb] border border-[#244b39] transition-colors"
              title="Reload App Frame"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <a
              href={appUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-xl bg-[#d4af37] text-[#0b1411] hover:bg-[#fce09b] text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
            >
              <span>Open in New Tab</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-[#142920] hover:bg-[#1d3d30] text-[#8fa89b] hover:text-[#e8eee9] border border-[#244b39] transition-colors"
              title="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Iframe Stage */}
        <div className="flex-1 bg-[#060c0a] flex items-center justify-center p-2 sm:p-4 overflow-auto">
          <div
            className={`h-full transition-all duration-300 rounded-2xl overflow-hidden border-2 border-[#224738] shadow-2xl bg-white flex flex-col ${
              deviceMode === 'mobile'
                ? 'w-full max-w-[390px]'
                : deviceMode === 'tablet'
                ? 'w-full max-w-[768px]'
                : 'w-full'
            }`}
          >
            <iframe
              key={iframeKey}
              src={appUrl}
              title="Muslim Deen - Live App Preview"
              className="w-full h-full border-0"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          </div>
        </div>

        {/* Bottom helper bar */}
        <div className="p-3 bg-[#0e1d17] border-t border-[#1b3b2d] flex flex-wrap items-center justify-between gap-2 text-xs text-[#8fa89b]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#34d399]" />
            <span>Targeting live deployment: {appUrl}</span>
          </div>
          <div>
            <span>Sign in inside Muslim Habibi with your unique code to unlock 1 month of free premium access.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
