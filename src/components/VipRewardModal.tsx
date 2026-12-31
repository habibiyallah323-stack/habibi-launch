import React, { useState, useEffect } from 'react';
import {
  X,
  Gift,
  Check,
  Copy,
  Sparkles,
  ExternalLink,
  CalendarClock,
  Lock,
  ShieldCheck,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { VipPass } from '../types';
import { cacheVerifiedVipPass, clearLocalVipCache } from '../utils/vipPass';
import {
  signInWithGooglePopup,
  claimUniqueMonthlyPass,
  fetchMyVipPassStatus,
  subscribeToAuthState,
} from '../lib/firebase';
import { sereneAudio } from '../utils/audioPlayer';
import {
  GENERAL_MOSQUE_BG,
  LIVE_APP_DISPLAY,
  FREE_CODE_SITE_URL,
  FREE_CODE_SITE_DISPLAY,
} from '../navigation';

interface VipRewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  vipPass: VipPass | null;
  onPassGenerated: (pass: VipPass | null) => void;
  onOpenLiveAppModal: () => void;
}

function formatGoogleAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || '');
  if (raw.includes('popup-closed-by-user')) {
    return 'Google sign-in window was closed before completing.';
  }
  if (raw.includes('popup-blocked')) {
    return 'Please allow pop-ups in your browser to sign in with Google.';
  }
  if (raw.includes('unauthorized-domain')) {
    return `Add ${FREE_CODE_SITE_DISPLAY} under Firebase Console → Authentication → Settings → Authorized domains.`;
  }
  if (raw.includes('network-request-failed')) {
    return 'Network issue while connecting to Google. Please check your connection and try again.';
  }
  if (raw.includes('email address must be verified')) {
    return 'Please use a verified Google email address to claim your code.';
  }
  if (raw.includes('PERMISSION_DENIED') || raw.includes('Missing or insufficient permissions')) {
    return 'Database security check declined this request. Please ensure you signed in with a verified Google account.';
  }
  if (raw.includes('operation-not-allowed')) {
    return 'Google Sign-In is not enabled in Firebase Console → Authentication → Sign-in method.';
  }
  if (raw.includes('Quota exceeded')) {
    return 'Daily database quota reached. Please try again after midnight Pacific.';
  }
  if (raw.includes('client is offline') || raw.includes('unavailable')) {
    return 'Cannot reach the VIP database right now. Please check your internet connection and try again.';
  }
  if (raw.includes('not-found') || raw.includes('NOT_FOUND')) {
    return 'Database instance could not be found. Verify your Firebase database configuration.';
  }
  return 'Could not complete Google Sign-In right now. Please try again.';
}

export const VipRewardModal: React.FC<VipRewardModalProps> = ({
  isOpen,
  onClose,
  vipPass,
  onPassGenerated,
  onOpenLiveAppModal,
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const [isRedeeming, setIsRedeeming] = useState<boolean>(false);
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const [statusNotice, setStatusNotice] = useState<string>('');

  // Sync pass state with Firestore when a verified Google user opens the modal
  useEffect(() => {
    if (!isOpen) return;
    setAuthError('');
    setStatusNotice('');

    const unsubscribe = subscribeToAuthState(async (user) => {
      if (!user || !user.emailVerified) return;
      const result = await fetchMyVipPassStatus(user.uid);
      if (result.failed) return;

      if (result.found && result.pass) {
        if (!vipPass || vipPass.code !== result.pass.code) {
          cacheVerifiedVipPass(result.pass);
          onPassGenerated(result.pass);
          setStatusNotice('Welcome back — your locked 1-month code was restored from our database.');
        }
      } else if (vipPass) {
        // Account pass was removed in Firestore (e.g. after owner reset)
        clearLocalVipCache();
        onPassGenerated(null);
      }
    });

    return () => unsubscribe();
  }, [isOpen, vipPass, onPassGenerated]);

  if (!isOpen) return null;

  const triggerCelebration = () => {
    sereneAudio.playPrayerChime();
    try {
      confetti({
        particleCount: 75,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#34d399', '#dfb15b', '#85e3b3', '#1b4332', '#fce09b'],
      });
    } catch {}
  };

  const handleGoogleSignIn = async () => {
    if (isGoogleSigningIn || vipPass) return;
    setAuthError('');
    setStatusNotice('');
    setIsGoogleSigningIn(true);

    try {
      const user = await signInWithGooglePopup();
      const { pass, alreadyExisted } = await claimUniqueMonthlyPass(user);

      cacheVerifiedVipPass(pass);
      onPassGenerated(pass);

      if (alreadyExisted) {
        setStatusNotice(
          'This Google account already claimed its 1-month code. Here is your original locked pass.'
        );
      } else {
        triggerCelebration();
        setStatusNotice(
          `Verified at ${FREE_CODE_SITE_DISPLAY}. Redeem on ${LIVE_APP_DISPLAY}.`
        );
      }
    } catch (err) {
      setAuthError(formatGoogleAuthError(err));
    } finally {
      setIsGoogleSigningIn(false);
    }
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
        {/* Mosque Header Backdrop */}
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
                <p className="text-xs text-[#cbdcd3] mt-1.5 leading-relaxed">
                  Verify your Google account to receive one exclusive{' '}
                  <span className="text-[#dfb15b] font-mono font-bold">MH-VIP-XXXX-XXXX</span>{' '}
                  code to use on <span className="text-[#85e3b3] font-semibold">{LIVE_APP_DISPLAY}</span>.
                </p>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                id="google-signin-btn"
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isGoogleSigningIn}
                className="w-full py-3.5 px-4 rounded-xl bg-[#f5f8f6] hover:bg-white disabled:opacity-70 text-[#0b1f18] font-bold text-sm flex items-center justify-center gap-3 shadow-lg transition-all cursor-pointer"
              >
                {isGoogleSigningIn ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#1b4332]" />
                ) : (
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.34 24 12 24z" />
                    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.34 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                  </svg>
                )}
                <span>
                  {isGoogleSigningIn ? 'Verifying & Issuing Code...' : 'Continue with Google'}
                </span>
              </button>

              <div className="rounded-2xl bg-[#091310] border border-[#1f4234] p-3.5 space-y-2 text-[11px] text-[#b8cfc3]">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#34d399] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#f5f8f6]">Anti-Duplicate Database Lock:</strong> Each verified Google account receives strictly one unique 1-month code — even if you switch devices.
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Lock className="w-4 h-4 text-[#dfb15b] shrink-0 mt-0.5" />
                  <span>
                    Protected against unauthorized access and repeat claims on{' '}
                    <a
                      href={FREE_CODE_SITE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#dfb15b] hover:underline font-medium"
                    >
                      {FREE_CODE_SITE_DISPLAY}
                    </a>
                    .
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#85e3b3]">
                <Sparkles className="w-3.5 h-3.5 text-[#dfb15b]" />
                <span>Verified 1-Month Pass Active</span>
              </div>

              {statusNotice && (
                <div className="p-2.5 rounded-xl bg-[#112c22] border border-[#34d399]/40 text-[11px] text-[#a7f3d0]">
                  {statusNotice}
                </div>
              )}

              <div className="rounded-2xl bg-[#12261e] border border-[#dfb15b]/50 p-4 text-left space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[#234b39]">
                  <div>
                    <div className="font-display font-bold text-sm text-[#f5f8f6]">MUSLIM HABIBI</div>
                    <div className="text-[10px] text-[#dfb15b] font-mono">{vipPass.tier}</div>
                  </div>
                  <span className="text-[10px] text-[#34d399] flex items-center gap-1 font-medium">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Google Verified</span>
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#091310] border border-[#234b39] text-center space-y-1">
                  <div className="text-[10px] text-[#9cb5a8] uppercase font-mono">
                    Your Personal Access Code
                  </div>
                  <div className="text-lg sm:text-xl font-extrabold font-mono text-[#dfb15b] tracking-wider">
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
                  <span>
                    Permanently locked to this Google account in our secure database. Repeat claims are blocked.
                  </span>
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
                  <span>
                    {isRedeeming ? 'Opening App...' : `Open ${LIVE_APP_DISPLAY}`}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
