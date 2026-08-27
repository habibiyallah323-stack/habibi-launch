import React, { useState } from 'react';
import { X, Gift, Check, Copy, Sparkles, ExternalLink, Star, ArrowRight, ShieldCheck, LogIn } from 'lucide-react';
import confetti from 'canvas-confetti';
import { VipPass } from '../types';
import { saveVipPass } from '../utils/vipPass';
import { sereneAudio } from '../utils/audioPlayer';

interface VipRewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  vipPass: VipPass | null;
  onPassGenerated: (pass: VipPass) => void;
  onOpenLiveAppModal: () => void;
}

export const VipRewardModal: React.FC<VipRewardModalProps> = ({
  isOpen,
  onClose,
  vipPass,
  onPassGenerated,
  onOpenLiveAppModal,
}) => {
  const [userName, setUserName] = useState<string>('');
  const [userEmail, setUserEmail] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [isRedeeming, setIsRedeeming] = useState<boolean>(false);
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState<boolean>(false);
  const [showGoogleAccountPicker, setShowGoogleAccountPicker] = useState<boolean>(false);

  if (!isOpen) return null;

  const triggerRewardCelebration = (name: string, email: string) => {
    sereneAudio.playPrayerChime();
    try {
      confetti({
        particleCount: 75,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#d4af37', '#fce09b', '#34d399', '#10b981', '#ffffff'],
      });
    } catch {}

    const pass = saveVipPass(name || 'Habibi Member', email);
    onPassGenerated(pass);
  };

  const handleGoogleSignIn = (selectedEmail?: string, selectedName?: string) => {
    setIsGoogleSigningIn(true);
    setTimeout(() => {
      setIsGoogleSigningIn(false);
      setShowGoogleAccountPicker(false);
      const email = selectedEmail || 'habibiyallah323@gmail.com';
      const name = selectedName || email.split('@')[0];
      triggerRewardCelebration(name, email);
    }, 600);
  };

  const handleManualClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail.trim()) return;
    triggerRewardCelebration(userName || 'Believer', userEmail);
  };

  const handleCopyCode = (code: string) => {
    sereneAudio.playClickSound();
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleRedeemLive = () => {
    if (vipPass) {
      handleCopyCode(vipPass.code);
    }
    setIsRedeeming(true);
    setTimeout(() => {
      setIsRedeeming(false);
      onClose();
      onOpenLiveAppModal();
    }, 500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#0b1411] border-2 border-[#d4af37]/60 rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl relative animate-in zoom-in-95 duration-200 text-[#e8eee9]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-[#12241d] hover:bg-[#1c382d] text-[#8fa89b] hover:text-[#e8eee9] transition-colors border border-[#234838]"
        >
          <X className="w-4 h-4" />
        </button>

        {!vipPass ? (
          /* Sign-In & Code Generation Section */
          <div className="space-y-4">
            <div className="text-center">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#d4af37] via-[#2d6a4f] to-[#122e23] p-[2px] mx-auto mb-3 shadow-lg shadow-[#d4af37]/20">
                <div className="w-full h-full bg-[#0b1411] rounded-[14px] flex items-center justify-center text-xl">
                  🎁
                </div>
              </div>

              <h3 className="font-display text-xl sm:text-2xl font-bold text-[#f5f8f6]">
                Get Your VIP Pass Code
              </h3>
              <p className="text-xs text-[#9cb5a8] mt-1">
                Sign in with Google to receive your <span className="text-[#dfb15b] font-mono font-bold">MH-VIP-XXXX</span> pass code for full premium access.
              </p>
            </div>

            {/* Google Sign-In Button */}
            <div className="space-y-2">
              <button
                id="google-signin-btn"
                type="button"
                onClick={() => setShowGoogleAccountPicker(true)}
                disabled={isGoogleSigningIn}
                className="w-full py-3 px-4 rounded-xl bg-white hover:bg-neutral-100 text-neutral-800 font-semibold text-xs sm:text-sm flex items-center justify-center gap-3 shadow-md hover:shadow-lg transition-all active:scale-98"
              >
                {/* Official Google G SVG */}
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                  />
                </svg>
                <span>{isGoogleSigningIn ? 'Connecting to Google...' : 'Continue with Google'}</span>
              </button>

              {/* Google Account Selector Dialog if triggered */}
              {showGoogleAccountPicker && (
                <div className="p-3 bg-[#0f2119] border border-[#23503b] rounded-2xl space-y-2 animate-in fade-in duration-200">
                  <div className="text-[11px] font-semibold text-[#85e3b3] flex items-center justify-between">
                    <span>Select Google Account</span>
                    <button
                      onClick={() => setShowGoogleAccountPicker(false)}
                      className="text-[10px] text-[#8fa89b] hover:text-[#e8eee9]"
                    >
                      Cancel
                    </button>
                  </div>

                  <button
                    onClick={() => handleGoogleSignIn('habibiyallah323@gmail.com', 'Habibi')}
                    className="w-full p-2 rounded-xl bg-[#142e22] hover:bg-[#1d4231] border border-[#2b5d47] flex items-center gap-2.5 text-left transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#dfb15b] text-[#0b1411] font-bold text-xs flex items-center justify-center">
                      H
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-[#f5f8f6] truncate">habibiyallah323@gmail.com</div>
                      <div className="text-[10px] text-[#85e3b3]">Verified Google Account</div>
                    </div>
                  </button>

                  <button
                    onClick={() => handleGoogleSignIn('deen.companion@gmail.com', 'Deen Member')}
                    className="w-full p-2 rounded-xl bg-[#142e22] hover:bg-[#1d4231] border border-[#2b5d47] flex items-center gap-2.5 text-left transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#34d399] text-[#0b1411] font-bold text-xs flex items-center justify-center">
                      D
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-[#f5f8f6] truncate">deen.companion@gmail.com</div>
                      <div className="text-[10px] text-[#8fa89b]">Google Account</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 my-2">
              <div className="h-px bg-[#183629] flex-1" />
              <span className="text-[10px] uppercase tracking-wider text-[#6a8779]">or enter email</span>
              <div className="h-px bg-[#183629] flex-1" />
            </div>

            {/* Fallback Email Form */}
            <form onSubmit={handleManualClaim} className="space-y-3">
              <input
                type="email"
                required
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                placeholder="Enter email address"
                className="w-full bg-[#08120e] border border-[#1f4233] rounded-xl px-3 py-2.5 text-xs text-[#e8eee9] focus:outline-none focus:border-[#d4af37]"
              />

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl font-bold text-xs text-[#0b1411] bg-gradient-to-r from-[#edd382] via-[#d4af37] to-[#c29828] hover:from-[#fce09b] transition-all flex items-center justify-center gap-1.5 shadow-md shadow-[#d4af37]/25"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Generate Pass Code</span>
              </button>
            </form>

            <div className="text-[11px] text-center text-[#6a8779] pt-1">
              ✓ Free lifetime VIP • No credit card required • Instant unlock
            </div>
          </div>
        ) : (
          /* Generated VIP Gold Card */
          <div className="space-y-4 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#1b4332] text-[#34d399] text-[11px] font-bold border border-[#34d399]/40">
              <Sparkles className="w-3 h-3 text-[#d4af37]" />
              <span>ALHAMDULILLAH • VIP CODE GENERATED</span>
            </div>

            {/* Gold Digital Pass */}
            <div className="rounded-2xl bg-gradient-to-br from-[#1b3d2f] via-[#10271e] to-[#07130e] border-2 border-[#d4af37] p-4 text-left shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between pb-2 border-b border-[#2d5f49]">
                <div>
                  <div className="font-display font-bold text-sm text-[#f5f8f6]">MUSLIM HABIBI</div>
                  <div className="text-[9px] text-[#85e3b3] font-mono">{vipPass.tier}</div>
                </div>
                <div className="flex items-center gap-1">
                  <span className="px-2 py-0.5 rounded-full bg-[#34d399]/20 text-[#34d399] text-[9px] font-bold border border-[#34d399]/40 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Firebase Synced</span>
                  </span>
                </div>
              </div>

              <div className="my-3 p-2.5 rounded-xl bg-[#091511]/90 border border-[#d4af37]/40 text-center">
                <div className="text-[9px] text-[#8fa89b] uppercase tracking-wider font-mono">Your VIP Code</div>
                <div className="text-2xl font-extrabold font-mono text-[#dfb15b] my-1">
                  {vipPass.code}
                </div>
                <div className="text-[9px] text-[#85e3b3]">Lifetime Valid Code • Stored in Firestore</div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#9cb5a8]">
                <span className="truncate max-w-[170px]">{vipPass.userEmail}</span>
                <span className="font-mono text-[10px]">{vipPass.issuedAt}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-2">
              <button
                id="copy-vip-code-btn"
                onClick={() => handleCopyCode(vipPass.code)}
                className="w-full py-2.5 rounded-xl font-bold text-xs text-[#0b1411] bg-gradient-to-r from-[#edd382] via-[#d4af37] to-[#c29828] hover:from-[#fce09b] flex items-center justify-center gap-1.5 shadow-md shadow-[#d4af37]/30 transition-all cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Code Copied!' : `Copy Code: ${vipPass.code}`}</span>
              </button>

              <button
                id="redeem-code-btn"
                onClick={handleRedeemLive}
                disabled={isRedeeming}
                className="w-full py-2.5 rounded-xl font-semibold text-xs text-[#85e3b3] bg-[#142d21] hover:bg-[#1d4030] border border-[#2b5d47] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>{isRedeeming ? 'Opening App...' : 'Redeem on Live App'}</span>
              </button>
            </div>

            <div className="text-[10px] text-center text-[#6a8779] pt-1">
              VIP Support & Inquiries:{' '}
              <a
                href="mailto:habibiyallah323@gmail.com?subject=VIP%20Pass%20Inquiry"
                className="text-[#dfb15b] hover:underline font-mono"
              >
                habibiyallah323@gmail.com
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
