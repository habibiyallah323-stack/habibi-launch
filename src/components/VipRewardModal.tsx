import React, { useState } from 'react';
import {
  X,
  Gift,
  Check,
  Copy,
  Sparkles,
  ExternalLink,
  CalendarClock,
  Lock,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { VipPass } from '../types';
import { saveVipPass } from '../utils/vipPass';
import { sereneAudio } from '../utils/audioPlayer';
import { GENERAL_MOSQUE_BG } from '../navigation';

interface VipRewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  vipPass: VipPass | null;
  onPassGenerated: (pass: VipPass | null) => void;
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
  const [showGoogleAccountForm, setShowGoogleAccountForm] = useState<boolean>(false);
  const [googleEmailInput, setGoogleEmailInput] = useState<string>('');

  if (!isOpen) return null;

  const triggerRewardCelebration = (name: string, email: string) => {
    sereneAudio.playPrayerChime();
    try {
      confetti({
        particleCount: 75,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#34d399', '#dfb15b', '#85e3b3', '#1b4332', '#fce09b'],
      });
    } catch {}

    const pass = saveVipPass(name || 'Habibi Member', email);
    onPassGenerated(pass);
  };

  const handleGoogleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (vipPass || !googleEmailInput.trim()) return;
    setIsGoogleSigningIn(true);
    const cleanEmail = googleEmailInput.trim();
    const derivedName = cleanEmail.split('@')[0] || 'Believer';
    setTimeout(() => {
      setIsGoogleSigningIn(false);
      setShowGoogleAccountForm(false);
      setGoogleEmailInput('');
      triggerRewardCelebration(derivedName, cleanEmail);
    }, 400);
  };

  const handleManualClaim = (e: React.FormEvent) => {
    e.preventDefault();
    if (vipPass || !userEmail.trim()) return;
    triggerRewardCelebration(userName || userEmail.split('@')[0], userEmail);
    setUserName('');
    setUserEmail('');
  };

  const handleCopyCode = (code: string) => {
    sereneAudio.playClickSound();
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleRedeemLive = () => {
    if (vipPass) handleCopyCode(vipPass.code);
    setIsRedeeming(true);
    setTimeout(() => {
      setIsRedeeming(false);
      onClose();
      onOpenLiveAppModal();
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-[#0d1c16] border border-[#2d5a47] rounded-3xl max-w-md w-full overflow-hidden shadow-2xl relative text-[#f5f8f6]">
        {/* Bright Mosque Header Backdrop */}
        <div className="relative h-28 w-full overflow-hidden">
          <img
            src={GENERAL_MOSQUE_BG}
            alt="Al-Masjid an-Nabawi"
            className="w-full h-full object-cover opacity-75"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#08120e]/20 via-[#0d1c16]/55 to-[#0d1c16]" />
          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 p-2 rounded-full bg-[#08120e]/75 hover:bg-[#163024] text-[#f5f8f6] border border-[#2d5a47] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 pb-6 sm:px-6 -mt-8 relative z-10">
          {!vipPass ? (
            <div className="space-y-4">
              <div className="text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#163327] border border-[#dfb15b]/70 mx-auto mb-3 flex items-center justify-center text-[#dfb15b] shadow-lg">
                  <Gift className="w-6 h-6" />
                </div>

                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#f5f8f6]">
                  Sign In for 1 Free Month
                </h3>
                <p className="text-xs text-[#cbdcd3] mt-1 leading-relaxed">
                  Receive your personal <span className="text-[#dfb15b] font-mono font-bold">MH-1M-XXXX</span> access code for 30 days free. Once signed in, this account is locked to your code.
                </p>
              </div>

              <div className="space-y-2">
                <button
                  id="google-signin-btn"
                  type="button"
                  onClick={() => setShowGoogleAccountForm((v) => !v)}
                  disabled={isGoogleSigningIn}
                  className="w-full py-3 px-4 rounded-xl bg-[#12271e] hover:bg-[#19362a] text-[#f5f8f6] font-semibold text-xs sm:text-sm flex items-center justify-center gap-3 border border-[#2d5a47] transition-all cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z" />
                    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                  </svg>
                  <span>{isGoogleSigningIn ? 'Generating Unique Code...' : 'Sign In with Google'}</span>
                </button>

                {showGoogleAccountForm && (
                  <form
                    onSubmit={handleGoogleSignIn}
                    className="p-3 bg-[#10221a] border border-[#2d5a47] rounded-2xl space-y-2.5"
                  >
                    <div className="text-[11px] font-semibold text-[#f5f8f6] flex items-center justify-between">
                      <span>Enter your Google Email</span>
                      <button
                        type="button"
                        onClick={() => setShowGoogleAccountForm(false)}
                        className="text-[10px] text-[#9cb5a8] hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                    <input
                      type="email"
                      required
                      value={googleEmailInput}
                      onChange={(e) => setGoogleEmailInput(e.target.value)}
                      placeholder="yourname@gmail.com"
                      className="w-full bg-[#091310] border border-[#244c3b] rounded-xl px-3 py-2 text-xs text-[#f5f8f6] placeholder-[#6a8779] focus:outline-none focus:border-[#34d399]"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-xl bg-[#1b4332] hover:bg-[#245842] text-xs font-semibold text-[#85e3b3] cursor-pointer"
                    >
                      Confirm &amp; Issue Unique Code
                    </button>
                  </form>
                )}
              </div>

              <div className="flex items-center gap-3 my-2">
                <div className="h-px bg-[#1f4234] flex-1" />
                <span className="text-[10px] uppercase tracking-wider text-[#9cb5a8]">or sign in with email</span>
                <div className="h-px bg-[#1f4234] flex-1" />
              </div>

              <form onSubmit={handleManualClaim} className="space-y-2.5">
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Your name"
                  className="w-full bg-[#091310] border border-[#244c3b] rounded-xl px-3 py-2.5 text-xs text-[#f5f8f6] placeholder-[#6a8779] focus:outline-none focus:border-[#34d399]"
                />
                <input
                  type="email"
                  required
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full bg-[#091310] border border-[#244c3b] rounded-xl px-3 py-2.5 text-xs text-[#f5f8f6] placeholder-[#6a8779] focus:outline-none focus:border-[#34d399]"
                />

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl font-bold text-xs text-[#08120e] bg-gradient-to-r from-[#dfb15b] to-[#d4af37] hover:from-[#fce09b] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>Generate My Unique 1-Month Code</span>
                </button>
              </form>

              <div className="text-[11px] text-center text-[#9cb5a8] pt-1">
                One account per device · 1 Free Month upon sign-in
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#85e3b3]">
                <Sparkles className="w-3.5 h-3.5 text-[#dfb15b]" />
                <span>Personal 1-Month Pass Active</span>
              </div>

              <div className="rounded-2xl bg-[#12261e] border border-[#dfb15b]/50 p-4 text-left space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#234b39]">
                  <div>
                    <div className="font-display font-bold text-sm text-[#f5f8f6]">MUSLIM HABIBI</div>
                    <div className="text-[10px] text-[#dfb15b] font-mono">{vipPass.tier}</div>
                  </div>
                  <span className="text-[10px] text-[#34d399] flex items-center gap-1 font-medium">
                    <Lock className="w-3 h-3" />
                    <span>Account Locked</span>
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#091310] border border-[#234b39] text-center space-y-1">
                  <div className="text-[10px] text-[#9cb5a8] uppercase font-mono">
                    Your Personal Access Code
                  </div>
                  <div className="text-xl sm:text-2xl font-extrabold font-mono text-[#dfb15b] tracking-wider">
                    {vipPass.code}
                  </div>
                  <div className="text-[11px] text-[#85e3b3] flex items-center justify-center gap-1.5 pt-0.5">
                    <CalendarClock className="w-3.5 h-3.5" />
                    <span>
                      {vipPass.durationLabel || '1 Month Free Access (30 Days)'}
                      {vipPass.expiresAt ? ` · Valid until ${vipPass.expiresAt}` : ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#cbdcd3]">
                  <span className="truncate max-w-[180px]">{vipPass.userEmail}</span>
                  <span className="font-mono text-[10px]">Issued {vipPass.issuedAt}</span>
                </div>

                <div className="text-[11px] text-[#9cb5a8] bg-[#0a1611] px-3 py-2 rounded-lg border border-[#1f4234] flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-[#dfb15b] shrink-0" />
                  <span>Signed in and locked to this email. Additional emails cannot be signed in here.</span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  id="copy-vip-code-btn"
                  type="button"
                  onClick={() => handleCopyCode(vipPass.code)}
                  className="w-full py-2.5 rounded-xl font-bold text-xs text-[#08120e] bg-gradient-to-r from-[#dfb15b] to-[#d4af37] hover:from-[#fce09b] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Code Copied!' : `Copy Code: ${vipPass.code}`}</span>
                </button>

                <button
                  id="redeem-code-btn"
                  type="button"
                  onClick={handleRedeemLive}
                  disabled={isRedeeming}
                  className="w-full py-2.5 rounded-xl font-semibold text-xs text-[#f5f8f6] bg-[#12261e] hover:bg-[#19352a] border border-[#2d5a47] flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-[#34d399]" />
                  <span>{isRedeeming ? 'Opening App...' : 'Open Live Web App'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
